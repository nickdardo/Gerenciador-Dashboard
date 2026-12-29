/* =====================================================================
   teste-conferir.js — auditoria de escala pronta e comparação

   O que este arquivo protege, em uma frase: o conferente não pode
   inventar problema nem deixar passar problema.

   As duas pontas são cobradas. De um lado, uma escala VÁLIDA que chega
   como arquivo tem de auditar limpa — se o conferente acusar erro no
   que o próprio painel gerou, ninguém vai confiar nele na segunda vez.
   Do outro, defeitos plantados de propósito — folga a menos, semana com
   cota errada, três folgas coladas, domingo tirado, mês inteiro sem
   folga — têm de aparecer, cada um com a sua mensagem.

   Rodar:  node testes/teste-conferir.js
   ===================================================================== */

'use strict';

const path = require('path');
const E = require(path.join(__dirname, '..', 'js', 'folgas-engine.js'));
const C = require(path.join(__dirname, '..', 'js', 'conferir.js'));

let pass = 0, fail = 0;
const falhas = [];
const ok = (c, m) => { if (c) pass++; else { fail++; falhas.push(m); console.log('   \x1b[31m✗\x1b[0m ' + m); } };
const eq = (a, b, m) => ok(a === b, m + '  (esperado ' + JSON.stringify(b) + ', veio ' + JSON.stringify(a) + ')');
const sec = (t) => console.log('\n\x1b[36m── ' + t + '\x1b[0m');

/* ------------------------------------------------- fabricação de modelo */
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
let _r = 700;
function mkEmp(D, prev, nome) {
  _r++;
  return { id: 'T!' + _r, row: _r, mat: 2000 + _r, name: nome || ('COLAB ' + _r),
    fixed: new Array(D).fill(''), prev: (prev || ['', '', '', '', '', '', '']).slice(),
    ch: 180, gold: false, team: '', entrada: '', saida: '',
    gen: new Array(D).fill(''), manual: new Array(D).fill('') };
}
function mkModel(Y, M, prevs) {
  const m = mkMonth(Y, M);
  const emps = prevs.map((p) => mkEmp(m.days, p));
  return { month: m, unknownCodes: [], empCount: emps.length,
    sheets: [{ name: 'T', path: 'x.xml', chTable: CH_TABLE,
      blocks: [{ title: 'BLOCO', headerRow: 1, dateRow: 2, cur: [], prevCols: [], prevDates: [],
        groups: [{ label: 'G1', name: 'GRUPO 1', emps }] }] }] };
}
const st5 = Object.assign(E.defaultSettings(), { regime: '5x2' });

/* Uma escala "que chegou pronta": gera uma de verdade e copia os códigos
   para `fixed`, que é onde o leitor de planilha os coloca. O histórico do
   mês anterior é real, vindo de um dezembro gerado antes — sem ele o
   validador conta 7 dias trabalhados antes do dia 1º e acusa sequência
   longa em meia equipe, que é problema do teste e não da escala. */
const N = 29;
const dez = mkModel(2026, 11, Array.from({ length: N }, () => ['', '', '', '', '', '', '']));
E.generate(dez, st5);
const PREVS = C.pessoasDe(dez).map((e) => {
  const p = []; for (let k = dez.month.days - 7; k < dez.month.days; k++) p.push(E.eff(e, k) || '');
  return p;
});
const BASE = mkModel(2027, 0, PREVS);
E.generate(BASE, st5);

function escalaQueChegou(estragar) {
  const v = mkModel(2027, 0, PREVS);
  C.pessoasDe(v).forEach((e, i) => {
    const o = C.pessoasDe(BASE)[i];
    for (let d = 0; d < v.month.days; d++) e.fixed[d] = E.eff(o, d) || '';
  });
  if (estragar) estragar(C.pessoasDe(v), v.month);
  return v;
}

/* ===================================================================== */

sec('1. Uma escala válida audita limpa');
{
  const a = C.auditar(escalaQueChegou(), st5);
  eq(a.regras.erros, 0, 'nenhum erro inventado numa escala que o próprio painel gerou');
  eq(a.regras.avisos, 0, 'nem aviso');
  eq(a.problemas.length, 0, 'e a lista de problemas sai vazia');
  eq(a.situacao, 'preenchida', 'a escala é reconhecida como preenchida');
  ok(a.metricas.folgas.media > 7, `com folgas de verdade lidas (${a.metricas.folgas.media.toFixed(1)} por pessoa)`);
}

sec('2. Defeitos plantados aparecem, cada um com a sua mensagem');
{
  const casos = [
    { nome: 'duas folgas a menos numa pessoa',
      quebra: (g) => { let n = 0; for (let d = 0; d < 31 && n < 2; d++) if (g[0].fixed[d] === 'F') { g[0].fixed[d] = ''; n++; } },
      espera: /dias seguidos sem folga|Faltam \d+ folga/ },
    { nome: 'semana com folga demais',
      quebra: (g) => { for (let d = 0; d < 7; d++) if (g[1].fixed[d] === '') g[1].fixed[d] = 'F'; },
      espera: /Semana \d+ .* o 5x2 pede 2/ },
    { nome: 'três folgas coladas',
      quebra: (g) => { g[2].fixed[10] = 'F'; g[2].fixed[11] = 'F'; g[2].fixed[12] = 'F'; },
      espera: /folgas seguidas|o 5x2 pede 2/ },
    { nome: 'domingo de folga apagado',
      quebra: (g, m) => { for (let d = 0; d < m.days; d++) if (m.dow[d] === 0) g[3].fixed[d] = ''; },
      espera: /domingo|Faltam \d+ folga/i },
    { nome: 'mês inteiro sem folga nenhuma',
      quebra: (g) => { for (let d = 0; d < 31; d++) g[4].fixed[d] = ''; },
      espera: /dias seguidos sem folga/ },
  ];
  for (const c of casos) {
    const a = C.auditar(escalaQueChegou(c.quebra), st5);
    ok(a.regras.erros > 0, `${c.nome}: é acusado (${a.regras.erros} erro(s))`);
    const textos = a.problemas.flatMap((p) => p.itens.map((i) => i.t)).join(' | ');
    ok(c.espera.test(textos), `${c.nome}: com a mensagem certa · ${textos.slice(0, 80)}`);
  }
}

sec('3. Em que pé a escala chegou');
{
  /* Descoberto subindo os arquivos reais: uma escala de INÍCIO, sem
     folga em ninguém, rendia centenas de erros verdadeiros e inúteis.
     Escala em branco não é escala errada. */
  const branca = mkModel(2027, 0, PREVS);
  const ab = C.auditar(branca, st5);
  eq(ab.situacao, 'em-branco', 'uma escala sem folga nenhuma é reconhecida como em branco');
  eq(ab.metricas.pessoasComFolga, 0, 'com zero pessoas com folga');
  ok(ab.regras.erros > 0, 'os erros continuam sendo calculados — a tela é que decide não começar por eles');

  const meia = escalaQueChegou((g) => {
    for (let i = Math.floor(g.length / 2); i < g.length; i++) for (let d = 0; d < 31; d++) g[i].fixed[d] = '';
  });
  eq(C.auditar(meia, st5).situacao, 'parcial', 'metade preenchida é reconhecida como parcial');
  eq(C.auditar(escalaQueChegou(), st5).situacao, 'preenchida', 'e a cheia, como preenchida');
}

sec('4. A versão do painel parte do mesmo problema');
{
  const vinda = escalaQueChegou();
  /* Férias, curso e abono não são escolha de escala: ao regerar para
     comparar, eles ficam onde estão. Limpar tudo daria uma comparação
     entre uma escala real e uma fantasia sem férias. */
  const g0 = C.pessoasDe(vinda);
  g0[0].fixed[5] = 'L'; g0[0].fixed[6] = 'L';     // férias
  g0[1].fixed[9] = 'CH';                           // curso
  const antesL = g0[0].fixed.filter((c) => c === 'L').length;

  const p = C.versaoDoPainel(vinda, st5);
  const gp = C.pessoasDe(p);
  eq(gp[0].fixed.filter((c) => c === 'L').length, antesL, 'as férias sobrevivem na versão do painel');
  eq(gp[1].fixed[9], 'CH', 'e o curso também');
  eq(gp[0].fixed.filter((c) => c === 'F' || c === 'FA').length, 0,
    'as folgas antigas foram apagadas de fixed — é o painel que decide de novo');
  ok(C.auditar(p, st5).metricas.folgas.media > 7, 'e o painel lançou folgas novas');

  /* O modelo que chegou não pode ser tocado: medir e reescrever são
     coisas diferentes, e misturá-las faria o conferente mentir sobre o
     que ele está conferindo. */
  eq(g0[0].fixed[5], 'L', 'o modelo original fica intacto · férias');
  const aindaTem = g0.some((e) => e.fixed.some((c) => c === 'F' || c === 'FA'));
  ok(aindaTem, 'o modelo original fica intacto · folgas que chegaram');

  /* O grupo tem de continuar amarrado depois da cópia: o gerador conta
     a carga do grupo para espalhar as folgas, e um grupo solto faria
     cada pessoa ser distribuída como se estivesse sozinha. */
  const porDia = C.auditar(p, st5).metricas.diaria;
  ok(porDia.max - porDia.min <= N * 0.6,
    `as folgas da versão do painel continuam espalhadas (de ${porDia.min} a ${porDia.max} por dia)`);
}

sec('5. A comparação por colunas');
{
  const vinda = escalaQueChegou();
  const boa = C.auditar(vinda, st5);
  const ruim = C.auditar(escalaQueChegou((g) => {
    for (let d = 0; d < 31; d++) g[4].fixed[d] = '';
  }), st5);

  const cmp = C.comparar(boa, ruim, 'A limpa', 'A estragada');
  eq(cmp.colunas.length, C.COLUNAS.length, 'todas as colunas são comparadas');
  const regras = cmp.colunas.find((c) => c.id === 'erros');
  eq(regras.vence, 'a', 'a escala sem erro ganha a coluna de regras');
  ok(/A limpa quebra .* a menos/.test(cmp.veredito),
    'e o veredito põe a regra quebrada à frente de tudo · ' + cmp.veredito.slice(0, 70));

  /* Empate dentro da tolerância não vira vitória: dizer que uma ganhou
     por 0,04 de desvio seria ruído vendido como conclusão. */
  const igual = C.comparar(boa, boa, 'A', 'B');
  ok(igual.colunas.every((c) => c.empate && c.vence === null), 'comparada consigo mesma, tudo empata');
  eq(igual.ganhouA, 0, 'ninguém ganha coluna');
  ok(/equivalentes em todas/.test(igual.veredito),
    'e o veredito diz que são equivalentes, que é uma resposta e não uma falta de resposta');

  /* Cada coluna sabe para que lado é melhor, e isso não pode inverter. */
  const porId = Object.fromEntries(C.COLUNAS.map((c) => [c.id, c]));
  ok(porId.erros.menorEhMelhor, 'menos erro é melhor');
  ok(porId.sequencia.menorEhMelhor, 'sequência trabalhada menor é melhor');
  ok(porId.equilibrio.menorEhMelhor, 'desvio diário menor é melhor');
  ok(!porId.domingos.menorEhMelhor, 'mais domingo de folga é melhor');
  ok(!porId.conjugadas.menorEhMelhor, 'mais gente com folga conjugada é melhor');
  for (const c of C.COLUNAS) ok(!!c.porque, `a coluna "${c.rotulo}" explica por que ela importa`);
}

sec('6. A mesma pessoa em duas abas conta uma vez');
{
  /* Apareceu no espelho real de uma base: três pessoas lançadas na aba
     da manhã e na da noite. Cada registro carrega o MESMO problema, e
     listar os dois faz parecer que são seis casos. */
  const v = escalaQueChegou();
  const g = C.pessoasDe(v);
  const clone = Object.assign({}, g[0], {
    fixed: g[0].fixed.slice(), prev: g[0].prev.slice(),
    gen: g[0].gen.slice(), manual: g[0].manual.slice(), issues: [],
  });
  for (let d = 0; d < 31; d++) { g[0].fixed[d] = ''; clone.fixed[d] = ''; }   // mesmo defeito nos dois
  v.sheets[0].blocks[0].groups[0].emps.push(clone);

  const a = C.auditar(v, st5);
  const doMat = a.problemas.filter((p) => String(p.mat) === String(g[0].mat));
  eq(doMat.length, 1, 'a pessoa repetida aparece uma vez só na lista');
  const repetidos = doMat[0].itens.filter((i, k, arr) => arr.findIndex((x) => x.t === i.t) !== k).length;
  eq(repetidos, 0, 'e sem o mesmo problema escrito duas vezes');
}

sec('7. As medidas batem com o que se vê na escala');
{
  const a = C.auditar(escalaQueChegou(), st5);
  const m = a.metricas;
  eq(m.pessoas, N, 'conta as pessoas certas');
  eq(m.dias, 31, 'e os dias do mês');
  eq(m.domingos.max, 1, 'no 5x2, ninguém tem mais de um domingo de folga');
  ok(m.sequencia.maior <= 6, `e ninguém passa de 6 dias seguidos trabalhando (${m.sequencia.maior})`);
  const soma = m.diaria.porDia.reduce((x, y) => x + y, 0);
  eq(soma, Math.round(m.folgas.media * N),
    'a soma das folgas por dia bate com a soma por pessoa — as duas contas olham a mesma escala');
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
