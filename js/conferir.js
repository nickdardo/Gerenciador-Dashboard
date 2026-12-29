/* ══════════════════════════════════════════════════════════════════
   CONFERIR — auditoria de uma escala pronta e comparação com a do painel

   O caso de todo dia é este: chega uma escala já montada, à mão ou por
   outra base, e a pergunta é se ela está legal. O painel já sabia
   responder isso — o validador cobra dias seguidos sem folga, piso de
   folgas, cota semanal, folgas coladas, domingo, conjugada e ilha —, só
   que a resposta só existia para a escala que o próprio painel tinha
   acabado de gerar. Este módulo abre essa porta para um arquivo de fora.

   A segunda pergunta é "dá para melhorar?", e ela não se responde com um
   veredito. Responde-se pondo ao lado a escala que o painel faria para a
   MESMA equipe, no mesmo mês, no mesmo regime — e mostrando em que cada
   uma ganha. Daí a comparação ser por colunas nomeadas, e não por uma
   nota única: uma nota esconde a troca, e os pesos dela viram discussão.

   Nada aqui altera a escala que chegou. Medir e reescrever são coisas
   diferentes, e misturá-las faria o conferente mentir sobre o que ele
   está conferindo.
   ══════════════════════════════════════════════════════════════════ */

(function (raiz) {
  'use strict';

  const E = (typeof module !== 'undefined' && module.exports)
    ? require('./folgas-engine.js') : raiz.FolgaEngine;

  /* As folgas que o PAINEL decide. Férias, curso e abono são fato da
     vida do colaborador, não escolha de escala: ao gerar a versão do
     painel para comparar, eles ficam onde estão. Limpar tudo daria uma
     comparação entre uma escala real e uma fantasia sem férias. */
  const FOLGA_DECIDIDA = ['F', 'FA'];

  const pessoasDe = (model) => (model && model.sheets ? model.sheets : [])
    .flatMap((s) => (s.blocks || []).flatMap((b) => (b.groups || []).flatMap((g) => g.emps || [])));

  const ehFolga = (c, st) => { const k = E.kind(c, st); return k === 'offC' || k === 'offX'; };

  function desvio(v) {
    if (!v.length) return 0;
    const m = v.reduce((a, b) => a + b, 0) / v.length;
    return Math.sqrt(v.reduce((a, b) => a + (b - m) * (b - m), 0) / v.length);
  }

  /* ---------------------------------------------------------------
     MEDIR
     --------------------------------------------------------------- */

  function medir(model, st) {
    const D = model.month.days, dow = model.month.dow;
    const gente = pessoasDe(model);
    const n = gente.length;

    const porDia = new Array(D).fill(0);
    const domPorPessoa = [], fdsPorPessoa = [], folgasPorPessoa = [];
    let comAlguma = 0;
    let maiorSeq = 0, comSeqLonga = 0, comConjugada = 0;

    for (const e of gente) {
      let dom = 0, fds = 0, tot = 0, seqTrab = 0, piorMinha = 0, colada = 0, parMax = 0;
      for (let d = 0; d < D; d++) {
        const c = E.eff(e, d);
        if (ehFolga(c, st)) {
          porDia[d]++; tot++;
          if (dow[d] === 0) dom++;
          if (dow[d] === 0 || dow[d] === 6) fds++;
          seqTrab = 0;
          colada++; if (colada > parMax) parMax = colada;
        } else {
          seqTrab++; if (seqTrab > piorMinha) piorMinha = seqTrab;
          colada = 0;
        }
      }
      domPorPessoa.push(dom); fdsPorPessoa.push(fds); folgasPorPessoa.push(tot);
      if (tot > 0) comAlguma++;
      if (piorMinha > maiorSeq) maiorSeq = piorMinha;
      if (piorMinha >= 7) comSeqLonga++;
      if (parMax >= 2) comConjugada++;
    }

    const faixa = (v) => ({
      media: v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0,
      min: v.length ? Math.min(...v) : 0,
      max: v.length ? Math.max(...v) : 0,
      desvio: desvio(v),
    });

    /* Em que pé a escala chegou.

       Descoberto subindo os arquivos reais do usuário: uma escala de
       INÍCIO, sem folga nenhuma, produz centenas de erros de "faltam
       folgas" e "dias seguidos sem folga" — todos verdadeiros e todos
       inúteis. O conferente precisa saber distinguir "escala errada" de
       "escala que ainda não foi feita", senão ele afoga o usuário em
       vermelho na primeira vez que ele erra o arquivo. */
    const situacao = comAlguma === 0 ? 'em-branco'
      : comAlguma < n * 0.5 ? 'parcial' : 'preenchida';

    return {
      pessoas: n, dias: D, situacao, pessoasComFolga: comAlguma,
      diaria: Object.assign(faixa(porDia), { porDia: porDia.slice() }),
      domingos: faixa(domPorPessoa),
      fimDeSemana: faixa(fdsPorPessoa),
      folgas: faixa(folgasPorPessoa),
      sequencia: { maior: maiorSeq, pessoas: comSeqLonga },
      conjugadas: { pessoas: comConjugada },
    };
  }

  /* ---------------------------------------------------------------
     AUDITAR
     --------------------------------------------------------------- */

  /* O validador escreve em e.issues. Ele é chamado aqui sobre o modelo
     que veio do arquivo, exatamente como seria sobre um recém-gerado —
     é o mesmo conferente, e é isso que faz a auditoria valer: se um dia
     a regra mudar, muda nos dois lugares ao mesmo tempo. */
  /* `regras` é a lista de tipos que a tela quer ver; sem ela, tudo.

     O filtro mora AQUI e não na pintura, de propósito: a contagem do
     resumo — regras quebradas, avisos, pessoas com erro — tem de bater
     com a lista logo abaixo dela. Filtrar só na hora de desenhar faria
     o cabeçalho dizer 115 e a lista mostrar 12. */
  function auditar(model, st, regras) {
    for (const e of pessoasDe(model)) e.issues = [];
    E.validate(model, st);

    const querTudo = !regras || !regras.length;
    const querido = new Set(regras || []);
    /* Aviso sem tipo é aviso que alguém esqueceu de catalogar: entra
       sempre, porque sumir calado é pior do que aparecer fora de hora. */
    const entra = (i) => querTudo || !i.tipo || querido.has(i.tipo);

    /* Erro e aviso são problema; `info` é informação — "esta pessoa
       ficou com 1 domingo" não é regra quebrada. Por isso o info só
       aparece quando a regra dele foi marcada de propósito: ligado
       sempre, afogaria a lista com uma linha por pessoa; escondido
       sempre, a caixa de seleção não faria nada ao ser marcada, que foi
       exatamente o que aconteceu na primeira versão. */
    const nivelEntra = (i) => (i.lv === 'erro' || i.lv === 'aviso')
      || (i.lv === 'info' && !!i.tipo && querido.has(i.tipo));

    /* Antes de filtrar, a conta cheia por tipo — é com ela que a tela
       diz "há 103 de cota semanal que o senhor não está vendo", em vez
       de deixar o número sumir sem explicação. */
    const porTipo = {};
    {
      /* Contado por PESSOA e por texto, não por registro.

         Quem está em duas abas gera o mesmo aviso duas vezes, e a lista
         de problemas junta os dois — então contar registros faria o
         cabeçalho dizer 6 onde a lista mostra 3. As duas contas olham a
         mesma escala e têm de fechar. */
      const vistos = new Set();
      for (const e of pessoasDe(model)) {
        const quem = String(e.mat || e.name || '').trim().toUpperCase();
        for (const i of (e.issues || [])) {
          if (!['erro', 'aviso', 'info'].includes(i.lv)) continue;
          const t = i.tipo || '(sem tipo)';
          const chave = quem + '|' + t + '|' + i.t;
          if (vistos.has(chave)) continue;
          vistos.add(chave);
          porTipo[t] = (porTipo[t] || 0) + 1;
        }
      }
    }

    let problemas = [];
    let erros = 0, avisos = 0, infos = 0, comErro = 0;
    for (const e of pessoasDe(model)) {
      const meus = (e.issues || []).filter((i) => nivelEntra(i) && entra(i));
      if (!meus.length) continue;
      const nErro = meus.filter((i) => i.lv === 'erro').length;
      const nInfo = meus.filter((i) => i.lv === 'info').length;
      erros += nErro;
      avisos += meus.length - nErro - nInfo;
      infos += nInfo;
      if (nErro) comErro++;
      problemas.push({
        nome: e.name || '', mat: e.mat || '', grupo: e._g ? (e._g.name || e._g.label || '') : '',
        itens: meus.map((i) => ({ lv: i.lv, t: i.t, tipo: i.tipo || '' })),
      });
    }
    /* Uma pessoa que aparece em duas abas vira dois registros, e os dois
       carregam o MESMO problema — foi o que apareceu no espelho do MCP,
       onde três pessoas estão lançadas na manhã e na noite. Mostrar o
       mesmo aviso duas vezes faz parecer que são seis casos. */
    const porPessoa = new Map();
    for (const p of problemas) {
      const chave = String(p.mat || p.nome).trim().toUpperCase();
      const antes = porPessoa.get(chave);
      if (!antes) { porPessoa.set(chave, p); continue; }
      for (const it of p.itens) {
        if (!antes.itens.some((x) => x.lv === it.lv && x.t === it.t)) antes.itens.push(it);
      }
      if (p.grupo && antes.grupo && !antes.grupo.includes(p.grupo)) antes.grupo += ' · ' + p.grupo;
    }
    problemas = [...porPessoa.values()];
    erros = problemas.reduce((n, p) => n + p.itens.filter((i) => i.lv === 'erro').length, 0);
    avisos = problemas.reduce((n, p) => n + p.itens.filter((i) => i.lv === 'aviso').length, 0);
    infos = problemas.reduce((n, p) => n + p.itens.filter((i) => i.lv === 'info').length, 0);
    comErro = problemas.filter((p) => p.itens.some((i) => i.lv === 'erro')).length;

    /* Erro primeiro, e dentro disso quem tem mais: a lista é lida de
       cima para baixo por quem vai consertar. */
    problemas.sort((a, b) => {
      const ea = a.itens.filter((i) => i.lv === 'erro').length;
      const eb = b.itens.filter((i) => i.lv === 'erro').length;
      return eb - ea || b.itens.length - a.itens.length;
    });

    const metricas = medir(model, st);
    return {
      problemas,
      regras: { erros, avisos, infos, pessoasComErro: comErro, pessoas: pessoasDe(model).length },
      metricas,
      porTipo,
      /* NÃO se chama `regras`: esse nome já é do objeto com as contagens
         (erros, avisos, pessoasComErro). A primeira versão o atropelou e
         o cabeçalho da tela passou a mostrar "undefined" em todos os
         números, sem erro nenhum no console. */
      regrasEscolhidas: regras ? regras.slice() : null,
      /* A lista de problemas continua existindo mesmo numa escala em
         branco — quem quiser ver, vê. O que muda é que a tela não
         começa por ela. */
      situacao: metricas.situacao,
    };
  }

  /* ---------------------------------------------------------------
     A VERSÃO DO PAINEL
     --------------------------------------------------------------- */

  /* Uma cópia da escala que chegou, com as folgas apagadas e geradas de
     novo. Mesma equipe, mesmo mês, mesma carga horária, mesmo histórico
     do mês anterior — sem isso a comparação não seria entre duas formas
     de resolver o MESMO problema, e qualquer diferença poderia vir de
     terem recebido problemas diferentes. */
  function versaoDoPainel(model, st) {
    const copia = clonar(model);
    for (const e of pessoasDe(copia)) {
      const D = copia.month.days;
      for (let d = 0; d < D; d++) {
        if (FOLGA_DECIDIDA.includes(String(e.fixed[d] || '').toUpperCase().trim())) e.fixed[d] = '';
        if (FOLGA_DECIDIDA.includes(String(e.manual[d] || '').toUpperCase().trim())) e.manual[d] = '';
      }
      e.gen = new Array(D).fill('');
      e.issues = [];
    }
    E.generate(copia, st);
    return copia;
  }

  /* Cópia funda do que o gerador mexe. Não usa JSON.parse(JSON.stringify)
     no modelo inteiro porque ele carrega referências cruzadas (cada
     colaborador aponta para o grupo dele), e o JSON as transformaria em
     cópias soltas — o gerador então contaria a carga do grupo errado. */
  function clonar(model) {
    const m = {
      month: Object.assign({}, model.month, { dow: model.month.dow.slice() }),
      unknownCodes: (model.unknownCodes || []).slice(),
      empCount: model.empCount,
      sheets: (model.sheets || []).map((s) => ({
        name: s.name, path: s.path,
        chTable: (s.chTable || []).map((x) => Object.assign({}, x)),
        blocks: (s.blocks || []).map((b) => ({
          title: b.title, headerRow: b.headerRow, dateRow: b.dateRow,
          cur: (b.cur || []).slice(), prevCols: (b.prevCols || []).slice(),
          prevDates: (b.prevDates || []).slice(),
          groups: (b.groups || []).map((g) => ({
            label: g.label, name: g.name,
            emps: (g.emps || []).map((e) => Object.assign({}, e, {
              fixed: (e.fixed || []).slice(), prev: (e.prev || []).slice(),
              gen: (e.gen || []).slice(), manual: (e.manual || []).slice(),
              issues: [], _g: null,
            })),
          })),
        })),
      })),
    };
    return m;
  }

  /* ---------------------------------------------------------------
     COMPARAR
     --------------------------------------------------------------- */

  /* Cada coluna diz o que mede, para que lado é melhor e por quê. Nada
     de nota única: uma escala que ganha em três colunas e perde em três
     não cabe num número, e o número decidiria por pesos que ninguém
     combinou. Quando a diferença é menor que a tolerância, é empate —
     dizer que uma ganhou por 0,04 de desvio seria ruído vendido como
     conclusão. */
  const COLUNAS = [
    { id: 'erros', rotulo: 'Regras quebradas', menorEhMelhor: true, tol: 0,
      valor: (r) => r.regras.erros,
      texto: (v) => (v === 0 ? 'nenhuma' : v + (v === 1 ? ' erro' : ' erros')),
      porque: 'É a única coluna que não é preferência: erro é regra quebrada.' },
    { id: 'avisos', rotulo: 'Avisos', menorEhMelhor: true, tol: 0,
      valor: (r) => r.regras.avisos,
      texto: (v) => (v === 0 ? 'nenhum' : String(v)),
      porque: 'Não impedem a escala de rodar, mas cada um é algo que alguém vai questionar.' },
    { id: 'equilibrio', rotulo: 'Equilíbrio diário', menorEhMelhor: true, tol: 0.15,
      valor: (r) => r.metricas.diaria.desvio,
      texto: (v, r) => v.toFixed(2) + ' (de ' + r.metricas.diaria.min + ' a ' + r.metricas.diaria.max + ' por dia)',
      porque: 'Mede se a gente de folga está espalhada pelo mês ou empilhada em alguns dias.' },
    { id: 'domingos', rotulo: 'Domingos de folga', menorEhMelhor: false, tol: 0.1,
      valor: (r) => r.metricas.domingos.media,
      texto: (v, r) => v.toFixed(2) + ' por pessoa (de ' + r.metricas.domingos.min + ' a ' + r.metricas.domingos.max + ')',
      porque: 'Domingo tem menos voo, então folga nele custa menos à operação e vale mais para quem trabalha.' },
    { id: 'conjugadas', rotulo: 'Com folgas conjugadas', menorEhMelhor: false, tol: 0,
      valor: (r) => r.metricas.conjugadas.pessoas,
      texto: (v, r) => v + ' de ' + r.metricas.pessoas + ' pessoas',
      porque: 'Duas folgas juntas valem mais que duas soltas para quem as recebe.' },
    { id: 'sequencia', rotulo: 'Maior sequência trabalhada', menorEhMelhor: true, tol: 0,
      valor: (r) => r.metricas.sequencia.maior,
      texto: (v, r) => v + ' dias seguidos' + (r.metricas.sequencia.pessoas ? ' · ' + r.metricas.sequencia.pessoas + ' pessoa(s) acima de 6' : ''),
      porque: 'Sequência longa é onde o atestado aparece.' },
    { id: 'justica', rotulo: 'Fim de semana repartido', menorEhMelhor: true, tol: 0.1,
      valor: (r) => r.metricas.fimDeSemana.desvio,
      texto: (v, r) => v.toFixed(2) + ' (de ' + r.metricas.fimDeSemana.min + ' a ' + r.metricas.fimDeSemana.max + ' por pessoa)',
      porque: 'Mede se o fim de semana está repartido ou concentrado nos mesmos.' },
  ];

  function comparar(resA, resB, rotuloA, rotuloB) {
    const colunas = COLUNAS.map((c) => {
      const a = c.valor(resA), b = c.valor(resB);
      const dif = a - b;
      const empate = Math.abs(dif) <= c.tol;
      const vence = empate ? null : (c.menorEhMelhor ? (dif < 0 ? 'a' : 'b') : (dif > 0 ? 'a' : 'b'));
      return { id: c.id, rotulo: c.rotulo, porque: c.porque,
        a, b, textoA: c.texto(a, resA), textoB: c.texto(b, resB), vence, empate };
    });
    const ganhouA = colunas.filter((c) => c.vence === 'a').length;
    const ganhouB = colunas.filter((c) => c.vence === 'b').length;

    /* O resumo em palavras, e com a ressalva no lugar certo. Erro de
       regra não se compensa com equilíbrio bonito: se uma das duas
       quebra regra e a outra não, é isso que o resumo diz primeiro. */
    const errosA = resA.regras.erros, errosB = resB.regras.erros;
    let veredito;
    if (errosA !== errosB) {
      const limpa = errosA < errosB ? rotuloA : rotuloB;
      const suja = errosA < errosB ? rotuloB : rotuloA;
      const n = Math.abs(errosA - errosB);
      veredito = `${limpa} quebra ${n} regra(s) a menos que ${suja}. Antes de olhar o resto, é isso que decide.`;
    } else if (ganhouA === 0 && ganhouB === 0) {
      /* Empate em TODAS as colunas é uma resposta de valor, não uma
         falta de resposta: quer dizer que a escala que chegou já é, nas
         contas que importam, o que o painel faria. */
      veredito = `As duas são equivalentes em todas as ${colunas.length} colunas medidas: `
        + `${rotuloA} já está, nestas contas, no mesmo ponto que ${rotuloB} chegaria. Não há o que melhorar aqui.`;
    } else if (ganhouA === ganhouB) {
      veredito = `Empate: ${rotuloA} e ${rotuloB} ganham ${ganhouA} coluna(s) cada. A escolha é de preferência, não de qualidade.`;
    } else {
      const quem = ganhouA > ganhouB ? rotuloA : rotuloB;
      veredito = `${quem} ganha em ${Math.max(ganhouA, ganhouB)} das ${colunas.length} colunas, contra ${Math.min(ganhouA, ganhouB)}. Vale olhar coluna a coluna: não há nota única aqui de propósito.`;
    }
    return { colunas, ganhouA, ganhouB, veredito, rotuloA, rotuloB };
  }

  const api = { auditar, medir, versaoDoPainel, comparar, pessoasDe, COLUNAS, FOLGA_DECIDIDA };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  raiz.Conferir = api;
}(typeof window !== 'undefined' ? window : globalThis));
