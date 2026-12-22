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
     AS LINHAS
     --------------------------------------------------------------- */

  /* Uma barra por linha, e barras que não se cruzam dividem a mesma.

     É assim que a aba feita à mão se organiza: dezoito barras em sete
     linhas, porque as da manhã, da tarde e da noite não ocupam as
     mesmas colunas. Pôr cada barra numa linha própria encheria meia
     planilha; pôr todas de um cargo na mesma faz uma escrever por cima
     da outra. */
  function empacotar(barras) {
    const linhas = [];
    const out = [];
    for (const b of barras.slice().sort((x, y) => x.ini - y.ini || x.fim - y.fim)) {
      let achou = -1;
      for (let i = 0; i < linhas.length; i++) {
        if (linhas[i].every(([a, z]) => b.fim < a || b.ini > z)) { achou = i; break; }
      }
      if (achou < 0) {
        if (LINHA_PRIMEIRA + linhas.length * PASSO_LINHA > LINHA_ULTIMA) {
          out.push(Object.assign({ linha: null }, b));
          continue;
        }
        linhas.push([]); achou = linhas.length - 1;
      }
      linhas[achou].push([b.ini, b.fim]);
      out.push(Object.assign({ linha: LINHA_PRIMEIRA + achou * PASSO_LINHA }, b));
    }
    return { barras: out, usadas: linhas.length };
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
    const re = new RegExp('(<row r="' + linha + '"[^>]*>)([\\s\\S]*?)(</row>)');
    const m = re.exec(xml);
    if (!m) return xml;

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
        barras.push({
          ini, fim: ini + t.carga * POR_HORA - 1,
          qtd: t.qtd, carga: t.carga,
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
        novas.push([letra(b.ini), celulaNumero(letra(b.ini) + linha, b.mol.sQtd, b.qtd)]);
        novas.push([letra(b.ini + 1), celulaTexto(letra(b.ini + 1) + linha, b.mol.sRotulo, b.rotulo)]);
        for (let k = b.ini + 2; k <= b.fim; k++) {
          novas.push([letra(k), celulaVazia(letra(k) + linha, b.mol.sCorpo)]);
        }
        /* A descrição só cabe em barra larga.

           Um turno de 2H ocupa doze colunas de dez minutos, e entre a
           quantidade, o rótulo que transborda e "TRIAGEM/DESEMBARQUE"
           não há espaço para os três: sobra texto cortado por cima de
           texto. De 3H para cima cabe — e é o que a aba feita à mão
           mostra, onde a descrição aparece nas barras de 3H, 4H e 6H. */
        if (b.descricao && (b.fim - b.ini) >= 14) {
          const meio = b.ini + Math.max(3, Math.floor((b.fim - b.ini) / 3));
          novas.push([letra(meio), celulaTexto(letra(meio) + linha, b.mol.sRotulo, b.descricao)]);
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
    COLUNA_ZERO, POR_HORA, LINHA_PRIMEIRA, PASSO_LINHA, LINHA_ULTIMA,
    letra, numero, celulasDaLinha, lerTextos, lerMolde, moldeDe,
    empacotar, barrasDoPlano, escreverAba, aplicarNaLinha, mapaDasAbas,
    celulaTexto, celulaNumero, celulaVazia,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  raiz.DimensionaXlsx = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
