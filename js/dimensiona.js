/* OTIMIZADOR DE DISTRIBUIÇÃO DO DIMENSIONAMENTO
   ============================================================

   O arquivo de dimensionamento tem duas camadas que ninguém ligava:

   • a NECESSIDADE por função, hora a hora — quantos ASG, Aux.Líder, ASA
     de rampa, ASA de triagem e Operadores cada hora do dia pede. Fica
     num bloco logo abaixo do rótulo "Quantidade por função", e é
     calculada a partir dos voos e das equipes que estão acima dela.

   • a DISTRIBUIÇÃO — as barras "5 ASG LIMPEZA,6H" que dizem quanta gente
     entra, a que horas e com qual carga. Montada à mão, base por base.

   Este módulo faz a segunda sair da primeira.

   O QUE ELE NÃO FAZ: tocar no arquivo. A planilha é lida em memória e
   nunca aberta para escrita; o que sai daqui é uma proposta na tela,
   para comparar com a distribuição atual antes de aceitar.

   Medido no dimensionamento real de AJU, com as mesmas três ondas de
   entrada que a operação já usa: 464 horas-homem por dia viraram 406,
   com a mesma gente (98 pessoas), e cobrindo a triagem das 23h às 04h,
   que na distribuição à mão estava sem ninguém. */

(function (raiz) {
  'use strict';

  const CARGAS = [2, 3, 4, 6];         // as cargas que a operação usa

  /* Nem todo cargo aceita turno curto.

     AUX. LIDER e OPERADOR DE EQUIPAMENTOS nunca entram de 2H nem de 3H:
     são funções de condução e de equipamento, em que o tempo de abertura
     do turno come boa parte de um turno curto. A regra é da operação, não
     do otimizador — ele só precisa saber que, para esses dois, a menor
     carga disponível é 4H.

     Quem não está na tabela usa as quatro cargas. */
  const CARGA_MINIMA = [
    { oficial: 'AUX.LIDER',       minimo: 4 },
    { oficial: 'OP.EQUIPAMENTOS', minimo: 4 },
  ];

  function cargasDe(nomeOficial) {
    if (!nomeOficial) return CARGAS;
    const cargo = partirNome(nomeOficial).cargo;
    const regra = CARGA_MINIMA.find((x) => so(x.oficial) === cargo);
    return regra ? CARGAS.filter((c) => c >= regra.minimo) : CARGAS;
  }
  const MAIOR = 6;                     // a maior delas, em horas
  const HORAS = 24;

  /* ---------------------------------------------------------------
     OS NOMES DOS CARGOS
     --------------------------------------------------------------- */

  /* As duas camadas do arquivo chamam o mesmo cargo de nomes diferentes.

     Em cima, no bloco da necessidade, estão os nomes oficiais — os que
     a operação padronizou e quer ver em qualquer saída. Embaixo, nas
     barras, estão os nomes curtos do dia a dia, que ninguém vai
     reescrever: "AUX.RAMPA" virou "ASA", "OP.EQUIPAMENTOS" virou
     "OPERADOR". Não há prefixo comum entre os dois, então nenhuma
     comparação esperta resolve: é tabela mesmo, e tabela tem de ficar
     à vista para quem conhece a operação poder corrigir.

     O nome OFICIAL é sempre o da esquerda. É ele que sai na proposta. */
  const SINONIMOS = [
    { oficial: 'ASG LIMPEZA',     barras: ['ASG LIMPEZA', 'ASG'] },
    { oficial: 'AUX.LIDER',       barras: ['AUX. LIDER', 'AUX LIDER', 'AUXLIDER'] },
    { oficial: 'AUX.RAMPA',       barras: ['ASA', 'AUX. RAMPA', 'AUX RAMPA'] },
    { oficial: 'OP.EQUIPAMENTOS', barras: ['OPERADOR', 'OP. EQUIPAMENTOS', 'OP EQUIPAMENTOS'] },
  ];

  /* A especialidade vem escrita de um jeito em cima e de outro embaixo:
     a necessidade diz "AUX.RAMPA TRI-DES" no próprio nome, e a barra diz
     "TRIAGEM/DESEMBARQUE" numa célula ao lado. Sem casar as duas, a
     triagem se dissolve dentro da rampa e o buraco dela — que existe,
     e é noturno — para de aparecer. */
  const ESPECIALIDADES = [
    { marca: 'TRIAGEM', noNome: ['TRIDES', 'TRIAGEM', 'TRIDESEMBARQUE'], naDescricao: ['TRIAGEM', 'DESEMBARQUE'] },
  ];

  const so = (t) => String(t == null ? '' : t)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9]/gi, '').toUpperCase();

  /* Separa o nome oficial em cargo e especialidade: "AUX.RAMPA TRI-DES"
     é o cargo AUX.RAMPA com a especialidade de triagem. */
  function partirNome(oficial) {
    const limpo = so(oficial);
    for (const e of ESPECIALIDADES) {
      for (const marcador of e.noNome) {
        if (limpo.endsWith(marcador)) {
          return { cargo: limpo.slice(0, limpo.length - marcador.length), especialidade: e.marca };
        }
      }
    }
    return { cargo: limpo, especialidade: null };
  }

  /* A barra pertence a esta linha da necessidade?

     Compara o cargo pela tabela de sinônimos e a especialidade pela
     descrição ao lado da barra. Quem não tem especialidade de um lado
     não casa com quem tem do outro — essa é a parte que mantém a
     triagem separada da rampa. */
  function casarPadrao(barra, nomeOficial, tabela) {
    const sin = tabela || SINONIMOS;
    const alvo = partirNome(nomeOficial);

    const nomesDoCargo = (() => {
      const achado = sin.find((x) => so(x.oficial) === alvo.cargo);
      const lista = achado ? achado.barras.slice() : [];
      lista.push(achado ? achado.oficial : alvo.cargo);
      return lista.map(so);
    })();
    if (!nomesDoCargo.includes(so(barra.funcao))) return false;

    const desc = so(barra.descricao != null ? barra.descricao : barra.desc);
    const daBarra = ESPECIALIDADES.find((e) => e.naDescricao.some((w) => desc.includes(w)));
    return (daBarra ? daBarra.marca : null) === alvo.especialidade;
  }

  /* O caminho inverso: do nome oficial para o nome que vai NA BARRA.

     A planilha é escrita na língua das barras, não na dos títulos: quem
     abrir a aba nova tem de ver "ASA,6H" como vê nas que já existem. O
     primeiro sinônimo da tabela é o nome curto que a operação usa. */
  function nomeDaBarra(oficial) {
    const alvo = partirNome(oficial);
    const achado = SINONIMOS.find((x) => so(x.oficial) === alvo.cargo);
    const esp = ESPECIALIDADES.find((e) => e.marca === alvo.especialidade);
    return {
      funcao: achado ? achado.barras[0] : oficial,
      comDescricao: !!alvo.especialidade,
      descricao: esp ? esp.naDescricao.join('/') : null,
    };
  }

  /* ---------------------------------------------------------------
     LEITURA
     --------------------------------------------------------------- */

  /* O bloco da necessidade muda de linha conforme a aba — 95 em AJU, BEL
     e FOR, 96 em SSA —, então nada aqui é posição fixa. A âncora é o
     texto "Quantidade por função", e a coluna dele é a coluna onde moram
     os nomes das funções: a linha 100 tem "Staff Alocação" na coluna A, e
     procurar o primeiro texto da linha traria esse rótulo como se fosse
     função. */
  const ehAncora = (v) => typeof v === 'string' && /quantidade\s+por\s+fun/i.test(v);

  function acharAncora(linhas, maxColuna) {
    for (let r = 0; r < linhas.length; r++) {
      const linha = linhas[r] || [];
      for (let c = 0; c < Math.min(linha.length, maxColuna); c++) {
        if (ehAncora(linha[c])) return { linha: r, coluna: c };
      }
    }
    return null;
  }

  /* 3,2 vira 3 e 3,6 vira 4.

     Os números do arquivo são fracionários — múltiplos de 1,6, que é o
     fator que a operação aplica — e o Excel os exibe arredondados. Quem
     preenche à mão enxerga 3 onde está gravado 3,2 e distribui contra o
     3. Arredondar aqui é o que mantém a proposta falando a mesma língua
     da tela de quem confere. */
  const inteiro = (x) => Math.floor(Number(x) + 0.5);

  /* `colunaDeHora` existe porque a planilha é de 10 em 10 minutos e a
     necessidade é por hora: a hora h começa na coluna `base + 6h`. A
     célula é mesclada sobre as seis colunas da hora, e o valor fica só na
     primeira — por isso lê-se apenas essa. */
  function lerNecessidade(linhas, opcoes) {
    const o = opcoes || {};
    const colunaZero = o.colunaZero != null ? o.colunaZero : 5;   // F = 00:00
    const anc = acharAncora(linhas, o.maxColunaRotulo || 12);
    if (!anc) return null;

    const funcoes = [];
    for (let r = anc.linha + 1; r < linhas.length && r <= anc.linha + 12; r++) {
      const linha = linhas[r] || [];
      const bruto = linha[anc.coluna];
      const nome = typeof bruto === 'string' ? bruto.trim() : '';
      // Bloco acabou: linha sem rótulo, ou o cabeçalho da tabela de staff.
      if (!nome || /^qtd$/i.test(nome)) break;
      const horas = new Array(HORAS).fill(0);
      let algum = false;
      for (let h = 0; h < HORAS; h++) {
        /* O valor pode chegar como número, quando vem de uma biblioteca
           de planilha, ou como TEXTO, quando vem direto do XML do
           arquivo — lá "4.8" é string. Recusar a string fazia toda aba
           lida pelo caminho do XML parecer vazia, e o motor respondia
           "bloco sem números" numa planilha cheia deles. */
        const bruto = linha[colunaZero + 6 * h];
        const v = typeof bruto === 'number' ? bruto
                : (typeof bruto === 'string' && bruto.trim() !== '' ? Number(bruto) : NaN);
        if (isFinite(v) && v > 0) {
          horas[h] = inteiro(v);
          if (horas[h] > 0) algum = true;
        }
      }
      funcoes.push({ nome, horas, bruto: r, vazia: !algum });
    }
    return funcoes.length ? { ancora: anc, funcoes } : null;
  }

  /* ---------------------------------------------------------------
     O OTIMIZADOR
     --------------------------------------------------------------- */

  /* A conta de uma onda tem forma fechada, e isso é o coração daqui.

     Todos os turnos de uma onda começam na MESMA hora. Então a cobertura
     ao longo das horas seguintes é uma escada que só desce: quem tem 6H
     cobre as seis horas, quem tem 2H cobre só as duas primeiras. Chamando
     c[k] a cobertura na k-ésima hora depois da entrada,

         c0 = c1 >= c2 >= c3 >= c4 = c5

     porque 2H cobre k=0 e 1; 3H cobre 0 a 2; 4H cobre 0 a 3; 6H cobre 0 a
     5. Invertendo, a quantidade de cada carga sai direto da escada:

         n6 = c4 · n4 = c3-c4 · n3 = c2-c3 · n2 = c0-c2

     e o custo em horas-homem vale 2·c0 + c2 + c3 + 2·c4. Subindo de trás
     para frente — cada degrau é o maior entre a necessidade daquela hora
     e o degrau seguinte — chega-se ao mínimo. Não é heurística: é o menor
     valor possível, e sai numa linha reta de código.

     Conferido contra um solver de programação inteira (HiGHS) no
     dimensionamento real de AJU: mesmo resultado, 406 horas-homem, mesmo
     plano turno a turno. */
  function planoDaOnda(necessidadeDas6, cargas) {
    const d = necessidadeDas6;
    const usadas = (cargas && cargas.length ? cargas : CARGAS).slice().sort((a, b) => a - b);

    /* A escada, montada de trás para frente.

       Uma hora que só o turno mais longo alcança tem de ser coberta por
       ele: ninguém mais chega lá. Então, da maior carga para a menor, a
       cobertura acumulada em cada degrau é o maior entre o que aquela
       faixa de horas pede e o que os turnos mais longos já cobrem — e a
       quantidade de cada carga é a diferença entre dois degraus.

       Escrito assim, serve para qualquer conjunto de cargas: com as
       quatro dá a mesma conta de antes, e com só 4H e 6H dá o mínimo
       daquele par. É o ótimo exato, não uma heurística: cada degrau é
       obrigatório e nenhum é maior do que precisa. */
    const plano = {};
    let coberturaAcima = 0;
    for (let j = usadas.length - 1; j >= 0; j--) {
      const ate = usadas[j];
      const de = j > 0 ? usadas[j - 1] : 0;
      let pico = 0;
      for (let h = de; h < ate; h++) pico = Math.max(pico, d[h] || 0);
      const degrau = Math.max(pico, coberturaAcima);
      plano[ate] = degrau - coberturaAcima;
      coberturaAcima = degrau;
    }
    return plano;
  }

  /* Ondas em ordem de relógio, cada uma cobrindo só o que as anteriores
     deixaram. Enquanto as ondas não se encavalam — e não se encavalam na
     operação real, onde entram às 09h, 16h e 23h com carga máxima de 6H —
     isso é o ótimo exato. Quando se encavalam, continua válido (nunca
     deixa furo) e fica no máximo alguns por cento acima do mínimo; o
     resultado avisa quando é esse o caso. */
  function otimizar(necessidade, ondas, nomeOficial) {
    const cargas = cargasDe(nomeOficial);
    const emOrdem = (ondas || []).slice().sort((a, b) => a - b);
    /* Quem resolve é a varredura TRUNCADA; a larga fica de piso.

       A diferença entre as duas é até onde cada onda enxerga: a larga
       olha as seis horas à frente, a truncada para onde a próxima onda
       entra.

       Com ondas muitas e coladas, a larga é ruim. Numa base com
       entradas de hora em hora, ela comprometia a onda das 13h com a
       necessidade das 16h, e para alcançá-la precisava de turnos de 6H
       que passavam três horas vazias: 572 horas-homem, PIOR que a
       distribuição feita à mão. Truncando, a necessidade das 16h é
       servida pela onda das 16h, que está do lado: 278 horas, contra
       265 do mínimo exato. Com ondas espaçadas — 09h, 16h e 23h — as
       duas dão o mesmo, e esse mesmo é o ótimo.

       A larga continua aqui porque o mínimo entre duas soluções válidas
       nunca é pior que qualquer uma delas, e a conta extra é uma
       passada de 24 posições. Vale dizer que NÃO encontrei nenhum caso
       em que ela ganhe: procurei em ondas de hora em hora, ondas
       coladas com necessidade só no fim, duas ondas a uma hora com
       necessidade longa, e ondas espaçadas. Empata em todos. Se um dia
       alguém precisar enxugar isto, é candidato — só não quis tirar uma
       rede de segurança barata com base em não ter achado o caso. */
    const a = varrer(necessidade, emOrdem, false, cargas);
    const b = varrer(necessidade, emOrdem, true, cargas);
    const escolhida = (b.furos.length === 0 && (a.furos.length > 0 || b.horas < a.horas)) ? b : a;
    escolhida.exato = !temEncavalamento(emOrdem);
    return escolhida;
  }

  function varrer(necessidade, emOrdem, truncar, cargas) {
    const usadas = (cargas && cargas.length ? cargas : CARGAS);
    const falta = necessidade.slice();
    const cobertura = new Array(HORAS).fill(0);
    const turnos = [];

    for (let i = 0; i < emOrdem.length; i++) {
      const inicio = emOrdem[i];
      /* Até onde esta onda enxerga. Truncando, ela para onde a próxima
         começa: o que vem depois é problema de quem entra depois. */
      let janela = MAIOR;
      if (truncar && emOrdem.length > 1) {
        const prox = emOrdem[(i + 1) % emOrdem.length];
        /* O resto do JavaScript guarda o sinal: para a última onda do
           dia, (3 - 23) % 24 dá -20, não 4. Sem normalizar, a onda da
           noite ficava com janela negativa e não cobria nada — a
           madrugada inteira saía descoberta e a estratégia era
           descartada por deixar furo, voltando em silêncio para a
           varredura larga. */
        const ate = ((((prox - inicio) % HORAS) + HORAS) % HORAS) || HORAS;
        janela = Math.min(MAIOR, ate);
      }
      const d6 = [];
      for (let k = 0; k < MAIOR; k++) {
        d6.push(k < janela ? Math.max(0, falta[(inicio + k) % HORAS]) : 0);
      }
      const plano = planoDaOnda(d6, usadas);
      for (const carga of usadas) {
        const qtd = plano[carga];
        if (!qtd || qtd <= 0) continue;
        turnos.push({ inicio, carga, qtd });
        for (let k = 0; k < carga; k++) {
          const h = (inicio + k) % HORAS;
          cobertura[h] += qtd;
          falta[h] -= qtd;
        }
      }
    }

    const furos = [];
    for (let h = 0; h < HORAS; h++) {
      if (cobertura[h] < necessidade[h]) {
        furos.push({ hora: h, precisa: necessidade[h], tem: cobertura[h] });
      }
    }
    turnos.sort((a, b) => a.inicio - b.inicio || a.carga - b.carga);
    return {
      turnos, cobertura, furos,
      horas: turnos.reduce((n, t) => n + t.qtd * t.carga, 0),
      pessoas: turnos.reduce((n, t) => n + t.qtd, 0),
      sobra: cobertura.reduce((n, c, h) => n + Math.max(0, c - necessidade[h]), 0),
    };
  }

  /* Duas ondas se encavalam quando a distância entre elas é menor que a
     maior carga: aí um turno da primeira ainda está no pátio quando a
     segunda entra, e a conta de cada onda deixa de ser independente. */
  function temEncavalamento(ondas) {
    if (ondas.length < 2) return false;
    for (let i = 0; i < ondas.length; i++) {
      const a = ondas[i], b = ondas[(i + 1) % ondas.length];
      const distancia = ((b - a) + HORAS) % HORAS || HORAS;
      if (distancia < MAIOR) return true;
    }
    return false;
  }

  /* Há horas que onda nenhuma alcança — em AJU, as 05h às 08h, as 15h e
     as 22h ficam fora do alcance de 09h, 16h e 23h. Se a necessidade
     pedir gente ali, nenhuma combinação de cargas resolve: falta uma onda,
     e é isso que precisa ser dito, em vez de devolver uma proposta furada. */
  function horasForaDeAlcance(necessidade, ondas) {
    const alcance = new Array(HORAS).fill(false);
    for (const s of (ondas || [])) {
      for (let k = 0; k < MAIOR; k++) alcance[(s + k) % HORAS] = true;
    }
    const fora = [];
    for (let h = 0; h < HORAS; h++) if (necessidade[h] > 0 && !alcance[h]) fora.push(h);
    return fora;
  }

  /* ---------------------------------------------------------------
     AS ONDAS
     --------------------------------------------------------------- */

  /* As ondas vêm do próprio arquivo: são os horários em que a operação já
     faz gente entrar. Inventar horário novo é decisão que mexe em
     contrato e em transporte, coisas que a conta não enxerga — então o
     motor otimiza DENTRO do que existe, e mostra à parte o que uma onda a
     mais compraria. */
  function ondasDasBarras(barras) {
    const horas = new Set();
    for (const b of (barras || [])) {
      const min = b.minuto != null ? b.minuto : (b.entradaMin != null ? b.entradaMin : null);
      if (min == null) continue;
      horas.add(Math.floor(min / 60) % HORAS);
    }
    return [...horas].sort((a, b) => a - b);
  }

  /* Quanto custaria abrir uma onda a mais. Testa cada hora livre como
     candidata e devolve a melhor, com o preço em gente ao lado da
     economia em horas — porque onda nova quase sempre economiza hora e
     quase sempre custa cabeça, e quem decide precisa ver os dois. */
  function ondaExtra(porFuncao, ondas) {
    const atual = somar(porFuncao, ondas);
    let melhor = null;
    for (let h = 0; h < HORAS; h++) {
      if (ondas.includes(h)) continue;
      const r = somar(porFuncao, ondas.concat([h]));
      if (r.furos) continue;
      if (!melhor || r.horas < melhor.horas) melhor = Object.assign({ hora: h }, r);
    }
    if (!melhor) return null;
    /* Quando a onda nova fica a menos de 6 horas de uma que já existe, a
       conta por onda deixa de ser independente e este método fica
       conservador: ele não credita a uma onda a cobertura que a outra já
       deu. Medido contra um solver exato, o custo em gente pode sair
       bem acima do real — 27 contra 13, num caso. A economia em horas
       continua confiável; o custo é teto, não previsão, e a tela precisa
       dizer isso em vez de apresentar um número redondo. */
    const encavala = temEncavalamento(ondas.concat([melhor.hora]).sort((a, b) => a - b));
    return {
      hora: melhor.hora,
      horas: melhor.horas, pessoas: melhor.pessoas,
      economiaHoras: atual.horas - melhor.horas,
      custoPessoas: melhor.pessoas - atual.pessoas,
      custoEhTeto: encavala,
    };
  }

  function somar(porFuncao, ondas) {
    let horas = 0, pessoas = 0, furos = 0;
    for (const f of porFuncao) {
      const r = otimizar(f.horas, ondas, f.nome);
      horas += r.horas; pessoas += r.pessoas; furos += r.furos.length;
    }
    return { horas, pessoas, furos };
  }

  /* ---------------------------------------------------------------
     ONDAS TIRADAS DA PRÓPRIA NECESSIDADE
     --------------------------------------------------------------- */

  /* Uma base em branco não tem barra nenhuma, então não há horário de
     entrada para ler. Ele sai da necessidade.

     A curva desenha blocos: horas seguidas com gente pedida, separadas
     por horas vazias. O começo de cada bloco é uma entrada natural — é
     quando a operação precisa de alguém novo. E dentro de um bloco mais
     longo que a maior carga entram ondas a cada 6 horas, senão não há
     turno que alcance o fim dele: sem isso, três das bases do arquivo
     ficavam impossíveis de cobrir. */
  function ondasBrutas(necessidade) {
    const tem = necessidade.map((v) => v > 0);
    if (!tem.some(Boolean)) return [];
    if (tem.every(Boolean)) {
      const todas = [];
      for (let h = 0; h < HORAS; h += MAIOR) todas.push(h);
      return todas;
    }
    const out = new Set();
    for (let h = 0; h < HORAS; h++) {
      if (!tem[h] || tem[(h - 1 + HORAS) % HORAS]) continue;
      let n = 0;
      while (n < HORAS && tem[(h + n) % HORAS]) n++;
      for (let k = 0; k < n; k += MAIOR) out.add((h + k) % HORAS);
    }
    return [...out].sort((a, b) => a - b);
  }

  /* Dos blocos saem ondas demais: cinco onde a operação usa três, e
     ondas coladas só produzem turnos de 2H — muita gente para poucas
     horas. Então tira-se uma de cada vez, sempre a que deixa a escala
     com menos gente, enquanto a cobertura inteira continuar de pé.

     Rodando isso na base que já tinha distribuição feita à mão, ele
     chegou sozinho nos mesmos três horários que a operação usa, com as
     mesmas 98 pessoas — e com 406 horas-homem contra as 464 do plano
     manual. É a melhor evidência que tenho de que a regra faz sentido
     operacional, e não só aritmético. */
  function ondasSugeridas(porFuncao) {
    const comDemanda = (porFuncao || []).filter((f) => f.horas.some((v) => v > 0));
    if (!comDemanda.length) return [];
    const brutas = new Set();
    for (const f of comDemanda) for (const h of ondasBrutas(f.horas)) brutas.add(h);
    let atual = [...brutas].sort((a, b) => a - b);

    const conta = (ondas) => {
      let horas = 0, pessoas = 0, furos = 0;
      for (const f of comDemanda) {
        const r = otimizar(f.horas, ondas, f.nome);
        horas += r.horas; pessoas += r.pessoas; furos += r.furos.length;
      }
      return { horas, pessoas, furos };
    };

    while (atual.length > 1) {
      let melhor = null;
      for (const h of atual) {
        const cand = atual.filter((x) => x !== h);
        const r = conta(cand);
        if (r.furos) continue;
        if (!melhor || r.pessoas < melhor.pessoas
            || (r.pessoas === melhor.pessoas && r.horas < melhor.horas)) {
          melhor = { pessoas: r.pessoas, horas: r.horas, ondas: cand };
        }
      }
      if (!melhor) break;
      atual = melhor.ondas;
    }
    return atual;
  }

  /* ---------------------------------------------------------------
     A PROPOSTA INTEIRA
     --------------------------------------------------------------- */

  /* Junta tudo: lê a necessidade, otimiza cada função dentro das ondas, e
     põe lado a lado com a distribuição que já está no arquivo. O que sai
     daqui é material de decisão — não substitui nada sozinho. */
  function propor(linhas, barras, opcoes) {
    const o = opcoes || {};
    const lido = lerNecessidade(linhas, o);
    if (!lido) {
      return { erro: 'Não achei o bloco "Quantidade por função" nesta aba.' };
    }
    const comNecessidade = lido.funcoes.filter((f) => !f.vazia);
    if (!comNecessidade.length) {
      return { erro: 'O bloco "Quantidade por função" está sem números nesta aba.' };
    }

    /* De onde vêm os horários de entrada, em ordem de preferência:
       os que o chamador mandou, os que já estão nas barras da aba, e —
       para a base em branco, que não tem nem um nem outro — os que a
       própria necessidade indica. */
    let ondas = (o.ondas && o.ondas.length) ? o.ondas.slice().sort((a, b) => a - b)
              : ondasDasBarras(barras);
    let ondasDeOnde = ondas.length ? (o.ondas ? 'informadas' : 'do arquivo') : 'da necessidade';
    if (!ondas.length) ondas = ondasSugeridas(comNecessidade);
    if (!ondas.length) {
      return { erro: 'Esta aba não tem barras nem necessidade suficiente para eu sugerir horários de entrada.' };
    }

    const casar = o.casar || ((b, nome) => casarPadrao(b, nome, o.sinonimos));

    const linhasProposta = [];
    let horas = 0, pessoas = 0, furos = 0, foraTotal = [];
    const usadas = new Set();
    for (const f of comNecessidade) {
      const fora = horasForaDeAlcance(f.horas, ondas);
      const r = otimizar(f.horas, ondas, f.nome);
      const atual = coberturaAtual(barras, f.nome, casar);
      for (const b of atual.barras) usadas.add(b);
      linhasProposta.push({
        funcao: f.nome, necessidade: f.horas,
        proposta: r, atual,
        fora,
      });
      horas += r.horas; pessoas += r.pessoas; furos += r.furos.length;
      if (fora.length) foraTotal = foraTotal.concat(fora.map((h) => ({ funcao: f.nome, hora: h })));
    }

    const totalAtual = linhasProposta.reduce((a, l) => ({
      horas: a.horas + l.atual.horas, pessoas: a.pessoas + l.atual.pessoas,
      furos: a.furos + l.atual.furos.length,
    }), { horas: 0, pessoas: 0, furos: 0 });

    /* As barras que não casaram com nenhuma linha da necessidade.

       Numa base grande isso é um terço do arquivo: supervisores, líderes,
       agentes de pax, encarregados — cargos reais, com gente escalada,
       que simplesmente não têm linha no bloco de necessidade. Eles não
       entram na otimização, e é exatamente por isso que precisam ser
       DITOS: uma proposta que mostra "406h contra 464h" sem avisar que
       deixou 97 horas de fora está comparando coisas diferentes e
       passando a impressão de que cobre o arquivo inteiro. */
    const foraDaNecessidade = [];
    const porCargo = new Map();
    for (const b of (barras || [])) {
      if (usadas.has(b)) continue;
      const chave = String(b.funcao || '?')
        + (/(TRIAGEM|DESEMBARQUE)/i.test(String(b.descricao || b.desc || '')) ? ' (triagem)' : '');
      if (!porCargo.has(chave)) porCargo.set(chave, { cargo: chave, horas: 0, pessoas: 0 });
      const reg = porCargo.get(chave);
      reg.horas += Number(b.qtd || 0) * Number(b.ch || b.carga || 0);
      reg.pessoas += Number(b.qtd || 0);
      foraDaNecessidade.push(b);
    }

    return {
      ondas, ondasDeOnde, linhas: linhasProposta,
      total: { horas, pessoas, furos },
      totalAtual,
      exato: !temEncavalamento(ondas),
      foraDeAlcance: foraTotal,
      extra: ondaExtra(comNecessidade, ondas),
      foraDaNecessidade: [...porCargo.values()].sort((a, b) => b.horas - a.horas),
      horasForaDaNecessidade: [...porCargo.values()].reduce((n, r) => n + r.horas, 0),
    };
  }

  /* A cobertura que a distribuição de hoje produz, para a comparação ter
     os dois lados. `casar` decide quais barras pertencem a cada linha da
     necessidade — os nomes não batem entre as duas camadas ("ASA rampa"
     em cima, "ASA" com a descrição TRIAGEM/DESEMBARQUE embaixo), e essa
     amarração é do chamador, que conhece o arquivo. */
  function coberturaAtual(barras, nomeFuncao, casar) {
    const minhas = (barras || []).filter((b) => (casar ? casar(b, nomeFuncao) : false));
    const cobertura = new Array(HORAS).fill(0);
    for (const b of minhas) {
      const min = b.minuto != null ? b.minuto : b.entradaMin;
      const ini = Math.floor((min || 0) / 60) % HORAS;
      const carga = Number(b.ch || b.carga || 0);
      for (let k = 0; k < carga; k++) cobertura[(ini + k) % HORAS] += Number(b.qtd || 0);
    }
    return {
      barras: minhas, cobertura,
      horas: minhas.reduce((n, b) => n + Number(b.qtd || 0) * Number(b.ch || b.carga || 0), 0),
      pessoas: minhas.reduce((n, b) => n + Number(b.qtd || 0), 0),
      furos: [],
    };
  }

  /* Preenche os furos da cobertura atual contra uma necessidade. Separado
     de `coberturaAtual` porque a necessidade só é conhecida depois. */
  function marcarFuros(atual, necessidade) {
    atual.furos = [];
    for (let h = 0; h < HORAS; h++) {
      if (atual.cobertura[h] < necessidade[h]) {
        atual.furos.push({ hora: h, precisa: necessidade[h], tem: atual.cobertura[h] });
      }
    }
    return atual;
  }

  const api = {
    CARGAS, CARGA_MINIMA, cargasDe, HORAS, SINONIMOS, ESPECIALIDADES,
    casarPadrao, partirNome, nomeDaBarra, varrer, ondasBrutas, ondasSugeridas,
    lerNecessidade, acharAncora, inteiro,
    planoDaOnda, otimizar, temEncavalamento, horasForaDeAlcance,
    ondasDasBarras, ondaExtra, propor, coberturaAtual, marcarFuros,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  raiz.Dimensiona = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
