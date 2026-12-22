/* ESCREVER A DISTRIBUIÇÃO DENTRO DO DIMENSIONAMENTO
   ============================================================

   O otimizador (dimensiona.js) decide quantas pessoas de cada carga
   entram em cada horário. Este módulo põe isso dentro da planilha, nas
   abas das bases que estão em branco, no mesmo formato que a operação
   usa à mão: a quantidade numa célula, o rótulo "ASG LIMPEZA,6H" na
   seguinte, a cor cobrindo o vão do turno, e TRIAGEM/DESEMBARQUE no
   meio da barra quando o cargo é de triagem.

   DUAS DECISÕES QUE SUSTENTAM O RESTO:

   1. O MOLDE VEM DO PRÓPRIO ARQUIVO. A aba que já tem barras ensina
      qual estilo cada cargo usa. Nada de inventar cor nem de criar
      estilo novo — criar estilo mexe na tabela de estilos, que é
      compartilhada por todas as abas, e é assim que se estraga uma
      planilha alheia sem perceber.

   2. CIRURGIA NO ZIP, NÃO REGRAVAÇÃO. O arquivo tem 28 MB de fórmulas,
      gráficos, formatação condicional e tabelas. Abrir com uma
      biblioteca e salvar de novo perderia quase tudo isso. Aqui só o
      XML das abas alteradas é trocado; todo o resto volta byte a byte
      como estava.

   O arquivo que o usuário tem no disco nunca é aberto para escrita. O
   que sai daqui é um arquivo novo, para download. */

(function (raiz) {
  'use strict';

  const COLUNA_ZERO = 5;          // F = 00:00
  const POR_HORA = 6;             // seis colunas de 10 minutos
  const LINHA_PRIMEIRA = 103;     // onde a primeira barra do AJU mora
  const PASSO_LINHA = 2;          // as barras ocupam linhas alternadas
  const LINHA_ULTIMA = 175;       // abaixo disto há um SUM(A102:A176)
  const COLUNA_ULTIMA = COLUNA_ZERO + 24 * POR_HORA - 1;   // 23:50, o fim do dia

  /* A ordem em que as funções se empilham, de cima para baixo.

     Não é gosto: é como a aba feita à mão se lê. Em toda onda do AJU a
     sequência é a mesma — limpeza, liderança, rampa, rampa de triagem e
     equipamentos — e é isso que deixa a planilha conferível de bater o
     olho. Fora dessa ordem, duas funções da mesma onda caem em linhas
     distantes e quem confere perde o fio. */
  const ORDEM_FUNCOES = ['ASG LIMPEZA', 'AUX. LIDER', 'ASA', 'ASA|desc', 'OPERADOR'];
  function ordemDoGrupo(chave) {
    const i = ORDEM_FUNCOES.indexOf(chave);
    return i < 0 ? ORDEM_FUNCOES.length : i;
  }

  const letra = (n) => (n >= 26 ? letra(Math.floor(n / 26) - 1) : '') + String.fromCharCode(65 + (n % 26));
  const numero = (s) => s.split('').reduce((a, c) => a * 26 + (c.charCodeAt(0) - 64), 0) - 1;
  const escapar = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ---------------------------------------------------------------
     LER O XML DE UMA ABA
     --------------------------------------------------------------- */

  /* Lê as células de uma linha com estilo e valor. `textos` é a tabela
     de strings compartilhadas, necessária porque uma célula de texto
     guarda só o índice dela. */
  function celulasDaLinha(xml, linha, textos) {
    const m = new RegExp('<row r="' + linha + '"[^>]*>([\\s\\S]*?)</row>').exec(xml);
    if (!m) return {};
    const out = {};
    const re = new RegExp('<c r="([A-Z]+)' + linha + '"([^>]*?)(?:/>|>([\\s\\S]*?)</c>)', 'g');
    let c;
    while ((c = re.exec(m[1]))) {
      const attrs = c[2] || '', corpo = c[3] || '';
      const s = /s="(\d+)"/.exec(attrs);
      const v = /<v>([\s\S]*?)<\/v>/.exec(corpo);
      const inline = /<is>[\s\S]*?<t[^>]*>([\s\S]*?)<\/t>[\s\S]*?<\/is>/.exec(corpo);
      let valor = null;
      if (inline) valor = inline[1];
      else if (v) valor = /t="s"/.test(attrs) ? (textos[Number(v[1])] || null) : v[1];
      out[c[1]] = { s: s ? s[1] : null, v: valor };
    }
    return out;
  }

  function lerTextos(xmlSharedStrings) {
    if (!xmlSharedStrings) return [];
    const bloco = /<sst[^>]*>([\s\S]*)<\/sst>/.exec(xmlSharedStrings);
    if (!bloco) return [];
    const out = [];
    const re = /<si>([\s\S]*?)<\/si>/g;
    let m;
    while ((m = re.exec(bloco[1]))) {
      const partes = [];
      const rt = /<t[^>]*>([\s\S]*?)<\/t>/g;
      let t;
      while ((t = rt.exec(m[1]))) partes.push(t[1]);
      out.push(partes.join(''));
    }
    return out;
  }

  /* ---------------------------------------------------------------
     O MOLDE
     --------------------------------------------------------------- */

  const ROTULO = /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][^,]*,\s*\d+\s*[Hh]$/;

  /* Aprende, da aba que já tem barras, qual estilo cada cargo usa.

     Três estilos por cargo, porque a barra do arquivo não é uniforme: a
     célula da quantidade, a do rótulo e as do vão têm estilos
     diferentes (alinhamento e negrito mudam). Copiar os três é o que
     faz a barra nova sair idêntica. */
  function lerMolde(xmlAba, textos) {
    const molde = {};
    for (let r = LINHA_PRIMEIRA - 1; r <= LINHA_PRIMEIRA + 30; r++) {
      const cels = celulasDaLinha(xmlAba, r, textos);
      const cols = Object.keys(cels).sort((a, b) => numero(a) - numero(b));
      for (let i = 0; i < cols.length - 1; i++) {
        const qtd = cels[cols[i]].v, rot = cels[cols[i + 1]].v;
        if (!qtd || !/^\d+$/.test(String(qtd))) continue;
        if (!rot || !ROTULO.test(String(rot))) continue;

        const carga = parseInt(String(rot).split(',').pop().replace(/\D/g, ''), 10);
        const ini = numero(cols[i]);
        const fim = ini + carga * POR_HORA - 1;

        // estilo do vão: o que mais aparece entre o rótulo e o fim
        const conta = {};
        for (let k = ini + 2; k <= fim; k++) {
          const s = (cels[letra(k)] || {}).s;
          if (s) conta[s] = (conta[s] || 0) + 1;
        }
        const corpo = Object.keys(conta).sort((a, b) => conta[b] - conta[a])[0] || null;

        // a barra tem descrição no meio?
        let temDesc = false;
        for (let k = ini + 2; k <= fim; k++) {
          const v = (cels[letra(k)] || {}).v;
          if (v && !/^\d+$/.test(String(v))) { temDesc = true; break; }
        }

        const funcao = String(rot).slice(0, String(rot).lastIndexOf(',')).trim();
        const chave = funcao + (temDesc ? '|desc' : '');
        if (!molde[chave]) {
          molde[chave] = { funcao, comDescricao: temDesc, linhaExemplo: r,
            sQtd: cels[cols[i]].s, sRotulo: cels[cols[i + 1]].s, sCorpo: corpo };
        }
      }
    }
    return molde;
  }

  /* O molde de um cargo, caindo para o do mesmo cargo sem descrição
     quando não há um específico — é melhor sair com a cor certa e sem o
     estilo exato do que não sair. */
  function moldeDe(molde, funcao, comDescricao) {
    return molde[funcao + (comDescricao ? '|desc' : '')] || molde[funcao] || null;
  }

  /* ---------------------------------------------------------------
     O FIO BRANCO ENTRE DOIS TURNOS
     --------------------------------------------------------------- */

  /* Dois turnos seguidos da mesma função dividem a linha e se encostam:
     um acaba às 10h e o outro começa às 10h. Sem nada entre eles, a
     planilha mostra uma faixa de cor contínua e some a troca de turno —
     que é justamente o que se quer enxergar.

     A planilha feita à mão resolve isso com uma borda esquerda fina e
     branca na célula da quantidade, que abre o fio no começo de cada
     barra. Só que ela está aplicada em duas das quatro funções: o
     AUX. LIDER e o OPERADOR têm, o ASG LIMPEZA e o ASA não. O painel
     copiava isso fielmente, inconsistência inclusive.

     A borda não é inventada: ela já existe no arquivo, e é lida de quem
     já a usa. O que se cria é só o estilo que combina a cor de uma
     função com a borda da outra — clone do estilo da quantidade com o
     borderId trocado, para que fonte, alinhamento e formato de número
     continuem exatamente os mesmos. */
  function lerXfs(xmlEstilos) {
    const i = xmlEstilos.indexOf('<cellXfs');
    const j = xmlEstilos.indexOf('</cellXfs>');
    if (i < 0 || j < 0) return null;
    const bloco = xmlEstilos.slice(i, j);
    const abre = bloco.slice(0, bloco.indexOf('>') + 1);
    const corpo = bloco.slice(abre.length);
    const lista = [...corpo.matchAll(/<xf\b[^>]*?(?:\/>|>[\s\S]*?<\/xf>)/g)].map((m) => m[0]);
    const diz = Number((abre.match(/count="(\d+)"/) || [])[1]);
    /* Se a conta declarada não bate com o que foi lido, alguma forma de
       <xf> escapou do regex — e aí somar estilo no fim colocaria o novo
       num índice errado, repintando células alheias. Melhor não mexer. */
    if (!diz || diz !== lista.length) return null;
    return { i, j, abre, corpo, lista };
  }

  function bordasDoArquivo(xmlEstilos) {
    const i = xmlEstilos.indexOf('<borders');
    const j = xmlEstilos.indexOf('</borders>');
    if (i < 0 || j < 0) return [];
    return [...xmlEstilos.slice(i, j).matchAll(/<border\b[^>]*?(?:\/>|>[\s\S]*?<\/border>)/g)]
      .map((m) => m[0]);
  }

  function separarBarras(xmlEstilos, molde) {
    const xfs = lerXfs(xmlEstilos);
    if (!xfs) return { xml: xmlEstilos, molde, criados: 0 };
    const bordas = bordasDoArquivo(xmlEstilos);
    const bordaDe = (idx) => (String(xfs.lista[Number(idx)] || '').match(/borderId="(\d+)"/) || [])[1];
    const temFio = (idx) => {
      const b = bordaDe(idx);
      return b != null && bordas[Number(b)] && /<left[^>]*style="/.test(bordas[Number(b)]);
    };

    let fio = null;
    for (const k of Object.keys(molde)) if (temFio(molde[k].sQtd)) { fio = bordaDe(molde[k].sQtd); break; }
    if (fio == null) return { xml: xmlEstilos, molde, criados: 0 };

    const novos = [];
    const saida = {};
    for (const k of Object.keys(molde)) {
      const m = molde[k];
      if (temFio(m.sQtd)) { saida[k] = m; continue; }
      const base = xfs.lista[Number(m.sQtd)];
      if (!base) { saida[k] = m; continue; }
      let clone = base.replace(/borderId="\d+"/, 'borderId="' + fio + '"');
      if (!/applyBorder="1"/.test(clone)) clone = clone.replace('<xf ', '<xf applyBorder="1" ');
      /* O reaproveitamento tem de olhar também os que acabaram de ser
         criados nesta mesma passada, e não só os que já estavam no
         arquivo: ASA e ASA com triagem partem do MESMO estilo de
         quantidade, então geram clones idênticos. Comparando só com a
         lista original, saíam dois estilos iguais — o arquivo engorda e
         o Excel fica com duplicata sem motivo. */
      let idx = xfs.lista.indexOf(clone);
      if (idx < 0) {
        const jaCriado = novos.indexOf(clone);
        idx = (jaCriado >= 0)
          ? xfs.lista.length + jaCriado
          : xfs.lista.length + novos.push(clone) - 1;
      }
      saida[k] = Object.assign({}, m, { sQtd: String(idx) });
    }
    if (!novos.length) return { xml: xmlEstilos, molde: saida, criados: 0 };

    const abre = xfs.abre.replace(/count="\d+"/, 'count="' + (xfs.lista.length + novos.length) + '"');
    const xml = xmlEstilos.slice(0, xfs.i) + abre + xfs.corpo + novos.join('')
              + xmlEstilos.slice(xfs.j);
    return { xml, molde: saida, criados: novos.length };
  }

  /* ---------------------------------------------------------------
     AS LINHAS
     --------------------------------------------------------------- */

  /* O desenho das linhas: uma função por bloco, na ordem do AJU.

     A primeira versão empacotava por horário — primeira barra que
     coubesse, primeira linha livre. Dava o menor número de linhas e uma
     planilha ilegível: a mesma onda saía com o OPERADOR em cima e o
     AUX. LIDER seis linhas abaixo, com barras de outras ondas no meio.

     Agora cada função ganha o seu bloco, na ordem de sempre, e só abre
     linha nova quando duas barras dela se cruzam no tempo. Entre um
     bloco e o outro fica uma linha em branco, que é o que permite ver
     onde uma função termina e a próxima começa.

     Barras que não se cruzam continuam dividindo a linha: é assim no
     AJU, onde a mesma linha leva a barra das 09h, a das 16h e a das
     23h — elas não ocupam as mesmas colunas. */
  function empacotar(barras) {
    const grupos = new Map();
    for (const b of barras) {
      const chave = b.grupo || String(b.rotulo || '').split(',')[0] || 'z';
      if (!grupos.has(chave)) grupos.set(chave, []);
      grupos.get(chave).push(b);
    }
    const chaves = [...grupos.keys()].sort((x, y) =>
      ordemDoGrupo(x) - ordemDoGrupo(y) || (x < y ? -1 : x > y ? 1 : 0));

    const partesDe = (b) => (b.partes && b.partes.length)
      ? b.partes : [{ ini: b.ini, fim: b.fim }];

    const out = [];
    let proxima = 0;          // índice da próxima linha livre, contando blocos
    let usadas = 0;
    for (const chave of chaves) {
      /* Dentro do bloco, da carga maior para a menor: a barra longa
         entra primeiro e as curtas se acomodam nas sobras, que é o que
         mantém o bloco baixo sem espalhar a função. */
      const doGrupo = grupos.get(chave).slice()
        .sort((x, y) => (y.carga || 0) - (x.carga || 0) || x.ini - y.ini);
      const linhasDoGrupo = [];
      for (const b of doGrupo) {
        const minhas = partesDe(b);
        let achou = -1;
        for (let i = 0; i < linhasDoGrupo.length; i++) {
          const livre = linhasDoGrupo[i].every(([a, z]) =>
            minhas.every((p) => p.fim < a || p.ini > z));
          if (livre) { achou = i; break; }
        }
        if (achou < 0) {
          const idx = proxima + linhasDoGrupo.length;
          if (LINHA_PRIMEIRA + idx * PASSO_LINHA > LINHA_ULTIMA) {
            out.push(Object.assign({ linha: null }, b));
            continue;
          }
          linhasDoGrupo.push([]); achou = linhasDoGrupo.length - 1;
        }
        for (const p of minhas) linhasDoGrupo[achou].push([p.ini, p.fim]);
        out.push(Object.assign({ linha: LINHA_PRIMEIRA + (proxima + achou) * PASSO_LINHA }, b));
      }
      if (linhasDoGrupo.length) {
        usadas += linhasDoGrupo.length;
        proxima += linhasDoGrupo.length + 1;   // a linha em branco entre funções
      }
    }
    return { barras: out, usadas, blocos: chaves.length };
  }

  /* ---------------------------------------------------------------
     ESCREVER
     --------------------------------------------------------------- */

  /* O rótulo vai como texto EMBUTIDO, não pela tabela compartilhada.

     Metade dos rótulos que o motor produz não existe nessa tabela —
     "ASA,2H" e "AUX. LIDER,3H" nunca foram digitados em base nenhuma.
     A primeira versão disto procurava o texto lá e, não achando,
     deixava a célula vazia: saía a barra colorida com a quantidade e
     sem dizer de que cargo era. Texto embutido resolve sem mexer na
     tabela, que é compartilhada por todas as abas e tem contadores
     próprios para manter em dia. */
  function celulaTexto(ref, estilo, texto) {
    const s = estilo ? ' s="' + estilo + '"' : '';
    return '<c r="' + ref + '"' + s + ' t="inlineStr"><is><t xml:space="preserve">'
      + escapar(texto) + '</t></is></c>';
  }
  function celulaNumero(ref, estilo, n) {
    const s = estilo ? ' s="' + estilo + '"' : '';
    return '<c r="' + ref + '"' + s + '><v>' + n + '</v></c>';
  }
  function celulaVazia(ref, estilo) {
    const s = estilo ? ' s="' + estilo + '"' : '';
    return '<c r="' + ref + '"' + s + '/>';
  }

  /* Troca as células de uma linha, mantendo as que não foram tocadas e
     inserindo as novas na ordem certa de coluna — fora de ordem, o
     Excel acusa arquivo corrompido. */
  function aplicarNaLinha(xml, linha, novas) {
    /* Três formas de a linha estar no arquivo, e as três precisam
       funcionar — a barra sumir em silêncio é o pior desfecho possível:
       o arquivo abre, parece pronto, e falta gente numa faixa de horário.

       1. com células dentro, que é o caso comum;
       2. vazia e auto-fechada, <row r="104"/>, como o Excel grava uma
          linha que existe mas nunca recebeu nada;
       3. ausente, quando a planilha nunca passou por ali. */
    const comConteudo = new RegExp('(<row r="' + linha + '"[^>]*?>)([\\s\\S]*?)(</row>)');
    const autoFechada = new RegExp('<row r="' + linha + '"([^>]*?)/>');
    /* A auto-fechada é testada PRIMEIRO, de propósito.

       O regex da linha com conteúdo é <row r="103"[^>]*?> — e numa
       linha auto-fechada o [^>]*? engole também a barra do /&gt;, de modo
       que ele casa a abertura e sai procurando o </row> adiante, numa
       linha que não é a dele. O resultado era célula escrita fora de
       qualquer <row>, que o Excel recusa. Resolvendo a auto-fechada
       antes, a ambiguidade não chega a existir. */
    const vazia = autoFechada.exec(xml);
    if (vazia) {
      const aberta = '<row r="' + linha + '"' + vazia[1] + '>';
      xml = xml.slice(0, vazia.index) + aberta + '</row>'
          + xml.slice(vazia.index + vazia[0].length);
    }
    let m = comConteudo.exec(xml);

    if (!m) {
      /* Não existe: entra antes da primeira linha de número maior, para
         não quebrar a ordem — fora de ordem o Excel acusa corrompido,
         do mesmo jeito que com as colunas. */
      const todas = [...xml.matchAll(/<row r="(\d+)"/g)];
      const depois = todas.find((r) => Number(r[1]) > linha);
      const onde = depois ? depois.index : xml.indexOf('</sheetData>');
      if (onde < 0) return xml;
      xml = xml.slice(0, onde) + '<row r="' + linha + '"></row>' + xml.slice(onde);
      m = comConteudo.exec(xml);
      if (!m) return xml;
    }

    const existentes = new Map();
    const reC = new RegExp('<c r="([A-Z]+)' + linha + '"(?:[^>]*?)(?:/>|>[\\s\\S]*?</c>)', 'g');
    let c;
    while ((c = reC.exec(m[2]))) existentes.set(c[1], c[0]);
    for (const [col, xmlCel] of novas) existentes.set(col, xmlCel);

    const ordenadas = [...existentes.entries()].sort((a, b) => numero(a[0]) - numero(b[0]));
    return xml.slice(0, m.index) + m[1] + ordenadas.map((x) => x[1]).join('') + m[3]
      + xml.slice(m.index + m[0].length);
  }

  /* Monta as células de uma aba inteira a partir do plano. */
  function barrasDoPlano(plano, molde, sinonimo) {
    const barras = [];
    for (const linha of plano.linhas) {
      const alvo = sinonimo(linha.funcao);
      if (!alvo) continue;
      const mol = moldeDe(molde, alvo.funcao, alvo.comDescricao);
      if (!mol) continue;
      for (const t of linha.proposta.turnos) {
        const ini = COLUNA_ZERO + t.inicio * POR_HORA;
        const largura = t.carga * POR_HORA;

        /* A VIRADA DA MEIA-NOITE.

           Um turno que entra às 23h e trabalha 6H sai às 05h: ele não
           termina no fim da planilha, ele dá a volta. A primeira versão
           somava as colunas e seguia em frente, escrevendo da coluna de
           23:50 para a direita — fora da grade de 24 horas, num pedaço
           da linha que ninguém olha. O efeito era uma base como o BVB,
           com necessidade às 00h, 01h e 02h e nenhuma barra lá, porque
           a onda que devia cobrir a madrugada tinha sido escrita no
           vazio.

           Agora a barra vira em dois pedaços, como no AJU: o primeiro
           vai do horário de entrada até 23:50 e leva a quantidade e o
           rótulo; o segundo começa em 00:00 e leva só a cor. */
        const partes = [];
        if (ini + largura - 1 <= COLUNA_ULTIMA) {
          partes.push({ ini, fim: ini + largura - 1 });
        } else {
          partes.push({ ini, fim: COLUNA_ULTIMA });
          const sobra = largura - (COLUNA_ULTIMA - ini + 1);
          if (sobra > 0) partes.push({ ini: COLUNA_ZERO, fim: COLUNA_ZERO + sobra - 1 });
        }
        barras.push({
          ini, fim: partes[0].fim, partes, largura,
          grupo: alvo.funcao + (alvo.comDescricao ? '|desc' : ''),
          qtd: t.qtd, carga: t.carga, hora: t.inicio,
          rotulo: alvo.funcao + ',' + t.carga + 'H',
          descricao: alvo.comDescricao ? (alvo.descricao || 'TRIAGEM/DESEMBARQUE') : null,
          mol,
        });
      }
    }
    return barras;
  }

  function escreverAba(xmlAba, barrasComLinha) {
    let xml = xmlAba;
    const porLinha = new Map();
    for (const b of barrasComLinha) {
      if (b.linha == null) continue;
      if (!porLinha.has(b.linha)) porLinha.set(b.linha, []);
      porLinha.get(b.linha).push(b);
    }
    for (const [linha, lista] of porLinha) {
      const novas = [];
      for (const b of lista) {
        const partes = (b.partes && b.partes.length)
          ? b.partes : [{ ini: b.ini, fim: b.fim }];
        const largura = b.largura || (partes.reduce((n, p) => n + (p.fim - p.ini + 1), 0));

        /* Só o primeiro pedaço leva quantidade e rótulo. O pedaço da
           madrugada é a continuação do mesmo turno, não um turno novo:
           repetir o número ali faria a planilha contar gente duas vezes
           para quem somasse a olho. No AJU ele também vem só com a cor. */
        partes.forEach((pt, iPt) => {
          let de = pt.ini;
          if (iPt === 0) {
            novas.push([letra(pt.ini), celulaNumero(letra(pt.ini) + linha, b.mol.sQtd, b.qtd)]);
            if (pt.fim >= pt.ini + 1) {
              novas.push([letra(pt.ini + 1),
                celulaTexto(letra(pt.ini + 1) + linha, b.mol.sRotulo, b.rotulo)]);
            }
            de = pt.ini + 2;
          }
          for (let k = de; k <= pt.fim; k++) {
            novas.push([letra(k), celulaVazia(letra(k) + linha, b.mol.sCorpo)]);
          }
        });

        /* A descrição só cabe em barra larga.

           Um turno de 2H ocupa doze colunas de dez minutos, e entre a
           quantidade, o rótulo que transborda e "TRIAGEM/DESEMBARQUE"
           não há espaço para os três: sobra texto cortado por cima de
           texto. De 3H para cima cabe — e é o que a aba feita à mão
           mostra, onde a descrição aparece nas barras de 3H, 4H e 6H.

           Numa barra que vira a meia-noite ela cai onde cair: no AJU, a
           da onda das 23h está escrita às 02:00, já na madrugada. O
           deslocamento é contado no tempo do turno e depois mapeado no
           pedaço que o contém. */
        if (b.descricao && largura >= 15) {
          /* No meio do turno, não a um terço.

             Conferido contra o AJU: a barra das 23h de 6H tem a
             descrição às 02:00, que é exatamente a metade de 23h→05h.
             A regra do terço acertava as barras do dia e errava as da
             virada — numa de 3H entrando às 23h ela caía em 23:50, a
             última coluna da planilha, e o texto vazava para fora da
             grade de 24 horas.

             O recuo das duas últimas colunas do pedaço é pelo mesmo
             motivo: descrição encostada na borda sai cortada. */
          const MARGEM = 12;          // duas horas: o que "TRIAGEM/DESEMBARQUE" ocupa
          let desloc = Math.floor(largura / 2);
          for (let i = 0; i < partes.length; i++) {
            const pt = partes[i];
            const tam = pt.fim - pt.ini + 1;
            if (desloc < tam) {
              let col = pt.ini + desloc;
              /* Sem margem à direita o texto sai pela borda do pedaço:
                 numa barra que entra às 20h e vira a meia-noite, o meio
                 cai às 23:00 e as seis colunas que sobram não seguram
                 "TRIAGEM/DESEMBARQUE" — ele vazava para fora da grade. */
              if (col > pt.fim - MARGEM) {
                const prox = partes[i + 1];
                col = (prox && prox.fim - prox.ini + 1 > MARGEM)
                  ? prox.ini + 1
                  : Math.max(pt.ini + 2, pt.fim - MARGEM);
              }
              novas.push([letra(col), celulaTexto(letra(col) + linha, b.mol.sRotulo, b.descricao)]);
              break;
            }
            desloc -= tam;
          }
        }
      }
      xml = aplicarNaLinha(xml, linha, novas);
    }
    return xml;
  }

  /* ---------------------------------------------------------------
     O CAMINHO INTEIRO
     --------------------------------------------------------------- */

  /* Resolve o nome do arquivo XML de cada aba. O nome visível da aba e
     o nome do arquivo dentro do zip não têm relação: a ligação passa
     pelo workbook.xml e pelo arquivo de relações. */
  function mapaDasAbas(xmlWorkbook, xmlRels) {
    const alvo = {};
    const reRel = /Id="([^"]+)"[^>]*Target="([^"]+)"/g;
    const rels = {};
    let m;
    while ((m = reRel.exec(xmlRels))) rels[m[1]] = m[2];
    const reSheet = /<sheet[^>]*name="([^"]+)"[^>]*?r:id="([^"]+)"/g;
    while ((m = reSheet.exec(xmlWorkbook))) {
      let alvoRel = rels[m[2]];
      if (!alvoRel) continue;
      alvoRel = alvoRel.replace(/^\/?xl\//, '').replace(/^\//, '');
      alvo[m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')] = 'xl/' + alvoRel;
    }
    return alvo;
  }

  const api = {
    COLUNA_ZERO, POR_HORA, LINHA_PRIMEIRA, PASSO_LINHA, LINHA_ULTIMA, COLUNA_ULTIMA,
    ORDEM_FUNCOES, ordemDoGrupo,
    letra, numero, celulasDaLinha, lerTextos, lerMolde, moldeDe,
    lerXfs, bordasDoArquivo, separarBarras,
    empacotar, barrasDoPlano, escreverAba, aplicarNaLinha, mapaDasAbas,
    celulaTexto, celulaNumero, celulaVazia,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  raiz.DimensionaXlsx = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
