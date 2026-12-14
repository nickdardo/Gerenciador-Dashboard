// Carrega pages.js num sandbox com o mínimo de stub e conta, linha por
// linha, quantas colunas a tabela realmente emite (respeitando colspan).
// Se alguma linha divergir do cabeçalho, o desalinhamento voltou.
const fs = require('fs');
const vm = require('vm');

const noop = () => {};
const elFalso = {
  style: { setProperty: noop }, classList: { toggle: noop, add: noop, remove: noop, contains: () => false },
  querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ height: 36 }),
  addEventListener: noop, innerHTML: '', textContent: '', dataset: {},
};

const sandbox = {
  console,
  document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: noop, body: elFalso },
  window: {},
  setTimeout, clearTimeout, Date, Math, JSON, Intl, Map, Set, Array, String, Number, Object,
  addEventListener: noop, removeEventListener: noop,
  localStorage: { getItem: () => null, setItem: noop },
  db: { from: () => ({ select: () => ({ eq: () => ({}) }) }) },
  XLSX: undefined,
  navigator: { language: 'pt-BR' },
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

// pages.js referencia funções de outros módulos — stub do que é chamado
// durante a montagem da tabela.
vm.runInContext(`
  var currentUserProfile = { role: 'admin', id: 'u1' };
  var currentUser = { id: 'u1' };
  var pontoHorarios = new Map();
  function adhMonthLabel(m) { return m; }
  function hcAllBases() { return ['BEL']; }
  function navigateTo() {}
`, sandbox);

vm.runInContext(fs.readFileSync(__dirname + '/../js/escala.js', 'utf8'), sandbox);

// ── Cenário de teste ────────────────────────────────────
const ANO = 2026, MES = 9, DIAS = new Date(ANO, MES, 0).getDate();
const FUNCOES = ['Supervisor de Operações', 'Auxiliar de Rampa', 'Agente de Aeroporto', 'Auxiliar de Limpeza'];

const colabs = Array.from({ length: 12 }, (_, i) => ({
  matricula: String(30100 + i), nome: `Colaborador de Teste ${i + 1}`,
  turno: i % 3 === 0 ? 'Setor Manhã' : null,
  bloco_horario: i % 4 === 0 ? 'Virada 22h' : null,
  // Espelha o caso real de BEL: cada grupo tem 2 pessoas na virada da
  // noite (22:00 e 23:00 = Turno Delta) e 1 de manha (11:00 = Bravo).
  // Assim o teste exercita sub-bloco com mais de um turno E com par
  // dentro do mesmo turno (necessario pra validar o arrastar).
  entrada_manual: ['22:00', '23:00', '11:00'][i % 3],
  saida_manual: ['02:00', '03:00', '14:00'][i % 3],
  ordem_manual: null,
}));

const eoColabs = new Map(colabs.map((c, i) => [c.matricula,
  { nome: c.nome, funcao: FUNCOES[Math.floor(i / 3)], ch: i % 3 === 0 ? '180' : '210', station: 'BEL' }]));

const dias = new Map();
colabs.forEach((c, i) => { for (let d = 1 + (i % 6); d <= DIAS; d += 7) dias.set(`${c.matricula}|${d}`, { status: 'F' }); });

Object.assign(sandbox.window, {
  _escalaBase: 'BEL', _escalaMes: `${ANO}-0${MES}`, _escalaColabs: colabs,
  _escalaDias: dias, _escalaFeriados: new Map([[`${ANO}-09-07`, { nome: 'Independência', tipo: 'nacional' }]]),
  _escalaTravada: false, _escalaSelecionados: new Set(),
  _escalaOrdemColuna: null, _escalaOrdemDirecao: 'asc',
  _escalaGruposVisiveis: null, _escalaBlocosRecolhidos: false,
  eoColabs, eoFerias: new Map(),
});

// ── Contador de colunas por linha, respeitando colspan ──
function analisar(html) {
  const linhas = html.split(/<tr[^>]*>/i).slice(1);
  return linhas.map(bloco => {
    const corpo = bloco.split('</tr>')[0];
    let total = 0;
    const re = /<(td|th)\b([^>]*)>/gi;
    let m;
    while ((m = re.exec(corpo)) !== null) {
      const cs = /colspan\s*=\s*["']?(\d+)/i.exec(m[2]);
      total += cs ? parseInt(cs[1], 10) : 1;
    }
    return total;
  });
}

function rodar(nome, opcoes) {
  Object.assign(sandbox.window, opcoes);
  const html = sandbox.escalaGradeTabelaHTML(ANO, MES, DIAS);
  const contagens = analisar(html);
  const cabecalho = contagens[0];
  const cols = (html.match(/<col\b/gi) || []).length;
  const divergentes = contagens.filter(n => n !== cabecalho).length;

  const ok = divergentes === 0 && cols === cabecalho;
  console.log(`${ok ? 'PASSOU' : 'FALHOU'}  ${nome}`);
  console.log(`   cabeçalho: ${cabecalho} colunas · <col> declarados: ${cols} · linhas: ${contagens.length} · fora do padrão: ${divergentes}`);
  if (!ok) {
    const errados = contagens.map((n, i) => [i, n]).filter(([, n]) => n !== cabecalho).slice(0, 6);
    errados.forEach(([i, n]) => console.log(`   linha ${i}: ${n} colunas (esperado ${cabecalho})`));
  }
  return ok;
}

let tudoOk = true;
tudoOk &= rodar('lista simples, colunas extras ligadas', { _escalaModoColunas: 'completo', _escalaColunasSecundarias: true, _escalaAgruparPorTurno: false });
tudoOk &= rodar('lista simples, colunas essenciais', { _escalaModoColunas: 'essencial', _escalaColunasSecundarias: false, _escalaAgruparPorTurno: false });
tudoOk &= rodar('agrupado, colunas extras ligadas', { _escalaModoColunas: 'completo', _escalaColunasSecundarias: true, _escalaAgruparPorTurno: true });
tudoOk &= rodar('agrupado, colunas essenciais', { _escalaModoColunas: 'essencial', _escalaColunasSecundarias: false, _escalaAgruparPorTurno: true });

// O colspan tem que continuar batendo em TODOS os critérios de sub-bloco —
// é onde nascem as linhas novas de cabeçalho e de contagem.
['turno', 'horario', 'setor', 'bloco', 'nenhum'].forEach(crit => {
  tudoOk &= rodar(`agrupado, sub-bloco por "${crit}"`, {
    _escalaModoColunas: 'completo', _escalaColunasSecundarias: true, _escalaAgruparPorTurno: true, _escalaCriterioSubBloco: crit,
  });
});

// ── Sub-blocos separam por horário e cada um traz sua contagem ──────────
(function () {
  Object.assign(sandbox.window, {
    _escalaModoColunas: 'completo', _escalaColunasSecundarias: true, _escalaAgruparPorTurno: true, _escalaCriterioSubBloco: 'turno',
  });
  const html = sandbox.escalaGradeTabelaHTML(ANO, MES, DIAS);

  // Cabecalho de sub-bloco = o que traz "subBloco" no filtro dos botoes.
  // Contar /Turno (Alpha|Bravo)/ pegaria tambem o valor da coluna Turno de
  // cada linha de pessoa, inflando o numero.
  const cabecalhosSub = (html.match(/&quot;subBloco&quot;|"subBloco":/g) || []).length / 2;
  const linhasContagem = (html.match(/trabalhando no dia/g) || []).length;
  const botoesGerar = (html.match(/escalaGerarFolgasAuto\(/g) || []).length;
  const botoesRemover = (html.match(/escalaRemoverFolgas\(/g) || []).length;
  const totaisGrupo = (html.match(/Total [^<]*trabalhando no dia/g) || []).length;

  // Cada sub-bloco tem cabecalho + contagem propria; grupo com mais de um
  // sub-bloco ganha ainda a linha "Total <grupo>".
  const okSub = cabecalhosSub >= 4;
  const okContagem = linhasContagem === cabecalhosSub + totaisGrupo;
  const okPar = botoesGerar === botoesRemover && botoesGerar > 0;

  console.log(`${okSub ? 'PASSOU' : 'FALHOU'}  sub-blocos por turno: ${cabecalhosSub} cabeçalhos de turno gerados`);
  console.log(`${okContagem ? 'PASSOU' : 'FALHOU'}  contagem por dia: ${linhasContagem} linhas = ${cabecalhosSub} sub-blocos + ${totaisGrupo} totais de grupo`);
  console.log(`${okPar ? 'PASSOU' : 'FALHOU'}  gerar/remover folgas em par: ${botoesGerar} gerar, ${botoesRemover} remover`);
  tudoOk &= okSub && okContagem && okPar;
})();

// ── Ordem manual (arrastar) vence no modo agrupado ─────────────────────
(function () {
  const alvo = colabs[3], vizinho = colabs.find(c => c !== alvo
    && sandbox.escalaSetorDoTurno(c.entrada_manual) === sandbox.escalaSetorDoTurno(alvo.entrada_manual)
    && sandbox.escalaFuncaoGrupoDoColab(c).label === sandbox.escalaFuncaoGrupoDoColab(alvo).label);
  if (!vizinho) { console.log('PULADO  ordem manual: sem par no mesmo sub-bloco'); return; }

  const posicoes = (html) => [...html.matchAll(/data-escala-linha="(\d+)"/g)].map(m => m[1]);
  Object.assign(sandbox.window, { _escalaAgruparPorTurno: true, _escalaCriterioSubBloco: 'turno', _escalaOrdemColuna: null });

  colabs.forEach(c => { c.ordem_manual = null; });
  const antes = posicoes(sandbox.escalaGradeTabelaHTML(ANO, MES, DIAS));

  // Inverte os dois na ordem manual e confere se a tela obedece.
  alvo.ordem_manual = 0; vizinho.ordem_manual = 1;
  const depois = posicoes(sandbox.escalaGradeTabelaHTML(ANO, MES, DIAS));
  const iAlvo = depois.indexOf(alvo.matricula), iViz = depois.indexOf(vizinho.matricula);
  const ok = iAlvo !== -1 && iViz !== -1 && iAlvo < iViz;

  console.log(`${ok ? 'PASSOU' : 'FALHOU'}  ordem manual respeitada no modo agrupado (${alvo.matricula} antes de ${vizinho.matricula})`);
  if (!ok) console.log(`   antes: ${antes.slice(0,4).join(', ')} · depois: ${depois.slice(0,4).join(', ')}`);
  tudoOk &= ok;
  colabs.forEach(c => { c.ordem_manual = null; });
})();

// ── Largura mínima nos dois modos ───────────────────────
[true, false].forEach(sec => {
  sandbox.window._escalaModoColunas = sec ? 'completo' : 'essencial';
  sandbox.window._escalaColunasSecundarias = sec;
  sandbox.window._escalaAgruparPorTurno = false;
  const html = sandbox.escalaGradeTabelaHTML(ANO, 1, 31); // janeiro: pior caso, 31 dias
  const min = parseInt(/min-width:(\d+)px/.exec(html)[1], 10);
  const uteis = 1920 - 220 - 40 - 15;
  const larguraDia = Math.floor((uteis - (min - 24 * 31)) / 31);
  console.log(`${min <= uteis ? 'PASSOU' : 'FALHOU'}  largura mínima em mês de 31 dias ${sec ? 'com extras' : 'essenciais'}: ${min}px (útil em Full HD: ${uteis}px) · dia fica com ~${larguraDia}px`);
  tudoOk &= (min <= uteis);
});

// ══════════════════════════════════════════════════════
// REGRESSÃO — trava o comportamento acordado com o cliente.
// Se algum destes quebrar, algo saiu do combinado.
// ══════════════════════════════════════════════════════
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };

  // ── Meta de folgas ──────────────────────────────────
  // CH 120 segue a regra da 100 (decisão do cliente) e ninguém fica abaixo
  // de um descanso semanal, seja qual for a CH.
  const meta = (ch, dias) => sandbox.escalaMetaFolgasDoColab(ch, dias);
  ok('CH 120 usa a regra da CH 100', meta(120, 31) === meta(100, 31), `120→${meta(120,31)}, 100→${meta(100,31)}`);
  ok('CH 120 não devolve mais 1 folga no mês', meta(120, 31) >= 5, `meta = ${meta(120,31)}`);
  const piso31 = Math.ceil(31 / 7);
  ok('piso de descanso semanal em toda CH',
    [60, 90, 100, 120, 180, 210, 999].every(ch => meta(ch, 31) >= piso31),
    `piso = ${piso31}`);

  // ── Saída calculada = entrada + jornada + intervalo ──
  const saida = (e, ch) => sandbox.escalaSaidaCalculada(e, ch);
  ok('CH 210 (7h + 1h intervalo) soma 8h', saida('22:00', 210) === '06:00', `22:00 → ${saida('22:00', 210)}`);
  // Regra revista com o cliente: o intervalo de 15 min corre DENTRO da
  // jornada, então não empurra a saída (só o de 1h do CH 210 empurra).
  ok('CH 180 (6h, intervalo dentro da jornada) soma 6h', saida('00:00', 180) === '06:00', `00:00 → ${saida('00:00', 180)}`);
  ok('CH 100 (4h, sem intervalo) soma 4h', saida('08:00', 100) === '12:00', `08:00 → ${saida('08:00', 100)}`);
  ok('vira o dia sem estourar 24h', saida('20:00', 210) === '04:00', `20:00 → ${saida('20:00', 210)}`);
  ok('sem CH conhecida não inventa saída', saida('08:00', 999) === null);

  // ── Férias: todos os períodos, não só o último ───────
  sandbox.window.eoFeriasAll = [
    { matricula: '30100', data_inicio: '2026-09-05', data_fim: '2026-09-20' },
    { matricula: '30100', data_inicio: '2026-12-01', data_fim: '2026-12-20' },
  ];
  sandbox.window.eoFerias = new Map([['30100', { matricula: '30100', data_inicio: '2026-12-01', data_fim: '2026-12-20' }]]);
  ok('férias de setembro aparecem mesmo havendo período posterior',
    sandbox.escalaEstaDeFerias('30100', 2026, 9, 10) === true);
  ok('dia fora de qualquer período não vira férias',
    sandbox.escalaEstaDeFerias('30100', 2026, 9, 25) === false);

  // Exceção lançada na escala anula o L daquele dia, sem tocar no RH.
  sandbox.window._escalaDias.set('30100|10', { status: 'T' });
  ok('exceção "T" anula as férias só naquele dia',
    sandbox.escalaEstaDeFerias('30100', 2026, 9, 10) === false);
  sandbox.window._escalaDias.delete('30100|10');
  sandbox.window.eoFeriasAll = [];

  // ── Colunas: Setor e Bloco saíram da grade ──────────
  Object.assign(sandbox.window, { _escalaModoColunas: 'completo', _escalaColunasSecundarias: true, _escalaAgruparPorTurno: false });
  const html = sandbox.escalaGradeTabelaHTML(ANO, MES, DIAS);
  ok('coluna Setor removida do cabeçalho', !/>Setor</.test(html));
  ok('coluna Bloco removida do cabeçalho', !/>Bloco</.test(html));
  ok('Turno auto continua na grade', html.includes('Turno auto'));
  ok('Saída não é mais campo editável',
    !/escalaEditarHorario\('[^']+','saida'/.test(html));
  ok('Saída aparece como valor calculado', html.includes('escala-calculado'));

  // ── Bloco fixo do topo ──────────────────────────────
  ok('linha de contagem marcada pra medição', html.includes('escala-linha-trabalhando'));
  ok('linha de cadastro presa no topo', html.includes('escala-linha-add'));
  ok('cadastro manual disponível na linha de adicionar', html.includes('escala-form-manual'));
  ok('CH é campo obrigatório do cadastro manual', html.includes('escala-man-ch'));

  // ── Critérios de sub-bloco somem quando não há dado ──
  // O fixture traz Setor/Bloco preenchidos de propósito (pra exercitar esses
  // critérios acima). Aqui simula uma base como BEL, onde os dois estão
  // vazios — é nela que as opções devem sumir do seletor.
  const guardado = sandbox.window._escalaColabs.map(c => [c.turno, c.bloco_horario]);
  sandbox.window._escalaColabs.forEach(c => { c.turno = null; c.bloco_horario = null; });
  const disp = sandbox.escalaCriteriosSubBlocoDisponiveis().map(c => c.valor);
  ok('sem Setor/Bloco preenchido, os critérios somem do seletor',
    !disp.includes('setor') && !disp.includes('bloco'), `disponíveis: ${disp.join(', ')}`);
  ok('critério salvo inválido cai pro padrão Turno', (() => {
    sandbox.window._escalaCriterioSubBloco = 'setor';
    const efetivo = sandbox.escalaCriterioSubBloco();
    sandbox.window._escalaCriterioSubBloco = 'turno';
    return efetivo === 'turno';
  })());
  sandbox.window._escalaColabs.forEach((c, i) => { [c.turno, c.bloco_horario] = guardado[i]; });
  sandbox.window._escalaColabs[0].turno = 'Setor Manhã';
  ok('com Setor preenchido, o critério volta',
    sandbox.escalaCriteriosSubBlocoDisponiveis().map(c => c.valor).includes('setor'));
  sandbox.window._escalaColabs[0].turno = guardado[0][0];

  // ── Pilha de camadas: nenhum z-index inline na grade ─────────────
  // A ordem de empilhamento vive só no CSS. Se voltar a aparecer z-index
  // inline aqui, o cabeçalho volta a colidir com as linhas do corpo.
  ok('sem z-index inline na tabela da grade', !/z-index:\s*\d/.test(html));
  // Precisa ser render AGRUPADO — sem agrupamento não existe cabeçalho de
  // bloco nenhum, e a asserção passaria/falharia por motivo errado.
  ok('cabeçalhos de bloco marcados pra camada própria', (() => {
    sandbox.window._escalaAgruparPorTurno = true;
    const h = sandbox.escalaGradeTabelaHTML(ANO, MES, DIAS);
    sandbox.window._escalaAgruparPorTurno = false;
    return h.includes('escala-bloco-header');
  })());

  // ── Filtro por situação ─────────────────────────────────────────
  const totalColabs = sandbox.window._escalaColabs.length;
  const filtrar = (v) => {
    sandbox.window._escalaFiltroSituacao = v;
    const h = sandbox.escalaGradeTabelaHTML(ANO, MES, DIAS);
    sandbox.window._escalaFiltroSituacao = 'todos';
    return (h.match(/<tr[^>]*data-mat=/g) || []).length;
  };
  ok('filtro "todos" mostra todo mundo', filtrar('todos') === totalColabs, `${totalColabs} pessoas`);
  ok('filtro "fora do cadastro" fica vazio sem ninguém marcado', filtrar('fora_cadastro') === 0);

  sandbox.window.eoFeriasAll = [{ matricula: '30100', data_inicio: '2026-09-01', data_fim: '2026-09-15' }];
  ok('filtro "só de férias" isola quem tem período no mês', filtrar('ferias') === 1);
  ok('filtro "só quem NÃO está de férias" é o complemento', filtrar('sem_ferias') === totalColabs - 1);
  sandbox.window.eoFeriasAll = [];
})();

// ── Robustez do casamento de férias (formatos de data e matrícula) ──
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const guardado = sandbox.window.eoFeriasAll;

  // Mesmo período, escrito dos quatro jeitos que o import pode gerar.
  const casos = [
    ['date puro',            '2026-09-01', '2026-09-30'],
    ['timestamp com fuso',   '2026-09-01T00:00:00+00:00', '2026-09-30T00:00:00+00:00'],
    ['dd/mm/aaaa do Excel',  '01/09/2026', '30/09/2026'],
    ['objeto Date',          new Date('2026-09-01T00:00:00Z'), new Date('2026-09-30T00:00:00Z')],
  ];
  casos.forEach(([nome, ini, fim]) => {
    sandbox.window.eoFeriasAll = [{ matricula: '30100', data_inicio: ini, data_fim: fim }];
    const meio = sandbox.escalaEstaDeFerias('30100', 2026, 9, 15);
    const primeiro = sandbox.escalaEstaDeFerias('30100', 2026, 9, 1);
    const ultimo = sandbox.escalaEstaDeFerias('30100', 2026, 9, 30);
    ok(`férias reconhecidas com data em ${nome}`, meio && primeiro && ultimo);
  });

  // Zero à esquerda: o cadastro de férias costuma vir com a matrícula como
  // número, e a escala guarda texto.
  sandbox.window.eoFeriasAll = [{ matricula: 160590, data_inicio: '2026-09-01', data_fim: '2026-09-30' }];
  ok('matrícula numérica casa com a de texto', sandbox.escalaEstaDeFerias('160590', 2026, 9, 10));
  sandbox.window.eoFeriasAll = [{ matricula: '0160590', data_inicio: '2026-09-01', data_fim: '2026-09-30' }];
  ok('zero à esquerda não impede o casamento', sandbox.escalaEstaDeFerias('160590', 2026, 9, 10));

  // Período que atravessa a virada do mês conta nos dois meses.
  sandbox.window.eoFeriasAll = [{ matricula: '30100', data_inicio: '2026-08-20', data_fim: '2026-09-03' }];
  ok('período de agosto que vaza pra setembro aparece nos 2 meses',
    sandbox.escalaEstaDeFerias('30100', 2026, 8, 25) && sandbox.escalaEstaDeFerias('30100', 2026, 9, 3));
  ok('e não vaza pra depois do fim', !sandbox.escalaEstaDeFerias('30100', 2026, 9, 4));

  // Vários períodos do mesmo colaborador: todos valem, não só o último.
  sandbox.window.eoFeriasAll = [
    { matricula: '30100', data_inicio: '2026-09-01', data_fim: '2026-09-30' },
    { matricula: '30100', data_inicio: '2026-12-01', data_fim: '2026-12-20' },
  ];
  ok('dois períodos: setembro continua valendo', sandbox.escalaEstaDeFerias('30100', 2026, 9, 15));
  ok('dois períodos: dezembro também', sandbox.escalaEstaDeFerias('30100', 2026, 12, 5));

  // Data ilegível não pode virar "está de férias sempre".
  sandbox.window.eoFeriasAll = [{ matricula: '30100', data_inicio: 'setembro', data_fim: '' }];
  ok('data ilegível é descartada em vez de casar com tudo',
    !sandbox.escalaEstaDeFerias('30100', 2026, 9, 15));

  sandbox.window.eoFeriasAll = guardado;
})();

// ── Saída exibida é a calculada, não a gravada errada ──────────────
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };

  // Caso exato do print: entra 11:00, CH 210, e no banco está 14:00.
  const alvo = sandbox.window._escalaColabs[0];
  const guardado = [alvo.entrada_manual, alvo.saida_manual];
  alvo.entrada_manual = '11:00';
  alvo.saida_manual = '14:00';
  sandbox.window.eoColabs.set(alvo.matricula, { nome: alvo.nome, funcao: 'SUPERVISOR', ch: '210' });

  const html = sandbox.escalaGradeTabelaHTML(ANO, MES, DIAS);
  ok('grade mostra a saída calculada (19:00), não a gravada (14:00)',
    html.includes('>19:00<') && !html.includes('>14:00<'));
  ok('divergência com o banco é contabilizada',
    (sandbox.window._escalaSaidasDivergentes || []).some(d => d.salvo === '14:00' && d.calculado === '19:00'));

  // Escopo na própria matrícula: os outros do fixture têm saídas de
  // importação que divergem de propósito, e contar o total daria falso
  // negativo aqui.
  alvo.saida_manual = '19:00';
  sandbox.escalaGradeTabelaHTML(ANO, MES, DIAS);
  ok('sem divergência quando o banco já bate',
    !(sandbox.window._escalaSaidasDivergentes || []).some(d => d.matricula === alvo.matricula));

  [alvo.entrada_manual, alvo.saida_manual] = guardado;
})();

// ── Independência do cache: a Escala não pode depender de quem carregou
//    primeiro (autoload do Admin x hcEnsureData da própria tela) ────────
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const guardado = sandbox.window.eoFeriasAll;

  // Cenário exato do bug: o autoload do Admin deixou só o mapa resumido,
  // com UM período por matrícula (o de data_fim mais tarde). Setembro
  // sumia porque a pessoa tinha outro período depois no ano.
  sandbox.window.eoFeriasAll = undefined;
  sandbox.window.eoFerias = new Map([
    ['30100', { matricula: '30100', data_inicio: '2026-12-01', data_fim: '2026-12-20' }],
  ]);
  ok('sem o histórico completo, setembro realmente some (bug reproduzido)',
    sandbox.escalaEstaDeFerias('30100', 2026, 9, 15) === false);

  // Com o histórico completo, os dois períodos valem.
  sandbox.window.eoFeriasAll = [
    { matricula: '30100', data_inicio: '2026-09-01', data_fim: '2026-09-30' },
    { matricula: '30100', data_inicio: '2026-12-01', data_fim: '2026-12-20' },
  ];
  ok('com o histórico completo, setembro volta a aparecer',
    sandbox.escalaEstaDeFerias('30100', 2026, 9, 15) === true);
  ok('e dezembro continua valendo',
    sandbox.escalaEstaDeFerias('30100', 2026, 12, 5) === true);

  // O log de diagnóstico precisa contar certo — é o que responde
  // "as férias estão no banco ou não?" sem abrir menu nenhum.
  sandbox.window._escalaColabs.push({ matricula: '30100', nome: 'Teste Férias' });
  const r = sandbox.escalaLogFerias(2026, 9, 30);
  ok('diagnóstico conta os períodos que cruzam o mês', r.cruzam === 1, `cruzam=${r.cruzam}`);
  ok('diagnóstico separa quem está na escala', r.cruzamNaEscala === 1);
  sandbox.window._escalaColabs.pop();

  sandbox.window.eoFeriasAll = [{ matricula: '30100', data_inicio: 'xx', data_fim: '' }];
  ok('diagnóstico sinaliza data ilegível', sandbox.escalaLogFerias(2026, 9, 30).ilegiveis === 1);

  sandbox.window.eoFeriasAll = guardado;
})();

// ── Registro vazio em escala_dia não pode apagar as férias ──────────
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const guardadoFer = sandbox.window.eoFeriasAll;
  const guardadoDias = sandbox.window._escalaDias;
  const c = sandbox.window._escalaColabs[0];

  sandbox.window.eoFeriasAll = [{ matricula: c.matricula, data_inicio: '2026-09-01', data_fim: '2026-09-30' }];
  sandbox.window._escalaDias = new Map();
  sandbox.window._escalaDiasIgnorados = [];

  const conteudo = () => sandbox.escalaConteudoDoMes(c, 2026, 9, 30);
  ok('férias do mês inteiro viram L', conteudo().filter(i => i.status === 'L').length === 30);

  // O caso do bug: linha existe em escala_dia, mas sem status válido.
  [null, '', undefined, 'X'].forEach(valor => {
    sandbox.window._escalaDias = new Map([[`${c.matricula}|10`, { status: valor }]]);
    sandbox.window._escalaDiasIgnorados = [];
    const item = conteudo()[9];
    ok(`status ${JSON.stringify(valor)} em escala_dia não apaga o L`, item.status === 'L');
  });

  // Marcação de verdade continua tendo prioridade sobre as férias.
  [['F','F'], ['J','J'], ['K','K'], ['CH','CH']].forEach(([gravado, esperado]) => {
    sandbox.window._escalaDias = new Map([[`${c.matricula}|10`, { status: gravado }]]);
    ok(`marcação ${gravado} continua vencendo as férias`, conteudo()[9].status === esperado);
  });

  // E a exceção 'T' segue anulando o L só naquele dia.
  sandbox.window._escalaDias = new Map([[`${c.matricula}|10`, { status: 'T' }]]);
  const r = conteudo();
  ok('exceção T anula o L do dia 10 e mantém os demais',
    r[9].status === null && r[8].status === 'L' && r[10].status === 'L');

  sandbox.window.eoFeriasAll = guardadoFer;
  sandbox.window._escalaDias = guardadoDias;
})();

// ── Staff: cruzamento de férias por matrícula ──────────────────────
// Carrega só as funções de férias do headcount.js no mesmo sandbox (ele
// depende dos normalizadores definidos em escala.js).
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  // Carrega só os blocos de férias do headcount.js: o arquivo inteiro puxa
  // DOM e Supabase, que não existem aqui. São dois trechos — o índice de
  // férias e os helpers de mês, que ficam em partes diferentes do arquivo.
  const fonte = fs.readFileSync(__dirname + '/../js/headcount.js', 'utf8');
  const recorte = (de, ate) => fonte.slice(fonte.indexOf(de), fonte.indexOf(ate));
  vm.runInContext(recorte('let _hcFeriasIndice', 'function hcIsAtestado'), sandbox);
  vm.runInContext(recorte('function hcMesFerias', 'function hcFilterSitu'), sandbox);

  const guardado = sandbox.window.eoFeriasAll;

  // O caso do painel: matrícula numérica no cadastro de férias, texto no
  // cadastro de colaboradores. O lookup cru falhava e tudo dava zero.
  sandbox.window.eoFeriasAll = [
    { matricula: 160590, data_inicio: '2026-09-01', data_fim: '2026-09-30', filial: 'BEL' },
    { matricula: '0160580', data_inicio: '2026-09-10', data_fim: '2026-09-20', filial: 'BEL' },
    { matricula: '160980', data_inicio: '2026-12-01', data_fim: '2026-12-15', filial: 'BEL' },
  ];

  ok('matrícula numérica cruza com a de texto',
    sandbox.hcTemFeriasNoMes('160590', '2026-09') === true);
  ok('zero à esquerda cruza',
    sandbox.hcTemFeriasNoMes('160580', '2026-09') === true);
  ok('quem só tem férias em dezembro não entra em setembro',
    sandbox.hcTemFeriasNoMes('160980', '2026-09') === false);
  ok('e aparece em dezembro',
    sandbox.hcTemFeriasNoMes('160980', '2026-12') === true);

  // "De férias hoje" x "tem férias no mês" são perguntas diferentes: era
  // por isso que o filtro vinha vazio com 52 períodos programados.
  ok('férias no mês não exige estar de férias na data de hoje',
    sandbox.hcTemFeriasNoMes('160580', '2026-09') === true &&
    sandbox.hcIsFeriasAtiva('160580', '2026-09-05') === false);
  ok('e a checagem por data continua exata',
    sandbox.hcIsFeriasAtiva('160580', '2026-09-15') === true);

  ok('período sem data_fim não vira férias eterna sem início',
    sandbox.hcPeriodosFerias('999999').length === 0);

  sandbox.window.eoFeriasAll = guardado;
})();

// ── Staff: mês de referência do filtro de férias ───────────────────
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const guardado = sandbox.window.eoFeriasAll;
  sandbox.window.eoFeriasAll = [
    { matricula: '160590', data_inicio: '2026-09-01', data_fim: '2026-09-30', filial: 'BEL' },
    { matricula: '160580', data_inicio: '2026-08-20', data_fim: '2026-09-05', filial: 'BEL' },
    { matricula: '160980', data_inicio: '2026-10-01', data_fim: '2026-10-15', filial: 'BEL' },
  ];

  const p = sandbox.hcPeriodoNoMes('160580', '2026-09');
  ok('período que atravessa a virada é devolvido inteiro',
    p && p.ini === '2026-08-20' && p.fim === '2026-09-05',
    p ? `${p.ini} a ${p.fim}` : 'nulo');
  ok('e o mesmo período aparece em agosto', !!sandbox.hcPeriodoNoMes('160580', '2026-08'));
  ok('outubro traz só quem tem férias em outubro',
    sandbox.hcTemFeriasNoMes('160980', '2026-10') && !sandbox.hcTemFeriasNoMes('160590', '2026-10'));
  ok('mês sem férias devolve período nulo', sandbox.hcPeriodoNoMes('160590', '2026-11') === null);

  // O seletor precisa oferecer o mês corrente e marcá-lo como padrão.
  const meses = sandbox.hcMesesFeriasDisponiveis();
  const atual = new Date().toISOString().slice(0, 7);
  ok('seletor inclui o mês corrente', meses.includes(atual));
  ok('padrão do filtro é o mês corrente', sandbox.hcMesFerias() === atual, sandbox.hcMesFerias());
  ok('seletor cobre 12 meses', meses.length === 12);
  ok('rótulo do mês é legível', sandbox.hcMesLabel('2026-09') === 'set/2026', sandbox.hcMesLabel('2026-09'));

  sandbox.window.eoFeriasAll = guardado;
})();

// ── O filtro precisa achar quem COMEÇA férias no mês, não só quem
//    termina dentro dele ────────────────────────────────────────────
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const guardado = sandbox.window.eoFeriasAll;

  // Reproduz o que o painel mostrou: uma leva inteira de 05/08 a 03/09
  // (sobra de agosto) e, junto, períodos que começam em setembro.
  sandbox.window.eoFeriasAll = [
    { matricula: '160819', data_inicio: '2026-08-05', data_fim: '2026-09-03' },
    { matricula: '160590', data_inicio: '2026-08-05', data_fim: '2026-09-03' },
    { matricula: '170001', data_inicio: '2026-09-01', data_fim: '2026-09-30' },
    { matricula: '170002', data_inicio: '2026-09-15', data_fim: '2026-10-14' },
    { matricula: '170003', data_inicio: '2026-09-28', data_fim: '2026-10-27' },
  ];

  const naLista = (mes) => ['160819','160590','170001','170002','170003']
    .filter(m => sandbox.hcTemFeriasNoMes(m, mes));

  ok('setembro traz tanto a sobra de agosto quanto quem começa no mês',
    naLista('2026-09').length === 5, naLista('2026-09').join(', '));
  ok('quem começa 01/09 entra', sandbox.hcTemFeriasNoMes('170001', '2026-09'));
  ok('quem começa 28/09 e termina em outubro entra nos dois meses',
    sandbox.hcTemFeriasNoMes('170003', '2026-09') && sandbox.hcTemFeriasNoMes('170003', '2026-10'));
  ok('a sobra de agosto NÃO entra em outubro',
    !sandbox.hcTemFeriasNoMes('160819', '2026-10'));

  // Cada pessoa tem que exibir o SEU período, não o de outra — o painel
  // mostrou 21 linhas com o mesmo intervalo, e isso só é aceitável se o
  // dado for realmente igual.
  const p1 = sandbox.hcPeriodoNoMes('170001', '2026-09');
  const p2 = sandbox.hcPeriodoNoMes('170002', '2026-09');
  ok('cada matrícula devolve o próprio período',
    p1.ini === '2026-09-01' && p2.ini === '2026-09-15',
    `${p1.ini} / ${p2.ini}`);

  sandbox.window.eoFeriasAll = guardado;
})();

// ── HRCL107: separar o arquivo de Férias do de Absenteísmo ─────────
// Os dois saem do mesmo layout de relatório. A regra antiga olhava o
// cabeçalho e, como o de Férias TAMBÉM tem "Afastam.", "Situação" e "CID",
// mandava todo arquivo de férias pro importador errado.
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const fonte = fs.readFileSync(__dirname + '/../js/admin.js', 'utf8');
  const trecho = fonte.slice(fonte.indexOf('const ADM_HRCL107_SNIFF'), fonte.indexOf('function adminLoadEach'));
  // `const` no topo de um script do vm cria binding léxico, não vira
  // propriedade do global — por isso a exportação explícita.
  vm.runInContext(trecho + '\n;globalThis.ADM_HRCL107_SNIFF = ADM_HRCL107_SNIFF;', sandbox);
  const sniff = sandbox.ADM_HRCL107_SNIFF;

  // Cabeçalho REAL do arquivo do cliente — tem afastam, situa e cid.
  const cabecalho = ['Cadastro','Nome','Cargo','C.Horária','Filial','Admissão',
                     'Afastam.','Situação Afastamento','Dias','Término','CID','Observação'];
  const linhaFerias = (mat, ini, fim) =>
    [mat,'FULANO','AUX RAMPA','180:00','BEL','01/02/2013', ini, 2, '-', 'Férias', 30, fim];
  const linhaAusencia = (mat, motivo) =>
    [mat,'FULANO','AUX RAMPA','180:00','BEL','01/02/2013','01/09/2026', 5, '-', motivo, 3, '05/09/2026'];

  const arquivoFerias = [cabecalho,
    linhaFerias('160183','01/09/2026','30/09/2026'),
    linhaFerias('160815','01/09/2026','30/09/2026'),
    linhaFerias('160282','01/09/2026','30/09/2026')];
  const arquivoAusencia = [cabecalho,
    linhaAusencia('160183','Auxílio Doença'),
    linhaAusencia('160815','Acidente de Trabalho'),
    linhaAusencia('160282','Atestado Médico')];

  const rf = sniff.decidirPorLinhas(arquivoFerias);
  const ra = sniff.decidirPorLinhas(arquivoAusencia);
  ok('arquivo de férias vai pro importador de Férias', rf.fn === 'adminLoadFerias', rf.label);
  ok('arquivo de absenteísmo vai pro de Absenteísmo', ra.fn === 'adminLoadAbsenteismo', ra.label);
  ok('o cabeçalho sozinho não decide mais nada (os dois são idênticos)',
    rf.fn !== ra.fn);

  // Mistura com poucas linhas de férias não pode virar arquivo de férias.
  const misto = [cabecalho, linhaAusencia('1','Auxílio Doença'), linhaAusencia('2','Atestado'),
                 linhaAusencia('3','Acidente'), linhaFerias('4','01/09/2026','30/09/2026')];
  ok('minoria de linhas de férias continua sendo absenteísmo',
    sniff.decidirPorLinhas(misto).fn === 'adminLoadAbsenteismo');

  ok('arquivo sem linhas de dados devolve nulo', sniff.decidirPorLinhas([cabecalho]) === null);
  ok('nome do arquivo continua sendo reconhecido', sniff.test('hrcl107_setembro.xlsx'));
})();

// ── Regras de horário: saída e intervalo derivados da entrada ──────
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const saida = (e, ch) => sandbox.escalaSaidaCalculada(e, ch);
  const inter = (e, ch) => sandbox.escalaIntervaloPadraoPorCH(ch, e);

  // CH 180: 15 min de intervalo DENTRO da jornada — a saída não é
  // empurrada. Era daqui que vinham os 17:15 / 13:15 / 21:45 na tela.
  ok('CH 180 entrando 11:00 sai 17:00 (não 17:15)', saida('11:00', 180) === '17:00', saida('11:00',180));
  ok('CH 180 entrando 00:00 sai 06:00', saida('00:00', 180) === '06:00', saida('00:00',180));
  ok('CH 180 entrando 15:30 sai 21:30', saida('15:30', 180) === '21:30', saida('15:30',180));
  ok('nenhuma saída de CH 180 cai em minuto quebrado',
    ['01:00','07:00','11:00','15:30','23:45'].every(e => /:(00|30|45|15)$/.test(saida(e,180)) &&
      saida(e,180).slice(3) === e.slice(3)));

  // CH 210: 1h de intervalo fora da jornada — a saída anda 8h.
  ok('CH 210 entrando 22:00 sai 06:00', saida('22:00', 210) === '06:00', saida('22:00',210));
  ok('CH 210 entrando 11:00 sai 19:00', saida('11:00', 210) === '19:00', saida('11:00',210));

  // Intervalo começa sempre 2h depois da entrada.
  ok('intervalo do CH 180 começa 2h após a entrada e dura 15min',
    inter('11:00', 180) === '13:00-13:15', inter('11:00',180));
  ok('intervalo do CH 210 começa 2h após a entrada e dura 1h',
    inter('22:00', 210) === '00:00-01:00', inter('22:00',210));
  ok('intervalo vira o dia sem estourar 24h',
    inter('23:00', 180) === '01:00-01:15', inter('23:00',180));

  // O exemplo que o cliente deu: mover a entrada move tudo junto.
  ok('mudar 11:00 para 11:30 leva a saída de 17:00 pra 17:30',
    saida('11:00',180) === '17:00' && saida('11:30',180) === '17:30');
  ok('e o intervalo acompanha (13:00 → 13:30)',
    inter('11:00',180) === '13:00-13:15' && inter('11:30',180) === '13:30-13:45');

  // Cores trocadas na grade.
  const alvo = sandbox.window._escalaColabs[0];
  alvo.entrada_manual = '11:00';
  alvo.saida_manual = '17:00';
  sandbox.window.eoColabs.set(alvo.matricula, { nome: alvo.nome, funcao: 'AUX', ch: '180' });
  const html = sandbox.escalaGradeTabelaHTML(ANO, MES, DIAS);
  ok('entrada usa a cor de destaque', /entrada&#39;|entrada'/.test(html) && html.includes("color:#f6ad55;font-weight:600"));
  ok('saída sem divergência fica discreta', html.includes('>17:00<'));
})();

// ── Cobertura por grupo + turno ────────────────────────────────────
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const guardadoFer = sandbox.window.eoFeriasAll;
  const guardadoDias = sandbox.window._escalaDias;
  sandbox.window.eoFeriasAll = [];
  sandbox.window._escalaDias = new Map();
  sandbox.window._escalaFatorPiso = 0.85;

  const colabs = sandbox.window._escalaColabs;
  const DIAS31 = 31;
  const modelo = sandbox.escalaModeloCobertura(colabs, 2026, 1, DIAS31);

  ok('modelo separa por grupo E turno, não só por grupo',
    modelo.grupos.size > 1 && [...modelo.grupos.keys()].every(k => k.includes('||')),
    `${modelo.grupos.size} recorte(s)`);

  ok('todo grupo tem piso de pelo menos 1 pessoa por dia',
    [...modelo.piso.values()].every(dias => dias.length === DIAS31 && dias.every(v => v >= 1)));

  // O piso tem que ficar ABAIXO do efetivo, senão não sobra folga nenhuma.
  ok('piso fica abaixo do efetivo do grupo',
    [...modelo.grupos.entries()].every(([chave, g]) =>
      modelo.piso.get(chave).every(v => v <= g.membros.length)));

  // Fator mais rígido = piso mais alto. É a alavanca que o gestor controla.
  sandbox.window._escalaFatorPiso = 0.95;
  const rigido = sandbox.escalaModeloCobertura(colabs, 2026, 1, DIAS31);
  sandbox.window._escalaFatorPiso = 0.75;
  const flexivel = sandbox.escalaModeloCobertura(colabs, 2026, 1, DIAS31);
  const soma = (m) => [...m.piso.values()].flat().reduce((a, b) => a + b, 0);
  ok('piso rígido exige mais gente que o flexível',
    soma(rigido) > soma(flexivel), `${soma(rigido)} vs ${soma(flexivel)}`);
  sandbox.window._escalaFatorPiso = 0.85;

  ok('fator fora da faixa é limitado a 0..1', (() => {
    sandbox.window._escalaFatorPiso = 5;   const alto = sandbox.escalaFatorPiso();
    sandbox.window._escalaFatorPiso = -2;  const baixo = sandbox.escalaFatorPiso();
    sandbox.window._escalaFatorPiso = 0.85;
    return alto === 1 && baixo === 0;
  })());

  // Disponíveis tem que descontar folga, férias, afastado e compensação.
  const chave = [...modelo.grupos.keys()][0];
  const membros = modelo.grupos.get(chave).membros;
  const cheio = sandbox.escalaDisponiveisNoDia(membros, 5, 2026, 1, sandbox.window._escalaDias);
  ok('com ninguém de folga, todos contam como disponíveis', cheio === membros.length);

  ['F','FA','J','CH'].forEach(st => {
    const mapa = new Map([[`${membros[0].matricula}|5`, { status: st }]]);
    ok(`status ${st} sai da contagem de disponíveis`,
      sandbox.escalaDisponiveisNoDia(membros, 5, 2026, 1, mapa) === membros.length - 1);
  });

  // Curso (K) NÃO é folga — a pessoa segue indisponível pra operação? Não:
  // pela regra do painel, K continua sendo dia de trabalho.
  const comCurso = new Map([[`${membros[0].matricula}|5`, { status: 'K' }]]);
  ok('curso (K) continua contando como disponível',
    sandbox.escalaDisponiveisNoDia(membros, 5, 2026, 1, comCurso) === membros.length);

  sandbox.window.eoFeriasAll = [{ matricula: membros[0].matricula, data_inicio: '2026-01-01', data_fim: '2026-01-31' }];
  ok('quem está de férias sai da contagem de disponíveis',
    sandbox.escalaDisponiveisNoDia(membros, 5, 2026, 1, new Map()) === membros.length - 1);

  sandbox.window.eoFeriasAll = guardadoFer;
  sandbox.window._escalaDias = guardadoDias;
})();

// ── Regras duras da folga: 6x1, nada colado, domingo ───────────────
// Outubro/2026: 31 dias, começa quinta. Domingos: 4, 11, 18, 25.
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const val = (dias) => sandbox.escalaValidarRegrasFolga(new Set(dias), 2026, 10, 31);
  const DOM = [4, 11, 18, 25];
  ok('outubro/2026 tem domingo em 4, 11, 18 e 25',
    DOM.every(d => new Date(2026, 9, d).getDay() === 0));

  // 6x1
  ok('7 dias seguidos trabalhando é reprovado', val([8, 16]).ok === false, `seq=${val([8,16]).maxSequencia}`);
  ok('exatamente 6 seguidos passa', val([7, 14, 21, 28, 4]).maxSequencia <= 6);

  // Folgas coladas
  ok('duas folgas coladas são reprovadas', val([4, 5, 12, 19, 26]).coladas === 1);
  ok('folgas separadas não acusam colagem', val([4, 11, 18, 25]).coladas === 0);

  // Domingo
  ok('dois domingos são reprovados', val([4, 11, 15, 22, 29]).ok === false, `dom=${val([4,11,15,22,29]).domingos}`);
  ok('um domingo é o esperado', val([4, 9, 15, 21, 27]).domingos === 1);

  // O caso do print: 5 folgas, todas em sexta, nenhum domingo. As regras
  // duras passam (o mínimo de 1 domingo é garantido à parte), mas a rede
  // de segurança tem que corrigir.
  const sextas = [2, 9, 16, 23, 30];
  ok('5 sextas não violam 6x1 nem colagem', val(sextas).ok === true);
  ok('...mas ficam com zero domingo', val(sextas).domingos === 0);

  const c = { matricula: 'T001' };
  const mapa = new Map(sextas.map(d => [`T001|${d}`, { status: 'F' }]));
  const guardadoFer = sandbox.window.eoFeriasAll;
  sandbox.window.eoFeriasAll = [];
  const r = sandbox.escalaGarantirDomingoDeFolga([c], 2026, 10, 31, mapa,
    (matricula, dia) => ({ matricula, dia, status: 'F', origem: 'auto' }));

  ok('rede de segurança cria exatamente 1 domingo', r.criados.length === 1,
    r.criados.map(x => x.dia).join(','));
  ok('o dia criado é mesmo um domingo', DOM.includes(r.criados[0]?.dia), String(r.criados[0]?.dia));

  const depois = sandbox.escalaFolgasDoColab(c, 2026, 10, 31, mapa);
  const vDepois = sandbox.escalaValidarRegrasFolga(depois, 2026, 10, 31);
  ok('depois da rede, todas as regras duras continuam válidas', vDepois.ok === true);
  ok('e a pessoa passa a ter 1 domingo', vDepois.domingos === 1);

  // Quem já tem domingo não ganha outro.
  const mapa2 = new Map([[`T002|4`, { status: 'F' }], [`T002|12`, { status: 'F' }]]);
  const r2 = sandbox.escalaGarantirDomingoDeFolga([{ matricula: 'T002' }], 2026, 10, 31, mapa2,
    (matricula, dia) => ({ matricula, dia, status: 'F' }));
  ok('quem já tem domingo não ganha um segundo', r2.criados.length === 0);

  // Férias caindo em domingo JÁ contam como domingo de descanso — a pessoa
  // não trabalha nesse dia, então não precisa de folga extra.
  sandbox.window.eoFeriasAll = [{ matricula: 'T003', data_inicio: '2026-10-01', data_fim: '2026-10-07' }];
  const r3 = sandbox.escalaGarantirDomingoDeFolga([{ matricula: 'T003' }], 2026, 10, 31, new Map(),
    (matricula, dia) => ({ matricula, dia, status: 'F' }));
  ok('férias cobrindo um domingo já satisfazem a regra',
    r3.criados.length === 0 && !r3.semDomingo.includes('T003'));
  sandbox.window.eoFeriasAll = [];

  // Agora o caso sem saída: todo domingo já ocupado por curso (K), que
  // ocupa o dia mas NÃO é folga. Aqui tem que reportar, não inventar.
  const mapa3 = new Map(DOM.map(d => [`T004|${d}`, { status: 'K' }]));
  const r4 = sandbox.escalaGarantirDomingoDeFolga([{ matricula: 'T004' }], 2026, 10, 31, mapa3,
    (matricula, dia) => ({ matricula, dia, status: 'F' }));
  ok('sem domingo livre, reporta em vez de inventar',
    r4.criados.length === 0 && r4.semDomingo.includes('T004'),
    `criados=${r4.criados.length} semDomingo=${r4.semDomingo.join(',')}`);

  sandbox.window.eoFeriasAll = guardadoFer;
})();

// ── O caso do print: 6x1 caindo todo sábado bloqueia todo domingo ──
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const guardado = sandbox.window.eoFeriasAll;
  sandbox.window.eoFeriasAll = [];

  // Outubro/2026: sábados 3,10,17,24,31 · domingos 4,11,18,25.
  // É o padrão que o 6x1 produz sozinho (folga a cada 7 dias) e que fecha
  // a meta 5 do CH 210 sem nunca passar pelo passo que prioriza domingo.
  const SAB = [3, 10, 17, 24, 31];
  const DOM = [4, 11, 18, 25];
  const val = (dias) => sandbox.escalaValidarRegrasFolga(new Set(dias), 2026, 10, 31);

  ok('as 5 folgas de sábado já batem a meta do CH 210', SAB.length === 5);
  ok('e são válidas nas regras duras (por isso passavam batido)', val(SAB).ok === true);
  ok('mas todo domingo fica colado num sábado de folga',
    DOM.every(d => SAB.includes(d - 1) || SAB.includes(d + 1)));
  ok('por isso nenhum domingo entra sem remanejar',
    DOM.every(d => val([...SAB, d]).ok === false));

  // Rede de segurança com remanejamento: tem que abrir espaço.
  const c = { matricula: 'T100' };
  const mapa = new Map(SAB.map(d => [`T100|${d}`,
    { matricula: 'T100', dia: d, status: 'F', origem: 'auto' }]));
  const r = sandbox.escalaGarantirDomingoDeFolga([c], 2026, 10, 31, mapa,
    (matricula, dia) => ({ matricula, dia, status: 'F', origem: 'auto' }));

  ok('remanejou pra abrir o domingo', (r.remanejados || []).includes('T100'),
    `criados=${r.criados.length} remanejados=${(r.remanejados||[]).join(',')}`);

  const depois = sandbox.escalaFolgasDoColab(c, 2026, 10, 31, mapa);
  const v = sandbox.escalaValidarRegrasFolga(depois, 2026, 10, 31);
  ok('resultado tem exatamente 1 domingo', v.domingos === 1, `dom=${v.domingos}`);
  ok('e continua sem folgas coladas', v.coladas === 0);
  ok('e sem estourar 6 dias seguidos', v.maxSequencia <= 6, `seq=${v.maxSequencia}`);
  ok('a quantidade de folgas não muda com o remanejamento',
    depois.size === SAB.length + 1, `${depois.size} folgas`);

  // Marcação manual não pode ser remanejada — só o que o gerador criou.
  const c2 = { matricula: 'T200' };
  const mapa2 = new Map(SAB.map(d => [`T200|${d}`,
    { matricula: 'T200', dia: d, status: 'F', origem: 'manual' }]));
  const r2 = sandbox.escalaGarantirDomingoDeFolga([c2], 2026, 10, 31, mapa2,
    (matricula, dia) => ({ matricula, dia, status: 'F', origem: 'auto' }));
  ok('folga manual não é remanejada — reporta em vez de mexer',
    r2.criados.length === 0 && r2.semDomingo.includes('T200'));

  sandbox.window.eoFeriasAll = guardado;
})();

// ── FA: par com o domingo e histórico do mês anterior ──────────────
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  // Outubro/2026: sáb 3,10,17,24,31 · dom 4,11,18,25 · seg 5,12,19,26
  const val = (folgas, fa) =>
    sandbox.escalaValidarRegrasFolga(new Set(folgas), 2026, 10, 31, new Set(fa));

  ok('sábado FA + domingo F é par válido, não conta como colado',
    val([3, 4, 12, 19, 26], [3]).coladas === 0);
  ok('domingo F + segunda FA também é par válido',
    val([4, 5, 12, 19, 26], [5]).coladas === 0);
  ok('FA numa quarta é marcação inválida',
    val([7, 14, 21, 28, 4], [7]).faInvalidas.length === 1);
  ok('FA sem o domingo do lado é sinalizada',
    val([3, 12, 19, 26, 8], [3]).faInvalidas.length === 1,
    JSON.stringify(val([3,12,19,26,8],[3]).faInvalidas));
  ok('duas folgas coladas SEM FA continuam sendo erro',
    val([12, 13, 4, 19, 26], []).coladas === 1);

  /* Folga conjugada: no 5x2c um par por pessoa é o que foi pedido, não
     um defeito. Sem esta distinção o painel marcaria de vermelho a
     escala inteira que ele mesmo acabou de gerar — e alerta que aparece
     em todo mundo todo mês é alerta que ninguém lê mais. */
  const valC = (folgas, fa) =>
    sandbox.escalaValidarRegrasFolga(new Set(folgas), 2026, 10, 31, new Set(fa), { conjugada: true });

  ok('com conjugada ligada, UM par colado é o esperado, não erro',
    valC([12, 13, 4, 19, 26], []).coladas === 0 && valC([12, 13, 4, 19, 26], []).conjugadas === 1,
    JSON.stringify(valC([12, 13, 4, 19, 26], [])));
  ok('o segundo par continua sendo erro',
    valC([12, 13, 19, 20, 4, 26], []).coladas === 1);
  ok('par que começa no domingo não vale como conjugada — atravessa a semana',
    valC([4, 5, 12, 19, 26], []).coladas === 1 && valC([4, 5, 12, 19, 26], []).conjugadas === 0,
    JSON.stringify(valC([4, 5, 12, 19, 26], [])));
  ok('sábado+domingo vale: o par fica dentro da mesma semana',
    valC([10, 11, 4, 19, 26], []).conjugadas === 1);
  ok('quem não recebeu a conjugada do mês é sinalizado',
    valC([5, 12, 19, 26, 4], []).semConjugada === true);
  ok('sem a conjugada ligada, nada disso muda: par colado é erro',
    val([12, 13, 4, 19, 26], []).coladas === 1 && val([12, 13, 4, 19, 26], []).semConjugada === false);
  ok('a ordem dos dias não muda quantos pares sobram como erro',
    valC([20, 12, 26, 19, 13, 4], []).coladas === valC([12, 13, 19, 20, 4, 26], []).coladas);

  /* A ILHA: um dia trabalhado sozinho entre duas folgas.

     É o que a operação pediu para evitar — o dia do meio é o que vira
     atestado, e emenda um fim de semana inteiro. O motor já não produz
     o desenho; aqui o que se cobra é a escala DIGITADA, que o motor não
     tem como impedir. Outubro/2026: sáb 3,10,17,24,31 · dom 4,11,18,25. */
  ok('folga, um dia trabalhado, folga é acusada',
    val([3, 5, 12, 19, 26], []).ilhas.join() === '4', JSON.stringify(val([3, 5, 12, 19, 26], []).ilhas));
  ok('e o dia espremido vem nomeado para a tela poder dizer qual é',
    val([3, 5, 12, 19, 26], []).ilhas[0] === 4);
  ok('ilha no fim de semana é separada das outras — é a que pesa',
    val([3, 5, 12, 19, 26], []).ilhasFds.join() === '4'
    && val([13, 15, 4, 20, 27], []).ilhasFds.length === 0,
    JSON.stringify({ fds: val([3, 5, 12, 19, 26], []).ilhasFds, meio: val([13, 15, 4, 20, 27], []).ilhasFds }));
  ok('dois dias de folga seguidos não são ilha — não há dia espremido',
    val([3, 4, 12, 19, 26], []).ilhas.length === 0);
  ok('folgas a dois dias de distância também não são ilha',
    val([3, 6, 12, 19, 26], []).ilhas.length === 0);
  ok('o mês inteiro é varrido, não só o começo',
    val([4, 27, 29, 12, 19], []).ilhas.join() === '28', JSON.stringify(val([4, 27, 29, 12, 19], []).ilhas));
  ok('ilha não é confundida com par colado: são contas diferentes',
    val([3, 5, 12, 19, 26], []).coladas === 0);
  ok('a ilha vale também com a conjugada ligada — o par é um, a ilha é outra',
    valC([3, 4, 6, 12, 19, 26], []).ilhas.join() === '5',
    JSON.stringify(valC([3, 4, 6, 12, 19, 26], []).ilhas));

  // Mês anterior
  // Regressão: a tela ficava presa em "Carregando..." porque o histórico
  // era pedido antes de _escalaMes existir e o split estourava.
  ok('mês anterior tolera entrada indefinida em vez de derrubar a tela',
    sandbox.escalaMesAnteriorDe(undefined) === null &&
    sandbox.escalaMesAnteriorDe(null) === null &&
    sandbox.escalaMesAnteriorDe('') === null &&
    sandbox.escalaMesAnteriorDe('lixo') === null);

  ok('mês anterior de janeiro volta pro ano passado',
    sandbox.escalaMesAnteriorDe('2026-01') === '2025-12',
    sandbox.escalaMesAnteriorDe('2026-01'));
  ok('mês anterior de outubro é setembro',
    sandbox.escalaMesAnteriorDe('2026-10') === '2026-09');

  /* A leitura do histórico no banco é assíncrona e por isso foi para o
     fim do arquivo, num bloco próprio: dentro deste IIFE síncrono o
     await não compila, e sem await as verificações rodariam depois do
     resumo — o mesmo vazio que já escondeu bug aqui antes. */
  sandbox.window._escalaHistoricoFA = new Map([['160580', [3]]]);
  ok('quem teve folga conjugada no mês passado é identificado',
    sandbox.escalaTeveConjugadaNoMesAnterior('160580') === true);
  ok('quem não teve, não', sandbox.escalaTeveConjugadaNoMesAnterior('999999') === false);

  // Os dois filtros novos são complementares.
  const colabs = [{ matricula: '160580' }, { matricula: '999999' }];
  sandbox.window._escalaFiltroSituacao = 'fa_mes_anterior';
  const comFA = sandbox.escalaAplicarFiltroSituacao(colabs, 2026, 10, 31);
  sandbox.window._escalaFiltroSituacao = 'sem_fa_anterior';
  const semFA = sandbox.escalaAplicarFiltroSituacao(colabs, 2026, 10, 31);
  sandbox.window._escalaFiltroSituacao = 'todos';
  ok('filtro "teve FA" e "ainda não teve" se complementam',
    comFA.length === 1 && semFA.length === 1 && comFA[0].matricula !== semFA[0].matricula);

  sandbox.window._escalaHistoricoFA = new Map();
})();

// ── Erros do banco viram instrução, não texto do Postgres ──────────
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const t = (m) => sandbox.escalaTraduzirErroBanco(m, 'Erro ao salvar');

  // O erro exato que apareceu ao apertar A.
  const real = 'new row for relation "escala_dia" violates check constraint "escala_dia_status_check"';
  ok('reconhece a restrição de status', /escala_dia_status\.sql/.test(t(real)));
  ok('e diz que nada foi perdido', /não foi perdido|nada do que você marcou/i.test(t(real)));
  ok('não repassa o texto cru do Postgres', !t(real).includes('violates check constraint'));

  ok('reconhece coluna faltando do cadastro manual',
    /escala_colaborador/.test(t('column "ch_manual" does not exist')));
  ok('reconhece falta de permissão',
    /permissão/i.test(t('permission denied for table escala_dia')));
  ok('reconhece queda de conexão',
    /conexão/i.test(t('Failed to fetch')));
  ok('erro desconhecido mantém a mensagem original pra não esconder nada',
    t('erro esquisito qualquer').includes('erro esquisito qualquer'));
})();

// ── Aviso não é erro ───────────────────────────────────────────────
// Marcar FA pode deixar a pessoa com 7 dias seguidos em outro trecho do
// mês. Isso é um AVISO — a marcação foi gravada. Mostrar em vermelho,
// começando pelo problema, fazia parecer que tinha falhado.
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const capturado = [];
  const orig = sandbox.document.getElementById;
  sandbox.document.getElementById = (id) => {
    if (id === 'escala-status-msg') return { set innerHTML(v) { capturado.push(v); } };
    return null;
  };

  sandbox.escalaMsg('teste', 'erro');
  ok('erro usa vermelho', capturado.pop().includes('#fc8181'));
  sandbox.escalaMsg('teste', 'aviso');
  const aviso = capturado.pop();
  ok('aviso usa laranja, não vermelho', aviso.includes('#f6ad55') && !aviso.includes('#fc8181'));
  sandbox.escalaMsg('teste', 'ok');
  ok('sucesso usa verde', capturado.pop().includes('#5fa87a'));

  // Compatibilidade com as chamadas antigas, que passavam booleano.
  sandbox.escalaMsg('teste', true);
  ok('true continua sendo erro', capturado.pop().includes('#fc8181'));
  sandbox.escalaMsg('teste', false);
  ok('false continua sendo sucesso', capturado.pop().includes('#5fa87a'));
  sandbox.escalaMsg('teste');
  ok('sem nível é sucesso', capturado.pop().includes('#5fa87a'));

  sandbox.document.getElementById = orig;
})();

// ── FA precisa APARECER na grade ───────────────────────────────────
// Regressão: o status era gravado e guardado em _escalaDias, mas não
// existia branch pra ele no mapeamento de exibição — caía no return final
// ("dia de trabalho"). A célula ficava vazia mesmo com a mensagem verde de
// salvo, a folga sumia da contagem do colaborador e a pessoa ainda contava
// como disponível na linha "trabalhando no dia".
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const guardadoDias = sandbox.window._escalaDias;
  const guardadoFer = sandbox.window.eoFeriasAll;
  sandbox.window.eoFeriasAll = [];

  const c = { matricula: 'FA01' };
  // Outubro/2026: sáb 3 · dom 4 · seg 5
  sandbox.window._escalaDias = new Map([
    ['FA01|3', { status: 'FA' }], ['FA01|4', { status: 'F' }],
    ['FA01|12', { status: 'F' }], ['FA01|19', { status: 'F' }],
  ]);
  const r = sandbox.escalaConteudoDoMes(c, 2026, 10, 31);

  ok('FA aparece como status na célula', r[2].status === 'FA', JSON.stringify(r[2]));
  ok('FA tem texto visível na célula', r[2].exibido === 'FA');
  ok('FA gera HTML, não célula vazia', sandbox.escalaCelHTML(r[2]).length > 0);
  // A cor saiu do JS e virou token de tema (ver teste-contraste-escala.js):
  // o que a célula carrega agora é a classe, e é ela que escolhe a tinta.
  ok('FA sai marcado com a própria classe de cor', sandbox.escalaCelHTML(r[2]).includes('escala-cod st-FA'));
  ok('FA tem tooltip explicando o agrupamento',
    /agrupada/i.test(sandbox.escalaCelHTML(r[2])));

  ok('FA entra na contagem de folgas do colaborador',
    r.filter(i => i.status === 'F' || i.status === 'FA').length === 4);
  ok('dia de trabalho continua vazio', r[5].status === null && r[5].exibido === null);

  // E não pode contar como pessoa disponível na cobertura.
  ok('quem está de FA não conta como disponível',
    sandbox.escalaDisponiveisNoDia([c], 3, 2026, 10, sandbox.window._escalaDias) === 0);
  ok('e no dia de trabalho conta normalmente',
    sandbox.escalaDisponiveisNoDia([c], 6, 2026, 10, sandbox.window._escalaDias) === 1);

  // Todos os status da legenda precisam desenhar alguma coisa.
  ['F', 'FA', 'L', 'J', 'K', 'CH'].forEach(st => {
    const html = sandbox.escalaCelHTML({ status: st, exibido: st });
    ok(`status ${st} é desenhado na célula`, html.includes(`>${st}<`), html ? 'ok' : 'vazio');
  });

  sandbox.window._escalaDias = guardadoDias;
  sandbox.window.eoFeriasAll = guardadoFer;
})();

// ── Cenários paralelos ─────────────────────────────────────────────
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const guardado = sandbox.window._escalaCenario;

  sandbox.window._escalaCenario = undefined;
  ok('sem escolha, o padrão é a planejada', sandbox.escalaCenario() === 'planejada');
  sandbox.window._escalaCenario = 'dimensionada';
  ok('cenário escolhido é respeitado', sandbox.escalaCenario() === 'dimensionada');
  sandbox.window._escalaCenario = 'inventado';
  ok('valor desconhecido cai no padrão em vez de quebrar a consulta',
    sandbox.escalaCenario() === 'planejada');
  // Testa pelo acessor, não pela constante: `const` no topo do arquivo é
  // binding léxico e não vira propriedade do global dentro do vm.
  sandbox.window._escalaCenario = 'planejada';
  const infoPlanejada = sandbox.escalaCenarioInfo();
  sandbox.window._escalaCenario = 'dimensionada';
  const infoDim = sandbox.escalaCenarioInfo();
  sandbox.window._escalaCenario = 'planejada';
  ok('cada cenário tem rótulo e cor próprios pra não editar o errado',
    infoPlanejada.cor !== infoDim.cor && infoPlanejada.label !== infoDim.label,
    `${infoPlanejada.label}/${infoPlanejada.cor} vs ${infoDim.label}/${infoDim.cor}`);

  // O ponto crítico da migração: nenhuma consulta pode escapar do filtro,
  // senão um cenário lê ou apaga o dado do outro.
  const fonte = fs.readFileSync(__dirname + '/../js/escala.js', 'utf8');
  const semEscopo = [];
  const re = /from\('(escala_colaborador|escala_dia|escala_trava)'\)((?:(?!from\()[\s\S]){0,400}?)(;|\.select\(\)\.single\(\)|\n\n)/g;
  let m;
  while ((m = re.exec(fonte)) !== null) {
    if (!m[0].includes('cenario')) semEscopo.push(m[1] + ': ' + m[0].split('\n')[0].trim().slice(0, 70));
  }
  ok('toda consulta às tabelas de escala filtra por cenário',
    semEscopo.length === 0, semEscopo.slice(0, 3).join(' | '));

  // E toda gravação carrega o campo, senão cai no default e vira planejada.
  const semCampo = [];
  const reObj = /\{[^{}]*\bbase\b\s*[:,][^{}]*\bmes\b[^{}]*\}/g;
  // `base` dentro de parênteses é argumento de função, não campo de objeto.
  // Sem isso, qualquer chamada do tipo f(base, mes) dentro de um bloco cai
  // aqui como se fosse gravação no banco — aconteceu duas vezes.
  const chamada = /\w+\s*\([^)]*\bbase\b/;
  while ((m = reObj.exec(fonte)) !== null) {
    const t = m[0];
    /* escala_dimensionamento não tem coluna de cenário, e não é
       esquecimento: o dimensionamento é o mesmo arquivo para as duas
       escalas — quem escolhe cenário é quem o consome. A marca do setor
       extra identifica essas gravações sem precisar de exceção por
       linha. */
    if (t.includes('ESCALA_SETOR_EXTRA')) continue;
    if (t.includes('cenario') || t.includes('escala_ultima_base') || t.includes('escalaPopularAutomaticamente')) continue;
    if (chamada.test(t)) continue;

    /* Nem todo objeto com `base` e `mes` é gravação: um `return { base,
       mes, ... }` de função de diagnóstico não escreve nada, e acusá-lo
       é alarme falso — guarda que dá alarme falso acaba desligada por
       quem está com pressa, que é quando ela mais faria falta.

       Tentei antes o contrário: aceitar só o que estivesse logo depois
       de insert/upsert/update. Ficou estreito demais e deixou passar uma
       gravação de verdade, montada dentro de um `.map()`. Numa guarda,
       errar para o lado do alarme custa uma linha de exceção; errar para
       o lado do silêncio custa o bug inteiro.

       Então a rede continua ampla e a exceção é só esta, nomeada. */
    if (/\breturn\s*$/.test(fonte.slice(Math.max(0, m.index - 12), m.index))) continue;

    semCampo.push(t.split('\n')[0].trim().slice(0, 70));
  }
  ok('toda gravação carrega o cenário', semCampo.length === 0, semCampo.slice(0, 3).join(' | '));

  // onConflict tem que bater com o índice único novo.
  ok('onConflict inclui cenário nas três tabelas',
    !/onConflict: 'base,mes,matricula/.test(fonte) && !/onConflict: 'base,mes'/.test(fonte));

  sandbox.window._escalaCenario = guardado;
})();

// ── Casamento pessoa ↔ posição do dimensionamento ──────────────────
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const guardadoColabs = sandbox.window._escalaColabs;
  const guardadoEo = sandbox.window.eoColabs;
  const guardadoFer = sandbox.window.eoFeriasAll;
  sandbox.window.eoFeriasAll = [];

  // 3 auxiliares de rampa CH 180 (6h/dia), entrando 05:00, 13:00 e 21:00.
  const pessoas = [
    { matricula: 'P1', nome: 'CEDO',  entrada_manual: '05:00' },
    { matricula: 'P2', nome: 'TARDE', entrada_manual: '13:00' },
    { matricula: 'P3', nome: 'NOITE', entrada_manual: '21:00' },
  ];
  sandbox.window._escalaColabs = pessoas;
  sandbox.window.eoColabs = new Map(pessoas.map(p =>
    [p.matricula, { nome: p.nome, funcao: 'AUXILIAR DE RAMPA I', ch: '180' }]));

  // Dimensionamento com as MESMAS 3 faixas, em ordem embaralhada.
  const vagas = [
    { grupo: 'Auxiliar de Rampa', jornada: 6, entrada: '22:00', saida: '04:00' },
    { grupo: 'Auxiliar de Rampa', jornada: 6, entrada: '06:00', saida: '12:00' },
    { grupo: 'Auxiliar de Rampa', jornada: 6, entrada: '14:00', saida: '20:00' },
  ];
  const r = sandbox.escalaCasarVagasComPessoas(vagas, pessoas, 2026, 10, 31);
  const de = (m) => r.atribuicoes.find(a => a.matricula === m);

  ok('todo mundo recebeu posição', r.atribuicoes.length === 3);
  ok('quem entra cedo continua cedo', de('P1').entrada === '06:00', de('P1').entrada);
  ok('quem entra à tarde continua à tarde', de('P2').entrada === '14:00', de('P2').entrada);
  ok('quem entra à noite continua à noite', de('P3').entrada === '22:00', de('P3').entrada);
  ok('a ordem das vagas no arquivo não afeta o resultado',
    de('P1').entrada < de('P2').entrada && de('P2').entrada < de('P3').entrada);
  ok('sem descompasso quando os números batem',
    r.vagasSobrando.size === 0 && r.pessoasSobrando.size === 0);

  // Mais vagas que gente: sobra posição descoberta.
  const r2 = sandbox.escalaCasarVagasComPessoas(
    [...vagas, { grupo: 'Auxiliar de Rampa', jornada: 6, entrada: '10:00', saida: '16:00' }],
    pessoas, 2026, 10, 31);
  ok('posição sem ninguém é reportada', [...r2.vagasSobrando.values()][0] === 1);
  ok('e ninguém fica sem horário por causa disso', r2.atribuicoes.length === 3);

  // Mais gente que vaga: sobra pessoa sem posição.
  const r3 = sandbox.escalaCasarVagasComPessoas(vagas.slice(0, 2), pessoas, 2026, 10, 31);
  ok('pessoa sem posição é reportada', [...r3.pessoasSobrando.values()][0] === 1);
  ok('quem sobra não recebe horário inventado', r3.atribuicoes.length === 2);

  /* Jornada diferente NÃO ocupa a posição — a vaga fica em branco.

     Esta asserção já disse as duas coisas opostas, e o percurso vale
     ficar registrado.

     Primeiro a jornada era parede: 12 posições de 6h com 10 pessoas de
     CH 180 e 2 de CH 210 deixavam 2 posições vazias com 2 pessoas
     paradas ao lado. Parecia desperdício, e eu afrouxei — encaixava e
     calculava a saída pela CH da pessoa.

     Isso pôs na escala horários que o dimensionamento não pedia. Corrigi
     a saída para ser a da posição, e aí o encaixe virou uma afirmação
     falsa: alguém de CH 180 escrito como se cumprisse uma posição de 3H.

     Agora a posição só aceita quem tem a função E a jornada dela. O que
     mudou entre a primeira versão e esta não foi a regra, foi a tela: a
     posição vazia virou LINHA, com horário e jornada, contada na faixa.
     Deixar em branco deixou de esconder o problema e passou a enunciá-lo. */
  sandbox.window.eoColabs.set('P1', { nome: 'CEDO', funcao: 'AUXILIAR DE RAMPA I', ch: '210' });
  const r4 = sandbox.escalaCasarVagasComPessoas(vagas, pessoas, 2026, 10, 31);
  const p1 = r4.atribuicoes.find(a => a.matricula === 'P1');
  ok('quem tem jornada diferente da posição não é alocado',
    !p1, p1 && `${p1.entrada}–${p1.saida}`);
  ok('e a posição dele fica descoberta, em vez de receber a carga errada',
    r4.porHorario.reduce((n, h) => n + h.falta, 0) === 1,
    JSON.stringify(r4.porHorario.filter(h => h.falta > 0)));
  ok('as outras duas, com a jornada certa, continuam preenchidas',
    r4.atribuicoes.length === 2, `${r4.atribuicoes.length} atribuições`);
  ok('nenhum enxerto acontece, porque enxerto deixou de existir',
    r4.enxertos.length === 0, JSON.stringify(r4.enxertos));
  ok('e a pessoa aparece como sem posição, do outro lado da conta',
    [...r4.pessoasSobrando.values()].reduce((a, b) => a + b, 0) === 1);
  sandbox.window.eoColabs.set('P1', { nome: 'CEDO', funcao: 'AUXILIAR DE RAMPA I', ch: '180' });

  /* Faltando gente, o buraco é escolhido, não é sobra do algoritmo: cai
     no horário com mais posições, para não zerar um horário pequeno. */
  const r4b = sandbox.escalaCasarVagasComPessoas([
    { grupo: 'Auxiliar de Rampa', jornada: 6, entrada: '06:00', saida: '12:00' },
    { grupo: 'Auxiliar de Rampa', jornada: 6, entrada: '06:00', saida: '12:00' },
    { grupo: 'Auxiliar de Rampa', jornada: 6, entrada: '06:00', saida: '12:00' },
    { grupo: 'Auxiliar de Rampa', jornada: 6, entrada: '22:00', saida: '04:00' },
  ], pessoas, 2026, 10, 31);
  const faltou = r4b.porHorario.filter(h => h.falta > 0);
  ok('falta 1 pessoa para 4 posições', r4b.atribuicoes.length === 3);
  ok('e o horário que fica incompleto é o de 3 posições, não o de 1',
    faltou.length === 1 && /06:00/.test(faltou[0].horario) && faltou[0].falta === 1,
    JSON.stringify(faltou));
  ok('o horário pequeno fecha inteiro',
    r4b.porHorario.some(h => /22:00/.test(h.horario) && h.falta === 0));

  // O relatório diz pedido x atendido por horário, que é a conta da queixa.
  const r4c = sandbox.escalaCasarVagasComPessoas(vagas, pessoas, 2026, 10, 31);
  ok('cada horário reporta quanto pediu e quanto atendeu',
    r4c.porHorario.length === 3 && r4c.porHorario.every(h => h.pedido === 1 && h.atendido === 1));

  // Grupo diferente também não se mistura.
  const r5 = sandbox.escalaCasarVagasComPessoas(
    [{ grupo: 'Limpeza', jornada: 6, entrada: '06:00', saida: '12:00' }], pessoas, 2026, 10, 31);
  ok('vaga de outro grupo não é preenchida por rampa',
    r5.atribuicoes.length === 0 && r5.vagasSobrando.size === 1);

  // Carga do dimensionamento vem como "6H"/"3H".
  ok('carga "6H" vira jornada 6', sandbox.escalaChDiariaDaPosicao('6H') === 6);
  ok('carga "3h" vira jornada 3', sandbox.escalaChDiariaDaPosicao('3h') === 3);
  ok('carga vazia não vira zero silencioso', sandbox.escalaChDiariaDaPosicao('') === null);

  sandbox.window._escalaColabs = guardadoColabs;
  sandbox.window.eoColabs = guardadoEo;
  sandbox.window.eoFeriasAll = guardadoFer;
})();

// ── Vocabulário do dimensionamento → grupos da escala ──────────────
// As onze funções que aparecem no arquivo de BEL, confirmadas com o
// cliente. Se alguma parar de mapear, o painel grava horário no grupo
// errado — daí o teste caso a caso.
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const g = (f) => sandbox.escalaGrupoDaFuncaoDim(f);

  const esperado = {
    'ASA':            'Auxiliar de Rampa',
    'AGENTE PAX':     'PAX',
    'LIDER PAX':      'PAX',
    'AUX. LIDER':     'Auxiliar Líder',
    'LIDER OP.':      'Líder de Operações',
    'SUPERVISOR OP.': 'Supervisores',
    'ASG LIMPEZA':    'Limpeza',
    'ASG LIMPEZAII':  'Limpeza',
    'ENC. LIMPEZA':   'Limpeza',
    'OPERADOR':       'Operadores',
  };
  Object.entries(esperado).forEach(([f, grupo]) =>
    ok(`"${f}" vai para ${grupo}`, g(f) === grupo, g(f) || 'nulo'));

  // A ordem das regras é o que sustenta os dois casos abaixo.
  ok('LIDER PAX é PAX, não Líder de Operações', g('LIDER PAX') !== 'Líder de Operações');
  ok('AUX. LIDER é Auxiliar Líder, não Líder de Operações',
    g('AUX. LIDER') !== 'Líder de Operações');

  ok('"APRENDIZ LOG" vai para Auxiliar de Rampa', g('APRENDIZ LOG') === 'Auxiliar de Rampa', g('APRENDIZ LOG'));

  /* Função sem regra própria cai nas regras do CADASTRO, e não em nulo.

     Esta asserção pedia nulo, com a intenção de fazer a tela perguntar
     em vez de chutar. Era defensável enquanto o dimensionamento só
     servia para aplicar horários. Deixou de ser quando a malha passou a
     desenhar a Capacity inteira: nulo virou "a posição some da tela".

     O caso real foi AUX. DE ESTEIRA, 84 posições em GRU — sumiam da
     escala enquanto as PESSOAS dessa função iam para Administração,
     porque o cadastro nunca devolve nulo. Posições num grupo e gente em
     outro é precisamente o que o comentário de escalaGrupoDaFuncao
     adverte que não pode acontecer.

     O palpite continua sendo palpite: escalaFuncoesSemRegra() o conta e
     a faixa avisa, para ser confirmado no mapeamento. */
  ok('função sem regra cai no mesmo destino do cadastro, em vez de sumir',
    g('XPTO') === sandbox.escalaGrupoDaFuncao('XPTO'), g('XPTO'));
  ok('e esse destino é Administração, como no cadastro', g('XPTO') === 'Administração', g('XPTO'));
  ok('AUX. DE ESTEIRA deixou de ser descartada', g('AUX. DE ESTEIRA') !== null, g('AUX. DE ESTEIRA'));

  // ── Os dois lados TÊM que concordar ───────────────────────────────
  // Se o dimensionamento manda a posição pra um grupo e o cadastro manda a
  // pessoa pra outro, o casamento acusa vaga descoberta com gente sobrando
  // do lado — e ninguém entende por quê.
  const gc = (f) => sandbox.escalaGrupoDaFuncao(f);
  ok('aprendiz de logística é rampa também no cadastro',
    gc('APRENDIZ LOGISTICA I') === 'Auxiliar de Rampa' &&
    gc('APRENDIZ LEGAL LOGI') === 'Auxiliar de Rampa');
  ok('aprendiz administrativo NÃO vira rampa',
    gc('APRENDIZ LEGAL ADM I') === 'Administração', gc('APRENDIZ LEGAL ADM I'));
  ok('dimensionamento e cadastro concordam sobre o aprendiz de logística',
    g('APRENDIZ LOG') === gc('APRENDIZ LOGISTICA I'));
  ok('e concordam sobre rampa em geral',
    g('ASA') === gc('AUXILIAR DE RAMPA I'));
  ok('e sobre PAX', g('AGENTE PAX') === gc('AGENTE SERV A PASSAGEIRO I'));
  ok('e sobre auxiliar líder', g('AUX. LIDER') === gc('AUX.LIDER DE RAMPA I'));
  ok('e sobre limpeza', g('ASG LIMPEZA') === gc('ASG LIMPEZA I'));
  ok('e sobre supervisão', g('SUPERVISOR OP.') === gc('SUPERVISOR DE OPERACOES I'));
  ok('vazio não vira grupo', g('') === null && g(null) === null);

  // "ASA" tem que ser palavra inteira.
  ok('ASA só casa como palavra inteira', g('CASA DE APOIO') !== 'Auxiliar de Rampa');

  // Acento e caixa não podem atrapalhar.
  ok('funciona com acento e minúscula',
    g('supervisor op.') === 'Supervisores' && g('ENC. LIMPÉZA') === 'Limpeza');
})();

// ── Comparação Planejada × Dimensionada ────────────────────────────
(function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  const guardadoFer = sandbox.window.eoFeriasAll;
  sandbox.window.eoFeriasAll = [];

  const colabs = [
    { matricula: 'C1', nome: 'UM' }, { matricula: 'C2', nome: 'DOIS' }, { matricula: 'C3', nome: 'TRES' },
  ];

  // Sem folga nenhuma: todo dia tem os três de pé.
  const vazio = new Map();
  const cov0 = sandbox.escalaCoberturaDoCenario(colabs, vazio, 2026, 10, 31);
  ok('sem folgas, todos contam todo dia',
    cov0.length === 31 && cov0.every(v => v === 3), `${cov0[0]}`);

  // Cada status de ausência tira a pessoa do dia.
  ['F', 'FA', 'J', 'CH'].forEach(st => {
    const m = new Map([[`C1|5`, { status: st }]]);
    ok(`${st} reduz a cobertura do dia`,
      sandbox.escalaCoberturaDoCenario(colabs, m, 2026, 10, 31)[4] === 2);
  });

  // Curso continua sendo dia de trabalho.
  ok('curso (K) não reduz a cobertura',
    sandbox.escalaCoberturaDoCenario(colabs, new Map([[`C1|5`, { status: 'K' }]]), 2026, 10, 31)[4] === 3);

  // Férias tiram, mas a exceção T devolve.
  sandbox.window.eoFeriasAll = [{ matricula: 'C1', data_inicio: '2026-10-01', data_fim: '2026-10-31' }];
  ok('férias reduzem a cobertura',
    sandbox.escalaCoberturaDoCenario(colabs, vazio, 2026, 10, 31)[4] === 2);
  ok('exceção T devolve a pessoa mesmo constando férias',
    sandbox.escalaCoberturaDoCenario(colabs, new Map([[`C1|5`, { status: 'T' }]]), 2026, 10, 31)[4] === 3);
  sandbox.window.eoFeriasAll = [];

  // A comparação precisa medir os dois cenários com a MESMA régua —
  // se a contagem divergisse entre eles, a diferença exibida seria falsa.
  const planDias = new Map([[`C1|5`, { status: 'F' }]]);
  const dimDias  = new Map([[`C2|5`, { status: 'F' }], [`C3|5`, { status: 'F' }]]);
  const cp = sandbox.escalaCoberturaDoCenario(colabs, planDias, 2026, 10, 31);
  const cd = sandbox.escalaCoberturaDoCenario(colabs, dimDias, 2026, 10, 31);
  ok('cenários com folgas diferentes dão coberturas diferentes',
    cp[4] === 2 && cd[4] === 1, `plan=${cp[4]} dim=${cd[4]}`);
  ok('e iguais fora do dia alterado', cp[0] === cd[0] && cp[0] === 3);

  sandbox.window.eoFeriasAll = guardadoFer;
})();

// ── Histórico do mês anterior: leitura assíncrona ──────────────────
(async function () {
  const ok = (nome, cond, detalhe) => {
    console.log(`${cond ? 'PASSOU' : 'FALHOU'}  ${nome}${detalhe ? ` · ${detalhe}` : ''}`);
    tudoOk &= cond;
  };
  /* Histórico: quem teve FOLGA CONJUGADA no mês anterior.

     A leitura inteira mudou de pergunta. Antes procurava o código FA, que
     o motor não escreve mais — deixado como estava, o histórico voltaria
     vazio para sempre e os dois filtros que dependem dele responderiam
     "ninguém" com cara de resposta certa. Agora procura o que a regra nova
     produz: folga encostada em folga. Vale testar a extração do par, não
     só o mapa pronto, porque é aí que a pergunta nova vive. */
  {
    const linhas = [
      // 160580: dias 3 e 4 colados — tem conjugada.
      { matricula: '160580', dia: 3 }, { matricula: '160580', dia: 4 },
      { matricula: '160580', dia: 11 },
      // 160581: quatro folgas no mês, nenhuma vizinha — não tem.
      { matricula: '160581', dia: 2 }, { matricula: '160581', dia: 9 },
      { matricula: '160581', dia: 16 }, { matricula: '160581', dia: 24 },
      // 160582: dias fora de ordem e o par no fim — a ordem da consulta
      // não pode decidir o resultado.
      { matricula: '160582', dia: 28 }, { matricula: '160582', dia: 7 },
      { matricula: '160582', dia: 27 },
      // 160583: dia como texto, como o PostgREST às vezes devolve.
      { matricula: '160583', dia: '14' }, { matricula: '160583', dia: '15' },
    ];
    const dbReal = sandbox.db;
    const consulta = { select: () => consulta, eq: () => consulta, in: () => Promise.resolve({ data: linhas, error: null }) };
    sandbox.db = { from: () => consulta };
    sandbox.window._escalaBase = 'CGO';
    sandbox.window._escalaMes = '2026-11';
    sandbox.window._escalaHistoricoFAChave = null;
    const mapa = await sandbox.escalaCarregarHistoricoFA();
    sandbox.db = dbReal;

    ok('par de folgas coladas é reconhecido como conjugada',
      JSON.stringify(mapa.get('160580')) === '[3]', JSON.stringify(mapa.get('160580')));
    ok('folgas espalhadas na semana não viram conjugada',
      !mapa.has('160581'));
    ok('a ordem em que o banco devolve os dias não muda o resultado',
      JSON.stringify(mapa.get('160582')) === '[27]', JSON.stringify(mapa.get('160582')));
    ok('dia que vem como texto ainda encosta no vizinho',
      JSON.stringify(mapa.get('160583')) === '[14]', JSON.stringify(mapa.get('160583')));
    ok('o mês lido é o anterior ao da tela',
      sandbox.window._escalaHistoricoFAMes === '2026-10', sandbox.window._escalaHistoricoFAMes);
  }
})().then(() => process.exit(tudoOk ? 0 : 1), (e) => { console.error(e); process.exit(1); });
