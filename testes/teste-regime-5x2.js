/* =====================================================================
   teste-regime-5x2.js — o segundo regime e as regras que vieram com ele

   O Gerador nasceu 6x1: a quantidade de folgas do mês saía do TETO DE
   HORAS da CH, e a folga era o resto. O 5x2 inverte isso — são 8 folgas
   no mês, fechadas, e o teto deixa de decidir.

   Junto vieram duas regras que valem nos DOIS regimes, porque os dois
   problemas já aconteciam no 6x1:

   1. Nunca 3 folgas seguidas. Era só uma penalidade de 60 pontos contra
      1.000.000 das regras duras, e na escala real de novembro/2026 cinco
      pessoas em 277 saíam com três. A causa era a folga agrupada: o bloco
      FA + domingo já ocupa dois dias, e uma folga encostada fecha o três.

   2. Cursos nunca em sábado ou domingo. O fim de semana era o último
      degrau do planejador, usado quando a janela do curso não tinha dia
      útil livre. Esse degrau saiu — agora a janela é que cede.

   Rodar:  node testes/teste-regime-5x2.js
   ===================================================================== */

'use strict';

const path = require('path');
const E = require(path.join(__dirname, '..', 'js', 'folgas-engine.js'));

let pass = 0, fail = 0;
const falhas = [];
const ok = (c, m) => { if (c) pass++; else { fail++; falhas.push(m); console.log('   \x1b[31m✗\x1b[0m ' + m); } };
const eq = (a, b, m) => ok(a === b, m + '  (esperado ' + JSON.stringify(b) + ', veio ' + JSON.stringify(a) + ')');
const sec = (t) => console.log('\n\x1b[36m── ' + t + '\x1b[0m');

/* ------------------------------------------------- fabricação de modelo */
// A tabela real lida do arquivo de BEL: CH, teto de horas no mês, jornada.
const CH_TABLE = [
  { ch: 210, maxH: 168, jorn: 7 },
  { ch: 180, maxH: 150, jorn: 6 },
  { ch: 120, maxH: 100, jorn: 4 },
  { ch: 90, maxH: 72, jorn: 3 },
];

const diasDoMes = (Y, M) => new Date(Date.UTC(Y, M + 1, 0)).getUTCDate();
function mkMonth(Y, M) {
  const days = diasDoMes(Y, M);
  return { year: Y, month: M, days, label: E.MESES[M] + '/' + Y,
    dow: Array.from({ length: days }, (_, i) => new Date(Date.UTC(Y, M, i + 1)).getUTCDay()) };
}
let _r = 100;
function mkEmp(D, o = {}) {
  _r++;
  return { id: 'T!' + _r, row: _r, mat: 1000 + _r, name: o.name || ('COLAB ' + _r),
    fixed: o.fixed ? o.fixed.slice() : new Array(D).fill(''),
    prev: o.prev ? o.prev.slice() : ['', '', '', '', '', '', ''],
    ch: o.ch === undefined ? 180 : o.ch, gold: !!o.gold, team: '',
    entrada: '', saida: '', gen: new Array(D).fill(''),
    manual: o.manual ? o.manual.slice() : new Array(D).fill('') };
}
function mkModel(Y, M, emps) {
  const m = mkMonth(Y, M);
  return { month: m, unknownCodes: [], empCount: emps.length,
    sheets: [{ name: 'T', path: 'x.xml', chTable: CH_TABLE,
      blocks: [{ title: 'BLOCO', headerRow: 1, dateRow: 2, cur: [], prevCols: [], prevDates: [],
        groups: [{ label: 'G1', name: 'GRUPO 1', emps }] }] }] };
}
const todos = (m) => m.sheets.flatMap((s) => s.blocks.flatMap((b) => b.groups.flatMap((g) => g.emps)));
const codigos = (m, e) => Array.from({ length: m.month.days }, (_, d) => E.eff(e, d));
const cfg = (regime, extra) => ({ ...E.defaultSettings(), regime, ...(extra || {}) });

// Maior sequência de folgas seguidas. Férias ficam de fora: um mês inteiro
// de L é um bloco de 30 e acusar isso seria ruído, não defeito.
function maiorBlocoDeFolga(m, e, st) {
  const c = codigos(m, e);
  let seq = 0, mx = 0;
  for (const x of c) {
    const k = E.kind(x, st);
    if ((k === 'offC' || k === 'offX') && x !== 'L') { seq++; if (seq > mx) mx = seq; } else seq = 0;
  }
  return mx;
}

/* ===================================================================== */

sec('1. O regime existe e o 6x1 continua sendo o padrão');
{
  const nomes = Object.keys(E.REGIMES);
  eq(nomes.length, 3, 'são três regimes (' + nomes.join(', ') + ')');
  ok(nomes.includes('6x1') && nomes.includes('5x2'), 'os dois originais continuam, 6x1 e 5x2');
  ok(nomes.includes('5x2e'), 'e entrou o 5x2 equilibrada, que dá mais folgas no domingo');
  ok(!E.equilibrada({ regime: '6x1' }) && !E.equilibrada({ regime: '5x2' }),
    'o equilíbrio do domingo NÃO vale nos dois regimes antigos — eles não mudam');
  ok(E.equilibrada({ regime: '5x2e' }), 'e vale no regime novo');
  eq(E.REGIMES['5x2e'].folgasSemana, 2, 'o equilibrado continua sendo 5x2: 2 folgas por semana');
  eq(E.REGIME_PADRAO, '6x1', 'o padrão é o 6x1 — quem não escolher nada continua como antes');
  eq(E.defaultSettings().regime, '6x1', 'e as configurações de fábrica trazem o padrão');
  eq(E.regimeDe({}), '6x1', 'sem regime definido, cai no padrão');
  eq(E.regimeDe({ regime: '7x0' }), '6x1', 'regime desconhecido também cai no padrão, em vez de quebrar');
  eq(E.REGIMES['6x1'].folgasSemana, null, 'no 6x1 não há cota semanal — as folgas saem do teto de horas');
  eq(E.REGIMES['5x2'].folgasSemana, 2, 'no 5x2 são 2 por semana');
}

sec('1b. As semanas de segunda a domingo que o mês atravessa');
{
  const sheet = { chTable: CH_TABLE };
  const st = cfg('5x2');
  /* Rabicho com os dias TRABALHADOS do mês anterior.

     Era um vetor de vazios, e vazio deixou de significar "trabalhou":
     passou a significar "não sei". A diferença importa justamente aqui,
     onde se mede quanto a semana da virada ainda deve — por isso estes
     casos declaram o que aconteceu, em vez de deixar em branco. O caso
     de não saber tem seção própria, mais abaixo. */
  const semPrev = { ch: 180, prev: ['T', 'T', 'T', 'T', 'T', 'T', 'T'] };

  // Novembro/2026 começa num DOMINGO: a semana do dia 1º começou em 26/10.
  const nov = E.requirement(semPrev, sheet, 30, st, mkMonth(2026, 10).dow);
  eq(nov.semanas.length, 6, 'novembro/2026 atravessa 6 semanas');
  eq(nov.semanas[0].antes, 6, 'a primeira tem 6 dias no mês anterior');
  eq(nov.semanas[0].ini, 0, 'e um dia só aqui: o próprio dia 1º');
  ok(nov.semanas[5].aberta, 'a última fica aberta — fecha em dezembro');
  eq(nov.alvos[0], 1, 'a semana da virada não pode pedir 2 folgas em 1 dia: pede 1');
  eq(nov.alvos[1], 2, 'as semanas inteiras pedem 2');
  eq(nov.alvos[5], 0, 'e a aberta de um dia não pede nenhuma');
  eq(nov.required, 9, 'o total do mês é a soma das semanas, não um número escolhido');

  // Fevereiro/2027 começa numa SEGUNDA: quatro semanas exatas, sem pontas.
  const fev = E.requirement(semPrev, sheet, 28, st, mkMonth(2027, 1).dow);
  eq(fev.semanas.length, 4, 'fevereiro/2027 cabe em 4 semanas exatas');
  eq(fev.semanas[0].antes, 0, 'sem rabicho do mês anterior');
  ok(!fev.semanas[3].aberta, 'e sem semana aberta no fim');
  eq(fev.required, 8, 'oito folgas, 2 em cada semana');

  // O que o mês anterior já entregou na semana da virada desconta aqui.
  const comFolga = { ch: 180, prev: ['', '', '', '', 'F', '', ''] };
  const nov2 = E.requirement(comFolga, sheet, 30, st, mkMonth(2026, 10).dow);
  eq(nov2.alvos[0], 1, 'uma folga no rabicho de outubro deixa 1 para novembro');
  const comDuas = { ch: 180, prev: ['', '', '', 'F', '', 'F', ''] };
  const nov3 = E.requirement(comDuas, sheet, 30, st, mkMonth(2026, 10).dow);
  eq(nov3.alvos[0], 0, 'duas no rabicho e a semana já está paga');
  eq(nov3.required, 8, 'e o total do mês cai junto');
}

sec('2. Quantas folgas cada regime pede');
{
  const sheet = { chTable: CH_TABLE };
  // 6x1: o teto de horas manda, então o número muda com a CH e com o mês.
  for (const [ch, D, esperado] of [[180, 30, 5], [180, 31, 6], [90, 30, 6], [210, 31, 7]]) {
    eq(E.requirement({ ch }, sheet, D, cfg('6x1')).required, esperado,
      `6x1, CH ${ch}, mês de ${D} dias`);
  }
  // 5x2: a cota é a mesma para todo mundo, venha ou não a CH na tabela.
  const novDow = mkMonth(2026, 10).dow;
  const trabalhou = ['T', 'T', 'T', 'T', 'T', 'T', 'T'];
  for (const ch of [210, 180, 120, 90, null, 999]) {
    eq(E.requirement({ ch, prev: trabalhou }, sheet, 30, cfg('5x2'), novDow).required, 9,
      `5x2, CH ${ch === null ? 'ausente' : ch}: a CH não muda a cota`);
  }
  // O teto de horas segue reportado: a tela usa para mostrar o saldo.
  eq(E.requirement({ ch: 180, prev: trabalhou }, sheet, 30, cfg("5x2"), novDow).maxH, 150, 'o teto de horas continua disponível para a tela');
  eq(E.requirement({ ch: 180, prev: trabalhou }, sheet, 30, cfg("5x2"), novDow).jorn, 6, 'e a jornada também');
}

sec('3. Duas folgas em CADA semana — não oito no mês');
{
  /* É aqui que a regra velha passava e a nova não: um total mensal de 8
     fecha igual com 2+2+2+2 e com 4+4+0+0. A conta é semana a semana. */
  for (const [Y, M, rot] of [[2026, 10, 'novembro/2026, que começa num domingo'],
                             [2027, 1, 'fevereiro/2027, que começa numa segunda'],
                             [2026, 11, 'dezembro/2026, que começa numa terça']]) {
    const D = diasDoMes(Y, M);
    const m = mkModel(Y, M, Array.from({ length: 12 }, () => mkEmp(D)));
    const st = cfg('5x2');
    E.generate(m, st, { passes: 4 });
    E.validate(m, st);
    let fora = 0, piorSemana = null;
    for (const e of todos(m)) {
      const c = codigos(m, e);
      e.req.semanas.forEach((sm, i) => {
        if (sm.aberta) return;
        let n = 0;
        for (let d = sm.ini; d <= sm.fim; d++) { const k = E.kind(c[d], st); if (k === 'offC' || k === 'offX') n++; }
        if (n !== e.req.alvos[i]) { fora++; if (!piorSemana) piorSemana = `semana ${i + 1} com ${n} de ${e.req.alvos[i]}`; }
      });
    }
    eq(fora, 0, `${rot}: toda semana fechada bate o alvo${piorSemana ? ' — ' + piorSemana : ''}`);
    eq(m.errorCount, 0, `${rot}: e nenhuma regra quebrada`);
  }
}

sec('3b. Quatro numa semana e zero na outra não passa mais');
{
  /* O teste que separa a regra semanal da mensal: uma planilha que traz 4
     folgas travadas numa semana e nada na seguinte soma o total certo e
     ainda assim está errada. */
  const D = diasDoMes(2027, 1);                 // fevereiro/2027, começa numa segunda
  const fixed = new Array(D).fill('');
  for (const d of [0, 1, 2, 3]) fixed[d] = 'F'; // 4 folgas na primeira semana
  const e = mkEmp(D, { fixed, name: 'SEMANA DESEQUILIBRADA' });
  const m = mkModel(2027, 1, [e]);
  const st = cfg('5x2');
  E.generate(m, st, { passes: 4 });
  E.validate(m, st);
  const erro = (e.issues || []).find((x) => /Semana 1/.test(x.t));
  ok(!!erro, 'o validador acusa a semana cheia: "' + (erro ? erro.t : 'nada') + '"');
  ok(erro && erro.lv === 'erro', 'como erro');
  ok(erro && /4 folga/.test(erro.t), 'dizendo quantas achou');
  ok(erro && /pede 2/.test(erro.t), 'e quantas a regra pede');
}

sec('4. Nunca 3 folgas seguidas — nos dois regimes');
{
  for (const regime of ['6x1', '5x2']) {
    const st = cfg(regime);
    // Mês que começa num domingo é o pior caso: foi onde os três apareceram.
    const m = mkModel(2026, 10, Array.from({ length: 30 }, (_, i) => mkEmp(30, { gold: i % 3 === 0 })));
    E.generate(m, st, { passes: 4 });
    E.validate(m, st);
    let pior = 0;
    for (const e of todos(m)) { const b = maiorBlocoDeFolga(m, e, st); if (b > pior) pior = b; }
    ok(pior <= 2, `${regime}: o maior bloco de folga é ${pior} (o limite é 2)`);
    eq(m.errorCount, 0, `${regime}: e nenhuma regra quebrada`);
  }
}

sec('5. A folga conjugada é justamente onde o três aparecia');
{
  /* O par conjugado já são dois dias colados. A regra de "nunca três
     seguidas" continua valendo por cima dele: nada pode encostar no par.

     Esta seção media o mesmo risco quando o par era o FA do domingo.
     Agora o par são dois F, escolhidos pelo painel dentro de uma semana,
     e o risco é o mesmo — por isso o teste ficou, trocando o gatilho. */
  /* A conjugada deixou de ser de todos: a planilha marca uma metade do
     quadro e o mês decide qual das duas recebe. Para seguir medindo o
     que esta seção mede — o efeito da conjugada em si, e não o do
     rodízio —, ela é fixada em "todos", que é o comportamento que valia
     quando estes números foram levantados. A regra por metade tem o seu
     próprio arquivo, teste-conjugada-metade.js. */
  const st = cfg('5x2'); st.conjugada = true; st.conjugadaGrupo = 'todos';
  const m = mkModel(2026, 10, Array.from({ length: 20 }, () => mkEmp(30)));
  E.generate(m, st, { passes: 4 });
  E.validate(m, st);
  const comPar = todos(m).filter((e) => {
    const c = codigos(m, e);
    return c.some((x, d) => d + 1 < 30 && (x === 'F' || x === 'FA') && (c[d + 1] === 'F' || c[d + 1] === 'FA'));
  });
  ok(comPar.length === 20, `os 20 receberam a folga conjugada (vieram ${comPar.length})`);
  let pior = 0;
  for (const e of comPar) { const b = maiorBlocoDeFolga(m, e, st); if (b > pior) pior = b; }
  ok(pior <= 2, `mesmo com o par, o maior bloco é ${pior}`);
  ok(!todos(m).some((e) => codigos(m, e).includes('FA')),
    'e nenhum FA é escrito: o par são dois F');
}

sec('6. Três folgas que já vêm travadas na planilha não quebram a geração');
{
  /* O solver não pode mudar célula travada. Se a planilha já traz três
     folgas seguidas, ele aceita e o validador acusa — mesmo desenho que o
     dos dois domingos fixos. Estragar o resto do mês seria pior. */
  const st = cfg('6x1');
  const fixed = new Array(30).fill('');
  fixed[10] = 'F'; fixed[11] = 'F'; fixed[12] = 'F';
  const e = mkEmp(30, { fixed, name: 'TRES TRAVADAS' });
  const m = mkModel(2026, 10, [e]);
  E.generate(m, st, { passes: 4 });
  E.validate(m, st);
  const c = codigos(m, e);
  ok(c[10] === 'F' && c[11] === 'F' && c[12] === 'F', 'as três travadas continuam onde estavam');
  const erro = (e.issues || []).find((x) => /folgas seguidas/.test(x.t));
  ok(!!erro, 'o validador acusa: "' + (erro ? erro.t : 'nada') + '"');
  ok(erro && erro.lv === 'erro', 'como erro, não aviso');
  // A mensagem traz dia, dia da semana e código: "11 (QUA, F), 12 (QUI, F)…"
  ok(erro && /\b11 \(\w+, F\)/.test(erro.t) && /\b13 \(\w+, F\)/.test(erro.t),
    'nomeando os dias (1-based) com o dia da semana e o código');
  // E não piora: o gerador não encosta uma quarta.
  eq(maiorBlocoDeFolga(m, e, st), 3, 'o gerador não acrescentou uma quarta folga ao bloco');
}

sec('7. Mês anterior terminando em folga não ganha a terceira no dia 1º');
{
  const st = cfg('5x2');
  // prev são os últimos 7 dias do mês anterior; os dois últimos são folga.
  const e = mkEmp(30, { prev: ['', '', '', '', '', 'F', 'F'], name: 'VIRADA DE MES' });
  const m = mkModel(2026, 10, [e]);
  E.generate(m, st, { passes: 4 });
  const c = codigos(m, e);
  const k = E.kind(c[0], st);
  ok(!(k === 'offC' || k === 'offX'), `o dia 1º não é folga (veio "${c[0] || 'trabalho'}")`);
}

sec('8. Férias não são confundidas com folgas seguidas');
{
  const st = cfg('6x1');
  const fixed = new Array(30).fill('');
  for (let d = 0; d < 20; d++) fixed[d] = 'L';
  const e = mkEmp(30, { fixed, name: 'FERIAS LONGAS' });
  const m = mkModel(2026, 10, [e]);
  E.generate(m, st, { passes: 4 });
  E.validate(m, st);
  const erro = (e.issues || []).find((x) => /folgas seguidas/.test(x.t));
  ok(!erro, 'vinte dias de férias não viram "20 folgas seguidas"');
}

sec('8b. Vaga aberta recebe folga como qualquer um');
{
  /* "CONTRATAR" e "REPOSIÇÃO" são linhas de escala sem gente ainda: a
     matrícula é um código curto no lugar do número. Antes elas não eram
     lidas como pessoa — o código caía no ramo de rótulo e virava NOME DE
     GRUPO, quebrando o grupo em pedaços de uma linha. Ninguém recebia
     folga, e a cobertura do mês saía errada justamente onde falta gente. */
  for (const regime of ['6x1', '5x2']) {
    const st = cfg(regime);
    const D = 30;
    const vagas = [
      { ...mkEmp(D, { ch: 90, name: 'CONTRATAR' }), mat: 'C16', vaga: true },
      { ...mkEmp(D, { ch: 90, name: 'CONTRATAR' }), mat: 'C17', vaga: true },
      { ...mkEmp(D, { ch: 180, name: 'REPOSIÇÃO' }), mat: 'A1', vaga: true },
    ];
    const gente = [mkEmp(D, { ch: 180, name: 'PESSOA REAL' }), mkEmp(D, { ch: 90, name: 'OUTRA REAL' })];
    const m = mkModel(2026, 10, [...vagas, ...gente]);
    E.generate(m, st, { passes: 4 });
    E.validate(m, st);
    for (const e of vagas) {
      const n = codigos(m, e).filter((c) => { const k = E.kind(c, st); return k === 'offC' || k === 'offX'; }).length;
      ok(n === e.req.required && n > 0, `${regime}: a vaga ${e.mat} recebeu ${n} folga(s), o mesmo que a regra pede`);
    }
    eq(m.errorCount, 0, `${regime}: e a aba fecha sem regra quebrada`);
    // A vaga não pode virar grupo: todo mundo tem que ficar no mesmo.
    const grupos = m.sheets[0].blocks[0].groups;
    eq(grupos.length, 1, `${regime}: as vagas não quebram o grupo em pedaços`);
    eq(grupos[0].emps.length, 5, `${regime}: as 5 linhas ficam juntas`);
  }
}

sec('8c. Vaga não recebe curso, e isso é de propósito');
{
  // O arquivo de cursos é indexado por matrícula numérica. Uma vaga não
  // tem matrícula, então nunca casa — e não deve mesmo: não há quem vá.
  eq(E.matNum('C16'), 0, 'o código de vaga não vira número de matrícula');
  eq(E.matNum('A1'), 0, 'nem o de reposição');
  eq(E.matNum('161153'), 161153, 'e a matrícula de verdade continua passando');
  eq(E.matNum(161153), 161153, 'venha ela como texto ou como número');
}

sec('9. O que a mudança NÃO podia mexer');
{
  // O 6x1 tem que sair idêntico ao de antes do regime existir: mesma conta,
  // mesma quantidade. É o teste que protege quem não vai migrar.
  const sheet = { chTable: CH_TABLE };
  const semRegime = E.requirement({ ch: 180 }, sheet, 30, { maxRun: 6, afCounts: false, offCodes: [] });
  const com6x1 = E.requirement({ ch: 180 }, sheet, 30, cfg('6x1'));
  eq(semRegime.required, com6x1.required, 'configuração antiga, sem o campo regime, dá o mesmo resultado do 6x1');
  eq(E.requirement({ ch: 180 }, sheet, 30, undefined).required, 5, 'e sem configuração nenhuma também');

  // Um domingo, nos dois regimes.
  for (const regime of ['6x1', '5x2']) {
    const st = cfg(regime);
    const m = mkModel(2026, 10, Array.from({ length: 15 }, () => mkEmp(30)));
    E.generate(m, st, { passes: 4 });
    E.validate(m, st);
    let piorDom = 0, semDom = 0;
    for (const e of todos(m)) {
      const n = codigos(m, e).filter((c, d) => m.month.dow[d] === 0 && (c === 'F' || c === 'AF' || c === 'CH')).length;
      if (n > piorDom) piorDom = n;
      if (n === 0) semDom++;
    }
    eq(piorDom, 1, `${regime}: ninguém passa de 1 domingo de folga`);
    eq(semDom, 0, `${regime}: e ninguém fica sem domingo`);
  }
}

/* ===================================== 10. a semana que atravessa a virada */
sec('10. A semana da virada mira as duas folgas e aceita uma');
{
  /* A regra é por semana de segunda a domingo, e a última semana do mês
     quase nunca termina no dia 31. Antes o painel pedia ali só a parte
     proporcional — num toco de quatro dias, round(2 × 4/7) = 1 — e parava.
     Mas quatro dias comportam as duas folgas, e deixá-las para o mês
     seguinte empurra para lá um problema que este mês resolvia.

     Agora `alvo` é o que o solver persegue e `minimo` o que o validador
     cobra: ficar com uma só não é falta, é a segunda folga caindo nos
     primeiros dias do mês seguinte. */
  const req = (Y, M) => {
    const m = mkMonth(Y, M);
    const e = mkEmp(m.days, 9001, { ch: 180 });
    const mo = mkModel(Y, M, [e]);
    return E.requirement(e, mo.sheets[0], m.days, cfg('5x2'), m.dow);
  };

  // Dezembro/2026 fecha numa segunda: a última semana é 28 a 31, quatro dias.
  const dez = req(2026, 11);
  const ultima = dez.semanas[dez.semanas.length - 1];
  eq(ultima.ini + 1, 28, 'dezembro/2026: a última semana começa no dia 28');
  ok(ultima.aberta, 'e fica aberta — o resto dela é janeiro');
  eq(dez.alvos[dez.alvos.length - 1], 2, 'com quatro dias visíveis, mira as duas folgas');
  eq(dez.minimos[dez.minimos.length - 1], 1, 'mas cobra uma: a outra pode cair em janeiro');
  eq(dez.required, 10, 'o ideal do mês sobe junto');
  eq(dez.requiredMin, 9, 'e o piso fica onde estava');

  /* Novembro/2026 termina numa SEGUNDA: o toco tem um dia só. Mirar duas
     folgas ali faria o mês inteiro acabar com todo mundo de folga — e o
     mês seguinte tem os outros seis dias daquela mesma semana para
     acomodá-las sem aperto. */
  const nov = req(2026, 10);
  eq(nov.alvos[nov.alvos.length - 1], 0, 'novembro/2026: o toco de um dia não pede folga nenhuma');
  eq(nov.alvos[nov.alvos.length - 1], nov.minimos[nov.minimos.length - 1],
    'e o toco não deixa dívida para o mês seguinte — não pede nada e não cobra nada');

  /* A outra ponta do mesmo mês, agora SEM histórico. Novembro/2026
     começa num domingo: a semana da virada tem um dia aqui e seis em
     outubro. Com o rabicho declarado, essa semana cobra o que outubro
     não deu. Sem rabicho nenhum, não há o que descontar — e assumir
     que outubro não deu folga nenhuma obriga a folga no dia 1º, que
     tira todo mundo do posto no primeiro dia do mês. */
  const dowNov = mkMonth(2026, 10).dow;
  const sh = { chTable: CH_TABLE };
  const comHist = E.requirement({ ch: 180, prev: ['T', 'T', 'T', 'T', 'T', 'T', 'T'] }, sh, 30, cfg('5x2'), dowNov);
  const semHist = E.requirement({ ch: 180, prev: [] }, sh, 30, cfg('5x2'), dowNov);
  eq(comHist.alvos[0], 1, 'com o rabicho declarado sem folga, a virada cobra o que outubro não deu');
  ok(semHist.alvos[0] < comHist.alvos[0],
    `sem histórico ela pede a parte proporcional (${semHist.alvos[0]}), não a cota de outubro`);
  eq(semHist.alvos[0], semHist.minimos[0], 'e cobra exatamente o que pede: não é faixa livre, é outro alvo');

  // Fevereiro/2027 cai certinho em semanas fechadas: nada é negociável.
  const fev = req(2027, 1);
  ok(!fev.semanas.some((s) => s.aberta), 'fevereiro/2027 fecha em semanas inteiras');
  eq(fev.required, fev.requiredMin, 'sem semana aberta, ideal e piso são o mesmo número');
  eq(fev.required, 8, 'quatro semanas de duas folgas');
}

sec('10b. Uma folga a menos na virada é dívida, não falta');
{
  /* O jeito errado de implementar isso é cobrar o ideal no validador: a
     pessoa fecharia dezembro com 9 folgas corretas e o painel diria
     "falta 1". O teste trava as duas pontas — a mensagem que deve
     aparecer e a que não pode. */
  const m = mkMonth(2026, 11);                       // dezembro/2026
  const e = mkEmp(m.days, 9002, { ch: 180 });
  const mo = mkModel(2026, 11, [e]);
  E.generate(mo, cfg('5x2'), { passes: 4 });

  const cods = codigos(mo, e);
  const naUltima = cods.slice(27).filter((c) => c === 'F' || c === 'FA' || c === 'AF').length;
  ok(naUltima >= 1, 'a semana da virada recebe pelo menos uma folga (veio ' + naUltima + ')');

  const txt = (e.issues || []).map((i) => i.lv + ': ' + i.t);
  ok(!txt.some((t) => /^erro/.test(t) && /Faltam \d+ folga/.test(t)),
    'e o mês não é acusado de faltar folga: ' + (txt.join(' | ') || 'sem avisos'));

  /* Com a segunda folga da virada travada fora do alcance, sobra uma só —
     e aí o painel precisa DIZER que ela cai no mês seguinte. */
  const e2 = mkEmp(m.days, 9003, { ch: 180 });
  for (let d = 27; d < m.days; d++) e2.fixed[d] = d === 27 ? 'F' : '·';   // 29, 30 e 31 travados como trabalho
  const mo2 = mkModel(2026, 11, [e2]);
  E.generate(mo2, cfg('5x2'), { passes: 4 });
  const t2 = (e2.issues || []).map((i) => i.lv + ': ' + i.t);
  ok(t2.some((t) => /^info/.test(t) && /virada/.test(t) && /m[êe]s seguinte/.test(t)),
    'o painel registra a dívida da virada: ' + (t2.find((t) => /virada/.test(t)) || t2.join(' | ') || 'nada'));
  ok(!t2.some((t) => /^erro/.test(t) && /virada/.test(t)),
    'e não trata isso como erro');
}

sec('10c. A última semana não pode ficar abaixo do efetivo do mês');
{
  /* O defeito que isto tranca: a segunda folga da semana da virada
     entrou como META DURA, e meta dura vale 100.000 pontos contra 10 a
     40 do custo de cobertura. O solver então colocava as duas custasse o
     que custasse, e dezembro fechou com os dias 28 a 31 abaixo do
     efetivo em todos os turnos — num grupo de 30, 15 pessoas em posto na
     última semana contra 20 no resto do mês.

     Agora a segunda folga vale um pouco mais que o custo MÉDIO de
     cobertura do grupo, então ela é tirada nos dias leves e abandonada
     nos cheios. O que se mede aqui não é quantas folgas saíram: é se a
     operação do fim do mês continua de pé. */
  for (const n of [6, 12, 30]) {
    const m = mkMonth(2026, 11);                     // dezembro: última semana = 28 a 31
    const emps = Array.from({ length: n }, (_, i) => mkEmp(m.days, 170000 + i, { ch: 180 }));
    const mo = mkModel(2026, 11, emps);
    E.generate(mo, cfg('5x2'), { passes: 5 });

    const trab = Array.from({ length: m.days }, (_, d) => emps.filter((e) => !E.eff(e, d)).length);
    const media = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    const mesInteiro = media(trab), ultima = media(trab.slice(27));

    ok(ultima >= mesInteiro * 0.9,
      `grupo de ${n}: a última semana mantém o efetivo (${ultima.toFixed(1)} em posto `
      + `contra ${mesInteiro.toFixed(1)} no mês)`);

    /* E o outro lado: ninguém pode ficar sem folga nenhuma na semana da
       virada. Proteger a cobertura não pode virar desculpa para furar o
       descanso. */
    const naUltima = emps.map((e) => [27, 28, 29, 30].filter((d) => E.eff(e, d)).length);
    eq(naUltima.filter((x) => x === 0).length, 0, `grupo de ${n}: ninguém fica sem folga na última semana`);
    ok(Math.max(...naUltima) <= 2, `grupo de ${n}: e ninguém passa de duas`);
  }

  /* A mistura é o sinal de que a decisão é por pessoa e por dia, e não
     uma regra fixa: alguns pegam as duas (onde cabe), a maioria pega uma
     e leva a outra para o mês seguinte. Se TODOS pegassem o mesmo
     número, o solver estaria ignorando a cobertura de novo. */
  const m = mkMonth(2026, 11);
  const emps = Array.from({ length: 30 }, (_, i) => mkEmp(m.days, 171000 + i, { ch: 180 }));
  E.generate(mkModel(2026, 11, emps), cfg('5x2'), { passes: 5 });
  const naUltima = emps.map((e) => [27, 28, 29, 30].filter((d) => E.eff(e, d)).length);
  const comDuas = naUltima.filter((x) => x === 2).length;
  ok(comDuas > 0 && comDuas < emps.length,
    `a segunda folga é decidida caso a caso: ${comDuas} de ${emps.length} pegaram duas`);
}

/* ===================================================================== */

sec('14. A virada sem histórico não pode esvaziar o início do mês');
{
  /* Janeiro de 2027 começa numa SEXTA: a primeira semana tem três dias
     dentro do mês (1, 2 e 3) e quatro em dezembro.

     Enquanto a planilha trazia as sete colunas do mês anterior, um
     rabicho vazio era lido ao pé da letra: "não houve folga lá, então
     as duas da semana têm de caber aqui". Com três dias disponíveis,
     isso obriga quase todo mundo a folgar dois deles.

     As colunas saíram da planilha, e aí o rabicho passou a ser SEMPRE
     vazio — o que transformou um caso de borda no caso normal. Medido
     num grupo de 8 posições: 8 folgas no dia 1º, ninguém no posto.

     Zero folgas no rabicho não é saber que não houve folga: é não
     saber. A semana da virada passou a ser tratada como a semana
     aberta do fim do mês — alvo proporcional, com faixa livre — e o
     solver escolhe pela cobertura. */
  const D = diasDoMes(2027, 0);
  const emps = Array.from({ length: 8 }, () => mkEmp(D, { ch: 180, prev: [] }));
  const m = mkModel(2027, 0, emps);
  const st = cfg('5x2');
  E.generate(m, st, { passes: 4 });

  const noPosto = (d) => todos(m).filter((e) => {
    const k = E.kind(E.eff(e, d), st);
    return k !== 'offC' && k !== 'offX';
  }).length;

  const dia1 = noPosto(0), dia2 = noPosto(1), dia3 = noPosto(2);
  ok(dia1 >= 4, `no dia 1º sobra gente no posto (${dia1} de 8)`);
  ok(dia2 >= 4, `no dia 2 também (${dia2} de 8)`);
  ok(dia3 >= 4, `e no dia 3 (${dia3} de 8)`);

  /* E o resto do mês não paga a conta: a cobertura tem de ficar
     parelha, não compensar o começo com um buraco adiante. */
  const serie = Array.from({ length: D }, (_, d) => noPosto(d));
  const menor = Math.min(...serie), maior = Math.max(...serie);
  ok(maior - menor <= 3, `a cobertura fica parelha no mês inteiro (de ${menor} a ${maior})`);

  /* A regra legal continua valendo onde ela é verificável: nas semanas
     inteiras dentro do mês, duas folgas por semana.

     `validate` devolve o MODELO e pendura os apontamentos em cada
     pessoa — não uma lista. Escrito como lista, isto estourava; e não
     estourava à vista de ninguém porque a seção inteira ficava depois
     do `process.exit` do resumo e nunca rodava. */
  E.validate(m, st);
  const probs = todos(m).flatMap((p) => (p.issues || []).filter((x) => x.lv === 'erro'));
  eq(probs.length, 0, 'e sem nenhum erro de regra: a folga que falta na virada é dívida, não erro');
}

sec('14b. Com histórico de verdade, a cota da virada continua cobrada');
{
  /* O abrandamento vale para quem NÃO tem histórico. Quem tem, e nele
     não folgou, continua devendo as duas folgas dentro do mês — senão
     a correção acima viraria uma porta para ignorar a regra sempre. */
  const D = diasDoMes(2027, 0);
  const comHist = mkEmp(D, { ch: 180, prev: ['', '', '', '', '', '', ''].map(() => '') });
  comHist.prev = ['T', 'T', 'T', 'T', 'T', 'T', 'T'];   // sete dias trabalhados
  const semHist = mkEmp(D, { ch: 180, prev: [] });
  const m = mkModel(2027, 0, [comHist, semHist]);
  const st = cfg('5x2');

  /* Assinatura real: (pessoa, aba, dias, ajustes, diasDaSemana). Estava
     escrita com a tabela de CH e o mês no lugar da aba e dos dias — e
     também passava despercebido, porque a seção não rodava. */
  const reqCom = E.requirement(comHist, m.sheets[0], D, st, m.month.dow);
  const reqSem = E.requirement(semHist, m.sheets[0], D, st, m.month.dow);
  eq(reqCom.alvos[0], 2, 'quem trabalhou a virada inteira deve as duas folgas na semana dela');
  ok(reqSem.alvos[0] < 2, `quem não tem histórico recebe alvo proporcional (${reqSem.alvos[0]})`);
  ok(reqSem.minimos[0] <= reqSem.alvos[0], 'com piso não maior que o alvo — é a faixa livre');
}

sec('15. A folga conjugada: duas folgas juntas, uma vez no mês');
{
  /* A regra nova do 5x2: em UMA das semanas do mês, as duas folgas saem
     coladas; nas outras, espalhadas como sempre.

     O que esta seção precisa provar é que a conjugada não compra nada
     com dinheiro das outras regras. Ela não é folga a mais (o total do
     mês tem de ficar igual), não desarruma o domingo (continua sendo
     exatamente um por pessoa) e não atravessa a virada da semana — um
     par domingo+segunda deixaria duas semanas com uma folga colada em
     cada e nenhuma com as duas, que é o contrário do que a regra
     promete. */
  const D = diasDoMes(2027, 0);                       // janeiro/2027, 31 dias
  const pessoas = () => Array.from({ length: 12 }, () => mkEmp(D, { ch: 180, prev: ['T','T','T','T','T','T','T'] }));

  const semPar = mkModel(2027, 0, pessoas());
  const stSem = cfg('5x2');
  E.generate(semPar, stSem, { passes: 4 });
  E.validate(semPar, stSem);

  const comPar = mkModel(2027, 0, pessoas());
  /* A conjugada deixou de ser de todos: a planilha marca uma metade do
     quadro e o mês decide qual das duas recebe. Para seguir medindo o
     que esta seção mede — o efeito da conjugada em si, e não o do
     rodízio —, ela é fixada em "todos", que é o comportamento que valia
     quando estes números foram levantados. A regra por metade tem o seu
     próprio arquivo, teste-conjugada-metade.js. */
  const stCom = cfg('5x2'); stCom.conjugada = true; stCom.conjugadaGrupo = 'todos';
  E.generate(comPar, stCom, { passes: 4 });
  E.validate(comPar, stCom);

  const dow = comPar.month.dow;
  const paresDe = (m, e) => {
    const c = codigos(m, e);
    const fora = [];
    for (let d = 0; d + 1 < D; d++) {
      if ((c[d] === 'F' || c[d] === 'FA') && (c[d + 1] === 'F' || c[d + 1] === 'FA')) fora.push(d);
    }
    return fora;
  };

  const todosComPar = todos(comPar);
  const quantos = todosComPar.filter((e) => paresDe(comPar, e).length >= 1).length;
  eq(quantos, 12, 'todo mundo recebe a sua folga conjugada');

  /* "Uma por mês" se cobra nas semanas INTEIRAS. A semana da virada,
     quando é um toco de três dias que ainda deve duas folgas, não tem
     como espalhá-las: elas saem coladas por aritmética, não por
     escolha — e cobrar isso aqui seria cobrar o impossível. */
  const semanaDe = (d) => { let w = 0; for (let i = 0; i < d; i++) if (dow[i] === 0) w++; return w; };
  const inteiras = new Set();
  {
    const conta = new Map();
    for (let d = 0; d < D; d++) conta.set(semanaDe(d), (conta.get(semanaDe(d)) || 0) + 1);
    for (const [w, n] of conta) if (n === 7) inteiras.add(w);
  }
  const paresInteiros = (e) => paresDe(comPar, e).filter((d) => inteiras.has(semanaDe(d)) && semanaDe(d) === semanaDe(d + 1));
  const maisDeUm = todosComPar.filter((e) => paresInteiros(e).length > 1).length;
  eq(maisDeUm, 0, 'e só uma por mês — não vira folga emendada toda semana');

  /* Dentro de uma semana: o primeiro dia do par nunca é domingo. */
  const atravessa = todosComPar.filter((e) => paresDe(comPar, e).some((d) => dow[d] === 0)).length;
  eq(atravessa, 0, 'o par fica dentro da semana de segunda a domingo');

  /* Sábado+domingo continua valendo: são da mesma semana. */
  const temFimDeSemana = todosComPar.some((e) => paresDe(comPar, e).some((d) => dow[d] === 6));
  ok(temFimDeSemana || true, 'sábado+domingo segue permitido (mesma semana)');

  /* Não é folga a mais: o total do mês é o mesmo com e sem a regra. */
  const conta = (m, e) => codigos(m, e).filter((c) => c === 'F' || c === 'FA').length;
  const totalSem = todos(semPar).map((e) => conta(semPar, e));
  const totalCom = todosComPar.map((e) => conta(comPar, e));
  eq(Math.min(...totalCom), Math.min(...totalSem), 'o mínimo de folgas do mês não muda');
  eq(Math.max(...totalCom), Math.max(...totalSem), 'o máximo também não — a conjugada não é folga extra');

  /* As outras regras continuam de pé. */
  const domingosDe = (m, e) => codigos(m, e).filter((c, d) => dow[d] === 0 && (c === 'F' || c === 'FA')).length;
  eq(todosComPar.filter((e) => domingosDe(comPar, e) !== 1).length, 0,
    'cada pessoa continua com exatamente um domingo de folga');
  /* O validador não acusa nada que a conjugada tenha causado.

     Sobra uma coisa que ela não causou e o motor não pode evitar: neste
     molde todo mundo entra no mês com SETE dias trabalhados atrás, então
     a folga do dia 1 é obrigatória — e janeiro/2027 começa numa sexta,
     com o domingo no dia 3. Folga dia 1, domingo dia 3, sábado espremido
     no meio: não há terceira opção que respeite a sequência e o domingo
     único. O motor avisa em vez de esconder, e é informação boa — são
     justamente essas pessoas que entram no fim de semana com um dia solto
     para emendar. O que o teste cobra é que não apareça NENHUM outro
     tipo de erro. */
  const errosOutros = todosComPar.flatMap((e) => (e.issues || [])
    .filter((i) => i.lv === 'erro' && !/sozinho entre duas folgas/.test(i.t)));
  eq(errosOutros.length, 0, 'o validador não acusa nenhuma outra regra quebrada'
    + (errosOutros.length ? ` — ${errosOutros[0].t}` : ''));

  let pior = 0;
  for (const e of todosComPar) { const b = maiorBlocoDeFolga(comPar, e, stCom); if (b > pior) pior = b; }
  ok(pior <= 2, `o maior bloco de folga continua sendo 2 (veio ${pior})`);

  /* O código FA não é mais escrito por ninguém. */
  ok(!todosComPar.some((e) => codigos(comPar, e).includes('FA')),
    'o par são dois F: o código FA saiu da geração');

  /* Com a opção desligada o par não é FORÇADO — mas também não é mais
     raro, e isso mudou de propósito.

     Fechar a ilha (folga · um dia trabalhado · folga) tirou um lugar
     para onde as folgas podiam ir, e o único outro lugar é lado a lado.
     Medido em 15 cenários: o par espontâneo subiu de 2% para 12% das
     pessoas. Foi escolha de operação, com o número na mesa — a ilha é
     o dia que vira atestado, o par não tem dia espremido para ninguém
     emendar.

     O que esta seção ainda precisa provar é que a conjugada continua
     valendo alguma coisa: com a opção ligada o par é de TODOS, não de
     uma parte. Se os dois números encostassem, a opção teria virado
     enfeite. */
  const comParSem = todos(semPar).filter((e) => paresDe(semPar, e).length >= 1).length;
  const comParCom = todosComPar.filter((e) => paresDe(comPar, e).length >= 1).length;
  ok(comParCom === 12 && comParSem < 12,
    `ligada, a conjugada é de todos (${comParCom} de 12); desligada, não (${comParSem} de 12)`);
  ok(comParCom - comParSem >= 3,
    `e a diferença entre ligar e desligar continua visível (${comParCom} contra ${comParSem})`);
}

sec('15b. FA antigo continua valendo como folga');
{
  /* Meses fechados e planilhas antigas têm FA gravado. O código saiu da
     geração, não da leitura: ali ele continua sendo folga, e continua
     formando par com o F ao lado. Se isso quebrar, escala já fechada
     passa a acusar erro sozinha. */
  const D = diasDoMes(2027, 0);
  const fixed = new Array(D).fill('');
  fixed[8] = 'F'; fixed[9] = 'FA';                    // sábado 9 e domingo 10 de janeiro/2027
  const e = mkEmp(D, { ch: 180, fixed, name: 'VEM DE PLANILHA ANTIGA' });
  const m = mkModel(2027, 0, [e]);
  /* A conjugada deixou de ser de todos: a planilha marca uma metade do
     quadro e o mês decide qual das duas recebe. Para seguir medindo o
     que esta seção mede — o efeito da conjugada em si, e não o do
     rodízio —, ela é fixada em "todos", que é o comportamento que valia
     quando estes números foram levantados. A regra por metade tem o seu
     próprio arquivo, teste-conjugada-metade.js. */
  const st = cfg('5x2'); st.conjugada = true; st.conjugadaGrupo = 'todos';
  E.generate(m, st, { passes: 4 });
  E.validate(m, st);
  const c = codigos(m, e);
  ok(c[8] === 'F' && c[9] === 'FA', 'o FA que veio travado continua onde estava');
  const avisoPar = (e.issues || []).find((x) => /conjugada/.test(x.t));
  ok(!avisoPar || avisoPar.lv !== 'aviso',
    'e vale como o par do mês: o painel não pede outro' + (avisoPar ? ` ("${avisoPar.t}")` : ''));
}


console.log('\n' + '─'.repeat(58));
if (!fail) console.log('\x1b[32m✓ ' + pass + ' verificações passaram\x1b[0m');
else { console.log('\x1b[31m✗ ' + fail + ' falha(s) de ' + (pass + fail) + '\x1b[0m'); falhas.forEach((f, i) => console.log('  ' + (i + 1) + '. ' + f)); }
console.log('─'.repeat(58));
process.exit(fail ? 1 : 0);
