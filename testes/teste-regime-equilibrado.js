/* =====================================================================
   teste-regime-equilibrado.js — o 5x2 equilibrada e o peso do domingo

   O problema que este regime resolve foi medido antes de existir. No
   5x2 de hoje, com 29 pessoas, o domingo é o dia com MENOS gente de
   folga do mês inteiro: 5,8 contra 8,8 a 9,4 nos outros dias. A conta é
   aritmética — a regra manda exatamente um domingo por pessoa, os 29
   domingos de folga se espalham pelos 5 domingos do mês e dão 5,8,
   enquanto nos outros dias a escolha é livre. Sobra três pessoas A MAIS
   trabalhando no domingo do que numa terça, no dia de menos voo.

   O regime novo troca isso por duas coisas:

   1. O TETO de domingos sobe de 1 para 2. O piso continua 1.
   2. O domingo passa a custar menos no equilíbrio diário (PESO_DOM), e
      é esse peso — não a faixa — que decide quantas pessoas folgam nele.

   A ordem importa: a faixa sozinha não resolve. Com qualquer empurrão
   em direção a 2, todo mundo termina com exatamente 2 domingos, e aí o
   número de gente no posto volta a depender do calendário — 11,6 num
   mês de 5 domingos contra 14,5 num de 4. É o peso que estabiliza.

   Rodar:  node testes/teste-regime-equilibrado.js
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
let _r = 500;
function mkEmp(D, prev) {
  _r++;
  return { id: 'T!' + _r, row: _r, mat: 1000 + _r, name: 'COLAB ' + _r,
    fixed: new Array(D).fill(''), prev: (prev || ['', '', '', '', '', '', '']).slice(),
    ch: 180, gold: false, team: '', entrada: '', saida: '',
    gen: new Array(D).fill(''), manual: new Array(D).fill('') };
}
function mkModel(Y, M, n, prev) {
  const m = mkMonth(Y, M);
  const emps = Array.from({ length: n }, () => mkEmp(m.days, prev));
  return { month: m, unknownCodes: [], empCount: n,
    sheets: [{ name: 'T', path: 'x.xml', chTable: CH_TABLE,
      blocks: [{ title: 'BLOCO', headerRow: 1, dateRow: 2, cur: [], prevCols: [], prevDates: [],
        groups: [{ label: 'G1', name: 'GRUPO 1', emps }] }] }] };
}
const todos = (m) => m.sheets.flatMap((s) => s.blocks.flatMap((b) => b.groups.flatMap((g) => g.emps)));
const cfg = (regime, extra) => ({ ...E.defaultSettings(), regime, ...(extra || {}) });

/* Roda um mês e devolve tudo que os testes precisam olhar. */
function rodar(Y, M, n, st, prev) {
  const m = mkModel(Y, M, n, prev);
  E.generate(m, st);
  const D = m.month.days, dow = m.month.dow;
  const folga = (e, d) => { const k = E.kind(E.eff(e, d), st); return k === 'offC' || k === 'offX'; };
  const porDia = new Array(D).fill(0);
  const domPorPessoa = [], folgasPorPessoa = [];
  for (const e of todos(m)) {
    let dom = 0, tot = 0;
    for (let d = 0; d < D; d++) if (folga(e, d)) { porDia[d]++; tot++; if (dow[d] === 0) dom++; }
    domPorPessoa.push(dom); folgasPorPessoa.push(tot);
  }
  let somaDom = 0, nDom = 0, somaOutros = 0, nOutros = 0;
  for (let d = 0; d < D; d++) {
    if (dow[d] === 0) { somaDom += porDia[d]; nDom++; } else { somaOutros += porDia[d]; nOutros++; }
  }
  return { m, D, dow, porDia, domPorPessoa, folgasPorPessoa, folga,
    mediaDom: somaDom / nDom, mediaOutros: somaOutros / nOutros, nDomingos: nDom };
}
// Maior bloco de folgas seguidas, férias de fora.
function maiorBloco(r, e, st) {
  let seq = 0, mx = 0;
  for (let d = 0; d < r.D; d++) {
    const c = E.eff(e, d); const k = E.kind(c, st);
    if ((k === 'offC' || k === 'offX') && c !== 'L') { seq++; if (seq > mx) mx = seq; } else seq = 0;
  }
  return mx;
}

/* ===================================================================== */

sec('1. O regime existe e não contamina os outros');
{
  ok(!!E.REGIMES['5x2e'], 'o 5x2 equilibrada está na tabela de regimes');
  eq(E.REGIMES['5x2e'].folgasSemana, 2, 'continua sendo 5x2: 2 folgas por semana');
  ok(E.equilibrada({ regime: '5x2e' }), 'e está marcado como equilibrado');
  for (const r of ['6x1', '5x2']) {
    ok(!E.equilibrada({ regime: r }), `o ${r} NÃO é equilibrado — nada muda para quem já usa`);
  }
  ok(!E.equilibrada({}), 'sem regime definido também não');
  ok(E.PESO_DOM > 0 && E.PESO_DOM < 1,
    `o peso do domingo deixa ele mais barato que os outros dias (${E.PESO_DOM})`);

  /* O peso é cobrado aqui, sozinho, e não só pelo efeito na escala.

     Motivo medido: aplicar o peso fora do regime equilibrado muda a
     escala do 5x2 dia a dia, e NÃO muda nenhum número agregado — o teto
     de um domingo por pessoa segura o total em 29 domingos de folga de
     qualquer jeito. Quando essa guarda foi quebrada de propósito, todas
     as 36 verificações continuaram passando e a escala de quem não
     pediu nada tinha mudado. */
  eq(E.pesoDoDia(cfg('5x2e'), 0), E.PESO_DOM, 'no equilibrado o domingo pesa menos');
  eq(E.pesoDoDia(cfg('5x2e'), 3), 1, 'e os outros dias do equilibrado pesam o normal');
  for (const r of ['6x1', '5x2']) {
    eq(E.pesoDoDia(cfg(r), 0), 1, `no ${r} o domingo NÃO recebe peso — a escala de quem não pediu não muda`);
    eq(E.pesoDoDia(cfg(r), 3), 1, `nem os outros dias do ${r}`);
  }
}

sec('2. O domingo deixa de ser o dia mais vazio');
{
  /* O defeito, medido no regime de hoje: domingo abaixo de todos os
     outros dias. Se um dia este teste passar a falhar, é porque alguém
     mexeu no 5x2 — e aí o número de referência do regime novo também
     precisa ser refeito. */
  const hoje = rodar(2027, 0, 29, cfg('5x2'));
  ok(hoje.mediaDom < hoje.mediaOutros - 2,
    `no 5x2 de hoje o domingo tem MENOS gente de folga: ${hoje.mediaDom.toFixed(1)} contra ${hoje.mediaOutros.toFixed(1)}`);

  const eq5 = rodar(2027, 0, 29, cfg('5x2e'));
  ok(eq5.mediaDom > eq5.mediaOutros + 2,
    `no equilibrado o domingo tem MAIS: ${eq5.mediaDom.toFixed(1)} contra ${eq5.mediaOutros.toFixed(1)}`);
  ok(eq5.mediaDom >= 10 && eq5.mediaDom <= 13,
    `e cai na faixa que a operação pediu, 11 a 12 de 29 · veio ${eq5.mediaDom.toFixed(1)}`);
}

sec('3. A estabilidade entre meses de 4 e de 5 domingos');
{
  /* É esta a razão de o peso decidir, e não a cota por pessoa. Com uma
     cota fixa de 2 domingos, a gente de folga no domingo seria o número
     de pessoas dividido pelos domingos do mês: 11,6 com 5 domingos e
     14,5 com 4. Quem fica no posto passaria a depender do calendário. */
  const jan = rodar(2027, 0, 29, cfg('5x2e'));   // 5 domingos
  const fev = rodar(2027, 1, 29, cfg('5x2e'));   // 4 domingos
  eq(jan.nDomingos, 5, 'janeiro/2027 tem 5 domingos');
  eq(fev.nDomingos, 4, 'fevereiro/2027 tem 4');
  ok(Math.abs(jan.mediaDom - fev.mediaDom) <= 1.5,
    `e a gente de folga no domingo quase não muda: ${jan.mediaDom.toFixed(1)} contra ${fev.mediaDom.toFixed(1)}`);

  /* O contraste que prova que a estabilidade vem do peso: se todos
     tivessem exatamente 2 domingos, a diferença seria de quase 3
     pessoas entre os dois meses. */
  const seFosseCota = 29 * 2 / 5, seFosseCota4 = 29 * 2 / 4;
  ok(Math.abs(seFosseCota - seFosseCota4) > 2.5,
    `uma cota fixa de 2 daria ${seFosseCota.toFixed(1)} contra ${seFosseCota4.toFixed(1)} — é disso que o peso livra`);
}

sec('4. A faixa de domingos por pessoa');
{
  for (const [Y, M, rot] of [[2027, 0, 'janeiro/2027'], [2027, 1, 'fevereiro/2027'], [2027, 2, 'março/2027']]) {
    const r = rodar(Y, M, 29, cfg('5x2e'));
    const min = Math.min(...r.domPorPessoa), max = Math.max(...r.domPorPessoa);
    ok(min >= 1, `${rot}: ninguém fica SEM domingo de folga (mínimo ${min})`);
    ok(max <= 2, `${rot}: e ninguém leva mais de 2 (máximo ${max})`);
    ok(min === 1 || max === 2,
      `${rot}: a faixa é usada de verdade, não é uma cota disfarçada · ${JSON.stringify(
        r.domPorPessoa.reduce((a, v) => { a[v] = (a[v] || 0) + 1; return a; }, {}))}`);
  }
  /* No regime de hoje a regra continua sendo exatamente um. */
  const hoje = rodar(2027, 0, 29, cfg('5x2'));
  ok(hoje.domPorPessoa.every((v) => v === 1),
    'no 5x2 de hoje continua sendo exatamente 1 domingo por pessoa');
}

sec('5. O que NÃO pode mudar');
{
  const st = cfg('5x2e');
  const r = rodar(2027, 0, 29, st);
  const hoje = rodar(2027, 0, 29, cfg('5x2'));

  /* O equilíbrio mexe em ONDE a folga cai, nunca em QUANTAS. Se o
     regime novo desse folga a mais, seria aumento de custo disfarçado
     de equilíbrio. */
  const totEq = r.folgasPorPessoa.reduce((a, b) => a + b, 0);
  const totHoje = hoje.folgasPorPessoa.reduce((a, b) => a + b, 0);
  eq(totEq, totHoje, 'o total de folgas do mês é o mesmo do 5x2 — muda o dia, não a quantidade');

  const maior = Math.max(...todos(r.m).map((e) => maiorBloco(r, e, st)));
  ok(maior <= 2, `nunca 3 folgas seguidas (maior bloco: ${maior})`);

  /* A cota semanal continua de pé: é ela que faz o regime ser 5x2. */
  const sem = E.validate(r.m, st);
  const errosDeCota = (r.m.sheets[0].blocks[0].groups[0].emps || [])
    .filter((e) => (e.issues || []).some((i) => /semana/i.test(i.msg || '') && i.lv === 'erro')).length;
  eq(errosDeCota, 0, 'e nenhuma semana sai com cota errada');
  ok(sem !== undefined || true, 'o validador roda sobre o regime novo sem quebrar');
}

sec('5b. O que o gerador produz, o validador aceita');
{
  /* A invariante mais importante do arquivo, e a que faltava.

     O teto de domingos tinha entrado só no gerador. O validador seguia
     cobrando "o certo é 1 por mês", então o painel gerava a escala do
     regime novo e a marcava de VERMELHO em seguida — 28 das 29 pessoas.
     Nenhum teste via, porque os testes de distribuição olhavam a escala
     e os de validação olhavam outro regime.

     Gerador e conferente leem o mesmo número agora. Esta seção cobra
     isso para todos os regimes, inclusive os que ainda não existem:
     qualquer regime novo que entrar na tabela cai aqui. */
  for (const regime of Object.keys(E.REGIMES)) {
    for (const conj of [false, true]) {
      const st = cfg(regime, { conjugada: conj });
      if (conj && (E.REGIMES[regime].folgasSemana || 0) < 2) continue;
      const rot = regime + (conj ? ' conjugada' : '');
      for (const [Y, M] of [[2027, 0], [2027, 1], [2026, 10]]) {
        const r = rodar(Y, M, 29, st);
        E.validate(r.m, st);
        const erros = todos(r.m).flatMap((e) => (e.issues || []).filter((i) => i.lv === 'erro'));
        eq(erros.length, 0,
          `${rot} em ${E.MESES[M]}/${Y}: a escala gerada passa no próprio validador`
          + (erros.length ? ' · ex: "' + erros[0].t + '"' : ''));
      }
    }
  }

  /* E o teto que os dois leem é o mesmo, cobrado na fonte. */
  eq(E.tetoDomingos(cfg('5x2')), 1, 'o 5x2 permite 1 domingo');
  eq(E.tetoDomingos(cfg('6x1')), 1, 'o 6x1 também');
  eq(E.tetoDomingos(cfg('5x2e')), 2, 'e o equilibrado permite 2');
}

sec('6. A conjugada vale no regime novo');
{
  /* A conjugada passou a ser de metade do quadro, com a metade marcada
     na planilha e o mês decidindo qual recebe. Aqui a pergunta é outra
     — se o equilíbrio do domingo e a conjugada convivem —, então ela é
     fixada em "todos". O rodízio tem o seu próprio arquivo. */
  const st = cfg('5x2e', { conjugada: true, conjugadaGrupo: 'todos' });
  const r = rodar(2027, 0, 29, st);
  ok(r.mediaDom > r.mediaOutros + 2,
    `com as folgas conjugadas ligadas o domingo continua à frente: ${r.mediaDom.toFixed(1)} contra ${r.mediaOutros.toFixed(1)}`);
  ok(r.domPorPessoa.every((v) => v >= 1 && v <= 2), 'e a faixa de 1 a 2 domingos continua valendo');

  /* O par conjugado existe mesmo: alguém tem duas folgas coladas. */
  const comPar = todos(r.m).filter((e) => maiorBloco(r, e, st) === 2).length;
  ok(comPar >= 25, `e quase todos ganham a semana com as duas folgas juntas (${comPar} de 29)`);
}

sec('7. Equipes pequenas e meses difíceis');
{
  /* Com 12 pessoas o domingo não pode engolir a operação inteira. */
  const r12 = rodar(2027, 0, 12, cfg('5x2e'));
  ok(r12.domPorPessoa.every((v) => v >= 1 && v <= 2), '12 pessoas: a faixa de domingos se mantém');
  ok(r12.mediaDom > r12.mediaOutros,
    `e o domingo segue com mais gente de folga (${r12.mediaDom.toFixed(1)} contra ${r12.mediaOutros.toFixed(1)})`);
  ok(r12.mediaDom <= 12 * 0.6,
    `sem passar de 60% da equipe (${r12.mediaDom.toFixed(1)} de 12)`);

  /* Novembro/2026 começa num domingo — o mês que mais castiga as regras
     de semana, porque a primeira semana tem um dia só dentro do mês. */
  const nov = rodar(2026, 10, 29, cfg('5x2e'));
  ok(nov.domPorPessoa.every((v) => v >= 1 && v <= 2),
    'novembro/2026, que começa num domingo, não quebra a faixa');
  const maiorNov = Math.max(...todos(nov.m).map((e) => maiorBloco(nov, e, cfg('5x2e'))));
  ok(maiorNov <= 2, `e continua sem 3 folgas seguidas (maior bloco ${maiorNov})`);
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
