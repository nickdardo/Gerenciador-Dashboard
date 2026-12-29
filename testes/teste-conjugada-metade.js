/* =====================================================================
   teste-conjugada-metade.js — a folga conjugada por metade, com rodízio

   A conjugada era de todos. Passou a ser de metade do quadro: a coluna
   FOLGA CONJUGADA marca quem está na metade A, e o MÊS decide qual das
   duas metades recebe. Em dois meses todo mundo passa.

   O que este arquivo protege:

   1. Só a metade da vez recebe o par. Nem a mais, nem a menos.
   2. O rodízio é do calendário, não de memória guardada — duas pessoas
      gerando o mesmo mês em máquinas diferentes têm de chegar ao mesmo
      resultado.
   3. O validador cala para quem não é da vez. Sem isso, metade do
      quadro sairia com "sem folga conjugada no mês" — um aviso
      verdadeiro e errado ao mesmo tempo, com o painel acusando a
      própria regra.

   Uma medição que vale registrar, porque alguém vai perguntar por que
   não limitamos mais: restringir a conjugada a metade do quadro NÃO
   economiza efetivo. Com 29 pessoas, o desvio da gente de folga por dia
   foi 1,36 com ninguém marcado e 1,39 com todos; o pior dia de um grupo
   de cinco ficou em 2 de 5 fora nos dois casos. A conjugada não dá
   folga a mais — junta as duas que a semana já tinha. O que a metade
   compra é controle sobre QUEM fica fora dois dias seguidos.

   Rodar:  node testes/teste-conjugada-metade.js
   ===================================================================== */

'use strict';

const path = require('path');
const E = require(path.join(__dirname, '..', 'js', 'folgas-engine.js'));

let pass = 0, fail = 0;
const falhas = [];
const ok = (c, m) => { if (c) pass++; else { fail++; falhas.push(m); console.log('   \x1b[31m✗\x1b[0m ' + m); } };
const eq = (a, b, m) => ok(a === b, m + '  (esperado ' + JSON.stringify(b) + ', veio ' + JSON.stringify(a) + ')');
const sec = (t) => console.log('\n\x1b[36m── ' + t + '\x1b[0m');

const CH_TABLE = [
  { ch: 210, maxH: 168, jorn: 7 }, { ch: 180, maxH: 150, jorn: 6 },
  { ch: 120, maxH: 100, jorn: 4 }, { ch: 90, maxH: 72, jorn: 3 },
];
const diasDoMes = (Y, M) => new Date(Date.UTC(Y, M + 1, 0)).getUTCDate();
function mkMonth(Y, M) {
  const days = diasDoMes(Y, M);
  return { year: Y, month: M, days, label: E.MESES[M] + '/' + Y,
    dow: Array.from({ length: days }, (_, i) => new Date(Date.UTC(Y, M, i + 1)).getUTCDay()) };
}
let _r = 900;
function mkEmp(D, gold) {
  _r++;
  return { id: 'T!' + _r, row: _r, mat: 3000 + _r, name: 'COLAB ' + _r,
    fixed: new Array(D).fill(''), prev: ['', '', '', '', '', '', ''],
    ch: 180, gold: !!gold, team: '', entrada: '', saida: '',
    gen: new Array(D).fill(''), manual: new Array(D).fill('') };
}
function mkModel(Y, M, n, quantosMarcados) {
  const m = mkMonth(Y, M);
  const emps = Array.from({ length: n }, (_, i) => mkEmp(m.days, i < quantosMarcados));
  return { month: m, unknownCodes: [], empCount: n,
    sheets: [{ name: 'T', path: 'x.xml', chTable: CH_TABLE,
      blocks: [{ title: 'BLOCO', headerRow: 1, dateRow: 2, cur: [], prevCols: [], prevDates: [],
        groups: [{ label: 'G1', name: 'GRUPO 1', emps }] }] }] };
}
const todos = (m) => m.sheets.flatMap((s) => s.blocks.flatMap((b) => b.groups.flatMap((g) => g.emps)));
const cfg = (extra) => Object.assign(E.defaultSettings(), { regime: '5x2', conjugada: true }, extra || {});

/* Maior bloco de folgas coladas — é o que denuncia o par conjugado. */
function temPar(e, m, st) {
  let seq = 0, mx = 0;
  for (let d = 0; d < m.month.days; d++) {
    const k = E.kind(E.eff(e, d), st);
    if (k === 'offC' || k === 'offX') { seq++; if (seq > mx) mx = seq; } else seq = 0;
  }
  return mx >= 2;
}
function rodar(Y, M, n, marcados, extra) {
  const m = mkModel(Y, M, n, marcados);
  const st = cfg(extra);
  E.generate(m, st);
  for (const e of todos(m)) e.issues = [];
  E.validate(m, st);
  return { m, st, gente: todos(m) };
}

/* ===================================================================== */

sec('1. Quem é da vez, e quando');
{
  const st = cfg();
  const A = { gold: true }, B = { gold: false };
  eq(E.grupoDe(A), 'A', 'quem tem o X na planilha está na metade A');
  eq(E.grupoDe(B), 'B', 'e quem não tem, na B');

  /* O rodízio sai do CALENDÁRIO. É de propósito: guardar em arquivo ou
     no navegador criaria um estado que pode se perder, divergir entre
     máquinas ou ficar velho — e aí duas pessoas gerando o mesmo mês
     teriam resultados diferentes. */
  eq(E.grupoDaVez(st, { month: 0 }), 'A', 'janeiro é da metade A');
  eq(E.grupoDaVez(st, { month: 1 }), 'B', 'fevereiro, da B');
  eq(E.grupoDaVez(st, { month: 11 }), 'B', 'dezembro, da B');
  for (let mes = 0; mes < 12; mes++) {
    ok(E.grupoDaVez(st, { month: mes }) !== E.grupoDaVez(st, { month: mes + 1 }),
      `de ${E.MESES[mes]} para o mês seguinte a metade vira`);
  }
  /* Mesmo mês, mesma resposta, sempre — não há sorteio nem memória. */
  const duas = [E.grupoDaVez(st, { month: 5 }), E.grupoDaVez(st, { month: 5 })];
  eq(duas[0], duas[1], 'a mesma pergunta duas vezes dá a mesma resposta');

  eq(E.grupoDaVez(cfg({ conjugadaGrupo: 'A' }), { month: 1 }), 'A',
    'dá para fixar a metade pela configuração, por cima do calendário');
  eq(E.grupoDaVez(cfg({ conjugadaGrupo: 'todos' }), { month: 1 }), 'todos',
    'e dá para voltar ao comportamento antigo, de valer para o quadro inteiro');

  eq(E.recebeConjugada(A, st, { month: 0 }), true, 'em janeiro, quem está na A recebe');
  eq(E.recebeConjugada(B, st, { month: 0 }), false, 'e quem está na B, não');
  eq(E.recebeConjugada(A, st, { month: 1 }), false, 'em fevereiro inverte');
  eq(E.recebeConjugada(B, st, { month: 1 }), true, 'e a B passa a receber');
  eq(E.recebeConjugada(A, cfg({ conjugada: false }), { month: 0 }), false,
    'com a chave desligada ninguém recebe');
  eq(E.recebeConjugada(A, cfg({ regime: '6x1' }), { month: 0 }), false,
    'e no 6x1 também não, porque a semana não tem duas folgas');
}

sec('2. Só a metade da vez ganha o par');
{
  const r = rodar(2027, 0, 29, 14);          // janeiro = metade A
  const comPar = r.gente.filter((e) => temPar(e, r.m, r.st));
  eq(comPar.length, 14, 'exatamente os 14 marcados ganham o par');
  ok(comPar.every((e) => e.gold), 'e todos eles são da metade A');
  const semPar = r.gente.filter((e) => !temPar(e, r.m, r.st));
  ok(semPar.every((e) => !e.gold), 'ninguém da metade B ganha par');

  const c = E.contagemConjugada(r.m, r.st);
  eq(c.naVez, 14, 'a contagem da tela bate: 14 na vez');
  eq(c.total, 29, 'de 29');
  eq(c.vez, 'A', 'na metade A');
  eq(c.grupoA + c.grupoB, 29, 'e as duas metades somam o quadro inteiro');
}

sec('3. O rodízio entrega a quem ficou de fora');
{
  const jan = rodar(2027, 0, 29, 14);
  const fev = rodar(2027, 1, 29, 14);
  const comParJan = jan.gente.filter((e) => temPar(e, jan.m, jan.st));
  const comParFev = fev.gente.filter((e) => temPar(e, fev.m, fev.st));
  ok(comParJan.every((e) => e.gold), 'em janeiro o par é dos marcados');
  ok(comParFev.every((e) => !e.gold), 'em fevereiro é dos não marcados');
  eq(comParJan.length + comParFev.length, 29,
    'e em dois meses o quadro inteiro passou uma vez — ninguém fica de fora para sempre');
}

sec('4. O validador cala para quem não é da vez');
{
  const r = rodar(2027, 0, 29, 14);
  const avisosConj = r.gente.flatMap((e) => (e.issues || []).filter((i) => /conjugada/i.test(i.t)));
  eq(avisosConj.length, 0, 'nenhum aviso de conjugada: quem tinha de ter, teve; quem não tinha, não é cobrado');

  const daMetadeB = r.gente.filter((e) => !e.gold);
  const cobrados = daMetadeB.flatMap((e) => (e.issues || []).filter((i) => /conjugada/i.test(i.t)));
  eq(cobrados.length, 0, 'e a metade B não é acusada de não ter o que não lhe é devido');

  const erros = r.gente.flatMap((e) => (e.issues || []).filter((i) => i.lv === 'erro'));
  eq(erros.length, 0, 'a escala inteira passa no validador');
}

sec('5. A metade da vez vazia');
{
  /* Chave ligada e ninguém marcado na metade da vez: o painel não pode
     silenciosamente dar conjugada a todos nem a ninguém sem dizer. A
     regra é gerar 5x2 normal; quem avisa é a tela, e o que o motor
     garante é que ninguém recebe par por acidente. */
  const r = rodar(2027, 0, 29, 0);           // janeiro é da A, e a A está vazia
  const c = E.contagemConjugada(r.m, r.st);
  eq(c.naVez, 0, 'a contagem avisa que a metade da vez está vazia');
  const comPar = r.gente.filter((e) => temPar(e, r.m, r.st));
  eq(comPar.length, 0, 'e ninguém recebe par');
  const erros = r.gente.flatMap((e) => (e.issues || []).filter((i) => i.lv === 'erro'));
  eq(erros.length, 0, 'sem inventar erro: a escala continua sendo um 5x2 válido');

  /* O caso simétrico: todos marcados num mês da metade B. */
  const b = rodar(2027, 1, 29, 29);
  eq(E.contagemConjugada(b.m, b.st).naVez, 0, 'todos na A, mês da B: ninguém na vez');
  eq(b.gente.filter((e) => temPar(e, b.m, b.st)).length, 0, 'e ninguém recebe par');
}

sec('6. O quadro inteiro, quando pedido');
{
  const r = rodar(2027, 0, 29, 14, { conjugadaGrupo: 'todos' });
  const comPar = r.gente.filter((e) => temPar(e, r.m, r.st));
  eq(comPar.length, 29, 'com a metade fixada em "todos", o quadro inteiro recebe');
  eq(E.contagemConjugada(r.m, r.st).naVez, 29, 'e a contagem acompanha');
}

sec('7. O que a metade NÃO muda');
{
  /* Medido antes de implementar, e cobrado aqui para não se perder:
     limitar a conjugada não economiza efetivo. A folga é a mesma, só
     muda o emparelhamento. Se um dia esta asserção falhar, é porque
     alguém mexeu em algo que mexe no total — e aí vale reabrir a
     conversa sobre a proporção. */
  const folgasDe = (r) => r.gente.map((e) => {
    let n = 0;
    for (let d = 0; d < r.m.month.days; d++) {
      const k = E.kind(E.eff(e, d), r.st);
      if (k === 'offC' || k === 'offX') n++;
    }
    return n;
  });
  const soma = (v) => v.reduce((a, b) => a + b, 0);
  const nenhum = rodar(2027, 0, 29, 0);
  const metade = rodar(2027, 0, 29, 14);
  const todosM = rodar(2027, 0, 29, 14, { conjugadaGrupo: 'todos' });
  eq(soma(folgasDe(metade)), soma(folgasDe(nenhum)),
    'metade marcada dá o mesmo total de folgas do mês que ninguém marcado');
  eq(soma(folgasDe(todosM)), soma(folgasDe(nenhum)),
    'e o quadro inteiro também — a conjugada junta folgas, não acrescenta');

  /* O pior dia continua sendo o pior dia. */
  const pior = (r) => {
    const pd = new Array(r.m.month.days).fill(0);
    for (const e of r.gente) for (let d = 0; d < r.m.month.days; d++) {
      const k = E.kind(E.eff(e, d), r.st);
      if (k === 'offC' || k === 'offX') pd[d]++;
    }
    return Math.max(...pd);
  };
  ok(Math.abs(pior(metade) - pior(nenhum)) <= 1,
    `o dia de mais gente fora quase não muda (${pior(nenhum)} contra ${pior(metade)})`);
}

/* ===================================================================== */
console.log('');
console.log('──────────────────────────────────────────────────────────');
if (fail) {
  console.log(`\x1b[31m✗ ${fail} falha(s) de ${pass + fail}\x1b[0m`);
  falhas.forEach((f, i) => console.log(`  ${i + 1}. ${f}`));
  process.exitCode = 1;
} else {
  console.log(`\x1b[32m✓ ${pass} verificações passaram\x1b[0m`);
}
console.log('──────────────────────────────────────────────────────────');
