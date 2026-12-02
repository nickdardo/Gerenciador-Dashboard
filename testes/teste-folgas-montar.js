/* =====================================================================
   teste-folgas-montar.js — a escala montada pelo painel tem de voltar
   pelo motor, e tem de ser a escala certa

   Montar a escala a partir do banco é a mesma viagem que o usuário faz
   hoje à mão, com uma diferença: quando ele erra, ele vê; quando o
   painel erra, sai um arquivo bonito. Um mês inteiro sem férias, um
   turno virando aba errada, o rabicho alinhado pelo lado errado — nada
   disso levanta exceção. Abre no Excel, passa pelo motor, e a escala
   está errada.

   Por isso aqui não se confere o que o montador escreveu: monta-se o
   arquivo de verdade, entrega-se ao FolgaEngine de verdade, e confere-se
   o que ele entendeu do outro lado.

   Rodar:  node testes/teste-folgas-montar.js
   ===================================================================== */

'use strict';

const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const BASE = path.join(__dirname, '..');
const SHEETJS = path.join(BASE, 'node_modules', 'xlsx', 'dist', 'xlsx.full.min.js');

let pass = 0, fail = 0;
const falhas = [];
const ok = (c, m) => { if (c) pass++; else { fail++; falhas.push(m); console.log('   \x1b[31m✗\x1b[0m ' + m); } };
const eq = (a, b, m) => ok(a === b, m + '  (esperado ' + JSON.stringify(b) + ', veio ' + JSON.stringify(a) + ')');
const sec = (t) => console.log('\n\x1b[36m── ' + t + '\x1b[0m');

(async () => {
  if (!fs.existsSync(SHEETJS)) {
    console.log('\x1b[33m⚠ SheetJS não instalado (npm install xlsx) — suíte pulada.\x1b[0m');
    process.exit(0);
  }

  const tmp = path.join(BASE, 'testes', '.montar.html');
  fs.writeFileSync(tmp, `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"></head><body>
<script src="file://${SHEETJS}"><\/script>
<script src="file://${path.join(BASE, 'js', 'folgas-engine.js')}"><\/script>
<script src="file://${path.join(BASE, 'js', 'folgas-modelos.js')}"><\/script>
<script src="file://${path.join(BASE, 'js', 'folgas-montar.js')}"><\/script>
</body></html>`);

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto('file://' + tmp, { waitUntil: 'load' });

  /* O painel de mentira.

     Dezembro de 2026 tem 31 dias e começa numa terça — serve para as
     duas pontas de semana do 5x2. O efetivo é pequeno de propósito:
     o que se testa aqui é a tradução do banco para a planilha, não a
     distribuição, que tem suíte própria. */
  const PAINEL = {
    ano: 2026, mes0: 11,
    colabs: [
      { matricula: 1001, nome: 'ANA PAULA SOUZA',  funcao: 'AUX RAMPA I',  ch: '180' },
      { matricula: 1002, nome: 'BRUNO LIMA COSTA', funcao: 'AUX RAMPA I',  ch: '180' },
      { matricula: 1003, nome: 'CARLA MENDES',     funcao: 'ASG LIMPEZA I', ch: '180' },
      { matricula: 1004, nome: 'DIEGO ALVES',      funcao: 'ASG LIMPEZA I', ch: '210' },
      { matricula: 1005, nome: 'ELAINE ROCHA',     funcao: 'ASG LIMPEZA I', ch: '' },
    ],
    escalaColabs: [
      { matricula: 1001, nome: 'ANA PAULA SOUZA',  turno: 'RAMPA-A', entrada_manual: '05:00', saida_manual: '11:00' },
      { matricula: 1002, nome: 'BRUNO LIMA COSTA', turno: 'RAMPA-A', entrada_manual: '05:00', saida_manual: '11:00' },
      { matricula: 1003, nome: 'CARLA MENDES',     turno: 'RAMPA-C', entrada_manual: '14:00', saida_manual: '20:00' },
      { matricula: 1004, nome: 'DIEGO ALVES',      turno: 'RAMPA-C', entrada_manual: '14:00', saida_manual: '21:00' },
      { matricula: 1005, nome: 'ELAINE ROCHA',     turno: '',        entrada_manual: null,    saida_manual: null },
    ],
    // Lançado no mês: curso, afastamento e uma folga já batida.
    dias: [
      { matricula: 1001, dia: 3, status: 'K' },
      { matricula: 1002, dia: 9, status: 'J' },
      { matricula: 1003, dia: 7, status: 'F' },
    ],
    // Mês anterior: novembro/2026 tem 30 dias. Dias 27 e 30 de folga.
    diasMesAnterior: [
      { matricula: 1001, dia: 30, status: 'F' },
      { matricula: 1002, dia: 27, status: 'F' },
    ],
    ferias: [
      { matricula: 1004, data_inicio: '2026-12-10', data_fim: '2026-12-19' },
    ],
    posicoesDim: [
      { funcao: 'AUX RAMPA I', entrada: '05:00', saida: '11:00', qtd: 2 },
      { funcao: 'ASG LIMPEZA I', entrada: '06:00', saida: '12:00', qtd: 2 },
    ],
  };

  const montar = (ajustes) => page.evaluate(({ PAINEL, ajustes }) => {
    const M = window.FolgaMontagem, FM = window.FolgaModelos, E = window.FolgaEngine;
    const dados = Object.assign({}, PAINEL, ajustes || {});
    const fonte = M.montarFonte({ ...dados, diasPrev: FM.DIAS_PREV });
    const wb = FM.construirLivre({ ano: dados.ano, mes0: dados.mes0, base: 'GRU', abas: fonte.abas });
    const bytes = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return E.loadWorkbook(bytes).then((lido) => {
      const model = E.buildModel(lido);
      const pessoas = {};
      for (const s of model.sheets) for (const b of s.blocks) for (const g of b.groups) for (const e of g.emps) {
        pessoas[e.mat] = { aba: s.name, grupo: g.name, fixed: e.fixed, prev: e.prev,
          ch: e.ch, entrada: e.entrada, saida: e.saida, nome: e.name };
      }
      return { origem: fonte.origem, resumo: fonte.resumo, avisos: fonte.avisos,
        abas: model.sheets.map((s) => s.name), mes: model.month.label,
        empCount: model.empCount, pessoas };
    });
  }, { PAINEL, ajustes });

  // ═══════════════════════════════════════════════════════════════════
  sec('1. A ida e a volta: o que o painel monta, o motor lê');
  const r = await montar(null);

  eq(r.mes, 'dezembro/2026', 'o mês que sai do arquivo é o mês pedido');
  eq(r.empCount, 5, 'as cinco pessoas chegaram do outro lado');
  eq(r.origem, 'escala', 'com escala online no mês, a origem é a escala online');

  // ═══════════════════════════════════════════════════════════════════
  sec('2. Uma aba por turno, como no arquivo que a operação usa');
  /* Esta é a exigência explícita: a escala tem de vir distribuída por
     turnos nas abas. Agrupar tudo numa aba só seria legível para o motor
     e inútil para quem confere contra a escala de papel. */
  ok(r.abas.includes('RAMPA-A') && r.abas.includes('RAMPA-C'),
    'os turnos viraram abas com o nome deles');
  eq(r.pessoas[1001].aba, 'RAMPA-A', 'e cada pessoa foi para a aba do seu turno');
  eq(r.pessoas[1003].aba, 'RAMPA-C', 'inclusive quem está no outro turno');
  /* Quem não tem turno não pode sumir nem contaminar um turno de
     verdade: vai para uma aba própria, e ela fica por último. */
  ok(r.abas.includes('SEM TURNO'), 'quem está sem turno ganha aba própria');
  eq(r.abas[r.abas.length - 1], 'SEM TURNO', 'e ela é a última, não a primeira que se abre');

  sec('3. Dentro da aba, um grupo por função e horário');
  eq(r.pessoas[1001].grupo, 'AUX RAMPA I — 05:00 ÀS 11:00',
    'o grupo traz função e horário, como na escala de papel');
  /* Diego tem a mesma função de Carla e sai uma hora depois: são dois
     grupos, não um. Juntá-los faria o motor equilibrar a cobertura de
     dois horários diferentes como se fosse um só. */
  ok(r.pessoas[1003].grupo !== r.pessoas[1004].grupo,
    'horários diferentes na mesma função não caem no mesmo grupo');

  // ═══════════════════════════════════════════════════════════════════
  sec('4. O que já está lançado chega travado');
  /* Sem isto a escala montada seria uma folha limpa, e o motor
     distribuiria folga por cima das férias de quem está de férias. */
  eq(r.pessoas[1001].fixed[2], 'K', 'o curso do dia 3 chegou como curso');
  eq(r.pessoas[1003].fixed[6], 'F', 'a folga já batida no dia 7 chegou como folga');
  eq(r.pessoas[1004].fixed[9], 'L', 'o primeiro dia de férias virou L');
  eq(r.pessoas[1004].fixed[18], 'L', 'e o último também');
  eq(r.pessoas[1004].fixed[19], '', 'o dia seguinte ao fim das férias volta a ser dia de trabalho');

  sec('4b. Afastado no painel é AF no motor');
  /* Os dois sistemas batizaram a mesma coisa de formas diferentes: `J`
     na escala online, `AF` no motor. Sem traduzir, o motor receberia um
     código que não conhece e o dia ficaria livre para receber folga por
     cima de quem está afastado. */
  eq(r.pessoas[1002].fixed[8], 'AF', 'o J do dia 9 virou AF');

  // ═══════════════════════════════════════════════════════════════════
  sec('5. O rabicho do mês anterior');
  /* O ganho mais direto sobre o arquivo preenchido à mão, onde ele volta
     quase sempre em branco. Alinhado pela DIREITA: a última posição é o
     dia colado no 1º. Novembro tem 30 dias, então prev[6] é o dia 30. */
  eq(r.pessoas[1001].prev.length, 7, 'são sete dias de histórico');
  eq(r.pessoas[1001].prev[6], 'F', 'o dia 30 de novembro, colado no 1º, veio como folga');
  eq(r.pessoas[1002].prev[3], 'F', 'e o dia 27 caiu na posição dele, três dias antes');
  ok(r.pessoas[1003].prev.every((c) => !c), 'quem não tem nada lançado vem com o rabicho vazio');

  sec('5b. Rabicho mais curto que sete dias encosta na virada');
  /* `montarAba` é usada também fora desta montagem, e nada garante que
     quem a chama tenha sete dias para dar. Alinhado pela esquerda, um
     rabicho de três dias jogaria o histórico para quatro dias antes da
     virada: o motor leria folga no dia errado e abriria o mês achando
     que a pessoa vinha descansada. */
  const curto = await page.evaluate(() => {
    const FM = window.FolgaModelos, E = window.FolgaEngine;
    const wb = FM.construirLivre({ ano: 2026, mes0: 11, base: 'GRU', abas: [{ nome: 'T1', grupos: [{ nome: 'G', pessoas: [
      { mat: 1001, nome: 'ANA', ch: 180, entrada: '06:00', dias: new Array(31).fill(''), prev: ['F', '', ''] },
    ] }] }] });
    return E.loadWorkbook(XLSX.write(wb, { bookType: 'xlsx', type: 'array' }))
      .then((l) => E.buildModel(l).sheets[0].blocks[0].groups[0].emps[0].prev);
  });
  eq(curto.length, 7, 'o arquivo continua com sete colunas de histórico');
  eq(curto[4], 'F', 'e os três dias dados encostam na virada, não no começo');
  ok(!curto[0] && !curto[1] && !curto[2] && !curto[3], 'o que falta fica em branco à esquerda');

  // ═══════════════════════════════════════════════════════════════════
  sec('6. Horário e carga horária atravessam a planilha');
  eq(r.pessoas[1001].entrada, '05:00', 'a entrada voltou como hora, não como texto');
  eq(r.pessoas[1001].saida, '11:00', 'e a saída junto');
  eq(r.pessoas[1004].ch, 210, 'a carga horária voltou como número');
  /* Quem está sem CH no cadastro não pode virar 0 nem 180: sem CH o
     motor não calcula meta no 6x1, e isso tem de aparecer na
     conferência, não virar um palpite silencioso. */
  eq(r.pessoas[1005].ch, null, 'quem não tem CH no cadastro chega sem CH');
  ok(r.resumo.semCH.length === 1 && /1005/.test(r.resumo.semCH[0]),
    'e a conferência nomeia quem está sem CH antes de gerar');

  // ═══════════════════════════════════════════════════════════════════
  sec('7. A cascata quando não há escala online');
  const semEscala = await montar({ escalaColabs: [] });
  eq(semEscala.origem, 'malha', 'sem escala online, mas com dimensionamento, a origem é a malha');
  eq(semEscala.pessoas[1001].entrada, '05:00', 'os horários vieram do dimensionamento');
  ok(semEscala.abas.includes('SEM TURNO'),
    'e sem escala online não há turno nenhum — tudo numa aba, sem fingir divisão');
  ok(semEscala.avisos.some((a) => /dimensionamento/.test(a)),
    'a tela é avisada de que os horários não vieram da escala');

  const semNada = await montar({ escalaColabs: [], posicoesDim: [] });
  eq(semNada.origem, 'cadastro', 'sem escala e sem dimensionamento, resta o cadastro');
  eq(semNada.pessoas[1001].entrada, '', 'e aí não há horário para inventar');
  eq(semNada.pessoas[1001].grupo, 'AUX RAMPA I', 'o grupo fica só com a função');
  ok(semNada.avisos.some((a) => /sem turnos/.test(a)),
    'com um aviso dizendo exatamente o que está faltando');

  // ═══════════════════════════════════════════════════════════════════
  sec('8. A escala online manda na lista, não o cadastro');
  /* Quem foi tirado da escala do mês foi tirado de propósito. Montar
     pelo cadastro o traria de volta e desfaria a decisão de alguém —
     calado, porque a pessoa reapareceria como mais uma linha normal. */
  const semBruno = await montar({ escalaColabs: PAINEL.escalaColabs.filter((e) => e.matricula !== 1002) });
  eq(semBruno.empCount, 4, 'quem não está na escala do mês não volta pelo cadastro');
  ok(!semBruno.pessoas[1002], 'a pessoa retirada continua fora');

  sec('8b. Quem está na escala e não no cadastro não é descartado');
  const extra = await montar({
    escalaColabs: [...PAINEL.escalaColabs, { matricula: 1099, nome: 'FABIO TEMPORARIO', turno: 'RAMPA-A', entrada_manual: '05:00', saida_manual: '11:00' }],
  });
  ok(!!extra.pessoas[1099], 'quem está na escala entra mesmo sem cadastro ativo');
  ok(extra.avisos.some((a) => /não estão no cadastro/.test(a)),
    'e a tela avisa, porque pode ser desligamento não baixado');

  // ═══════════════════════════════════════════════════════════════════
  sec('9. Duplicados aparecem antes de gerar, não depois');
  /* A mesma pessoa em dois turnos recebe duas escalas de folga
     independentes — e o erro só aparece quando alguém nota que ela
     folgou em dias diferentes em cada aba. */
  const dup = await montar({
    escalaColabs: [...PAINEL.escalaColabs,
      { matricula: 1001, nome: 'ANA PAULA SOUZA', turno: 'RAMPA-C', entrada_manual: '14:00', saida_manual: '20:00' }],
  });
  ok(dup.resumo.duplicados.some((d) => /1001/.test(d) && /RAMPA-A/.test(d) && /RAMPA-C/.test(d)),
    'a conferência diz qual matrícula está em quais turnos');

  const dupNome = await montar({
    escalaColabs: [...PAINEL.escalaColabs,
      { matricula: 2001, nome: 'Ana Paula Souza', turno: 'RAMPA-C', entrada_manual: '14:00', saida_manual: '20:00' }],
  });
  ok(dupNome.resumo.duplicados.some((d) => /Ana Paula Souza|ANA PAULA SOUZA/.test(d)),
    'e também pega o mesmo nome com duas matrículas, com acento e caixa diferentes');

  // ═══════════════════════════════════════════════════════════════════
  sec('10. O mês anterior vazio é dito, não escondido');
  const semRabicho = await montar({ diasMesAnterior: [] });
  ok(semRabicho.avisos.some((a) => /histórico de sequência/.test(a)),
    'sem nada no mês anterior, a tela avisa que a escala abre sem histórico');

  // ═══════════════════════════════════════════════════════════════════
  sec('10b. Código que a tradução não conhece é dito, não ignorado');
  /* Um status novo na escala online vira dia vazio aqui — ou seja, dia
     de trabalho, livre para receber folga. É o default seguro para a
     planilha, mas é uma decisão: sem o aviso, a montagem seguiria
     rodando e ignorando o código novo em silêncio. */
  const estranho = await montar({
    dias: [...PAINEL.dias, { matricula: 1001, dia: 15, status: 'XY' }],
  });
  ok(estranho.avisos.some((a) => /XY/.test(a)), 'o código desconhecido é nomeado na tela');
  eq(estranho.pessoas[1001].fixed[14], '', 'e o dia fica livre, que é o default seguro');

  // ═══════════════════════════════════════════════════════════════════
  sec('11. Nomes de aba que o Excel não aceita');
  /* Um turno chamado "RAMPA / CARGA" derruba a gravação do arquivo
     inteiro, e o erro só aparece ao abrir, fora do painel. */
  const barra = await montar({
    escalaColabs: PAINEL.escalaColabs.map((e) => (e.turno ? { ...e, turno: 'RAMPA / CARGA' } : e)),
  });
  ok(barra.abas.some((a) => /RAMPA . CARGA/.test(a) && !a.includes('/')),
    'a barra é trocada e o arquivo grava');

  // ═══════════════════════════════════════════════════════════════════
  sec('12. Só o que o motor gerou volta para o painel');
  const volta = await page.evaluate(() => {
    const M = window.FolgaMontagem;
    const model = { sheets: [{ blocks: [{ groups: [{ emps: [
      { mat: 1001, vaga: false, fixed: ['K', '', ''], gen: ['', 'F', ''], manual: ['', '', 'AF'] },
      { mat: 'C16', vaga: true, fixed: ['', '', ''], gen: ['F', '', ''], manual: ['', '', ''] },
    ] }] }] }] };
    return M.folgasGeradas(model);
  });
  eq(volta.length, 2, 'só as células que o motor escreveu viram linha');
  ok(volta.some((l) => l.matricula === 1001 && l.dia === 2 && l.status === 'F'),
    'a folga gerada vai como F');
  ok(volta.some((l) => l.matricula === 1001 && l.dia === 3 && l.status === 'J'),
    'e o AF volta a ser J, que é como o painel chama afastamento');
  ok(!volta.some((l) => l.matricula === 'C16'),
    'vaga em aberto não vira linha: não tem matrícula no cadastro');
  ok(!volta.some((l) => l.dia === 1),
    'e o que já estava lançado não é regravado por cima de si mesmo');

  // ═══════════════════════════════════════════════════════════════════
  sec('13. O caminho inteiro na tela, do botão até o gerador');
  /* As doze seções acima provam a regra. Esta prova o caminho: o cartão
     lê o banco, mostra a conferência, e o "gerar" instala a escala no
     gerador com a identidade dela — base, mês e cenário —, que é o que
     permite devolver as folgas depois. Sem este teste, qualquer uma das
     quatro pontas pode soltar sem ninguém notar: a tela continua
     abrindo, só não faz mais nada. */
  const telaHtml = path.join(BASE, 'testes', '.montar-ui.html');
  const DADOS = {
    colaboradores: [
      { matricula: 1001, nome: 'ANA PAULA SOUZA', funcao: 'AUX RAMPA I', ch: '180', station: 'GRU' },
      { matricula: 1002, nome: 'BRUNO LIMA COSTA', funcao: 'AUX RAMPA I', ch: '180', station: 'GRU' },
      { matricula: 1003, nome: 'CARLA MENDES FARIA', funcao: 'ASG LIMPEZA I', ch: '180', station: 'GRU' },
    ],
    escala_colaborador: [
      { matricula: 1001, nome: 'ANA PAULA SOUZA', turno: 'RAMPA-A', entrada_manual: '05:00', saida_manual: '11:00' },
      { matricula: 1002, nome: 'BRUNO LIMA COSTA', turno: 'RAMPA-A', entrada_manual: '05:00', saida_manual: '11:00' },
      { matricula: 1003, nome: 'CARLA MENDES FARIA', turno: 'LIMPEZA-B', entrada_manual: '14:00', saida_manual: '20:00' },
    ],
    escala_dia: [{ matricula: 1001, dia: 3, status: 'K' }],
    escala_dia_ant: [{ matricula: 1001, dia: 30, status: 'F' }],
    escala_dimensionamento: [],
    colaboradores_ferias: [],
  };
  fs.writeFileSync(telaHtml, `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"></head><body>
<div id="page-content"></div>
<script src="file://${SHEETJS}"><\/script>
<script>
window.DADOS = ${JSON.stringify(DADOS)};
window.currentUserProfile = { role: 'admin', bases: ['*'] };
/* De propósito sem window.eoColabs: é o estado de quem abre o
   Gerenciador de Folgas sem passar por Aderência ou Headcount. */
window.gravou = null;
window.dbFetchAll = async (t) => window.DADOS[t] || [];
window.db = { from(t) {
  const q = { t, mes: null };
  const api = { select: () => api, order: () => api,
    eq(col, v) { if (col === 'mes') q.mes = v; return api; },
    range() { let data = window.DADOS[q.t] || [];
      if (q.t === 'escala_dia') data = q.mes === '2026-11' ? window.DADOS.escala_dia_ant : window.DADOS.escala_dia;
      return Promise.resolve({ data, error: null }); },
    upsert(linhas) { window.gravou = (window.gravou || []).concat(linhas); return Promise.resolve({ error: null }); },
    then(f) { return Promise.resolve({ data: window.DADOS[q.t] || [], error: null }).then(f); } };
  return api;
} };
<\/script>
<script src="file://${path.join(BASE, 'js', 'folgas-engine.js')}"><\/script>
<script src="file://${path.join(BASE, 'js', 'planejador.js')}"><\/script>
<script src="file://${path.join(BASE, 'js', 'folgas.js')}"><\/script>
<script src="file://${path.join(BASE, 'js', 'folgas-modelos.js')}"><\/script>
<script src="file://${path.join(BASE, 'js', 'folgas-montar.js')}"><\/script>
</body></html>`);

  const tela = await browser.newPage();
  const errosTela = [];
  tela.on('pageerror', (e) => errosTela.push(e.message));
  await tela.goto('file://' + telaHtml, { waitUntil: 'load' });
  await tela.evaluate(() => pageFolgas(document.getElementById('page-content')));

  ok(await tela.$('#fmo-montar') !== null, 'o cartão de montar aparece na página do Gerenciador');

  sec('13a. A lista de bases se enche sozinha');
  /* O defeito que isto tranca: `window.eoColabs` é carregado pelas telas
     de Aderência e Headcount. Quem entra direto no Gerenciador de Folgas
     não passa por nenhuma das duas, e o seletor de base ficava preso em
     "cadastro ainda carregando" — para sempre, porque não havia ninguém
     para carregá-lo. O admin, que pode ver todas as bases, não via
     nenhuma, e o botão de montar só sabia dizer "escolha a base".

     Por isso a página aqui começa SEM o roster em memória: é o estado em
     que o usuário encontrou o defeito. */
  let encheu = true;
  try {
    await tela.waitForFunction(() => {
      const sel = document.getElementById('fgm-base');
      return sel && [...sel.options].some((o) => o.value);
    }, null, { timeout: 15000 });
  } catch (_) { encheu = false; }
  ok(encheu, 'abrir a página basta: o seletor de base se enche sem ninguém mandar');

  const bases = await tela.evaluate(() => ({
    semRoster: !window.eoColabs,
    opcoes: [...document.getElementById('fgm-base').options].map((o) => o.value).filter(Boolean),
    doBanco: window._fgmBasesBanco,
  }));
  ok(bases.semRoster, 'e isso sem o roster em memória, que é o estado do defeito');
  ok(bases.opcoes.includes('GRU'), 'a base do cadastro chega ao seletor');
  ok((bases.doBanco || []).includes('GRU'), 'vinda do banco, que é quem a tinha');

  /* Escolhida a base, a linha do efetivo dizia "o cadastro ainda está
     carregando" — e não estava. O usuário ficava sem saber quantas
     pessoas o arquivo traria, esperando algo que não ia acontecer. */
  let contou = true;
  try {
    await tela.waitForFunction(() => /pessoa\(s\) em/.test(document.getElementById('fgm-efetivo')?.textContent || ''),
      null, { timeout: 15000 });
  } catch (_) { contou = false; }
  ok(contou, 'e a tela diz quantas pessoas a base tem, em vez de prometer um carregamento');
  const chips = await tela.textContent('#fgm-efetivo');
  ok(/3\s*pessoa/.test(chips || ''), 'com o número que o cadastro realmente tem');

  sec('13a2. Uma resposta vazia não põe a tela para girar');
  /* A função redesenha a si mesma quando a consulta volta, e o que a faz
     parar é achar o resultado guardado. Uma resposta vazia que não fosse
     guardada cairia no mesmo ramo, pediria de novo, e giraria sem fim
     martelando o banco — sem nada na tela denunciando. */
  const vazia = await tela.evaluate(async () => {
    const antes = window.DADOS.colaboradores;
    window.DADOS.colaboradores = [];
    window._fgmEfetivoCache = new Map();
    let pedidos = 0;
    const original = window.db.from;
    /* O laço, se existir, é de promessas resolvidas na hora: ele mata de
       fome o relógio da página e o teste travaria em vez de falhar. Por
       isso a stub para de responder depois de algumas consultas — o giro
       perde o combustível, o relógio volta, e o que sobra é a contagem. */
    const TETO = 5;
    window.db.from = (t) => {
      if (t !== 'colaboradores') return original(t);
      pedidos++;
      if (pedidos > TETO) {
        const nunca = { select: () => nunca, eq: () => nunca, order: () => nunca,
          range: () => new Promise(() => {}), then: () => new Promise(() => {}) };
        return nunca;
      }
      return original(t);
    };
    try {
      document.getElementById('fgm-base').value = 'GRU';
      fgmTrocarBase();
      await new Promise((r) => setTimeout(r, 900));
      return { pedidos, texto: document.getElementById('fgm-efetivo').textContent };
    } finally {
      window.db.from = original; window.DADOS.colaboradores = antes; window._fgmEfetivoCache = new Map();
    }
  });
  ok(vazia.pedidos <= 3, `a consulta não se repete sem parar (foram ${vazia.pedidos}, teto do teste 5)`);
  ok(/ningu[ée]m cadastrado|0\s*pessoa/i.test(vazia.texto || ''),
    'e a tela diz que não há ninguém, em vez de ficar carregando');

  await tela.evaluate(() => { document.getElementById('fgm-mes').value = '2026-12'; });
  await tela.click('#fmo-montar');
  await tela.waitForSelector('.fmo-conf, .fmo-erro', { timeout: 20000 });
  ok(await tela.$('.fmo-erro') === null, 'montar lê o banco sem erro');

  const conf = await tela.textContent('.fmo-conf');
  ok(/Escala online do m[êe]s/.test(conf), 'a conferência diz de onde vieram os dados');
  ok(/dezembro de 2026/.test(conf), 'e mostra o mês por extenso, não "2026-12"');

  await tela.evaluate(() => fmoSeguir(false));
  /* Espera com desfecho conhecido: se a escala não chegar ao gerador, o
     que se quer na saída é a linha dizendo isso, não um stack trace de
     timeout vinte segundos depois. */
  let chegou = true;
  try {
    await tela.waitForFunction(() => window._fgState && window._fgState.model
      && window._fgState.file && /montada pelo painel/.test(window._fgState.file), null, { timeout: 15000 });
  } catch (_) { chegou = false; }
  ok(chegou, 'o "gerar" leva a escala montada para dentro do gerador');

  const depois = await tela.evaluate(() => {
    const S = window._fgState;
    if (!S.model) return { abas: [], montado: null, gravarVisivel: false, linhas: 0 };
    return { abas: S.model.sheets.map((s) => s.name), montado: S.montado,
      gravarVisivel: !document.getElementById('fg-btn-gravar').hidden,
      linhas: window.FolgaMontagem.folgasGeradas(S.model).length };
  });
  ok(depois.abas.includes('RAMPA-A') && depois.abas.includes('LIMPEZA-B'),
    'o gerador abre com uma aba por turno');
  eq(depois.montado && depois.montado.base, 'GRU', 'e sabe de que base é a escala que está na tela');
  eq(depois.montado && depois.montado.mes, '2026-12', 'e de que mês');
  ok(depois.linhas > 0, 'as folgas foram distribuídas');
  ok(depois.gravarVisivel, 'o botão de gravar no painel aparece');

  sec('13b. Escala subida de arquivo não oferece gravar');
  /* Um arquivo não diz de que base nem de que mês é — gravar as folgas
     dele exigiria adivinhar onde. O botão não pode aparecer, porque um
     clique acertaria o mês errado sem errar nada visível. */
  const subida = await tela.evaluate(async () => {
    const S = window._fgState, E = window.FolgaEngine, FM = window.FolgaModelos;
    const wb = FM.construirLivre({ ano: 2026, mes0: 11, base: 'XXX', abas: [{ nome: 'T', grupos: [{ nome: 'G',
      pessoas: [{ mat: 9001, nome: 'TESTE', ch: 180, entrada: '06:00', dias: new Array(31).fill(''), prev: [] }] }] }] });
    const lido = await E.loadWorkbook(XLSX.write(wb, { bookType: 'xlsx', type: 'array' }));
    window._fgLoadMontado(lido, E.buildModel(lido), 'arquivo.xlsx', null);
    return { montado: S.montado, gravarVisivel: !document.getElementById('fg-btn-gravar').hidden };
  });
  eq(subida.montado, null, 'uma escala sem procedência não guarda base nem mês');
  ok(!subida.gravarVisivel, 'e o botão de gravar some');

  sec('13c. A escala online pode estar na Base, não na Capacity');
  /* São dois cenários no mesmo mês, e nada obriga uma base a montar a
     Capacity. Fixar "dimensionada" faria o painel anunciar "não há
     escala online" para quem tem a escala montada na Base, cair para o
     cadastro e perder turnos e horários que existem. Pior: as folgas
     voltariam para o cenário errado, criando uma segunda escala do mesmo
     mês com as pessoas de um lado e as folgas do outro. */
  const cenarios = await tela.evaluate(async () => {
    const original = window.db.from;
    const guarda = { pedidos: [] };
    window.db.from = (t) => {
      const q = { t, mes: null, cen: null };
      const api = { select: () => api, order: () => api,
        eq(col, v) { if (col === 'mes') q.mes = v; if (col === 'cenario') q.cen = v; return api; },
        range() {
          if (q.t === 'escala_colaborador') {
            guarda.pedidos.push(q.cen);
            // Só a Base tem escala montada neste mês.
            return Promise.resolve({ data: q.cen === 'planejada' ? window.DADOS.escala_colaborador : [], error: null });
          }
          let data = window.DADOS[q.t] || [];
          if (q.t === 'escala_dia') data = q.mes === '2026-11' ? window.DADOS.escala_dia_ant : window.DADOS.escala_dia;
          return Promise.resolve({ data, error: null });
        },
        then(f) { return Promise.resolve({ data: window.DADOS[q.t] || [], error: null }).then(f); } };
      return api;
    };
    try {
      const r = await fmoLerPainel('GRU', '2026-12');
      return { cenario: r.cenario, pessoas: r.escalaColabs.length, pedidos: guarda.pedidos };
    } finally { window.db.from = original; }
  });
  ok(cenarios.pedidos.includes('dimensionada') && cenarios.pedidos.includes('planejada'),
    'os dois cenários são consultados antes de desistir');
  eq(cenarios.cenario, 'planejada', 'e vence o que tem gente');
  eq(cenarios.pessoas, 3, 'trazendo a escala que existe, não uma lista vazia');

  if (errosTela.length) { console.log('\n\x1b[31mErros na tela:\x1b[0m'); errosTela.forEach((e) => console.log('   ' + e)); fail += errosTela.length; }
  fs.unlinkSync(telaHtml);

  // ═══════════════════════════════════════════════════════════════════
  await browser.close();
  fs.unlinkSync(tmp);

  if (erros.length) { console.log('\n\x1b[31mErros de página:\x1b[0m'); erros.forEach((e) => console.log('   ' + e)); fail += erros.length; }
  console.log('');
  if (fail) { console.log(`\x1b[31m✗ ${fail} falha(s) de ${pass + fail}\x1b[0m`); process.exit(1); }
  console.log(`\x1b[32m✓ ${pass} verificações passaram\x1b[0m`);
})();
