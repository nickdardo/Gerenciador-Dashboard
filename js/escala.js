// ══════════════════════════════════════════════════════
// ESCALA ONLINE — grade mensal (colaborador × dia)
//
// Separado de pages.js: eram 3.037 das 3.520 linhas do arquivo, e o nome
// "pages.js" não dava nenhuma pista de que a Escala morava ali. Carregado
// pelo index.html ANTES de pages.js, porque app.js chama pageEscala().
//
// Não confundir com _legacy/escala-online.js, que é a versão antiga e
// não roda mais.
// ══════════════════════════════════════════════════════

function escalaIcone(nome) {
  const icones = {
    users:  `<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`,
    /* Estes quatro eram chamados em botões que já existiam, mas não
       estavam definidos: o `icones[nome] || ''` devolvia vazio e o SVG
       saía em branco, ocupando lugar sem desenhar nada. */
    sparkles: `<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="M12 8.5 13.3 11l2.7 1-2.7 1-1.3 2.5L10.7 13 8 12l2.7-1z"/>`,
    userPlus: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>`,
    history:  `<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>`,
    barChart: `<path d="M3 21h18"/><rect x="5" y="11" width="3.5" height="7"/><rect x="10.2" y="6" width="3.5" height="12"/><rect x="15.4" y="14" width="3.5" height="4"/>`,
    zap:    `<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`,
    calendarPlus: `<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="12" y1="14" x2="12" y2="18"/><line x1="10" y1="16" x2="14" y2="16"/>`,
    trash:  `<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>`,
    sort:   `<path d="M8 9l4-4 4 4"/><path d="M16 15l-4 4-4-4"/>`,
    calclock: `<path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/>`,
    download: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>`,
    upload: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>`,
    layers: `<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>`,
    lock: `<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
    unlock: `<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>`,
    columns: `<rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="18" rx="1"/>`,
    moreHorizontal: `<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>`,
    chevronDown: `<path d="m6 9 6 6 6-6"/>`,
    chevronUp: `<path d="m6 15 6-6 6 6"/>`,
    arrowRight: `<line x1="4" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/>`,
    plane: `<path d="M17.8 19.2 16 11l3.5-3.5a2.1 2.1 0 0 0-3-3L13 8 4.8 6.2a1 1 0 0 0-1 1.6L8 11l-1.5 3H4l-1 2 3.5 1L8 20.5l2-1v-2.5l3-1.5 3.2 4.2a1 1 0 0 0 1.6-1z"/>`,
    printer: `<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/>`,
    sheet: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>`,
    alert: `<path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`,
    check: `<circle cx="12" cy="12" r="10"/><polyline points="8.5 12.5 11 15 16 9.5"/>`,
    fileExport: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h7"/><polyline points="14 2 14 8 20 8"/><line x1="15" y1="18" x2="22" y2="18"/><polyline points="19 15 22 18 19 21"/>`,
    maximizar: `<polyline points="4 9 4 4 9 4"/><polyline points="15 4 20 4 20 9"/><polyline points="20 15 20 20 15 20"/><polyline points="9 20 4 20 4 15"/>`,
    minimizar: `<polyline points="9 4 9 9 4 9"/><polyline points="20 9 15 9 15 4"/><polyline points="15 20 15 15 20 15"/><polyline points="4 15 9 15 9 20"/>`,
  };
  return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:5px" aria-hidden="true">${icones[nome]||''}</svg>`;
}

// Mesmo catálogo de ícones, mas sem margem à direita e com tamanho livre —
// pra usar solto dentro de texto (setas de ordenação, avisos), onde o
// espaçamento de botão não serve.
function escalaIconeSolto(nome, tamanho) {
  const svg = escalaIcone(nome);
  const px = tamanho || 11;
  return svg
    .replace('width="14" height="14"', `width="${px}" height="${px}"`)
    .replace('margin-right:5px', 'margin-right:0');
}

/* ══════════════════════════════════════════════════════
   AS DUAS ESCALAS

   Mesma tela, mesmo layout, mesmas regras de folga — o que muda é DE ONDE
   vêm os horários:

     Escala Base      cenário 'planejada'    histórico e mês anterior
     Escala Capacity  cenário 'dimensionada' o dimensionamento subido no painel

   Por serem dois cenários do mesmo registro, a trava, o histórico e a
   exportação para o DP funcionam nas duas sem nada novo. E por serem
   cenários distintos, o Comparador consegue pôr uma contra a outra: é
   exatamente essa diferença que mostra onde a escala real se afastou do
   que a malha pedia.

   Cada página COAGE o seu cenário ao entrar. O cenário fica guardado no
   navegador entre sessões, então sem isso quem saísse da Capacity e
   voltasse pela Base encontraria os horários do dimensionamento lá,
   achando que eram os seus.

   O cenário deixou de ser um seletor no topo: a porta decide. Um seletor
   que contradiz o nome da página é um jeito garantido de alguém editar a
   escala errada sem perceber.
   ══════════════════════════════════════════════════════ */
const ESCALA_PAGINAS = {
  escala:   { cenario: 'planejada',    titulo: 'Escala Base',
              sub: 'Calendário mensal · histórico e mês anterior' },
  capacity: { cenario: 'dimensionada', titulo: 'Escala Capacity',
              sub: 'Calendário mensal · horários do dimensionamento' },
};
const escalaPaginaAtual = () =>
  ESCALA_PAGINAS[typeof currentPage !== 'undefined' ? currentPage : 'escala'] || ESCALA_PAGINAS.escala;
const ESCALA_TITULO = () => escalaPaginaAtual().titulo;

async function pageCapacity(el) {
  escalaEsquecerContagemDim(window._escalaBase, window._escalaMes);
  return pageEscala(el);
}

async function pageEscala(el) {
  // A porta manda no cenário, sempre — inclusive apagando o que ficou
  // guardado de uma visita anterior à outra escala.
  const pag = escalaPaginaAtual();
  window._escalaCenario = pag.cenario;
  try { localStorage.setItem('gde_escala_cenario', pag.cenario); } catch (_) {}
  el.innerHTML = `
    <div class="page-header"><div>
      <h1 class="page-title">${ESCALA_TITULO()}</h1>
      <p class="page-sub">${escalaPaginaAtual().sub}</p>
    </div></div>
    <div class="adm-empty-state">
      <i class="ti ti-loader-2" style="font-size:32px;opacity:.4;animation:spin 1s linear infinite" aria-hidden="true"></i>
      <p>Carregando...</p>
    </div>`;

  const role = currentUserProfile?.role;
  const myBases = (currentUserProfile?.bases || []).filter(b => b !== '*');
  const isAdmin = role === 'admin';

  if (typeof hcEnsureData === 'function') await hcEnsureData();
  else if (typeof adhEnsureRoster === 'function') await adhEnsureRoster();
  await escalaGarantirFerias();
  // O histórico de FA depende de base + mês, que só existem depois que a
  // escala é carregada — a chamada fica no escalaRenderGrade, não aqui.
  const bases = escalaBasesDoUsuario();

  if (!bases.length) {
    el.innerHTML = `
      <div class="page-header"><div>
        <h1 class="page-title">${ESCALA_TITULO()}</h1>
        <p class="page-sub">Acesso restrito</p>
      </div></div>
      <div class="adh-denied">
        <i class="ti ti-map-pin-off" style="font-size:36px;opacity:.2" aria-hidden="true"></i>
        <p>Nenhuma base atribuída ao seu usuário.<br>Fale com o admin pra configurar seu acesso.</p>
      </div>`;
    return;
  }

  if (window._escalaBase === undefined || !bases.includes(window._escalaBase)) {
    // Prioridade: localStorage (instantâneo, sempre funciona) > perfil no
    // banco (funciona entre dispositivos, mas depende da coluna existir) >
    // base vinda de outro módulo (Gerador) > primeira base disponível.
    let baseLocal = null;
    try { baseLocal = localStorage.getItem('gde_escala_ultima_base'); } catch (_) {}
    const baseSalva = baseLocal || currentUserProfile?.escala_ultima_base;
    window._escalaBase = (baseSalva && bases.includes(baseSalva)) ? baseSalva
      : (window._genBase && bases.includes(window._genBase)) ? window._genBase : bases[0];
  }
  if (!window._escalaMes) {
    let mesLocal = null;
    try { mesLocal = localStorage.getItem('gde_escala_ultimo_mes'); } catch (_) {}
    window._escalaMes = mesLocal || currentUserProfile?.escala_ultimo_mes || window._genMes || (typeof adhCurrentMonth === 'function' ? adhCurrentMonth() : null);
  }
  if (!window._escalaDiaSelecionado) window._escalaDiaSelecionado = 1;
  if (window._escalaAgruparPorTurno === undefined) {
    let agruparLocal = null;
    try { agruparLocal = localStorage.getItem('gde_escala_agrupar'); } catch (_) {}
    window._escalaAgruparPorTurno = agruparLocal === '1';
  }
  if (window._escalaOrdemColuna === undefined) {
    try { window._escalaOrdemColuna = localStorage.getItem('gde_escala_ordem_coluna') || null; } catch (_) { window._escalaOrdemColuna = null; }
  }
  if (window._escalaOrdemDirecao === undefined) {
    try { window._escalaOrdemDirecao = localStorage.getItem('gde_escala_ordem_direcao') || 'asc'; } catch (_) { window._escalaOrdemDirecao = 'asc'; }
  }
  if (window._escalaAmortecimentoDemanda === undefined) {
    try { window._escalaAmortecimentoDemanda = parseFloat(localStorage.getItem('gde_escala_amortecimento')); }
    catch (_) { window._escalaAmortecimentoDemanda = NaN; }
  }
  if (window._escalaFatorPiso === undefined) {
    try { window._escalaFatorPiso = parseFloat(localStorage.getItem('gde_escala_fator_piso')) || 0.85; }
    catch (_) { window._escalaFatorPiso = 0.85; }
  }
  if (window._escalaFiltroSituacao === undefined) {
    try { window._escalaFiltroSituacao = localStorage.getItem('gde_escala_filtro_situacao') || 'todos'; }
    catch (_) { window._escalaFiltroSituacao = 'todos'; }
  }
  if (window._escalaGruposVisiveis === undefined) {
    try {
      const salvo = localStorage.getItem('gde_escala_grupos_visiveis');
      const lista = salvo ? JSON.parse(salvo) : null;
      window._escalaGruposVisiveis = (lista && lista.length) ? new Set(lista) : null;
    } catch (_) { window._escalaGruposVisiveis = null; }
  }
  if (window._escalaBlocosRecolhidos === undefined) {
    let recolhidoLocal = null;
    try { recolhidoLocal = localStorage.getItem('gde_escala_blocos_recolhidos'); } catch (_) {}
    window._escalaBlocosRecolhidos = recolhidoLocal === '1';
  }
  if (window._escalaModoColunas === undefined) {
    /* Três níveis de coluna, do mais completo ao mais limpo. Antes eram
       dois, guardados num booleano ('gde_escala_colunas_secundarias'), e
       esse valor antigo continua valendo: quem já tinha escolhido esconder
       as secundárias abre no 'essencial', e não é jogado no enxuto sem
       pedir. Quem nunca escolheu nada começa no enxuto, que é o layout
       novo. */
    let modo = null;
    try {
      modo = localStorage.getItem('gde_escala_modo_colunas');
      if (!modo) {
        const antigo = localStorage.getItem('gde_escala_colunas_secundarias');
        if (antigo === '0') modo = 'essencial';
        else if (antigo === '1') modo = 'completo';
      }
    } catch (_) {}
    window._escalaModoColunas = ESCALA_MODOS_COLUNA[modo] ? modo : 'enxuto';
  }
  if (window._escalaCriterioSubBloco === undefined) {
    let critLocal = null;
    try { critLocal = localStorage.getItem('gde_escala_criterio_subbloco'); } catch (_) {}
    const valido = ESCALA_CRITERIOS_SUBBLOCO.some(c => c.valor === critLocal);
    window._escalaCriterioSubBloco = valido ? critLocal : 'turno'; // Turno automático funciona sem ninguém cadastrar nada
  }
  if (window._escalaDensidade === undefined) {
    let densLocal = null;
    try { densLocal = localStorage.getItem('gde_escala_densidade'); } catch (_) {}
    window._escalaDensidade = densLocal === 'compacto' ? 'compacto' : 'confortavel';
  }
  // Filtro de situação NÃO é restaurado de propósito: abrir a escala já
  // filtrada (e sem lembrar disso) faria parecer que sumiu gente da base.
  // Toda visita começa em "Todos".
  window._escalaFiltroSituacao = 'todos';

  await escalaRenderGrade(el);
}

function escalaMesOptionsHTML(mesAtualSelecionado) {
  const hoje = new Date();
  const opts = [];
  for (let i = -1; i < 4; i++) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth()+i, 1);
    opts.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`);
  }
  const atual = `${hoje.getFullYear()}-${String(hoje.getMonth()+1).padStart(2,'0')}`;
  if (!opts.includes(mesAtualSelecionado)) opts.unshift(mesAtualSelecionado);
  return opts.map(m => `<option value="${m}" ${m===mesAtualSelecionado?'selected':''}>${typeof adhMonthLabel==='function'?adhMonthLabel(m):m}${m===atual?' (atual)':''}</option>`).join('');
}

// Busca a malha de voos paginando de 1000 em 1000 — o Supabase corta em
// 1000 linhas por padrão numa consulta só, então sem isso bases com mais de
// 1000 voos no mês perdiam o resto (a curva caía de repente na hora em que
// batia o limite, e o total do mês ficava travado em "1.000" redondo).
async function escalaFetchMalha(base, mesInicioStr, mesFimStr, campos) {
  const { count } = await db.from('malha').select('*', { count: 'exact', head: true })
    .eq('base', base).gte('data', mesInicioStr).lte('data', mesFimStr);
  const todas = [];
  const PAGE = 1000;
  for (let from = 0; from < (count || 0); from += PAGE) {
    const { data, error } = await db.from('malha').select(campos)
      .eq('base', base).gte('data', mesInicioStr).lte('data', mesFimStr)
      .range(from, from + PAGE - 1);
    if (error) { console.warn('[escala] malha:', error.message); break; }
    if (data) todas.push(...data);
  }
  return todas;
}

// Mesmo problema, mesmo remédio, agora pra escala_dia (F/FA/J/K/CH de cada
// colaborador em cada dia): sem paginar, uma base com bastante gente e
// bastante marcação no mês passa fácil de 1000 linhas, e o Supabase corta o
// resto sem avisar — a marcação continua salva no banco, só não volta na
// consulta. Achado ao investigar folgas que "sumiam" mesmo depois de
// confirmadas salvas direto na tabela.
/* Lê uma tabela inteira em páginas de 1.000.

   O PostgREST corta em 1.000 linhas por consulta e NÃO devolve erro:
   devolve menos. Por isso o sintoma é sempre o mesmo — dado que existe no
   banco e não aparece na tela, sem nada no console. Toda consulta que
   possa passar de mil linhas passa por aqui.

   Duas regras que vêm junto: parar quando a página vem curta (contar
   antes abre uma janela para perder linhas gravadas no meio) e sempre
   pedir ORDER BY estável na consulta, senão as páginas podem repetir uma
   linha e omitir outra. */
async function escalaPaginar(consulta, rotulo) {
  const PAGE = 1000;
  const MAX_ONDA = 6;   // o mesmo teto que o Admin já usa para não afogar o banco

  /* A primeira página vai sozinha. A maioria das escalas cabe nela, e
     nesse caso não se paga nada além do que se pagava antes. */
  const primeira = await consulta(0, PAGE - 1);
  if (primeira.error) { console.warn(`[escala] ${rotulo}:`, primeira.error.message); return []; }
  const todas = [...(primeira.data || [])];
  if (todas.length < PAGE) return todas;

  /* Veio cheia: há mais. Daqui em diante as páginas vão em ondas
     paralelas, dobrando até seis.

     Uma de cada vez, o mês de 1.500 pessoas custa 47 idas ao servidor
     esperando uma pela outra — alguns segundos de tela parada. As ondas
     levam isso a cerca de dez. E dobrar em vez de já começar com seis
     evita o contrário: pedir seis páginas para uma base que só tinha
     mais duzentas linhas.

     Não dá para contar antes e dividir o trabalho: contar primeiro
     reabre a janela em que uma gravação no meio da leitura some. Parar
     quando a onda vem incompleta não tem esse buraco. */
  /* Laço `while`, e não `for`: num for, o incremento roda DEPOIS do
     corpo e usaria a onda já dobrada, pulando as páginas do meio. Aqui
     `from` anda exatamente o que a onda leu, e só então ela cresce. */
  let onda = 1;
  let from = PAGE;
  while (true) {
    const pedidos = [];
    for (let i = 0; i < onda; i++) {
      pedidos.push(consulta(from + i * PAGE, from + (i + 1) * PAGE - 1));
    }
    const respostas = await Promise.all(pedidos);
    let fim = false;
    for (const r of respostas) {
      if (r.error) { console.warn(`[escala] ${rotulo}:`, r.error.message); fim = true; break; }
      if (r.data && r.data.length) todas.push(...r.data);
      if (!r.data || r.data.length < PAGE) fim = true;
    }
    if (fim) break;
    from += onda * PAGE;
    onda = Math.min(MAX_ONDA, onda * 2);
  }
  return todas;
}

/* A CAUDA DO MÊS ANTERIOR — os últimos 7 dias antes do dia 1º.

   A regra 5x2 é semanal: 2 folgas de segunda a domingo. O mês não é um
   número redondo de semanas, então ele corta uma semana ao abrir e
   outra ao fechar. Até aqui cada mês era gerado sem saber o que o
   anterior tinha feito na semana partida, e os dois lados pagavam a
   mesma semana: medido em 2027, 58 das 612 semanas do ano saíam com 3
   folgas, e a pessoa terminava o ano com 108 a 111 em vez de 104.

   Lendo a cauda, o motor desconta o que já foi dado lá e a semana
   fecha com 2. O formato é o que o motor espera: sete códigos, o
   último colado no dia 1º.

   Sem mês anterior no banco — primeira escala da base — devolve mapa
   vazio, e o motor volta ao comportamento de antes, que é tratar a
   semana aberta pela proporção. Não saber é diferente de saber que não
   houve folga, e o motor já distingue os dois casos. */
async function escalaCaudaDoMesAnterior(base, mes, cenario) {
  const [ano, mesNum] = String(mes).split('-').map(Number);
  const antAno = mesNum === 1 ? ano - 1 : ano;
  const antMes = mesNum === 1 ? 12 : mesNum - 1;
  const mesAnterior = `${antAno}-${String(antMes).padStart(2, '0')}`;
  const diasNoAnterior = new Date(antAno, antMes, 0).getDate();
  const primeiro = diasNoAnterior - 6;

  const linhas = await escalaPaginar(
    (from, ate) => db.from('escala_dia').select('matricula,dia,status')
      .eq('base', base).eq('mes', mesAnterior).eq('cenario', cenario || escalaCenario())
      .gte('dia', primeiro).order('matricula').order('dia').range(from, ate),
    'escala_dia (cauda do mês anterior)');

  const mapa = new Map();
  for (const r of (linhas || [])) {
    const mat = String(r.matricula);
    if (!mapa.has(mat)) mapa.set(mat, new Array(7).fill('T'));
    const pos = Number(r.dia) - primeiro;
    if (pos >= 0 && pos < 7) mapa.get(mat)[pos] = ESCALA_STATUS_PARA_MOTOR[r.status] || 'T';
  }
  return { mapa, mesAnterior, primeiro, diasNoAnterior };
}

async function escalaFetchDias(base, mes, cenario) {
  /* Duas correções sobre a versão anterior, que contava antes de ler:

     — contar e depois paginar pula linhas se alguém gravar no intervalo.
       Parar quando a página vem curta não tem essa janela.
     — sem ORDER BY, o PostgREST não garante a mesma ordem entre páginas:
       a mesma linha pode vir duas vezes e outra nenhuma. Com 36 mil
       linhas (1.200 pessoas × 30 dias) isso deixa de ser teórico. */
  const cen = cenario || escalaCenario();
  return await escalaPaginar(
    (from, ate) => db.from('escala_dia').select('*')
      .eq('base', base).eq('mes', mes).eq('cenario', cen)
      .order('matricula').order('dia').range(from, ate),
    'escala_dia');
}

/* Mesma armadilha do escala_dia, na tabela de colaboradores.

   O comentário acima já documentava o corte silencioso do PostgREST em
   1000 linhas, mas a paginação foi aplicada só aos dias. As três
   consultas de escala_colaborador continuaram cruas: numa base com 1.200
   pessoas, 200 sumiam da escala sem erro nenhum — e o gerador de folgas
   anunciava "1000 colaboradores" como se fosse o efetivo inteiro.

   Aqui a parada é por página curta, não por contagem prévia: se alguém
   inserir gente entre o count e a leitura, contar antes faria pular
   linhas. A ordenação é obrigatória porque, sem ORDER BY estável, duas
   páginas podem repetir e omitir as mesmas linhas. */
async function escalaFetchColaboradores(base, mes, ordenarPor = 'created_at', cenario) {
  const cen = cenario || escalaCenario();
  /* A matrícula entra como segundo critério para a ordem ser total: se
     muita gente compartilha o mesmo created_at — e compartilha, porque o
     preenchimento grava em lotes de 200 — o desempate fica a cargo do
     banco, e aí as páginas podem repetir e omitir linhas. */
  return await escalaPaginar(
    (from, ate) => db.from('escala_colaborador').select('*')
      .eq('base', base).eq('mes', mes).eq('cenario', cen)
      .order(ordenarPor).order('matricula').range(from, ate),
    'escala_colaborador');
}

async function escalaRenderDash(el) {
  const base = window._escalaBase;
  const mes  = window._escalaMes;
  const role = currentUserProfile?.role;
  const myBases = (currentUserProfile?.bases || []).filter(b => b !== '*');
  const isAdmin = role === 'admin';
  const bases = escalaBasesDoUsuario();

  const [ano, mesNum] = mes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();
  const primeiroDiaSemana = new Date(ano, mesNum-1, 1).getDay();
  const mesInicioStr = `${mes}-01`;
  const mesFimStr = `${mes}-${String(diasNoMes).padStart(2,'0')}`;

  // ── Motor de demanda real: voos de verdade da malha + parâmetros de solo ──
  const { data: paramRows } = await db.from('escala_parametro_solo')
    .select('*').in('base', [base, '']).eq('ativo', true);
  const parametrosEfetivos = escalaMesclarParametros(paramRows || [], base);

  const voosRows = await escalaFetchMalha(base, mesInicioStr, mesFimStr, 'data,tipo,cia,hora_chegada,hora_saida');

  let demandaPorDia = null; // Map<dia(1-31), Map<funcao, array(48) de 30min>>
  if (parametrosEfetivos.length && voosRows?.length) {
    const voosPorDia = new Map();
    voosRows.forEach(v => {
      const dia = parseInt(v.data.slice(8,10), 10);
      if (!voosPorDia.has(dia)) voosPorDia.set(dia, []);
      voosPorDia.get(dia).push(v);
    });
    demandaPorDia = new Map();
    for (const [dia, voosDoDia] of voosPorDia) {
      demandaPorDia.set(dia, escalaDemandaDoDia(voosDoDia, parametrosEfetivos));
    }
  }

  /* As posições do dimensionamento agora são lidas SEMPRE, não só como
     reserva quando falta o motor de demanda.

     A Capacity precisa delas em toda montagem da grade: as linhas dela
     são as posições da malha, e uma posição sem ninguém continua sendo
     uma linha. Antes isso só carregava quando o motor real não tinha
     dado, então a grade não tinha como saber quantos horários o
     dimensionamento pede.

     Uma linha por função × horário × carga — numa base grande passa de
     1.000 sem aviso, por isso vai paginada. */
  const linhasEstaticas = await escalaPaginar(
    (from, ate) => db.from('escala_dimensionamento').select('*')
      .eq('base', base).eq('mes', mes).order('entrada').order('funcao').range(from, ate),
    'escala_dimensionamento');

  window._escalaDemandaPorDia = demandaPorDia;
  window._escalaPosicoesDim = linhasEstaticas;
  window._escalaLinhasEstaticas = linhasEstaticas;
  window._escalaModoReal = !!demandaPorDia;

  const semDados = !demandaPorDia && !linhasEstaticas.length;
  const funcoesUnicas = demandaPorDia
    ? new Set([...demandaPorDia.values()].flatMap(m => [...m.keys()])).size
    : new Set(linhasEstaticas.map(r=>r.funcao)).size;
  const picoDoMes = demandaPorDia
    ? Math.max(0, ...[...demandaPorDia.keys()].map(d => escalaPicoDoDia(d)))
    : linhasEstaticas.reduce((s,r)=>s+r.qtd, 0);

  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${ESCALA_TITULO()}</h1>
        <p class="page-sub">Calendário mensal · ${base} · ${typeof adhMonthLabel==='function'?adhMonthLabel(mes):mes}${demandaPorDia?' · demanda real (malha de voos)':''}
          · <b style="color:${escalaCenarioInfo().cor}">Escala ${escalaCenarioInfo().label}</b></p>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        ${bases.length>1
          ? `<select class="adh-month-select" onchange="escalaSetBase(this.value)">${bases.map(b=>`<option value="${b}" ${b===base?'selected':''}>${b}</option>`).join('')}</select>`
          : `<span class="adh-base-badge">${base||'—'}</span>`}
        <select class="adh-month-select" onchange="escalaSetMes(this.value)">${escalaMesOptionsHTML(mes)}</select>
      </div>
    </div>

    ${semDados ? `
      <div class="adh-denied">
        <i class="ti ti-calendar-off" style="font-size:36px;opacity:.2" aria-hidden="true"></i>
        <p>Nenhum dado ainda pra <strong>${base}</strong> em <strong>${typeof adhMonthLabel==='function'?adhMonthLabel(mes):mes}</strong>.<br>
          Configure os <a href="#" onclick="navigateTo('admin')" style="color:#00a0d2">Parâmetros de Solo</a> e confira se a
          <a href="#" onclick="navigateTo('admin')" style="color:#00a0d2">Malha aérea</a> desse mês já foi carregada —
          ou gere um dimensionamento no <a href="#" onclick="navigateTo('gerador')" style="color:#00a0d2">Gerador</a> como alternativa.</p>
      </div>
    ` : `
      ${!demandaPorDia ? `
        <div style="font-size:11.5px;color:#f6ad55;background:rgba(201,162,74,.08);border:1px solid rgba(201,162,74,.25);border-radius:8px;padding:10px 14px;margin-bottom:16px">
          Mostrando o padrão estático do Gerador (mesma coisa todo dia). Pra ver a demanda real dia a dia, configure os
          <a href="#" onclick="navigateTo('admin')" style="color:#00a0d2">Parâmetros de Solo</a> pra essa base e confirme que a Malha aérea desse mês já está carregada.
        </div>` : ''}

      ${typeof adhKpiCardsHTML === 'function' ? adhKpiCardsHTML([
        { key:'blue', icon:'ti-users', title:'Necessidade de pessoal', rows: [
          { label: demandaPorDia?'Pico do mês':'Posições por dia', sub: demandaPorDia?'maior demanda simultânea num único dia':'mesmo padrão em todos os dias do mês', value: Math.round(picoDoMes*10)/10 },
          { label:'Funções distintas', sub:'variedade de cargos', value: String(funcoesUnicas) },
        ]},
      ]) : ''}

      <div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">
        <div class="hc-panel" style="flex:2;min-width:440px">
          <div class="hc-panel-title">${typeof adhMonthLabel==='function'?adhMonthLabel(mes):mes}</div>
          ${escalaCalendarioHTML(ano, mesNum, diasNoMes, primeiroDiaSemana)}
        </div>
        <div class="hc-panel" style="flex:1;min-width:320px" id="escala-dia-detalhe">
          ${escalaDetalheDiaHTML(window._escalaDiaSelecionado)}
        </div>
      </div>
    `}
  `;
}

// ── Motor de demanda horária — puxa da malha de voos real + parâmetros de solo ──

// Janela de tempo (em minutos do dia, 0-1439) em que uma função fica ocupada
// por causa de um voo, de acordo com a referência configurada. Recorta em
// [0,1439) — não trata virada de dia por enquanto (simplificação da v1).
function escalaJanela(voo, param) {
  const chegada = typeof malhaMinutos==='function' ? malhaMinutos(voo.hora_chegada) : null;
  const saida   = typeof malhaMinutos==='function' ? malhaMinutos(voo.hora_saida)   : null;
  let inicio, fim;
  if (param.referencia === 'chegada') {
    if (chegada == null) return null;
    inicio = chegada - param.min_antes_chegada;
    fim    = chegada + param.min_depois_saida;
  } else if (param.referencia === 'saida') {
    if (saida == null) return null;
    inicio = saida - param.min_antes_chegada;
    fim    = saida + param.min_depois_saida;
  } else { // 'ambos' — turnaround completo
    if (chegada == null || saida == null) return null;
    inicio = chegada - param.min_antes_chegada;
    fim    = saida + param.min_depois_saida;
  }
  return { inicio, fim };
}

// Junta os parâmetros "padrão" (base='') com os específicos da base ativa —
// os específicos sobrescrevem o padrão quando existem pra mesma função+categoria.
function escalaMesclarParametros(rows, baseAtiva) {
  const porChave = new Map();
  rows.filter(r => r.base === '').forEach(r => porChave.set(r.funcao+'|'+r.categoria, r));
  rows.filter(r => r.base === baseAtiva && baseAtiva).forEach(r => porChave.set(r.funcao+'|'+r.categoria, r));
  return [...porChave.values()];
}

// Demanda de um dia: pra cada voo, descobre a categoria da aeronave e aplica
// o parâmetro certo de cada função (o específico da categoria tem prioridade
// sobre o "Geral"), somando pessoas em cada slot de 30min da janela.
function escalaDemandaDoDia(voosDoDia, parametrosEfetivos) {
  const porFuncao = new Map();
  const paramsPorFuncao = new Map();
  parametrosEfetivos.forEach(p => {
    if (!paramsPorFuncao.has(p.funcao)) paramsPorFuncao.set(p.funcao, []);
    paramsPorFuncao.get(p.funcao).push(p);
  });

  voosDoDia.forEach(voo => {
    const categoria = typeof escalaCategoriaDoVoo === 'function' ? escalaCategoriaDoVoo(voo.tipo, voo.cia) : null;
    for (const [funcao, params] of paramsPorFuncao) {
      let usar = categoria ? params.find(p => p.categoria === categoria) : null;
      if (!usar) usar = params.find(p => p.categoria === '');
      if (!usar) continue;

      const janela = escalaJanela(voo, usar);
      if (!janela) continue;

      if (!porFuncao.has(funcao)) porFuncao.set(funcao, new Array(48).fill(0));
      const arr = porFuncao.get(funcao);
      const iniSlot = Math.max(0, Math.floor(janela.inicio/30));
      const fimSlot = Math.min(47, Math.ceil(janela.fim/30));
      for (let s = iniSlot; s <= fimSlot; s++) arr[s] += usar.qtd_por_voo;
    }
  });

  return porFuncao;
}

// Pico de pessoas simultâneas (somando todas as funções) num dia específico.
function escalaPicoDoDia(dia) {
  if (window._escalaDemandaPorDia) {
    const porFuncao = window._escalaDemandaPorDia.get(dia);
    if (!porFuncao) return 0;
    let pico = 0;
    for (let slot = 0; slot < 48; slot++) {
      let soma = 0;
      for (const arr of porFuncao.values()) soma += arr[slot];
      if (soma > pico) pico = soma;
    }
    return Math.round(pico*10)/10;
  }
  return (window._escalaLinhasEstaticas || []).reduce((s,r)=>s+r.qtd, 0);
}

// Demanda de pessoal quebrada nos 4 turnos padrão de 6h (A 00-06h, B 06-12h,
// C 12-18h, D 18-00h) — cada slot da grade de 30min (0-47) cai num turno:
// slots 0-11=A, 12-23=B, 24-35=C, 36-47=D.
const ESCALA_TURNOS = [
  { nome:'A', label:'00-06h', slotIni:0,  slotFim:11, cor:'#38bdf8' },
  { nome:'B', label:'06-12h', slotIni:12, slotFim:23, cor:'#5fa87a' },
  { nome:'C', label:'12-18h', slotIni:24, slotFim:35, cor:'#f6ad55' },
  { nome:'D', label:'18-00h', slotIni:36, slotFim:47, cor:'#c9a24a' },
];

function escalaDemandaPorTurno(dia) {
  const porFuncao = window._escalaDemandaPorDia?.get(dia);
  if (!porFuncao) return ESCALA_TURNOS.map(() => 0);
  return ESCALA_TURNOS.map(t => {
    let pico = 0;
    for (let slot = t.slotIni; slot <= t.slotFim; slot++) {
      let soma = 0;
      for (const arr of porFuncao.values()) soma += arr[slot];
      if (soma > pico) pico = soma;
    }
    return Math.round(pico*10)/10;
  });
}

function escalaCalendarioHTML(ano, mesNum, diasNoMes, primeiroDiaSemana) {
  const diasLbl = ['dom','seg','ter','qua','qui','sex','sáb'];
  const diaSel = window._escalaDiaSelecionado || 1;
  let cells = '';
  for (let i = 0; i < primeiroDiaSemana; i++) cells += `<div class="escala-cel escala-cel-vazia"></div>`;
  for (let d = 1; d <= diasNoMes; d++) {
    const dow = new Date(ano, mesNum-1, d).getDay();
    const finalDeSemana = dow === 0 || dow === 6;
    const ativo = d === diaSel;
    const pico = escalaPicoDoDia(d);
    cells += `
      <div class="escala-cel ${ativo?'escala-cel-ativa':''} ${finalDeSemana?'escala-cel-fds':''}" onclick="escalaSelecionarDia(${d}, this)">
        <div class="escala-cel-dia">${d}</div>
        <div class="escala-cel-qtd">${pico}</div>
      </div>`;
  }
  return `
    <div class="escala-grade-semana">${diasLbl.map(d=>`<div>${d}</div>`).join('')}</div>
    <div class="escala-grade">${cells}</div>
    <div style="font-size:10px;color:var(--text-muted);margin-top:10px">
      ${window._escalaModoReal
        ? 'Pico de pessoas simultâneas necessárias naquele dia, calculado a partir dos voos reais da malha + parâmetros de solo.'
        : 'O mesmo padrão de posições se repete em todos os dias por enquanto (dado estático do Gerador) — configure os Parâmetros de Solo pra ver a demanda real por dia.'}
    </div>
  `;
}

function escalaDetalheDiaHTML(dia) {
  if (window._escalaModoReal) {
    const porFuncao = window._escalaDemandaPorDia.get(dia);
    if (!porFuncao || !porFuncao.size) {
      return `<div class="hc-panel-title">Dia ${String(dia).padStart(2,'0')}</div><div style="color:var(--text-muted);font-size:12px;padding:16px 0;text-align:center">Sem voos nesse dia.</div>`;
    }
    const linhas = [...porFuncao.entries()].map(([funcao, arr]) => {
      let pico = 0, picoSlot = 0;
      arr.forEach((v,i) => { if (v>pico) { pico=v; picoSlot=i; } });
      const totalMin = picoSlot*30, h = Math.floor(totalMin/60), m = totalMin%60;
      return { funcao, pico: Math.round(pico*10)/10, hora: `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}` };
    }).sort((a,b)=>b.pico-a.pico);

    return `
      <div class="hc-panel-title">Dia ${String(dia).padStart(2,'0')} · pico de pessoas por função</div>
      <table style="width:100%;font-size:12px;border-collapse:collapse">
        ${linhas.map(l => `
          <tr>
            <td style="padding:5px 0;color:var(--text-primary)">${l.funcao}</td>
            <td style="padding:5px 0;color:var(--text-muted);text-align:right;white-space:nowrap">pico ${l.hora}</td>
            <td style="padding:5px 0;color:var(--text-secondary);text-align:right;width:34px;font-weight:700">${l.pico}</td>
          </tr>`).join('')}
      </table>
      <div style="font-size:10px;color:var(--text-muted);margin-top:10px">Calculado a partir dos voos reais desse dia + parâmetros de solo cadastrados.</div>
    `;
  }

  const linhas = window._escalaLinhasEstaticas || [];
  const grupos = { 'Madrugada':[], 'Manhã':[], 'Tarde':[], 'Noite':[] };
  linhas.forEach(r => {
    const h = parseInt(String(r.entrada).split(':')[0], 10) || 0;
    const per = h<6 ? 'Madrugada' : h<12 ? 'Manhã' : h<18 ? 'Tarde' : 'Noite';
    grupos[per].push(r);
  });
  return `
    <div class="hc-panel-title">Dia ${String(dia).padStart(2,'0')} · posições necessárias (padrão)</div>
    ${Object.entries(grupos).filter(([,l])=>l.length).map(([per,l]) => `
      <div style="margin-bottom:14px">
        <div style="font-size:10.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px">${per}</div>
        <table style="width:100%;font-size:12px;border-collapse:collapse">
          ${l.sort((a,b)=>String(a.entrada).localeCompare(String(b.entrada))).map(r => `
            <tr>
              <td style="padding:4px 0;color:var(--text-primary)">${r.funcao}</td>
              <td style="padding:4px 0;color:var(--text-muted);text-align:right;white-space:nowrap">${r.entrada}–${r.saida}</td>
              <td style="padding:4px 0;color:var(--text-secondary);text-align:right;width:34px">×${r.qtd}</td>
            </tr>`).join('')}
        </table>
      </div>`).join('') || `<div style="color:var(--text-muted);font-size:12px;padding:16px 0;text-align:center">Sem posições nesse dia.</div>`}
  `;
}

function escalaSelecionarDia(dia, elCel) {
  window._escalaDiaSelecionado = dia;
  document.querySelectorAll('.escala-cel').forEach(c => c.classList.remove('escala-cel-ativa'));
  if (elCel) elCel.classList.add('escala-cel-ativa');
  const det = document.getElementById('escala-dia-detalhe');
  if (det) det.innerHTML = escalaDetalheDiaHTML(dia);
}

function escalaSetBase(base) {
  window._escalaBase = base;
  window._escalaDiaSelecionado = 1;
  escalaLimparFiltroDia(true);
  escalaSalvarUltimaTela(base, window._escalaMes);
  escalaRenderGrade(document.getElementById('page-content'));
}

function escalaSetMes(mes) {
  window._escalaMes = mes;
  window._escalaDiaSelecionado = 1;
  /* O filtro de dia morre na troca de mês: "dia 31" guardado de janeiro
     não quer dizer nada em fevereiro, e um filtro herdado esconde gente
     numa tela que a pessoa acabou de abrir. */
  escalaLimparFiltroDia(true);
  escalaSalvarUltimaTela(window._escalaBase, mes);
  escalaRenderGrade(document.getElementById('page-content'));
}

// Grava qual base/mês esse usuário estava vendo por último, pra um F5 (ou
// entrar de novo depois) voltar exatamente onde parou. Grava em DOIS
// lugares: localStorage (instantâneo, funciona mesmo se a coluna no banco
// não existir) e no perfil (profiles.escala_ultima_base/mes, pra valer
// entre dispositivos diferentes). Se o banco falhar (ex.: coluna ainda não
// criada — rodar escala-perfil-ultima-tela.sql), agora avisa em vez de
// engolir o erro — antes o try/catch não pegava nada de verdade, porque o
// supabase-js não lança exceção em erro de query, só devolve {error}.
async function escalaSalvarUltimaTela(base, mes) {
  try { localStorage.setItem('gde_escala_ultima_base', base); localStorage.setItem('gde_escala_ultimo_mes', mes); } catch (_) {}

  const uid = currentUserProfile?.id || currentUser?.id;
  if (!uid) return;
  if (currentUserProfile) { currentUserProfile.escala_ultima_base = base; currentUserProfile.escala_ultimo_mes = mes; }

  const { error } = await db.from('profiles').update({ escala_ultima_base: base, escala_ultimo_mes: mes }).eq('id', uid);
  if (error) {
    escalaMsg(`Salvei sua última base/mês só nesse navegador (localStorage) — não consegui salvar no perfil pra valer em outros dispositivos: ${error.message}. Provavelmente falta rodar o escala-perfil-ultima-tela.sql no Supabase.`, true);
  }
}

// ══════════════════════════════════════════════════════
// Montar Escala — grade manual (colaborador × dia)
//
// Só guarda o que é manual (F/K). O resto é calculado na hora:
//   J  → colaboradores_ferias (já existe, sem duplicar dado)
//   FA → 2+ F seguidos, é só um jeito de mostrar, não é status à parte
//   horário de trabalho → pontoHorarios (Horarios.xlsx, já existe)
// ══════════════════════════════════════════════════════

// Na primeira vez que uma base+mês é aberta (sem ninguém adicionado ainda),
// carrega sozinho todo mundo que tem horário planejado ali naquele mês —
// cruzando com o pontoHorarios (Horarios.xlsx já carregado). Assim o gestor
// só precisa fazer o ajuste fino (F/FA/CH), não montar a equipe do zero.
// Cargos que têm folga fixa de fim de semana (não entram na escala
// revezada automaticamente) — confirmado com o cliente. Continuam podendo
// ser adicionados manualmente pela busca, se precisar.
function escalaCargoForaDaEscalaRevezada(cargo) {
  const c = String(cargo||'').toUpperCase().trim();
  if (!c) return false;
  if (c.includes('GERENTE'))        return true;
  if (c.includes('COORDENADOR'))    return true;
  if (c.includes('ADMINISTRATIV'))  return true; // cobre "Administrativo", "Auxiliar Administrativo" etc.
  if (c.includes('ESPECIALISTA'))   return true;
  if (c.includes('ANALISTA'))       return true;
  if (/\bADM\b/.test(c))            return true; // sigla "ADM" isolada
  return false;
}

async function escalaPopularAutomaticamente(base, mes) {
  if (typeof pontoHorarios === 'undefined' || !pontoHorarios.size) return [];

  const matriculas = new Map(); // matricula -> nome
  for (const [key, h] of pontoHorarios) {
    const partes = key.split('|');
    if (partes.length !== 3) continue;
    const [filial, mat, dstr] = partes;
    if (filial !== base) continue;
    const dataPartes = dstr.split('/');
    if (dataPartes.length !== 3) continue;
    const mesDoRegistro = `${dataPartes[2]}-${dataPartes[1]}`;
    if (mesDoRegistro !== mes) continue;
    if (typeof hcIsDesligado === 'function' && hcIsDesligado(mat)) continue; // não inclui inativos
    const cargo = window.eoColabs?.get(mat)?.funcao;
    if (escalaCargoForaDaEscalaRevezada(cargo)) continue; // função fixa de fim de semana — só manual
    if (!matriculas.has(mat)) matriculas.set(mat, h.nome || window.eoColabs?.get(mat)?.nome || '');
  }
  if (!matriculas.size) return [];

  const linhas = [...matriculas.entries()].map(([matricula, nome]) => ({
    base, mes, cenario: escalaCenario(), matricula, nome,
    created_by: currentUserProfile?.id || currentUser?.id || null,
  }));

  const BATCH = 200;
  for (let i = 0; i < linhas.length; i += BATCH) {
    const { error } = await db.from('escala_colaborador').upsert(linhas.slice(i, i+BATCH), { onConflict: 'base,mes,cenario,matricula' });
    if (error) { console.warn('[escala] erro ao pré-popular:', error.message); break; }
  }

  return await escalaFetchColaboradores(base, mes, 'nome');
}

async function escalaRenderGrade(el) {
  el.innerHTML = `
    <div class="page-header"><div>
      <h1 class="page-title">${ESCALA_TITULO()}</h1>
      <p class="page-sub">Montar escala</p>
    </div></div>
    <div class="adm-empty-state">
      <i class="ti ti-loader-2" style="font-size:32px;opacity:.4;animation:spin 1s linear infinite" aria-hidden="true"></i>
      <p>Carregando...</p>
    </div>`;

  if (typeof hcEnsureData === 'function') await hcEnsureData();
  else if (typeof adhEnsureRoster === 'function') await adhEnsureRoster();
  await escalaGarantirFerias();
  if (typeof adminLoadFileOnDemand === 'function') {
    await adminLoadFileOnDemand('horarios', () => {});
  }

  const base = window._escalaBase;
  const mes  = window._escalaMes;

  // Só aqui, depois de base e mês definidos — é deles que sai o mês
  // anterior a consultar.
  await escalaCarregarHistoricoFA();

  /* As posições do dimensionamento, carregadas AQUI.

     Estavam sendo lidas só em escalaRenderDash — o dashboard —, que é
     outra função e outro caminho. A grade nunca passa por lá, então
     _escalaPosicoesDim chegava vazio e a Capacity desenhava "nenhum
     colaborador" em cima de um dimensionamento que existia no banco.
     Quem abrisse o dashboard antes via a malha; quem fosse direto do
     Gerador, não — e o sintoma dependia do caminho percorrido, que é o
     tipo de bug que não se reproduz contando o que se fez.

     A Base também carrega: é barato, e o Comparador lê deste mesmo
     lugar. */
  window._escalaPosicoesDim = await escalaPaginar(
    (de, ate) => db.from('escala_dimensionamento').select('*')
      .eq('base', base).eq('mes', mes).order('entrada').order('funcao').range(de, ate),
    'escala_dimensionamento');

  // Veio do Gerador clicando em "Escala Online": aplica os horários assim
  // que a grade abrir, sem exigir um segundo clique num menu.
  escalaAtualizarBotaoComparar();


  /* A Capacity sem dimensionamento não desenha grade. Não é teimosia: os
     horários vêm dele, e distribuir folga sobre horário errado é trabalho
     que se joga fora inteiro quando o arquivo certo chega. A Base não tem
     essa trava — ela se vira com o histórico e o mês anterior. */
  if (escalaEhCapacity()) {
    const n = await escalaDimensionamentoContagem(base, mes);
    if (n === 0 || n === -1) {
      // A tela de bloqueio precisa das bases: é por ela que se troca de
      // base, já que a grade — e o seletor que vive nela — não desenha.
      const listaBases = escalaBasesDoUsuario();
      const dim = await escalaBasesComDim(listaBases, mes);
      el.innerHTML = escalaEnxutaBloqueioHTML(base, mes, n, listaBases, dim);
      return;
    }
  }

  const [colabsIniciais, dias, { data: travaRow }] = await Promise.all([
    escalaFetchColaboradores(base, mes, 'created_at'),
    escalaFetchDias(base, mes),
    db.from('escala_trava').select('*').eq('base', base).eq('mes', mes).eq('cenario', escalaCenario()).maybeSingle(),
  ]);

  window._escalaTravada = !!travaRow?.travada;
  window._escalaTravaInfo = travaRow?.travada ? travaRow : null;

  /* ── Auto-preenchimento: só quando ninguém esvaziou de propósito ──

     A escala vazia era repovoada a partir do ponto batido, e GRAVADA no
     banco. Para um mês novo isso é conveniência; depois de "Limpar
     colaboradores", é a ação da pessoa sendo desfeita sozinha — limpar,
     recarregar, e todos de volta, sem nada dizendo por quê.

     Duas travas agora:

     1) Na Capacity, nunca. Ali o horário vem do dimensionamento, não do
        ponto — é a mesma confusão de regra entre as duas escalas que já
        fazia aparecer horário que o dimensionamento não pede.

     2) Na Base, não repovoa o que foi esvaziado de propósito. A marca
        fica no navegador: some ao adicionar alguém, e some se a pessoa
        abrir de outro computador, onde a escala volta a parecer um mês
        novo. É o limite de guardar isso sem mudar o banco, e por isso o
        aviso abaixo é explícito sobre o que acabou de acontecer. */
  let colabs = colabsIniciais || [];
  let autoPopulado = false;
  if (escalaDeveAutoPopular(base, mes, colabs.length)) {
    colabs = await escalaPopularAutomaticamente(base, mes);
    autoPopulado = colabs.length > 0;
  }
  window._escalaColabs = colabs;
  window._escalaAutoPopulado = autoPopulado;

  /* Vindo do Gerador, a Capacity abre já com a malha desenhada.

     Esta decisão ficava lá em cima, antes de os colaboradores serem
     carregados — lia _escalaColabs da PÁGINA ANTERIOR e dependia de um
     setTimeout de 400ms chegar depois do carregamento, que é torcer,
     não programar. Aqui a lista já é a deste mês.

     Aplicar os horários só faz sentido havendo gente para casar; sem
     ninguém, a tela mostra as posições vazias, que é a informação certa
     naquele momento, em vez de um erro pedindo "Preencher com Staff". */
  /* DOIS PASSOS, e não um.

     Antes, abrir pelo Gerador fazia tudo de uma vez: trazia o efetivo e
     casava os horários na mesma ação. O resultado era que a escala
     aparecia já povoada, e não havia momento nenhum em que desse para
     ver o dimensionamento sozinho — era preciso acreditar que os
     horários na tela eram os do arquivo, sem poder conferir.

     Agora o primeiro passo é só o espelho: a grade desenha as posições
     que o dimensionamento pede, todas vazias, cada uma com o seu
     horário. É o retrato do arquivo, e não custa nada — as posições já
     são lidas para montar a grade, nenhuma escrita acontece aqui.

     O segundo passo é o botão "Alocar staff nos horários", que traz as
     pessoas. Separando, dá para comparar o espelho com o arquivo antes
     de qualquer pessoa entrar, que é exatamente a conferência que não
     existia. */
  if (window._escalaAplicarDimAoAbrir && escalaEhCapacity()) {
    window._escalaAplicarDimAoAbrir = false;
    window._escalaEspelhouAgora = true;      // só para a faixa da primeira vez
  }
  window._escalaDias = new Map((dias||[]).map(d => [`${d.matricula}|${d.dia}`, d]));

  const [ano0] = mes.split('-').map(Number);
  const { data: feriadosBase } = await db.from('escala_feriado').select('*').eq('base', base);
  window._escalaFeriados = new Map();
  escalaFeriadosNacionais(ano0).forEach(f => window._escalaFeriados.set(f.data, { nome: f.nome, tipo: 'nacional' }));
  (feriadosBase || []).forEach(f => window._escalaFeriados.set(f.data, { nome: f.nome, tipo: f.tipo }));

  // Demanda de pessoal por dia — reaproveita o motor da Parte 2 (parâmetros
  // de solo × malha de voos real). Isso alimenta a linha "NECESSÁRIO" no
  // topo da grade e a geração automática de folgas.
  const [ano, mesNum] = mes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();
  const mesInicioStr = `${mes}-01`;
  const mesFimStr = `${mes}-${String(diasNoMes).padStart(2,'0')}`;

  const { data: paramRows } = await db.from('escala_parametro_solo')
    .select('*').in('base', [base, '']).eq('ativo', true);
  const parametrosEfetivos = escalaMesclarParametros(paramRows || [], base);

  const voosRows = await escalaFetchMalha(base, mesInicioStr, mesFimStr, 'data,tipo,cia,hora_chegada,hora_saida');

  window._escalaDemandaPorDia = null;
  const voosPorDia = new Array(diasNoMes).fill(0);
  (voosRows||[]).forEach(v => { const d = parseInt(v.data.slice(8,10),10); if (d>=1 && d<=diasNoMes) voosPorDia[d-1]++; });
  window._escalaVoosPorDia = voosPorDia;

  if (parametrosEfetivos.length && voosRows?.length) {
    const voosPorDiaMap = new Map();
    voosRows.forEach(v => {
      const dia = parseInt(v.data.slice(8,10), 10);
      if (!voosPorDiaMap.has(dia)) voosPorDiaMap.set(dia, []);
      voosPorDiaMap.get(dia).push(v);
    });
    window._escalaDemandaPorDia = new Map();
    for (const [dia, voosDoDia] of voosPorDiaMap) {
      window._escalaDemandaPorDia.set(dia, escalaDemandaDoDia(voosDoDia, parametrosEfetivos));
    }
  }

  escalaGradeRenderShell(el, ano, mesNum, diasNoMes);

  /* Chegando do Gerador com a escala JÁ povoada, a faixa dos dois passos
     não aparece — ela só existe na escala vazia. E aí fica a armadilha:
     os horários na tela são os da alocação ANTERIOR, não os do
     dimensionamento que acabou de subir. Parecem o espelho e não são.
     Dizer isso é mais honesto do que deixar a pessoa comparar com o
     arquivo errado. */
  if (window._escalaEspelhouAgora) {
    window._escalaEspelhouAgora = false;
    const colabsAgora = window._escalaColabs || [];
    if (colabsAgora.length) {
      let posicoes = 0;
      for (const [, g] of escalaMalhaDoDimensionamento()) for (const [, h] of g) posicoes += h.pedido;
      escalaMsg(`Dimensionamento lido: ${posicoes} posição(ões). Os horários na tela ainda são os da alocação `
        + `anterior — use "Alocar staff nos horários" para recasar, ou "Limpar colaboradores" para ver o espelho limpo.`);
    }
  }
}

// ── Travar/destravar a escala ──────────────────────────
// Só Gerente, Coordenador ou Admin podem travar/destravar — confirmado com
// o cliente. Enquanto travada, bloqueia TUDO que edita (folgas, adicionar/
// remover colaborador, horário) — quem tem permissão precisa destravar de
// propósito antes de editar, não dá pra editar "sem querer" com a escala
// fechada.
function escalaPodeTravar() {
  const role = currentUserProfile?.role;
  return role === 'admin' || role === 'gerente' || role === 'coordenador';
}

function escalaVerificarTravada() {
  if (window._escalaTravada) {
    escalaMsg('Essa escala está travada — destrave pra poder editar.', true);
    return true;
  }
  return false;
}

async function escalaAlternarTrava() {
  if (!escalaPodeTravar()) { escalaMsg('Só Gerente, Coordenador ou Admin podem travar/destravar a escala.', true); return; }

  const base = window._escalaBase, mes = window._escalaMes;
  const travarAgora = !window._escalaTravada;

  const confirmMsg = travarAgora
    ? 'Travar essa escala? Ninguém vai poder editar folgas, adicionar/remover colaborador ou mudar horário até destravar.'
    : 'Destravar essa escala pra edição?';
  if (!confirm(confirmMsg)) return;

  const payload = {
    base, mes, cenario: escalaCenario(), travada: travarAgora,
    travada_por: travarAgora ? (currentUserProfile?.id || currentUser?.id || null) : null,
    travada_por_nome: travarAgora ? (currentUserProfile?.nome || currentUser?.email || null) : null,
    travada_em: travarAgora ? new Date() : null,
  };
  const { error } = await db.from('escala_trava').upsert(payload, { onConflict: 'base,mes,cenario' });
  if (error) { escalaMsg(`Erro ao ${travarAgora ? 'travar' : 'destravar'}: ` + error.message, true); return; }

  escalaMsg(travarAgora ? 'Escala travada.' : 'Escala destravada — já pode editar.');
  escalaRenderGrade(document.getElementById('page-content'));
}

function escalaGradeRenderShell(el, ano, mesNum, diasNoMes) {
  const base = window._escalaBase;
  const mes  = window._escalaMes;
  const role = currentUserProfile?.role;
  const myBases = (currentUserProfile?.bases || []).filter(b => b !== '*');
  const isAdmin = role === 'admin';
  const bases = escalaBasesDoUsuario();

  const travada = !!window._escalaTravada;
  const podeTravar = escalaPodeTravar();
  const dis = travada ? 'disabled' : '';

  const travaBtnHTML = podeTravar
    ? `<button class="adh-refresh-btn" style="${travada?'background:#fc8181;color:#1a0b0b;border:none;font-weight:600':''}" onclick="escalaAlternarTrava()">${escalaIcone(travada?'lock':'unlock')}${travada?'Destravar escala':'Travar escala'}</button>`
    : (travada ? `<span class="adh-base-badge" style="color:#fc8181;border-color:rgba(252,129,129,.35)">${escalaIcone('lock')}Escala travada</span>` : '');

  el.classList.add('pc-flex');
  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${ESCALA_TITULO()}</h1>
        <p class="page-sub">Montar escala · ${base} · ${typeof adhMonthLabel==='function'?adhMonthLabel(mes):mes} · <span id="escala-contador-colabs" style="color:var(--text-primary);font-weight:600">${(window._escalaColabs||[]).length} colaborador${(window._escalaColabs||[]).length===1?'':'es'}</span></p>
        <p id="escala-save-indicator" style="font-size:11px;margin:4px 0 0;color:var(--text-muted)">Nenhuma alteração ainda</p>
        <p id="escala-fora-cadastro" style="font-size:11px;margin:4px 0 0;display:none"></p>
        <p id="escala-saidas-divergentes" style="font-size:11px;margin:4px 0 0;display:none"></p>
        <p id="escala-avisos-regras" style="font-size:11px;margin:4px 0 0;display:none"></p>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        ${bases.length>1
          ? `<select class="adh-month-select" onchange="escalaSetBase(this.value)">${bases.map(b=>`<option value="${b}" ${b===base?'selected':''}>${b}</option>`).join('')}</select>`
          : `<span class="adh-base-badge">${base||'—'}</span>`}
        <select class="adh-month-select" onchange="escalaSetMes(this.value)">${escalaMesOptionsHTML(mes)}</select>
        <!-- O seletor de cenário saiu: agora cada escala tem a sua porta no
             menu lateral, e um seletor que contradiz o nome da página é um
             jeito garantido de alguém editar a escala errada sem perceber.
             O que fica é a etiqueta, dizendo em qual delas você está. -->
        <span class="escala-cenario-tag"
          style="border-color:${escalaCenarioInfo().cor}66;color:${escalaCenarioInfo().cor}"
          title="${escalaEscapeAttr(escalaCenarioInfo().descricao)}">${escalaEscapeAttr(ESCALA_TITULO())}</span>
        <button class="adh-refresh-btn" id="escala-btn-comparar" style="display:none;border-color:#9f7aea66;color:#b794f4"
          onclick="escalaIrParaComparador()"
          title="Compara a escala Planejada com a Dimensionada — cobertura por dia, distribuição por turno e quem muda de horário">
          ${escalaIcone('barChart')}Comparar escalas
        </button>
        <button class="adh-refresh-btn" onclick="escalaCompararCenarios()"
          title="Compara a escala Planejada com a Dimensionada — cobertura por dia, efetivo por turno e quem mudou de horário">
          ${escalaIcone('barChart')}Comparar
        </button>
        <button class="adh-refresh-btn" style="background:var(--blue);color:#0b0f1a;border:none;font-weight:600" onclick="escalaToggleVoosPanel()">${escalaIcone('plane')}Voos &amp; demanda</button>
        ${travaBtnHTML}
      </div>
    </div>

    <div id="escala-voos-panel" style="display:none;margin-bottom:16px"></div>

    ${travada ? `
    <div class="escala-nota escala-nota-trava" style="font-size:11.5px;color:#fc8181;background:rgba(252,129,129,.08);border:1px solid rgba(252,129,129,.25);border-radius:8px;padding:8px 14px;margin-bottom:14px">
      ${escalaIcone('lock')}Escala travada${window._escalaTravaInfo?.travada_por_nome ? ` por ${window._escalaTravaInfo.travada_por_nome}` : ''}${window._escalaTravaInfo?.travada_em ? ` em ${new Date(window._escalaTravaInfo.travada_em).toLocaleString('pt-BR')}` : ''} — ninguém pode editar folgas, colaboradores ou horário até destravar.
    </div>` : ''}

    ${window._escalaAutoPopulado ? `
    <div class="escala-nota" style="font-size:11.5px;color:#5fa87a;background:rgba(95,168,122,.08);border:1px solid rgba(95,168,122,.25);border-radius:8px;padding:8px 14px;margin-bottom:14px">
      ${escalaIcone('check')}${(window._escalaColabs||[]).length} colaborador(es) carregados automaticamente, cruzando com o horário planejado (ponto) dessa base nesse mês. Use a busca abaixo só se faltar alguém, ou o ✕ na linha se alguém não devia estar aqui.
    </div>` : ''}

    ${escalaFaixaMiniHTML(dis, bases, mes, base)}

    <div class="hc-panel escala-ferr" id="escala-ferramentas" style="margin-bottom:16px">
      <!-- Cabeçalho do menu: diz o que é e oferece a saída. Clicar fora e
           o Esc continuam fechando, mas nenhum dos dois é visível — e um
           menu que cobre a grade precisa mostrar como sair dele. -->
      <div class="escala-ferr-topo">
        <span class="escala-ferr-topo-tit">Ferramentas da escala</span>
        <button type="button" class="escala-ferr-fechar" onclick="escalaToggleMenuFerramentas(false)"
          aria-label="Fechar as ferramentas" title="Fechar (Esc)">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding-bottom:2px">
        <div style="position:relative;flex:1 1 240px;min-width:200px;max-width:320px">
          <input id="escala-busca" class="adh-search-input" ${dis} style="width:100%;box-sizing:border-box;padding:9px 12px;background:var(--bg-hover);border:1px solid var(--border-strong);border-radius:8px;color:var(--text-primary)"
            oninput="escalaBuscarColab(this.value)" placeholder="Buscar por matrícula ou nome pra adicionar...">
          <div id="escala-busca-resultados" class="escala-busca-resultados" style="display:none"></div>
        </div>

        <button class="adh-refresh-btn" ${dis} style="background:var(--blue);color:#0b0f1a;border:none;font-weight:600" onclick="escalaGerarFolgasAuto()">${escalaIcone('zap')}Gerar folgas automáticas</button>
        ${escalaEhCapacity()
          ? `<button class="adh-refresh-btn" ${dis} onclick="escalaAlocarStaffNosHorarios()"
               style="background:var(--blue);color:#0b0f1a;border:none;font-weight:600"
               title="Traz o efetivo da base e aloca cada pessoa no horário mais próximo do que o dimensionamento pede, de uma vez"
               >${escalaIcone('userPlus')}Alocar staff nos horários</button>` : ''}
        ${escalaEhCapacity() ? '' : `<button class="adh-refresh-btn" ${dis} onclick="escalaPreencherTodoStaff()">${escalaIcone('users')}Preencher com Staff</button>`}
        <button class="adh-refresh-btn" ${dis} onclick="escalaPreencherHorarioMesAnterior()">${escalaIcone('calclock')}Horário do mês anterior</button>
        ${escalaCenario() !== 'planejada' ? `
        <button class="adh-refresh-btn" ${dis} style="background:${escalaCenarioInfo().cor}24;border-color:${escalaCenarioInfo().cor}73;color:${escalaCenarioInfo().cor};font-weight:600"
          onclick="escalaAplicarDimensionamento()"
          title="Puxa os horários e as cargas do dimensionamento salvo no Gerador para esta escala">
          ${escalaIcone('zap')}Aplicar horário Dimensionamento
        </button>` : ''}
        <!-- O botão "Aplicar horário Dimensionamento" aparecia duas vezes,
             com o mesmo onclick e textos de ajuda diferentes. Ficou um. -->
        <button id="escala-btn-remover-sel" class="adh-refresh-btn" ${dis} style="color:#fc8181;display:none" onclick="escalaRemoverSelecionados()">${escalaIcone('trash')}Remover selecionados (0)</button>

        <div style="flex:1 1 auto"></div>

        ${escalaBtnAgruparHTML()}
        ${escalaBtnColunasHTML()}

        <button class="adh-refresh-btn escala-btn-recolher" onclick="escalaToggleFerramentas()"
          title="Recolhe este painel e a legenda — sobra espaço pra grade em monitor pequeno">${escalaIconeSolto('chevronDown', 12)}Recolher</button>

        <!-- O "Mais ações" era um <div> absoluto dentro deste painel, que
             rola. Container com overflow RECORTA filho absoluto: o menu
             abria cortado na borda de baixo e ainda somava altura rolável,
             que era o painel "bugando". Com a largura inteira disponível,
             esconder 12 ações atrás de um botão deixou de fazer sentido —
             elas descem como seção, todas à vista de uma vez. -->
        <input type="file" id="escala-cursos-input" ${dis} accept=".xlsx,.xls" style="display:none" onchange="escalaImportarCursos(this)">
        <input type="file" id="escala-import-input" ${dis} accept=".xlsx,.xls" style="display:none" onchange="escalaImportarEscalaExcel(this)">
        <input type="file" id="escala-import-preenchida" ${dis} accept=".xlsx" style="display:none" onchange="escalaImportarPreenchida(this)">
      </div>
      <div id="escala-grupo-organizacao" style="display:flex;gap:16px;align-items:flex-end;flex-wrap:wrap;margin-top:10px;padding-bottom:2px">
        <div style="position:relative">
          <!-- Eram dois passos: escolher "Escolher grupos..." no select e só
               então ver as caixas. O select oferecia três presets, dos quais
               um ("Só Supervisores e Líderes") decidia por quem usa o que
               interessa. Com o menu em largura inteira não falta espaço para
               mostrar os grupos de uma vez.

               E a lista agora sai do mês carregado, não da constante: um
               grupo sem ninguém em novembro só ocupava espaço e dava a
               entender que havia gente escondida por filtro. -->
          <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Mostrar grupos</label>
          <div id="escala-grupos-painel" class="escala-grupos-painel">
            ${escalaCaixasDeGrupo()}
          </div>
        </div>
        <!-- Ordenar já existia, mas só clicando no cabeçalho da grade
             completa — e a grade enxuta, que é a que se usa, não tem esses
             cabeçalhos clicáveis. Daí os horários parecerem embaralhados
             dentro de cada bloco: ninguém tinha onde pedir outra ordem.
             Aqui está o mesmo mecanismo, acessível de onde se olha. -->
        <div>
          <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Agrupar por</label>
          <select class="adh-month-select" onchange="escalaSetAgrupamento(this.value)"
            title="Por função responde 'tenho ASG suficiente?'. Por turno responde 'tenho gente bastante na madrugada do dia 14?'">
            <option value="funcao" ${escalaAgrupamento() === 'funcao' ? 'selected' : ''}>Função</option>
            <option value="turno" ${escalaAgrupamento() === 'turno' ? 'selected' : ''}>Turno (pelo horário)</option>
            ${escalaEhCapacity()
              ? `<option value="setor" ${escalaAgrupamento() === 'setor' ? 'selected' : ''}>Setor (do dimensionamento)</option>`
              : ''}
          </select>
        </div>
        <div>
          <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Organizar por</label>
          <select class="adh-month-select" onchange="escalaSetOrdemColuna(this.value)"
            title="Ordena a lista dentro de cada bloco. 'Automático' volta ao padrão: função, depois horário, depois nome.">
            ${ESCALA_ORDENACOES.map(o => `<option value="${o.valor}" ${escalaOrdemColunaAtual()===o.valor?'selected':''}>${o.label}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Ordem</label>
          <select class="adh-month-select" id="escala-ordem-direcao" onchange="escalaSetOrdemDirecao(this.value)"
            ${escalaOrdemColunaAtual() ? '' : 'disabled title="Escolha um critério em Organizar por"'}>
            <option value="asc" ${window._escalaOrdemDirecao!=='desc'?'selected':''}>Do menor para o maior</option>
            <option value="desc" ${window._escalaOrdemDirecao==='desc'?'selected':''}>Do maior para o menor</option>
          </select>
        </div>
        <div>
          <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Dividir grupo por</label>
          <select class="adh-month-select" onchange="escalaSetCriterioSubBloco(this.value)" title="Como quebrar cada grupo de função em sub-blocos — cada sub-bloco ganha a própria contagem de gente por dia">
            ${escalaCriteriosSubBlocoDisponiveis().map(c => `<option value="${c.valor}" ${escalaCriterioSubBloco()===c.valor?'selected':''} title="${c.dica}">${c.label}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Blocos</label>
          <select class="adh-month-select" onchange="escalaSetBlocosRecolhidos(this.value)">
            <option value="__expandido__" ${!window._escalaBlocosRecolhidos?'selected':''}>Expandido</option>
            <option value="__recolhido__" ${window._escalaBlocosRecolhidos?'selected':''}>Recolhido (só cabeçalho e total)</option>
          </select>
        </div>
        <!-- Havia DOIS seletores "Situação" lado a lado, os dois chamando
             escalaSetFiltroSituacao: um com a lista escrita à mão (6 opções)
             e outro vindo de ESCALA_FILTROS_SITUACAO (8). Ficou o da lista,
             que é a completa — o outro escondia duas opções e ainda ocupava
             espaço repetindo o mesmo controle. -->
        <div>
          <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Situação</label>
          <select class="adh-month-select" onchange="escalaSetFiltroSituacao(this.value)" title="Mostra só quem está na situação escolhida — os sub-blocos e as contagens acompanham o filtro">
            ${ESCALA_FILTROS_SITUACAO.map(f => `<option value="${f.valor}" ${(window._escalaFiltroSituacao||'todos')===f.valor?'selected':''}>${f.label}</option>`).join('')}
          </select>
        </div>
        ${escalaFiltroDiaHTML(ano, mesNum, diasNoMes)}
        ${escalaEhCapacity() ? `<div>
          <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Coluna Grupo</label>
          <select class="adh-month-select" onchange="escalaSetColunaGrupo(this.value)"
            title="O local que o dimensionamento pede para cada posição: triagem, interline, TPS3, OOG…">
            <option value="1" ${escalaMostrarColunaGrupo() ? 'selected' : ''}>Mostrar</option>
            <option value="0" ${escalaMostrarColunaGrupo() ? '' : 'selected'}>Ocultar</option>
          </select>
        </div>` : ''}
        <div>
          <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Regime de folgas</label>
          <select class="adh-month-select" onchange="escalaSetRegimeFolgas(this.value)"
            title="5x2 usa o mesmo motor que distribui as folgas do Excel exportado; 6x1 usa o gerador desta tela, pelo teto de horas da CH">
            <option value="5x2" ${escalaRegimeSalvo() === '5x2' ? 'selected' : ''}>5x2 — 2 folgas por semana</option>
            <option value="5x2c" ${escalaRegimeSalvo() === '5x2c' ? 'selected' : ''}>5x2 — com folga conjugada</option>
            <option value="6x1" ${escalaRegimeSalvo() === '6x1' ? 'selected' : ''}>6x1 — pelo teto da CH</option>
          </select>
        </div>
        <div>
          <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Piso de cobertura</label>
          <select class="adh-month-select" onchange="escalaSetFatorPiso(this.value)"
            title="Quanto do efetivo sustentável precisa estar de pé mesmo no dia mais fraco de cada grupo+turno. Mais alto protege a operação e gera menos folgas; mais baixo libera folgas mas aperta a cobertura.">
            <option value="0.95" ${escalaFatorPiso()===0.95?'selected':''}>Rígido (95%)</option>
            <option value="0.85" ${escalaFatorPiso()===0.85?'selected':''}>Equilibrado (85%)</option>
            <option value="0.75" ${escalaFatorPiso()===0.75?'selected':''}>Flexível (75%)</option>
          </select>
        </div>
        <div>
          <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Sensibilidade à malha</label>
          <select class="adh-month-select" onchange="escalaSetAmortecimentoDemanda(this.value)"
            title="Quanto da variação de voos é repassada pro efetivo. A malha oscila mais que a necessidade de gente, porque parte do trabalho é fixa. Alto = a escala segue a curva de voos de perto; baixo = efetivo mais estável.">
            <option value="0.6" ${escalaAmortecimentoDemanda()===0.6?'selected':''}>Alta (segue a malha)</option>
            <option value="0.35" ${escalaAmortecimentoDemanda()===0.35?'selected':''}>Média (recomendado)</option>
            <option value="0.15" ${escalaAmortecimentoDemanda()===0.15?'selected':''}>Baixa (efetivo estável)</option>
          </select>
        </div>
        <div>
          <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Densidade</label>
          <select class="adh-month-select" onchange="escalaSetDensidade(this.value)">
            <option value="confortavel" ${window._escalaDensidade!=='compacto'?'selected':''}>Confortável</option>
            <option value="compacto" ${window._escalaDensidade==='compacto'?'selected':''}>Compacto (cabe mais na tela)</option>
          </select>
        </div>
      </div>
      <div class="escala-ferr-acoes">
        ${escalaBlocoAcoes('Exportar', [
          escalaAcaoItem('sheet', 'Baixar Excel da escala', 'escalaExportarExcel()'),
          /* Só na Capacity: as posições vêm do dimensionamento, e a
             Escala Base não tem dimensionamento para espelhar. */
          ...(escalaEhCapacity()
            ? [escalaAcaoItem('userPlus', 'Exportar para preencher no Excel', 'escalaExportarParaPreencher()'),
               escalaAcaoItem('upload', 'Importar a escala preenchida',
                 `document.getElementById('escala-import-preenchida').click()`, travada)]
            : []),
          escalaAcaoItem('upload', 'Importar escala do Excel', `document.getElementById('escala-import-input').click()`, travada),
          escalaAcaoItem('printer', 'Imprimir / PDF', 'escalaImprimir()'),
          escalaAcaoItem('fileExport', 'Exportar para o sistema do DP', 'escalaExportarDP()'),
        ])}
        ${escalaBlocoAcoes('Horários e férias', [
          escalaAcaoItem('clock', 'Recalcular saídas pela CH', 'escalaRecalcularSaidas()', travada),
          escalaAcaoItem('history', 'Recarregar férias do sistema', 'escalaRecarregarFerias()'),
          escalaAcaoItem('alert', 'Diagnosticar férias do mês', 'escalaDiagnosticoFerias()'),
        ])}
        ${escalaBlocoAcoes('Cursos e feriados', [
          escalaAcaoItem('download', 'Baixar modelo de cursos', 'escalaBaixarModeloCursos()'),
          escalaAcaoItem('upload', 'Importar cursos (.xlsx)', `document.getElementById('escala-cursos-input').click()`, travada),
          escalaAcaoItem('calendarPlus', 'Adicionar feriado dessa base', 'escalaAdicionarFeriado()', travada),
        ])}
        ${escalaBlocoAcoes('Organização e limpeza', [
          escalaAcaoItem('check', 'Conferir escala', 'escalaAbrirConferencia()'),
          escalaAcaoItem('sort', 'Ordenar automático', 'escalaLimparOrdemManual()', travada),
          escalaAcaoItem('trash', 'Limpar folgas e status', 'escalaLimparStatus()', travada, true),
          escalaAcaoItem('trash', 'Limpar colaboradores', 'escalaLimparColaboradores()', travada, true),
          ...(escalaEhCapacity()
            ? [escalaAcaoItem('trash', 'Limpar dimensionamento do mês', 'escalaLimparDimensionamento()', travada, true)]
            : []),
        ])}
      </div>
      <div id="escala-status-msg" style="font-size:11px;color:var(--text-muted);margin-top:8px;min-height:14px"></div>

      <!-- Rodapé: o Aplicar. Cada caixa de grupo marcada remontava a grade
           na hora, e com 289 pessoas isso trava a tela a cada clique. Agora
           a escolha se acumula e sai de uma vez. -->
      <div class="escala-ferr-rodape">
        <span class="aviso" id="escala-ferr-pendente"></span>
        <button type="button" class="adh-refresh-btn" onclick="escalaToggleMenuFerramentas(false)">Fechar</button>
        <button type="button" class="adh-refresh-btn" id="escala-ferr-aplicar"
          style="background:var(--blue);color:#0b0f1a;border:none;font-weight:600"
          onclick="escalaAplicarFiltrosMenu()">${escalaIcone('check')}Aplicar</button>
      </div>
    </div>

    <div class="hc-panel escala-fill" style="display:flex;flex-direction:column;min-height:0">
      <div id="escala-legenda-linha" style="display:flex;gap:14px;margin-bottom:12px;font-size:11px;color:var(--text-secondary);flex-wrap:wrap;flex-shrink:0">
        ${escalaLegendaItensHTML()}
        <span style="color:var(--text-muted)">clique numa célula vazia ou de trabalho pra marcar F/J/K/C/A · fim de semana e feriado ficam destacados nas colunas · <span style="color:#f6ad55">laranja</span>/<span style="color:#fc8181">vermelho</span> na linha "Trabalhando no dia" = bem abaixo da média do mês</span>
      </div>
      <div id="escala-grade-wrap" class="${window._escalaDensidade==='compacto'?'escala-compacto':''}" style="flex:1;min-height:120px;overflow:auto;border-radius:8px;background:var(--bg-app)">${escalaGradeTabelaHTML(ano, mesNum, diasNoMes)}</div>
    </div>
  `;
  escalaAplicarEstadoFerramentas();
  escalaAjustarStickyOffset();
}

function escalaGradeAtualiza() {
  const [ano, mesNum] = window._escalaMes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();
  const wrap = document.getElementById('escala-grade-wrap');
  // Guarda e devolve a rolagem: trocar o innerHTML zera scrollTop/scrollLeft,
  // e como isso roda a cada tecla digitada, a grade voltava pro canto
  // superior esquerdo toda vez que alguém marcava uma folga no meio do mês.
  // Se a grade acabou de sair de um estado de loading, a rolagem atual é 0 —
  // vale a que foi guardada antes da troca.
  const guardado = window._escalaScrollGuardado;
  const sl = guardado ? guardado.left : (wrap?.scrollLeft || 0);
  const st = guardado ? guardado.top  : (wrap?.scrollTop  || 0);
  window._escalaScrollGuardado = null;
  if (wrap) wrap.innerHTML = escalaGradeTabelaHTML(ano, mesNum, diasNoMes);
  if (wrap) { wrap.scrollLeft = sl; wrap.scrollTop = st; }
  const contador = document.getElementById('escala-contador-colabs');
  if (contador) {
    const n = (window._escalaColabs||[]).length;
    contador.textContent = `${n} colaborador${n===1?'':'es'}`;
  }
  escalaAtualizarChips();
  escalaAjustarStickyOffset();
  escalaRestaurarSelecaoVisual();

  // Aviso de saidas divergentes: a grade ja mostra o valor certo, mas o
  // banco ainda tem o antigo, e e ele que vai pro Excel e pras outras telas.
  const div = (window._escalaSaidasDivergentes || []).length;
  const avisoSaida = document.getElementById('escala-saidas-divergentes');
  if (avisoSaida) {
    avisoSaida.style.display = div ? 'flex' : 'none';
    avisoSaida.style.alignItems = 'center';
    avisoSaida.style.gap = '5px';
    avisoSaida.style.color = 'var(--amber)';
    avisoSaida.innerHTML = div
      ? `${escalaIconeSolto('alert', 12)}${div} saida(s) gravadas no banco divergem do calculo pela CH — a grade ja mostra o valor certo. Use "Recalcular saidas pela CH" em Mais acoes pra gravar.`
      : '';
  }

  // Auditoria das regras roda a cada redesenho — pega tanto o que o gerador
  // fez quanto o que alguém digitou na mão logo depois.
  try {
    const [a, m] = window._escalaMes.split('-').map(Number);
    escalaRenderAvisos(escalaAuditarRegras(a, m, new Date(a, m, 0).getDate()));
  } catch (e) { console.warn('[escala/auditoria]', e.message); }

  const fora = escalaContarForaCadastro();
  const aviso = document.getElementById('escala-fora-cadastro');
  if (aviso) {
    aviso.style.display = fora ? 'flex' : 'none';
    aviso.style.alignItems = 'center';
    aviso.style.gap = '5px';
    aviso.style.color = 'var(--amber)';
    aviso.innerHTML = fora
      ? `${escalaIconeSolto('alert', 12)}${fora} colaborador${fora===1?'':'es'} fora do cadastro do RH nesta escala — precisa${fora===1?'':'m'} de regularização.`
      : '';
  }
}

// Mede a altura de verdade do cabeçalho (varia um pouco conforme zoom/fonte
// do navegador) e grava numa variável CSS — assim a 2ª linha grudada
// ("Trabalhando no dia") encosta certinho embaixo do cabeçalho, sem
// depender de eu adivinhar um valor fixo em pixel.
function escalaAjustarStickyOffset() {
  const wrap = document.getElementById('escala-grade-wrap');
  const thead = wrap?.querySelector('thead tr');
  if (!wrap || !thead) return;
  const altura = thead.getBoundingClientRect().height;
  if (altura > 0) wrap.style.setProperty('--escala-thead-h', `${Math.round(altura)}px`);

  // O bloco fixo é uma pilha: cabeçalho → "Trabalhando no dia" → "Pico da
  // malha" → linha de cadastro. Cada uma precisa saber a altura acumulada
  // de todas as anteriores, senão elas se sobrepõem — que era exatamente o
  // efeito de "barrinha passando por baixo" ao rolar a grade.
  let topo = Math.round(altura);
  const linhaTrab = wrap.querySelector('tr.escala-linha-trabalhando');
  if (linhaTrab) topo += Math.round(linhaTrab.getBoundingClientRect().height);
  wrap.style.setProperty('--escala-topo-pico', `${topo}px`);

  const linhaPico = wrap.querySelector('tr.escala-linha-pico');
  if (linhaPico) topo += Math.round(linhaPico.getBoundingClientRect().height);
  wrap.style.setProperty('--escala-topo-add', `${topo}px`);
}

// A altura do cabeçalho muda com o zoom do navegador e com a troca de
// densidade, então remede também no resize — antes só rodava no render e a
// linha "Trabalhando no dia" descolava do cabeçalho depois de qualquer
// ajuste de janela.
if (!window._escalaResizeRegistrado) {
  window._escalaResizeRegistrado = true;
  let t = null;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(escalaAjustarStickyOffset, 120);
  });
}

const ESCALA_DIAS_SEMANA = ['dom','seg','ter','qua','qui','sex','sáb'];

// Descobre se um dia cai dentro de QUALQUER período de férias do
// colaborador. Antes olhava window.eoFerias, que o hcEnsureData monta
// guardando só UM período por matrícula (o de data_fim mais recente) — quem
// tinha férias em outubro e outro período em dezembro simplesmente não
// aparecia de férias em outubro. A lista completa já vinha carregada em
// window.eoFeriasAll e não era usada aqui.
// Normaliza matrícula pra comparar: o cadastro de férias pode vir com a
// matrícula como número (perde o zero à esquerda) enquanto a escala guarda
// texto — "0160590" e "160590" são a mesma pessoa e precisam bater.
function escalaNormMatricula(v) {
  return String(v ?? '').trim().replace(/^0+/, '');
}

/* Normaliza nome de pessoa para comparar com o cadastro: maiúsculas,
   sem acento e sem espaço repetido. "José  da Silva" digitado na
   planilha e "JOSE DA SILVA" no cadastro são a mesma pessoa, e é por
   essa comparação que a importação do Excel descobre a matrícula de
   quem foi escrito só pelo nome. */
function escalaNormNomePessoa(v) {
  return String(v ?? '').trim().toUpperCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ');
}

// Normaliza data pra 'YYYY-MM-DD'. A coluna pode vir como date puro
// ('2026-09-01'), como timestamp ('2026-09-01T00:00:00+00:00') ou já como
// objeto Date, dependendo de como o arquivo foi importado. Comparar string
// crua nesses três formatos dá resultado diferente, e o sintoma é
// exatamente "só algumas férias aparecem".
function escalaNormData(v) {
  if (!v) return null;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  const t = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(t)) return t.slice(0, 10);
  // dd/mm/aaaa — formato que sai do Excel quando a coluna é texto
  const br = t.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (br) return `${br[3]}-${br[2]}-${br[1]}`;
  return null;
}

function escalaPeriodosDeFerias(matricula) {
  const alvo = escalaNormMatricula(matricula);
  const bruto = (Array.isArray(window.eoFeriasAll) && window.eoFeriasAll.length)
    ? window.eoFeriasAll
    : (() => { const u = window.eoFerias?.get(matricula); return u ? [u] : []; })();

  return bruto
    .filter(r => escalaNormMatricula(r.matricula) === alvo)
    .map(r => ({ inicio: escalaNormData(r.data_inicio), fim: escalaNormData(r.data_fim), bruto: r }))
    .filter(r => r.inicio && r.fim);
}

function escalaEstaDeFerias(matricula, ano, mesNum, dia) {
  // Exceção lançada nesta escala ("trabalha mesmo constando férias") tem
  // prioridade — o cadastro do RH continua intacto, só esta base+mês
  // ignora o período naquele dia.
  if (window._escalaDias?.get(`${matricula}|${dia}`)?.status === 'T') return false;
  const alvo = `${ano}-${String(mesNum).padStart(2,'0')}-${String(dia).padStart(2,'0')}`;
  return escalaPeriodosDeFerias(matricula).some(f => alvo >= f.inicio && alvo <= f.fim);
}

function escalaHorarioPlanejado(base, matricula, ano, mesNum, dia) {
  if (typeof pontoHorarios === 'undefined') return null;
  const dstr = `${String(dia).padStart(2,'0')}/${String(mesNum).padStart(2,'0')}/${ano}`;
  const key = `${base}|${matricula}|${dstr}`;
  const h = pontoHorarios.get(key);
  if (!h || !h.ent1) return null;
  return h.sai1 ? `${h.ent1}-${h.sai1}` : h.ent1;
}

// Horário fixo do colaborador nesse mês: o horário mais frequente entre os
// dias de trabalho dele. Com isso a grade só precisa mostrar o horário nos
// dias que FOGEM do normal — o resto fica limpo.
// Horário mais frequente do colaborador no mês (moda) — usado pras colunas
// fixas de Entrada/Saída/Horário/Setor da tabela.
function escalaHorarioFixoDoColab(matricula, ano, mesNum, diasNoMes) {
  const base = window._escalaBase;
  const contagem = new Map();
  for (let d = 1; d <= diasNoMes; d++) {
    const h = escalaHorarioPlanejado(base, matricula, ano, mesNum, d);
    if (!h) continue;
    contagem.set(h, (contagem.get(h)||0) + 1);
  }
  let melhor = null, melhorN = 0;
  for (const [h, n] of contagem) { if (n > melhorN) { melhor = h; melhorN = n; } }
  return melhor;
}

// Horário de entrada "efetivo" de um colaborador — manual se tiver, senão o
// mais frequente do ponto batido no mês. Usado em vários lugares (grade,
// ordenação simples, ordenação agrupada, ordenar por coluna) — extraído
// aqui uma vez só pra não ter 4 cópias levemente diferentes se um dia
// precisar mudar a regra.
/* ══════════════════════════════════════════════════════
   Na Capacity, o ponto batido NÃO vale como horário

   As duas escalas têm regras diferentes, e era essa a razão de existirem
   separadas: a Base puxa o horário que a pessoa vem batendo (a moda do
   ponto no mês) ou o do mês anterior; a Capacity puxa EXATAMENTE o que o
   dimensionamento pede.

   O fallback para o ponto estava em quatro lugares, sem olhar o cenário.
   Resultado: quem recebia posição do dimensionamento aparecia com o
   horário certo, e quem não recebia aparecia com o horário do ponto — na
   mesma tela, sem nada distinguindo um do outro. Era por isso que a
   Capacity mostrava 00:00, 06:00 e 17:00, que não existem no
   dimensionamento, misturados com 07:00 e 12:30, que existem.

   Agora, na Capacity, quem não tem posição não tem horário: fica em
   branco e entra na conta de "sem horário", que é a verdade — e é a
   informação que interessa, porque é a distância entre a malha e o
   efetivo. */
const escalaPontoValeComoHorario = () => !escalaEhCapacity();

/* Na Capacity, um horário só EXISTE se o dimensionamento o pede.

   Esta é a regra que faltava, e é o que torna impossível o problema em
   vez de só improvável. Antes bastava o valor estar gravado em
   escala_colaborador para a tela mostrá-lo — e ele podia ter sido
   gravado por uma aplicação de semanas atrás, por um dimensionamento que
   já foi substituído, ou por um "Preencher com Staff" de quando esse
   botão ainda existia aqui. A tela não tinha como saber a diferença, e
   quem lia a escala também não.

   Agora o horário gravado é CONFERIDO contra a malha do grupo da pessoa.
   Bate, aparece. Não bate, é resíduo: a pessoa aparece sem horário e a
   posição correspondente aparece como vaga. Nenhum horário que o
   dimensionamento não peça chega à tela, à exportação ou às folgas.

   Isso vale só para a Capacity. A Base tem a regra dela — ponto batido e
   mês anterior — e continua intocada. */
function escalaHorarioValidoNaMalha(c) {
  const entrada = c.entrada_manual;
  if (!entrada) return null;
  const todas = escalaMalhaDoDimensionamento();

  /* Malha inteira vazia é "dimensionamento ainda não carregado", não
     "nenhum horário é válido". Apagar a escala da tela por causa de uma
     leitura que falhou seria trocar um dado errado por um susto — e o
     susto parece perda de dado, que é pior. Sem malha, não há o que
     conferir: mostra o que está gravado. */
  if (!todas.size) return { entrada, saida: c.saida_manual || '' };

  const grupo = escalaFuncaoGrupoDoColab(c).label;
  const malha = todas.get(grupo);
  if (!malha) return null;   // o grupo não está na malha: nada a honrar aqui
  for (const [, h] of malha) {
    if (h.entrada === entrada) return h;
  }
  return null;
}

function escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes) {
  if (!escalaPontoValeComoHorario()) {
    return escalaHorarioValidoNaMalha(c) ? c.entrada_manual : '';
  }
  const horarioFixo = escalaHorarioFixoDoColab(c.matricula, ano, mesNum, diasNoMes);
  const [entradaCalc] = horarioFixo ? horarioFixo.split('-') : [null];
  return c.entrada_manual || entradaCalc || '';
}

/* Sem entrada não há saída. Parece óbvio, e não era: a saída vinha de
   saida_manual sozinha, então um resíduo podia mostrar "saída 12:00"
   numa linha sem entrada nenhuma — o pior dos dois mundos, porque
   parece dado e não é. */
function escalaSaidaEfetivaDoColab(c, entrada, ch) {
  if (!entrada) return '';
  return c.saida_manual || escalaSaidaCalculada(entrada, ch) || '';
}

/* Quem carrega horário que a malha não conhece. É resíduo, e vale ser
   contado: enquanto estiver no banco, volta a aparecer em qualquer
   relatório que leia a coluna crua. */
function escalaHorariosForaDaMalha() {
  if (!escalaEhCapacity()) return [];
  return (window._escalaColabs || [])
    .filter((c) => c.entrada_manual && !escalaHorarioValidoNaMalha(c))
    .map((c) => ({ matricula: c.matricula, nome: c.nome || '',
                   entrada: c.entrada_manual, saida: c.saida_manual || '' }));
}

/* Apaga esse resíduo do banco, para a coluna crua passar a concordar com
   o que a tela mostra. */
async function escalaLimparHorariosForaDaMalha() {
  const fora = escalaHorariosForaDaMalha();
  if (!fora.length) { escalaMsg('Nenhum horário fora do dimensionamento.'); return; }
  if (escalaVerificarTravada()) return;
  if (!confirm(`${fora.length} pessoa(s) têm horário que o dimensionamento deste mês não pede.\n\n`
    + `Eles já não aparecem na tela, mas continuam gravados e voltam em qualquer\n`
    + `relatório que leia a coluna direto do banco.\n\nApagar esses horários?`)) return;

  const base = window._escalaBase, mes = window._escalaMes, cen = escalaCenario();
  const linhas = fora.map((p) => ({ base, mes, cenario: cen, matricula: p.matricula,
                                    nome: p.nome, entrada_manual: null, saida_manual: null }));
  escalaMostrarLoading(`Limpando ${linhas.length} horário(s)...`);
  for (let i = 0; i < linhas.length; i += 200) {
    const { error } = await db.from('escala_colaborador')
      .upsert(linhas.slice(i, i + 200), { onConflict: 'base,mes,cenario,matricula' });
    if (error) { escalaGradeAtualiza(); escalaMsg('Erro ao limpar: ' + error.message, true); return; }
    escalaLoadingAtualiza(Math.min(i + 200, linhas.length), linhas.length);
  }
  fora.forEach((p) => {
    const c = (window._escalaColabs || []).find((x) => x.matricula === p.matricula);
    if (c) { c.entrada_manual = null; c.saida_manual = null; }
  });
  escalaGradeAtualiza();
  escalaMsg(`${fora.length} horário(s) fora do dimensionamento apagados.`);
}

// Mesma lógica da entrada/saída fixa (moda do mês), mas usando o segundo
// par de batida (sai1 → ent2 = saída pro almoço → volta do almoço) — assim
// descobrimos o intervalo de verdade que a pessoa já vinha batendo, em vez
// de chutar. Retorna algo como "12:00-13:00", ou null se o ponto batido
// desse mês não tiver segunda batida (mat sem intervalo registrado).
function escalaIntervaloFixoDoColab(matricula, ano, mesNum, diasNoMes) {
  const base = window._escalaBase;
  if (typeof pontoHorarios === 'undefined') return null;
  const contagem = new Map();
  for (let d = 1; d <= diasNoMes; d++) {
    const dstr = `${String(d).padStart(2,'0')}/${String(mesNum).padStart(2,'0')}/${ano}`;
    const h = pontoHorarios.get(`${base}|${matricula}|${dstr}`);
    if (!h || !h.sai1 || !h.ent2) continue;
    const par = `${h.sai1}-${h.ent2}`;
    contagem.set(par, (contagem.get(par)||0) + 1);
  }
  let melhor = null, melhorN = 0;
  for (const [par, n] of contagem) { if (n > melhorN) { melhor = par; melhorN = n; } }
  return melhor;
}

// O intervalo COMEÇA sempre 2h depois da entrada (regra do cliente), e não
// mais no meio da jornada. Entrada 11:00 → intervalo 13:00.
const ESCALA_INTERVALO_APOS_ENTRADA_MIN = 120;

function escalaMinutosDeHora(hhmm) {
  const m = String(hhmm||'').match(/^(\d{1,2}):(\d{2})$/);
  return m ? parseInt(m[1],10)*60 + parseInt(m[2],10) : null;
}
function escalaHoraDeMinutos(min) {
  const v = ((min % (24*60)) + 24*60) % (24*60);
  return `${String(Math.floor(v/60)).padStart(2,'0')}:${String(v%60).padStart(2,'0')}`;
}

// Duração do intervalo por carga horária:
//   CH 210h  → 1h
//   CH ≤ 180 → 15 min
function escalaIntervaloMinutosPorCH(ch) {
  const chNum = parseInt(String(ch||'').replace(/\D/g,''), 10);
  if (!chNum) return 0;
  return chNum >= 210 ? 60 : 15;
}

// Só o intervalo de 1h estica a jornada. O de 15 min fica DENTRO dela, por
// isso não entra na conta da saída: quem é CH 180 e entra 11:00 sai 17:00
// (6h cravadas), não 17:15. Era daí que vinham as saídas quebradas
// (07:15, 13:15, 21:45) que não existem na escala real.
function escalaIntervaloSomaNaSaida(ch) {
  return escalaIntervaloMinutosPorCH(ch) >= 60;
}

// Intervalo padrão: começa 2h depois da entrada e dura conforme a CH.
function escalaIntervaloPadraoPorCH(ch, entrada) {
  const duracao = escalaIntervaloMinutosPorCH(ch);
  const minEntrada = escalaMinutosDeHora(entrada);
  if (!duracao || minEntrada === null) return null;
  const inicio = minEntrada + ESCALA_INTERVALO_APOS_ENTRADA_MIN;
  return `${escalaHoraDeMinutos(inicio)}-${escalaHoraDeMinutos(inicio + duracao)}`;
}

// Status que uma marcação manual pode ter. Qualquer outra coisa gravada em
// escala_dia (status nulo, string vazia, valor legado desconhecido) NÃO é
// marcação de verdade e não pode se sobrepor às férias do cadastro.
/* Os status que a grade RECONHECE quando lê o banco. FA continua aqui,
   e tem de continuar: meses fechados e planilhas antigas o têm gravado,
   e tirá-lo daqui faria a grade descartar essas marcações em silêncio —
   folga paga some da tela e da contagem.

   O que FA não é mais é marcável: a lista de teclas (ESCALA_TECLAS_VALIDAS)
   não o inclui, porque folga conjugada agora são dois F lado a lado. */
const ESCALA_STATUS_MANUAIS = ['F', 'FA', 'L', 'J', 'K', 'CH'];

function escalaConteudoDoMes(c, ano, mesNum, diasNoMes) {
  const brutos = [];
  const detalhes = [];
  for (let d = 1; d <= diasNoMes; d++) {
    const key = `${c.matricula}|${d}`;
    const manual = window._escalaDias.get(key);
    // 'T' é a exceção de férias: existe só pra anular o L daquele dia nesta
    // escala. Não é status visível — o dia volta a ser dia de trabalho.
    if (manual && manual.status === 'T') { brutos.push(null); detalhes.push(null); continue; }
    // A checagem exige um status RECONHECIDO. Antes era só `if (manual)`, e
    // com isso uma linha de escala_dia com status nulo/vazio — sobra de
    // geração ou importação anterior — devolvia null e o dia virava dia de
    // trabalho normal, sem nunca consultar as férias. O sintoma era
    // exatamente este: o cadastro tem o período, o diagnóstico conta a
    // pessoa, e mesmo assim o L não aparece na grade.
    if (manual && ESCALA_STATUS_MANUAIS.includes(manual.status)) {
      brutos.push(manual.status); detalhes.push(manual.detalhe || null); continue;
    }
    if (manual && window._escalaDiasIgnorados) window._escalaDiasIgnorados.push({ matricula: c.matricula, dia: d, status: manual.status });
    if (escalaEstaDeFerias(c.matricula, ano, mesNum, d)) { brutos.push('L'); detalhes.push(null); continue; }
    brutos.push(null); detalhes.push(null); // dia de trabalho normal
  }
  return brutos.map((s, i) => {
    if (s === 'F') {
      // Conversão automática pra "FA" (sábado+domingo ou domingo+segunda)
      // foi desligada a pedido do cliente — por enquanto essa regra fica
      // manual; sempre mostra "F" simples, mesmo com folga agrupada do lado.
      return { status: 'F', exibido: 'F', editavel: true };
    }
    // FA (folga agrupada). Faltava este branch: o status era gravado no
    // banco e guardado em _escalaDias, mas na hora de desenhar caía no
    // return final — que significa "dia de trabalho". Resultado: a célula
    // ficava vazia mesmo com a mensagem verde de salvo, a folga não entrava
    // na contagem do colaborador e ainda somava como pessoa disponível na
    // linha "trabalhando no dia".
    if (s === 'FA') return { status: 'FA', exibido: 'FA', editavel: true };
    if (s === 'K')  return { status: 'K',  exibido: 'K',  editavel: true, detalhe: detalhes[i] };
    if (s === 'CH') return { status: 'CH', exibido: 'CH', editavel: true };
    if (s === 'J')  return { status: 'J',  exibido: 'J',  editavel: true };
    if (s === 'L')  return { status: 'L',  exibido: 'L',  editavel: false };
    return { status: null, exibido: null, editavel: true }; // dia de trabalho — célula vazia
  });
}

// ══════════════════════════════════════════════════════
// PAINEL DE FERRAMENTAS RECOLHÍVEL
//
// Em monitor de 768px de altura, o cabeçalho + o cartão de ferramentas +
// a legenda + as quatro linhas fixas da grade comiam metade da tela: a
// primeira pessoa aparecia na metade vertical. Recolher devolve ~200px,
// que são seis ou sete linhas.
//
// Recolhido não é "sumir": fica uma faixa com os botões que se usa
// editando e, principalmente, com os filtros ativos à vista. Esconder
// filtro sem mostrar que ele existe é como alguém acaba olhando uma grade
// filtrada sem entender por que falta gente.
// ══════════════════════════════════════════════════════

const ESCALA_FERR_CHAVE = 'gde_escala_ferramentas';

function escalaFerramentasRecolhido() {
  if (window._escalaFerrRecolhido === undefined) {
    let salvo = null;
    try { salvo = localStorage.getItem(ESCALA_FERR_CHAVE); } catch (_) {}
    // Sem escolha anterior, decide pela altura da janela: quem está no
    // monitor pequeno já encontra recolhido, sem ter que descobrir o botão.
    window._escalaFerrRecolhido = salvo !== null ? salvo === '1' : window.innerHeight < 900;
  }
  return window._escalaFerrRecolhido;
}

/* Todo mundo que pedia "mostrar/esconder ferramentas" — o botão da barra,
   as etiquetas de filtro, o Ctrl+Shift+G — quer a mesma coisa: ver os
   controles. Agora isso é abrir o menu, e o nome antigo continua valendo
   para não espalhar a mudança por cinco lugares. */
function escalaToggleFerramentas() { escalaToggleMenuFerramentas(); }

/* O painel de ferramentas virou menu: ele abre sobre a grade, ancorado no
   botão, em vez de ocupar uma faixa permanente da tela. A grade fica com
   a tela inteira o tempo todo, e nenhuma função se perdeu de lugar — são
   os mesmos botões, os mesmos seletores e os mesmos handlers, só
   posicionados por CSS. Nada é re-renderizado ao abrir e fechar: a grade
   de 289 pessoas × 31 dias custa caro demais para remontar à toa. */
function escalaMenuFerramentasAberto() { return !!window._escalaFerrMenu; }

function escalaToggleMenuFerramentas(forcar) {
  const abrir = forcar === undefined ? !escalaMenuFerramentasAberto() : !!forcar;
  window._escalaFerrMenu = abrir;
  const painel = document.getElementById('escala-ferramentas');
  if (painel) painel.classList.toggle('aberto', abrir);
  const foco = document.getElementById('tb-foco');
  if (foco) {
    foco.classList.toggle('aceso', abrir);
    foco.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    foco.title = abrir
      ? 'Fechar as ferramentas (Ctrl+Shift+G)'
      : 'Ferramentas da escala — filtros, geração e exportação (Ctrl+Shift+G)';
  }
  if (abrir) {
    // Fecha ao clicar fora ou no Esc, como qualquer menu. Os dois ouvintes
    // nascem aqui e morrem no fechamento, para não ficarem pendurados.
    setTimeout(() => {
      document.addEventListener('mousedown', escalaMenuFerramentasForaHandler, true);
      document.addEventListener('keydown', escalaMenuFerramentasEscHandler, true);
    }, 0);
  } else {
    // Fechar sem aplicar não leva a escolha abandonada consigo: ela é
    // descartada e os controles voltam a mostrar o que está valendo.
    escalaDescartarPendentes();
    escalaSincronizarControlesMenu();
    document.removeEventListener('mousedown', escalaMenuFerramentasForaHandler, true);
    document.removeEventListener('keydown', escalaMenuFerramentasEscHandler, true);
  }
}

function escalaMenuFerramentasForaHandler(ev) {
  const painel = document.getElementById('escala-ferramentas');
  const foco = document.getElementById('tb-foco');
  if (painel && painel.contains(ev.target)) return;
  if (foco && foco.contains(ev.target)) return;
  escalaToggleMenuFerramentas(false);
}

function escalaMenuFerramentasEscHandler(ev) {
  if (ev.key !== 'Escape') return;
  // Se houver célula selecionada, o Esc é dela primeiro.
  if (document.querySelector('.escala-cel-sel')) return;
  ev.stopPropagation();
  escalaToggleMenuFerramentas(false);
}

/* Mostrar/esconder, nunca re-renderizar: a grade de 289 pessoas × 31 dias
   custa caro pra remontar, e aqui nada do conteúdo mudou.

   Some TUDO que está acima da grade: cabeçalho da página com título e
   seletores, os avisos, o cartão de ferramentas e a legenda. O que fica é
   a faixa — e é por isso que ela carrega base, mês e cenário: esconder o
   cabeçalho sem levar o contexto junto é como alguém acaba editando CGH
   achando que está em BEL. */
/* A grade ocupa a tela inteira sempre. O cabeçalho e o painel saem do
   fluxo: o painel passa a abrir como menu sobre a grade, pelo botão, e a
   faixa fina fica visível carregando base, mês e cenário — esconder o
   cabeçalho sem levar o contexto junto é como alguém acaba editando CGH
   achando que está em BEL. */
function escalaAplicarEstadoFerramentas() {
  document.body.classList.add('escala-modo-grade');

  const painel  = document.getElementById('escala-ferramentas');
  const faixa   = document.getElementById('escala-ferr-mini');
  const legenda = document.getElementById('escala-legenda-linha');
  if (painel)  { painel.style.display = ''; painel.classList.add('escala-ferr-menu'); painel.classList.toggle('aberto', escalaMenuFerramentasAberto()); }
  if (faixa)   faixa.style.display   = 'flex';
  if (legenda) legenda.style.display = 'none';

  const foco = document.getElementById('tb-foco');
  if (foco) {
    foco.classList.toggle('aceso', escalaMenuFerramentasAberto());
    foco.innerHTML = escalaIconeSolto('filter', 15);
    foco.setAttribute('aria-expanded', escalaMenuFerramentasAberto() ? 'true' : 'false');
    foco.title = escalaMenuFerramentasAberto()
      ? 'Fechar as ferramentas (Ctrl+Shift+G)'
      : 'Ferramentas da escala — filtros, geração e exportação (Ctrl+Shift+G)';
  }

  escalaAtualizarChips();
  escalaSincronizarBotoesEstado();
  // A altura acima da grade mudou — as linhas fixas precisam remedir, senão
  // "Trabalhando no dia" descola do cabeçalho.
  escalaAjustarStickyOffset();
}

/* Só entra etiqueta do que está FORA do padrão. A faixa existe pra avisar
   que algo está filtrando, não pra espelhar o painel inteiro — sete
   etiquetas sempre visíveis quebrariam em duas linhas e devolveriam a
   rolagem que viemos resolver. */
function escalaChipsFiltros() {
  const chips = [];
  const add = (rot, dica) => chips.push({ rot, dica });

  const gv = window._escalaGruposVisiveis;
  if (gv) {
    // Um grupo só cabe pelo nome no chip; vários, não.
    add(gv.size === 1 ? [...gv][0] : `${gv.size} grupos`, 'Mostrar grupos');
  }

  const crit = typeof escalaCriterioSubBloco === 'function' ? escalaCriterioSubBloco() : null;
  const disp = typeof escalaCriteriosSubBlocoDisponiveis === 'function' ? escalaCriteriosSubBlocoDisponiveis() : [];
  if (crit && disp.length && disp[0].valor !== crit) {
    const c = disp.find((x) => x.valor === crit);
    if (c) add(c.label, 'Dividir grupo por');
  }

  if (window._escalaBlocosRecolhidos) add('Blocos recolhidos', 'Blocos');

  const sit = window._escalaFiltroSituacao || 'todos';
  if (sit !== 'todos') {
    const f = ESCALA_FILTROS_SITUACAO.find((x) => x.valor === sit);
    if (f) add(f.label, 'Situação');
  }

  /* O filtro de dia esconde a maior parte da escala, e é o mais fácil
     de esquecer ligado: o chip é o que diz, de relance, que a tela não
     está mostrando todo mundo. */
  if (typeof escalaFiltroDiaAtivo === 'function' && escalaFiltroDiaAtivo()) {
    const f = escalaFiltroDia();
    add(`Dia ${f.dia} · ${f.modo === 'folga' ? 'de folga' : 'trabalhando'}`, 'Filtrar por dia');
  }

  /* O regime decide quantas folgas cada pessoa recebe e por qual
     motor. Vale como chip porque é a diferença entre dois meses
     parecerem errados um em relação ao outro. */
  if (typeof escalaRegimeSalvo === 'function' && escalaRegimeSalvo() !== ESCALA_REGIME_PADRAO) {
    add(escalaRegimeSalvo() === '6x1' ? 'Folgas 6x1' : 'Folga conjugada', 'Regime de folgas');
  }

  const piso = typeof escalaFatorPiso === 'function' ? escalaFatorPiso() : 0.85;
  if (piso !== 0.85) add(piso === 0.95 ? 'Piso rígido (95%)' : 'Piso flexível (75%)', 'Piso de cobertura');

  const am = typeof escalaAmortecimentoDemanda === 'function' ? escalaAmortecimentoDemanda() : 0.35;
  if (am !== 0.35) add(am === 0.6 ? 'Malha: alta' : 'Malha: baixa', 'Sensibilidade à malha');

  if (window._escalaDensidade === 'compacto') add('Compacto', 'Densidade');
  if (escalaModoColunas() !== 'enxuto') add(ESCALA_MODOS_COLUNA[escalaModoColunas()].rotulo, 'Colunas');

  return chips;
}

function escalaChipsHTML() {
  const chips = escalaChipsFiltros();
  const filtros = chips.length
    ? chips.map((c) => `<button type="button" class="escala-chip" onclick="escalaToggleFerramentas()"
        title="${escalaEscapeAttr(c.dica)} — clique para abrir as ferramentas">${escalaEscapeAttr(c.rot)}</button>`).join('')
    : `<span class="escala-chip-vazio">sem filtros</span>`;
  return filtros + escalaChipSemHorario() + escalaChipForaDaMalha() + escalaChipSemRegra()
    + escalaChipComparar();
}

/* O convite para comparar, quando as duas escalas estão prontas.

   Comparar uma escala pela metade com outra pronta produz um gráfico
   que parece dizer algo e não diz — por isso o caminho não fica sempre
   aberto. A escala aberta é conferida na hora; a outra é consultada uma
   vez e o resultado fica guardado, porque reler 36 mil marcações a cada
   repintura da faixa seria pagar caro por um botão. */
function escalaChipComparar() {
  const chave = `${window._escalaBase}|${window._escalaMes}`;
  const outra = window._escalaOutraPronta;
  if (!outra || outra.chave !== chave) { escalaConferirOutraEscala(chave); return ''; }
  if (!outra.pronta) return '';
  if (!escalaConferir().pronta) return '';
  return `<button type="button" class="escala-chip escala-chip-comparar"
    onclick="navigateTo('comparador')"
    title="As duas escalas deste mês estão prontas — veja a diferença de cobertura e a disrupção de horários">
    ${escalaIcone('barChart')}Agora você pode comparar as duas escalas</button>`;
}

async function escalaConferirOutraEscala(chave) {
  if (window._escalaConferindoOutra === chave) return;
  window._escalaConferindoOutra = chave;
  const [base, mes] = chave.split('|');
  const outroCen = escalaCenario() === 'planejada' ? 'dimensionada' : 'planejada';
  try {
    const colabs = await escalaFetchColaboradores(base, mes, 'created_at', outroCen);
    /* A outra escala é avaliada pela mesma régua, mas sem as funções que
       dependem do cenário aberto: aqui basta saber se tem gente com
       horário. Quem está aberto passa pela conferência completa. */
    const comHorario = colabs.filter((c) => c.entrada_manual).length;
    window._escalaOutraPronta = { chave, pronta: comHorario > 0 && comHorario === colabs.length,
                                  total: colabs.length, comHorario };
  } catch (_) {
    window._escalaOutraPronta = { chave, pronta: false, total: 0, comHorario: 0 };
  } finally {
    window._escalaConferindoOutra = null;
    escalaAtualizarChips();
  }
}

/* Repinta só a faixa de chips. Remontar a grade inteira por causa de um
   botão que acabou de ficar disponível custaria 1.200 linhas. */
function escalaAtualizarChips() {
  const faixa = document.getElementById('escala-chips');
  if (faixa) faixa.innerHTML = escalaChipsHTML();
}

/* Avisa quando uma função do dimensionamento foi classificada por
   palpite. Antes essas posições simplesmente não existiam na tela, e a
   soma da faixa passava a discordar do Gerador sem explicar por quê. */
function escalaChipSemRegra() {
  if (!escalaEhCapacity()) return '';
  const sem = escalaFuncoesSemRegra();
  if (!sem.length) return '';
  const total = sem.reduce((n, f) => n + f.qtd, 0);
  const lista = sem.slice(0, 6).map((f) => `${f.funcao} (${f.qtd}) → ${f.grupo}`).join('\n');
  return `<button type="button" class="escala-chip escala-chip-palpite"
    onclick="escalaAplicarDimensionamento()"
    title="Classificadas pelas regras do cadastro, sem regra própria do dimensionamento:&#10;${escalaEscapeAttr(lista)}${sem.length > 6 ? '\n…' : ''}&#10;&#10;Clique para abrir o mapeamento e confirmar.">
    <span class="n">${total}</span> por classificar</button>`;
}

/* Resíduo de horário, avisado na faixa. Ele não aparece mais na grade,
   mas continua no banco — e quem exporta pelo Admin, ou lê a tabela
   direto, ainda o encontra. */
function escalaChipForaDaMalha() {
  const fora = escalaHorariosForaDaMalha();
  if (!fora.length) return '';
  return `<button type="button" class="escala-chip escala-chip-residuo"
    onclick="escalaLimparHorariosForaDaMalha()"
    title="${fora.length} pessoa(s) com horário que o dimensionamento deste mês não pede. Já não aparecem na grade; clique para apagá-los do banco.">
    <span class="n">${fora.length}</span> horário(s) fora do dimensionamento</button>`;
}

/* Quem saiu da escala não pode simplesmente sumir da vista.

   Trocar a matrícula de uma linha tira a pessoa anterior da escala. Sem
   nada que diga isso, dez trocas são dez pessoas que saíram do mês sem
   deixar rastro — e ninguém percebe até fechar a folha de pagamento. O
   contador fica na faixa, ao lado dos filtros, e abre a lista. */
function escalaChipSemHorario() {
  const fora = escalaSemHorario();
  if (!fora.length) return '';
  const retirados = fora.filter((p) => p.retirado).length;
  const dica = retirados
    ? `${retirados} retirado(s) agora e ${fora.length - retirados} que nunca entraram na escala`
    : `${fora.length} pessoa(s) do cadastro de ${window._escalaBase} que não estão nesta escala`;
  return `<button type="button" class="escala-chip escala-chip-fora"
    onclick="escalaAbrirSemHorario()" title="${escalaEscapeAttr(dica)} — clique para ver a lista">
    <span class="n">${fora.length}</span> sem horário</button>`;
}

/* Quem está no cadastro da base e não está na escala do mês.

   Os retirados nesta sessão vêm marcados e primeiro: são os que a pessoa
   acabou de mexer e provavelmente quer devolver. O resto é o efetivo que
   nunca foi alocado — informação útil por si, porque é a distância entre
   o cadastro e a escala. */
function escalaSemHorario() {
  const naEscala = new Set((window._escalaColabs || []).map((c) => c.matricula));
  const base = String(window._escalaBase || '').toUpperCase();
  const retirados = escalaRetirados();
  const fora = [];

  /* Na Capacity, estar na escala não é ter horário: quem não recebeu
     posição do dimensionamento fica em branco. Essa gente é "sem
     horário" tanto quanto quem está fora da lista, e é justamente a
     distância entre a malha e o efetivo. */
  if (escalaEhCapacity()) {
    for (const c of (window._escalaColabs || [])) {
      if (c.entrada_manual) continue;
      const reg = window.eoColabs?.get(c.matricula);
      fora.push({ matricula: c.matricula, nome: c.nome || reg?.nome || '',
                  funcao: reg?.funcao || c.funcao_manual || '', ch: reg?.ch || c.ch_manual || '',
                  retirado: false, horario: null, naEscala: true });
    }
  }
  for (const [mat, r] of (window.eoColabs || new Map())) {
    if (naEscala.has(mat)) continue;
    if (base && String(r.station || '').toUpperCase() !== base) continue;
    fora.push({ matricula: mat, nome: r.nome || '', funcao: r.funcao || '', ch: r.ch || '',
                retirado: retirados.has(mat), horario: retirados.get(mat) || null });
  }
  fora.sort((a, b) => (b.retirado - a.retirado)
    || ((b.naEscala ? 1 : 0) - (a.naEscala ? 1 : 0))
    || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
  return fora;
}

/* Os retirados ficam no localStorage por base+mês+cenário: um F5 no meio
   do trabalho não pode apagar a lista de quem acabou de sair. */
function escalaChaveRetirados() {
  return `gde_escala_retirados_${window._escalaBase}_${window._escalaMes}_${escalaCenario()}`;
}
function escalaRetirados() {
  try {
    const cru = localStorage.getItem(escalaChaveRetirados());
    return new Map(cru ? JSON.parse(cru) : []);
  } catch (_) { return new Map(); }
}
function escalaMarcarRetirado(matricula, horario) {
  const m = escalaRetirados();
  m.set(matricula, horario || null);
  try { localStorage.setItem(escalaChaveRetirados(), JSON.stringify([...m])); } catch (_) {}
}
function escalaDesmarcarRetirado(matricula) {
  const m = escalaRetirados();
  if (!m.delete(matricula)) return;
  try { localStorage.setItem(escalaChaveRetirados(), JSON.stringify([...m])); } catch (_) {}
}

function escalaAtualizarChips() {
  const el = document.getElementById('escala-chips');
  if (el) el.innerHTML = escalaChipsHTML();
}

/* Os botões de estado existem em dois lugares — painel e faixa. Marcá-los
   por data-attribute em vez de id mantém os dois em sincronia; de quebra
   conserta o "Agrupar", que só atualizava o destaque no render inteiro. */
function escalaBtnAgruparHTML() {
  return `<button class="adh-refresh-btn" data-esc-toggle="agrupar" onclick="escalaToggleAgruparTurno()"
    title="Agrupa a lista por grupo (função) e depois por setor, com contagem por bloco">${escalaIcone('layers')}Agrupar</button>`;
}

function escalaBtnColunasHTML() {
  const m = ESCALA_MODOS_COLUNA[escalaModoColunas()];
  const prox = ESCALA_MODOS_COLUNA[m.proximo];
  return `<button class="adh-refresh-btn" data-esc-toggle="colunas" onclick="escalaCiclarModoColunas()"
    title="${escalaEscapeAttr(m.desc)} · clique para ir a ${escalaEscapeAttr(prox.rotulo)}">${escalaIcone('columns')}<span data-esc-rotulo>${escalaEscapeAttr(m.rotulo)}</span></button>`;
}

function escalaSincronizarBotoesEstado() {
  const ligado = {
    agrupar: !!window._escalaAgruparPorTurno,
    colunas: escalaModoColunas() !== 'completo',
  };
  document.querySelectorAll('[data-esc-toggle]').forEach((b) => {
    const on = !!ligado[b.dataset.escToggle];
    b.style.background = on ? 'var(--blue)' : '';
    b.style.color      = on ? '#0b0f1a'    : '';
    b.style.border     = on ? 'none'       : '';
    b.style.fontWeight = on ? '600'        : '';
    const rot = b.querySelector('[data-esc-rotulo]');
    if (rot && b.dataset.escToggle === 'colunas') rot.textContent = on ? 'Mostrar colunas' : 'Colunas essenciais';
  });
}

/* A ordem dos parâmetros põe o mês antes da base de propósito:
   teste-colunas.js vigia gravações no banco procurando objetos com `base`
   seguido de `mes`, e a chamada na ordem natural era confundida com uma
   delas. Mais fácil mudar a ordem aqui do que afrouxar a guarda. */
function escalaFaixaMiniHTML(dis, bases, mes, base) {
  const lista = bases || [];
  /* Base, mês e cenário vêm junto, como seletores e não como texto: são
     justamente os controles que se quer trocar enquanto se olha a grade,
     e com o cabeçalho escondido não haveria outro caminho. */
  const contexto = `
      ${lista.length > 1
        ? `<select class="adh-month-select compacto" onchange="escalaSetBase(this.value)" title="Base">${
            lista.map((b) => `<option value="${b}" ${b === base ? 'selected' : ''}>${b}</option>`).join('')}</select>`
        : `<span class="adh-base-badge">${base || '—'}</span>`}
      <select class="adh-month-select compacto" onchange="escalaSetMes(this.value)" title="Mês">${escalaMesOptionsHTML(mes)}</select>
      <span class="escala-cenario-tag compacto"
        style="border-color:${escalaCenarioInfo().cor}66;color:${escalaCenarioInfo().cor}"
        title="${escalaEscapeAttr(escalaCenarioInfo().descricao)}">${escalaEscapeAttr(ESCALA_TITULO())}</span>`;

  return `
    <div id="escala-ferr-mini" class="escala-ferr-mini" style="display:none">
      <button class="adh-refresh-btn escala-btn-abrir" onclick="escalaToggleFerramentas()"
        title="Mostra o cabeçalho, a busca, os filtros e as demais ações">${escalaIconeSolto('chevronDown', 12)}Ferramentas</button>
      ${contexto}
      <span class="escala-ferr-sep"></span>
      <button class="adh-refresh-btn" ${dis} style="background:var(--blue);color:#0b0f1a;border:none;font-weight:600"
        onclick="escalaGerarFolgasAuto()">${escalaIcone('zap')}Gerar folgas</button>
      ${escalaBtnAgruparHTML()}
      ${escalaBtnColunasHTML()}
      <span class="escala-ferr-sep"></span>
      <span id="escala-chips" class="escala-chips">${escalaChipsHTML()}</span>
      <span style="flex:1 1 auto"></span>
      <button type="button" class="escala-leg-btn" onclick="escalaExportarTelaExcel()"
        title="Baixar em Excel exatamente a escala que está na tela — mesma ordem, mesmos grupos, mesmas colunas"
        aria-label="Baixar a escala em Excel">${escalaIconeSolto('sheet', 13)}</button>
      <button type="button" class="escala-leg-btn" onclick="escalaToggleLegendaMini(event)"
        title="Legenda dos códigos">?</button>
      <div id="escala-leg-popover" class="escala-leg-popover" style="display:none">
        ${escalaLegendaItensHTML()}
      </div>
    </div>`;
}

function escalaToggleLegendaMini(ev) {
  if (ev) ev.stopPropagation();
  const p = document.getElementById('escala-leg-popover');
  if (!p) return;
  const abrindo = p.style.display === 'none';
  p.style.display = abrindo ? 'flex' : 'none';
  if (abrindo) {
    const fechar = () => { p.style.display = 'none'; document.removeEventListener('click', fechar); };
    setTimeout(() => document.addEventListener('click', fechar), 0);
  }
}

// A legenda nasce da mesma lista que pinta as células, com os mesmos
// tokens de cor. Antes era HTML solto com hex escritos à mão, e o F da
// legenda (--text-muted) não era o F da grade (#8896aa).
const ESCALA_LEGENDA = [
  ['F',  'Folga'],
  ['L',  'Férias (automático)'],
  ['J',  'Afastado'],
  ['K',  'Cursos'],
  ['CH', 'Folga compensa (tecla C)'],
];

function escalaLegendaItensHTML() {
  return ESCALA_LEGENDA
    .map(([cod, txt]) => `<span><span class="escala-leg-cor st-${cod}"></span>${cod} · ${txt}</span>`)
    .join('');
}

function escalaCelHTML(item) {
  if (!item.exibido) return '';
  const titulos = {
    L: 'Férias — automático, vem do cadastro',
    CH: 'Folga compensa (banco de horas)',
    J: 'Afastado',
    FA: 'Folga agrupada — código antigo, ainda vale como folga',
    K: 'Curso',
    F: 'Folga',
  };
  const titulo = titulos[item.status] || '';
  // A cor sai do CSS, não daqui: são dois conjuntos de tokens, um por tema,
  // porque a mesma paleta nos dois deixava o código ilegível no claro (ver
  // o bloco "CÓDIGOS DE STATUS DA ESCALA" no style.css). Aqui fica só a
  // classe — assim trocar de tema repinta a grade sem re-renderizar.
  const cod = String(item.exibido).replace(/[^A-Za-z]/g, '');
  return `<div class="escala-cod st-${cod}" title="${titulo}">${item.exibido}</div>`;
}

// Setor = turno do dia, calculado a partir do horário de entrada (nomes
// estilo alfabeto fonético, igual seu arquivo de referência).
function escalaSetorDoTurno(entradaStr) {
  if (!entradaStr) return '—';
  const h = parseInt(String(entradaStr).split(':')[0], 10) || 0;
  if (h < 6)  return 'Turno Alpha';
  if (h < 12) return 'Turno Bravo';
  if (h < 18) return 'Turno Charlie';
  return 'Turno Delta';
}

// Calcula a data da Páscoa (algoritmo de Gauss/Meeus) — usado pra achar os
// feriados móveis (Carnaval, Sexta-feira Santa, Corpus Christi).
function escalaCalcularPascoa(ano) {
  const a = ano % 19, b = Math.floor(ano/100), c = ano % 100;
  const d = Math.floor(b/4), e = b % 4, f = Math.floor((b+8)/25);
  const g = Math.floor((b-f+1)/3), h = (19*a+b-d-g+15) % 30;
  const i = Math.floor(c/4), k = c % 4, l = (32+2*e+2*i-h-k) % 7;
  const m = Math.floor((a+11*h+22*l)/451);
  const mes = Math.floor((h+l-7*m+114)/31);
  const dia = ((h+l-7*m+114) % 31) + 1;
  return new Date(ano, mes-1, dia);
}

function escalaFmtISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function escalaSomaDias(d, n) {
  const novo = new Date(d);
  novo.setDate(novo.getDate() + n);
  return novo;
}

// Feriados nacionais — fixos + móveis (calculados a partir da Páscoa).
// Carnaval é ponto facultativo em muitos lugares, mas incluído aqui porque
// na prática quase todo mundo trata como feriado operacional.
function escalaFeriadosNacionais(ano) {
  const pascoa = escalaCalcularPascoa(ano);
  const feriados = [
    { data: `${ano}-01-01`, nome: 'Confraternização Universal' },
    { data: `${ano}-04-21`, nome: 'Tiradentes' },
    { data: `${ano}-05-01`, nome: 'Dia do Trabalho' },
    { data: `${ano}-09-07`, nome: 'Independência do Brasil' },
    { data: `${ano}-10-12`, nome: 'Nossa Senhora Aparecida' },
    { data: `${ano}-11-02`, nome: 'Finados' },
    { data: `${ano}-11-15`, nome: 'Proclamação da República' },
    { data: `${ano}-11-20`, nome: 'Consciência Negra' },
    { data: `${ano}-12-25`, nome: 'Natal' },
    { data: escalaFmtISO(escalaSomaDias(pascoa, -47)), nome: 'Carnaval (segunda)' },
    { data: escalaFmtISO(escalaSomaDias(pascoa, -46)), nome: 'Carnaval (terça)' },
    { data: escalaFmtISO(escalaSomaDias(pascoa, -2)),  nome: 'Sexta-feira Santa' },
    { data: escalaFmtISO(escalaSomaDias(pascoa, 60)),  nome: 'Corpus Christi' },
  ];
  return feriados;
}

// ── Agrupamento por Grupo + Setor ──────────────────────
// Grupo (bloco maior) — lista fechada, confirmada com o cliente, casando
// texto de função (sempre comparado sem acento, maiúsculo). Ordem importa:
// checa do mais específico pro mais genérico, porque alguns títulos batem
// com mais de uma palavra-chave (ex.: "Atendimento Passageiro Líder" tem
// "líder" mas é PAX, não Líder de Operações — por isso PASSAGEIRO vem
// primeiro; "Supervisor de Limpeza" tem "supervisor" mas é Limpeza, não
// Supervisores — por isso LIMPEZA vem antes do SUPERVISOR genérico).
// "Administração" é o balde final — qualquer função que não bate com
// nenhuma palavra-chave cai aqui (era chamado de "Outros" antes).
const ESCALA_GRUPOS = ['Supervisores', 'Líder de Operações', 'Auxiliar Líder', 'Auxiliar de Rampa', 'Operadores', 'PAX', 'Limpeza', 'GSE', 'Administração'];
function escalaGrupoDaFuncao(funcaoRaw) {
  const f = String(funcaoRaw || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (!f) return 'Administração';
  if (f.includes('PASSAGEIRO')) return 'PAX'; // Atendimento/Coord./Agente Serv. Passageiro (líder ou não)
  if (f.includes('LIMPEZA')) return 'Limpeza'; // ASG Limpeza, Encarregado de Limpeza, Supervisor de Limpeza
  if (f.includes('SUPERVISOR')) return 'Supervisores';
  if (f.includes('LIDER') && f.includes('RAMPA')) return 'Auxiliar Líder'; // AUX.LIDER DE RAMPA
  if (f.includes('AUXILIAR') && f.includes('RAMPA')) return 'Auxiliar de Rampa';
  // Aprendiz de LOGÍSTICA é rampa (confirmado com o cliente). O de
  // administrativo não: "APRENDIZ LEGAL ADM" segue em Administração. Por
  // isso a regra exige LOG, não só APRENDIZ.
  // Esta regra tem que existir dos DOIS lados — cadastro e dimensionamento
  // — senão as posições vão pra um grupo e as pessoas pra outro, e o
  // casamento acusa vaga descoberta com gente sobrando ao lado.
  if (f.includes('APRENDIZ') && f.includes('LOG')) return 'Auxiliar de Rampa';
  /* Esteira é trabalho de bagagem e carga, como ASA rampa e ASA triagem.
     Ficava em Administração só porque nenhuma regra a reconhecia e esse
     é o destino final — 84 posições e as pessoas delas no grupo errado,
     ainda que coerentes entre si. */
  if (f.includes('ESTEIRA')) return 'Auxiliar de Rampa';
  if (f.includes('LIDER')) return 'Líder de Operações';
  if (f.includes('OPERADOR')) return 'Operadores';
  if (f.includes('MECANIC') || f.includes('MANUTEN') || f.includes('SERRALHEIRO') || f.includes('PINTOR') || f.includes('ELETRIC')) return 'GSE';
  return 'Administração';
}
function escalaFuncaoGrupoDoColab(c) {
  const funcao = window.eoColabs?.get(c.matricula)?.funcao || c.funcao_manual || '';
  const label = escalaGrupoDaFuncao(funcao);
  return { codigo: label, label };
}
function escalaEscapeAttr(s) {
  return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function escalaToggleAgruparTurno() {
  window._escalaAgruparPorTurno = !window._escalaAgruparPorTurno;
  try { localStorage.setItem('gde_escala_agrupar', window._escalaAgruparPorTurno ? '1' : '0'); } catch (_) {}
  escalaGradeAtualiza();
  escalaSincronizarBotoesEstado();
}

// ── Controles de organização dos grupos/setores ────────
// Clique no cabeçalho de Matrícula/Nome/Turno/Setor/Entrada — funciona nos
// dois modos (lista simples e agrupada por grupo/setor). Clicar nesse
// cabeçalho vale mais que a ordem manual de arrastar (é uma escolha
// explícita); "Ordenar automático" limpa e volta pro padrão de novo.
/* Os critérios que a lista aceita. São os mesmos do clique no cabeçalho
   da grade completa — um catálogo só, para não existirem dois jeitos
   "quase iguais" de ordenar discordando entre si. */
const ESCALA_ORDENACOES = [
  { valor: '',          label: 'Automático (função, horário, nome)' },
  { valor: 'entrada',   label: 'Horário de entrada' },
  { valor: 'nome',      label: 'Nome' },
  { valor: 'matricula', label: 'Matrícula' },
  { valor: 'funcao',    label: 'Função' },
  { valor: 'ch',        label: 'Carga horária' },
  { valor: 'turno',     label: 'Turno (pelo horário)' },
];
const escalaOrdemColunaAtual = () => window._escalaOrdemColuna || '';

function escalaSetOrdemColuna(valor) {
  /* Trocar de critério volta para crescente. Herdar o decrescente do
     critério anterior faria "Nome" abrir em Z–A sem ninguém pedir. */
  escalaPendente('ordem', { coluna: valor || null, direcao: 'asc' });
  const dir = document.getElementById('escala-ordem-direcao');
  if (dir) { dir.value = 'asc'; dir.disabled = !valor; }
}

function escalaSetOrdemDirecao(valor) {
  const pend = (window._escalaPendentes || {}).ordem;
  const coluna = pend ? pend.coluna : (window._escalaOrdemColuna || null);
  escalaPendente('ordem', { coluna, direcao: valor === 'desc' ? 'desc' : 'asc' });
}

function escalaOrdenarPorColuna(coluna) {
  if (window._escalaOrdemColuna === coluna) {
    window._escalaOrdemDirecao = window._escalaOrdemDirecao === 'desc' ? 'asc' : 'desc';
  } else {
    window._escalaOrdemColuna = coluna;
    window._escalaOrdemDirecao = 'asc';
  }
  try {
    localStorage.setItem('gde_escala_ordem_coluna', window._escalaOrdemColuna);
    localStorage.setItem('gde_escala_ordem_direcao', window._escalaOrdemDirecao);
  } catch (_) {}
  escalaGradeAtualiza();
}

/* As caixas dos grupos que existem no mês carregado, com a contagem.

   A contagem ao lado faz trabalho de verdade: é por ela que se percebe
   um grupo com gente a menos sem precisar abrir a escala. */
function escalaCaixasDeGrupo() {
  const colabs = window._escalaColabs || [];
  const contagem = new Map();
  for (const c of colabs) {
    const g = escalaFuncaoGrupoDoColab(c).label || 'Sem função';
    contagem.set(g, (contagem.get(g) || 0) + 1);
  }

  const visiveis = window._escalaGruposVisiveis;

  /* A lista vinha só dos COLABORADORES, e isso prendia quem filtrasse.

     Numa Capacity recém-montada não há ninguém: só posições vazias. A
     lista saía vazia, e quem tivesse marcado um grupo não tinha caixa
     nenhuma para desmarcar — o filtro ficava preso naquele grupo, sem
     saída pela própria tela que o criou.

     Agora a lista é a união de três coisas: quem está na escala, o que a
     malha pede, e o que está marcado agora. A última parcela é a que
     garante a saída: um grupo escolhido sempre aparece para poder ser
     desescolhido, mesmo que tenha deixado de existir no mês. */
  const chaves = new Set(contagem.keys());
  if (escalaEhCapacity()) {
    for (const [g] of escalaMalhaDoDimensionamento()) chaves.add(g);
  }
  if (visiveis) for (const g of visiveis) chaves.add(g);

  // Ordem canônica, para a lista não dançar entre um mês e outro.
  const presentes = [...chaves].sort((a, b) => {
    const ia = ESCALA_GRUPOS.indexOf(a), ib = ESCALA_GRUPOS.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  if (!presentes.length) {
    return '<div class="escala-grupos-vazio">Nenhum grupo neste mês — nem na escala, nem no dimensionamento.</div>';
  }
  const pedido = (g) => (escalaEhCapacity() ? escalaPedidosDoGrupo(g).total : 0);
  const linhas = presentes.map((g) => {
    const pessoas = contagem.get(g) || 0;
    const vagas = pedido(g);
    /* Mostra gente E posições: num grupo só com vagas, "0" sozinho
       pareceria grupo inexistente — e é justamente o que falta
       preencher. */
    const n = vagas ? `${pessoas}/${vagas}` : String(pessoas);
    return `<label class="escala-grupo-caixa">
      <input type="checkbox" value="${escalaEscapeAttr(g)}" onchange="escalaAtualizarGruposEscolhidos()"
        ${(!visiveis || visiveis.has(g)) ? 'checked' : ''}>
      <span class="nome">${escalaEscapeAttr(g)}</span>
      <span class="qtd" title="${pessoas} pessoa(s)${vagas ? ` de ${vagas} posição(ões) no dimensionamento` : ''}">${n}</span>
    </label>`;
  }).join('');
  return `<div class="escala-grupos-acoes">
      <button type="button" onclick="escalaMarcarTodosGrupos(true)">Marcar todos</button>
      <button type="button" onclick="escalaMarcarTodosGrupos(false)">Desmarcar todos</button>
    </div>${linhas}`;
}

/* Com nove grupos, "quero ver só um" eram oito cliques de desmarcar.
   Desmarcar todos e marcar um são dois. */
function escalaMarcarTodosGrupos(marcar) {
  const painel = document.getElementById('escala-grupos-painel');
  if (!painel) return;
  painel.querySelectorAll('input[type="checkbox"]').forEach((cx) => { cx.checked = marcar; });
  escalaAtualizarGruposEscolhidos();
}

/* ──────────────────────────────────────────────────────────────
   Escolher não é o mesmo que aplicar

   Antes, cada caixa marcada remontava a grade na hora. Com 289 pessoas
   e 31 dias, quem quer ver três grupos clicava três vezes e esperava
   três vezes — e via a tela pular embaixo do menu enquanto escolhia.

   Agora a escolha fica pendente, o rodapé diz o que está esperando e o
   Aplicar leva tudo de uma vez. Só o que remonta a grade entra aqui;
   densidade, por exemplo, é troca de classe CSS e continua instantânea,
   porque esperar por ela seria pior do que o custo dela.
   ────────────────────────────────────────────────────────────── */

const ESCALA_PENDENTES = {
  grupos:   { lê: () => window._escalaGruposVisiveis,
              grava: (v) => { window._escalaGruposVisiveis = v; escalaSalvarGruposVisiveis(); },
              compara: (v) => (v ? [...v].sort().join('|') : ''),
              rotulo: (v) => (v ? `${v.size} grupo(s)` : 'todos os grupos') },
  subbloco: { lê: () => window._escalaCriterioSubBloco,
              grava: (v) => { window._escalaCriterioSubBloco = v;
                              try { localStorage.setItem('gde_escala_criterio_subbloco', v); } catch (_) {} },
              compara: (v) => String(v == null ? '' : v),
              rotulo: () => 'sub-blocos' },
  ordem:    { lê: () => ({ coluna: window._escalaOrdemColuna || null,
                           direcao: window._escalaOrdemDirecao === 'desc' ? 'desc' : 'asc' }),
              grava: (v) => {
                window._escalaOrdemColuna = v.coluna || null;
                window._escalaOrdemDirecao = v.direcao === 'desc' ? 'desc' : 'asc';
                try {
                  localStorage.setItem('gde_escala_ordem_coluna', window._escalaOrdemColuna || '');
                  localStorage.setItem('gde_escala_ordem_direcao', window._escalaOrdemDirecao);
                } catch (_) {}
              },
              compara: (v) => `${(v && v.coluna) || ''}|${(v && v.direcao) || 'asc'}`,
              rotulo: (v) => {
                const c = ESCALA_ORDENACOES.find((o) => o.valor === ((v && v.coluna) || ''));
                return `ordenar por ${(c ? c.label : 'automático').toLowerCase()}`;
              } },
  agrupamento: { lê: () => escalaAgrupamento(),
              grava: (v) => {
                window._escalaAgrupamento = v;
                try { localStorage.setItem('gde_escala_agrupamento', v); } catch (_) {}
              },
              compara: (v) => String(v || 'funcao'),
              rotulo: (v) => (v === 'turno' ? 'agrupar por turno' : 'agrupar por função') },
  blocos:   { lê: () => !!window._escalaBlocosRecolhidos,
              grava: (v) => { window._escalaBlocosRecolhidos = !!v;
                              try { localStorage.setItem('gde_escala_blocos_recolhidos', v ? '1' : '0'); } catch (_) {} },
              compara: (v) => (v ? '1' : '0'),
              rotulo: (v) => (v ? 'blocos recolhidos' : 'blocos abertos') },
};

/* Guarda a escolha e avisa o rodapé. Fora do menu — na barra de chips,
   por exemplo — não há Aplicar para clicar, então aplica na hora. */
function escalaPendente(chave, valor) {
  const reg = ESCALA_PENDENTES[chave];
  if (!reg) return;
  if (!escalaMenuFerramentasAberto()) {
    reg.grava(valor);
    escalaGradeAtualiza();
    return;
  }
  window._escalaPendentes = window._escalaPendentes || {};
  window._escalaPendentes[chave] = valor;
  escalaMarcarPendencia();
}

/* Diz o que está esperando, para o Aplicar nunca ser um botão que às
   vezes não faz nada sem explicar por quê. */
function escalaMarcarPendencia() {
  const pend = window._escalaPendentes || {};
  const mudou = Object.keys(pend).filter((k) => {
    const reg = ESCALA_PENDENTES[k];
    return reg && reg.compara(pend[k]) !== reg.compara(reg.lê());
  });
  const aviso = document.getElementById('escala-ferr-pendente');
  if (aviso) {
    aviso.textContent = mudou.length
      ? `Esperando: ${mudou.map((k) => ESCALA_PENDENTES[k].rotulo(pend[k])).join(', ')} — clique em Aplicar`
      : '';
  }
  const btn = document.getElementById('escala-ferr-aplicar');
  if (btn) btn.classList.toggle('escala-ferr-aplicar-ativo', mudou.length > 0);
}

function escalaAtualizarGruposEscolhidos() {
  const painel = document.getElementById('escala-grupos-painel');
  if (!painel) return;
  const caixas = [...painel.querySelectorAll('input[type="checkbox"]')];
  const marcados = caixas.filter((i) => i.checked).map((i) => i.value);
  /* Tudo marcado é "sem filtro", não "filtro com todos". A diferença
     aparece depois: com um conjunto fixo, um grupo que surgir no mês
     seguinte nasce escondido, e ninguém liga uma coisa à outra. */
  const todos = marcados.length === caixas.length;
  escalaPendente('grupos', (!marcados.length || todos) ? null : new Set(marcados));
}

function escalaAplicarFiltrosMenu() {
  const pend = window._escalaPendentes || {};
  for (const k of Object.keys(pend)) {
    const reg = ESCALA_PENDENTES[k];
    if (reg) reg.grava(pend[k]);
  }
  window._escalaPendentes = {};
  escalaMarcarPendencia();
  escalaGradeAtualiza();
  escalaToggleMenuFerramentas(false);
}

/* Fechar sem aplicar descarta o que estava escolhido — e as caixas
   voltam a mostrar o que está valendo, não o que foi abandonado. */
function escalaDescartarPendentes() {
  window._escalaPendentes = {};
  escalaMarcarPendencia();
}

/* Devolve os controles ao que está valendo de fato. Sem isso, quem
   desmarcou três grupos e fechou o menu reabriria vendo as caixas
   desmarcadas e a grade cheia — dois estados discordando na mesma tela. */
function escalaSincronizarControlesMenu() {
  const painel = document.getElementById('escala-grupos-painel');
  if (painel) {
    const visiveis = window._escalaGruposVisiveis;
    painel.querySelectorAll('input[type="checkbox"]').forEach((cx) => {
      cx.checked = !visiveis || visiveis.has(cx.value);
    });
  }
  const sel = (fn, valor) => {
    const el = [...document.querySelectorAll('#escala-ferramentas select')]
      .find((s) => (s.getAttribute('onchange') || '').includes(fn));
    if (el) el.value = valor;
  };
  sel('escalaSetOrdemColuna', escalaOrdemColunaAtual());
  const dir = document.getElementById('escala-ordem-direcao');
  if (dir) {
    dir.value = window._escalaOrdemDirecao === 'desc' ? 'desc' : 'asc';
    dir.disabled = !escalaOrdemColunaAtual();
  }
  sel('escalaSetCriterioSubBloco', escalaCriterioSubBloco());
  sel('escalaSetBlocosRecolhidos', window._escalaBlocosRecolhidos ? '__recolhido__' : '__expandido__');
}

function escalaSalvarGruposVisiveis() {
  try {
    localStorage.setItem('gde_escala_grupos_visiveis', window._escalaGruposVisiveis ? JSON.stringify([...window._escalaGruposVisiveis]) : '');
  } catch (_) {}
}

function escalaSetBlocosRecolhidos(valor) {
  escalaPendente('blocos', valor === '__recolhido__');
}

// Densidade da grade — "compacto" reduz padding e fonte via classe CSS
// (.escala-compacto no wrap), pra caber mais gente na tela sem rolar,
// sem precisar duplicar cada estilo inline de célula em dois tamanhos.
function escalaSetDensidade(valor) {
  window._escalaDensidade = valor === 'compacto' ? 'compacto' : 'confortavel';
  try { localStorage.setItem('gde_escala_densidade', window._escalaDensidade); } catch (_) {}
  const wrap = document.getElementById('escala-grade-wrap');
  if (wrap) wrap.classList.toggle('escala-compacto', window._escalaDensidade === 'compacto');
  escalaAtualizarChips();
  // Mudar a densidade muda a altura do cabeçalho — sem remedir, a linha
  // "Trabalhando no dia" fica flutuando por cima ou por baixo dele.
  escalaAjustarStickyOffset();
}

/* Três níveis de coluna, girando sempre na mesma ordem.

   O enxuto é o padrão: matrícula, nome, função e CH, com as pessoas
   agrupadas por função e as conferências de 6 dias e domingo ao lado dos
   dias. É o que se usa para distribuir folga, que é o trabalho do dia a
   dia.

   Turno e os dois intervalos não sumiram — eles vivem no modo completo.
   São campos de configurar uma vez, não de olhar o tempo todo, e manter
   os três níveis é o que permite enxugar a tela sem tirar função de
   ninguém. */
const ESCALA_MODOS_COLUNA = {
  enxuto:    { rotulo: 'Colunas: enxutas',   proximo: 'essencial',
               desc: 'Matrícula, nome, função e CH, com as pessoas agrupadas por função' },
  essencial: { rotulo: 'Colunas: essenciais', proximo: 'completo',
               desc: 'Acrescenta seleção, entrada, saída e folgas' },
  completo:  { rotulo: 'Colunas: completas',  proximo: 'enxuto',
               desc: 'Tudo, inclusive turno e os dois intervalos' },
};
/* Por que agrupar: por função (o padrão) ou por turno.

   São duas perguntas diferentes feitas à mesma escala. Por função:
   "tenho ASG suficiente?". Por turno: "tenho gente bastante na
   madrugada do dia 14?". A segunda é a que decide se a operação roda, e
   até agora não havia como fazê-la sem contar linha a linha. */
const ESCALA_AGRUPAMENTOS = ['funcao', 'turno', 'setor'];
const escalaAgrupamento = () =>
  (ESCALA_AGRUPAMENTOS.includes(window._escalaAgrupamento) ? window._escalaAgrupamento : 'funcao');

function escalaSetAgrupamento(valor) {
  escalaPendente('agrupamento', ESCALA_AGRUPAMENTOS.includes(valor) ? valor : 'funcao');
}

/* O setor de uma pessoa sai da POSIÇÃO que ela ocupa.

   O cadastro não tem campo de setor — quem tem é o dimensionamento, que
   traz a aba de origem de cada posição (LIMPEZA, RAMPA, TRIAGEM,
   OPERADOR, LIDER). Como na Capacity a pessoa está numa posição, o setor
   dela é o daquela posição.

   Por isso este agrupamento só existe na Capacity: na Base não há
   posição de onde tirá-lo, e inventar um setor por semelhança de função
   seria apresentar palpite como dado. */
function escalaSetorDaPessoa(c, ano, mesNum, diasNoMes) {
  const entrada = escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes);
  if (!entrada) return 'Sem posição';
  const grupo = escalaFuncaoGrupoDoColab(c).label;
  const malha = escalaMalhaDoDimensionamento().get(grupo);
  if (!malha) return 'Sem setor';
  const fam = escalaFamiliaDaFuncao(window.eoColabs?.get(c.matricula)?.funcao || c.funcao_manual || '');
  let semFuncao = null;
  for (const [, h] of malha) {
    if (h.entrada !== entrada) continue;
    if (escalaCompatFuncoes(h.funcao, fam)) return h.setor || 'Sem setor';
    if (!semFuncao) semFuncao = h.setor || 'Sem setor';
  }
  return semFuncao || 'Sem setor';
}

/* A coluna Grupo liga e desliga, e começa ligada.

   Ligada porque é informação que o arquivo tem e a tela não mostrava;
   desligável porque são mais 150px numa grade que já disputa espaço com
   31 colunas de dia, e nem todo trabalho precisa do local à vista. */
function escalaMostrarColunaGrupo() {
  if (window._escalaColunaGrupo === undefined) {
    let v = null;
    try { v = localStorage.getItem('gde_escala_coluna_grupo'); } catch (_) {}
    window._escalaColunaGrupo = v === null ? true : v === '1';
  }
  return !!window._escalaColunaGrupo;
}
function escalaSetColunaGrupo(valor) {
  window._escalaColunaGrupo = valor === '1' || valor === true;
  try { localStorage.setItem('gde_escala_coluna_grupo', window._escalaColunaGrupo ? '1' : '0'); } catch (_) {}
  escalaGradeAtualiza();
  escalaMsg(window._escalaColunaGrupo
    ? 'Coluna Grupo à vista — é o local que o dimensionamento pede para cada posição.'
    : 'Coluna Grupo oculta.');
}

const escalaModoColunas = () =>
  (ESCALA_MODOS_COLUNA[window._escalaModoColunas] ? window._escalaModoColunas : 'enxuto');
// O layout enxuto vale para as duas escalas; o botão Colunas devolve as
// outras quando o trabalho pedir.
const escalaGradeEhEnxuta = () => escalaModoColunas() === 'enxuto' || escalaEhCapacity();

function escalaCiclarModoColunas() {
  window._escalaModoColunas = ESCALA_MODOS_COLUNA[escalaModoColunas()].proximo;
  try { localStorage.setItem('gde_escala_modo_colunas', window._escalaModoColunas); } catch (_) {}
  escalaGradeAtualiza();
  escalaSincronizarBotoesEstado();
}

// Salva o turno digitado/selecionado pro colaborador — igual qualquer outro
// campo manual da escala (update simples, nunca upsert, pra não sobrescrever
// o resto da linha que já existe).
async function escalaEditarTurno(matricula, valorSelecionado) {
  if (escalaVerificarTravada()) { escalaGradeAtualiza(); return; }
  let turno = valorSelecionado;
  if (turno === '__novo__') {
    const novo = prompt('Nome do novo turno (ex: Turno D, Operadores Noite):');
    if (!novo || !novo.trim()) { escalaGradeAtualiza(); return; } // cancelou — desfaz a seleção
    turno = novo.trim();
  }
  turno = turno || null;

  const { error } = await db.from('escala_colaborador').update({ turno })
    .eq('base', window._escalaBase).eq('mes', window._escalaMes).eq('cenario', escalaCenario()).eq('matricula', matricula);
  if (error) { escalaMsg('Erro ao salvar turno: ' + error.message, true); return; }

  const c = (window._escalaColabs||[]).find(x => x.matricula === matricula);
  if (c) c.turno = turno;
  escalaGradeAtualiza();
  escalaMsg(turno ? `Turno definido: ${turno}.` : 'Turno removido.');
}

// Igual escalaEditarTurno, só que pro Bloco de horário — o nível de
// agrupamento a mais dentro do Setor (pra juntar 23:00 com 00:00 no mesmo
// bloco, por exemplo, sem precisar de uma regra automática adivinhando
// isso sozinha).
async function escalaEditarBloco(matricula, valorSelecionado) {
  if (escalaVerificarTravada()) { escalaGradeAtualiza(); return; }
  let bloco = valorSelecionado;
  if (bloco === '__novo__') {
    const novo = prompt('Nome do novo bloco de horário (ex: Virada 23h-00h, Manhã):');
    if (!novo || !novo.trim()) { escalaGradeAtualiza(); return; }
    bloco = novo.trim();
  }
  bloco = bloco || null;

  const { error } = await db.from('escala_colaborador').update({ bloco_horario: bloco })
    .eq('base', window._escalaBase).eq('mes', window._escalaMes).eq('cenario', escalaCenario()).eq('matricula', matricula);
  if (error) { escalaMsg('Erro ao salvar bloco de horário: ' + error.message, true); return; }

  const c = (window._escalaColabs||[]).find(x => x.matricula === matricula);
  if (c) c.bloco_horario = bloco;
  escalaGradeAtualiza();
  escalaMsg(bloco ? `Bloco de horário definido: ${bloco}.` : 'Bloco de horário removido.');
}

// Linha de um colaborador — extraída pra função própria porque é usada tanto
// na lista simples quanto dentro de cada bloco de função/turno agrupado.
function escalaLinhaColabHTML(c, ci, ctx) {
  const { ano, mesNum, diasNoMes, leftMat, leftNome, BORDA, turnosExistentes, blocosExistentes, secOn } = ctx;
  const travada = !!window._escalaTravada;
  const dis = travada ? 'disabled' : '';
  const info = window.eoColabs?.get(c.matricula);
  // Quem foi cadastrado manualmente não vem do RH: função e CH ficam nos
  // campos próprios da linha (funcao_manual / ch_manual).
  const funcao = info?.funcao || c.funcao_manual || '—';
  const ch = info?.ch || c.ch_manual || '—';
  const horarioFixo = escalaPontoValeComoHorario()
    ? escalaHorarioFixoDoColab(c.matricula, ano, mesNum, diasNoMes) : null;
  const [entradaCalc, saidaCalc] = horarioFixo ? horarioFixo.split('-') : [null, null];
  const entrada = c.entrada_manual || entradaCalc || '';
  const saida = c.saida_manual || saidaCalc || '';
  const intInicio = c.intervalo_inicio_manual || '';
  const intFim = c.intervalo_fim_manual || '';
  const setor = escalaSetorDoTurno(entrada);

  const conteudo = escalaConteudoDoMes(c, ano, mesNum, diasNoMes);

  // Folgas do mês contra a meta da carga horária — evita ter que conferir
  // linha por linha contando F na mão.
  const folgasFeitas = conteudo.filter(i => i.status === 'F' || i.status === 'FA').length;
  const folgasMeta   = escalaMetaFolgasDoColab(ch, diasNoMes, ano, mesNum);
  const corFolgas    = folgasFeitas === folgasMeta ? '#5fa87a'
                     : folgasFeitas <  folgasMeta ? '#f6ad55' : '#fc8181';
  const dicaFolgas   = folgasFeitas === folgasMeta ? 'Meta de folgas batida'
                     : folgasFeitas <  folgasMeta ? `Faltam ${folgasMeta - folgasFeitas} folga(s) pra bater a meta de ${folgasMeta}`
                     : `${folgasFeitas - folgasMeta} folga(s) acima da meta de ${folgasMeta}`;
  /* POR QUE A META NÃO É SEMPRE 8.

     Quatro semanas cheias dão 8 folgas, e é o que a maior parte dos
     meses mostra. Quando o calendário parte uma semana na virada, o
     mês fica com um pedaço dela e a meta sobe para 9 — não é folga a
     mais, é a mesma semana contada aqui em vez de no mês vizinho. Sem
     esta explicação o 9 parece privilégio de alguém, e foi exatamente
     essa a dúvida que chegou da operação. */
  const explicaMeta = escalaExplicacaoDaMeta(folgasMeta, diasNoMes, ano, mesNum);

  // A cor de fundo vem de uma classe (não mais inline), porque as colunas
  // congeladas precisam pintar SÓLIDO com a mesma cor — antes usavam
  // background:inherit e herdavam "transparent", deixando o conteúdo dos
  // dias passar por baixo de Matrícula e Nome na rolagem horizontal.
  let html = `<tr data-mat="${c.matricula}" class="${ci % 2 === 0 ? '' : 'escala-zebra'}" data-escala-linha="${c.matricula}"`
    + ` data-grupo="${escalaEscapeAttr(ctx.grupoDaLinha || '')}" data-subbloco="${escalaEscapeAttr(ctx.subBlocoDaLinha || '')}"`
    + ` ondragover="escalaDragOver(event,'${c.matricula}')" ondragleave="escalaDragLeave(event)" ondrop="escalaDrop(event,'${c.matricula}')">`;
  html += `<td class="escala-fixa escala-alca" style="text-align:center;position:sticky;left:0;border:${BORDA};padding:0"
      draggable="${!travada}" ondragstart="escalaDragStart(event,'${c.matricula}')" ondragend="escalaDragEnd(event)"
      title="${travada ? 'Escala travada' : 'Arraste esta célula pra reordenar dentro do bloco'}">
    <div style="display:flex;align-items:center;justify-content:center;gap:2px;height:100%;cursor:${travada?'default':'grab'}">
      <span style="color:var(--text-muted);font-size:13px;line-height:1;user-select:none;opacity:${travada?.4:1}">⠿</span>
      <input type="checkbox" data-escala-check="${c.matricula}" ${window._escalaSelecionados?.has(c.matricula)?'checked':''} onchange="escalaToggleSelecao('${c.matricula}',this.checked)" onclick="event.stopPropagation()" title="Selecionar" style="margin:0;cursor:pointer">
    </div>
  </td>`;
  html += `<td class="escala-fixa" style="padding:2px 8px;position:sticky;left:${leftMat}px;border:${BORDA}"><input type="text" ${dis} value="${c.matricula}" onchange="escalaEditarMatricula('${c.matricula}',this.value)" style="width:100%;box-sizing:border-box;background:transparent;border:none;color:var(--text-primary);font-weight:500;text-overflow:ellipsis;padding:6px 0" title="Editar matrícula"></td>`;
  // Selo pra quem foi cadastrado na mão: a pessoa existe só nesta escala,
  // então Aderência e Headcount não sabem dela.
  const selo = c.fora_cadastro
    ? `<span class="escala-selo-fora" title="Fora do cadastro do RH — não aparece em Aderência nem no Headcount. Peça a regularização.">fora do RH</span>`
    : '';
  /* O selo "FA mês ant." saiu com a regra que o justificava: a folga
     agrupada era um privilégio que rodava entre a equipe, e saber quem
     já tinha tido decidia a vez do próximo. A folga conjugada não roda —
     é de todos, todo mês —, então o selo apareceria em todo mundo e não
     diria nada. O histórico continua existindo no filtro de situação,
     onde ele ainda responde a uma pergunta. */
  const seloFA = '';
  html += `<td class="escala-fixa escala-fixa-borda" style="padding:8px;color:var(--text-primary);font-weight:500;position:sticky;left:${leftNome}px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:${BORDA}" title="${escalaEscapeAttr(c.nome||'')}">${c.nome||''}${selo}${seloFA}</td>`;
  // Setor e Bloco saíram da grade: com o sub-bloco por Turno fazendo a
  // separação sozinho, eram duas colunas de 82px sempre em "—" nesta base.
  // O espaço foi pro Nome e pra Função, que viviam cortados. Os campos
  // continuam no banco e voltam a aparecer sozinhos em qualquer base que
  // já os use (ver escalaCriteriosSubBlocoDisponiveis).
  if (secOn) {
    html += `<td style="padding:8px 10px;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;border:${BORDA}">${setor}</td>`;
  }
  html += `<td style="padding:8px 10px;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border:${BORDA}" title="${funcao}">${funcao}</td>`;
  // Entrada leva a cor de destaque que antes estava na Saída: é o único
  // horário que se digita, e é dele que os outros dois são derivados.
  html += `<td style="text-align:center;border:${BORDA};padding:2px"><input type="text" ${dis} value="${entrada}" placeholder="--:--" maxlength="5" oninput="escalaMascaraHorario(this)" onchange="escalaEditarHorario('${c.matricula}','entrada',this.value)" title="Mudar a entrada recalcula a saída e o intervalo pela CH" style="width:100%;box-sizing:border-box;background:transparent;border:none;color:#f6ad55;font-weight:600;text-align:center;font-size:12px;padding:4px"></td>`;
  if (secOn) {
    html += `<td style="text-align:center;border:${BORDA};padding:2px"><input type="text" ${dis} value="${intInicio}" placeholder="--:--" maxlength="5" oninput="escalaMascaraHorario(this)" onchange="escalaEditarHorario('${c.matricula}','intervalo_inicio',this.value)" style="width:100%;box-sizing:border-box;background:transparent;border:none;color:var(--text-muted);text-align:center;font-size:12px;padding:4px" title="Início do intervalo"></td>`;
    html += `<td style="text-align:center;border:${BORDA};padding:2px"><input type="text" ${dis} value="${intFim}" placeholder="--:--" maxlength="5" oninput="escalaMascaraHorario(this)" onchange="escalaEditarHorario('${c.matricula}','intervalo_fim',this.value)" style="width:100%;box-sizing:border-box;background:transparent;border:none;color:var(--text-muted);text-align:center;font-size:12px;padding:4px" title="Fim do intervalo"></td>`;
  }
  // Saída não é mais editável: é sempre entrada + jornada + intervalo, pela
  // CH da pessoa. Deixar aberto convidava a digitar 07:00 num colaborador de
  // 180h que entra 00:00 e deveria sair 06:15, sem nada barrar.
  // A grade mostra o valor CALCULADO, nao o que esta gravado. A base veio de
  // importacao com saidas sem relacao com a entrada (11:00 com CH 210 saindo
  // 14:00, quando o certo e 19:00). Mostrar o valor salvo e esperar alguem
  // rodar "Recalcular saidas" deixava a tela errada ate la. O banco continua
  // sendo o que vale pra exportacao, entao a divergencia e contada e
  // sinalizada em vez de escondida.
  const saidaEsperada = escalaSaidaCalculada(entrada, ch);
  const divergente = !!(saidaEsperada && saida && saida !== saidaEsperada);
  if (divergente && Array.isArray(window._escalaSaidasDivergentes)) {
    window._escalaSaidasDivergentes.push({ matricula: c.matricula, nome: c.nome, salvo: saida, calculado: saidaEsperada });
  }
  // Saída recebe a cor discreta que antes estava na Entrada — é valor
  // calculado, não campo. Divergência com o banco vira vermelho + sublinhado
  // pontilhado, pra não se confundir com o laranja da Entrada.
  html += `<td class="escala-calculado${divergente?' escala-divergente':''}" style="text-align:center;border:${BORDA};padding:4px;color:${divergente?'#fc8181':'var(--text-secondary)'};font-size:12px;font-variant-numeric:tabular-nums"
    title="${divergente
      ? `Calculado ${saidaEsperada} pela CH ${ch}. No banco ainda esta ${saida} — rode \"Recalcular saidas pela CH\" no menu Mais acoes pra gravar.`
      : `Calculado: entrada + jornada da CH ${ch||'?'} + intervalo. Pra mudar, altere a Entrada.`}">${saidaEsperada || saida || '--:--'}</td>`;
  html += `<td style="text-align:center;color:var(--text-secondary);border:${BORDA}">${ch}</td>`;
  // Marca na própria linha quando o colaborador está fora das regras — o
  // resumo no rodapé diz QUANTOS, aqui mostra QUEM.
  const dias = escalaFolgasDoColab(c, ano, mesNum, diasNoMes, window._escalaDias);
  const agrupadas = new Set();
  for (let d = 1; d <= diasNoMes; d++) {
    if (window._escalaDias.get(`${c.matricula}|${d}`)?.status === 'FA') agrupadas.add(d);
  }
  const regras = escalaValidarRegrasFolga(dias, ano, mesNum, diasNoMes, agrupadas);
  const alertas = [];
  if (regras.maxSequencia > 6) alertas.push(`${regras.maxSequencia} dias seguidos trabalhando (limite 6)`);
  if (regras.domingos === 0) alertas.push('sem domingo de folga no mês');
  if (regras.domingos > 1) alertas.push(`${regras.domingos} domingos de folga`);
  if (regras.coladas > 0) {
    alertas.push(regras.conjugadas
      ? `${regras.coladas} par(es) de folgas coladas além da conjugada do mês`
      : `${regras.coladas} par(es) de folgas coladas`);
  }
  if (regras.ilhas && regras.ilhas.length) {
    const dias = regras.ilhas.join(', ');
    alertas.push(regras.ilhasFds.length
      ? `dia ${dias} trabalhado sozinho entre duas folgas, em fim de semana`
      : `dia ${dias} trabalhado sozinho entre duas folgas`);
  }
  regras.faInvalidas.forEach(f => alertas.push(`FA no dia ${f.dia}: ${f.motivo}`));
  const marcaRegra = alertas.length
    ? `<span style="color:${regras.maxSequencia > 6 || regras.domingos === 0 ? '#fc8181' : 'var(--amber)'};margin-left:3px">${escalaIconeSolto('alert', 10)}</span>`
    : '';
  const tituloCel = alertas.length ? `${dicaFolgas}\n\n${alertas.map(a => '⚠ ' + a).join('\n')}` : dicaFolgas;
  html += `<td style="text-align:center;border:${BORDA};color:${corFolgas};font-weight:700;font-size:11px;font-variant-numeric:tabular-nums;white-space:nowrap" title="${escalaEscapeAttr(tituloCel)}">${folgasFeitas}/${folgasMeta}${explicaMeta ? `<span class="escala-meta-nota" title="${escalaEscapeAttr(explicaMeta.titulo)}">${explicaMeta.marca}</span>` : ''}${marcaRegra}</td>`;
  conteudo.forEach((item, i) => {
    const dia = i+1;
    const dow = new Date(ano, mesNum-1, dia).getDay();
    const dataISO = `${ano}-${String(mesNum).padStart(2,'0')}-${String(dia).padStart(2,'0')}`;
    const feriado = window._escalaFeriados?.get(dataISO);
    const fimDeSemana = dow === 0 || dow === 6;
    const bgCel = feriado ? 'rgba(252,129,129,.08)' : fimDeSemana ? 'var(--bg-hover)' : 'transparent';
    const editavel = item.editavel && !travada;
    html += `<td data-mat="${c.matricula}" data-dia="${dia}" onclick="${editavel?`escalaSelecionarCelula('${c.matricula}',${dia},this)`:''}" style="padding:2px;height:var(--escala-row-h,32px);cursor:${editavel?'pointer':'default'};background:${bgCel};border:${BORDA}" title="${feriado?feriado.nome:(item.detalhe||'')}">${escalaCelHTML(item)}</td>`;
  });
  html += `</tr>`;
  return html;
}

// Linha de cabeçalho de bloco (função ou turno) + linha de subtotal de
// folgas por dia daquele bloco — mesma definição de "folga" usada no
// restante do módulo (F/FA/J/CH conta, K não conta porque continua sendo
// dia de trabalho).
// ── Sub-bloco dentro do grupo ──────────────────────────
// O agrupamento antes descia por Setor → Bloco, os dois campos MANUAIS.
// Como quase ninguém preenche, todo mundo caía no mesmo balde: os 4
// supervisores de BEL apareciam juntos mesmo sendo 2 de noite (22:00 e
// 23:00) e 2 de manhã (10:00 e 11:00). Agora o critério é escolhido, e o
// padrão é o Turno automático — que já separa esse caso sozinho, sem
// depender de ninguém cadastrar nada.
const ESCALA_CRITERIOS_SUBBLOCO = [
  { valor: 'turno',   label: 'Turno (pelo horário)', dica: 'Alpha, Bravo, Charlie ou Delta, calculado pelo horário de entrada' },
  { valor: 'horario', label: 'Horário exato',        dica: 'Separa 22:00 de 23:00 — cada horário de entrada/saída vira um sub-bloco' },
  { valor: 'setor',   label: 'Setor (manual)',       dica: 'Usa o campo Setor preenchido na linha de cada pessoa' },
  { valor: 'bloco',   label: 'Bloco (manual)',       dica: 'Usa o campo Bloco preenchido na linha de cada pessoa' },
  { valor: 'nenhum',  label: 'Sem sub-bloco',        dica: 'Só o grupo de função, sem dividir por horário' },
];

// Setor e Bloco saíram da grade, então só fazem sentido como critério de
// sub-bloco numa base que JÁ tenha esses campos preenchidos (de importação
// ou de uso anterior). Numa base onde estão todos vazios — o caso de BEL —
// a opção some do seletor em vez de virar um "(sem setor)" único e inútil.
function escalaCriteriosSubBlocoDisponiveis() {
  const colabs = window._escalaColabs || [];
  const temSetor = colabs.some(c => c.turno);
  const temBloco = colabs.some(c => c.bloco_horario);
  return ESCALA_CRITERIOS_SUBBLOCO.filter(c =>
    (c.valor !== 'setor' || temSetor) && (c.valor !== 'bloco' || temBloco));
}

function escalaCriterioSubBloco() {
  const escolhido = window._escalaCriterioSubBloco || 'turno';
  // Se a base deixou de ter Setor/Bloco preenchido e o critério salvo era
  // um desses, cai pro padrão em vez de agrupar tudo num balde só.
  return escalaCriteriosSubBlocoDisponiveis().some(c => c.valor === escolhido) ? escolhido : 'turno';
}

// Rótulo do sub-bloco de um colaborador, no critério ativo. É a chave do
// agrupamento e o texto do cabeçalho — por isso o horário exato já sai
// formatado pra leitura ("22:00 às 02:00").
function escalaSubBlocoDoColab(c, ano, mesNum, diasNoMes, criterio) {
  const crit = criterio || escalaCriterioSubBloco();
  if (crit === 'nenhum') return null;
  if (crit === 'setor')  return c.turno || '(sem setor)';
  if (crit === 'bloco')  return c.bloco_horario || '(sem bloco)';

  const entrada = escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes);
  if (crit === 'horario') {
    if (!entrada) return '(sem horário)';
    const horarioFixo = escalaPontoValeComoHorario()
      ? escalaHorarioFixoDoColab(c.matricula, ano, mesNum, diasNoMes) : null;
    const saidaCalc = horarioFixo ? horarioFixo.split('-')[1] : null;
    const saida = c.saida_manual || saidaCalc;
    return saida ? `${entrada} às ${saida}` : entrada;
  }
  return entrada ? escalaSetorDoTurno(entrada) : '(sem horário)';
}

function escalaSetCriterioSubBloco(valor) {
  escalaPendente('subbloco', valor);
}

// Ordena os sub-blocos: primeiro pelo horário de entrada de quem está
// dentro (Alpha antes de Bravo antes de Charlie antes de Delta, e 10:00
// antes de 22:00), com os "sem X" sempre por último. Ordenar o rótulo
// como texto puro colocaria "Turno Alpha" antes de "Turno Bravo" por
// acaso, mas quebraria no critério de horário exato.
function escalaOrdenarSubBlocos(entradas, ano, mesNum, diasNoMes) {
  const chave = (lista) => {
    const entradas = lista
      .map(c => escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes))
      .filter(Boolean)
      .sort();
    return entradas[0] || 'zz';
  };
  return [...entradas].sort((a, b) => {
    const semA = /^\(sem /.test(a[0]), semB = /^\(sem /.test(b[0]);
    if (semA !== semB) return semA ? 1 : -1;
    return chave(a[1]).localeCompare(chave(b[1])) || a[0].localeCompare(b[0], 'pt-BR');
  });
}

function escalaBlocoHeaderHTML(label, contagem, nivel, NCOLS, filtroBotoes) {
  const bg = nivel === 'funcao' ? 'var(--bg-surface)' : nivel === 'turno-a' ? 'rgba(0,160,210,.12)' : nivel === 'turno-b' ? 'rgba(159,122,234,.12)' : 'var(--bg-hover)';
  const cor = nivel === 'funcao' ? 'var(--text-primary)' : nivel === 'turno-a' ? 'var(--blue)' : nivel === 'turno-b' ? 'var(--purple)' : 'var(--text-secondary)';
  const paddingLeft = nivel === 'funcao' ? '10px' : nivel === 'bloco' ? '42px' : '26px';

  // "Gerar folgas" e "Remover folgas" andam em par: antes só dava pra
  // gerar por grupo, e pra tirar era o "Limpar folgas/status" da barra de
  // cima, que apaga a base+mês inteiros. Agora o mesmo recorte que gera
  // também desfaz. Os dois aceitam o filtro de sub-bloco, então dá pra
  // regerar só o turno da noite dos supervisores sem tocar no da manhã.
  let botoesHtml = '';
  if (filtroBotoes) {
    // O onclick vai entre aspas SIMPLES porque o argumento é um JSON com
    // aspas duplas. Por isso o escape precisa cobrir a apóstrofe também —
    // escalaEscapeAttr sozinho não cobre, e um rótulo com apóstrofe
    // fecharia o atributo no meio.
    const arg = String(JSON.stringify(filtroBotoes))
      .replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const alvo = escalaEscapeAttr(filtroBotoes.subBloco ? `${filtroBotoes.grupo} · ${filtroBotoes.subBloco}` : filtroBotoes.grupo);
    botoesHtml = `
      <button class="adh-refresh-btn" style="padding:3px 10px;font-size:10px;margin-left:12px" onclick='escalaGerarFolgasAuto(${arg})' title="Gera folgas automáticas só pra ${alvo}">${escalaIcone('zap')}Gerar folgas</button>
      <button class="adh-refresh-btn" style="padding:3px 10px;font-size:10px;margin-left:6px;color:#fc8181" onclick='escalaRemoverFolgas(${arg})' title="Apaga as folgas (F e FA) só de ${alvo} — não mexe em férias, afastamento nem curso">${escalaIcone('trash')}Remover folgas</button>`;
  }

  return `<tr class="escala-bloco-header"><td colspan="${NCOLS}" style="padding:6px ${paddingLeft};background:${bg}">
    <div style="display:flex;align-items:center">
      <span style="font-weight:600;color:${cor};font-size:${nivel==='funcao'?'12.5px':'11.5px'}">${label}</span>
      <span style="color:${cor};opacity:.75;font-size:11px;margin-left:8px">${contagem} pessoa${contagem===1?'':'s'}</span>
      ${botoesHtml}
    </div>
  </td></tr>`;
}
function escalaBlocoTrabalhandoPorDia(colabsDoBloco, ano, mesNum, diasNoMes) {
  const porDia = new Array(diasNoMes).fill(0);
  colabsDoBloco.forEach(c => {
    escalaConteudoDoMes(c, ano, mesNum, diasNoMes).forEach((item, i) => {
      if (!item.status) porDia[i]++; // sem status = trabalhando, mesmo critério da linha "Trabalhando no dia" do topo
    });
  });
  return porDia;
}
function escalaBlocoSubtotalHTML(label, colabsDoBloco, ano, mesNum, diasNoMes, NCOLS_FIXAS, forte, BORDA) {
  const porDia = escalaBlocoTrabalhandoPorDia(colabsDoBloco, ano, mesNum, diasNoMes);
  // Antes usava var(--bg-hover), quase invisível (3% de opacidade) — trocado
  // por um tom com um pouco mais de presença, pra separar visualmente
  // "linha de resumo" de "linha de pessoa" ao escanear a tela rápido.
  const bg = forte ? 'rgba(0,160,210,.10)' : 'rgba(255,255,255,.045)';
  const peso = forte ? '700' : '600';
  const borda = forte ? 'border-top:1px solid rgba(0,160,210,.25);border-bottom:1px solid rgba(0,160,210,.25)' : 'border-top:1px solid var(--border)';
  const corBase = forte ? 'var(--blue)' : 'var(--text-secondary)';

  // Mediana do próprio bloco como referência — mais estável que a média,
  // que um único dia atípico já puxa. O desvio é medido contra ela.
  const ordenado = [...porDia].sort((a, b) => a - b);
  const mediana = ordenado.length
    ? (ordenado.length % 2 ? ordenado[(ordenado.length-1)/2]
                           : (ordenado[ordenado.length/2 - 1] + ordenado[ordenado.length/2]) / 2)
    : 0;

  return `<tr style="background:${bg};${borda}">
    <td colspan="${NCOLS_FIXAS}" style="padding:5px 10px;color:${corBase};font-size:11px;text-align:right;font-weight:${peso};border:${BORDA}" title="Mediana do bloco: ${mediana} pessoa(s)/dia. Números coloridos indicam quanto o dia foge dela.">${label} — trabalhando no dia ${escalaIconeSolto('arrowRight', 11)}</td>
    ${porDia.map((n, i) => {
      const { cor, dica } = escalaCorDesvioCobertura(n, mediana, i + 1);
      return `<td style="text-align:center;border:${BORDA};color:${cor || corBase};font-weight:${peso};font-size:11px" title="${dica}">${n}</td>`;
    }).join('')}
  </tr>`;
}

// Cor do número pela distância à mediana do bloco. O objetivo é achar o
// dia fora da curva sem precisar comparar coluna por coluna com o olho:
//   até 1 pessoa de diferença  → cor normal (variação esperada)
//   2 pessoas                  → laranja (atenção)
//   3 ou mais                  → vermelho (fora da curva)
// Falta de gente pesa mais que sobra: um dia com 3 a menos compromete a
// operação, um dia com 3 a mais só é ineficiente.
function escalaCorDesvioCobertura(valor, mediana, dia) {
  const desvio = valor - mediana;
  const abs = Math.abs(desvio);
  const sentido = desvio < 0 ? 'abaixo' : 'acima';
  const dica = abs === 0
    ? `${valor} pessoa(s) — igual à mediana do bloco`
    : `${valor} pessoa(s) · ${abs} ${sentido} da mediana (${mediana})`;

  if (abs < 2) return { cor: null, dica };
  if (desvio <= -3) return { cor: '#fc8181', dica: `${dica} — falta gente nesse dia` };
  if (desvio <= -2) return { cor: '#f6ad55', dica };
  if (desvio >= 3)  return { cor: '#63b3ed', dica: `${dica} — sobra gente nesse dia` };
  return { cor: '#8fb8d8', dica };
}

/* ── a grade da Escala Enxuta ──────────────────────────
   Dez colunas: matrícula, nome, função, CH, os dias do mês, as duas
   conferências e a contagem de folgas, com entrada e saída fechando. As
   conferências não guardam nada — elas recalculam a cada clique, usando o
   mesmo escalaValidarRegrasFolga que as outras telas usam. */
/* ══════════════════════════════════════════════════════
   A lista, ordenada e filtrada — uma só, para as duas grades

   A grade enxuta lia window._escalaColabs cru: a ordem do banco, sem
   ordenação e sem o filtro de Situação. Era isso que fazia os horários
   parecerem embaralhados dentro de cada bloco — não havia critério
   nenhum, e o "Organizar por" da grade completa nunca chegava aqui.

   Agora as duas grades pedem a lista no mesmo lugar, então ordenar passa
   a valer onde se olha.
   ══════════════════════════════════════════════════════ */
function escalaValorDaColuna(c, coluna, ano, mesNum, diasNoMes) {
  const entradaDoColab = (x) => escalaEntradaEfetivaDoColab(x, ano, mesNum, diasNoMes);
  {
    switch (coluna) {
      case 'matricula': return String(c.matricula || '');
      case 'nome': return String(c.nome || '');
      case 'turno': return escalaSetorDoTurno(entradaDoColab(c));
      case 'setor': return String(c.turno || '');
      case 'bloco': return String(c.bloco_horario || '');
      case 'funcao': return escalaFuncaoGrupoDoColab(c).label || '';
      // CH com zero à esquerda: a comparação é de texto, e sem isso "90H"
      // viria depois de "180H", que é o contrário do que se espera.
      case 'ch': return String(window.eoColabs?.get(c.matricula)?.ch || c.ch_manual || '')
        .replace(/\D/g, '').padStart(4, '0');
      case 'entrada': default: return entradaDoColab(c);
    }
  }
}

function escalaColabsOrdenados(ano, mesNum, diasNoMes) {
  const entradaDoColab = (c) => escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes);
  const valorColuna = (c, col) => escalaValorDaColuna(c, col, ano, mesNum, diasNoMes);

  const coluna = window._escalaOrdemColuna || null;
  const direcao = window._escalaOrdemDirecao === 'desc' ? -1 : 1;
  const lista = [...(window._escalaColabs || [])];

  if (coluna) {
    lista.sort((a, b) => direcao * String(valorColuna(a, coluna))
      .localeCompare(String(valorColuna(b, coluna)), 'pt-BR', { numeric: true }));
  } else {
    /* Automático. A ordem manual de arrastar vence, quando existe; fora
       isso, função, depois horário, depois nome — que é como a escala é
       lida em papel. */
    lista.sort((a, b) => {
      const oa = a.ordem_manual, ob = b.ordem_manual;
      if (oa != null && ob != null) return oa - ob;
      if (oa != null) return -1;
      if (ob != null) return 1;
      const fa = window.eoColabs?.get(a.matricula)?.funcao || '';
      const fb = window.eoColabs?.get(b.matricula)?.funcao || '';
      // String() nos dois lados: um comparador que estoura derruba a
      // ordenação inteira, e com ela a grade — caro demais para economizar
      // uma conversão.
      return fa.localeCompare(fb, 'pt-BR')
        || String(entradaDoColab(a) || '').localeCompare(String(entradaDoColab(b) || ''))
        || String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR');
    });
  }
  /* O filtro de dia entra DEPOIS do de situação e antes do agrupamento,
     pelo mesmo motivo que o outro: os sub-blocos e as contagens por dia
     têm de refletir quem sobrou, em vez de mostrar faixa de turno com
     gente que o filtro tirou. */
  return escalaAplicarFiltroDia(
    escalaAplicarFiltroSituacao(lista, ano, mesNum, diasNoMes), ano, mesNum, diasNoMes);
}

/* ══════════════════════════════════════════════════════
   A malha do dimensionamento, posição por posição

   Até aqui a Capacity mostrava PESSOAS com horários vindos do
   dimensionamento. Quando faltava gente, a posição simplesmente não
   aparecia — a malha pedia 274 horários de Limpeza, a tela mostrava 140
   linhas, e não havia como ver os 134 que faltavam a não ser contando
   no Excel.

   Agora a Capacity mostra a MALHA: toda posição vira linha, com ou sem
   gente. Posição vazia é informação, não ausência de informação — é
   exatamente o que precisa ser contratado ou remanejado.
   ══════════════════════════════════════════════════════ */

/* Expande qtd em posições individuais e agrupa por grupo + horário.
   Devolve Map(grupo → Map("entrada–saida" → {entrada, saida, pedido,
   jornada, funcoes})). */
/* Marca das posições abertas à mão, guardadas na mesma tabela do
   dimensionamento. Vale dizer: subir um dimensionamento novo apaga o mês
   inteiro e leva os extras junto — o arquivo é a fonte, e um arquivo
   novo recomeça a conversa. */
const ESCALA_SETOR_EXTRA = '__extra__';

/* Quem não cobre operação naquele dia: a pessoa existe na escala, mas
   não está no posto.

   Os códigos saem de ESCALA_LEGENDA, que é a lista real — escrevi este
   conjunto de memória na primeira versão e inventei metade ('FE', 'A',
   'AF', 'ATE'), além de esquecer férias ('L') e folga compensa ('CH'),
   que são justamente duas das mais comuns. Derivar da legenda impede
   que as duas listas divirjam de novo. */
const ESCALA_STATUS_AUSENTE = new Set(ESCALA_LEGENDA.map(([cod]) => cod));

function escalaMalhaDoDimensionamento() {
  const posicoes = window._escalaPosicoesDim || [];
  const mapa = escalaCarregarMapaDim(window._escalaBase) || {};
  const porGrupo = new Map();
  for (const p of posicoes) {
    /* Sem mapeamento confirmado, cai na dedução automática em vez de
       descartar a posição.

       O mapa só é gravado depois que a pessoa passa pela tela de
       mapeamento, e essa tela só aparece ao APLICAR. Até lá, mapa[funcao]
       era undefined e toda posição sumia — a Capacity abria em branco
       logo depois de subir o dimensionamento, que é justamente quando
       ela deveria estar mais cheia.

       A dedução erra em algumas funções (é por isso que o mapeamento
       existe), mas errar o grupo de uma posição é muito menos grave do
       que não mostrar posição nenhuma: o erro aparece na tela e se
       corrige ao aplicar; a ausência não aparece. */
    const grupo = mapa[p.funcao] || escalaGrupoDaFuncaoDim(p.funcao);
    if (!grupo || grupo === '__ignorar__') continue;
    /* A chave inclui a FUNÇÃO, e isso não é detalhe.

       Ela era só entrada–saída. Quando duas funções do mesmo grupo
       partilham um horário — 12 ASG LIMPEZA e 1 ENC. LIMPEZA II, ambos
       00:00 às 06:00 — as duas caíam no mesmo balde: 13 posições, todas
       rotuladas com a primeira função que aparecesse. O total do grupo
       continuava certo (por isso a faixa dizia 136, que confere), mas a
       divisão por função ficava errada, e é por ela que se confere
       contra o Gerador.

       A jornada sofria o mesmo: o balde guardava a da primeira linha,
       então um horário com 6H e 3H juntos mostrava uma só. */
    /* O SETOR entra na chave pelo mesmo motivo que a função entrou.

       No arquivo do dimensionamento, o mesmo horário e a mesma função
       aparecem repartidos por local — 3 ASA de 6H na TRIAGEM TÉRREO, 2
       no G7, 8 no DESEMBARQUE G3, 5 no INTERLINE. Sem o setor na chave,
       as 29 posições das 19:00 viravam uma só linha, rotulada com o
       primeiro local que aparecesse, e o resto da informação se perdia
       antes mesmo de chegar à tela.

       Com ele, cada local é uma posição sua, que é como o arquivo a
       descreve e como a operação a trata. Os totais não mudam: continua
       sendo a soma dos mesmos `qtd`. */
    const chave = `${p.funcao || '?'}|${p.entrada || '?'}–${p.saida || '?'}|${p.setor || ''}`;
    if (!porGrupo.has(grupo)) porGrupo.set(grupo, new Map());
    const g = porGrupo.get(grupo);
    if (!g.has(chave)) {
      g.set(chave, { funcao: p.funcao || '', entrada: p.entrada || '', saida: p.saida || '',
                     setor: p.setor && p.setor !== ESCALA_SETOR_EXTRA ? p.setor : '',
                     pedido: 0, extra: 0, jornada: escalaChDiariaDaPosicao(p.carga), funcoes: new Set() });
    }
    const h = g.get(chave);
    /* Posições criadas à mão entram com setor '__extra__'. Contadas à
       parte porque "o dimensionamento pede 274" e "nós abrimos mais 6
       porque sobrava gente" são afirmações diferentes, e misturar as
       duas num número só apaga a segunda. */
    const ehExtra = p.setor === ESCALA_SETOR_EXTRA;
    h.pedido += (p.qtd || 1);
    if (ehExtra) h.extra += (p.qtd || 1);
    if (p.funcao) h.funcoes.add(p.funcao);
  }
  return porGrupo;
}

/* Quantos horários o grupo pede, separando o que veio do arquivo do que
   foi aberto à mão. */
function escalaPedidosDoGrupo(grupo) {
  const malha = escalaMalhaDoDimensionamento().get(grupo);
  const r = { total: 0, extra: 0, dim: 0 };
  if (!malha) return r;
  /* Sem as guardas, um horário sem `extra` (posição antiga, ou malha
     montada por outro caminho) propaga NaN e a faixa do grupo passa a
     anunciar "NaN horários dimensionados". */
  for (const [, h] of malha) { r.total += Number(h.pedido) || 0; r.extra += Number(h.extra) || 0; }
  r.dim = r.total - r.extra;
  return r;
}

/* Gente do grupo que está no cadastro da base e ainda fora desta escala
   — o estoque disponível para alocar. É o número que precisa cair
   conforme se aloca. */
function escalaDisponiveisDoGrupo(grupo) {
  const base = String(window._escalaBase || '').toUpperCase();
  const naEscala = new Set((window._escalaColabs || []).map((c) => c.matricula));
  const fora = [];
  for (const [mat, r] of (window.eoColabs || new Map())) {
    if (naEscala.has(mat)) continue;
    if (String(r.station || '').toUpperCase() !== base) continue;
    if (typeof hcIsDesligado === 'function' && hcIsDesligado(mat)) continue;
    const g = escalaFuncaoGrupoDoColab({ matricula: mat, funcao_manual: r.funcao }).label;
    if (g !== grupo) continue;
    fora.push({ matricula: mat, nome: r.nome || '', funcao: r.funcao || '', ch: r.ch || '' });
  }
  return fora;
}

/* Casa a gente que está na escala com as posições, pelo horário de
   entrada, e devolve as posições que sobraram vazias.

   O casamento é por ENTRADA, não pelo par entrada–saída: quem foi
   enxertado de outra jornada entra na hora que a malha pede e sai pela
   própria CH, então o par não bate mas a posição está coberta. */
function escalaVagasVaziasDoGrupo(grupo, gente, ano, mesNum, diasNoMes) {
  const malha = escalaMalhaDoDimensionamento().get(grupo);
  if (!malha || !malha.size) return [];

  const cobertas = new Map();
  for (const c of gente) {
    const e = escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes);
    if (!e) continue;
    cobertas.set(e, (cobertas.get(e) || 0) + 1);
  }

  const vazias = [];
  /* A posição vazia precisa de nome próprio para que a folga projetada
     nela sobreviva a um F5: é com esta chave que ela é gravada e
     reencontrada. A numeração segue a ordem em que a tela desenha, a
     mesma que a geração percorre. */
  let iv = 0;
  for (const [, h] of malha) {
    const tem = Math.min(h.pedido, cobertas.get(h.entrada) || 0);
    cobertas.set(h.entrada, (cobertas.get(h.entrada) || 0) - tem);
    for (let i = 0; i < h.pedido - tem; i++) {
      vazias.push({ entrada: h.entrada, saida: h.saida, jornada: h.jornada,
                    funcao: h.funcao || [...h.funcoes][0] || '', grupo, setor: h.setor || '',
                    chave: escalaChaveVaga(grupo, h.entrada, h.saida, iv++) });
    }
  }
  return vazias;
}

/* ══════════════════════════════════════════════════════
   O GRUPO (local) de cada pessoa

   O dimensionamento não pede só função e horário: pede LOCAL — TRIAGEM
   TÉRREO, TRIAGEM G7, INTERLINE, TPS3, OOG, INTERNACIONAL. É a coluna
   que diz onde a pessoa vai estar, e era a única informação do arquivo
   que não chegava à escala.

   O cadastro não tem esse campo, e não deveria ter: o local não é da
   pessoa, é da POSIÇÃO que ela ocupa no mês. Então ele é derivado do
   mesmo jeito que a exportação preenche as posições — uma fila por
   horário de entrada, cada posição puxando da fila do seu horário, na
   ordem em que a tela desenha. Quem entra às 19:00 ocupa as posições
   das 19:00 na ordem em que o arquivo as lista.

   É derivação, não registro: não há coluna no banco dizendo "esta
   pessoa é do G7". A alternativa seria uma migração e um campo novo
   para preencher à mão em 1.200 linhas. Enquanto a alocação for por
   horário, esta derivação diz exatamente o que a alocação decidiu. */
function escalaSetorPorMatricula(ano, mesNum, diasNoMes) {
  const mapa = new Map();
  if (!escalaEhCapacity()) return mapa;
  const todos = window._escalaColabs || [];
  for (const [grupo, malha] of escalaMalhaDoDimensionamento()) {
    const fila = new Map();
    for (const c of todos) {
      if (escalaFuncaoGrupoDoColab(c).label !== grupo) continue;
      const e = escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes);
      if (!e) continue;
      if (!fila.has(e)) fila.set(e, []);
      fila.get(e).push(c);
    }
    for (const [, h] of malha) {
      const quantas = (h.pedido || 0);
      for (let i = 0; i < quantas; i++) {
        const c = (fila.get(h.entrada) || []).shift();
        if (!c) break;
        mapa.set(c.matricula, h.setor || '');
      }
    }
  }
  return mapa;
}

/* Quantos horários a malha pede para o grupo — o número que tem de
   bater com o dimensionamento. */
function escalaPedidoDoGrupo(grupo) {
  const malha = escalaMalhaDoDimensionamento().get(grupo);
  if (!malha) return 0;
  let n = 0;
  for (const [, h] of malha) n += h.pedido;
  return n;
}

function escalaGradeEnxutaHTML(ano, mesNum, diasNoMes) {
  const colabs = escalaColabsOrdenados(ano, mesNum, diasNoMes);
  const BORDA = '1px solid var(--border)';
  const travada = !!window._escalaTravada;

  /* Sem ninguém na escala, a Capacity ainda tem o que mostrar: a malha
     inteira, com todas as posições vazias. É o retrato mais útil que
     existe nesse momento — diz exatamente quantas pessoas, e em que
     horários, faltam. Sair aqui escondia justamente isso. */
  const temMalha = escalaEhCapacity() && escalaMalhaDoDimensionamento().size > 0;
  // Capacity com malha e sem ninguém: a grade desenha as posições, e o
  // convite para alocar fica onde a pessoa está olhando.
  /* A faixa conta os dois passos, com o número que importa em cada um.

     O primeiro já aconteceu — as posições abaixo SÃO o dimensionamento,
     uma linha por posição, com o horário dela. O segundo é o botão. Dito
     assim, a tela convida a conferir antes de preencher, que é o ponto
     de separar os passos. */
  const convite = temMalha && !colabs.length
    ? (() => {
        let posicoes = 0, grupos = 0;
        for (const [, g] of escalaMalhaDoDimensionamento()) {
          grupos++;
          for (const [, h] of g) posicoes += h.pedido;
        }
        return `<div class="escala-enx-convite">
         <span><b>Passo 1 · horários espelhados.</b> As ${posicoes} posição(ões) abaixo, em ${grupos} grupo(s),
         são exatamente o que o dimensionamento deste mês pede — uma linha por posição, ainda sem ninguém.
         Confira contra o arquivo antes de preencher.</span>
         <button type="button" class="adh-refresh-btn" onclick="escalaAlocarStaffNosHorarios()"
           style="background:var(--blue);color:#0b0f1a;border:none;font-weight:600"
           >${escalaIcone('userPlus')}Passo 2 · alocar staff nos horários</button>
       </div>`;
      })() : '';
  if (!colabs.length && !temMalha) {
    /* Se foi esvaziada de propósito, a tela diz isso. Senão, a pessoa que
       limpou e recarregou fica sem saber se funcionou ou se quebrou. */
    const esvaziada = escalaFoiEsvaziada(window._escalaBase, window._escalaMes);
    return `<div class="escala-enx-vazia">
      <p>${esvaziada ? 'Escala esvaziada por você.' : 'Nenhum colaborador nesta escala ainda.'}</p>
      <p class="sub">${esvaziada
        ? `Ela não se preenche sozinha enquanto estiver assim. Use <b>${escalaEhCapacity() ? 'Alocar staff nos horários' : 'Preencher com Staff'}</b> ou adicione por matrícula quando quiser montá-la de novo.`
        : 'Use <b>Aplicar horário Dimensionamento</b> para montar a partir do que foi planejado, ou <b>Preencher com Staff</b> para trazer a base inteira.'}</p>
    </div>`;
  }

  /* Agrupa por função: uma faixa por grupo e as pessoas sob ela.

     Duas coisas que faltavam aqui e existiam só na grade completa:

     — "Mostrar grupos" não filtrava nada nesta grade. Escolher "Só
       Supervisores e Líderes" não mudava a tela, e o controle parecia
       quebrado porque estava: a enxuta nunca leu _escalaGruposVisiveis.

     — A ordem das faixas vinha de quem aparecesse primeiro na lista. Com
       a ordenação por nome ou horário, os blocos trocavam de lugar a cada
       critério. A ordem canônica de ESCALA_GRUPOS mantém a escala
       reconhecível: muda o que está DENTRO do bloco, não onde ele está. */
  const visiveis = window._escalaGruposVisiveis;
  /* O filtro de grupos continua sendo por FUNÇÃO mesmo quando a grade
     está agrupada por turno: "ver só a Limpeza, separada por turno" é um
     pedido legítimo, e seria impossível se o filtro mudasse junto. */
  const agrup = escalaAgrupamento();
  const porTurno = agrup === 'turno';
  const porSetor = agrup === 'setor' && escalaEhCapacity();
  const porGrupo = new Map();
  for (const c of colabs) {
    const gFuncao = escalaFuncaoGrupoDoColab(c).label || 'Sem função';
    if (visiveis && visiveis.size && !visiveis.has(gFuncao)) continue;
    const g = porTurno ? escalaSetorDoTurno(escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes))
      : porSetor ? escalaSetorDaPessoa(c, ano, mesNum, diasNoMes)
      : gFuncao;
    if (!porGrupo.has(g)) porGrupo.set(g, []);
    porGrupo.get(g).push(c);
  }

  /* Grupo que a malha pede e que não tem NINGUÉM também precisa de
     faixa. Construído só a partir dos colaboradores, ele sumiria da tela
     inteira — e some justamente o caso mais grave, o do grupo sem
     ninguém contratado. */
  if (escalaEhCapacity() && !escalaFiltroDiaAtivo()) {
    for (const [g] of escalaMalhaDoDimensionamento()) {
      if (!porGrupo.has(g) && (!visiveis || !visiveis.size || visiveis.has(g))) porGrupo.set(g, []);
    }
  }
  /* Com o filtro de dia ligado, grupo sem ninguém é só uma faixa vazia:
     a pergunta é "quem", e um cabeçalho sem linhas abaixo parece
     carregamento pela metade. Fora do filtro ele fica, porque ali o
     grupo vazio é a informação (posição que o dimensionamento pede e
     ninguém cobre). */
  if (escalaFiltroDiaAtivo()) {
    for (const [g, lista] of [...porGrupo]) if (!lista.length) porGrupo.delete(g);
  }

  const ORDEM_TURNO = ['Turno Alpha', 'Turno Bravo', 'Turno Charlie', 'Turno Delta', '—'];
  const posGrupo = (g) => {
    if (porSetor) return 0;            // setor sai em ordem alfabética, abaixo
    const lista = porTurno ? ORDEM_TURNO : ESCALA_GRUPOS;
    const i = lista.indexOf(g);
    return i < 0 ? lista.length : i;   // "Sem função" / sem horário vão para o fim
  };
  const ordenados = [...porGrupo.entries()].sort((a, b) =>
    (posGrupo(a[0]) - posGrupo(b[0])) || String(a[0]).localeCompare(String(b[0]), 'pt-BR'));
  porGrupo.clear();
  ordenados.forEach(([g, lista]) => porGrupo.set(g, lista));

  if (!porGrupo.size || (escalaFiltroDiaAtivo() && !colabs.length)) {
    const f = escalaFiltroDia();
    if (escalaFiltroDiaAtivo()) {
      return `<div class="escala-enx-vazia">
        <p>Ninguém ${f.modo === 'folga' ? 'de folga' : 'trabalhando'} no dia ${f.dia}.</p>
        <p class="sub">Troque o dia, use o outro botão ou volte para <b>Todos os dias</b>
          em <b>Filtrar por dia</b>, nas ferramentas da escala.</p>
      </div>`;
    }
    return `<div class="escala-enx-vazia">
      <p>Nenhum colaborador no filtro atual.</p>
      <p class="sub">Ajuste <b>Mostrar grupos</b> ou <b>Situação</b> nas ferramentas da escala.</p>
    </div>`;
  }

  const NCOLS = 4 + (escalaEhCapacity() ? 1 : 0) + (escalaEhCapacity() && escalaMostrarColunaGrupo() ? 1 : 0) + diasNoMes + 6;

  /* A grade ocupa a tela inteira, seja qual for o monitor.

     Antes as colunas se dimensionavam pelo conteúdo: davam 1660px num
     monitor de 1920 — as duas últimas ficavam cortadas e sobrava um vazio
     embaixo. Agora a largura é fixa: as nove colunas de identificação e
     conferência têm medida própria, e TODO o resto é dividido entre os
     dias do mês. Num monitor maior os dias crescem e a grade acompanha;
     num menor eles encolhem até 26px, e abaixo disso a grade rola, que é
     o único jeito honesto de caber 30 dias numa tela estreita.

     O número de dias vai num custom property porque é ele que define a
     largura mínima da tabela, e o mês tem 28, 29, 30 ou 31. */
  /* O horário do dimensionamento vem ao lado da função, não no fim da
     linha.

     ENTRADA e SAÍDA já existiam, mas depois das 31 colunas de dia: para
     ler o horário de uma posição era preciso rolar o mês inteiro para a
     direita e depois voltar. Como a Capacity é justamente a tela onde se
     confere se os horários espelhados batem com o arquivo que subiu,
     esconder o horário atrás do mês derruba a única pergunta que a tela
     existe para responder.

     Na Escala Base não entra: lá o horário não vem de dimensionamento
     nenhum, e uma coluna a mais só espremeria os dias. */
  const colHora = escalaEhCapacity();
  const colGrupo = escalaEhCapacity() && escalaMostrarColunaGrupo();
  const semanas = escalaSemanasDoMes(ano, mesNum, diasNoMes);
  const fimSemana = escalaDiasDeFimDeSemana(ano, mesNum, diasNoMes);
  const cotaSemana = escalaCotaSemanal();
  const sep = (d) => (fimSemana.has(d) ? ' fim-sem' : '');
  /* O local de cada pessoa sai da posição que ela ocupa; a derivação
     corre uma vez por desenho, não uma vez por linha. */
  const setorDe = colGrupo ? escalaSetorPorMatricula(ano, mesNum, diasNoMes) : new Map();
  /* Não é coluna presa como matrícula e nome: presa teria de carregar um
     left fixo, e ela vem depois da função, que não é presa — ficaria
     flutuando por cima da vizinha ao rolar. */
  const cHora = (conteudo, extra) =>
    colHora ? `<td class="horario${extra || ''}" style="border:${BORDA}">${conteudo}</td>` : '';
  const cGrupo = (conteudo, extra) =>
    colGrupo ? `<td class="grupo-dim${extra || ''}" style="border:${BORDA}" title="${escalaEscapeAttr(conteudo || '')}">${escalaEscapeAttr(conteudo || '')}</td>` : '';

  let html = convite + `<table class="escala-enx${colHora ? ' tem-hora' : ''}${colGrupo ? ' tem-grupo' : ''}" style="--enx-dias:${diasNoMes}">
    <colgroup>
      <col class="c-mat"><col class="c-nome"><col class="c-fn">${colGrupo ? '<col class="c-grupo">' : ''}${colHora ? '<col class="c-horario">' : ''}<col class="c-ch">
      ${'<col class="c-dia">'.repeat(diasNoMes)}
      <col class="c-sel"><col class="c-sel"><col class="c-folgas"><col class="c-semanas"><col class="c-hora"><col class="c-hora">
    </colgroup>
    <thead><tr>
      <th class="escala-enx-fix col-mat">Matrícula</th>
      <th class="escala-enx-fix col-nome">Nome</th>
      <th>Função</th>
      ${colGrupo ? '<th title="Local que o dimensionamento pede para esta posição — triagem, interline, TPS3…">Grupo</th>' : ''}
      ${colHora ? '<th class="n" title="Horário que o dimensionamento pede para esta posição">Horário</th>' : ''}
      <th class="n">CH</th>`;
  for (let d = 1; d <= diasNoMes; d++) {
    const dow = new Date(ano, mesNum - 1, d).getDay();
    const dataISO = `${ano}-${String(mesNum).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const feriado = window._escalaFeriados?.get(dataISO);
    const cls = feriado ? ' fer' : dow === 0 ? ' dom' : dow === 6 ? ' sab' : '';
    html += `<th class="dia${cls}${sep(d)}"${feriado ? ` title="${escalaEscapeAttr(feriado.nome)}"` : ''}>
      <span class="ds">${ESCALA_DIAS_SEMANA[dow].toUpperCase()}</span><span class="dn">${d}</span></th>`;
  }
  html += `<th class="n" title="No máximo 6 dias seguidos trabalhados">6 dias</th>
      <th class="n" title="Exatamente um domingo de folga no mês">Dom.</th>
      <th class="n">Folgas</th>
      <th class="n" title="Folgas em cada semana de segunda a domingo — ${cotaSemana} por semana no regime ${escalaRegimeFolgas()}">Semanas</th>
      <th class="n">Entrada</th><th class="n">Saída</th>
    </tr></thead><tbody>`;

  const capacity = escalaEhCapacity();
  let i = 0;
  for (const [grupo, gente] of porGrupo) {
    /* O rótulo gruda, não a célula: com colspan de 39 colunas, prender o
       <td> não adianta — o texto mora no começo dele e some da tela assim
       que se rola para a direita, deixando uma faixa cinza sem nome. */
    /* O gerador já sabia receber um grupo (escalaFiltrarColabs), mas o
       único jeito de chamá-lo era pela escala inteira. Rodar só os
       Supervisores significava recalcular 1.200 pessoas e torcer para
       que o resto não mudasse. O botão fica na faixa, ao lado da
       contagem, porque é onde o grupo já está nomeado. */
    /* A faixa carrega os dois números que precisam bater: quantos
       horários o dimensionamento pede e quantas pessoas existem. Com os
       dois lado a lado, a diferença é lida de relance, sem contar no
       Excel. Quando divergem, o número de pessoas fica em destaque. */
    const ped = capacity ? escalaPedidosDoGrupo(grupo) : { total: 0, extra: 0, dim: 0 };
    /* Com o filtro de dia ligado, a pergunta é sobre PESSOAS num dia:
       posição vaga não trabalha nem folga, e listá-la ali só engana a
       contagem de quem o supervisor está procurando. */
    const vazias = capacity && !escalaFiltroDiaAtivo()
      ? escalaVagasVaziasDoGrupo(grupo, gente, ano, mesNum, diasNoMes) : [];
    const disp = capacity && ped.total ? escalaDisponiveisDoGrupo(grupo).length : 0;
    const g1 = escalaEscapeAttr(grupo).replace(/'/g, "\\'");

    /* Os números que guiam o preenchimento, na ordem em que a pergunta é
       feita: quanto a malha pede, quanta gente está dentro, quanta
       posição falta cobrir e quanta gente ainda há no cadastro para
       cobri-la. O último é o que cai a cada alocação. */
    const contadores = capacity && ped.total
      ? `<span class="qtd">· ${ped.dim} horário${ped.dim === 1 ? '' : 's'} dimensionado${ped.dim === 1 ? '' : 's'}</span>
         ${ped.extra ? `<span class="qtd extra">· +${ped.extra} extra${ped.extra === 1 ? '' : 's'}</span>` : ''}
         <span class="qtd ${gente.length === ped.total ? '' : 'difere'}">· ${gente.length} pessoa${gente.length === 1 ? '' : 's'}</span>
         ${vazias.length ? `<span class="qtd vazias">· ${vazias.length} sem gente</span>` : ''}
         ${disp ? `<span class="qtd disp">· ${disp} ${disp === 1 ? 'disponível' : 'disponíveis'} no cadastro</span>` : ''}`
      : `<span class="qtd">· ${gente.length} pessoa${gente.length === 1 ? '' : 's'}</span>`;

    const acoes = capacity && ped.total
      ? `<button type="button" class="escala-grupo-acao destaque" onclick="escalaAlocarGrupo('${g1}')"
           title="Traz gente do cadastro deste grupo e aloca no horário mais próximo, sem mexer nos outros grupos">
           ${escalaIcone('userPlus')}Alocar este grupo</button>
         <button type="button" class="escala-grupo-acao" onclick="escalaAbrirPosicaoExtra('${g1}')"
           title="Abrir posições além do que o dimensionamento pede, para caber gente que sobrou">
           ${escalaIcone('calendarPlus')}Posição extra</button>` : '';

    html += `<tr class="escala-enx-grupo"><td colspan="${NCOLS}"><span class="rot">
      ${escalaEscapeAttr(grupo)} ${contadores}
      ${acoes}
      <button type="button" class="escala-grupo-acao"
        onclick="escalaGerarFolgasAuto('${g1}')"
        title="Gerar folgas automáticas só deste grupo, sem mexer no resto da escala">
        ${escalaIcone('sparkles')}Folgas do grupo</button></span></td></tr>`;

    /* Quantas pessoas deste bloco trabalham em cada dia do mês.

       É a conta que não se conseguia fazer sem contar linha a linha, e é
       a que decide se a operação roda: não adianta ter 40 pessoas no
       turno se 18 folgam no mesmo sábado. A linha fica logo abaixo da
       faixa, antes das pessoas, porque é resumo — e resumo lido depois
       da lista já não resume nada.

       Conta quem TRABALHA: folga, férias, afastamento e curso saem da
       conta, porque nenhum deles cobre operação. */
    if (gente.length || vazias.length) {
      const porDia = new Array(diasNoMes).fill(0);
      for (const c of gente) {
        const conteudo = escalaConteudoDoMes(c, ano, mesNum, diasNoMes);
        for (let d = 0; d < diasNoMes; d++) {
          if (!ESCALA_STATUS_AUSENTE.has(conteudo[d].status || '')) porDia[d]++;
        }
      }
      /* A posição ainda sem colaborador conta como gente no posto, menos
         nos dias em que a geração reservou folga nela. É o que torna a
         linha uma PREVISÃO do mês inteiro em vez de um retrato só de
         quem já foi alocado — e é o mesmo critério do TOTAL TRABALHANDO
         da planilha exportada, para os dois números não discordarem. */
      for (const v of vazias) {
        for (let d = 0; d < diasNoMes; d++) {
          const st = window._escalaDias.get(`${v.chave}|${d + 1}`)?.status;
          if (!ESCALA_STATUS_AUSENTE.has(st || '')) porDia[d]++;
        }
      }
      const total = gente.length + vazias.length;
      const menor = Math.min(...porDia), maior = Math.max(...porDia);
      let celulas = '';
      for (let d = 1; d <= diasNoMes; d++) {
        const n = porDia[d - 1];
        const dow = new Date(ano, mesNum - 1, d).getDay();
        const dataISO = `${ano}-${String(mesNum).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const fer = window._escalaFeriados?.get(dataISO);
        const cls = fer ? ' fer' : dow === 0 ? ' dom' : dow === 6 ? ' sab' : '';
        /* O dia mais fraco do bloco é o que interessa achar de relance —
           é onde a cobertura quebra primeiro. */
        const marca = (n === menor && menor !== maior) ? ' magro' : '';
        celulas += `<td class="cel${cls} escala-cob-cel${marca}${sep(d)}" style="border:${BORDA}"`
          + ` title="${n} de ${total} trabalhando no dia ${d}`
          + `${vazias.length ? ` (${vazias.length} ainda sem colaborador)` : ''}">${n}</td>`;
      }
      html += `<tr class="escala-enx-cobertura">
        <td class="escala-enx-fix col-mat" style="border:${BORDA}"></td>
        <td class="escala-enx-fix col-nome rot" style="border:${BORDA}">Trabalhando por dia</td>
        <td class="fn" style="border:${BORDA}"></td>
        ${cGrupo('')}
        ${cHora('')}
        <td class="n ch" style="border:${BORDA}">${total}</td>
        ${celulas}
        <td class="n sel" style="border:${BORDA}"></td>
        <td class="n sel" style="border:${BORDA}"></td>
        <td class="n cont" style="border:${BORDA}" title="menor e maior cobertura do mês">${menor}–${maior}</td>
        <td class="n semanas" style="border:${BORDA}"></td>
        <td class="n hora" style="border:${BORDA}"></td>
        <td class="n hora" style="border:${BORDA}"></td>
      </tr>`;
    }

    /* As posições que o dimensionamento pede e ninguém cobre vêm no
       TOPO do grupo.

       Estavam no fim, depois de todo mundo — e no fim é onde não se
       olha. O que falta contratar ou remanejar é a pergunta aberta do
       mês; a escala já montada é a parte resolvida. A pergunta vem
       primeiro.

       Fica acima inclusive de quem está sem horário, que é a outra
       metade da mesma conta: posição sem gente em cima, gente sem
       posição logo abaixo, e o que está resolvido depois. */
    for (const v of vazias) {
      html += `<tr class="${i++ % 2 ? 'escala-zebra' : ''} escala-enx-vaga">
        <td class="escala-enx-fix col-mat mat" style="border:${BORDA}"><span
          class="escala-mat-edit escala-mat-vaga" contenteditable="true" spellcheck="false"
          data-vaga-entrada="${escalaEscapeAttr(v.entrada)}"
          data-vaga-saida="${escalaEscapeAttr(v.saida)}"
          title="Posição do dimensionamento sem ninguém. Digite uma matrícula para preenchê-la neste horário."
          onfocus="escalaMatFoco(this)" onkeydown="escalaMatTecla(event, this)"
          onblur="escalaVagaCommit(this)"></span></td>
        <td class="escala-enx-fix col-nome nome vazia" style="border:${BORDA}">— posição sem colaborador —</td>
        <td class="fn" style="border:${BORDA}" title="${escalaEscapeAttr(v.funcao || grupo)}">${escalaEscapeAttr(v.funcao || grupo)}</td>
        ${cGrupo(v.setor || '', ' dim')}
        ${cHora(`${escalaEscapeAttr(v.entrada || '--:--')}<span class="sep">–</span>${escalaEscapeAttr(v.saida || '--:--')}`, ' dim')}
        <td class="n ch" style="border:${BORDA}">${v.jornada ? v.jornada + 'H' : '—'}</td>
        ${(() => {
          /* As células de dia saem com a MESMA estrutura das de uma
             pessoa: mesma classe, mesmo tingimento de domingo, sábado e
             feriado. Antes eram células lisas de outra classe, e a linha
             de vaga quebrava o alinhamento visual das colunas bem no
             lugar onde se compara uma linha com a outra. */
          let dias = '';
          for (let d = 1; d <= diasNoMes; d++) {
            const dow = new Date(ano, mesNum - 1, d).getDay();
            const dataISO = `${ano}-${String(mesNum).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const fer = window._escalaFeriados?.get(dataISO);
            const cls = fer ? ' fer' : dow === 0 ? ' dom' : dow === 6 ? ' sab' : '';
            const st = window._escalaDias.get(`${v.chave}|${d}`)?.status || '';
            /* A folga projetada da posição vazia aparece esmaecida: é
               previsão, não lançamento de ninguém, e quem olha precisa
               ver a diferença sem precisar perguntar. */
            dias += `<td class="cel${cls}${st ? ' escala-cel-projetada' : ''}${sep(d)}" style="border:${BORDA}"`
              + ` title="${escalaEscapeAttr(st ? `Folga projetada para esta posição no dia ${d}` : (fer ? fer.nome : ''))}">${st}</td>`;
          }
          return dias;
        })()}
        <td class="n sel" style="border:${BORDA}"></td>
        <td class="n sel" style="border:${BORDA}"></td>
        <td class="n cont" style="border:${BORDA}"></td>
        <td class="n semanas" style="border:${BORDA}"></td>
        <td class="n hora" style="border:${BORDA}">${escalaEscapeAttr(v.entrada || '--:--')}</td>
        <td class="n hora" style="border:${BORDA}">${escalaEscapeAttr(v.saida || '--:--')}</td>
      </tr>`;
    }

    for (const c of gente) {
      const info = window.eoColabs?.get(c.matricula);
      const funcao = info?.funcao || c.funcao_manual || '—';
      const ch = info?.ch || c.ch_manual || '';
      const entrada = escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes) || '';
      const saida = escalaSaidaEfetivaDoColab(c, entrada, ch);
      const conteudo = escalaConteudoDoMes(c, ano, mesNum, diasNoMes);

      const folgasDias = escalaFolgasDoColab(c, ano, mesNum, diasNoMes, window._escalaDias);
      const agrupadas = new Set();
      for (let d = 1; d <= diasNoMes; d++) {
        if (window._escalaDias.get(`${c.matricula}|${d}`)?.status === 'FA') agrupadas.add(d);
      }
      const r = escalaValidarRegrasFolga(folgasDias, ano, mesNum, diasNoMes, agrupadas);
      const feitas = conteudo.filter((x) => x.status === 'F' || x.status === 'FA').length;
      const meta = escalaMetaFolgasDoColab(ch, diasNoMes, ano, mesNum);

      const seqOk = r.maxSequencia <= 6;
      const domOk = r.domingos === 1;

      /* Na Capacity, pessoa sem horário é pessoa sem posição na malha —
         não é dado faltando. A linha diz isso, senão o "--:--" parece
         erro de carregamento e alguém vai tentar "consertar". */
      const semPosicao = capacity && !entrada;
      html += `<tr class="${i++ % 2 ? 'escala-zebra' : ''}${semPosicao ? ' escala-enx-sem-posicao' : ''}"
        data-escala-linha="${c.matricula}"${semPosicao ? ' title="Esta pessoa não recebeu posição no dimensionamento"' : ''}>
        <td class="escala-enx-fix col-mat mat" style="border:${BORDA}"><span
          class="escala-mat-edit" contenteditable="true" spellcheck="false"
          data-mat="${escalaEscapeAttr(c.matricula)}"
          title="Clique para trocar quem ocupa este horário. Enter confirma, Esc cancela."
          onfocus="escalaMatFoco(this)" onkeydown="escalaMatTecla(event, this)"
          onblur="escalaMatCommit(this)">${escalaEscapeAttr(c.matricula)}</span></td>
        <td class="escala-enx-fix col-nome nome" style="border:${BORDA}" title="${escalaEscapeAttr(c.nome || '')}">${escalaEscapeAttr(c.nome || '')}</td>
        <td class="fn" style="border:${BORDA}" title="${escalaEscapeAttr(funcao)}">${escalaEscapeAttr(funcao)}</td>
        ${cGrupo(setorDe.get(c.matricula) || '')}
        ${cHora(
          entrada || saida
            ? `${escalaEscapeAttr(entrada || '--:--')}<span class="sep">–</span>${escalaEscapeAttr(saida || '--:--')}`
            : '<span class="vazio">sem horário</span>',
          entrada || saida ? '' : ' nulo')}
        <td class="n ch" style="border:${BORDA}">${ch ? ch + 'H' : '—'}</td>`;

      for (let d = 1; d <= diasNoMes; d++) {
        const item = conteudo[d - 1];
        const dow = new Date(ano, mesNum - 1, d).getDay();
        const dataISO = `${ano}-${String(mesNum).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
        const feriado = window._escalaFeriados?.get(dataISO);
        const cls = feriado ? ' fer' : dow === 0 ? ' dom' : dow === 6 ? ' sab' : '';
        const editavel = item.editavel && !travada;
        html += `<td class="cel${cls}${sep(d)}" data-mat="${c.matricula}" data-dia="${d}" style="border:${BORDA}"
          ${editavel ? `onclick="escalaSelecionarCelula('${c.matricula}',${d},this)"` : ''}
          title="${escalaEscapeAttr(feriado ? feriado.nome : (item.detalhe || ''))}">${escalaCelHTML(item)}</td>`;
      }

      /* A cota de cada semana, lida da própria linha. Conta F e FA:
         folga agrupada é folga, e quem olha quer saber quantos dias a
         pessoa teve de descanso naquela semana. */
      const caixas = semanas.map((sm) => {
        let n = 0;
        for (let d = sm.ini; d <= sm.fim; d++) {
          const st = (conteudo[d - 1] || {}).status;
          if (st === 'F' || st === 'FA') n++;
        }
        const fora = sm.completa && n !== cotaSemana;
        return `<span class="sem-caixa${fora ? ' fora' : ''}${sm.completa ? '' : ' parcial'}"
          title="Dias ${sm.ini} a ${sm.fim}: ${n} folga${n === 1 ? '' : 's'}${
            sm.completa ? ` (a regra pede ${cotaSemana})` : ' — semana partida pela virada do mês'}">${n}</span>`;
      }).join('');

      html += `<td class="n sel ${seqOk ? 'ok' : 'nao'}" style="border:${BORDA}" title="${r.maxSequencia} dia(s) seguidos trabalhados">${escalaMarcaRegra(seqOk)}</td>
        <td class="n sel ${domOk ? 'ok' : 'nao'}" style="border:${BORDA}" title="${r.domingos} domingo(s) de folga">${escalaMarcaRegra(domOk)}</td>
        <td class="n cont ${feitas === meta ? 'ok' : feitas < meta ? 'falta' : 'sobra'}" style="border:${BORDA}"
          title="${feitas} de ${meta} folgas">${feitas}/${meta}</td>
        <td class="n semanas" style="border:${BORDA}">${caixas}</td>
        <td class="n hora" style="border:${BORDA}">${escalaEscapeAttr(entrada || '--:--')}</td>
        <td class="n hora" style="border:${BORDA}">${escalaEscapeAttr(saida || '--:--')}</td>
      </tr>`;
    }

  }
  return html + '</tbody></table>';
}

/* Digitar matrícula numa posição vazia: a pessoa entra na escala já com
   o horário que a malha pede, sem passar pelo casamento em massa. */
async function escalaVagaCommit(el) {
  const mat = el.textContent.replace(/\D/g, '').trim();
  el.textContent = '';
  if (!mat) return;

  const reg = window.eoColabs?.get(mat);
  if (!reg) { escalaMsg(`Matrícula ${mat} não existe no cadastro.`, true); return; }
  const base = String(window._escalaBase || '').toUpperCase();
  if (base && String(reg.station || '').toUpperCase() !== base) {
    escalaMsg(`${reg.nome || mat} é da base ${reg.station || '?'}, não de ${base}.`, true);
    return;
  }
  if ((window._escalaColabs || []).some((c) => c.matricula === mat)) {
    escalaMsg(`${reg.nome || mat} já está nesta escala. Troque pela matrícula na linha dele.`, true);
    return;
  }
  if (escalaVerificarTravada()) return;

  const entrada = el.dataset.vagaEntrada || null;
  const saida = el.dataset.vagaSaida || null;
  const payload = {
    base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(),
    matricula: mat, nome: reg.nome || '',
    entrada_manual: entrada, saida_manual: saida,
    created_by: currentUserProfile?.id || currentUser?.id || null,
  };
  const { data, error } = await db.from('escala_colaborador')
    .upsert(payload, { onConflict: 'base,mes,cenario,matricula' }).select().single();
  if (error) { escalaMsg('Erro ao preencher a posição: ' + error.message, true); return; }

  window._escalaColabs = [...(window._escalaColabs || []), data];
  escalaDesmarcarRetirado(mat);
  escalaMarcarEsvaziada(window._escalaBase, window._escalaMes, false);
  escalaGradeAtualiza();
  escalaMsg(`${reg.nome || mat} entrou na posição de ${entrada || 'horário indefinido'}.`);
}

/* Marca de conferência em SVG, e não em caractere: ✓ e ✕ viram emoji
   colorido em algumas fontes, e a grade é documento de trabalho. */
function escalaMarcaRegra(ok) {
  return ok
    ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-label="dentro da regra"><polyline points="20 6 9 17 4 12"/></svg>`
    : `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-label="fora da regra"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
}

function escalaGradeTabelaHTML(ano, mesNum, diasNoMes) {
  /* O layout enxuto vale para as duas escalas: na Capacity é a única
     forma, na Base é o modo de coluna escolhido. O botão "Colunas"
     devolve as outras quando o trabalho pedir. */
  if (escalaGradeEhEnxuta()) return escalaGradeEnxutaHTML(ano, mesNum, diasNoMes);
  // Coletor das saidas cujo valor no banco difere do calculado. Preenchido
  // linha a linha durante a montagem e lido depois pelo aviso do rodape.
  window._escalaSaidasDivergentes = [];
  window._escalaDiasIgnorados = [];
  const entradaDoColab = (c) => escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes);

  // A ordenação e o filtro de Situação vivem em escalaColabsOrdenados,
  // compartilhado com a grade enxuta. Eram duas cópias quase iguais, e a
  // da enxuta simplesmente não existia — ela lia a lista crua do banco.
  let colabs = escalaColabsOrdenados(ano, mesNum, diasNoMes);

  const temOrdemManual = colabs.some(c => c.ordem_manual != null);
  const secOn = escalaModoColunas() === 'completo'; // Turno/Intervalos — só no modo completo
  // ATENÇÃO: tem que bater EXATAMENTE com o número de <th> do cabeçalho e
  // de <td> fixas de escalaLinhaColabHTML(). Estava 11/6 (uma a menos nos
  // dois modos), e como a linha "Trabalhando no dia" e os subtotais de
  // bloco usam colspan="${NCOLS_FIXAS}", a faixa fixa ficava curta em uma
  // célula: a contagem do dia 1 caía embaixo da coluna CH, todos os
  // números apareciam deslocados uma coluna pra esquerda e o último dia do
  // mês ficava sem célula nenhuma.
  //   com extras: Seleção, Matrícula, Nome, Turno, Função, Entrada,
  //               Interv.↓, Interv.↑, Saída, CH, Folgas = 11
  //   essenciais: Seleção, Matrícula, Nome, Função, Entrada, Saída, CH,
  //               Folgas = 8
  const NCOLS_FIXAS = secOn ? 11 : 8;
  const NCOLS = NCOLS_FIXAS + diasNoMes;
  const BORDA = '1px solid var(--border-strong)';
  const turnosExistentes = [...new Set(colabs.map(c => c.turno).filter(Boolean))].sort((a,b) => a.localeCompare(b));
  const blocosExistentes = [...new Set(colabs.map(c => c.bloco_horario).filter(Boolean))].sort((a,b) => a.localeCompare(b));

  // Larguras enxugadas pra caber o mês inteiro sem rolagem horizontal.
  // Antes davam 1122px de colunas fixas + 30px × 31 dias = 2052px de
  // largura mínima, contra ~1645px úteis num monitor Full HD — ou seja,
  // 400px de rolagem permanente. Agora dá 892px de fixas com as colunas
  // extras ligadas (1636px de mínima num mês de 31 dias) e 588px com as
  // essenciais (1332px), os dois abaixo do útil em Full HD.
  // Vale lembrar: com TODAS as extras ligadas num mês de 31 dias o dia
  // fica com ~24px, que é o piso do legível. O modo confortável de
  // verdade é o de colunas essenciais, onde sobra ~34px por dia.
  // Setor (82) e Bloco (82) saíram: os 164px foram pro Nome (160→235) e pra
  // Função (120→175), que apareciam cortados com reticências em quase toda
  // linha. Sobram ainda 34px de folga pras colunas de dia.
  const LARG = { remover:30, mat:66, nome:235, turno:82, funcao:175,
                 entrada:50, intInicio:48, intFim:48, saida:50, ch:34, folgas:44, diaMin:24 };
  const leftMat  = LARG.remover;
  const leftNome = LARG.remover + LARG.mat;
  // Preenche a tela toda usando o próprio comportamento padrão do HTML pra
  // tabelas (table-layout:fixed): as colunas de identidade (matrícula,
  // nome etc.) têm largura EXPLÍCITA em pixel; as colunas de dia NÃO têm
  // nenhuma largura declarada — pela especificação do CSS, colunas sem
  // largura "dividem igualmente o espaço que sobrar" depois de descontar
  // as que já têm largura fixa. Isso é o navegador fazendo a divisão
  // igual sozinho, sem nenhum JavaScript medindo nada (as duas tentativas
  // anteriores com cálculo em JS quebraram o layout). Um min-width no
  // <table> garante que, se a tela for estreita demais, ele para de
  // encolher os dias (no mínimo 24px cada) e passa a rolar horizontalmente
  // em vez de espremer até ficar ilegível.
  //
  // O <colgroup> emitia 11 <col> pra 12 colunas (faltava o Bloco, que nem
  // existia em LARG). Com table-layout:fixed as larguras escorregavam
  // todas uma casa: o Bloco ficava com os 190px da Função, a Função com
  // os 60px da Entrada (cortando o nome do cargo) e o CH caía na largura
  // automática dos dias. Agora sai uma <col> por coluna, na mesma ordem.
  const larguraFixas = LARG.remover + LARG.mat + LARG.nome
    + (secOn ? LARG.turno : 0)
    + LARG.funcao + LARG.entrada
    + (secOn ? LARG.intInicio + LARG.intFim : 0)
    + LARG.saida + LARG.ch + LARG.folgas;
  const larguraMinima = larguraFixas + LARG.diaMin * diasNoMes;

  let html = `<table style="border-collapse:separate;border-spacing:0;font-size:13px;width:100%;min-width:${larguraMinima}px;table-layout:fixed"><colgroup>
    <col style="width:${LARG.remover}px"><col style="width:${LARG.mat}px"><col style="width:${LARG.nome}px">
    ${secOn?`<col style="width:${LARG.turno}px">`:''}
    <col style="width:${LARG.funcao}px"><col style="width:${LARG.entrada}px">
    ${secOn?`<col style="width:${LARG.intInicio}px"><col style="width:${LARG.intFim}px">`:''}
    <col style="width:${LARG.saida}px"><col style="width:${LARG.ch}px"><col style="width:${LARG.folgas}px">
    ${Array(diasNoMes).fill(`<col>`).join('')}
  </colgroup><thead><tr>`;
  // Helper de cabeçalho — antes eram 11 <th> escritos à mão, cada um com a
  // mesma parede de estilo inline repetida. Reduz o risco de uma coluna
  // sair diferente das outras sem ninguém notar.
  const seta = (col) => window._escalaOrdemColuna === col
    ? escalaIconeSolto(window._escalaOrdemDirecao === 'desc' ? 'chevronDown' : 'chevronUp', 11)
    : '';
  const thBase = (extra) => `padding:8px 6px;font-size:11px;text-transform:uppercase;position:sticky;top:0;background:var(--bg-surface);border:${BORDA};${extra||''}`;
  const th = ({ label, col, fixaLeft, align, titulo, classe }) => {
    const ativa = col && window._escalaOrdemColuna === col;
    const estilo = thBase(`
      color:${ativa ? 'var(--blue)' : 'var(--text-muted)'};
      text-align:${align || 'left'};
      ${fixaLeft != null ? `left:${fixaLeft}px;` : ''}
      ${col ? 'cursor:pointer;user-select:none;' : ''}`.replace(/\s+/g, ' '));
    return `<th class="${classe || ''}" style="${estilo}"${col ? ` onclick="escalaOrdenarPorColuna('${col}')"` : ''}${titulo ? ` title="${titulo}"` : ''}>${label}${col ? seta(col) : ''}</th>`;
  };

  html += `<th class="escala-fixa" style="${thBase('text-align:center;left:0')}"><input type="checkbox" onchange="escalaSelecionarTodos(this.checked)" title="Selecionar todos" style="margin:0"></th>`;
  html += th({ label:'Matrícula', col:'matricula', fixaLeft:leftMat, titulo:'Clique pra ordenar por matrícula', classe:'escala-fixa' });
  html += th({ label:'Nome', col:'nome', fixaLeft:leftNome, titulo:'Clique pra ordenar por nome', classe:'escala-fixa escala-fixa-borda' });
  if (secOn) {
    html += th({ label:'Turno auto', col:'turno', titulo:'Alpha/Bravo/Charlie/Delta, calculado sozinho pelo horário de entrada — clique pra ordenar' });
  }
  html += th({ label:'Função' });
  html += th({ label:'Entrada', col:'entrada', align:'center', titulo:'Clique pra ordenar por horário de entrada' });
  if (secOn) {
    html += th({ label:'Entra int.', align:'center', titulo:'Início do intervalo' });
    html += th({ label:'Volta int.', align:'center', titulo:'Fim do intervalo' });
  }
  html += th({ label:'Saída', align:'center', titulo:'Calculada: entrada + jornada da CH + intervalo. Não é editável — mude a Entrada.' });
  html += th({ label:'CH', align:'center' });
  html += th({ label:'Folgas', align:'center', titulo:'Folgas marcadas no mês (F e FA) contra a meta calculada pela carga horária' });
  for (let d = 1; d <= diasNoMes; d++) {
    const dow = new Date(ano, mesNum-1, d).getDay();
    const dataISO = `${ano}-${String(mesNum).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const feriado = window._escalaFeriados?.get(dataISO);
    const fimDeSemana = dow === 0 || dow === 6;
    const bg = feriado ? 'rgba(252,129,129,.14)'
      : dow === 0 ? 'rgba(246,173,85,.12)'   // domingo
      : dow === 6 ? 'rgba(99,179,237,.10)'   // sábado
      : 'var(--bg-surface)';
    // Cabeçalho do dia: a sigla da semana estava em 10,5px cinza, difícil
    // de ler numa grade de 31 colunas. Subiu de tamanho e ganhou peso, e o
    // fim de semana agora tem cor própria — sábado e domingo em tons
    // distintos, não só um fundo levemente diferente.
    const corSemana = feriado ? '#fc8181'
      : dow === 0 ? '#f6ad55'      // domingo
      : dow === 6 ? '#63b3ed'      // sábado
      : 'var(--text-secondary)';
    const corNumero = feriado ? '#fc8181'
      : (dow === 0 || dow === 6) ? corSemana
      : 'var(--text-primary)';
    const pesoFDS = (dow === 0 || dow === 6 || feriado) ? '800' : '700';
    html += `<th style="padding:4px 2px;text-align:center;position:sticky;top:0;background:${bg};border:${BORDA};line-height:1.2" title="${feriado?feriado.nome:''}">`
      + `<span style="display:block;color:${corSemana};font-size:12px;font-weight:${pesoFDS};text-transform:uppercase;letter-spacing:.02em">${ESCALA_DIAS_SEMANA[dow]}</span>`
      + `<span style="display:block;color:${corNumero};font-size:13.5px;font-weight:${pesoFDS};font-variant-numeric:tabular-nums">${d}</span></th>`;
  }
  html += `</tr>`;
  // Daqui até o fim da linha de cadastro continua tudo dentro do <thead>:
  // as faixas "Trabalhando no dia", "Pico da malha" e a linha de adicionar
  // são cabeçalho, não conteúdo. Estavam no <tbody> e o navegador só
  // garante o comportamento de sticky empilhado pra linhas de cabeçalho —
  // era por isso que as linhas do corpo subiam por cima ao rolar.

  // Linha pra adicionar por matrícula direto na tabela — digita e aperta
  // Enter, o nome aparece sozinho (mesma busca do campo de cima). Fica no
  // topo, sempre visível, em vez de escondida lá embaixo da lista.
  // Pré-calcula quantas pessoas estão trabalhando em cada dia — recalcula
  // sozinha a cada marcação de F/K/J/CH, porque a tabela inteira já
  // re-renderiza toda vez que algo muda (escalaGradeAtualiza).
  const contagemPorDia = new Array(diasNoMes).fill(0);
  colabs.forEach(c => {
    const conteudo = escalaConteudoDoMes(c, ano, mesNum, diasNoMes);
    conteudo.forEach((item, i) => { if (!item.status) contagemPorDia[i]++; }); // sem status = trabalhando
  });
  // Destaca dias com pouca gente escalada em relação à média do mês — só
  // um alerta visual, não impede nada. <90% da média = laranja, <80% =
  // vermelho (mesmas cores já usadas em outros avisos da tela).
  const mediaContagem = contagemPorDia.reduce((s,v) => s+v, 0) / (contagemPorDia.length || 1);
  const corDoDia = (n) => {
    if (!mediaContagem) return { bg: 'var(--bg-surface)', cor: 'var(--text-primary)', aviso: '' };
    const razao = n / mediaContagem;
    if (razao < 0.8) return { bg: 'rgba(252,129,129,.16)', cor: '#fc8181', aviso: ` — ${Math.round((1-razao)*100)}% abaixo da média do mês (${Math.round(mediaContagem)})` };
    if (razao < 0.9) return { bg: 'rgba(246,173,85,.14)', cor: '#f6ad55', aviso: ` — ${Math.round((1-razao)*100)}% abaixo da média do mês (${Math.round(mediaContagem)})` };
    return { bg: 'var(--bg-surface)', cor: 'var(--text-primary)', aviso: '' };
  };
  html += `<tr class="escala-linha-trabalhando" style="background:rgba(0,160,210,.06)">
    <td colspan="${NCOLS_FIXAS}" class="escala-fixa" style="border:${BORDA};padding:6px 10px;color:var(--text-secondary);font-size:11px;text-align:right;font-weight:600;position:sticky;top:var(--escala-thead-h, 36px);left:0;white-space:nowrap">Trabalhando no dia ${escalaIconeSolto('arrowRight', 11)}</td>
    ${contagemPorDia.map(n => {
      const { bg, cor, aviso } = corDoDia(n);
      return `<td style="text-align:center;border:${BORDA};color:${cor};font-weight:700;font-size:12px;position:sticky;top:var(--escala-thead-h, 36px);background:${bg}" title="${n} trabalhando${aviso}">${n}</td>`;
    }).join('')}
  </tr>`;

  // Linha de referência: pico de demanda simultânea daquele dia, calculado
  // pela malha de voos real × parâmetros de solo. O motor já rodava em
  // escalaRenderGrade e o resultado ficava em window._escalaDemandaPorDia,
  // mas nunca chegava na grade — só aparecia no card de KPI da tela antiga.
  // Fica logo abaixo da contagem pra dar a comparação de olho: dia com
  // muita gente de folga e pico alto salta na hora.
  // Nome honesto de propósito: é PICO SIMULTÂNEO, não "quantas pessoas
  // escalar" (uma pessoa cobre um turno inteiro, então o total de gente
  // necessária no dia é maior que o pico). Serve pra comparar o formato da
  // curva, não como meta absoluta.
  if (window._escalaDemandaPorDia) {
    const picos = [];
    for (let d = 1; d <= diasNoMes; d++) picos.push(escalaPicoDoDia(d));
    const picoMax = Math.max(1, ...picos);
    html += `<tr class="escala-linha-pico">
      <td colspan="${NCOLS_FIXAS}" class="escala-fixa" style="border:${BORDA};padding:4px 10px;color:var(--text-muted);font-size:10.5px;text-align:right;position:sticky;left:0;top:var(--escala-topo-pico,72px);white-space:nowrap">Pico da malha no dia ${escalaIconeSolto('arrowRight', 10)}</td>
      ${picos.map(p => {
        const forca = p / picoMax;
        const cor = forca > .9 ? 'var(--blue)' : 'var(--text-muted)';
        return `<td style="text-align:center;border:${BORDA};color:${cor};font-size:10px;font-weight:${forca>.9?'700':'500'};position:sticky;top:var(--escala-topo-pico,72px)" title="Pico de ${p} pessoas simultâneas pela malha de voos">${p}</td>`;
      }).join('')}
    </tr>`;
  }

  // Linha de cadastro. Fica GRUDADA logo abaixo das duas linhas de
  // contagem: antes ela rolava junto com o corpo e passava por baixo do
  // cabeçalho fixo, dando a impressão de sobreposição.
  //
  // Dois caminhos no mesmo lugar: matrícula que já existe no cadastro do
  // RH (o normal), ou cadastro manual completo pra quem ainda não subiu no
  // sistema. O manual exige CH porque é ela que governa a meta de folgas e
  // o cálculo da saída — sem ela a pessoa cairia no fallback de 6 folgas,
  // que pode não ser a dela.
  const chsConhecidas = Object.keys(ESCALA_CH_REGRAS).sort((a,b) => a-b);
  const inputEstilo = 'box-sizing:border-box;background:transparent;border:1px dashed var(--border-strong);border-radius:4px;color:var(--text-secondary);font-size:11px;padding:5px 7px';
  html += `<tr class="escala-linha-add">
    <td class="escala-fixa" style="border:${BORDA};padding:2px;position:sticky;left:0"></td>
    <td class="escala-fixa" style="border:${BORDA};padding:2px;position:sticky;left:${leftMat}px">
      <input type="text" id="escala-add-inline" ${window._escalaTravada ? 'disabled' : ''} placeholder="+ matrícula"
        onkeydown="if(event.key==='Enter') escalaAdicionarPorMatriculaInline(this.value)"
        style="width:100%;${inputEstilo};font-family:monospace">
    </td>
    <td colspan="${NCOLS - 2}" style="border:${BORDA};padding:5px 10px">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <span style="color:var(--text-muted);font-size:11px">digite a matrícula e aperte Enter — o nome aparece sozinho</span>
        <span style="color:var(--text-muted);opacity:.5">|</span>
        <button class="adh-refresh-btn" style="padding:3px 10px;font-size:10px" ${window._escalaTravada ? 'disabled' : ''}
          onclick="escalaToggleFormManual()" title="Pra colaborador novo que ainda não subiu no cadastro do RH">
          ${escalaIcone('userPlus')}Cadastrar manualmente
        </button>
      </div>
      <div id="escala-form-manual" style="display:none;margin-top:8px;padding:10px;background:var(--bg-hover);border-radius:7px">
        <div style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap">
          ${[['mat','Matrícula','110px','text'],['nome','Nome completo','240px','text'],['funcao','Função','200px','text']]
            .map(([id,rot,w]) => `<div><label style="font-size:9.5px;color:var(--text-muted);display:block;margin-bottom:3px">${rot}</label>
              <input type="text" id="escala-man-${id}" style="width:${w};${inputEstilo}"></div>`).join('')}
          <div><label style="font-size:9.5px;color:var(--text-muted);display:block;margin-bottom:3px">CH (obrigatória)</label>
            <select id="escala-man-ch" style="width:90px;${inputEstilo};cursor:pointer">
              <option value="">—</option>
              ${chsConhecidas.map(ch => `<option value="${ch}">${ch}h</option>`).join('')}
            </select></div>
          <div><label style="font-size:9.5px;color:var(--text-muted);display:block;margin-bottom:3px">Entrada</label>
            <input type="text" id="escala-man-entrada" placeholder="--:--" maxlength="5" oninput="escalaMascaraHorario(this)" style="width:70px;${inputEstilo};text-align:center"></div>
          <div><label style="font-size:9.5px;color:var(--text-muted);display:block;margin-bottom:3px">Saída</label>
            <span id="escala-man-saida" style="display:inline-block;width:70px;text-align:center;font-size:11px;color:var(--text-muted);padding:5px 0">--:--</span></div>
          <button class="adh-refresh-btn" style="background:var(--blue);color:#0b0f1a;border:none;font-weight:600;padding:5px 12px;font-size:11px"
            onclick="escalaSalvarColabManual()">Adicionar</button>
          <button class="adh-refresh-btn" style="padding:5px 12px;font-size:11px" onclick="escalaToggleFormManual()">Cancelar</button>
        </div>
        <div style="margin-top:7px;color:var(--amber);font-size:10.5px;display:flex;align-items:center;gap:5px">
          ${escalaIconeSolto('alert', 12)}Colaborador fora do cadastro do RH: não aparece em Aderência nem no Headcount. Peça a regularização.
        </div>
      </div>
    </td>
  </tr></thead><tbody>`;

  if (!colabs.length) {
    html += `<tr><td colspan="${NCOLS}" style="padding:24px;text-align:center;color:var(--text-muted);font-size:12.5px;border:${BORDA}">Nenhum colaborador ativo encontrado pra essa base+mês — busque por matrícula ou nome acima.</td></tr>`;
  }

  const ctxLinha = { ano, mesNum, diasNoMes, leftMat, leftNome, BORDA, turnosExistentes, blocosExistentes, secOn };

  if (!window._escalaAgruparPorTurno) {
    // Lista simples (comportamento de sempre) — ordem manual de arrastar
    // continua valendo aqui.
    colabs.forEach((c, ci) => { html += escalaLinhaColabHTML(c, ci, ctxLinha); });
  } else {
    // Agrupado: Grupo de função → sub-bloco (critério escolhido, padrão
    // Turno automático) → linhas → contagem de gente trabalhando por dia.
    //
    // A contagem por dia agora sai SEMPRE. Antes ela dependia do grupo ter
    // mais de um Setor ou mais de um Bloco (campos manuais, quase sempre
    // vazios), então na prática nunca aparecia.
    const criterio = escalaCriterioSubBloco();
    /* Estas três saíram do escopo quando a ordenação virou função
       compartilhada. Sem redeclarar aqui, a grade agrupada estourava em
       ReferenceError na primeira montagem. */
    const colunaOrdemGrupo = window._escalaOrdemColuna || 'entrada';
    const direcaoGrupo = window._escalaOrdemDirecao === 'desc' ? -1 : 1;
    const valorColuna = (c, col) => escalaValorDaColuna(c, col, ano, mesNum, diasNoMes);

    const gruposFuncao = new Map(); // codigo -> { label, subBlocos: Map(label -> colabs[]) }
    colabs.forEach(c => {
      const { codigo, label } = escalaFuncaoGrupoDoColab(c);
      if (!gruposFuncao.has(codigo)) gruposFuncao.set(codigo, { label, subBlocos: new Map() });
      const grupo = gruposFuncao.get(codigo);
      const sub = escalaSubBlocoDoColab(c, ano, mesNum, diasNoMes, criterio) || '__todos__';
      if (!grupo.subBlocos.has(sub)) grupo.subBlocos.set(sub, []);
      grupo.subBlocos.get(sub).push(c);
    });

    // "Mostrar grupos" — null/ausente = mostra todos (padrão)
    const gruposVisiveis = window._escalaGruposVisiveis;
    let funcoesOrdenadas = [...gruposFuncao.entries()].sort((a, b) => ESCALA_GRUPOS.indexOf(a[1].label) - ESCALA_GRUPOS.indexOf(b[1].label));
    if (gruposVisiveis && gruposVisiveis.size) {
      funcoesOrdenadas = funcoesOrdenadas.filter(([, grupo]) => gruposVisiveis.has(grupo.label));
    }
    const recolhido = !!window._escalaBlocosRecolhidos;

    // Dentro do sub-bloco, a ordem de arrastar manda — era isso que fazia
    // o arrastar parecer quebrado no modo agrupado: ele salvava a ordem e
    // a tela reordenava por Entrada logo em seguida, ignorando o que
    // acabou de ser gravado.
    const ordenarColabs = (lista) => {
      const temManual = lista.some(c => c.ordem_manual != null);
      if (temManual) {
        return [...lista].sort((a, b) => {
          const oa = a.ordem_manual, ob = b.ordem_manual;
          if (oa != null && ob != null) return oa - ob;
          if (oa != null) return -1;
          if (ob != null) return 1;
          return 0;
        });
      }
      return [...lista].sort((a, b) =>
        direcaoGrupo * String(valorColuna(a, colunaOrdemGrupo)).localeCompare(String(valorColuna(b, colunaOrdemGrupo)), 'pt-BR', { numeric: true }));
    };

    funcoesOrdenadas.forEach(([, grupo]) => {
      const todosDoGrupo = [...grupo.subBlocos.values()].flat();
      const subBlocos = escalaOrdenarSubBlocos([...grupo.subBlocos.entries()], ano, mesNum, diasNoMes);
      const semSubBloco = criterio === 'nenhum' || (subBlocos.length === 1 && subBlocos[0][0] === '__todos__');

      html += escalaBlocoHeaderHTML(grupo.label, todosDoGrupo.length, 'funcao', NCOLS, { grupo: grupo.label });

      subBlocos.forEach(([subLabel, colabsDoSub], si) => {
        if (!semSubBloco) {
          html += escalaBlocoHeaderHTML(subLabel, colabsDoSub.length, si % 2 === 0 ? 'turno-a' : 'turno-b', NCOLS,
            { grupo: grupo.label, subBloco: subLabel, criterio });
        }
        if (!recolhido) {
          ordenarColabs(colabsDoSub).forEach((c, ci) => {
            html += escalaLinhaColabHTML(c, ci, { ...ctxLinha, grupoDaLinha: grupo.label, subBlocoDaLinha: subLabel });
          });
        }
        // Contagem do sub-bloco. Se o grupo tem um sub-bloco só, essa linha
        // já é o total do grupo — não repete embaixo.
        html += escalaBlocoSubtotalHTML(
          semSubBloco ? `Total ${grupo.label}` : subLabel,
          colabsDoSub, ano, mesNum, diasNoMes, NCOLS_FIXAS, semSubBloco, BORDA);
      });

      if (!semSubBloco && subBlocos.length > 1) {
        html += escalaBlocoSubtotalHTML(`Total ${grupo.label}`, todosDoGrupo, ano, mesNum, diasNoMes, NCOLS_FIXAS, true, BORDA);
      }
      html += `<tr><td colspan="${NCOLS}" style="height:8px;border:none"></td></tr>`;
    });
  }

  // Log depois da montagem: só agora sabemos quantos registros de escala_dia
  // foram descartados por status não reconhecido.
  escalaLogFerias(ano, mesNum, diasNoMes);
  return html + `</tbody></table>`;
}

function escalaBuscarColab(termo) {
  const div = document.getElementById('escala-busca-resultados');
  if (!div) return;
  if (!termo || termo.trim().length < 2) { div.style.display = 'none'; return; }
  const t = termo.trim().toUpperCase();
  const base = window._escalaBase;
  const jaAdicionados = new Set((window._escalaColabs||[]).map(c => c.matricula));
  const achados = [];
  if (window.eoColabs) {
    for (const [mat, r] of window.eoColabs) {
      if ((r.station||'').toUpperCase() !== base.toUpperCase()) continue;
      if (jaAdicionados.has(mat)) continue;
      if (mat.includes(t) || String(r.nome||'').toUpperCase().includes(t)) {
        achados.push({ mat, nome: r.nome });
        if (achados.length >= 8) break;
      }
    }
  }
  if (!achados.length) { div.innerHTML = `<div style="padding:10px 12px;color:var(--text-muted);font-size:11.5px">Nenhum colaborador encontrado nessa base.</div>`; div.style.display = 'block'; return; }
  div.innerHTML = achados.map(a => `
    <div onclick="escalaAdicionarColab('${a.mat}')" style="padding:8px 12px;cursor:pointer;border-bottom:1px solid var(--border);font-size:11.5px;color:var(--text-primary)"
      onmouseover="this.style.background='rgba(0,160,210,.08)'" onmouseout="this.style.background='transparent'">
      <span style="color:var(--text-muted);font-family:monospace;margin-right:8px">${a.mat}</span>${a.nome||''}
    </div>`).join('');
  div.style.display = 'block';
}

async function escalaAdicionarColab(matricula) {
  if (escalaVerificarTravada()) return false;
  const r = window.eoColabs?.get(matricula);
  const nome = r?.nome || '';
  const busca = document.getElementById('escala-busca');
  if (busca) busca.value = '';
  const resultados = document.getElementById('escala-busca-resultados');
  if (resultados) resultados.style.display = 'none';

  // Trava de segurança: nunca deixa entrar colaborador de outra base sem
  // avisar — antes disso, digitar/colar uma matrícula de outra base entrava
  // direto, sem nenhum aviso.
  if (r && (r.station||'').toUpperCase() !== String(window._escalaBase||'').toUpperCase()) {
    escalaMsg(`${nome || 'Colaborador'} (matrícula ${matricula}) é da base ${r.station||'?'}, não de ${window._escalaBase} — não foi adicionado.`, true);
    return false;
  }

  const payload = {
    base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(), matricula, nome,
    created_by: currentUserProfile?.id || currentUser?.id || null,
  };
  const { data, error } = await db.from('escala_colaborador').upsert(payload, { onConflict: 'base,mes,cenario,matricula' }).select().single();
  if (error) { alert('Erro ao adicionar: ' + error.message); return false; }
  window._escalaColabs = [...(window._escalaColabs||[]), data];
  escalaDesmarcarRetirado(matricula);
  // Entrou gente: a escala deixou de estar esvaziada de propósito.
  escalaMarcarEsvaziada(window._escalaBase, window._escalaMes, false);
  escalaGradeAtualiza();
  return true;
}

// Digitar a matrícula direto na última linha da tabela e apertar Enter —
// acha o nome sozinho no cadastro, sem precisar usar a busca de cima.
async function escalaAdicionarPorMatriculaInline(matricula) {
  matricula = String(matricula||'').trim();
  if (!matricula) return;
  if (!window.eoColabs?.has(matricula)) {
    escalaMsg(`Matrícula "${matricula}" não encontrada no cadastro.`, true);
    return;
  }
  if ((window._escalaColabs||[]).some(c => c.matricula === matricula)) {
    escalaMsg('Esse colaborador já está nessa escala.', true);
    return;
  }
  const ok = await escalaAdicionarColab(matricula);
  if (ok) escalaMsg(`${window.eoColabs.get(matricula).nome} adicionado.`);
}

// Corrigir a matrícula de uma linha já existente na escala — troca o
// colaborador daquela linha (remove o antigo, adiciona o novo), com a
// mesma trava de base e de duplicidade dos outros caminhos de adicionar.
async function escalaEditarMatricula(matriculaAntiga, novaMatriculaRaw) {
  if (escalaVerificarTravada()) { escalaGradeAtualiza(); return; }
  const novaMatricula = String(novaMatriculaRaw||'').trim();
  if (!novaMatricula || novaMatricula === matriculaAntiga) { escalaGradeAtualiza(); return; }

  const info = window.eoColabs?.get(novaMatricula);
  if (!info) {
    escalaMsg(`Matrícula "${novaMatricula}" não encontrada no cadastro.`, true);
    escalaGradeAtualiza();
    return;
  }
  if ((info.station||'').toUpperCase() !== String(window._escalaBase||'').toUpperCase()) {
    escalaMsg(`${info.nome} (matrícula ${novaMatricula}) é da base ${info.station||'?'}, não de ${window._escalaBase} — a matrícula não foi trocada.`, true);
    escalaGradeAtualiza();
    return;
  }
  if ((window._escalaColabs||[]).some(c => c.matricula === novaMatricula)) {
    escalaMsg(`${info.nome} já está nessa escala.`, true);
    escalaGradeAtualiza();
    return;
  }

  const payload = {
    base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(), matricula: novaMatricula, nome: info.nome,
    created_by: currentUserProfile?.id || currentUser?.id || null,
  };
  const { data, error } = await db.from('escala_colaborador').upsert(payload, { onConflict: 'base,mes,cenario,matricula' }).select().single();
  if (error) { escalaMsg('Erro ao trocar matrícula: ' + error.message, true); escalaGradeAtualiza(); return; }

  await db.from('escala_colaborador').delete().eq('base', window._escalaBase).eq('mes', window._escalaMes).eq('cenario', escalaCenario()).eq('matricula', matriculaAntiga);
  await db.from('escala_dia').delete().eq('base', window._escalaBase).eq('mes', window._escalaMes).eq('cenario', escalaCenario()).eq('matricula', matriculaAntiga);

  window._escalaColabs = (window._escalaColabs||[]).filter(c => c.matricula !== matriculaAntiga);
  window._escalaColabs.push(data);
  escalaGradeAtualiza();
  escalaMsg(`Matrícula corrigida — agora é ${info.nome} (${novaMatricula}).`);
}

async function escalaEditarHorario(matricula, campo, valor) {
  if (escalaVerificarTravada()) { escalaGradeAtualiza(); return; }
  const COLUNAS = {
    entrada: 'entrada_manual',
    intervalo_inicio: 'intervalo_inicio_manual',
    intervalo_fim: 'intervalo_fim_manual',
    saida: 'saida_manual',
  };
  const coluna = COLUNAS[campo];
  if (!coluna) return;

  const updates = { [coluna]: valor || null };

  // Mudou a Entrada → Saída e intervalo são REESCRITOS na hora, mesmo que
  // já tivessem valor. A saída não é editável, então guardar um valor antigo
  // ali só criaria divergência silenciosa entre o que está no banco e o que
  // a grade mostra. Trocar 11:00 por 11:30 num CH 180 leva a saída de 17:00
  // pra 17:30 e o intervalo de 13:00 pra 13:30, tudo junto.
  const c = (window._escalaColabs||[]).find(x => x.matricula === matricula);
  let saidaAutoCalculada = null;
  let intervaloAutoCalculado = null;
  if (campo === 'entrada' && valor) {
    const ch = window.eoColabs?.get(matricula)?.ch || c?.ch_manual;
    saidaAutoCalculada = escalaSaidaCalculada(valor, ch);
    if (saidaAutoCalculada) updates.saida_manual = saidaAutoCalculada;

    const intervalo = escalaIntervaloPadraoPorCH(ch, valor);
    if (intervalo) {
      const [ini, fim] = intervalo.split('-');
      updates.intervalo_inicio_manual = ini;
      updates.intervalo_fim_manual = fim;
      intervaloAutoCalculado = intervalo;
    }
  }
  // Entrada apagada limpa o que dependia dela, em vez de deixar saída e
  // intervalo órfãos apontando pra um horário que não existe mais.
  if (campo === 'entrada' && !valor) {
    updates.saida_manual = null;
    updates.intervalo_inicio_manual = null;
    updates.intervalo_fim_manual = null;
  }

  const { error } = await db.from('escala_colaborador').update(updates)
    .eq('base', window._escalaBase).eq('mes', window._escalaMes).eq('cenario', escalaCenario()).eq('matricula', matricula);
  if (error) { escalaMsg('Erro ao salvar horário: ' + error.message, true); return; }

  if (c) Object.assign(c, updates);
  if (saidaAutoCalculada) {
    escalaGradeAtualiza(); // re-renderiza pra mostrar saída e intervalo novos
    escalaMsg(`Entrada ${valor} — saída ${saidaAutoCalculada}${intervaloAutoCalculado ? ` e intervalo ${intervaloAutoCalculado}` : ''} recalculados pela CH.`);
  } else if (campo === 'entrada' && !valor) {
    escalaGradeAtualiza();
    escalaMsg('Entrada apagada — saída e intervalo foram limpos junto.');
  } else {
    escalaMsg('Horário atualizado.');
  }
}

// Máscara de horário — o gestor só digita os números (ex.: "0800"), o ":"
// aparece sozinho ("08:00"). Aceita até 4 dígitos (HHMM).
function escalaMascaraHorario(input) {
  let digitos = input.value.replace(/\D/g, '').slice(0, 4);
  input.value = digitos.length >= 3 ? `${digitos.slice(0,2)}:${digitos.slice(2)}` : digitos;
}

// ── Importação de Cursos (Excel) ────────────────────────
// Baixa um modelo com as colunas certas; ao importar, marca "K" (curso)
// automaticamente nos dias certos pra quem já está nessa escala.
function escalaBaixarModeloCursos() {
  const linhas = [
    ['Matrícula', 'Nome', 'Função', 'Carga Horária', 'Data do Curso', 'Curso'],
    ['170019', 'ADILSON DOS SANTOS', 'AUX.LIDER DE RAMPA I', '180', '15/08/2026', 'Integração de Segurança'],
  ];
  const ws = XLSX.utils.aoa_to_sheet(linhas);
  ws['!cols'] = [{ wch: 12 }, { wch: 28 }, { wch: 24 }, { wch: 14 }, { wch: 14 }, { wch: 28 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Cursos');
  XLSX.writeFile(wb, 'modelo-cursos.xlsx');
}

// Mesma lógica de conversão de data usada no Admin (serial do Excel, ou
// texto DD/MM/AAAA) — reimplementada aqui pra não depender de admin.js
// estar carregado antes.
function escalaParseDataExcel(v) {
  if (v == null || v === '') return null;
  if (typeof v === 'number') {
    const d = new Date(Date.UTC(1899, 11, 30) + v * 86400000);
    if (!isNaN(d)) return d.toISOString().slice(0, 10);
  }
  const s = String(v).trim();
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return null;
}

async function escalaImportarCursos(input) {
  if (escalaVerificarTravada()) { input.value = ''; return; }
  const file = input.files[0];
  if (!file) return;
  escalaMsg('Lendo arquivo de cursos...');

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const wb = XLSX.read(e.target.result, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null, raw: true });

      const [ano, mesNum] = window._escalaMes.split('-').map(Number);
      const colabsNaEscala = new Set((window._escalaColabs || []).map(c => c.matricula));

      const inserts = [];
      let foraDoMes = 0, naoEncontrados = 0;
      rows.forEach((row, i) => {
        if (i === 0 || !row || row[0] == null) return; // pula cabeçalho/linha vazia
        const matRaw = String(row[0]).trim();
        if (!matRaw || isNaN(parseInt(matRaw))) return;
        const matricula = matRaw.padStart(6, '0');
        const dataCurso = escalaParseDataExcel(row[4]);
        const curso = row[5] != null ? String(row[5]).trim() : null;
        if (!dataCurso) return;

        const [anoC, mesC, diaC] = dataCurso.split('-').map(Number);
        if (anoC !== ano || mesC !== mesNum) { foraDoMes++; return; }
        if (!colabsNaEscala.has(matricula)) { naoEncontrados++; return; }

        inserts.push({
          base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(), matricula, dia: diaC, status: 'K',
          detalhe: curso, origem: 'import_curso',
          updated_at: new Date(), updated_by: currentUserProfile?.id || currentUser?.id || null,
        });
      });

      if (!inserts.length) {
        escalaMsg(`Nenhum curso aplicável encontrado (${foraDoMes} fora do mês atual, ${naoEncontrados} matrícula(s) fora dessa escala).`, true);
        input.value = '';
        return;
      }

      const { error } = await db.from('escala_dia').upsert(inserts, { onConflict: 'base,mes,cenario,matricula,dia' });
      if (error) { escalaMsg('Erro ao importar cursos: ' + error.message, true); input.value = ''; return; }

      for (const ins of inserts) window._escalaDias.set(`${ins.matricula}|${ins.dia}`, ins);
      escalaGradeAtualiza();

      let msg = `${inserts.length} dia(s) de curso marcados`;
      if (foraDoMes) msg += ` · ${foraDoMes} fora do mês atual (ignorados)`;
      if (naoEncontrados) msg += ` · ${naoEncontrados} matrícula(s) fora dessa escala`;
      escalaMsg(msg + '.');
      input.value = '';
    } catch (err) {
      escalaMsg('Erro ao ler o arquivo: ' + err.message, true);
      input.value = '';
    }
  };
  reader.readAsArrayBuffer(file);
}

// Barra de progresso (mesmo visual usado no carregamento de ponto) — pra
// dar feedback visual em ações que demoram um pouco, tipo preencher staff
// ou gerar folgas pra uma base grande.
function escalaLoadingHTML(label) {
  return `
    <div class="adm-progress-wrap" style="padding:40px 20px">
      <i class="ti ti-loader-2" style="font-size:24px;opacity:.5;animation:spin 1s linear infinite" aria-hidden="true"></i>
      <div class="adm-progress-label" id="escala-load-label">${label}</div>
      <div class="adm-progress-track"><div class="adm-progress-fill" id="escala-load-fill" style="width:0%"></div></div>
      <div class="adm-progress-count" id="escala-load-count"></div>
    </div>`;
}
function escalaMostrarLoading(label) {
  const wrap = document.getElementById('escala-grade-wrap');
  if (!wrap) return;
  // Guarda ONDE a pessoa estava antes de trocar o conteúdo pela barra de
  // progresso. O escalaGradeAtualiza() também preserva a rolagem, mas àquela
  // altura o conteúdo já tinha sido substituído e o scroll já estava zerado —
  // por isso gerar folgas dentro de um grupo jogava a tela de volta pro topo.
  window._escalaScrollGuardado = { top: wrap.scrollTop, left: wrap.scrollLeft };
  wrap.innerHTML = escalaLoadingHTML(label);
}
function escalaLoadingAtualiza(feito, total) {
  const fill = document.getElementById('escala-load-fill');
  const count = document.getElementById('escala-load-count');
  if (!fill || !count) return;
  const pct = total ? Math.round(feito / total * 100) : 0;
  fill.style.width = `${pct}%`;
  count.textContent = `${feito.toLocaleString('pt-BR')} / ${total.toLocaleString('pt-BR')} · ${pct}%`;
}

// Puxa todo o staff ativo da base pro mês atual, direto do cadastro (sem
// depender do arquivo de Horários já ter sido subido pra esse mês) — usa o
// mesmo filtro de "escala revezada" já combinado (fora Gerente/Coordenador/
// Administrativo/Especialista/Analista/ADM, que continuam podendo ser
// adicionados manualmente). Não duplica quem já está na lista.
async function escalaPreencherTodoStaff(semPerguntar) {
  if (escalaVerificarTravada()) return;
  const base = window._escalaBase;
  if (!window.eoColabs?.size) { escalaMsg('Cadastro de colaboradores ainda não carregado.', true); return; }

  const candidatos = [];
  for (const [matricula, r] of window.eoColabs) {
    if ((r.station||'').toUpperCase() !== String(base||'').toUpperCase()) continue;
    if (typeof hcIsDesligado === 'function' && hcIsDesligado(matricula)) continue;
    candidatos.push({ matricula, nome: r.nome });
  }
  if (!candidatos.length) { escalaMsg('Nenhum colaborador ativo encontrado pra essa base.', true); return; }

  const jaNaLista = new Set((window._escalaColabs||[]).map(c => c.matricula));
  const novos = candidatos.filter(c => !jaNaLista.has(c.matricula));
  if (!novos.length) { if (!semPerguntar) escalaMsg('Todo mundo já está nessa escala.'); return; }

  // Como etapa de "Alocar staff nos horários", a pergunta já foi feita
  // uma vez, pelo ato inteiro. Perguntar de novo aqui seria duas.
  if (!semPerguntar
      && !confirm(`Preencher a escala de ${base} com todo o efetivo ativo (${novos.length} colaborador${novos.length===1?'':'es'})? Você poderá remover quem não for necessário depois.`)) return;

  escalaMostrarLoading(`Preenchendo ${novos.length} colaborador${novos.length===1?'':'es'}...`);

  const linhas = novos.map(c => ({
    base, mes: window._escalaMes, cenario: escalaCenario(), matricula: c.matricula, nome: c.nome,
    created_by: currentUserProfile?.id || currentUser?.id || null,
  }));
  const BATCH = 200;
  for (let i = 0; i < linhas.length; i += BATCH) {
    const { error } = await db.from('escala_colaborador').upsert(linhas.slice(i, i+BATCH), { onConflict: 'base,mes,cenario,matricula' });
    if (error) { escalaGradeAtualiza(); escalaMsg('Erro ao preencher: ' + error.message, true); return; }
    escalaLoadingAtualiza(Math.min(i + BATCH, linhas.length), linhas.length);
  }

  window._escalaColabs = await escalaFetchColaboradores(base, window._escalaMes, 'created_at');
  escalaMarcarEsvaziada(base, window._escalaMes, false);
  escalaGradeAtualiza();
  if (!semPerguntar) {
    escalaMsg(`${novos.length} colaborador${novos.length===1?'':'es'} adicionado${novos.length===1?'':'s'} — organizados por função e horário de entrada.`);
  }
  return novos.length;
}

/* ══════════════════════════════════════════════════════
   Alocar staff nos horários — o ato inteiro, de uma vez

   Eram dois passos e duas confirmações: "Preencher com Staff" trazia a
   base e "Aplicar horário Dimensionamento" casava os horários. Entre um
   e outro a Capacity ficava num estado que não serve para nada — gente
   dentro, horário nenhum — e quem parava ali achava que o painel tinha
   feito só metade do serviço.

   São um ato só porque é uma decisão só: encher a malha com quem existe.
   O cruzamento é por horário mais próximo, o que sobra de posição fica
   em branco à espera de contratação, e o que sobra de gente fica sem
   posição — os dois aparecem, porque os dois são a mesma resposta vista
   de lados opostos.
   ══════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════
   Alocar UM grupo

   Alocar a escala inteira de uma vez é tudo ou nada: se o resultado de
   um grupo não agrada, desfazer significa refazer todos. Grupo a grupo,
   quem preenche trabalha na ordem que conhece — fecha a Limpeza, confere,
   passa para a Rampa — e cada passo é pequeno o bastante para ser
   revisto.

   E o casamento aqui é fechado no grupo: ninguém de outra função entra
   para tapar buraco, porque isso não é alocação, é confusão.
   ══════════════════════════════════════════════════════ */
async function escalaAlocarGrupo(grupo) {
  if (!escalaEhCapacity()) { escalaMsg('Alocação por grupo é da Escala Capacity.', true); return; }
  if (escalaVerificarTravada()) return;

  const malha = escalaMalhaDoDimensionamento().get(grupo);
  if (!malha || !malha.size) { escalaMsg(`O dimensionamento não pede nada para ${grupo}.`, true); return; }

  const base = window._escalaBase, mes = window._escalaMes, cen = escalaCenario();
  const [ano, mesNum] = mes.split('-').map(Number);
  const D = new Date(ano, mesNum, 0).getDate();

  const vagas = [];
  for (const [, h] of malha) {
    for (let i = 0; i < h.pedido; i++) {
      vagas.push({ grupo, jornada: h.jornada, entrada: h.entrada, saida: h.saida, funcaoDim: h.funcao });
    }
  }

  const naEscala = (window._escalaColabs || [])
    .filter((c) => escalaFuncaoGrupoDoColab(c).label === grupo);
  const disponiveis = escalaDisponiveisDoGrupo(grupo);

  /* Traz do cadastro só o que couber nas posições livres. Trazer todo o
     efetivo do grupo encheria a escala de gente sem posição, que é
     exatamente o estado que se quer evitar. */
  const faltam = Math.max(0, vagas.length - naEscala.length);
  const aTrazer = disponiveis.slice(0, faltam);

  /* Quem sobra precisa de lugar, e o lugar não pode ser arbitrário.

     O horário escolhido é o de MAIOR demanda do próprio grupo — o que a
     malha pede em maior quantidade. Esse número já saiu da pior semana
     de voos: é o dimensionamento que o calculou a partir dela. Mandar o
     excedente para lá reforça o pico em vez de espalhar gente por
     horários que ninguém pediu. */
  const sobra = Math.max(0, naEscala.length - vagas.length);
  let pico = null;
  if (sobra) {
    for (const [, h] of malha) {
      if (!pico || h.pedido > pico.pedido
          || (h.pedido === pico.pedido
              && (escalaMinutosDeHora(h.entrada) ?? 0) < (escalaMinutosDeHora(pico.entrada) ?? 0))) {
        pico = h;
      }
    }
  }

  const ok = confirm(
    `ALOCAR ${grupo.toUpperCase()} — ${base} · ${mes}\n\n`
    + `${vagas.length} posição(ões) neste grupo\n`
    + `${naEscala.length} pessoa(s) já na escala`
    + (aTrazer.length ? `\n${aTrazer.length} do cadastro serão trazidas` : '')
    + (disponiveis.length > aTrazer.length
        ? `\n${disponiveis.length - aTrazer.length} ficam no cadastro: não há posição para elas`
        : '')
    + (sobra && pico
        ? `\n\n${sobra} pessoa(s) sobram das posições do arquivo.\n`
          + `Serão abertas ${sobra} posição(ões) EXTRA das ${pico.entrada} às ${pico.saida},\n`
          + `que é o horário de maior demanda deste grupo (${pico.pedido} posições).`
        : '')
    + `\n\nCada pessoa vai para o horário mais próximo do que já faz.\n`
    + `A saída é a da posição, para a escala bater com o dimensionamento.\n`
    + `Nenhum outro grupo é tocado.\n\nContinuar?`);
  if (!ok) { escalaMsg('Alocação cancelada — nada foi alterado.'); return; }

  escalaMostrarLoading(`Alocando ${grupo}...`);
  try {
    if (aTrazer.length) {
      const novas = aTrazer.map((p) => ({
        base, mes, cenario: cen, matricula: p.matricula, nome: p.nome,
        created_by: currentUserProfile?.id || currentUser?.id || null,
      }));
      for (let i = 0; i < novas.length; i += 200) {
        const { error } = await db.from('escala_colaborador')
          .upsert(novas.slice(i, i + 200), { onConflict: 'base,mes,cenario,matricula' });
        if (error) throw new Error(error.message);
      }
      window._escalaColabs = await escalaFetchColaboradores(base, mes, 'created_at');
      escalaMarcarEsvaziada(base, mes, false);
    }

    /* Abre as extras ANTES de casar, para que elas participem do
       emparelhamento como qualquer outra posição — e não como remendo
       aplicado depois, que produziria uma alocação pior. */
    if (sobra && pico) {
      const funcao = pico.funcao || [...pico.funcoes][0] || grupo;
      const { error } = await db.from('escala_dimensionamento').insert([{
        base, mes, setor: ESCALA_SETOR_EXTRA, funcao,
        entrada: pico.entrada, saida: pico.saida,
        /* A carga aqui é DIÁRIA, como o Gerador grava ("6H" → 6). Eu
           havia escrito jornada * 30, convertendo para mensal: o leitor
           descarta tudo acima de 12, e a posição extra nascia com
           jornada nula. */
        carga: pico.jornada || 6, qtd: sobra,
        gerado_por: currentUserProfile?.id || currentUser?.id || null,
      }]);
      if (error) throw new Error(error.message);
      window._escalaPosicoesDim = await escalaPaginar(
        (de, ate) => db.from('escala_dimensionamento').select('*')
          .eq('base', base).eq('mes', mes).order('entrada').order('funcao').range(de, ate),
        'escala_dimensionamento');
      for (let i = 0; i < sobra; i++) {
        vagas.push({ grupo, jornada: pico.jornada, entrada: pico.entrada, saida: pico.saida, funcaoDim: pico.funcao });
      }
    }

    const gente = (window._escalaColabs || [])
      .filter((c) => escalaFuncaoGrupoDoColab(c).label === grupo);
    const r = escalaCasarVagasComPessoas(vagas, gente, ano, mesNum, D);

    const comPosicao = new Set(r.atribuicoes.map((a) => a.matricula));
    const linhas = r.atribuicoes.map((a) => ({
      base, mes, cenario: cen, matricula: a.matricula, nome: a.nome,
      entrada_manual: a.entrada, saida_manual: a.saida,
    }));
    // Quem ficou de fora perde o horário: senão fica com o da alocação
    // anterior, que o dimensionamento de agora não pede.
    gente.filter((c) => !comPosicao.has(c.matricula) && (c.entrada_manual || c.saida_manual))
      .forEach((c) => linhas.push({ base, mes, cenario: cen, matricula: c.matricula, nome: c.nome,
                                    entrada_manual: null, saida_manual: null }));

    for (let i = 0; i < linhas.length; i += 200) {
      const { error } = await db.from('escala_colaborador')
        .upsert(linhas.slice(i, i + 200), { onConflict: 'base,mes,cenario,matricula' });
      if (error) throw new Error(error.message);
      escalaLoadingAtualiza(Math.min(i + 200, linhas.length), linhas.length);
    }
    linhas.forEach((l) => {
      const c = (window._escalaColabs || []).find((x) => x.matricula === l.matricula);
      if (c) { c.entrada_manual = l.entrada_manual ?? null; c.saida_manual = l.saida_manual ?? null; }
    });

    escalaGradeAtualiza();
    const semGente = r.porHorario.filter((h) => h.falta > 0);
    const semPosicao = gente.length - comPosicao.size;

    /* Com a regra estrita, saber QUANTAS posições ficaram vazias não
       basta: o que resolve é saber de que CARGA falta gente, e de que
       carga sobra. É essa a lista que vira contratação ou remanejamento
       — e sem ela a vaga em branco é só uma reclamação. */
    const faltaPorJornada = new Map();
    const pedidoJ = new Map(), atendidoJ = new Map();
    vagas.forEach((v) => pedidoJ.set(v.jornada || '?', (pedidoJ.get(v.jornada || '?') || 0) + 1));
    gente.filter((c) => comPosicao.has(c.matricula)).forEach((c) => {
      const j = escalaJornadaDoColab(c.matricula, c) || '?';
      atendidoJ.set(j, (atendidoJ.get(j) || 0) + 1);
    });
    const sobraJ = new Map();
    gente.filter((c) => !comPosicao.has(c.matricula)).forEach((c) => {
      const j = escalaJornadaDoColab(c.matricula, c) || '?';
      sobraJ.set(j, (sobraJ.get(j) || 0) + 1);
    });
    for (const [j, n] of pedidoJ) {
      const d = n - (atendidoJ.get(j) || 0);
      if (d > 0) faltaPorJornada.set(j, d);
    }
    if (faltaPorJornada.size || sobraJ.size) {
      console.log([`[escala/${grupo}] onde a carga horária não fecha:`,
        ...[...faltaPorJornada.entries()].sort((a, b) => b[1] - a[1])
          .map(([j, n]) => `   faltam ${n} pessoa(s) de ${j}h/dia para posições de ${j}h`),
        ...[...sobraJ.entries()].sort((a, b) => b[1] - a[1])
          .map(([j, n]) => `   sobram ${n} pessoa(s) de ${j}h/dia sem posição dessa carga`),
      ].join('\n'));
    }
    escalaMsg(`${grupo}: ${r.atribuicoes.length} posição(ões) preenchida(s)`
      + (sobra && pico ? `, ${sobra} em posições extras das ${pico.entrada}` : '')
      + (semGente.length ? `, ${semGente.reduce((n, h) => n + h.falta, 0)} ainda sem gente` : '')
      + (semPosicao ? `, ${semPosicao} pessoa(s) sem posição` : '')
      + (faltaPorJornada.size
          ? `. Falta gente com a CH certa: `
            + [...faltaPorJornada.entries()].sort((a, b) => b[1] - a[1])
                .map(([j, n]) => `${n}× ${j}h`).join(', ')
          : '')
      + ` — detalhe no console.`,
      semGente.length || semPosicao ? 'aviso' : 'ok');
    escalaRelatarNaoCasaram(r.naoCasaram);
    if (r.trocasDeFuncao.length) {
      console.log([`[escala/${grupo}] posição coberta por função diferente:`,
        ...r.trocasDeFuncao.map((t) =>
          `   ${t.matricula} ${t.nome} (${t.funcaoPessoa}) → posição de ${t.funcaoVaga} às ${t.entrada}`),
      ].join('\n'));
    }
    if (r.enxertos.length) {
      console.log([`[escala/${grupo}] jornada diferente da posição (carga mensal a conferir):`,
        ...r.enxertos.map((e) =>
          `   ${e.matricula} ${e.nome}: ${e.entrada}–${e.saida} = ${e.jornadaVaga}h na posição, CH de ${e.jornadaPessoa}h/dia`),
      ].join('\n'));
    }
    if (semGente.length) {
      console.log([`[escala/${grupo}] horários que não fecham:`,
        ...semGente.map((h) => `   ${h.horario}: pedido ${h.pedido}, atendido ${h.atendido}, faltam ${h.falta}`),
      ].join('\n'));
    }
  } catch (e) {
    /* Redesenhar é o que tira a barra de progresso daqui — não existe um
       "esconder loading" separado, e deixar a barra na tela depois de um
       erro é pior que o erro. */
    escalaGradeAtualiza();
    escalaMsg('Erro ao alocar: ' + e.message, true);
  }
}

/* Posições além do que o arquivo pede. Existem para quando sobra gente:
   sem elas, o excedente fica sem horário e sem como receber um. */
function escalaAbrirPosicaoExtra(grupo) {
  if (escalaVerificarTravada()) return;
  const malha = escalaMalhaDoDimensionamento().get(grupo) || new Map();
  const horarios = [...malha.values()].sort((a, b) =>
    (escalaMinutosDeHora(a.entrada) ?? 0) - (escalaMinutosDeHora(b.entrada) ?? 0));
  const sobrando = escalaDisponiveisDoGrupo(grupo).length;

  const opcoes = horarios.map((h) =>
    `<option value="${escalaEscapeAttr(h.entrada)}|${escalaEscapeAttr(h.saida)}|${h.jornada || ''}">
       ${escalaEscapeAttr(h.entrada)} – ${escalaEscapeAttr(h.saida)} (${h.jornada || '?'}h · ${h.pedido} hoje)
     </option>`).join('');

  const html = `
    <div id="escala-modal-extra" class="escala-modal-fundo">
      <div class="escala-modal-caixa">
        <h3>Posição extra — ${escalaEscapeAttr(grupo)}</h3>
        <p class="sub">Abre posições além do que o dimensionamento pede. Elas aparecem na
          faixa do grupo contadas à parte, para não se confundirem com a malha do arquivo.
          ${sobrando ? `Há <b>${sobrando}</b> pessoa(s) deste grupo no cadastro sem posição.` : ''}</p>
        <label>Horário
          <select id="extra-horario" class="adh-month-select">
            ${opcoes || '<option value="">— o grupo não tem horários —</option>'}
            <option value="__novo__">— outro horário —</option>
          </select>
        </label>
        <div id="extra-novo" style="display:none">
          <label>Entrada <input type="time" id="extra-entrada" class="adh-month-select"></label>
          <label>Saída <input type="time" id="extra-saida" class="adh-month-select"></label>
        </div>
        <label>Quantas posições
          <input type="number" id="extra-qtd" class="adh-month-select" min="1" max="200" value="1">
        </label>
        <div class="escala-modal-acoes">
          <button type="button" class="adh-refresh-btn" onclick="document.getElementById('escala-modal-extra').remove()">Cancelar</button>
          <button type="button" class="adh-refresh-btn" style="background:var(--blue);color:#0b0f1a;border:none;font-weight:600"
            onclick="escalaCriarPosicaoExtra('${escalaEscapeAttr(grupo).replace(/'/g, "\\'")}')">Criar</button>
        </div>
      </div>
    </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
  const sel = document.getElementById('extra-horario');
  sel.onchange = () => {
    document.getElementById('extra-novo').style.display = sel.value === '__novo__' ? 'block' : 'none';
  };
}

async function escalaCriarPosicaoExtra(grupo) {
  const sel = document.getElementById('extra-horario');
  const qtd = Math.max(1, Math.min(200, parseInt(document.getElementById('extra-qtd').value, 10) || 1));
  let entrada, saida, jornada;
  if (sel.value === '__novo__' || !sel.value) {
    entrada = document.getElementById('extra-entrada').value;
    saida = document.getElementById('extra-saida').value;
    if (!entrada || !saida) { escalaMsg('Informe entrada e saída da posição extra.', true); return; }
    const ini = escalaMinutosDeHora(entrada), fim = escalaMinutosDeHora(saida);
    jornada = Math.round((((fim - ini) + 1440) % 1440) / 60) || 6;
  } else {
    const [e, s, j] = sel.value.split('|');
    entrada = e; saida = s; jornada = parseInt(j, 10) || 6;
  }

  /* A função guardada é a primeira do grupo, só para o extra ter nome
     no relatório. O que importa é o grupo, a entrada e a saída. */
  const funcoes = [...(escalaMalhaDoDimensionamento().get(grupo) || new Map()).values()]
    .map((h) => h.funcao).filter(Boolean);
  const { error } = await db.from('escala_dimensionamento').insert([{
    base: window._escalaBase, mes: window._escalaMes, setor: ESCALA_SETOR_EXTRA,
    funcao: funcoes[0] || grupo, entrada, saida, carga: jornada, qtd,
    gerado_por: currentUserProfile?.id || currentUser?.id || null,
  }]);
  if (error) { escalaMsg('Erro ao criar a posição extra: ' + error.message, true); return; }

  window._escalaPosicoesDim = await escalaPaginar(
    (de, ate) => db.from('escala_dimensionamento').select('*')
      .eq('base', window._escalaBase).eq('mes', window._escalaMes)
      .order('entrada').order('funcao').range(de, ate),
    'escala_dimensionamento');

  document.getElementById('escala-modal-extra')?.remove();
  escalaGradeAtualiza();
  escalaMsg(`${qtd} posição(ões) extra criada(s) em ${grupo}, das ${entrada} às ${saida}.`);
}

async function escalaAlocarStaffNosHorarios() {
  if (!escalaEhCapacity()) {
    escalaMsg('Esta alocação é da Escala Capacity — os horários vêm do dimensionamento.', true);
    return;
  }
  if (escalaVerificarTravada()) return;

  const malha = escalaMalhaDoDimensionamento();
  if (!malha.size) {
    escalaMsg('Não há dimensionamento carregado para este mês. Suba o arquivo no Gerador primeiro.', true);
    return;
  }
  let posicoes = 0;
  for (const [, g] of malha) for (const [, h] of g) posicoes += h.pedido;

  const base = window._escalaBase;
  const naEscala = new Set((window._escalaColabs || []).map((c) => c.matricula));
  let aTrazer = 0;
  for (const [mat, r] of (window.eoColabs || new Map())) {
    if (String(r.station || '').toUpperCase() !== String(base || '').toUpperCase()) continue;
    if (typeof hcIsDesligado === 'function' && hcIsDesligado(mat)) continue;
    if (!naEscala.has(mat)) aTrazer++;
  }

  const ok = confirm(
    `ALOCAR STAFF NOS HORÁRIOS — ${base} · ${window._escalaMes}\n\n`
    + `${posicoes} posição(ões) no dimensionamento\n`
    + `${naEscala.size} pessoa(s) já na escala`
    + (aTrazer ? `\n${aTrazer} pessoa(s) do efetivo ainda fora, que serão trazidas` : '')
    + `\n\nCada pessoa vai para o horário mais próximo do que ela já faz.\n`
    + `Posição sem gente fica em branco; gente sem posição fica sem horário.\n\n`
    + `Continuar?`);
  if (!ok) { escalaMsg('Alocação cancelada — nada foi alterado.'); return; }

  if (aTrazer) await escalaPreencherTodoStaff(true);
  escalaMarcarEsvaziada(base, window._escalaMes, false);
  // O casamento e o relatório horário a horário já vivem aqui.
  await escalaAplicarDimensionamento(true);
}

/* A decisão de repovoar, isolada para poder ser conferida sozinha. */
function escalaDeveAutoPopular(base, mes, quantosJaTem) {
  if (quantosJaTem) return false;                 // já tem gente: nada a fazer
  if (escalaEhCapacity()) return false;           // ali o horário vem da malha, não do ponto
  if (escalaFoiEsvaziada(base, mes)) return false; // alguém esvaziou de propósito
  return true;
}

/* A marca de "esvaziada de propósito", por base+mês+cenário. */
function escalaChaveEsvaziada(base, mes) {
  return `gde_escala_esvaziada_${base}_${mes}_${escalaCenario()}`;
}
function escalaFoiEsvaziada(base, mes) {
  try { return localStorage.getItem(escalaChaveEsvaziada(base, mes)) === '1'; } catch (_) { return false; }
}
function escalaMarcarEsvaziada(base, mes, valor) {
  try {
    if (valor) localStorage.setItem(escalaChaveEsvaziada(base, mes), '1');
    else localStorage.removeItem(escalaChaveEsvaziada(base, mes));
  } catch (_) {}
}

/* ══════════════════════════════════════════════════════
   Limpar o dimensionamento do mês

   As outras duas limpezas mexem em quem está na escala. Esta mexe na
   MALHA: apaga as posições que o Gerador gravou para esta base e este
   mês, extras inclusive, e com elas os horários que delas vieram.

   Serve para recomeçar quando o arquivo subiu errado — mês trocado, base
   trocada, versão antiga. Enquanto a malha velha estiver no banco, a
   Capacity continua desenhando as posições dela, e subir um arquivo novo
   por cima nem sempre deixa claro o que ficou de qual.

   Depois disto a Capacity fica em branco de verdade, e só volta a
   desenhar quando um dimensionamento for lido de novo no Gerador.
   ══════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════
   Conferir a escala

   As regras sempre foram verificadas por PESSOA: cada linha tem o seu
   "6 dias", o seu "domingo", a sua contagem de folgas. O que nunca
   existiu foi a pergunta do mês inteiro — "esta escala está pronta?" —
   e, sem ela, responder exigia percorrer 1.200 linhas procurando cruz
   vermelha.

   A conferência devolve uma LISTA de pendências, não um veredito
   solitário. Veredito sozinho ("faltam 8 coisas") não ajuda ninguém a
   agir; a lista nomeia quem e permite ir até a linha.
   ══════════════════════════════════════════════════════ */
function escalaConferir() {
  const base = window._escalaBase, mes = window._escalaMes;
  const [ano, mesNum] = String(mes || '').split('-').map(Number);
  if (!ano || !mesNum) return { pendencias: [], pronta: false, motivo: 'Mês não definido.' };
  const D = new Date(ano, mesNum, 0).getDate();
  const colabs = window._escalaColabs || [];

  const pend = [];
  const add = (tipo, rotulo, pessoas) => {
    if (pessoas.length) pend.push({ tipo, rotulo, pessoas });
  };

  const semHorario = [], folgaFaltando = [], coladas = [], domingo = [], semSeis = [], faRuim = [];
  for (const c of colabs) {
    const entrada = escalaEntradaEfetivaDoColab(c, ano, mesNum, D);
    const nome = c.nome || c.matricula;
    if (!entrada) { semHorario.push({ matricula: c.matricula, nome, detalhe: 'sem horário' }); }

    const diasFolga = escalaFolgasDoColab(c, ano, mesNum, D, window._escalaDias);
    const agrupadas = new Set();
    for (let d = 1; d <= D; d++) {
      if (window._escalaDias.get(`${c.matricula}|${d}`)?.status === 'FA') agrupadas.add(d);
    }
    const r = escalaValidarRegrasFolga(diasFolga, ano, mesNum, D, agrupadas);
    const ch = window.eoColabs?.get(c.matricula)?.ch || c.ch_manual || '';
    const meta = escalaMetaFolgasDoColab(ch, D, ano, mesNum);
    const feitas = diasFolga.size;

    /* Os nomes e as direções saem de escalaValidarRegrasFolga, que é o
       validador único das regras duras. Escrevi esta parte de memória na
       primeira versão e inverti uma: pus "nenhum domingo de folga" como
       problema, quando a regra é NO MÁXIMO um — dois domingos é que
       quebram. Também inventei um campo `tresSeguidas` que não existe; o
       que existe é `coladas`, que conta folgas emendadas fora do par
       válido com domingo. */
    if (feitas < meta) {
      folgaFaltando.push({ matricula: c.matricula, nome, detalhe: `${feitas} de ${meta} folgas` });
    }
    if (r.maxSequencia > 6) {
      semSeis.push({ matricula: c.matricula, nome, detalhe: `${r.maxSequencia} dias seguidos` });
    }
    if (r.domingos > 1) {
      domingo.push({ matricula: c.matricula, nome, detalhe: `${r.domingos} domingos de folga` });
    }
    if (r.coladas > 0) {
      coladas.push({ matricula: c.matricula, nome, detalhe: `${r.coladas} folga(s) emendada(s)` });
    }
    if (r.faInvalidas.length) {
      faRuim.push({ matricula: c.matricula, nome, detalhe: r.faInvalidas[0].motivo });
    }
  }

  add('semHorario', 'Sem horário', semHorario);
  add('folgas', 'Folgas abaixo da meta', folgaFaltando);
  add('seisDias', 'Mais de 6 dias seguidos trabalhados', semSeis);
  add('domingo', 'Mais de um domingo de folga', domingo);
  add('coladas', 'Folgas emendadas fora do par com domingo', coladas);
  add('faAgrupada', 'Folga agrupada marcada em dia inválido', faRuim);

  /* Na Capacity, posição sem gente também é pendência — e é a que custa
     dinheiro. Não entra na conta de "pronta" porque pode ser gap real de
     efetivo, que a escala não resolve sozinha; entra na lista para ser
     vista. */
  let posicoesVazias = 0;
  if (escalaEhCapacity()) {
    const porGrupo = new Map();
    for (const c of colabs) {
      const g = escalaFuncaoGrupoDoColab(c).label || 'Sem função';
      if (!porGrupo.has(g)) porGrupo.set(g, []);
      porGrupo.get(g).push(c);
    }
    for (const [grupo] of escalaMalhaDoDimensionamento()) {
      posicoesVazias += escalaVagasVaziasDoGrupo(grupo, porGrupo.get(grupo) || [], ano, mesNum, D).length;
    }
  }

  /* "Pronta" é: ninguém sem horário e todas as folgas fechadas. Os
     outros apontamentos aparecem na lista, mas não trancam — uma escala
     pode legitimamente ter alguém com 7 dias seguidos por acordo. */
  const pronta = colabs.length > 0 && !semHorario.length && !folgaFaltando.length;
  return { pendencias: pend, pronta, posicoesVazias, total: colabs.length, base, mes };
}

/* O painel da conferência. Cada pendência leva à linha: uma lista que
   só informa obriga a procurar a pessoa de novo, e procurar entre 1.200
   linhas é o trabalho que a lista existia para poupar. */
function escalaAbrirConferencia() {
  document.getElementById('escala-conf-card')?.remove();
  const r = escalaConferir();

  const bloco = (p) => `
    <div class="secao">${escalaEscapeAttr(p.rotulo)} <span class="n">${p.pessoas.length}</span></div>
    <ul>${p.pessoas.slice(0, 50).map((x) => `<li>
      <button type="button" onclick="escalaIrParaLinha('${escalaEscapeAttr(x.matricula)}')">
        <span class="mat">${escalaEscapeAttr(x.matricula)}</span>
        <span class="nome">${escalaEscapeAttr(x.nome)}</span>
        <span class="det">${escalaEscapeAttr(x.detalhe)}</span>
      </button></li>`).join('')}</ul>
    ${p.pessoas.length > 50 ? `<div class="mais">...e mais ${p.pessoas.length - 50}</div>` : ''}`;

  const total = r.pendencias.reduce((n, p) => n + p.pessoas.length, 0);
  const card = document.createElement('div');
  card.id = 'escala-conf-card';
  card.className = 'escala-fora-card escala-conf-card';
  card.innerHTML = `
    <div class="topo">
      <strong>${r.pronta ? 'Escala pronta' : `${total} pendência${total === 1 ? '' : 's'}`}</strong>
      <button type="button" class="fechar" onclick="this.closest('.escala-conf-card').remove()"
        aria-label="Fechar">×</button>
    </div>
    <div class="veredito ${r.pronta ? 'ok' : 'pendente'}">
      ${r.pronta
        ? `${r.total} pessoa(s), todas com horário e com as folgas fechadas.`
        : `De ${r.total} pessoa(s) na escala. Travam a escala: quem está sem horário e quem está com folgas abaixo da meta.`}
      ${r.posicoesVazias
        ? `<br>${r.posicoesVazias} posição(ões) do dimensionamento sem ninguém — isso é efetivo, não marcação.`
        : ''}
    </div>
    ${r.pendencias.length ? r.pendencias.map(bloco).join('') : ''}`;
  document.body.appendChild(card);
}

/* Fecha o painel, rola até a linha e a acende por um instante. */
function escalaIrParaLinha(matricula) {
  document.getElementById('escala-conf-card')?.remove();
  escalaToggleMenuFerramentas(false);
  const linha = document.querySelector(`tr[data-escala-linha="${CSS.escape(matricula)}"]`);
  if (!linha) { escalaMsg(`${matricula} não está visível com os filtros atuais.`, true); return; }
  linha.scrollIntoView({ block: 'center', behavior: 'smooth' });
  linha.classList.add('escala-linha-achada');
  setTimeout(() => linha.classList.remove('escala-linha-achada'), 2400);
}

async function escalaLimparDimensionamento() {
  if (!escalaEhCapacity()) {
    escalaMsg('O dimensionamento pertence à Escala Capacity.', true);
    return;
  }
  if (escalaVerificarTravada()) return;

  const base = window._escalaBase, mes = window._escalaMes;
  const posicoes = (window._escalaPosicoesDim || []).reduce((n, p) => n + (p.qtd || 1), 0);
  const extras = (window._escalaPosicoesDim || [])
    .filter((p) => p.setor === ESCALA_SETOR_EXTRA).reduce((n, p) => n + (p.qtd || 1), 0);
  const comHorario = (window._escalaColabs || []).filter((c) => c.entrada_manual).length;

  if (!posicoes && !comHorario) { escalaMsg('Não há dimensionamento carregado neste mês.'); return; }

  if (!confirm(
    `LIMPAR O DIMENSIONAMENTO — ${base} · ${mes}\n\n`
    + `${posicoes} posição(ões) serão apagadas do banco`
    + (extras ? `, ${extras} delas abertas à mão` : '')
    + `\n${comHorario} colaborador(es) ficarão sem horário\n\n`
    + `Os colaboradores PERMANECEM na escala — só perdem o horário.\n`
    + `As folgas marcadas não são tocadas.\n\n`
    + `A Capacity fica em branco até você subir um dimensionamento no Gerador.\n\n`
    + `Não dá para desfazer. Continuar?`)) return;

  escalaMostrarLoading('Limpando o dimensionamento...');
  try {
    /* A malha sai primeiro. Na ordem inversa, uma falha aqui deixaria os
       horários zerados com as posições de pé — a escala pediria gente
       para posições que acabaram de perder quem as ocupava. */
    const { error } = await db.from('escala_dimensionamento').delete()
      .eq('base', base).eq('mes', mes);
    if (error) throw new Error(error.message);

    const linhas = (window._escalaColabs || [])
      .filter((c) => c.entrada_manual || c.saida_manual)
      .map((c) => ({ base, mes, cenario: escalaCenario(), matricula: c.matricula, nome: c.nome,
                     entrada_manual: null, saida_manual: null }));
    for (let i = 0; i < linhas.length; i += 200) {
      const r = await db.from('escala_colaborador')
        .upsert(linhas.slice(i, i + 200), { onConflict: 'base,mes,cenario,matricula' });
      if (r.error) throw new Error(r.error.message);
      escalaLoadingAtualiza(Math.min(i + 200, linhas.length), linhas.length);
    }

    window._escalaPosicoesDim = [];
    window._escalaLinhasEstaticas = [];
    (window._escalaColabs || []).forEach((c) => { c.entrada_manual = null; c.saida_manual = null; });

    escalaGradeAtualiza();
    escalaMsg(`Dimensionamento apagado: ${posicoes} posição(ões) e ${linhas.length} horário(s). `
      + `Suba um arquivo no Gerador para montar a malha de novo.`);
  } catch (e) {
    escalaGradeAtualiza();
    escalaMsg('Erro ao limpar o dimensionamento: ' + e.message, true);
  }
}

async function escalaLimparColaboradores() {
  if (escalaVerificarTravada()) return;
  if (!confirm('Remover TODOS os colaboradores dessa escala (base+mês)? Isso também apaga todas as marcações de F/K/CH/J deles. Não dá pra desfazer.')) return;
  const base = window._escalaBase, mes = window._escalaMes, cen = escalaCenario();
  const quantos = (window._escalaColabs || []).length;

  await db.from('escala_dia').delete().eq('base', base).eq('mes', mes).eq('cenario', cen);
  /* O .select() devolve as linhas apagadas. Sem ele, uma política de
     acesso que proíba o DELETE devolve sucesso com zero linhas afetadas,
     e o painel anunciava "removidos" sem ter removido nada — a pessoa só
     descobria ao recarregar. */
  const { data: apagados, error } = await db.from('escala_colaborador').delete()
    .eq('base', base).eq('mes', mes).eq('cenario', cen).select('matricula');
  if (error) { escalaMsg('Erro ao limpar: ' + error.message, true); return; }
  if (quantos && (!apagados || !apagados.length)) {
    escalaMsg(`Nada foi removido: o banco recusou a exclusão de ${quantos} colaborador(es), `
      + `sem dar erro. Verifique as permissões de exclusão desta escala.`, true);
    return;
  }

  escalaMarcarEsvaziada(base, mes, true);
  window._escalaColabs = [];
  window._escalaDias = new Map();
  escalaGradeAtualiza();
  escalaMsg(`${apagados ? apagados.length : quantos} colaborador(es) removidos. `
    + `A escala fica vazia até você adicionar alguém — não volta sozinha ao recarregar.`);
}

async function escalaLimparStatus() {
  if (escalaVerificarTravada()) return;
  if (!confirm('Limpar todas as marcações de Folga/FA/Cursos/Afastado/Compensa dessa escala (base+mês)? Os colaboradores continuam na escala, só o preenchimento some. Não dá pra desfazer.')) return;
  const base = window._escalaBase, mes = window._escalaMes;
  const { error } = await db.from('escala_dia').delete().eq('base', base).eq('mes', mes).eq('cenario', escalaCenario());
  if (error) { escalaMsg('Erro ao limpar: ' + error.message, true); return; }
  window._escalaDias = new Map();
  escalaGradeAtualiza();
  escalaMsg('Marcações de F/FA/K/CH/J limpas (férias automáticas continuam vindo do cadastro).');
}

/* ══════════════════════════════════════════════════════
   Trocar quem ocupa um horário, pela própria matrícula

   O horário pertence à LINHA, não à pessoa: na Capacity a linha é uma
   posição do dimensionamento. Trocar a matrícula é dizer "quem cobre
   este horário agora é outro". A pessoa que sai leva as folgas dela
   junto, porque folga é da pessoa, não do posto — quem entra começa sem
   folga marcada e precisa de nova distribuição.
   ══════════════════════════════════════════════════════ */

function escalaMatFoco(el) {
  el.dataset.orig = el.textContent.trim();
  // Selecionar tudo: quem clica aqui quer trocar a matrícula inteira,
  // não emendar um dígito no meio da que já está lá.
  const r = document.createRange();
  r.selectNodeContents(el);
  const sel = window.getSelection();
  sel.removeAllRanges(); sel.addRange(r);
}

function escalaMatTecla(ev, el) {
  if (ev.key === 'Enter') { ev.preventDefault(); el.blur(); return; }
  if (ev.key === 'Escape') {
    ev.preventDefault();
    el.textContent = el.dataset.orig || '';
    el.classList.remove('duplicada');
    el.blur();
    return;
  }
  // Matrícula é só dígito. Barrar aqui evita a viagem até o cadastro
  // para descobrir que "joão" não é matrícula.
  if (ev.key.length === 1 && !/[0-9]/.test(ev.key) && !ev.ctrlKey && !ev.metaKey) ev.preventDefault();
}

async function escalaMatCommit(el) {
  const antiga = el.dataset.orig || '';
  const nova = el.textContent.replace(/\D/g, '').trim();
  const voltar = (msg) => {
    if (msg) escalaMsg(msg, true);
    el.textContent = antiga;
    el.classList.remove('duplicada');
  };
  if (nova === antiga) { el.classList.remove('duplicada'); el.textContent = antiga; return; }
  if (!nova) { voltar('Matrícula vazia. Para tirar alguém da escala, use o X da linha.'); return; }

  const reg = window.eoColabs?.get(nova);
  if (!reg) { voltar(`Matrícula ${nova} não existe no cadastro.`); return; }

  const base = String(window._escalaBase || '').toUpperCase();
  if (base && String(reg.station || '').toUpperCase() !== base) {
    voltar(`${reg.nome || nova} é da base ${reg.station || '?'}, não de ${base}.`);
    return;
  }

  /* Já está na escala: o banco tem chave única por base+mês+cenário+
     matrícula, então duas linhas com a mesma pessoa não existem nem por
     um instante. Em vez de fingir que existem, a tela marca as duas de
     vermelho e oferece a troca de lugar, que é o que se quer quando se
     digita alguém que já está em outro horário. */
  const jaTem = (window._escalaColabs || []).find((c) => c.matricula === nova);
  if (jaTem) {
    el.classList.add('duplicada');
    escalaPiscarLinhaDe(nova);
    const [ano, mesNum] = window._escalaMes.split('-').map(Number);
    const D = new Date(ano, mesNum, 0).getDate();
    const onde = escalaEntradaEfetivaDoColab(jaTem, ano, mesNum, D) || 'sem horário';
    const trocar = confirm(
      `${reg.nome || nova} já está nesta escala, entrando ${onde}.\n\n`
      + `OK troca os dois de lugar (cada um fica com o horário do outro).\n`
      + `Cancelar desfaz a digitação.`);
    el.classList.remove('duplicada');
    if (!trocar) { voltar(); return; }
    await escalaTrocarDeLugar(antiga, nova);
    return;
  }

  await escalaSubstituirNoHorario(antiga, nova);
}

/* Pisca a linha de quem já está na escala, para a pessoa ver ONDE está o
   duplicado em vez de só ler que existe. */
function escalaPiscarLinhaDe(matricula) {
  const alvo = document.querySelector(`.escala-mat-edit[data-mat="${CSS.escape(matricula)}"]`);
  if (!alvo) return;
  alvo.classList.add('duplicada');
  alvo.scrollIntoView({ block: 'center', behavior: 'smooth' });
  setTimeout(() => alvo.classList.remove('duplicada'), 2600);
}

// Os dois estão na escala: cada um fica com o horário do outro.
async function escalaTrocarDeLugar(a, b) {
  if (escalaVerificarTravada()) return;
  const colabs = window._escalaColabs || [];
  const ca = colabs.find((c) => c.matricula === a);
  const cb = colabs.find((c) => c.matricula === b);
  if (!ca || !cb) { escalaGradeAtualiza(); return; }

  const campos = ['entrada_manual', 'saida_manual', 'turno', 'bloco_horario', 'ordem_manual'];
  const antes = {};
  campos.forEach((f) => { antes[f] = ca[f] ?? null; });

  const base = window._escalaBase, mes = window._escalaMes, cen = escalaCenario();
  const upd = async (m, valores) => db.from('escala_colaborador').update(valores)
    .eq('base', base).eq('mes', mes).eq('cenario', cen).eq('matricula', m);

  const paraA = {}; const paraB = {};
  campos.forEach((f) => { paraA[f] = cb[f] ?? null; paraB[f] = antes[f]; });

  const r1 = await upd(a, paraA);
  if (r1.error) { escalaMsg('Erro ao trocar: ' + r1.error.message, true); return; }
  const r2 = await upd(b, paraB);
  if (r2.error) {
    // Desfaz o primeiro, para não deixar os dois no mesmo horário.
    await upd(a, paraB);
    escalaMsg('Erro ao trocar: ' + r2.error.message, true);
    return;
  }
  campos.forEach((f) => { ca[f] = paraA[f]; cb[f] = paraB[f]; });
  escalaGradeAtualiza();
  escalaMsg(`${ca.nome || a} e ${cb.nome || b} trocaram de horário.`);
}

/* A pessoa nova assume o horário da linha; a antiga sai da escala e
   entra na conta de "sem horário". */
async function escalaSubstituirNoHorario(antiga, nova) {
  if (escalaVerificarTravada()) return;
  const base = window._escalaBase, mes = window._escalaMes, cen = escalaCenario();
  const linha = (window._escalaColabs || []).find((c) => c.matricula === antiga);
  if (!linha) { escalaGradeAtualiza(); return; }
  const reg = window.eoColabs.get(nova);

  const payload = {
    base, mes, cenario: cen, matricula: nova, nome: reg.nome || '',
    entrada_manual: linha.entrada_manual ?? null,
    saida_manual: linha.saida_manual ?? null,
    turno: linha.turno ?? null,
    bloco_horario: linha.bloco_horario ?? null,
    ordem_manual: linha.ordem_manual ?? null,
    created_by: currentUserProfile?.id || currentUser?.id || null,
  };
  const { data, error } = await db.from('escala_colaborador')
    .upsert(payload, { onConflict: 'base,mes,cenario,matricula' }).select().single();
  if (error) { escalaMsg('Erro ao trocar: ' + error.message, true); escalaGradeAtualiza(); return; }

  /* Só agora o antigo sai. Na ordem inversa, uma falha no insert deixaria
     o horário vazio e a pessoa fora da escala — perda dos dois lados. */
  const [ano, mesNum] = mes.split('-').map(Number);
  const D = new Date(ano, mesNum, 0).getDate();
  const horario = escalaEntradaEfetivaDoColab(linha, ano, mesNum, D) || null;

  await db.from('escala_dia').delete().match({ base, mes, cenario: cen, matricula: antiga });
  const del = await db.from('escala_colaborador').delete().match({ base, mes, cenario: cen, matricula: antiga });
  if (del.error) { escalaMsg('Entrou o novo, mas não consegui tirar o antigo: ' + del.error.message, true); }

  window._escalaColabs = (window._escalaColabs || []).filter((c) => c.matricula !== antiga).concat([data]);
  for (const k of [...window._escalaDias.keys()]) if (k.startsWith(antiga + '|')) window._escalaDias.delete(k);
  escalaMarcarRetirado(antiga, horario);
  escalaDesmarcarRetirado(nova);

  escalaGradeAtualiza();
  escalaMsg(`${reg.nome || nova} assumiu o horário de ${linha.nome || antiga}. `
    + `${linha.nome || antiga} saiu da escala e está em "sem horário".`);
}

/* O card da lista de quem está fora. */
function escalaAbrirSemHorario() {
  const fora = escalaSemHorario();
  const antigo = document.getElementById('escala-fora-card');
  if (antigo) { antigo.remove(); return; }

  const linha = (p) => `<li>
    <span class="mat">${escalaEscapeAttr(p.matricula)}</span>
    <span class="nome">${escalaEscapeAttr(p.nome)}</span>
    <span class="fn">${escalaEscapeAttr(p.funcao || '')}</span>
    ${p.retirado ? `<span class="tag">saiu de ${escalaEscapeAttr(p.horario || 'sem horário')}</span>` : ''}
    ${p.naEscala
      ? '<span class="tag">sem horário</span>'
      : `<button type="button" onclick="escalaDevolverAEscala('${escalaEscapeAttr(p.matricula)}')"
           title="Colocar de volta na escala">Devolver</button>`}
  </li>`;

  const retirados = fora.filter((p) => p.retirado);
  const semPosicao = fora.filter((p) => !p.retirado && p.naEscala);
  const nunca = fora.filter((p) => !p.retirado && !p.naEscala);
  const card = document.createElement('div');
  card.id = 'escala-fora-card';
  card.className = 'escala-fora-card';
  card.innerHTML = `
    <div class="topo">
      <strong>${fora.length} sem horário</strong>
      <button type="button" class="fechar" onclick="this.closest('.escala-fora-card').remove()"
        aria-label="Fechar">×</button>
    </div>
    ${retirados.length ? `<div class="secao">Retirados da escala (${retirados.length})</div>
      <ul>${retirados.map(linha).join('')}</ul>` : ''}
    ${semPosicao.length ? `<div class="secao">Na escala, sem posição no dimensionamento (${semPosicao.length})</div>
      <ul>${semPosicao.slice(0, 60).map(linha).join('')}</ul>
      ${semPosicao.length > 60 ? `<div class="mais">...e mais ${semPosicao.length - 60}</div>` : ''}` : ''}
    ${nunca.length ? `<div class="secao">No cadastro de ${escalaEscapeAttr(window._escalaBase)}, fora da escala (${nunca.length})</div>
      <ul>${nunca.slice(0, 60).map(linha).join('')}</ul>
      ${nunca.length > 60 ? `<div class="mais">...e mais ${nunca.length - 60}</div>` : ''}` : ''}`;
  document.body.appendChild(card);
  const chip = document.querySelector('.escala-chip-fora');
  if (chip) {
    const r = chip.getBoundingClientRect();
    card.style.top = `${r.bottom + 6}px`;
    card.style.left = `${Math.max(12, Math.min(r.left, window.innerWidth - 480))}px`;
  }
}

async function escalaDevolverAEscala(matricula) {
  const ok = await escalaAdicionarColab(matricula);
  if (!ok) return;
  escalaDesmarcarRetirado(matricula);
  const card = document.getElementById('escala-fora-card');
  if (card) { card.remove(); escalaAbrirSemHorario(); }
  escalaMsg(`${window.eoColabs?.get(matricula)?.nome || matricula} voltou para a escala, sem horário definido.`);
}

async function escalaRemoverColab(matricula) {
  if (escalaVerificarTravada()) return;
  if (!confirm('Remover esse colaborador dessa escala? Os F/K marcados pra ele nesse mês também somem.')) return;
  const base = window._escalaBase, mes = window._escalaMes;
  await db.from('escala_dia').delete().eq('base', base).eq('mes', mes).eq('cenario', escalaCenario()).eq('matricula', matricula);
  const { error } = await db.from('escala_colaborador').delete().eq('base', base).eq('mes', mes).eq('cenario', escalaCenario()).eq('matricula', matricula);
  if (error) { alert('Erro ao remover: ' + error.message); return; }
  // Sair pelo X também conta como "sem horário": a conta do rodapé não
  // pode depender de por qual caminho a pessoa saiu.
  const [ano0, mes0] = String(mes).split('-').map(Number);
  const D0 = new Date(ano0, mes0, 0).getDate();
  const linha0 = (window._escalaColabs || []).find(c => c.matricula === matricula);
  escalaMarcarRetirado(matricula, linha0 ? (escalaEntradaEfetivaDoColab(linha0, ano0, mes0, D0) || null) : null);
  window._escalaColabs = (window._escalaColabs||[]).filter(c => c.matricula !== matricula);
  for (const k of [...window._escalaDias.keys()]) if (k.startsWith(matricula+'|')) window._escalaDias.delete(k);
  escalaGradeAtualiza();
}

// ── Seleção múltipla (checkbox) e remoção em lote ──────
function escalaToggleSelecao(matricula, checked) {
  if (!window._escalaSelecionados) window._escalaSelecionados = new Set();
  if (checked) window._escalaSelecionados.add(matricula);
  else window._escalaSelecionados.delete(matricula);
  escalaAtualizarBotaoRemoverSelecionados();
}

function escalaSelecionarTodos(checked) {
  window._escalaSelecionados = new Set();
  if (checked) {
    document.querySelectorAll('[data-escala-check]').forEach(el => {
      window._escalaSelecionados.add(el.getAttribute('data-escala-check'));
      el.checked = true;
    });
  } else {
    document.querySelectorAll('[data-escala-check]').forEach(el => { el.checked = false; });
  }
  escalaAtualizarBotaoRemoverSelecionados();
}

function escalaAtualizarBotaoRemoverSelecionados() {
  const n = window._escalaSelecionados?.size || 0;
  const btn = document.getElementById('escala-btn-remover-sel');
  if (!btn) return;
  btn.style.display = n > 0 ? 'inline-flex' : 'none';
  btn.innerHTML = `${escalaIcone('trash')}Remover selecionados (${n})`;
}

async function escalaRemoverSelecionados() {
  if (escalaVerificarTravada()) return;
  const selecionados = [...(window._escalaSelecionados || [])];
  if (!selecionados.length) return;
  if (!confirm(`Remover ${selecionados.length} colaborador${selecionados.length===1?'':'es'} dessa escala? As marcações de F/K/CH/J deles nesse mês também somem. Não dá pra desfazer.`)) return;

  const base = window._escalaBase, mes = window._escalaMes;
  await db.from('escala_dia').delete().eq('base', base).eq('mes', mes).eq('cenario', escalaCenario()).in('matricula', selecionados);
  const { error } = await db.from('escala_colaborador').delete().eq('base', base).eq('mes', mes).eq('cenario', escalaCenario()).in('matricula', selecionados);
  if (error) { escalaMsg('Erro ao remover: ' + error.message, true); return; }

  const removidos = new Set(selecionados);
  window._escalaColabs = (window._escalaColabs||[]).filter(c => !removidos.has(c.matricula));
  for (const k of [...window._escalaDias.keys()]) {
    const mat = k.split('|')[0];
    if (removidos.has(mat)) window._escalaDias.delete(k);
  }
  window._escalaSelecionados = new Set();
  escalaGradeAtualiza();
  escalaAtualizarBotaoRemoverSelecionados();
  escalaMsg(`${selecionados.length} colaborador${selecionados.length===1?'':'es'} removido${selecionados.length===1?'':'s'}.`);
}

// ── Arrastar pra reordenar manualmente ──────────────────
// Enquanto ninguém arrasta nada, a lista continua ordenando sozinha por
// função + horário de entrada. Assim que arrasta uma vez, a ordem vira
// manual (salva em ordem_manual) e passa a valer até clicar em "Ordenar
// automático" de novo.
//
// Estava sem efeito visível por dois motivos, os dois de ordenação e
// nenhum do arrastar em si: (1) no modo agrupado o desenho ignorava
// ordem_manual de propósito e reordenava por Entrada; (2) com qualquer
// coluna de ordenação ativa, a coluna vencia a ordem manual. O drop
// gravava certo no banco e a tela redesenhava idêntica.
function escalaDragStart(e, matricula) {
  if (window._escalaTravada) { e.preventDefault(); return; }
  window._escalaArrastando = matricula;
  e.dataTransfer.setData('text/plain', matricula);
  e.dataTransfer.effectAllowed = 'move';
  document.querySelector(`tr[data-escala-linha="${matricula}"]`)?.classList.add('escala-arrastando');
}

function escalaDragEnd() {
  window._escalaArrastando = null;
  document.querySelectorAll('.escala-arrastando, .escala-alvo-acima, .escala-alvo-abaixo')
    .forEach(el => el.classList.remove('escala-arrastando', 'escala-alvo-acima', 'escala-alvo-abaixo'));
}

// Só aceita soltar dentro do MESMO sub-bloco. Arrastar um supervisor da
// noite pro meio dos da manhã não reordenaria nada de verdade — o
// agrupamento é por horário, então ele voltaria pro lugar de origem no
// próximo desenho. Melhor recusar na hora, com o cursor mostrando isso.
function escalaMesmoBloco(origem, destino) {
  if (!window._escalaAgruparPorTurno) return true;
  const trO = document.querySelector(`tr[data-escala-linha="${origem}"]`);
  const trD = document.querySelector(`tr[data-escala-linha="${destino}"]`);
  if (!trO || !trD) return true;
  return trO.dataset.grupo === trD.dataset.grupo && trO.dataset.subbloco === trD.dataset.subbloco;
}

function escalaDragOver(e, matriculaAlvo) {
  const arrastada = window._escalaArrastando;
  if (!arrastada || arrastada === matriculaAlvo) return;
  if (!escalaMesmoBloco(arrastada, matriculaAlvo)) { e.dataTransfer.dropEffect = 'none'; return; }
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';

  // Linha-guia em cima ou embaixo, conforme a metade da linha em que o
  // cursor está — sem isso não dá pra saber onde a pessoa vai cair.
  const tr = e.currentTarget;
  const caixa = tr.getBoundingClientRect();
  const acima = (e.clientY - caixa.top) < caixa.height / 2;
  tr.classList.toggle('escala-alvo-acima', acima);
  tr.classList.toggle('escala-alvo-abaixo', !acima);
}

function escalaDragLeave(e) {
  e.currentTarget.classList.remove('escala-alvo-acima', 'escala-alvo-abaixo');
}

async function escalaDrop(e, matriculaAlvo) {
  e.preventDefault();
  const tr = e.currentTarget;
  const soltarAcima = tr.classList.contains('escala-alvo-acima');
  escalaDragEnd();
  if (escalaVerificarTravada()) return;

  const matriculaArrastada = e.dataTransfer.getData('text/plain');
  if (!matriculaArrastada || matriculaArrastada === matriculaAlvo) return;
  if (!escalaMesmoBloco(matriculaArrastada, matriculaAlvo)) {
    escalaMsg('Só dá pra reordenar dentro do mesmo bloco. Pra mudar alguém de turno, ajuste o horário de entrada dessa pessoa.', true);
    return;
  }

  // A ordem de referência é a que está NA TELA, não a do array bruto —
  // senão soltar "antes do Fábio" no visual gravava uma posição diferente.
  const naTela = escalaMatriculasNaTela();
  const lista = window._escalaColabs || [];
  const porMat = new Map(lista.map(c => [c.matricula, c]));
  const ordenada = naTela.map(m => porMat.get(m)).filter(Boolean);
  lista.forEach(c => { if (!naTela.includes(c.matricula)) ordenada.push(c); });

  const idxArrastado = ordenada.findIndex(c => c.matricula === matriculaArrastada);
  if (idxArrastado === -1) return;
  const [item] = ordenada.splice(idxArrastado, 1);
  let idxAlvo = ordenada.findIndex(c => c.matricula === matriculaAlvo);
  if (idxAlvo === -1) return;
  ordenada.splice(soltarAcima ? idxAlvo : idxAlvo + 1, 0, item);

  ordenada.forEach((c, i) => { c.ordem_manual = i; });
  window._escalaColabs = ordenada;

  // Ordenação por coluna venceria a ordem manual no próximo desenho —
  // arrastar desliga ela, senão o arrasto some na frente do usuário.
  if (window._escalaOrdemColuna) {
    window._escalaOrdemColuna = null;
    try { localStorage.removeItem('gde_escala_ordem_coluna'); } catch (_) {}
  }

  const updates = ordenada.map((c, i) => ({
    base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(), matricula: c.matricula, nome: c.nome, ordem_manual: i,
  }));
  const BATCH = 200;
  for (let i = 0; i < updates.length; i += BATCH) {
    const { error } = await db.from('escala_colaborador').upsert(updates.slice(i, i+BATCH), { onConflict: 'base,mes,cenario,matricula' });
    if (error) { escalaMsg('Erro ao salvar a ordem: ' + error.message, true); return; }
  }
  escalaGradeAtualiza();
  escalaMsg(`${item.nome || item.matricula} movido. A lista não reordena mais sozinha até você clicar em "Ordenar automático".`);
}

async function escalaLimparOrdemManual() {
  if (escalaVerificarTravada()) return;
  const lista = window._escalaColabs || [];
  const temOrdemManual = lista.some(c => c.ordem_manual != null);
  const temOrdemColuna = !!window._escalaOrdemColuna;
  if (!temOrdemManual && !temOrdemColuna) { escalaMsg('Essa escala já está na ordenação automática.'); return; }

  window._escalaOrdemColuna = null;
  window._escalaOrdemDirecao = 'asc';
  try { localStorage.removeItem('gde_escala_ordem_coluna'); localStorage.setItem('gde_escala_ordem_direcao', 'asc'); } catch (_) {}

  if (!temOrdemManual) { escalaGradeAtualiza(); escalaMsg('Voltou pra ordenação automática (função → horário de entrada).'); return; }

  lista.forEach(c => { c.ordem_manual = null; });
  const updates = lista.map(c => ({ base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(), matricula: c.matricula, nome: c.nome, ordem_manual: null }));
  const BATCH = 200;
  for (let i = 0; i < updates.length; i += BATCH) {
    const { error } = await db.from('escala_colaborador').upsert(updates.slice(i, i+BATCH), { onConflict: 'base,mes,cenario,matricula' });
    if (error) { escalaMsg('Erro ao voltar a ordem: ' + error.message, true); return; }
  }
  escalaGradeAtualiza();
  escalaMsg('Voltou pra ordenação automática (função → horário de entrada).');
}

// ── Digitação por teclado ──────────────────────────────
// Clica na célula pra selecionar (fica com contorno azul), depois digita
// F, J ou K pra marcar — L é recusado (férias é automático, não digitável),
// e qualquer outra tecla também é recusada. Backspace/Delete limpa.
const ESCALA_TECLAS_VALIDAS = ['F', 'J', 'K', 'CH'];

function escalaSelecionarCelula(matricula, dia, elCel) {
  window._escalaCelulaSelecionada = { matricula, dia };
  window._escalaAncora = null;
  escalaRestaurarSelecaoVisual();
  escalaMsg('Célula selecionada — digite F, J, K, C (compensa) ou A (folga agrupada). Setas andam, Shift+setas pegam um período, Backspace limpa.');
}

// Repinta o destaque da seleção. Usa classe CSS em vez de style.outline
// inline porque agora a seleção pode ser um retângulo (Shift+setas), não
// só uma célula.
function escalaRestaurarSelecaoVisual() {
  document.querySelectorAll('#escala-grade-wrap .escala-cel-sel, #escala-grade-wrap .escala-cel-faixa')
    .forEach(el => el.classList.remove('escala-cel-sel', 'escala-cel-faixa'));
  const sel = window._escalaCelulaSelecionada;
  if (!sel) return;

  escalaCelulasSelecionadas().forEach(({ matricula, dia }) => {
    document.querySelector(`#escala-grade-wrap td[data-mat="${matricula}"][data-dia="${dia}"]`)
      ?.classList.add('escala-cel-faixa');
  });
  const el = document.querySelector(`#escala-grade-wrap td[data-mat="${sel.matricula}"][data-dia="${sel.dia}"]`);
  if (el) {
    el.classList.remove('escala-cel-faixa');
    el.classList.add('escala-cel-sel');
    window._escalaCelSelecionadaEl = el;
  }
}

// Verifica se, com o estado atual da grade (incluindo o que já vinha
// carregado do fim do mês anterior), esse colaborador tem algum trecho de
// mais de 6 dias seguidos trabalhando no mês — sinaliza sem bloquear a
// edição, já que às vezes a gestão precisa mesmo fazer exceção.
// Devolve null quando está tudo certo, ou { dias, inicio, fim } apontando o
// trecho problemático. Antes devolvia só o número, e a mensagem dizia
// "ficou com 7 dias seguidos" sem dizer ONDE — quem monta a escala tinha
// que varrer o mês inteiro no olho pra achar.
async function escalaVerificarSequencia(matricula, ano, mesNum, diasNoMes) {
  const anteriores = await escalaDiasSeguidosNoFimDoMesAnterior(window._escalaBase, matricula, window._escalaMes);
  let seq = anteriores;
  let inicioSeq = anteriores > 0 ? 1 - anteriores : 1;
  let pior = null;

  for (let d = 1; d <= diasNoMes; d++) {
    const manual = window._escalaDias.get(`${matricula}|${d}`);
    const folga = (manual && ['F','FA','J','CH'].includes(manual.status)) || escalaEstaDeFerias(matricula, ano, mesNum, d);
    if (folga) { seq = 0; inicioSeq = d + 1; continue; }
    seq++;
    if (seq > 6 && (!pior || seq > pior.dias)) {
      pior = { dias: seq, inicio: Math.max(1, inicioSeq), fim: d };
    }
  }
  return pior;
}

async function escalaAplicarTeclaNaCelula(tecla) {
  const sel = window._escalaCelulaSelecionada;
  if (!sel) return;
  if (escalaVerificarTravada()) return;
  const base = window._escalaBase, mes = window._escalaMes;
  const [ano, mesNum] = mes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();

  // Com Shift+setas a seleção vira um retângulo — a tecla vale pra tudo
  // que está selecionado, num gravação só em vez de uma por célula.
  const alvos = escalaCelulasSelecionadas();
  const emLote = alvos.length > 1;

  if (tecla === 'BACKSPACE' || tecla === 'DELETE') {
    for (const { matricula, dia } of alvos) {
      await db.from('escala_dia').delete().eq('base', base).eq('mes', mes).eq('cenario', escalaCenario()).eq('matricula', matricula).eq('dia', dia);
      window._escalaDias.delete(`${matricula}|${dia}`);
    }
    escalaGradeAtualiza();
    const violacao = await escalaVerificarSequencia(sel.matricula, ano, mesNum, diasNoMes);
    escalaMsg(violacao
      ? `${emLote ? `${alvos.length} células limpas` : 'Célula limpa'} — ficou ${violacao.dias} dias seguidos trabalhando do dia ${violacao.inicio} ao ${violacao.fim} (o máximo é 6). Coloque uma folga nesse trecho.`
      : (emLote ? `${alvos.length} células limpas.` : 'Célula limpa.'), violacao ? 'aviso' : 'ok');
    return;
  }

  if (tecla === 'L') {
    escalaMsg('L não pode ser digitado — férias vem automático do cadastro, não é manual.', true);
    return;
  }

  // 'C' é o atalho de uma tecla só pra marcar CH (Folga compensa / banco
  // de horas); o status salvo é sempre a versão de duas letras, igual ao
  // resto do sistema. A tecla 'A', que marcava FA (folga agrupada) e
  // arrastava o domingo junto, saiu com o conceito: folga conjugada agora
  // são dois F lado a lado, marcados como qualquer outra folga.
  const statusFinal = tecla === 'C' ? 'CH' : tecla;


  if (ESCALA_TECLAS_VALIDAS.indexOf(statusFinal) === -1) {
    escalaMsg(`"${tecla}" não é uma letra válida nessa célula. Use F, J, K, C (compensa) ou A (folga agrupada).`, true);
    return;
  }

  const agora = new Date();
  const autor = currentUserProfile?.id || currentUser?.id || null;
  const payloads = alvos.map(({ matricula, dia, forcarStatus }) => ({
    base, mes, cenario: escalaCenario(), matricula, dia, status: forcarStatus || statusFinal, origem: 'manual',
    updated_at: agora, updated_by: autor,
  }));

  const { error } = await db.from('escala_dia').upsert(payloads, { onConflict: 'base,mes,cenario,matricula,dia' });
  if (error) { escalaMsg(escalaTraduzirErroBanco(error.message, 'Erro ao salvar'), true); return; }
  payloads.forEach(p => window._escalaDias.set(`${p.matricula}|${p.dia}`, p));
  escalaGradeAtualiza();

  const violacao = await escalaVerificarSequencia(sel.matricula, ano, mesNum, diasNoMes);
  const feito = emLote ? `${alvos.length} células marcadas como ${statusFinal}` : `${statusFinal} marcado`;
  const parFA = '';
  escalaMsg(violacao
    // "Salvo" na frente de propósito: a marcação FOI gravada, isto é aviso
    // e não erro. A versão anterior começava com o problema e usava a cor
    // de erro, então parecia que a marcação tinha falhado.
    ? `Salvo: ${feito}${parFA}. Atenção: ficou ${violacao.dias} dias seguidos trabalhando do dia ${violacao.inicio} ao ${violacao.fim} (o máximo é 6). Coloque uma folga nesse trecho.`
    : `${feito}${parFA}.`, violacao ? 'aviso' : 'ok');
}

// Ordem das matrículas como estão na tela agora (respeita agrupamento,
// ordenação e filtros) — é o eixo vertical da navegação por seta.
function escalaMatriculasNaTela() {
  return [...document.querySelectorAll('#escala-grade-wrap td[data-mat][data-dia="1"]')]
    .map(td => td.dataset.mat);
}

// Move a seleção de célula com as setas. Sem isso, montar um mês inteiro
// exigia um clique por célula — com 200 pessoas × 31 dias isso é o gargalo
// da tela. Shift+setas estende a seleção pra um intervalo, e a letra
// digitada em seguida é aplicada no intervalo todo de uma vez.
function escalaMoverSelecao(dLinha, dDia, estendendo) {
  const sel = window._escalaCelulaSelecionada;
  if (!sel) return;
  const [ano, mesNum] = window._escalaMes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();
  const mats = escalaMatriculasNaTela();
  const i = mats.indexOf(sel.matricula);
  if (i === -1) return;

  if (estendendo && !window._escalaAncora) window._escalaAncora = { ...sel };
  if (!estendendo) window._escalaAncora = null;

  const novaMat = mats[Math.max(0, Math.min(mats.length - 1, i + dLinha))];
  const novoDia = Math.max(1, Math.min(diasNoMes, sel.dia + dDia));
  window._escalaCelulaSelecionada = { matricula: novaMat, dia: novoDia };
  escalaRestaurarSelecaoVisual();
  document.querySelector('#escala-grade-wrap .escala-cel-sel')
    ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

// Todas as células do retângulo entre a âncora e a célula atual. Sem
// âncora, é só a própria célula.
function escalaCelulasSelecionadas() {
  const sel = window._escalaCelulaSelecionada;
  if (!sel) return [];
  const ancora = window._escalaAncora;
  if (!ancora) return [{ ...sel }];
  const mats = escalaMatriculasNaTela();
  const i1 = Math.min(mats.indexOf(ancora.matricula), mats.indexOf(sel.matricula));
  const i2 = Math.max(mats.indexOf(ancora.matricula), mats.indexOf(sel.matricula));
  const d1 = Math.min(ancora.dia, sel.dia);
  const d2 = Math.max(ancora.dia, sel.dia);
  const lista = [];
  for (let i = i1; i <= i2; i++) for (let d = d1; d <= d2; d++) lista.push({ matricula: mats[i], dia: d });
  return lista;
}

function escalaKeydownHandler(e) {
  const tagAtual = document.activeElement?.tagName;
  const digitando = tagAtual === 'INPUT' || tagAtual === 'SELECT' || tagAtual === 'TEXTAREA';

  /* Ctrl+Shift+G liga e desliga o modo grade. Vem ANTES do resto porque
     não depende de ter célula selecionada — e com modificador de propósito:
     as letras soltas já marcam F/J/K/C/A na célula. */
  if (e.ctrlKey && e.shiftKey && (e.key === 'G' || e.key === 'g') && !digitando) {
    e.preventDefault();
    escalaToggleFerramentas();
    return;
  }

  if (!window._escalaCelulaSelecionada) return;
  if (digitando) return; // não interfere na busca/seletores

  const setas = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
  if (setas[e.key]) {
    e.preventDefault();
    escalaMoverSelecao(setas[e.key][0], setas[e.key][1], e.shiftKey);
    return;
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    window._escalaCelulaSelecionada = null;
    window._escalaAncora = null;
    if (window._escalaCelSelecionadaEl) {
      window._escalaCelSelecionadaEl.classList.remove('escala-cel-sel');
      window._escalaCelSelecionadaEl = null;
    }
    document.querySelectorAll('.escala-cel-faixa').forEach(el => el.classList.remove('escala-cel-faixa'));
    escalaMsg('');
    return;
  }

  const tecla = e.key.toUpperCase();
  if (tecla.length !== 1 && tecla !== 'BACKSPACE' && tecla !== 'DELETE') return;
  e.preventDefault();
  escalaAplicarTeclaNaCelula(tecla);
}

if (!window._escalaKeydownRegistrado) {
  window._escalaKeydownRegistrado = true;
  document.addEventListener('keydown', escalaKeydownHandler);
}

// Gera folgas nos dias de menor demanda de voos, pra quem ainda não tem
// folga suficiente no mês — não mexe em dias já ocupados (F/K manuais ou
// férias). Simples de propósito na v1: mesma quantidade de folga-alvo pra
// todo mundo, sem levar em conta função/carga horária ainda.
// Regras de jornada por carga horária — teto mensal de horas trabalhadas
// (nunca pode passar disso, pode ficar abaixo) e jornada diária de cada
// faixa. Confirmado com o cliente — substitui a regra antiga de "N folgas
// fixas por CH" (que só valia mesmo pra 90h, e olha lá — pro 180h o certo
// é 5 folgas, não 6 como estava antes).
const ESCALA_CH_REGRAS = {
  60:  { jornadaDiaria: 2, teto30: 48,  teto31: 48  },
  90:  { jornadaDiaria: 3, teto30: 72,  teto31: 72  },
  100: { jornadaDiaria: 4, teto30: 100, teto31: 100 },
  // CH 120 segue a MESMA regra da 100 (confirmado com o cliente). Antes
  // tinha teto 120 com jornada de 4h, o que dava 30 dias de trabalho e
  // deixava 1 folga no mês inteiro — era o "0/5"/"0/1" que aparecia na
  // grade. Repare que nas faixas maiores o teto também é menor que a CH
  // (180 → 150, 210 → 177), justamente pra descontar o descanso; só a
  // linha do 120 tinha ficado sem esse desconto.
  120: { jornadaDiaria: 4, teto30: 100, teto31: 100 },
  180: { jornadaDiaria: 6, teto30: 150, teto31: 150 },
  210: { jornadaDiaria: 7, teto30: 171, teto31: 177 },
};

// Saída = entrada + jornada diária, somando o intervalo APENAS quando ele
// for de 1 hora (CH 210). O intervalo de 15 min corre dentro da jornada,
// então não empurra a saída: CH 180 entrando 11:00 sai 17:00, não 17:15.
// (A definição de escalaIntervaloMinutosPorCH/escalaIntervaloSomaNaSaida
// está junto do cálculo do intervalo, mais acima.)
function escalaSaidaCalculada(entrada, ch) {
  const minEntrada = escalaMinutosDeHora(entrada);
  const regra = ESCALA_CH_REGRAS[parseInt(String(ch||'').replace(/\D/g,''), 10)];
  if (minEntrada === null || !regra) return null;
  const extra = escalaIntervaloSomaNaSaida(ch) ? escalaIntervaloMinutosPorCH(ch) : 0;
  return escalaHoraDeMinutos(minEntrada + regra.jornadaDiaria*60 + extra);
}

// Meta de folgas no mês = dias do mês menos os dias de trabalho necessários
// pra bater (sem ultrapassar) o teto mensal de horas daquela carga horária.
// Não é mais uma tabela fixa — é calculado, porque quem manda é o teto.
// A distribuição continua respeitando o máximo de 6 dias seguidos
// trabalhando antes de uma folga (podendo ser menos: 3x1, 4x1, 5x1 também
// valem), isso fica a cargo de quem monta a sequência (escalaGerarFolgasAuto).
/* A nota ao lado da meta, quando a meta não é o número redondo.

   Devolve null quando não há o que explicar — mês de quatro semanas
   cheias, ou regime que não é 5x2. Só fala quando o calendário é a
   razão do número, e diz qual semana foi partida. */
function escalaExplicacaoDaMeta(meta, diasNoMes, ano, mesNum) {
  if (!ano || !mesNum) return null;
  if (typeof escalaRegimeFolgas !== 'function' || escalaRegimeFolgas() !== '5x2') return null;
  const cota = escalaCotaSemanal();
  const semanas = escalaSemanasDoMes(ano, mesNum, diasNoMes);
  const cheias = semanas.filter((s) => s.completa).length;
  const base = cheias * cota;
  if (meta === base) return null;

  const partidas = semanas.filter((s) => !s.completa)
    .map((s) => {
      const dias = s.fim - s.ini + 1;
      const quanto = Math.round(cota * dias / 7);
      if (!quanto) return null;
      const onde = s.ini === 1 ? 'que abre o mês' : 'que fecha o mês';
      return `a semana ${onde} tem ${dias} dia(s) aqui e vale ${quanto} folga(s)`;
    }).filter(Boolean);

  return {
    marca: '*',
    titulo: `Meta de ${meta}: ${cheias} semana(s) cheia(s) valem ${base} folga(s)`
      + (partidas.length ? `, e ${partidas.join('; ')}` : '')
      + '. Não é folga a mais — é a semana partida pela virada do mês contada deste lado.',
  };
}

function escalaMetaFolgasDoColab(ch, diasNoMes, ano, mesNum) {
  /* No 5x2 a meta não vem da CH: vem do calendário.

     A regra é por semana de segunda a domingo — duas folgas em cada —,
     então o mês vale o que as suas semanas somam. Deixar a meta antiga
     aqui tinha um efeito ruim e silencioso: quem recebia as nove
     folgas corretas de janeiro aparecia "9/5" em vermelho, como se
     tivesse folga demais. A tela acusaria erro justamente em quem está
     certo, e é assim que se perde a confiança num indicador.

     A semana partida pela virada do mês entra proporcional: três dias
     de semana valem uma folga, não duas. */
  if (typeof escalaRegimeFolgas === 'function' && escalaRegimeFolgas() === '5x2'
      && ano && mesNum) {
    const cota = escalaCotaSemanal();
    return escalaSemanasDoMes(ano, mesNum, diasNoMes).reduce((n, s) => {
      const dias = s.fim - s.ini + 1;
      return n + (s.completa ? cota : Math.round(cota * dias / 7));
    }, 0);
  }

  // Piso de descanso semanal: ninguém pode ficar com menos de uma folga por
  // semana, seja qual for a CH. É rede de segurança — se amanhã entrar uma
  // carga horária nova na tabela com o teto errado, o pior que acontece é a
  // meta ficar conservadora, não alguém aparecer com 1 folga no mês.
  const piso = Math.ceil(diasNoMes / 7);
  const chNum = parseInt(String(ch||'').replace(/\D/g,''), 10);
  const regra = ESCALA_CH_REGRAS[chNum];
  if (!regra) return Math.max(6, piso); // CH fora da tabela — fallback conservador
  const teto = diasNoMes >= 31 ? regra.teto31 : regra.teto30;
  const diasTrabalho = Math.ceil(teto / regra.jornadaDiaria);
  return Math.max(piso, diasNoMes - diasTrabalho);
}

function escalaMesAnterior(mes) {
  const [ano, mesNum] = mes.split('-').map(Number);
  const d = new Date(ano, mesNum-2, 1);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
}

// Copia entrada/saída/intervalo do mês anterior pra quem ainda não tem
// horário definido nesse mês — prático quando o gestor quer manter o mesmo
// horário de sempre. Olha tanto o que estava manual quanto o que vinha do
// arquivo de Horários daquele mês; nunca sobrescreve quem já tem horário
// definido nesse mês (entrada + saída já preenchidos).
async function escalaPreencherHorarioMesAnterior() {
  if (escalaVerificarTravada()) return;
  const colabs = window._escalaColabs || [];
  if (!colabs.length) { escalaMsg('Adicione pelo menos um colaborador antes.', true); return; }

  const mesAnterior = escalaMesAnterior(window._escalaMes);
  const [anoAnt, mesNumAnt] = mesAnterior.split('-').map(Number);
  const diasNoMesAnt = new Date(anoAnt, mesNumAnt, 0).getDate();
  const labelMesAnt = typeof adhMonthLabel === 'function' ? adhMonthLabel(mesAnterior) : mesAnterior;

  if (!confirm(`Preencher entrada/saída/intervalo de quem ainda está sem horário completo esse mês, copiando o que valia em ${labelMesAnt}?`)) return;

  const { data, error } = await db.from('escala_colaborador')
    .select('matricula,entrada_manual,saida_manual,intervalo_inicio_manual,intervalo_fim_manual')
    .eq('base', window._escalaBase).eq('mes', mesAnterior).eq('cenario', escalaCenario())
    .in('matricula', colabs.map(c => c.matricula));
  if (error) { escalaMsg('Erro ao buscar o mês anterior: ' + error.message, true); return; }
  const porMatricula = new Map((data||[]).map(r => [r.matricula, r]));

  const updates = [];
  for (const c of colabs) {
    if (c.entrada_manual && c.saida_manual) continue; // já tem horário completo esse mês — não mexe

    const anterior = porMatricula.get(c.matricula);
    const horarioFixoAnt = escalaHorarioFixoDoColab(c.matricula, anoAnt, mesNumAnt, diasNoMesAnt);
    const [entradaCalcAnt, saidaCalcAnt] = horarioFixoAnt ? horarioFixoAnt.split('-') : [null, null];
    const entradaAnt = anterior?.entrada_manual || entradaCalcAnt;
    const saidaAnt   = anterior?.saida_manual   || saidaCalcAnt;
    if (!entradaAnt && !saidaAnt) continue; // não tinha horário nenhum no mês anterior também

    // Intervalo: prioriza o que já estava manual no mês anterior; senão,
    // descobre pelo ponto batido de verdade (sai1/ent2) daquele mês; senão,
    // cai pro padrão por carga horária (210h=1h, 180h=15min).
    const ch = window.eoColabs?.get(c.matricula)?.ch || c.ch_manual;
    const intervaloPontoAnt = escalaIntervaloFixoDoColab(c.matricula, anoAnt, mesNumAnt, diasNoMesAnt);
    const [intInicioCalcAnt, intFimCalcAnt] = intervaloPontoAnt ? intervaloPontoAnt.split('-') : [null, null];
    let intInicioAnt = anterior?.intervalo_inicio_manual || intInicioCalcAnt;
    let intFimAnt     = anterior?.intervalo_fim_manual    || intFimCalcAnt;
    if (!intInicioAnt && !intFimAnt) {
      const padrao = escalaIntervaloPadraoPorCH(ch, entradaAnt);
      if (padrao) [intInicioAnt, intFimAnt] = padrao.split('-');
    }

    updates.push({
      base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(), matricula: c.matricula, nome: c.nome,
      entrada_manual: c.entrada_manual || entradaAnt || null,
      saida_manual: c.saida_manual || saidaAnt || null,
      intervalo_inicio_manual: c.intervalo_inicio_manual || intInicioAnt || null,
      intervalo_fim_manual: c.intervalo_fim_manual || intFimAnt || null,
    });
  }
  if (!updates.length) { escalaMsg('Ninguém precisava — todo mundo já tem horário completo, ou não tinha horário nenhum no mês anterior.'); return; }

  const BATCH = 200;
  for (let i = 0; i < updates.length; i += BATCH) {
    const { error: err2 } = await db.from('escala_colaborador').upsert(updates.slice(i, i+BATCH), { onConflict: 'base,mes,cenario,matricula' });
    if (err2) { escalaMsg('Erro ao salvar: ' + err2.message, true); return; }
  }
  for (const u of updates) {
    const c = window._escalaColabs.find(x => x.matricula === u.matricula);
    if (c) Object.assign(c, u);
  }
  escalaGradeAtualiza();
  escalaMsg(`Horário preenchido pra ${updates.length} colaborador(es), copiado de ${labelMesAnt}.`);
}

// Regra de rotação: quem teve folga agrupada (2+ F seguidos) no mês
// passado não recebe de novo nesse mês — evita bater sempre na mesma
// pessoa. Confirmado com o cliente.
async function escalaTeveFAMesPassado(base, matricula, mesAtual) {
  const mesAnterior = escalaMesAnterior(mesAtual);
  const { data } = await db.from('escala_dia').select('dia').eq('base', base).eq('matricula', matricula).eq('mes', mesAnterior).eq('cenario', escalaCenario()).eq('status', 'F').order('dia');
  if (!data || data.length < 2) return false;
  const dias = data.map(r => r.dia);
  for (let i = 0; i < dias.length - 1; i++) {
    if (dias[i+1] === dias[i] + 1) return true;
  }
  return false;
}

// A sequência de dias trabalhados não zera na virada do mês — se a pessoa
// já vinha trabalhando sem folga nos últimos dias de julho, o dia 1 de
// agosto já entra "puxando" essa contagem. Olha o mês anterior só pra
// referência (nunca mexe nele), contando pra trás a partir do último dia
// até achar uma folga/férias/afastamento — isso vira o ponto de partida da
// simulação do mês novo, em vez de sempre começar do zero no dia 1.
async function escalaDiasSeguidosNoFimDoMesAnterior(base, matricula, mesAtual) {
  const mesAnterior = escalaMesAnterior(mesAtual);
  const [anoAnt, mesNumAnt] = mesAnterior.split('-').map(Number);
  const diasNoMesAnterior = new Date(anoAnt, mesNumAnt, 0).getDate();

  const { data } = await db.from('escala_dia').select('dia,status').eq('base', base).eq('matricula', matricula).eq('mes', mesAnterior).eq('cenario', escalaCenario());
  // Sem NENHUM registro no mês anterior pra essa matrícula (mês nunca foi
  // preenchido, por exemplo), não temos como saber se ela trabalhou ou não
  // — o seguro é assumir sequência zero, não o mês inteiro trabalhado. Sem
  // esse corte, todo mundo entrava no mês novo já "estourado" no limite de
  // 6 dias, forçando folga em todo mundo logo no dia 1.
  if (!data || !data.length) return 0;

  const statusPorDia = new Map(data.map(r => [r.dia, r.status]));
  let seq = 0;
  for (let d = diasNoMesAnterior; d >= 1; d--) {
    const st = statusPorDia.get(d);
    const folga = st === 'F' || st === 'FA' || st === 'J' || st === 'CH' || escalaEstaDeFerias(matricula, anoAnt, mesNumAnt, d);
    if (folga) break;
    seq++;
  }
  return seq;
}

// Recorte de colaboradores usado por "Gerar folgas" e "Remover folgas".
// Aceita string (só o grupo, formato antigo) ou {grupo, subBloco, criterio}.
function escalaFiltrarColabs(filtro) {
  let colabs = window._escalaColabs || [];
  if (!filtro) return { colabs, rotulo: '' };

  const f = typeof filtro === 'string' ? { grupo: filtro } : filtro;
  if (f.grupo) colabs = colabs.filter(c => escalaFuncaoGrupoDoColab(c).label === f.grupo);
  if (f.subBloco) {
    const [ano, mesNum] = window._escalaMes.split('-').map(Number);
    const diasNoMes = new Date(ano, mesNum, 0).getDate();
    colabs = colabs.filter(c => escalaSubBlocoDoColab(c, ano, mesNum, diasNoMes, f.criterio) === f.subBloco);
  }
  const rotulo = [f.grupo, f.subBloco].filter(Boolean).join(' · ');
  return { colabs, rotulo };
}

// Apaga só as folgas (F e FA) do recorte, deixando férias (L, que nem é
// manual), afastamento (J) e curso (K) intactos. É o par do "Gerar
// folgas": antes, pra desfazer uma geração era preciso usar o "Limpar
// folgas/status" da barra de cima, que apaga a base+mês inteiros e leva
// junto J, K e CH que alguém tinha marcado na mão.
async function escalaRemoverFolgas(filtro) {
  if (escalaVerificarTravada()) return;
  const { colabs, rotulo } = escalaFiltrarColabs(filtro);
  if (!colabs.length) { escalaMsg(rotulo ? `Não achei ninguém em "${rotulo}".` : 'Nenhum colaborador nessa escala.', true); return; }

  const base = window._escalaBase, mes = window._escalaMes;
  const matriculas = colabs.map(c => c.matricula);
  const alvos = [];
  /* A projeção das posições vazias sai junto quando se remove a escala
     inteira. Ela só existe para dar a conta do dia; sobrevivendo à
     remoção, a faixa continuaria mostrando folgas de posição num mês
     que acabou de ser zerado. Num recorte de grupo ela fica, porque
     recorte não é limpeza. */
  const limparProjecao = !filtro;
  for (const [chave, registro] of window._escalaDias) {
    const mat = chave.split('|')[0];
    const ehFolga = registro.status === 'F' || registro.status === 'FA';
    if (!ehFolga) continue;
    if (matriculas.includes(mat) || (limparProjecao && escalaEhChaveVaga(mat))) alvos.push(chave);
  }
  if (!alvos.length) { escalaMsg(`Nenhuma folga marcada em ${rotulo || 'nesta escala'} pra remover.`); return; }

  const onde = rotulo ? `de ${rotulo}` : 'de TODA a escala';
  if (!confirm(`Remover ${alvos.length} folga(s) ${onde}?\n\nFérias, afastamento (J), curso (K) e compensação (CH) não são tocados.`)) return;

  // Apaga em lotes por matrícula — o Supabase limita o tamanho do "in".
  const LOTE = 100;
  for (let i = 0; i < matriculas.length; i += LOTE) {
    const { error } = await db.from('escala_dia').delete()
      .eq('base', base).eq('mes', mes).eq('cenario', escalaCenario())
      .in('matricula', matriculas.slice(i, i + LOTE))
      .in('status', ['F', 'FA']);
    if (error) { escalaMsg('Erro ao remover folgas: ' + error.message, true); return; }
  }
  if (limparProjecao && alvos.some((k) => escalaEhChaveVaga(k.split('|')[0]))) {
    const { error } = await db.from('escala_dia').delete()
      .eq('base', base).eq('mes', mes).eq('cenario', escalaCenario())
      .eq('origem', 'auto-vaga');
    if (error) { escalaMsg('Erro ao remover a projeção das posições: ' + error.message, true); return; }
  }
  alvos.forEach(chave => window._escalaDias.delete(chave));

  escalaGradeAtualiza();
  escalaMsg(`${alvos.length} folga(s) removida(s) ${onde}.`);
}

// ══════════════════════════════════════════════════════
// COBERTURA POR GRUPO E TURNO
//
// O gerador antigo escolhia o dia da folga por "quem tem menos gente de
// folga", com a contagem de VOOS só como desempate. Isso equilibra a
// quantidade de folgas, que não é a mesma coisa que manter gente
// suficiente: um dia de pico e um dia fraco recebiam o mesmo número de
// folgas. E como a conta era global, três supervisores do Turno Delta
// podiam cair no mesmo dia sem nada acusar, porque no total geral o dia
// continuava "equilibrado".
//
// Aqui a unidade passa a ser grupo + turno + dia, e o critério vira SOBRA
// DE COBERTURA: quantas pessoas ficam disponíveis acima do necessário.
// ══════════════════════════════════════════════════════

// Fator de piso: fração do efetivo sustentável que precisa estar de pé
// mesmo no dia mais fraco. 1.0 = exige a média sustentável todo dia (não
// sobraria folga nenhuma); abaixo de 1 dá margem. Ajustável na tela.
function escalaFatorPiso() {
  const v = parseFloat(window._escalaFatorPiso);
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.85;
}

// Quanto da variação da malha é repassado pro efetivo. A malha oscila mais
// que a necessidade de gente: um dia com 10% menos voos não significa 10%
// menos gente, porque boa parte do trabalho é fixa (abertura de turno,
// equipamento, revezamento). Repassando 100% da variação, o alvo do Turno
// Alpha ia de 14 a 20 pessoas num efetivo de 22 — a otimização obedecia a
// curva e o resultado ficava desconfortável na operação.
// 0.35 mantém o formato da curva (dia forte segue exigindo mais) com
// amplitude operacionalmente razoável.
function escalaAmortecimentoDemanda() {
  const v = parseFloat(window._escalaAmortecimentoDemanda);
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.35;
}

// Converte o pico do dia em multiplicador do efetivo, já amortecido e
// limitado a uma faixa. O teto/piso evita que um dia atípico da malha
// (feriado, voo extra) sozinho distorça a escala do mês inteiro.
function escalaRelativoDemanda(pico, picoMedio) {
  if (!(picoMedio > 0)) return 1;
  const bruto = pico / picoMedio;
  const amortecido = 1 + escalaAmortecimentoDemanda() * (bruto - 1);
  return Math.min(1.12, Math.max(0.88, amortecido));
}

function escalaChaveCobertura(c, ano, mesNum, diasNoMes) {
  const grupo = escalaFuncaoGrupoDoColab(c).label;
  const turno = escalaSetorDoTurno(escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes)) || '—';
  return `${grupo}||${turno}`;
}

// Monta, pra cada grupo+turno, quanta gente precisa estar de pé em cada dia.
//
// O piso é derivado dos próprios dados, não de um número inventado:
//   base = efetivo do grupo − (folgas que o grupo deve no mês ÷ dias)
// ou seja, quantas pessoas dá pra manter em média sem furar a meta de
// ninguém. Esse valor é então modulado pela demanda relativa do dia
// (pico daquele dia ÷ pico médio do mês), então dia forte exige mais que a
// média e dia fraco exige menos. Como a modulação gira em torno de 1, a
// soma no mês continua viável.
function escalaModeloCobertura(colabs, ano, mesNum, diasNoMes) {
  const picos = [];
  for (let d = 1; d <= diasNoMes; d++) picos.push(escalaPicoDoDia(d) || 0);
  const picoMedio = picos.reduce((a, b) => a + b, 0) / diasNoMes;

  const grupos = new Map(); // chave -> { membros[], somaMetas }
  for (const c of colabs) {
    const chave = escalaChaveCobertura(c, ano, mesNum, diasNoMes);
    if (!grupos.has(chave)) grupos.set(chave, { membros: [], somaMetas: 0 });
    const g = grupos.get(chave);
    g.membros.push(c);
    g.somaMetas += escalaMetaFolgasDoColab(
      window.eoColabs?.get(c.matricula)?.ch || c.ch_manual, diasNoMes);
  }

  const piso = new Map(); // chave -> array por dia
  const fator = escalaFatorPiso();
  for (const [chave, g] of grupos) {
    const base = g.membros.length - (g.somaMetas / diasNoMes);
    const porDia = [];
    for (let d = 1; d <= diasNoMes; d++) {
      // Sem malha carregada, picoMedio é 0 — nesse caso o piso é liso,
      // sem modulação, em vez de dividir por zero.
      const relativo = escalaRelativoDemanda(picos[d-1], picoMedio);
      porDia.push(Math.max(1, Math.round(base * fator * relativo)));
    }
    piso.set(chave, porDia);
  }
  return { piso, grupos, picos };
}

// Quantas pessoas de um grupo+turno estão disponíveis num dia, dado o
// estado de cálculo atual.
function escalaDisponiveisNoDia(membros, dia, ano, mesNum, escalaDiasCalc) {
  let n = 0;
  for (const c of membros) {
    if (escalaEstaDeFerias(c.matricula, ano, mesNum, dia)) continue;
    const st = escalaDiasCalc.get(`${c.matricula}|${dia}`)?.status;
    if (st === 'F' || st === 'FA' || st === 'J' || st === 'CH') continue;
    n++;
  }
  return n;
}

/* ══════════════════════════════════════════════════════
   O REGIME DE FOLGAS DA ESCALA — e por que há dois geradores

   O painel nasceu 6x1 e tem um gerador próprio para isso: ele deriva a
   meta do mês do teto de horas da CH (150h com jornada de 6h dão 25
   dias trabalhados, logo 5 ou 6 folgas), espalha pela sobra de
   cobertura do turno e garante o domingo no fim. Funciona, está
   medido, e continua valendo para quem é 6x1.

   O 5x2 não é esse gerador com outro número. A regra é por SEMANA de
   segunda a domingo, com duas folgas em cada uma, e as duas pontas do
   mês — a semana que começa no mês anterior e a que termina no
   seguinte — têm tratamento próprio. Quem sabe fazer isso é o motor do
   Gerenciador de Folgas, que resolve por programação dinâmica e já é o
   que distribui as folgas da planilha exportada.

   Era exatamente essa a divergência relatada: o Excel saía 5x2 e o
   painel, no mesmo mês e na mesma base, saía 6x1. Não era bug de
   cálculo — eram dois cálculos. Agora o regime é uma escolha da tela, e
   o 5x2 chama o mesmo motor da planilha, para que os dois lados digam
   a mesma coisa.
   ══════════════════════════════════════════════════════ */
const ESCALA_REGIME_PADRAO = '5x2';

function escalaChaveRegime() {
  return `gde_escala_regime_${window._escalaBase}_${window._escalaMes}_${escalaCenario()}`;
}

/* O que fica guardado é uma de três escolhas — 6x1, 5x2 e 5x2 com folga
   conjugada —, mas quem lê o regime continua recebendo só 6x1 ou 5x2.

   É de propósito: a conjugada não é um terceiro regime, é uma variação
   de onde o 5x2 põe as duas folgas da semana. Tudo o que depende do
   REGIME (a cota semanal, a meta do mês, o rótulo da coluna Semanas)
   continua perguntando a mesma coisa que perguntava antes, e só o
   gerador pergunta pela conjugada. */
function escalaRegimeSalvo() {
  try { return localStorage.getItem(escalaChaveRegime()) || ESCALA_REGIME_PADRAO; }
  catch (_) { return ESCALA_REGIME_PADRAO; }
}
function escalaRegimeFolgas() {
  return escalaRegimeSalvo() === '6x1' ? '6x1' : '5x2';
}
function escalaFolgaConjugada() {
  return escalaRegimeSalvo() === '5x2c';
}
function escalaSetRegimeFolgas(valor) {
  const r = valor === '6x1' ? '6x1' : valor === '5x2c' ? '5x2c' : '5x2';
  try { localStorage.setItem(escalaChaveRegime(), r); } catch (_) {}
  escalaGradeAtualiza();
  escalaMsg(
    r === '6x1' ? 'Regime 6x1: a meta do mês sai do teto de horas da CH, com no máximo 6 dias seguidos trabalhando.'
    : r === '5x2' ? 'Regime 5x2: 2 folgas em cada semana de segunda a domingo, pelo mesmo motor que distribui as folgas do Excel.'
    : 'Regime 5x2 com folga conjugada: continuam 2 folgas por semana, e em uma semana do mês elas saem juntas — '
      + 'o painel escolhe a semana e o par de dias mais barato para a operação. Não é folga a mais.');
}

/* Status da escala online → código do motor. É o inverso do mapa que a
   importação usa, e precisa existir separado porque o afastamento muda
   de nome entre os dois lados: J aqui, AF lá. */
const ESCALA_STATUS_PARA_MOTOR = { F: 'F', FA: 'FA', L: 'L', K: 'K', CH: 'CH', J: 'AF' };

/* ══════════════════════════════════════════════════════
   Gerar folgas pelo motor do Gerenciador

   O motor lê planilha. Em vez de traduzir a escala online para a
   estrutura interna dele — que mudaria junto com ele e envelheceria em
   silêncio —, monta-se aqui a MESMA planilha que a exportação monta, em
   memória, entrega-se ao motor e lê-se o que ele escreveu. É o caminho
   que a exportação já usa há semanas; usá-lo também aqui é o que
   garante que painel e Excel não possam divergir.

   As posições sem colaborador entram como VAGA, e é isso que responde
   "quantos estarão no posto no dia 12?" antes de haver gente: o motor
   já sabe tratar vaga, conta-a na cobertura e distribui folga nela.
   ══════════════════════════════════════════════════════ */
function escalaChaveVaga(grupo, entrada, saida, i) {
  /* Uma matrícula que não existe, estável e curta. Estável porque a
     folga da posição é gravada em escala_dia como qualquer outra e
     precisa ser reencontrada no próximo desenho da tela; curta porque
     não se sabe a largura da coluna no banco. O prefixo #V é o que
     permite varrer e apagar só estas. */
  const txt = `${grupo}|${entrada || ''}|${saida || ''}`;
  let h = 0;
  for (let k = 0; k < txt.length; k++) h = (h * 31 + txt.charCodeAt(k)) >>> 0;
  return `#V${h.toString(36).slice(-4)}-${i}`;
}

function escalaEhChaveVaga(mat) { return /^#V/.test(String(mat || '')); }

/* As posições vazias de todos os grupos, na ordem em que a tela as
   desenha, já com a chave que identifica cada uma. */
function escalaVagasDaEscala(ano, mesNum, diasNoMes) {
  if (!escalaEhCapacity()) return [];
  const todos = window._escalaColabs || [];
  const vagas = [];
  for (const [grupo] of escalaMalhaDoDimensionamento()) {
    const gente = todos.filter((c) => escalaFuncaoGrupoDoColab(c).label === grupo);
    vagas.push(...escalaVagasVaziasDoGrupo(grupo, gente, ano, mesNum, diasNoMes));
  }
  return vagas;
}

async function escalaGerarFolgasPeloMotor(grupoFiltro, colabs, rotuloFiltro) {
  const E = window.FolgaEngine;
  if (typeof XLSX === 'undefined' || !E || typeof FolgaModelos === 'undefined') {
    escalaMsg('O motor de folgas não carregou — recarregue a página.', true);
    return;
  }
  const base = window._escalaBase, mes = window._escalaMes, cen = escalaCenario();
  const [ano, mesNum] = mes.split('-').map(Number);
  const D = new Date(ano, mesNum, 0).getDate();

  /* Uma aba por grupo e, dentro dela, um grupo por horário — a mesma
     divisão da planilha. O motor equilibra a cobertura DENTRO do grupo,
     então essa divisão é o que faz as folgas não se amontoarem todas no
     mesmo turno. */
  const porGrupo = new Map();
  const porChave = new Map();
  let seq = 0;
  const empacotar = (chaveAba, chaveGrupo, pessoa) => {
    if (!porGrupo.has(chaveAba)) porGrupo.set(chaveAba, new Map());
    const g = porGrupo.get(chaveAba);
    if (!g.has(chaveGrupo)) g.set(chaveGrupo, []);
    g.get(chaveGrupo).push(pessoa);
  };

  for (const c of colabs) {
    const grupo = escalaFuncaoGrupoDoColab(c).label || 'Sem função';
    const entrada = escalaEntradaEfetivaDoColab(c, ano, mesNum, D) || '';
    const ch = Number(String(window.eoColabs?.get(c.matricula)?.ch || c.ch_manual || 180).replace(/\D/g, '')) || 180;
    const saida = escalaSaidaEfetivaDoColab(c, entrada, ch) || '';
    /* Férias, curso, afastamento e folga batida à mão são células
       travadas para o motor: ele distribui em volta delas, nunca por
       cima. Sem isto a geração escreveria folga em cima de férias. */
    const conteudo = escalaConteudoDoMes(c, ano, mesNum, D);
    const dias = conteudo.map((x) => ESCALA_STATUS_PARA_MOTOR[(x && x.status) || ''] || '');
    /* A matrícula de verdade vai na planilha sempre que o motor souber
       lê-la: ele exige número a partir de 1000, que é o formato do
       cadastro. Matrícula curta ou com letra ganha uma chave de
       trabalho, pelo mesmo mecanismo das posições vazias — o que importa
       é poder devolver a folga à pessoa certa depois. */
    const mat = String(c.matricula || '').trim();
    const numerica = /^\d+$/.test(mat) && Number(mat) >= 1000;
    const chave = numerica ? mat : `C-${String(++seq).padStart(4, '0')}`;
    porChave.set(chave, { tipo: 'pessoa', matricula: c.matricula });
    empacotar(grupo, `${entrada || 'SEM HORÁRIO'}`, {
      mat: numerica ? Number(mat) : chave, nome: c.nome || mat, vaga: !numerica,
      ch, entrada, saida, dias,
    });
  }

  /* As posições sem ninguém. Entram na mesma conta de cobertura, que é
     o que torna a projeção honesta: o dia em que a posição vaga folga é
     um dia a menos de gente no posto, e é isso que a faixa precisa
     mostrar. */
  const vagas = escalaEhCapacity() && !grupoFiltro ? escalaVagasDaEscala(ano, mesNum, D) : [];
  for (const v of vagas) {
    /* Duas chaves para a mesma posição, de propósito.

       Dentro da planilha vale o código de vaga que o motor reconhece —
       uma a três letras, hífen, até quatro dígitos. A chave estável da
       posição (#V....) não passa nesse crivo: o motor a leria como
       matrícula desconhecida e devolveria a linha sem identificação
       nenhuma, que foi o que aconteceu na primeira versão disto, com
       as folgas das posições sumindo em silêncio.

       A chave estável é a que vai para o banco, porque é ela que
       sobrevive ao F5 e reencontra a mesma posição na tela. */
    const local = `V-${String(++seq).padStart(4, '0')}`;
    porChave.set(local, { tipo: 'vaga', chave: v.chave });
    empacotar(v.grupo, `${v.entrada || 'SEM HORÁRIO'}`, {
      mat: local, nome: v.funcao || 'POSIÇÃO', vaga: true,
      ch: escalaChMensalDaJornada(v.jornada),
      entrada: v.entrada, saida: v.saida, dias: new Array(D).fill(''),
    });
  }

  const abas = [...porGrupo].map(([nome, grupos]) => ({
    nome, titulo: nome, linhasFormula: 0,
    grupos: [...grupos].map(([horario, pessoas]) => ({
      nome: `${nome.toUpperCase()} — ${horario}`, pessoas,
    })),
  }));
  if (!abas.length) { escalaMsg('Não há ninguém para distribuir folga.', true); return; }

  const regime = escalaRegimeFolgas();
  const conjugada = escalaFolgaConjugada();
  const wb = FolgaModelos.construirLivre({
    ano, mes0: mesNum - 1, base, abas, instrucoes: false,
  });
  const modelo = E.buildModel(await E.loadWorkbook(XLSX.write(wb, { bookType: 'xlsx', type: 'array' })));

  /* A semana partida pela virada do mês não pode ser paga duas vezes.

     O motor sabe descontar o que o mês anterior já lançou, mas só se
     alguém contar. A planilha conta por colunas com data anterior ao
     dia 1º; aqui a fonte é o banco, então a cauda é colada direto no
     modelo depois de montado. Sem isso, a semana que atravessa a virada
     saía com 3 folgas e o ano com 6 a 7 a mais por pessoa. */
  let comCauda = 0;
  try {
    const { mapa } = await escalaCaudaDoMesAnterior(base, mes, cen);
    if (mapa.size) {
      for (const sh of modelo.sheets) for (const b of sh.blocks) for (const g of b.groups) for (const e of g.emps) {
        const alvo = porChave.get(String(e.mat));
        // Posição vaga não tem história: ninguém folgou nela mês passado.
        if (!alvo || alvo.tipo === 'vaga') continue;
        const cauda = mapa.get(String(alvo.matricula));
        if (cauda) { e.prev = cauda.slice(); comCauda++; }
      }
    }
  } catch (err) {
    /* Falhar aqui não pode impedir a geração: sem a cauda o motor volta
       a tratar a semana aberta pela proporção, que é o comportamento
       antigo — pior, mas não quebrado. */
    console.warn('Não consegui ler a virada do mês anterior:', err && err.message);
  }

  /* A Escala Online gera para o quadro inteiro.

     No Gerenciador a conjugada passou a ser de metade do quadro, com a
     metade marcada na planilha e o mês decidindo qual delas recebe.
     Aqui não há onde marcar: esta tela monta o efetivo do banco, sem a
     coluna FOLGA CONJUGADA e sem o clique no nome. Deixar a regra nova
     valer aqui faria a conjugada sumir em silêncio — ninguém estaria na
     metade da vez, e o mês sairia sem par nenhum, sem nada na tela
     dizendo por quê.

     Então esta tela fica explicitamente no comportamento antigo, para
     todos, até ganhar a sua própria forma de marcar. */
  const st = Object.assign(E.defaultSettings(), { regime, conjugada, conjugadaGrupo: 'todos' });
  E.generate(modelo, st, { passes: 4 });

  /* O que o motor escreveu, e SÓ o que ele escreveu: dia que já tinha
     marcação manual continua como estava. */
  const inserts = [];
  /* `currentUser` é global do app.js e pode não existir — fora do app
     inteiro, ou antes de ele carregar. Lido sem guarda, derruba a
     geração inteira com "currentUser is not defined". */
  const quem = currentUserProfile?.id
    || (typeof currentUser !== 'undefined' ? currentUser?.id : null) || null;
  let paraVagas = 0;
  for (const sh of modelo.sheets) for (const b of sh.blocks) for (const g of b.groups) for (const e of g.emps) {
    const alvo = porChave.get(String(e.mat));
    if (!alvo) continue;
    for (let i = 0; i < D; i++) {
      const cod = e.gen[i];
      if (!cod || e.manual[i]) continue;
      if (cod !== 'F' && cod !== 'FA') continue;
      const matricula = alvo.tipo === 'vaga' ? alvo.chave : alvo.matricula;
      if (alvo.tipo === 'vaga') paraVagas++;
      inserts.push({ base, mes, cenario: cen, matricula, dia: i + 1, status: cod,
        origem: alvo.tipo === 'vaga' ? 'auto-vaga' : 'auto',
        updated_at: new Date(), updated_by: quem });
    }
  }

  if (!inserts.length) {
    escalaGradeAtualiza();
    escalaMsg('O motor não achou folga para acrescentar — o mês já está fechado pelas regras do regime ' + regime + '.');
    return;
  }

  /* As folgas de posição vaga do run anterior saem antes: a malha pode
     ter mudado e as chaves com ela, e o que sobrasse viraria folga
     fantasma contada na faixa sem linha nenhuma na tela. */
  if (paraVagas) {
    const velhas = [...window._escalaDias.keys()]
      .filter((k) => escalaEhChaveVaga(k.split('|')[0]));
    if (velhas.length) {
      const { error } = await db.from('escala_dia').delete()
        .eq('base', base).eq('mes', mes).eq('cenario', cen).eq('origem', 'auto-vaga');
      if (error) { escalaMsg('Não consegui limpar a projeção anterior das posições: ' + error.message, true); return; }
      velhas.forEach((k) => window._escalaDias.delete(k));
    }
  }

  const BATCH = 200;
  const loadLabel = document.getElementById('escala-load-label');
  if (loadLabel) loadLabel.textContent = `Salvando ${inserts.length} folga(s)...`;
  escalaLoadingAtualiza(0, inserts.length);
  let salvos = 0;
  for (let i = 0; i < inserts.length; i += BATCH) {
    const lote = inserts.slice(i, i + BATCH);
    const { error } = await db.from('escala_dia').upsert(lote, { onConflict: 'base,mes,cenario,matricula,dia' });
    if (error) {
      escalaGradeAtualiza();
      escalaMsg(`Salvou ${salvos} de ${inserts.length} folga(s) — parou num lote com erro: ${error.message}.`, true);
      return;
    }
    lote.forEach((reg) => window._escalaDias.set(`${reg.matricula}|${reg.dia}`, reg));
    salvos += lote.length;
    escalaLoadingAtualiza(salvos, inserts.length);
  }

  escalaGradeAtualiza();
  const dePessoas = inserts.length - paraVagas;
  escalaMsg(`${dePessoas} folga(s) distribuída(s) no regime ${regime}`
    + (conjugada ? ', com uma semana de folgas conjugadas para cada um' : '')
    + (rotuloFiltro ? ` em ${rotuloFiltro}` : '')
    + (paraVagas ? ` · ${paraVagas} nas posições ainda sem colaborador, para a conta do dia fechar` : '')
    /* Dizer se a virada foi lida importa: é a diferença entre a semana
       partida sair com 2 folgas ou com 3, e quem olha o total do mês
       precisa saber qual das duas contas está vendo. */
    + (comCauda
      ? ` · a semana que atravessa a virada foi descontada do mês anterior em ${comCauda} pessoa(s)`
      : ' · sem mês anterior no sistema, a semana da virada foi tratada pela proporção')
    + ` — mesmo motor que preenche o Excel exportado.`);
}

async function escalaGerarFolgasAuto(grupoFiltro) {
  if (escalaVerificarTravada()) return;
  const { colabs, rotulo: rotuloFiltro } = escalaFiltrarColabs(grupoFiltro);
  if (!colabs.length) { escalaMsg(grupoFiltro ? `Não achei ninguém em "${rotuloFiltro}".` : 'Adicione pelo menos um colaborador antes.', true); return; }

  /* 5x2 é do motor; 6x1 continua sendo do gerador desta tela. */
  if (escalaRegimeFolgas() === '5x2') {
    escalaMostrarLoading(`Distribuindo folgas 5x2 para ${colabs.length} colaborador${colabs.length === 1 ? '' : 'es'}${rotuloFiltro ? ` (${rotuloFiltro})` : ''}...`);
    try {
      await escalaGerarFolgasPeloMotor(grupoFiltro, colabs, rotuloFiltro);
    } catch (e) {
      console.warn('[escala] motor de folgas falhou:', e && e.stack);
      escalaGradeAtualiza();
      escalaMsg(`Não consegui distribuir pelo motor 5x2 (${e && e.message}). Nada foi gravado.`, true);
    }
    return;
  }

  escalaMostrarLoading(`Calculando folgas para ${colabs.length} colaborador${colabs.length===1?'':'es'}${rotuloFiltro?` (${rotuloFiltro})`:''}...`);

  const [ano, mesNum] = window._escalaMes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();
  const voosPorDia = window._escalaVoosPorDia || new Array(diasNoMes).fill(0);

  // Quantas pessoas já ficam de folga em cada dia (F/FA/J/CH/férias) — conta
  // o que já existe antes de rodar o gerador, e cresce conforme o próprio
  // gerador vai distribuindo folgas nesse run. Esse é o critério PRINCIPAL
  // pra escolher onde colocar cada folga (equilibrar os dias); a demanda de
  // voos entra só como desempate. Sem isso, o gerador empilhava tudo no(s)
  // dia(s) de menor demanda isolado, esvaziando o efetivo só ali.
  // Mapa de trabalho separado do mapa real (window._escalaDias): o cálculo
  // precisa "enxergar" as folgas que ele mesmo vai colocando (pra equilibrar
  // e não repetir domingo/colar folga), mas só o que for de fato confirmado
  // no banco deve entrar no mapa que alimenta a tela. Antes o código escrevia
  // direto em window._escalaDias durante o cálculo, então a grade já mostrava
  // as folgas geradas mesmo se o upsert final falhasse — só um F5 revelava
  // que nada tinha sido salvo de verdade.
  const escalaDiasCalc = new Map(window._escalaDias);

  const folgasPorDia = new Array(diasNoMes).fill(0);
  for (const c of colabs) {
    for (let d = 1; d <= diasNoMes; d++) {
      const manual = escalaDiasCalc.get(`${c.matricula}|${d}`);
      const off = (manual && ['F','FA','J','CH'].includes(manual.status)) || escalaEstaDeFerias(c.matricula, ano, mesNum, d);
      if (off) folgasPorDia[d-1]++;
    }
  }

  const modelo = escalaModeloCobertura(colabs, ano, mesNum, diasNoMes);
  let bloqueiosPorPiso = 0;

  // Sobra de cobertura do grupo+turno da pessoa naquele dia: quantos ficam
  // de pé acima do mínimo. Negativo = colocar folga aí fura o piso.
  function sobraNoDia(c, dia) {
    const chave = escalaChaveCobertura(c, ano, mesNum, diasNoMes);
    const g = modelo.grupos.get(chave);
    if (!g) return 0;
    const disponiveis = escalaDisponiveisNoDia(g.membros, dia, ano, mesNum, escalaDiasCalc);
    return disponiveis - (modelo.piso.get(chave)?.[dia-1] ?? 0);
  }

  // Escolhe o dia com MAIOR sobra de cobertura no grupo+turno da pessoa —
  // ou seja, o dia em que tirar mais uma pessoa dói menos. Empate vai pro
  // dia com menor pico de malha; empate total fica com o primeiro da lista
  // (o passo 1 passa em ordem reversa de propósito, pra não encadear
  // folgas forçadas coladas).
  //
  // `respeitarPiso` é falso só no passo obrigatório do 6x1: ali a folga TEM
  // que sair, porque o limite de 6 dias seguidos é lei e vence a cobertura.
  function melhorDia(candidatos, c, respeitarPiso = true) {
    const viaveis = respeitarPiso
      ? candidatos.filter(d => sobraNoDia(c, d) > 0)
      : candidatos;
    if (respeitarPiso && !viaveis.length) return null; // nenhum dia sem furar o piso
    if (respeitarPiso && viaveis.length < candidatos.length) bloqueiosPorPiso++;

    let melhor = null, melhorSobra = -Infinity, melhorPico = Infinity;
    for (const d of (viaveis.length ? viaveis : candidatos)) {
      const sobra = sobraNoDia(c, d);
      const pico = modelo.picos[d-1] || 0;
      if (sobra > melhorSobra || (sobra === melhorSobra && pico < melhorPico)) {
        melhor = d; melhorSobra = sobra; melhorPico = pico;
      }
    }
    return melhor;
  }

  const inserts = [];
  const metasUsadas = new Set();
  let colabsComQuebraForcada = 0;
  let processados = 0;

  for (const c of colabs) {
    const chColab = window.eoColabs?.get(c.matricula)?.ch;
    const meta = escalaMetaFolgasDoColab(chColab, diasNoMes);
    metasUsadas.add(meta);

    // Um dia conta como "folga" (quebra a sequência de dias trabalhados)
    // se for férias, ou já tiver F/FA/J/CH manual. Curso (K) não quebra —
    // continua sendo dia de trabalho remunerado, só muda a atividade.
    const jaFolga = (dia) => {
      if (escalaEstaDeFerias(c.matricula, ano, mesNum, dia)) return true;
      const st = escalaDiasCalc.get(`${c.matricula}|${dia}`)?.status;
      return st === 'F' || st === 'FA' || st === 'J' || st === 'CH';
    };
    const ehDomingo = (dia) => new Date(ano, mesNum-1, dia).getDay() === 0;

    // Passo 0 — RESERVA O DOMINGO ANTES DE TUDO.
    //
    // Sem isso a regra do domingo simplesmente não acontecia pra boa parte
    // do efetivo. Motivo: o passo 1 (6x1) coloca folga a cada 7 dias, e 7
    // dias caem sempre no mesmo dia da semana. Num CH 210 (meta 5) essas
    // folgas forçadas já fecham a meta sozinhas — o passo 3, que é onde o
    // domingo era priorizado, nunca chegava a rodar (faltam = 0).
    // Pior: se o 6x1 cair nos sábados, TODO domingo do mês fica colado num
    // sábado de folga, e aí nem a rede de segurança do fechamento consegue
    // encaixar (duas folgas coladas é proibido).
    // Colocando o domingo primeiro, o 6x1 se organiza em volta dele.
    const domingosDoMes = [];
    for (let d = 1; d <= diasNoMes; d++) if (ehDomingo(d)) domingosDoMes.push(d);

    const jaTemDomingoDeFolga = domingosDoMes.some(d => jaFolga(d));
    if (!jaTemDomingoDeFolga) {
      const livres = domingosDoMes.filter(d => !escalaDiasCalc.has(`${c.matricula}|${d}`) && !jaFolga(d));
      // Escolhe pelo mesmo critério de cobertura dos outros passos; o piso
      // não bloqueia, porque o domingo é obrigatório (regra do cliente).
      const escolhidoDom = livres.length ? melhorDia(livres, c, false) : null;
      if (escolhidoDom !== null) {
        const registro = {
          base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(), matricula: c.matricula,
          dia: escolhidoDom, status: 'F', origem: 'auto',
          updated_at: new Date(), updated_by: currentUserProfile?.id || currentUser?.id || null,
        };
        inserts.push(registro);
        escalaDiasCalc.set(`${c.matricula}|${escolhidoDom}`, registro);
        folgasPorDia[escolhidoDom-1]++;
      }
    }

    // Passo 1 — regra obrigatória: nunca deixar passar de 6 dias seguidos
    // trabalhados. A sequência não começa do zero — puxa quantos dias
    // seguidos a pessoa já vinha trabalhando no fim do mês anterior. Simula
    // dia a dia; toda vez que a sequência chegaria no 7º dia sem folga,
    // escolhe o melhor dia (equilíbrio, depois demanda) dentro da janela em
    // aberto — percorrendo de trás pra frente, pra empate ficar com o dia
    // mais tarde possível (evita cascata de folgas forçadas muito seguidas).
    const folgasForcadas = new Set();
    let seq = await escalaDiasSeguidosNoFimDoMesAnterior(window._escalaBase, c.matricula, window._escalaMes);
    let inicioJanela = 1;
    for (let d = 1; d <= diasNoMes; d++) {
      if (jaFolga(d) || folgasForcadas.has(d)) { seq = 0; inicioJanela = d + 1; continue; }
      seq++;
      if (seq >= 7) {
        const todosCandidatos = [];
        for (let j = d; j >= inicioJanela; j--) { if (!jaFolga(j) && !folgasForcadas.has(j)) todosCandidatos.push(j); }
        // Prefere um dia que não fique colado em outra folga já existente —
        // regra confirmada com o cliente: nunca 2 folgas juntas. Só aceita
        // ficar colado se não sobrar nenhuma opção livre na janela (aí o
        // limite de 6 dias seguidos — que é lei — vence).
        const naoColados = todosCandidatos.filter(j => {
          const antes  = escalaDiasCalc.get(`${c.matricula}|${j-1}`)?.status === 'F' || folgasForcadas.has(j-1);
          const depois = escalaDiasCalc.get(`${c.matricula}|${j+1}`)?.status === 'F' || folgasForcadas.has(j+1);
          return !antes && !depois;
        });
        let candidatos = naoColados.length ? naoColados : todosCandidatos;

        // Mesma regra de "só 1 domingo" também vale aqui — a maioria das
        // folgas de um colaborador costuma vir justamente desse passo
        // obrigatório, então sem essa checagem aqui a regra do domingo não
        // valia na prática pra quase ninguém.
        const jaTemDomingo = [...folgasForcadas].some(ehDomingo) ||
          [...escalaDiasCalc.entries()].some(([k,v]) => k.startsWith(c.matricula+'|') && v.status==='F' && ehDomingo(parseInt(k.split('|')[1],10)));
        if (jaTemDomingo) {
          const semDomingo = candidatos.filter(j => !ehDomingo(j));
          if (semDomingo.length) candidatos = semDomingo;
        }

        // Lei vence cobertura: aqui o piso não bloqueia.
        const escolhido = melhorDia(candidatos, c, false) ?? d;
        folgasForcadas.add(escolhido);
        folgasPorDia[escolhido-1]++;
        colabsComQuebraForcada++;
        seq = d - escolhido; // dias já trabalhados depois da folga forçada, até hoje
        inicioJanela = escolhido + 1;
      }
    }
    for (const dia of folgasForcadas) {
      const key = `${c.matricula}|${dia}`;
      if (escalaDiasCalc.has(key)) continue;
      const registro = {
        base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(), matricula: c.matricula, dia, status: 'F', origem: 'auto',
        updated_at: new Date(), updated_by: currentUserProfile?.id || currentUser?.id || null,
      };
      inserts.push(registro);
      escalaDiasCalc.set(key, registro);
    }

    // Passo 2 — quantas folgas já existem no mês (manuais 'F' + férias +
    // as forçadas do passo 1), pra saber quanto ainda falta pra bater a meta.
    let folgasAtuais = folgasForcadas.size;
    for (let d = 1; d <= diasNoMes; d++) {
      if (folgasForcadas.has(d)) continue; // já contada acima
      const manual = escalaDiasCalc.get(`${c.matricula}|${d}`);
      if (manual?.status === 'F') folgasAtuais++;
      if (escalaEstaDeFerias(c.matricula, ano, mesNum, d)) folgasAtuais++;
    }
    let faltam = meta - folgasAtuais;
    if (faltam <= 0) continue;

    // Passo 3 — completa o restante da meta sempre escolhendo o dia mais
    // equilibrado disponível (menos folgas já colocadas, depois menor
    // demanda) — recalcula a cada folga colocada, em vez de uma lista fixa
    // ordenada só por demanda (que empilhava tudo no mesmo dia isolado).
    // Nunca coloca 2 folgas coladas uma na outra — regra confirmada com o
    // cliente, sem exceção (é só 1 folga por vez, nunca um par). Também
    // garante EXATAMENTE 1 domingo de folga no mês pra cada colaborador
    // (obrigatório ter 1, nunca mais que 1) — domingo tem prioridade até a
    // pessoa conseguir o primeiro, e depois disso os domingos saem da lista
    // de candidatos, pra não ganhar um segundo.
    while (faltam > 0) {
      const candidatos = [];
      for (let d = 1; d <= diasNoMes; d++) {
        const key = `${c.matricula}|${d}`;
        if (escalaDiasCalc.has(key)) continue;
        if (escalaEstaDeFerias(c.matricula, ano, mesNum, d)) continue;
        const antesOcupado = escalaDiasCalc.get(`${c.matricula}|${d-1}`)?.status === 'F';
        const depoisOcupado = escalaDiasCalc.get(`${c.matricula}|${d+1}`)?.status === 'F';
        if (antesOcupado || depoisOcupado) continue; // nunca 2 folgas coladas
        candidatos.push(d);
      }
      if (!candidatos.length) break; // não sobrou nenhum dia disponível (raro)

      let temDomingo = false;
      for (let d = 1; d <= diasNoMes; d++) {
        if (new Date(ano, mesNum-1, d).getDay() !== 0) continue;
        if (escalaDiasCalc.get(`${c.matricula}|${d}`)?.status === 'F') { temDomingo = true; break; }
      }

      let listaFinal;
      if (!temDomingo) {
        // ainda não tem nenhum domingo — prioriza domingo disponível
        const domingosDisponiveis = candidatos.filter(d => new Date(ano, mesNum-1, d).getDay() === 0);
        listaFinal = domingosDisponiveis.length ? domingosDisponiveis : candidatos;
      } else {
        // já tem 1 domingo — evita dar um segundo (só sai domingo dos
        // candidatos se ainda sobrar opção fora de domingo)
        const semDomingo = candidatos.filter(d => new Date(ano, mesNum-1, d).getDay() !== 0);
        listaFinal = semDomingo.length ? semDomingo : candidatos;
      }

      let escolhido = melhorDia(listaFinal, c, true);
      if (escolhido === null && !temDomingo && listaFinal.some(d => new Date(ano, mesNum-1, d).getDay() === 0)) {
        // Domingo obrigatório vence o piso, mesma lógica do 6x1: é regra
        // do cliente, não preferência. Sem isso a pessoa saía do mês sem
        // nenhum domingo sempre que todos os domingos apertassem a
        // cobertura do turno — que é justamente o caso comum.
        escolhido = melhorDia(listaFinal, c, false);
      }
      if (escolhido === null) {
        // Todo dia possível furaria o piso desse grupo+turno. Parar aqui é
        // melhor que espalhar folga em cima da operação: a pessoa fica
        // abaixo da meta e isso aparece na coluna Folgas (laranja) pra
        // alguém decidir na mão.
        break;
      }
      const registro = {
        base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(), matricula: c.matricula, dia: escolhido, status: 'F', origem: 'auto',
        updated_at: new Date(), updated_by: currentUserProfile?.id || currentUser?.id || null,
      };
      inserts.push(registro);
      escalaDiasCalc.set(`${c.matricula}|${escolhido}`, registro);
      folgasPorDia[escolhido-1]++;
      faltam--;
    }
    processados++;
    escalaLoadingAtualiza(processados, colabs.length);
  }

  // ── Passada de melhoria ───────────────────────────────────────────
  // O laço acima processa uma pessoa por vez, na ordem da lista: quem vem
  // primeiro pega os melhores dias e quem vem depois fica com as sobras.
  // Aqui as folgas GERADAS NESTE RUN podem ser movidas de dia se isso
  // melhorar o pior dia coberto do grupo+turno. Só mexe no que o próprio
  // gerador criou — marcação manual e férias ficam intocadas.
  const otimizacao = escalaMelhorarDistribuicao(inserts, colabs, ano, mesNum, diasNoMes, escalaDiasCalc, modelo);
  const movidas = otimizacao.movidas;

  // Rede de segurança do domingo, DEPOIS da passada de melhoria — antes
  // dela não adiantaria, porque a melhoria ainda poderia tirar o domingo.
  const domingo = escalaGarantirDomingoDeFolga(
    colabs, ano, mesNum, diasNoMes, escalaDiasCalc,
    (matricula, dia) => ({
      base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(), matricula, dia,
      status: 'F', origem: 'auto',
      updated_at: new Date(), updated_by: currentUserProfile?.id || currentUser?.id || null,
    }));
  inserts.push(...domingo.criados);

  if (!inserts.length) { escalaGradeAtualiza(); escalaMsg('Ninguém precisava de mais folgas — todo mundo já está na meta do mês.'); return; }

  // Salva em lotes de 200 (mesmo padrão do resto do arquivo). Um upsert único
  // com centenas de linhas de uma vez era a causa raiz do bug "aparece na
  // tela mas some no F5": em bases grandes o insert podia estourar limite/
  // timeout e falhar (ou falhar no meio), e ninguém percebia porque a tela já
  // tinha sido redesenhada a partir do cálculo em memória antes de confirmar
  // que o banco realmente gravou. Agora só entra no mapa real (e na tela) o
  // que cada lote confirmar como salvo.
  const BATCH = 200;
  const loadLabel = document.getElementById('escala-load-label');
  if (loadLabel) loadLabel.textContent = `Salvando ${inserts.length} folga(s)...`;
  escalaLoadingAtualiza(0, inserts.length);

  let salvos = 0;
  for (let i = 0; i < inserts.length; i += BATCH) {
    const lote = inserts.slice(i, i + BATCH);
    const { error } = await db.from('escala_dia').upsert(lote, { onConflict: 'base,mes,cenario,matricula,dia' });
    if (error) {
      escalaGradeAtualiza();
      escalaMsg(`Salvou ${salvos} de ${inserts.length} folga(s) — parou num lote com erro: ${error.message}. Rode "Gerar folgas automáticas" de novo pra completar o restante.`, true);
      return;
    }
    for (const registro of lote) window._escalaDias.set(`${registro.matricula}|${registro.dia}`, registro);
    salvos += lote.length;
    escalaLoadingAtualiza(salvos, inserts.length);
  }

  escalaGradeAtualiza();
  const avisoForcado = colabsComQuebraForcada > 0
    ? ` · ${colabsComQuebraForcada} folga(s) extra forçada(s) pra não passar de 6 dias seguidos trabalhando`
    : '';
  // Relatório do que o gerador fez E do que ele se recusou a fazer. O
  // segundo é tão importante quanto o primeiro: quem ficou abaixo da meta
  // ficou porque não havia dia sem furar a cobertura do turno, e isso
  // precisa aparecer pra alguém decidir na mão.
  const partesRelatorio = [
    `${inserts.length} folga(s) geradas por sobra de cobertura (grupo + turno + dia)`,
    `meta por CH: ${[...metasUsadas].sort((a,b)=>a-b).join('/')} folgas/mês`,
  ];
  if (movidas) partesRelatorio.push(`${movidas} realocada(s) na busca`);

  // Placar da distribuição: quanto menor, mais plana a cobertura. Guardado
  // por base+mês+recorte pra comparar com o clique anterior — é assim que
  // dá pra saber se vale insistir em "Gerar folgas" mais uma vez.
  const chavePlacar = `${window._escalaBase}|${window._escalaMes}|${typeof grupoFiltro === 'string' ? grupoFiltro : JSON.stringify(grupoFiltro||'')}`;
  window._escalaMelhorPlacar = window._escalaMelhorPlacar || {};
  const anterior = window._escalaMelhorPlacar[chavePlacar];
  const atual = otimizacao.custo;
  window._escalaMelhorPlacar[chavePlacar] = anterior === undefined ? atual : Math.min(anterior, atual);

  const placar = atual.toFixed(0);
  if (anterior === undefined) {
    partesRelatorio.push(`distribuição ${placar} (1ª tentativa — clique de novo pra buscar melhor)`);
  } else if (atual < anterior - 0.5) {
    partesRelatorio.push(`distribuição ${placar} — MELHOROU (antes ${anterior.toFixed(0)})`);
  } else if (atual > anterior + 0.5) {
    partesRelatorio.push(`distribuição ${placar} — pior que a melhor já vista (${anterior.toFixed(0)}), clique de novo`);
  } else {
    partesRelatorio.push(`distribuição ${placar} — empatou com a melhor, provavelmente já está no limite`);
  }
  console.log(`[escala/otimização] ${otimizacao.tentativas} tentativas · custos: ${otimizacao.historico.map(v => v.toFixed(0)).join(' → ')} · melhor ${placar}`);
  if (domingo.criados.length) partesRelatorio.push(`${domingo.criados.length} domingo(s) garantido(s) no fechamento`);
  if (domingo.remanejados?.length) partesRelatorio.push(`${domingo.remanejados.length} folga(s) remanejada(s) pra abrir espaço no domingo`);
  if (domingo.semDomingo.length) partesRelatorio.push(`ATENÇÃO: ${domingo.semDomingo.length} sem domingo livre no mês`);
  if (bloqueiosPorPiso) partesRelatorio.push(`${bloqueiosPorPiso} dia(s) descartado(s) por furarem o piso do turno`);
  escalaMsg(`${partesRelatorio.join(' · ')}${avisoForcado}.`);
  escalaLogCobertura(colabs, ano, mesNum, diasNoMes, escalaDiasCalc, modelo);
}

// ── Painel "Voos & demanda" — toggle no cabeçalho ──────
async function escalaToggleVoosPanel() {
  const painel = document.getElementById('escala-voos-panel');
  if (!painel) return;
  const abrindo = painel.style.display === 'none';
  if (!abrindo) { painel.style.display = 'none'; return; }

  painel.style.display = 'block';
  painel.innerHTML = `<div class="hc-panel"><div style="text-align:center;padding:20px;color:var(--text-muted);font-size:12px"><i class="ti ti-loader-2" style="font-size:22px;opacity:.4;animation:spin 1s linear infinite" aria-hidden="true"></i><br>Carregando voos...</div></div>`;

  const base = window._escalaBase, mes = window._escalaMes;
  const [ano, mesNum] = mes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();
  const mesInicioStr = `${mes}-01`;
  const mesFimStr = `${mes}-${String(diasNoMes).padStart(2,'0')}`;

  const voosRows = await escalaFetchMalha(base, mesInicioStr, mesFimStr, 'data,cia');
  window._escalaVoosDetalhe = voosRows || [];
  escalaRenderVoosPanel(ano, mesNum, diasNoMes);
}

function escalaRenderVoosPanel(ano, mesNum, diasNoMes) {
  const rows = window._escalaVoosDetalhe || [];
  const porDia = new Map(); // dia(1-31) -> { total, cias: Map<cia,count> }
  for (let d = 1; d <= diasNoMes; d++) porDia.set(d, { total: 0, cias: new Map() });

  rows.forEach(r => {
    const d = parseInt(r.data.slice(8,10), 10);
    const info = porDia.get(d);
    if (!info) return;
    info.total++;
    const cia = r.cia || 'Sem cia';
    info.cias.set(cia, (info.cias.get(cia)||0)+1);
  });

  const totalMes = rows.length;
  let piorDia = 1, piorDiaValor = 0;
  for (const [d, info] of porDia) { if (info.total > piorDiaValor) { piorDiaValor = info.total; piorDia = d; } }

  const porSemana = new Map(); // key -> total
  rows.forEach(r => {
    const { key } = typeof malhaSemanaChave === 'function' ? malhaSemanaChave(r.data) : { key: '—' };
    porSemana.set(key, (porSemana.get(key)||0)+1);
  });
  let piorSemana = '—', piorSemanaValor = 0;
  for (const [key, total] of porSemana) { if (total > piorSemanaValor) { piorSemanaValor = total; piorSemana = key; } }

  window._escalaVoosPorDiaDetalhe = porDia;

  const painel = document.getElementById('escala-voos-panel');
  if (!painel) return;
  const mesLbl = typeof adhMonthLabel === 'function' ? adhMonthLabel(`${ano}-${String(mesNum).padStart(2,'0')}`) : `${mesNum}/${ano}`;
  const valores = [];
  for (let d = 1; d <= diasNoMes; d++) valores.push(porDia.get(d).total);

  painel.innerHTML = `
    <div class="hc-panel" style="margin-bottom:16px">
      <div style="display:flex;gap:16px;flex-wrap:wrap">
        <div style="flex:1;min-width:200px">
          <div style="font-size:10px;font-weight:700;color:#38bdf8;text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px">${mesLbl}</div>
          <div style="font-size:26px;font-weight:700;color:#38bdf8">${totalMes.toLocaleString('pt-BR')}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:4px">Pico ${String(piorDia).padStart(2,'0')}/${String(mesNum).padStart(2,'0')} (${piorDiaValor} voos)</div>
        </div>
        <div style="flex:1;min-width:200px">
          <div style="font-size:10px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px">Pior semana</div>
          <div style="font-size:26px;font-weight:700;color:#fc8181">${piorSemana}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:4px">${piorSemanaValor} voos nessa semana</div>
        </div>
      </div>
    </div>

    <div class="hc-panel">
      <div class="hc-panel-title" style="margin-bottom:2px">Curva de voos (${mesLbl})</div>
      <div style="font-size:11px;color:var(--text-muted);margin-bottom:14px">Passe o mouse pra ver voos e clientes do dia</div>
      ${escalaVoosChartSVG(valores, diasNoMes)}
    </div>
  `;

  requestAnimationFrame(escalaVoosAjustaLargura);
  if (!window._escalaVoosResizeRegistrado) {
    window._escalaVoosResizeRegistrado = true;
    window.addEventListener('resize', () => escalaVoosAjustaLargura());
  }
}

// Constrói o SVG do zero com uma largura específica — chamado primeiro com
// um valor padrão, depois de novo com a largura real medida (mesma técnica
// da Malha Aérea, evita a distorção/desproporção do viewBox genérico).
function escalaVoosChartSVG(valores, diasNoMes, larguraAlvo) {
  const W = larguraAlvo || 900, H = 260, padL = 32, padR = 10, padT = 10, padB = 24;
  const max = Math.max(3, ...valores);
  const stepX = (W-padL-padR)/(diasNoMes-1 || 1);
  const scaleY = v => H-padB-(v/max*(H-padB-padT));
  const pontos = valores.map((v,i) => [padL+i*stepX, scaleY(v)]);
  const linha = typeof malhaSmoothPath === 'function' ? malhaSmoothPath(pontos) : pontos.map((p,i)=>`${i===0?'M':'L'} ${p[0]} ${p[1]}`).join(' ');
  const area = `${linha} L ${(padL+(diasNoMes-1)*stepX).toFixed(1)} ${H-padB} L ${padL} ${H-padB} Z`;

  const yStep = max<=6?1:max<=12?3:Math.ceil(max/4);
  const yTicks = [];
  for (let v=0; v<=max; v+=yStep) yTicks.push(v);

  window._escalaVoosChartMeta = { valores, diasNoMes, W, H, padL, padR, padT, padB, max };

  return `
    <div id="escala-voos-wrap" style="position:relative;width:100%">
      <svg id="escala-voos-svg" viewBox="0 0 ${W} ${H}" style="display:block;width:100%;height:220px;cursor:crosshair"
        onmousemove="escalaVoosHover(event,this)" onmouseleave="escalaVoosLeave()">
        ${yTicks.map(v => `<line x1="${padL}" y1="${scaleY(v).toFixed(1)}" x2="${W-padR}" y2="${scaleY(v).toFixed(1)}" stroke="var(--border)" stroke-width="1"/><text x="4" y="${(scaleY(v)+3).toFixed(1)}" font-size="9" style="fill:var(--text-muted)">${v}</text>`).join('')}
        ${valores.map((v,i) => `<text x="${(padL+i*stepX).toFixed(1)}" y="${H-6}" font-size="8" text-anchor="middle" style="fill:var(--text-muted)">${i+1}</text>`).join('')}
        <path d="${area}" fill="#38bdf8" opacity="0.12" stroke="none"/>
        <path d="${linha}" fill="none" stroke="#38bdf8" stroke-width="2"/>
        <line id="escala-voos-crosshair" x1="0" y1="${padT}" x2="0" y2="${H-padB}" stroke="var(--text-muted)" stroke-width="1" stroke-dasharray="3,3" style="display:none"/>
        <circle id="escala-voos-dot" r="3.5" fill="#38bdf8" stroke="#0b0f1a" stroke-width="1.5" style="display:none"/>
      </svg>
      <div id="escala-voos-tooltip" style="position:absolute;display:none;pointer-events:none;background:#141b2c;border:1px solid var(--border-strong);border-radius:8px;padding:8px 10px;font-size:11px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.4);z-index:10;top:6px"></div>
    </div>`;
}

function escalaVoosAjustaLargura() {
  const wrap = document.getElementById('escala-voos-wrap');
  const meta = window._escalaVoosChartMeta;
  if (!wrap || !meta) return;
  const largura = Math.round(wrap.clientWidth);
  if (!largura || largura === meta.W) return;
  wrap.outerHTML = escalaVoosChartSVG(meta.valores, meta.diasNoMes, largura);
}

function escalaVoosHover(evt, svg) {
  const meta = window._escalaVoosChartMeta;
  const porDia = window._escalaVoosPorDiaDetalhe;
  if (!meta || !porDia) return;
  const [, mesNum] = (window._escalaMes || '').split('-').map(Number);
  const rect = svg.getBoundingClientRect();

  // Usa a fração real do mouse dentro da caixa (0 a 1) — não depende de a
  // largura guardada bater exatamente com o que está na tela agora.
  const fracX = (evt.clientX - rect.left) / rect.width;
  const padLFrac = meta.padL / meta.W, padRFrac = meta.padR / meta.W;
  const xNorm = (fracX - padLFrac) / (1 - padLFrac - padRFrac);
  let idx = Math.round(xNorm * (meta.diasNoMes-1));
  idx = Math.max(0, Math.min(meta.diasNoMes-1, idx));
  const dia = idx+1;
  const info = porDia.get(dia);
  if (!info) return;

  const stepX = (meta.W-meta.padL-meta.padR)/(meta.diasNoMes-1 || 1);
  const scaleY = v => meta.H-meta.padB-(v/meta.max*(meta.H-meta.padB-meta.padT));
  const xPos = meta.padL + idx*stepX, yPos = scaleY(info.total);

  const crosshair = document.getElementById('escala-voos-crosshair');
  const dot = document.getElementById('escala-voos-dot');
  if (crosshair) { crosshair.setAttribute('x1', xPos); crosshair.setAttribute('x2', xPos); crosshair.style.display = 'block'; }
  if (dot) { dot.setAttribute('cx', xPos); dot.setAttribute('cy', yPos); dot.style.display = 'block'; }

  const top5 = [...info.cias.entries()].sort((a,b) => b[1]-a[1]).slice(0,5);
  const tooltip = document.getElementById('escala-voos-tooltip');
  if (tooltip) {
    tooltip.innerHTML = `
      <div style="font-weight:700;color:var(--text-primary);margin-bottom:5px">${String(dia).padStart(2,'0')}/${String(mesNum).padStart(2,'0')} · ${info.total} voo(s)</div>
      ${top5.map(([cia,n]) => `<div style="color:var(--text-secondary);font-size:10.5px">${cia}: <strong>${n}</strong></div>`).join('') || '<div style="color:var(--text-muted);font-size:10.5px">Sem voos nesse dia</div>'}
    `;
    const leftPct = xPos/meta.W*100;
    if (leftPct > 65) { tooltip.style.left = 'auto'; tooltip.style.right = `${100-leftPct}%`; }
    else { tooltip.style.right = 'auto'; tooltip.style.left = `${leftPct}%`; }
    tooltip.style.display = 'block';
  }
}

function escalaVoosLeave() {
  ['escala-voos-crosshair','escala-voos-dot','escala-voos-tooltip'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}

// Ponto único por onde toda ação da Escala Online já passa (sucesso ou
// erro) — por isso é aqui, e só aqui, que também acendemos o indicador
// fixo "✓ Salvo" no cabeçalho, sem precisar mexer em cada função que
// salva individualmente (menos risco de esquecer alguma).
// ══════════════════════════════════════════════════════
// AÇÕES DA ESCALA — seção aberta, não mais dropdown
//
// Eram 12 itens dentro de um <div> absoluto. Quando o cartão de
// ferramentas virou menu flutuante com rolagem própria, esse dropdown
// passou a ser recortado pelo container: abria cortado embaixo e somava
// altura rolável ao painel. Container com overflow sempre faz isso com
// filho absoluto — a saída não era ajustar z-index, era não precisar de
// camada nenhuma. Com a largura inteira, as ações cabem à vista em
// quatro colunas, que é o que se queria do "ver tudo de uma vez".
// ══════════════════════════════════════════════════════

function escalaBlocoAcoes(titulo, itens) {
  return `<div class="escala-acoes-bloco">
    <div class="escala-acoes-tit">${titulo}</div>
    ${itens.join('')}
  </div>`;
}

function escalaAcaoItem(icone, texto, acao, desabilitado, perigo) {
  const cls = `escala-acao-item${perigo ? ' perigo' : ''}`;
  const onclick = desabilitado ? '' : ` onclick="${acao}"`;
  return `<button type="button" class="${cls}"${desabilitado ? ' disabled' : ''}${onclick}>${escalaIcone(icone)}${texto}</button>`;
}

/* Os nomes antigos continuam existindo porque há chamadas espalhadas que
   fechavam o dropdown depois de agir. Sem dropdown, não há o que fechar —
   mas quebrar essas chamadas derrubaria a ação junto. */
function escalaFecharMenuAcoes() {}
function escalaToggleMenuAcoes() {}

// Exporta a escala montada pro Excel, uma linha por colaborador e uma
// coluna por dia — mesmo conteúdo da tela (F/FA/L/J/K/CH ou o horário do
// dia trabalhado). A grade não tinha exportação nenhuma: o único
// XLSX.writeFile do módulo era o do Gerador, que exporta o
// dimensionamento, não a escala.
// ══════════════════════════════════════════════════════
// EXCEL — IDA E VOLTA
//
// A grade fica pesada em máquina fraca com 300 pessoas × 31 dias. O
// caminho é levar a escala pro Excel, ajustar lá, e trazer de volta.
// Pra isso o arquivo precisa ser RECONHECÍVEL na volta: linha de
// identificação com base e mês, matrícula como chave e uma coluna por dia
// com o código puro. A importação confere tudo antes de gravar.
// ══════════════════════════════════════════════════════

// ══════════════════════════════════════════════════════
// CENÁRIOS DE ESCALA
//
// Duas escalas paralelas pro mesmo base+mês:
//   planejada    — a de sempre, montada a partir do mês anterior
//   dimensionada — horários vindos do Gerador (dimensionamento da malha)
//
// A separação é um CAMPO nas tabelas, não tabelas novas. Assim gerador de
// folgas, validação de regras, auditoria, Excel e tudo mais continuam
// valendo pros dois — só precisam saber em qual cenário estão. Com tabelas
// separadas, cada correção futura teria que ser feita duas vezes.
// ══════════════════════════════════════════════════════

const ESCALA_CENARIOS = [
  { valor: 'planejada',    label: 'Planejada',    cor: '#00a0d2',
    descricao: 'Escala montada a partir do histórico e do mês anterior' },
  { valor: 'dimensionada', label: 'Dimensionada', cor: '#9f7aea',
    descricao: 'Horários vindos do dimensionamento da malha (Gerador)' },
  /* 'enxuta' saiu: era um terceiro cenário fazendo o mesmo que o
     'dimensionada' — os dois puxavam do dimensionamento. A Capacity
     passou a gravar no 'dimensionada', que é o que o Comparador já lê, e
     o que havia no 'enxuta' é movido por sql/migrar_enxuta.sql. */
];

/* ══════════════════════════════════════════════════════
   ESCALA ENXUTA
   Terceiro cenário. Mesmos dados e mesmas regras dos outros dois — o que
   muda é a grade: matrícula, nome, função, CH, os dias e, à direita, as
   duas conferências que antes se faziam no olho (6 dias seguidos e o
   domingo) mais a contagem de folgas.

   Ela não abre vazia. O dimensionamento da base é o ponto de partida: é
   dele que saem os horários, e sem ele a tela nem desenha a grade. Montar
   folga sobre horário chutado é o tipo de trabalho que se refaz inteiro
   quando o dimensionamento chega.
   ══════════════════════════════════════════════════════ */
/* A Capacity só abre com dimensionamento salvo — é dele que ela tira os
   horários. Montar folga sobre horário chutado é trabalho que se joga
   fora inteiro quando o arquivo certo chega. */
const escalaEhCapacity = () => escalaCenario() === 'dimensionada';
const escalaEhEnxuta = escalaEhCapacity;   // nome antigo, mesmo sentido

/* Quantas posições o dimensionamento tem para esta base e mês. Guardado em
   memória por base|mês: a grade remonta a cada tecla digitada e não dá
   para ir ao banco toda vez. */
/* Quais bases esta pessoa pode abrir. Admin vê todas as do cadastro; os
   demais, só as do próprio perfil. Estava escrito em três telas; virou um
   lugar só porque a tela de bloqueio da Capacity também precisa da lista —
   sem ela, quem caísse numa base sem dimensionamento ficava preso nela. */
function escalaBasesDoUsuario() {
  const perfil = typeof currentUserProfile !== 'undefined' ? currentUserProfile : null;
  if (perfil?.role === 'admin') {
    return typeof hcAllBases === 'function' ? hcAllBases() : [];
  }
  return (perfil?.bases || []).filter(b => b !== '*');
}

/* Das bases que a pessoa pode abrir, quais já têm dimensionamento neste
   mês. Reaproveita a contagem por base — então, além de responder, deixa o
   cache quente: trocar de base na tela de bloqueio não consulta de novo. */
async function escalaBasesComDim(bases, mes) {
  const lista = bases || [];
  const ns = await Promise.all(lista.map(b => escalaDimensionamentoContagem(b, mes)));
  return {
    com: lista.filter((b, i) => ns[i] > 0),
    // -1 é "não deu para saber". Separado de zero para a tela não afirmar
    // ausência de arquivo que pode muito bem existir.
    indefinidas: lista.filter((b, i) => ns[i] === -1),
  };
}

async function escalaDimensionamentoContagem(base, mes) {
  if (!window._escalaDimContagem) window._escalaDimContagem = new Map();
  const k = base + '|' + mes;
  if (window._escalaDimContagem.has(k)) return window._escalaDimContagem.get(k);
  let n = 0;
  try {
    const { count, error } = await db.from('escala_dimensionamento')
      .select('*', { count: 'exact', head: true }).eq('base', base).eq('mes', mes);
    if (error) throw error;
    n = count || 0;
  } catch (err) {
    console.warn('[escala] dimensionamento:', err && err.message);
    n = -1;                                   // -1 = não deu para saber
  }
  window._escalaDimContagem.set(k, n);
  return n;
}

function escalaEsquecerContagemDim(base, mes) {
  if (window._escalaDimContagem) window._escalaDimContagem.delete(base + '|' + mes);
}

/* "Já subi, verificar" esquece o mês inteiro, não só a base aberta: quem
   acabou de subir costuma subir mais de uma base de uma vez. */
function escalaEsquecerContagemMes(mes) {
  if (!window._escalaDimContagem) return;
  for (const k of [...window._escalaDimContagem.keys()]) {
    if (k.endsWith('|' + mes)) window._escalaDimContagem.delete(k);
  }
}

/* A tela que aparece no lugar da grade. Diz o que falta, onde conseguir e
   oferece a saída — em vez de uma grade vazia que a pessoa tenta preencher
   antes de descobrir que faltava o arquivo. */
function escalaEnxutaBloqueioHTML(base, mes, contagem, bases, dim) {
  const falhou = contagem === -1;
  const mesLabel = typeof adhMonthLabel === 'function' ? adhMonthLabel(mes) : mes;
  const lista = bases && bases.length ? bases : (base ? [base] : []);
  const comDim = (dim && dim.com) || [];
  // As outras bases que já têm dimensionamento neste mês. É o atalho: sem
  // ele, achar onde dá para trabalhar é abrir uma base de cada vez.
  const atalhos = comDim.filter(b => b !== base);
  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${ESCALA_TITULO()}</h1>
        <p class="page-sub">${escalaEscapeAttr(base)} · ${escalaEscapeAttr(mesLabel)}</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        ${lista.length > 1
          ? `<select class="adh-month-select" onchange="escalaSetBase(this.value)" title="Base">${
              lista.map(b => `<option value="${escalaEscapeAttr(b)}" ${b === base ? 'selected' : ''}>${escalaEscapeAttr(b)}${comDim.includes(b) ? ' · dimensionada' : ''}</option>`).join('')
            }</select>`
          : `<span class="adh-base-badge">${escalaEscapeAttr(base || '—')}</span>`}
        <select class="adh-month-select" onchange="escalaSetMes(this.value)">${escalaMesOptionsHTML(mes)}</select>
      </div>
    </div>

    <div class="escala-enx-bloq">
      <div class="escala-enx-bloq-ico">${escalaIconeSolto(falhou ? 'alert' : 'layers', 26)}</div>
      <h2>${falhou ? 'Não consegui ler o dimensionamento' : 'Falta o dimensionamento desta base'}</h2>
      <p>${falhou
        ? `A consulta ao dimensionamento de <b>${escalaEscapeAttr(base)}</b> não respondeu. Tente de novo em instantes; se persistir, avise.`
        : `A Escala Capacity parte do dimensionamento: os horários de cada posição saem do que foi planejado para
           <b>${escalaEscapeAttr(base)}</b> em <b>${escalaEscapeAttr(mesLabel)}</b>, e ainda não há nenhum salvo para esse par.`}</p>
      ${falhou ? '' : `<p class="escala-enx-bloq-sub">Suba o arquivo no <b>Gerador</b>, escolha a base e o mês, e volte aqui. A
         <b>Escala Online</b> continua funcionando normalmente enquanto isso.</p>`}

      ${atalhos.length ? `
        <div class="escala-enx-bloq-bases">
          <p class="escala-enx-bloq-bases-tit">Com dimensionamento em ${escalaEscapeAttr(mesLabel)}</p>
          <div class="escala-enx-bloq-chips">
            ${atalhos.map(b => `<button class="escala-enx-chip" onclick="escalaSetBase('${escalaEscapeAttr(b)}')">${escalaEscapeAttr(b)}</button>`).join('')}
          </div>
        </div>`
        : (falhou || lista.length < 2 ? '' : `
        <p class="escala-enx-bloq-bases-tit" style="margin-top:18px">Nenhuma outra base tem dimensionamento em ${escalaEscapeAttr(mesLabel)}.</p>`)}

      <div class="escala-enx-bloq-acoes">
        ${falhou
          ? `<button class="adh-refresh-btn" onclick="escalaEsquecerContagemMes('${escalaEscapeAttr(mes)}');escalaRenderGrade(document.getElementById('page-content'))">${escalaIcone('history')}Tentar de novo</button>`
          : `<button class="adh-refresh-btn" style="background:var(--blue);color:#0b0f1a;border:none;font-weight:600"
               onclick="navigateTo('gerador')">${escalaIcone('layers')}Ir para o Gerador</button>
             <button class="adh-refresh-btn" onclick="escalaEsquecerContagemMes('${escalaEscapeAttr(mes)}');escalaRenderGrade(document.getElementById('page-content'))">${escalaIcone('history')}Já subi, verificar</button>`}
        <button class="adh-refresh-btn" onclick="navigateTo('escala')">Abrir a Escala Online</button>
      </div>
    </div>`;
}

function escalaCenario() {
  const v = window._escalaCenario;
  return ESCALA_CENARIOS.some(c => c.valor === v) ? v : 'planejada';
}

function escalaCenarioInfo() {
  return ESCALA_CENARIOS.find(c => c.valor === escalaCenario()) || ESCALA_CENARIOS[0];
}

async function escalaSetCenario(valor) {
  if (valor === escalaCenario()) return;
  // Entrar na Enxuta reconfere o dimensionamento: pode ter subido agora.
  if (valor === 'dimensionada') escalaEsquecerContagemDim(window._escalaBase, window._escalaMes);
  window._escalaCenario = valor;
  try { localStorage.setItem('gde_escala_cenario', valor); } catch (_) {}
  // Cada cenário tem os próprios dados: recarrega do zero em vez de
  // redesenhar por cima do que estava em memória.
  await escalaRenderGrade(document.getElementById('page-content'));
}

const ESCALA_MARCADOR_ARQUIVO = '#ESCALA-ONLINE-V1';
// Códigos que a pessoa pode digitar no Excel. 'L' fica de fora de
// propósito: férias é derivado do cadastro do RH, não se edita aqui.
const ESCALA_CODIGOS_IMPORTAVEIS = ['F', 'FA', 'K', 'J', 'CH'];

function escalaExportarExcel() {
  if (typeof XLSX === 'undefined') { escalaMsg('Biblioteca de Excel não carregou — recarregue a página.', true); return; }
  const base = window._escalaBase, mes = window._escalaMes;
  const [ano, mesNum] = mes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();
  const colabs = window._escalaColabs || [];
  if (!colabs.length) { escalaMsg('Nada pra exportar — nenhum colaborador nessa escala ainda.', true); return; }

  const COLS_FIXAS = ['MATRÍCULA', 'NOME', 'FUNÇÃO', 'TURNO', 'ENTRADA', 'SAÍDA', 'CH', 'META'];
  const cabecalhoDias = [];
  for (let d = 1; d <= diasNoMes; d++) {
    cabecalhoDias.push(`${ESCALA_DIAS_SEMANA[new Date(ano, mesNum-1, d).getDay()].toUpperCase()} ${d}`);
  }

  const linhas = [
    [ESCALA_MARCADOR_ARQUIVO, base, mes, `gerado em ${new Date().toLocaleString('pt-BR')}`, 'NÃO ALTERE ESTA LINHA'],
    [],
    [...COLS_FIXAS, ...cabecalhoDias],
  ];

  colabs.forEach(c => {
    const info = window.eoColabs?.get(c.matricula);
    const ch = info?.ch || c.ch_manual || '';
    const entrada = escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes) || '';
    const conteudo = escalaConteudoDoMes(c, ano, mesNum, diasNoMes);
    // Célula vazia = dia trabalhado. 'L' vai preenchido só pra leitura —
    // a importação ignora, porque férias não se edita por aqui.
    const celulas = conteudo.map(i => i.status || '');
    linhas.push([
      c.matricula, c.nome || '', info?.funcao || c.funcao_manual || '',
      escalaSetorDoTurno(entrada), entrada, escalaSaidaCalculada(entrada, ch) || '',
      ch, escalaMetaFolgasDoColab(ch, diasNoMes, ano, mesNum), ...celulas,
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(linhas);
  ws['!cols'] = [{wch:11},{wch:32},{wch:26},{wch:14},{wch:9},{wch:9},{wch:6},{wch:6},
                 ...cabecalhoDias.map(() => ({ wch: 7 }))];
  // Congela cabeçalho e as duas primeiras colunas — sem isso, rolar até o
  // dia 25 faz perder de vista de quem é a linha.
  ws['!freeze'] = { xSplit: 2, ySplit: 3 };

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'ESCALA');

  // Conferência com FÓRMULA, não valor fixo: atualiza sozinha enquanto a
  // pessoa edita no Excel, que é justamente o ponto de conferir por lá.
  const primeira = 4, ultima = 3 + colabs.length;
  const confer = [
    ['CONFERÊNCIA — atualiza sozinha conforme você edita a aba ESCALA'],
    [],
    ['DIA', 'TRABALHANDO', 'FOLGAS/AUSÊNCIAS'],
  ];
  for (let d = 1; d <= diasNoMes; d++) {
    const col = XLSX.utils.encode_col(COLS_FIXAS.length + d - 1);
    confer.push([
      cabecalhoDias[d-1],
      { f: `COUNTBLANK(ESCALA!${col}${primeira}:${col}${ultima})` },
      { f: `COUNTA(ESCALA!${col}${primeira}:${col}${ultima})` },
    ]);
  }
  const wsConf = XLSX.utils.aoa_to_sheet(confer);
  wsConf['!cols'] = [{wch:12},{wch:14},{wch:18}];
  XLSX.utils.book_append_sheet(wb, wsConf, 'CONFERÊNCIA');

  const regras = [
    ['COMO PREENCHER'],
    [],
    ['Deixe a célula VAZIA para dia trabalhado. Para folga ou ausência, use um destes códigos:'],
    [],
    ['F',  'Folga'],
    ['FA', 'Código antigo de folga agrupada — ainda é lido como folga; hoje a conjugada são dois F seguidos'],
    ['K',  'Curso'],
    ['J',  'Afastado'],
    ['CH', 'Folga compensa (banco de horas)'],
    ['L',  'Férias — SOMENTE LEITURA. Vem do cadastro do RH e é ignorado na importação.'],
    [],
    ['REGRAS QUE O PAINEL CONFERE NA IMPORTAÇÃO'],
    [],
    ['1', 'No máximo 6 dias seguidos trabalhando (regra 6x1).'],
    ['2', 'Pelo menos 1 domingo de folga no mês.'],
    ['3', 'Nunca duas folgas coladas — exceto o par formado por FA + domingo.'],
    ['4', 'A quantidade de folgas deve bater com a coluna META (calculada pela CH).'],
    [],
    ['O painel NÃO bloqueia a importação por causa dessas regras — ele mostra'],
    ['tudo que está fora e deixa você decidir. Ajuste manual às vezes é'],
    ['necessário e o sistema não deve impedir.'],
    [],
    ['NÃO FAÇA'],
    [],
    ['·', 'Não altere a primeira linha da aba ESCALA (é ela que identifica base e mês).'],
    ['·', 'Não mude a coluna MATRÍCULA — é a chave usada pra casar as linhas.'],
    ['·', 'Não apague nem reordene as colunas de dia.'],
    ['·', 'Não renomeie a aba ESCALA.'],
    [],
    ['Pode adicionar filtros, cores e colunas à direita do último dia — nada disso atrapalha.'],
  ];
  const wsReg = XLSX.utils.aoa_to_sheet(regras);
  wsReg['!cols'] = [{wch:6},{wch:96}];
  XLSX.utils.book_append_sheet(wb, wsReg, 'INSTRUÇÕES');

  XLSX.writeFile(wb, `Escala_${base}_${mes}.xlsx`);
  escalaMsg(`Excel gerado com ${colabs.length} colaborador(es). Edite e traga de volta em "Importar escala do Excel".`);
}

// ── Importação ────────────────────────────────────────────────────
function escalaImportarEscalaExcel(input) {
  const file = input?.files?.[0];
  if (!file) return;
  input.value = ''; // permite reimportar o mesmo arquivo depois de corrigir
  if (escalaVerificarTravada()) return;

  const leitor = new FileReader();
  leitor.onload = async (e) => {
    try {
      const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array' });
      await escalaAplicarImportacao(wb);
    } catch (err) {
      escalaMsg(escalaTraduzirErroBanco(err.message, 'Erro ao importar'), true);
    }
  };
  leitor.readAsArrayBuffer(file);
}

// Lê a planilha, monta o diff e só grava depois de mostrar o que muda.
async function escalaAplicarImportacao(wb) {
  const ws = wb.Sheets['ESCALA'];
  if (!ws) { escalaMsg('A aba "ESCALA" não existe nesse arquivo. Use o Excel exportado pelo próprio painel.', true); return; }

  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null, raw: false });
  const marcador = String(rows[0]?.[0] || '');
  if (!marcador.startsWith('#ESCALA-ONLINE')) {
    escalaMsg('Esse arquivo não parece ter saído do painel — falta a linha de identificação. Exporte de novo em "Baixar Excel da escala".', true);
    return;
  }

  const baseArq = String(rows[0]?.[1] || '').trim().toUpperCase();
  const mesArq  = String(rows[0]?.[2] || '').trim();
  if (baseArq !== String(window._escalaBase).toUpperCase() || mesArq !== window._escalaMes) {
    escalaMsg(`Arquivo é da base ${baseArq} / ${mesArq}, mas a tela está em ${window._escalaBase} / ${window._escalaMes}. Troque a base e o mês no topo antes de importar.`, true);
    return;
  }

  const iCab = rows.findIndex(r => Array.isArray(r) && String(r[0] || '').toUpperCase().startsWith('MATR'));
  if (iCab === -1) { escalaMsg('Não encontrei a linha de cabeçalho (MATRÍCULA) na aba ESCALA.', true); return; }

  const [ano, mesNum] = window._escalaMes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();
  const cab = rows[iCab].map(v => String(v || '').toUpperCase());
  // Mapeia cada dia pela posição da coluna cujo cabeçalho termina no número.
  const colunaDoDia = {};
  for (let d = 1; d <= diasNoMes; d++) {
    const idx = cab.findIndex(h => new RegExp(`\\b${d}$`).test(h.trim()));
    if (idx !== -1) colunaDoDia[d] = idx;
  }
  const faltando = [];
  for (let d = 1; d <= diasNoMes; d++) if (colunaDoDia[d] === undefined) faltando.push(d);
  if (faltando.length) {
    escalaMsg(`Faltam colunas de dia na planilha: ${faltando.join(', ')}. Não apague nem reordene as colunas de dia.`, true);
    return;
  }

  const naEscala = new Map((window._escalaColabs || []).map(c => [escalaNormMatricula(c.matricula), c]));
  const desejado = new Map();   // "mat|dia" -> status
  const desconhecidas = [];
  const codigosInvalidos = [];
  let linhasLidas = 0;

  for (let r = iCab + 1; r < rows.length; r++) {
    const linha = rows[r];
    if (!Array.isArray(linha) || !linha[0]) continue;
    const mat = escalaNormMatricula(linha[0]);
    const c = naEscala.get(mat);
    if (!c) { desconhecidas.push(String(linha[0])); continue; }
    linhasLidas++;

    for (let d = 1; d <= diasNoMes; d++) {
      const bruto = String(linha[colunaDoDia[d]] ?? '').trim().toUpperCase();
      if (!bruto || bruto === 'L') continue; // vazio = trabalha · L é derivado
      if (!ESCALA_CODIGOS_IMPORTAVEIS.includes(bruto)) {
        if (codigosInvalidos.length < 10) codigosInvalidos.push(`${c.matricula} dia ${d}: "${bruto}"`);
        continue;
      }
      desejado.set(`${c.matricula}|${d}`, bruto);
    }
  }

  if (!linhasLidas) { escalaMsg('Nenhuma linha da planilha casou com os colaboradores desta escala.', true); return; }

  // ── Diff contra o que está gravado ──────────────────────────────
  const aGravar = [], aApagar = [];
  for (const [chave, status] of desejado) {
    const atual = window._escalaDias.get(chave);
    if (!atual || atual.status !== status) aGravar.push({ chave, status });
  }
  for (const [chave, reg] of window._escalaDias) {
    // 'T' (exceção de férias) não vai no Excel, então não pode ser apagado
    // por ausência — seria desfazer uma decisão que a planilha nem vê.
    if (reg.status === 'T') continue;
    const [mat] = chave.split('|');
    if (!naEscala.has(escalaNormMatricula(mat))) continue;
    if (!desejado.has(chave)) aApagar.push(chave);
  }

  if (!aGravar.length && !aApagar.length) {
    escalaMsg(`Planilha lida (${linhasLidas} colaboradores) — nada mudou em relação ao que já está no painel.`);
    return;
  }

  // ── Regras: relata, não bloqueia ────────────────────────────────
  const simulado = new Map(window._escalaDias);
  aApagar.forEach(k => simulado.delete(k));
  aGravar.forEach(({ chave, status }) => simulado.set(chave, { status }));

  const problemas = [];
  for (const c of (window._escalaColabs || [])) {
    const folgas = escalaFolgasDoColab(c, ano, mesNum, diasNoMes, simulado);
    const fa = new Set();
    for (let d = 1; d <= diasNoMes; d++) if (simulado.get(`${c.matricula}|${d}`)?.status === 'FA') fa.add(d);
    const v = escalaValidarRegrasFolga(folgas, ano, mesNum, diasNoMes, fa);
    const itens = [];
    if (v.maxSequencia > 6) itens.push(`${v.maxSequencia} dias seguidos`);
    if (v.domingos === 0) itens.push('sem domingo');
    if (v.coladas > 0) itens.push(`${v.coladas} folga(s) colada(s)`);
    v.faInvalidas.forEach(f => itens.push(`FA inválida no dia ${f.dia}`));
    if (itens.length) problemas.push(`${c.matricula} ${String(c.nome||'').slice(0,24)}: ${itens.join(', ')}`);
  }

  const resumo = [
    `IMPORTAR ESCALA — ${window._escalaBase} · ${window._escalaMes}`,
    ``,
    `${linhasLidas} colaborador(es) lidos da planilha`,
    `${aGravar.length} marcação(ões) a gravar`,
    `${aApagar.length} marcação(ões) a apagar`,
  ];
  if (desconhecidas.length) resumo.push(``, `${desconhecidas.length} matrícula(s) da planilha não estão nesta escala e serão IGNORADAS:`, `   ${desconhecidas.slice(0,8).join(', ')}${desconhecidas.length>8?'...':''}`);
  if (codigosInvalidos.length) resumo.push(``, `Códigos não reconhecidos (serão ignorados):`, ...codigosInvalidos.map(x => `   ${x}`));
  if (problemas.length) {
    resumo.push(``, `${problemas.length} colaborador(es) ficarão fora das regras:`,
      ...problemas.slice(0, 12).map(x => `   ${x}`));
    if (problemas.length > 12) resumo.push(`   ...e mais ${problemas.length - 12}`);
    resumo.push(``, `Isso NÃO impede a importação — ajuste manual às vezes é necessário.`);
  }
  resumo.push(``, `Confirma?`);

  if (!confirm(resumo.join('\n'))) { escalaMsg('Importação cancelada — nada foi alterado.'); return; }

  // ── Gravação ────────────────────────────────────────────────────
  escalaMostrarLoading('Importando escala do Excel...');
  const agora = new Date();
  const autor = currentUserProfile?.id || currentUser?.id || null;
  const base = window._escalaBase, mes = window._escalaMes;

  try {
    const LOTE = 200;
    const payloads = aGravar.map(({ chave, status }) => {
      const [matricula, dia] = chave.split('|');
      return { base, mes, cenario: escalaCenario(), matricula, dia: Number(dia), status, origem: 'excel', updated_at: agora, updated_by: autor };
    });
    for (let i = 0; i < payloads.length; i += LOTE) {
      const { error } = await db.from('escala_dia').upsert(payloads.slice(i, i + LOTE), { onConflict: 'base,mes,cenario,matricula,dia' });
      if (error) throw new Error(error.message);
      escalaLoadingAtualiza(Math.min(i + LOTE, payloads.length), payloads.length + aApagar.length);
    }
    payloads.forEach(p => window._escalaDias.set(`${p.matricula}|${p.dia}`, p));

    for (let i = 0; i < aApagar.length; i += LOTE) {
      const bloco = aApagar.slice(i, i + LOTE);
      for (const chave of bloco) {
        const [matricula, dia] = chave.split('|');
        const { error } = await db.from('escala_dia').delete()
          .eq('base', base).eq('mes', mes).eq('cenario', escalaCenario()).eq('matricula', matricula).eq('dia', Number(dia));
        if (error) throw new Error(error.message);
        window._escalaDias.delete(chave);
      }
      escalaLoadingAtualiza(payloads.length + Math.min(i + LOTE, aApagar.length), payloads.length + aApagar.length);
    }

    escalaGradeAtualiza();
    escalaMsg(`Importado: ${aGravar.length} marcação(ões) gravadas, ${aApagar.length} apagadas.`,
      problemas.length ? 'aviso' : 'ok');
  } catch (err) {
    escalaGradeAtualiza();
    escalaMsg(escalaTraduzirErroBanco(err.message, 'Erro ao importar'), true);
  }
}

// Impressão: marca o body pra o @media print saber que é a Escala, deixa
// a grade abrir por inteiro (sem o scroll interno) e devolve tudo depois.
function escalaImprimir() {
  const wrap = document.getElementById('escala-grade-wrap');
  if (!wrap) return;
  const overflowAntes = wrap.style.overflow;
  const alturaAntes   = wrap.style.maxHeight;
  document.body.classList.add('escala-imprimindo');
  wrap.style.overflow = 'visible';
  wrap.style.maxHeight = 'none';

  const restaurar = () => {
    document.body.classList.remove('escala-imprimindo');
    wrap.style.overflow = overflowAntes;
    wrap.style.maxHeight = alturaAntes;
    window.removeEventListener('afterprint', restaurar);
  };
  window.addEventListener('afterprint', restaurar);
  setTimeout(() => window.print(), 60);
}

// O icone de estado (alerta ou confirmacao) e desenhado AQUI, uma vez so,
// em SVG. Antes cada chamada trazia um emoji colado no proprio texto
// ("✓ Horario salvo"), o que espalhava simbolo por dezenas de strings e
// obrigava a limpar com regex antes de reaproveitar o texto no indicador.
// ══════════════════════════════════════════════════════
// RECALCULAR SAÍDAS · FÉRIAS
// ══════════════════════════════════════════════════════

// Reescreve a Saída de todo mundo pela regra (entrada + jornada da CH +
// intervalo). Necessário porque o campo era editável e a base veio de
// importação com valores sem relação nenhuma com a entrada — e o
// auto-cálculo antigo só disparava quando a saída estava vazia, então
// nada disso se corrigia sozinho. Mostra o que vai mudar ANTES de gravar.
async function escalaRecalcularSaidas() {
  if (escalaVerificarTravada()) return;
  const colabs = window._escalaColabs || [];
  if (!colabs.length) { escalaMsg('Nenhum colaborador nessa escala.', true); return; }

  const [ano, mesNum] = window._escalaMes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();

  const mudancas = [];
  const semCH = [];
  for (const c of colabs) {
    const ch = window.eoColabs?.get(c.matricula)?.ch || c.ch_manual;
    const entrada = escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes);
    if (!entrada) continue;
    const nova = escalaSaidaCalculada(entrada, ch);
    if (!nova) { semCH.push(c); continue; }
    const horarioFixo = escalaPontoValeComoHorario()
      ? escalaHorarioFixoDoColab(c.matricula, ano, mesNum, diasNoMes) : null;
    const atual = c.saida_manual || (horarioFixo ? horarioFixo.split('-')[1] : null);
    if (atual !== nova) mudancas.push({ c, de: atual || '--:--', para: nova });
  }

  if (!mudancas.length) {
    escalaMsg(`Todas as saídas já batem com a regra${semCH.length?` (${semCH.length} sem CH conhecida foram ignorados)`:''}.`);
    return;
  }

  // Amostra no confirm: ver 3 exemplos concretos evita aplicar às cegas.
  const amostra = mudancas.slice(0, 3)
    .map(m => `  ${m.c.nome || m.c.matricula}: ${m.de} → ${m.para}`).join('\n');
  const resto = mudancas.length > 3 ? `\n  ...e mais ${mudancas.length - 3}` : '';
  const aviso = semCH.length ? `\n\n${semCH.length} colaborador(es) sem CH conhecida ficam de fora.` : '';
  if (!confirm(`Recalcular a saída de ${mudancas.length} colaborador(es)?\n\nRegra: entrada + jornada da CH + intervalo.\n\n${amostra}${resto}${aviso}`)) return;

  const LOTE = 200;
  for (let i = 0; i < mudancas.length; i += LOTE) {
    const linhas = mudancas.slice(i, i + LOTE).map(m => ({
      base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(),
      matricula: m.c.matricula, nome: m.c.nome, saida_manual: m.para,
    }));
    const { error } = await db.from('escala_colaborador').upsert(linhas, { onConflict: 'base,mes,cenario,matricula' });
    if (error) { escalaMsg(escalaTraduzirErroBanco(error.message, 'Erro ao recalcular saídas'), true); return; }
  }
  mudancas.forEach(m => { m.c.saida_manual = m.para; });
  escalaGradeAtualiza();
  escalaMsg(`${mudancas.length} saída(s) recalculada(s).`);
}

// Relê colaboradores_ferias do banco. O painel guarda esse dado em cache
// (window.eoFeriasAll) desde a primeira tela que o carregou, então férias
// lançadas pelo RH com o painel aberto só apareciam depois de um F5.
async function escalaRecarregarFerias() {
  escalaMostrarLoading('Recarregando férias do cadastro...');
  try {
    await escalaGarantirFerias(true);
    const total = (window.eoFeriasAll || []).length;
    const [ano, mesNum] = window._escalaMes.split('-').map(Number);
    const diasNoMes = new Date(ano, mesNum, 0).getDate();
    const noMes = (window._escalaColabs || []).filter(c => {
      for (let d = 1; d <= diasNoMes; d++) if (escalaEstaDeFerias(c.matricula, ano, mesNum, d)) return true;
      return false;
    }).length;
    escalaGradeAtualiza();
    escalaMsg(`Férias recarregadas: ${total} período(s) no cadastro, ${noMes} pessoa(s) com férias nesse mês.`);
  } catch (e) {
    // escalaMostrarLoading trocou o conteúdo da grade — precisa redesenhar
    // mesmo em caso de erro, senão a tela fica presa no "Recarregando...".
    escalaGradeAtualiza();
    escalaMsg('Erro ao recarregar férias: ' + e.message, true);
  }
}

// Exceção de férias: marca "trabalha mesmo constando férias" nos dias do
// mês em que o cadastro do RH diz férias. Não mexe em colaboradores_ferias
// — se o lançamento foi errado, quem corrige na origem é o RH; a escala só
// não pode ficar parada esperando isso.
async function escalaRemoverFeriasDoMes(matricula) {
  if (escalaVerificarTravada()) return;
  const [ano, mesNum] = window._escalaMes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();
  const c = (window._escalaColabs || []).find(x => x.matricula === matricula);

  const dias = [];
  for (let d = 1; d <= diasNoMes; d++) if (escalaEstaDeFerias(matricula, ano, mesNum, d)) dias.push(d);
  if (!dias.length) { escalaMsg(`${c?.nome || matricula} não está de férias nesse mês.`, true); return; }

  if (!confirm(`Marcar ${c?.nome || matricula} como TRABALHANDO nos ${dias.length} dia(s) que constam como férias nesse mês?\n\nO cadastro de férias do RH NÃO é alterado — a exceção vale só para esta escala. Se as férias foram lançadas por engano, peça a correção ao RH também.`)) return;

  const agora = new Date();
  const autor = currentUserProfile?.id || currentUser?.id || null;
  const payloads = dias.map(dia => ({
    base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(), matricula, dia,
    status: 'T', origem: 'excecao_ferias', updated_at: agora, updated_by: autor,
  }));
  const { error } = await db.from('escala_dia').upsert(payloads, { onConflict: 'base,mes,cenario,matricula,dia' });
  if (error) { escalaMsg(escalaTraduzirErroBanco(error.message, 'Erro ao salvar a exceção de férias'), true); return; }
  payloads.forEach(p => window._escalaDias.set(`${p.matricula}|${p.dia}`, p));
  escalaGradeAtualiza();
  escalaMsg(`${dias.length} dia(s) de férias ignorados nesta escala para ${c?.nome || matricula}. O RH segue com o período cadastrado.`);
}

// Desfaz a exceção acima — as férias do cadastro voltam a valer.
async function escalaRestaurarFeriasDoMes(matricula) {
  if (escalaVerificarTravada()) return;
  const chaves = [...window._escalaDias.entries()]
    .filter(([k, v]) => k.startsWith(matricula + '|') && v.status === 'T')
    .map(([k]) => k);
  if (!chaves.length) { escalaMsg('Não há exceção de férias pra esse colaborador nesse mês.', true); return; }

  const { error } = await db.from('escala_dia').delete()
    .eq('base', window._escalaBase).eq('mes', window._escalaMes).eq('cenario', escalaCenario())
    .eq('matricula', matricula).eq('status', 'T');
  if (error) { escalaMsg('Erro ao desfazer: ' + error.message, true); return; }
  chaves.forEach(k => window._escalaDias.delete(k));
  escalaGradeAtualiza();
  escalaMsg('Férias do cadastro voltaram a valer para esse colaborador.');
}

// ══════════════════════════════════════════════════════
// CADASTRO MANUAL DE COLABORADOR
// ══════════════════════════════════════════════════════

function escalaToggleFormManual() {
  const form = document.getElementById('escala-form-manual');
  if (!form) return;
  const abrindo = form.style.display === 'none';
  form.style.display = abrindo ? 'block' : 'none';
  if (abrindo) {
    document.getElementById('escala-man-mat')?.focus();
    // A saída acompanha a entrada em tempo real, com a mesma regra da
    // grade — quem cadastra já vê o horário que vai valer.
    const recalc = () => {
      const el = document.getElementById('escala-man-saida');
      if (!el) return;
      const saida = escalaSaidaCalculada(
        document.getElementById('escala-man-entrada')?.value,
        document.getElementById('escala-man-ch')?.value);
      el.textContent = saida || '--:--';
      el.style.color = saida ? 'var(--text-secondary)' : 'var(--text-muted)';
    };
    document.getElementById('escala-man-entrada')?.addEventListener('input', recalc);
    document.getElementById('escala-man-ch')?.addEventListener('change', recalc);
  }
}

async function escalaSalvarColabManual() {
  if (escalaVerificarTravada()) return;
  const val = (id) => String(document.getElementById(`escala-man-${id}`)?.value || '').trim();
  const matricula = val('mat'), nome = val('nome'), funcao = val('funcao');
  const ch = val('ch'), entrada = val('entrada');

  if (!matricula) { escalaMsg('Informe a matrícula.', true); return; }
  if (!nome)      { escalaMsg('Informe o nome completo.', true); return; }
  if (!funcao)    { escalaMsg('Informe a função — é ela que define o grupo na grade.', true); return; }
  if (!ch)        { escalaMsg('A CH é obrigatória: é ela que calcula a meta de folgas e a saída.', true); return; }
  if ((window._escalaColabs||[]).some(c => c.matricula === matricula)) {
    escalaMsg('Essa matrícula já está nessa escala.', true); return;
  }
  if (window.eoColabs?.has(matricula)) {
    escalaMsg(`Matrícula ${matricula} já existe no cadastro do RH — digite ela no campo "+ matrícula" em vez de cadastrar manualmente.`, true);
    return;
  }
  if (entrada && !/^\d{2}:\d{2}$/.test(entrada)) { escalaMsg('Entrada precisa estar no formato HH:MM.', true); return; }

  const linha = {
    base: window._escalaBase, mes: window._escalaMes, cenario: escalaCenario(), matricula, nome,
    funcao_manual: funcao, ch_manual: ch, fora_cadastro: true,
    entrada_manual: entrada || null,
    saida_manual: entrada ? escalaSaidaCalculada(entrada, ch) : null,
  };
  const { error } = await db.from('escala_colaborador').upsert(linha, { onConflict: 'base,mes,cenario,matricula' });
  if (error) { escalaMsg(escalaTraduzirErroBanco(error.message, 'Erro ao cadastrar'), true); return; }

  // Espelha no cache de cadastro pra Função e CH aparecerem na grade sem
  // recarregar — a fonte da verdade continua sendo o RH pra quem existe lá.
  if (window.eoColabs) window.eoColabs.set(matricula, { nome, funcao, ch, station: window._escalaBase, fora_cadastro: true });
  (window._escalaColabs = window._escalaColabs || []).push(linha);

  ['mat','nome','funcao','entrada'].forEach(id => { const el = document.getElementById(`escala-man-${id}`); if (el) el.value = ''; });
  const selCh = document.getElementById('escala-man-ch'); if (selCh) selCh.value = '';
  escalaGradeAtualiza();
  escalaMsg(`${nome} adicionado fora do cadastro do RH — precisa ser regularizado no sistema.`);
}

// Quantos estão na escala sem existir no cadastro do RH. Vai no rodapé pra
// que ninguém esqueça que existe gente pendente de regularização.
function escalaContarForaCadastro() {
  return (window._escalaColabs || []).filter(c => c.fora_cadastro).length;
}

// ══════════════════════════════════════════════════════
// FILTRO POR SITUAÇÃO
// ══════════════════════════════════════════════════════

function escalaSetFiltroSituacao(valor) {
  window._escalaFiltroSituacao = valor || 'todos';
  escalaGradeAtualiza();

  if (valor === 'ferias') {
    // Filtro de férias vazio quase sempre significa cadastro não importado
    // pro mês, não escala errada. Diz isso na hora, em vez de deixar a
    // pessoa achando que a tela quebrou.
    const total = (window.eoFeriasAll || []).length;
    const visiveis = document.querySelectorAll('#escala-grade-wrap tbody tr[data-mat]').length;
    if (!visiveis) {
      escalaMsg(total
        ? `Ninguém dessa base está de férias em ${window._escalaMes}. O cadastro tem ${total} período(s), mas nenhum cruza esse mês.`
        : 'O cadastro de férias está vazio — nenhum período foi importado ainda. Use "Recarregar férias do sistema" no menu Mais ações; se continuar zerado, o arquivo de férias precisa ser subido em Admin.', true);
    } else {
      escalaMsg(`${visiveis} colaborador(es) com férias nesse mês.`);
    }
  }
}

function escalaAplicarFiltroSituacao(colabs, ano, mesNum, diasNoMes) {
  const filtro = window._escalaFiltroSituacao || 'todos';
  if (filtro === 'todos') return colabs;

  const deFerias = (c) => {
    for (let d = 1; d <= diasNoMes; d++) if (escalaEstaDeFerias(c.matricula, ano, mesNum, d)) return true;
    return false;
  };
  const folgasDe = (c) => escalaConteudoDoMes(c, ano, mesNum, diasNoMes)
    .filter(i => i.status === 'F' || i.status === 'FA').length;
  const metaDe = (c) => escalaMetaFolgasDoColab(
    window.eoColabs?.get(c.matricula)?.ch || c.ch_manual, diasNoMes, ano, mesNum);

  switch (filtro) {
    case 'ferias':        return colabs.filter(deFerias);
    case 'sem_ferias':    return colabs.filter(c => !deFerias(c));
    case 'sem_folgas':    return colabs.filter(c => folgasDe(c) === 0);
    case 'meta_aberta':   return colabs.filter(c => folgasDe(c) < metaDe(c));
    case 'fora_cadastro': return colabs.filter(c => c.fora_cadastro);
    // Pra distribuir a FA com justiça: quem ainda não teve entra primeiro.
    case 'fa_mes_anterior': return colabs.filter(c => escalaTeveConjugadaNoMesAnterior(c.matricula));
    case 'sem_fa_anterior':  return colabs.filter(c => !escalaTeveConjugadaNoMesAnterior(c.matricula));
    default:              return colabs;
  }
}

// ══════════════════════════════════════════════════════
// FILTRO POR SITUAÇÃO
// ══════════════════════════════════════════════════════

const ESCALA_FILTROS_SITUACAO = [
  { valor: 'todos',         label: 'Todos' },
  { valor: 'ferias',        label: 'Só de férias no mês' },
  { valor: 'sem_ferias',    label: 'Sem férias no mês' },
  { valor: 'sem_folgas',    label: 'Sem folga marcada' },
  { valor: 'meta_aberta',   label: 'Abaixo da meta de folgas' },
  { valor: 'fora_cadastro', label: 'Fora do cadastro do RH' },
  { valor: 'fa_mes_anterior', label: 'Teve folga conjugada no mês anterior' },
  { valor: 'sem_fa_anterior',  label: 'Não teve folga conjugada no mês anterior' },
];

// Filtra a lista antes de agrupar. Fica fora do agrupamento de propósito:
// assim os sub-blocos e as contagens por dia já refletem só quem passou no
// filtro, em vez de mostrar cabeçalho de turno vazio.
function escalaAplicarFiltroSituacao(colabs, ano, mesNum, diasNoMes) {
  const filtro = window._escalaFiltroSituacao || 'todos';
  if (filtro === 'todos') return colabs;

  const temFerias = (c) => {
    for (let d = 1; d <= diasNoMes; d++) if (escalaEstaDeFerias(c.matricula, ano, mesNum, d)) return true;
    return false;
  };
  const folgasDe = (c) => escalaConteudoDoMes(c, ano, mesNum, diasNoMes)
    .filter(i => i.status === 'F' || i.status === 'FA').length;
  const metaDe = (c) => escalaMetaFolgasDoColab(
    window.eoColabs?.get(c.matricula)?.ch || c.ch_manual, diasNoMes, ano, mesNum);

  switch (filtro) {
    case 'ferias':        return colabs.filter(temFerias);
    case 'sem_ferias':    return colabs.filter(c => !temFerias(c));
    case 'sem_folgas':    return colabs.filter(c => folgasDe(c) === 0);
    case 'meta_aberta':   return colabs.filter(c => folgasDe(c) < metaDe(c));
    case 'fora_cadastro': return colabs.filter(c => c.fora_cadastro);
    // Pra distribuir a FA com justiça: quem ainda não teve entra primeiro.
    case 'fa_mes_anterior': return colabs.filter(c => escalaTeveConjugadaNoMesAnterior(c.matricula));
    case 'sem_fa_anterior':  return colabs.filter(c => !escalaTeveConjugadaNoMesAnterior(c.matricula));
    default:              return colabs;
  }
}

/* ══════════════════════════════════════════════════════
   FILTRO POR DIA — quem trabalha e quem folga numa data

   A escala pronta responde bem à pergunta do mês: cada linha é uma
   pessoa, cada coluna um dia. A pergunta do DIA — "quem está de folga
   na sexta?", "quem vai estar no posto no dia 25?" — exige ler uma
   coluna inteira de cima a baixo, pulando as linhas de resumo, em 31
   colunas de 26px. É a pergunta que o supervisor faz todo dia, e era a
   mais difícil de responder nesta tela.

   Aqui ela vira uma escolha e um clique: o dia no seletor, e então
   TRABALHANDO ou FOLGA. A lista abaixo passa a ser só quem se encaixa.

   Duas decisões que valem registro:

   — O critério de "trabalhando" é o MESMO da contagem que já existe na
     grade (ESCALA_STATUS_AUSENTE): quem não tem marcação de ausência
     naquele dia. Se fosse outro, a lista filtrada e o número no rodapé
     do grupo discordariam, e não haveria como saber qual está certo.

   — O filtro não sobrevive a recarregar a página nem à troca de mês.
     Filtro que volta sozinho esconde gente de quem não pediu, e numa
     escala isso é pessoa esquecida.
   ══════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════
   AS SEMANAS NA GRADE

   O 5x2 é uma regra por SEMANA de segunda a domingo: duas folgas em
   cada uma. A grade, porém, é um corredor de 31 colunas iguais — para
   conferir a regra era preciso contar F de sete em sete, no olho,
   pessoa por pessoa, e é a conferência que mais se faz e mais erra.

   Duas marcas resolvem: um filete vertical onde a semana vira, e uma
   coluna com a cota de cada semana da pessoa, em vermelho quando foge.
   A semana que atravessa a virada do mês fica neutra: metade dela
   pertence ao mês vizinho e cobrar dois ali seria cobrar o impossível.
   ══════════════════════════════════════════════════════ */
function escalaSemanasDoMes(ano, mesNum, diasNoMes) {
  const semanas = [];
  let ini = 1;
  for (let d = 1; d <= diasNoMes; d++) {
    const dow = new Date(ano, mesNum - 1, d).getDay();
    if (dow === 0 || d === diasNoMes) {            // domingo fecha a semana
      semanas.push({ ini, fim: d, completa: dow === 0 && (d - ini) === 6 });
      ini = d + 1;
    }
  }
  return semanas;
}

/* O ÚLTIMO dia de cada semana — o domingo —, que é onde o filete é
   desenhado.

   Parece detalhe e não é: na grade, cada célula desenha só a borda da
   direita e a de baixo (com `!important`, para a malha não sair com
   2px em cada linha interna). Uma borda à esquerda da segunda-feira
   seria apagada por essa regra sem deixar rastro. O domingo do fim do
   mês fica de fora: ali quem separa é a borda da tabela. */
function escalaDiasDeFimDeSemana(ano, mesNum, diasNoMes) {
  const fim = new Set();
  for (const s of escalaSemanasDoMes(ano, mesNum, diasNoMes)) if (s.fim < diasNoMes) fim.add(s.fim);
  return fim;
}

function escalaCotaSemanal() {
  return (typeof escalaRegimeFolgas === 'function' && escalaRegimeFolgas() === '6x1') ? 1 : 2;
}

function escalaFiltroDia() {
  if (!window._escalaFiltroDia) window._escalaFiltroDia = { dia: null, modo: null };
  return window._escalaFiltroDia;
}

function escalaFiltroDiaAtivo() {
  const f = escalaFiltroDia();
  return !!(f.dia && f.modo);
}

/* Trabalhando é o complemento de ausente, e ausente é o que a legenda
   da escala define — férias, folga, curso, afastamento, compensação. */
function escalaEstadoNoDia(c, dia, ano, mesNum, diasNoMes) {
  const conteudo = escalaConteudoDoMes(c, ano, mesNum, diasNoMes);
  const item = conteudo[dia - 1];
  const st = (item && item.status) || '';
  if (st === 'F' || st === 'FA') return 'folga';
  return ESCALA_STATUS_AUSENTE.has(st) ? 'ausente' : 'trabalhando';
}

function escalaAplicarFiltroDia(colabs, ano, mesNum, diasNoMes) {
  const f = escalaFiltroDia();
  if (!f.dia || !f.modo || f.dia > diasNoMes) return colabs;
  return colabs.filter((c) => escalaEstadoNoDia(c, f.dia, ano, mesNum, diasNoMes) === f.modo);
}

function escalaSetFiltroDiaDia(valor) {
  const f = escalaFiltroDia();
  f.dia = Number(valor) || null;
  if (!f.dia) f.modo = null;
  escalaGradeAtualiza();
  escalaPintarFiltroDia();
  if (f.modo) escalaAvisarFiltroDia();
  else escalaMsg(f.dia ? `Dia ${f.dia} escolhido — clique em Trabalhando ou Folga para filtrar.` : '');
}

function escalaSetFiltroDiaModo(modo) {
  const f = escalaFiltroDia();
  if (!f.dia) { escalaMsg('Escolha o dia antes — o filtro é sempre de um dia só.', true); return; }
  /* Clicar de novo no botão aceso desliga o filtro: é o caminho de
     volta mais curto, e sem ele a pessoa precisa procurar onde desfaz. */
  f.modo = f.modo === modo ? null : modo;
  escalaGradeAtualiza();
  escalaPintarFiltroDia();
  if (f.modo) escalaAvisarFiltroDia();
  else escalaMsg('Filtro por dia desligado — a escala inteira voltou.');
}

function escalaLimparFiltroDia(semRedesenhar) {
  window._escalaFiltroDia = { dia: null, modo: null };
  if (semRedesenhar) return;
  escalaGradeAtualiza();
  escalaPintarFiltroDia();
  escalaMsg('Filtro por dia desligado — a escala inteira voltou.');
}

/* Quantos ficaram, e quantos estão do outro lado. O segundo número é o
   que dá sentido ao primeiro: "7 de folga" não diz nada sozinho; "7 de
   folga e 23 no posto" é a leitura do dia. */
function escalaAvisarFiltroDia() {
  const f = escalaFiltroDia();
  if (!f.dia || !f.modo || !window._escalaMes) return;
  const [ano, mesNum] = String(window._escalaMes).split('-').map(Number);
  const D = new Date(ano, mesNum, 0).getDate();
  let trabalhando = 0, folga = 0, ausentes = 0;
  for (const c of (window._escalaColabs || [])) {
    const e = escalaEstadoNoDia(c, f.dia, ano, mesNum, D);
    if (e === 'folga') folga++; else if (e === 'trabalhando') trabalhando++; else ausentes++;
  }
  const diaSemana = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][new Date(ano, mesNum - 1, f.dia).getDay()];
  const quantos = f.modo === 'folga' ? folga : trabalhando;
  escalaMsg(`Dia ${f.dia} (${diaSemana}) · ${f.modo === 'folga' ? 'de folga' : 'trabalhando'}: ${quantos} colaborador(es).`
    + ` No dia: ${trabalhando} no posto, ${folga} de folga`
    + (ausentes ? `, ${ausentes} em férias, curso ou afastamento` : '') + '.', quantos === 0);
}

/* O seletor e os dois botões. Ficam junto dos outros filtros da gaveta
   de ferramentas: filtro que mora longe dos outros é filtro que a
   pessoa esquece que ligou. */
function escalaFiltroDiaHTML(ano, mesNum, diasNoMes) {
  const f = escalaFiltroDia();
  const DOW = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const dias = [];
  for (let d = 1; d <= diasNoMes; d++) {
    dias.push(`<option value="${d}" ${f.dia === d ? 'selected' : ''}>${d} · ${DOW[new Date(ano, mesNum - 1, d).getDay()]}</option>`);
  }
  const btn = (modo, rotulo) => `<button type="button" data-modo="${modo}"
    class="escala-dia-btn${f.modo === modo ? ' ativo' : ''}"
    onclick="escalaSetFiltroDiaModo('${modo}')"
    ${f.dia ? '' : 'disabled title="Escolha o dia primeiro"'}>${rotulo}</button>`;
  return `<div class="escala-dia-filtro">
      <label style="font-size:10.5px;color:var(--text-muted);display:block;margin-bottom:3px">Filtrar por dia</label>
      <div class="escala-dia-linha">
        <select class="adh-month-select escala-dia-select" onchange="escalaSetFiltroDiaDia(this.value)"
          title="Escolha um dia do mês e veja só quem trabalha ou só quem folga nele">
          <option value="">Todos os dias</option>
          ${dias.join('')}
        </select>
        ${btn('trabalhando', 'Trabalhando')}${btn('folga', 'Folga')}
      </div>
    </div>`;
}

/* Os botões precisam acender sozinhos.

   A grade se redesenha a cada mudança, mas a gaveta de ferramentas
   não — ela é montada uma vez e fica aberta. Sem isto, clicar em FOLGA
   filtrava a escala e o botão continuava apagado: a pessoa clica de
   novo, desliga o filtro sem querer, e conclui que o controle não
   funciona. */
function escalaPintarFiltroDia() {
  const box = document.querySelector('.escala-dia-filtro');
  if (!box) return;
  const f = escalaFiltroDia();
  const sel = box.querySelector('select');
  if (sel) sel.value = f.dia ? String(f.dia) : '';
  box.querySelectorAll('.escala-dia-btn').forEach((b) => {
    b.classList.toggle('ativo', !!f.modo && b.dataset.modo === f.modo);
    b.disabled = !f.dia;
    if (!f.dia) b.title = 'Escolha o dia primeiro'; else b.removeAttribute('title');
  });
}

function escalaSetFiltroSituacao(valor) {
  window._escalaFiltroSituacao = valor || 'todos';
  try { localStorage.setItem('gde_escala_filtro_situacao', window._escalaFiltroSituacao); } catch (_) {}
  escalaGradeAtualiza();

  // Filtro que não acha ninguém é indistinguível de tela quebrada — a
  // mensagem diz o que foi procurado e, no caso de férias, quantos
  // períodos existem no cadastro (a causa mais comum é o arquivo do mês
  // ainda não ter sido subido).
  const achados = document.querySelectorAll('#escala-grade-wrap tbody tr[data-mat]').length;
  const rotulo = (ESCALA_FILTROS_SITUACAO.find(f => f.valor === window._escalaFiltroSituacao) || {}).label || '';
  if (window._escalaFiltroSituacao === 'todos') { escalaMsg(''); return; }
  if (achados) { escalaMsg(`${rotulo}: ${achados} colaborador(es).`); return; }

  if (window._escalaFiltroSituacao === 'ferias') {
    const periodos = (window.eoFeriasAll || []).length;
    escalaMsg(periodos
      ? `Ninguém de férias nesse mês. O cadastro tem ${periodos} período(s), mas nenhum cruza ${window._escalaMes}. Se o arquivo do mês ainda não subiu, use "Recarregar férias do sistema" depois de importar.`
      : 'Nenhum período de férias carregado. Importe o arquivo de férias no Staff e use "Recarregar férias do sistema".', true);
    return;
  }
  escalaMsg(`${rotulo}: ninguém nessa situação.`);
}

// Diagnóstico de férias. Existe porque "não aparece férias" tem umas seis
// causas possíveis (arquivo não subiu, data em formato diferente, matrícula
// com zero à esquerda, período de outra base, paginação perdendo linha) e
// sem enxergar o dado bruto vira adivinhação.
function escalaDiagnosticoFerias() {
  const [ano, mesNum] = window._escalaMes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();
  const primeiro = `${ano}-${String(mesNum).padStart(2,'0')}-01`;
  const ultimo   = `${ano}-${String(mesNum).padStart(2,'0')}-${String(diasNoMes).padStart(2,'0')}`;

  const todos = window.eoFeriasAll || [];
  const naEscala = new Set((window._escalaColabs || []).map(c => escalaNormMatricula(c.matricula)));

  const linhas = todos.map(r => ({
    mat: escalaNormMatricula(r.matricula), nome: r.nome, filial: r.filial,
    ini: escalaNormData(r.data_inicio), fim: escalaNormData(r.data_fim),
    iniBruto: r.data_inicio, fimBruto: r.data_fim,
  }));

  const dataInvalida = linhas.filter(r => !r.ini || !r.fim);
  const cruzamMes    = linhas.filter(r => r.ini && r.fim && r.ini <= ultimo && r.fim >= primeiro);
  const noMesEnaEscala = cruzamMes.filter(r => naEscala.has(r.mat));
  const noMesForaEscala = cruzamMes.filter(r => !naEscala.has(r.mat));
  const filiais = [...new Set(cruzamMes.map(r => r.filial).filter(Boolean))];

  const amostra = (lista, n) => lista.slice(0, n)
    .map(r => `   ${r.mat} ${String(r.nome||'').slice(0,26).padEnd(26)} ${r.ini||'?'} → ${r.fim||'?'}${r.filial?`  [${r.filial}]`:''}`).join('\n');

  const partes = [
    `DIAGNÓSTICO DE FÉRIAS — ${window._escalaBase} · ${window._escalaMes}`,
    ``,
    `Períodos carregados do cadastro: ${todos.length}`,
    `Períodos que cruzam ${primeiro} a ${ultimo}: ${cruzamMes.length}`,
    `  · de gente que está nesta escala: ${noMesEnaEscala.length}`,
    `  · de gente que NÃO está nesta escala: ${noMesForaEscala.length}`,
    `Datas em formato não reconhecido: ${dataInvalida.length}`,
    filiais.length ? `Filiais nos períodos do mês: ${filiais.join(', ')}` : '',
  ].filter(Boolean);

  if (noMesEnaEscala.length) partes.push(``, `Aparecem na grade (${Math.min(8, noMesEnaEscala.length)} de ${noMesEnaEscala.length}):`, amostra(noMesEnaEscala, 8));
  if (noMesForaEscala.length) partes.push(``, `NÃO aparecem: a matrícula não está nesta escala (${Math.min(5, noMesForaEscala.length)} de ${noMesForaEscala.length}):`, amostra(noMesForaEscala, 5));
  if (dataInvalida.length) partes.push(``, `Datas ilegíveis — o import precisa ser refeito (${Math.min(5, dataInvalida.length)} de ${dataInvalida.length}):`,
    dataInvalida.slice(0,5).map(r => `   ${r.mat}: início="${r.iniBruto}" fim="${r.fimBruto}"`).join('\n'));

  if (!cruzamMes.length) {
    partes.push(``, todos.length
      ? `NENHUM período cruza esse mês. O cadastro tem ${todos.length} período(s), mas todos ficam fora de ${primeiro}–${ultimo}. O arquivo de férias desse mês provavelmente ainda não foi importado no Staff.`
      : `Nenhum período carregado. Importe o arquivo de férias no Staff e volte aqui.`);
    const proximos = linhas.filter(r => r.fim).sort((a,b) => b.fim.localeCompare(a.fim)).slice(0, 5);
    if (proximos.length) partes.push(``, `Períodos mais recentes que existem no cadastro:`, amostra(proximos, 5));
  }

  console.log(partes.join('\n'));
  alert(partes.join('\n') + `\n\n(o mesmo texto foi impresso no console do navegador, F12)`);
}

// Garante o histórico COMPLETO de férias, sem depender de quem carregou
// primeiro. Existiam dois caminhos enchendo esse cache — adminAutoLoadFiles()
// (disparado por setTimeout de 500ms, sem await) e hcEnsureData() (chamado
// pela própria tela) — e quem terminasse por último ganhava. Como o do Admin
// preenchia só window.eoFerias (UM período por matrícula, o de data_fim mais
// tarde), o resultado dependia de corrida: em uma sessão as férias apareciam,
// na seguinte não, e sempre sobrava só o período mais recente de cada pessoa.
// Aqui a Escala carrega por conta própria e só aceita seguir com a lista
// completa.
async function escalaGarantirFerias(forcar) {
  if (!forcar && Array.isArray(window.eoFeriasAll) && window.eoFeriasAll.length) return window.eoFeriasAll;
  try {
    const dados = await dbFetchAll('colaboradores_ferias',
      'matricula,nome,cargo,filial,data_inicio,data_fim,dias', 'matricula');
    window.eoFeriasAll = dados || [];
    // Reconstrói o mapa resumido a partir da MESMA fonte, pra não ficarem
    // divergentes entre si.
    const porMat = new Map();
    for (const r of window.eoFeriasAll) {
      const prev = porMat.get(r.matricula);
      if (!prev || String(r.data_fim||'') > String(prev.data_fim||'')) porMat.set(r.matricula, r);
    }
    window.eoFerias = porMat;
  } catch (e) {
    console.warn('[escala] férias:', e.message);
    window.eoFeriasAll = window.eoFeriasAll || [];
  }
  return window.eoFeriasAll;
}

// Resumo no console a cada abertura da grade. Sem isso, "as férias não
// aparecem" obriga a abrir o menu e clicar em diagnóstico — e a informação
// que responde a pergunta já está disponível de graça no carregamento.
function escalaLogFerias(ano, mesNum, diasNoMes) {
  const primeiro = `${ano}-${String(mesNum).padStart(2,'0')}-01`;
  const ultimo   = `${ano}-${String(mesNum).padStart(2,'0')}-${String(diasNoMes).padStart(2,'0')}`;
  const todos = window.eoFeriasAll || [];
  const naEscala = new Set((window._escalaColabs || []).map(c => escalaNormMatricula(c.matricula)));
  let cruzam = 0, cruzamNaEscala = 0, ilegiveis = 0;
  for (const r of todos) {
    const ini = escalaNormData(r.data_inicio), fim = escalaNormData(r.data_fim);
    if (!ini || !fim) { ilegiveis++; continue; }
    if (ini <= ultimo && fim >= primeiro) {
      cruzam++;
      if (naEscala.has(escalaNormMatricula(r.matricula))) cruzamNaEscala++;
    }
  }
  const ignorados = window._escalaDiasIgnorados || [];
  console.log(`[escala/férias] ${window._escalaBase} ${window._escalaMes} — ${todos.length} período(s) carregados · ${cruzam} cruzam o mês · ${cruzamNaEscala} de gente nesta escala${ilegiveis?` · ${ilegiveis} com data ilegível`:''}`);
  if (ignorados.length) {
    const valores = [...new Set(ignorados.map(i => JSON.stringify(i.status)))].slice(0, 5).join(', ');
    console.warn(`[escala/dias] ${ignorados.length} registro(s) de escala_dia com status nao reconhecido foram ignorados (valores: ${valores}). Antes eles apagavam o L das ferias.`);
  }
  if (todos.length && !cruzam) {
    console.warn(`[escala/férias] Nenhum período cruza ${primeiro}–${ultimo}. Use "Mais ações → Diagnosticar férias do mês" pra ver o que existe no cadastro.`);
  }
  return { total: todos.length, cruzam, cruzamNaEscala, ilegiveis };
}

// `nivel` aceita: 'ok' (ou false), 'aviso', 'erro' (ou true).
// A distinção importa: "salvei, mas confira X" e "não consegui salvar" são
// coisas diferentes, e mostrar as duas em vermelho fazia o usuário achar
// que a marcação tinha falhado quando ela tinha sido gravada.
function escalaMsg(texto, nivel) {
  const grau = nivel === true ? 'erro' : nivel === false || nivel == null ? 'ok' : String(nivel);
  const erro = grau === 'erro';
  const aviso = grau === 'aviso';
  const limpo = String(texto || '').replace(/^[\u2713\u26a0\u2714\u2717]\s*/, '');
  const icone = limpo ? escalaIconeSolto(erro || aviso ? 'alert' : 'check', 12) : '';
  const cor = erro ? '#fc8181' : aviso ? '#f6ad55' : '#5fa87a';

  const el = document.getElementById('escala-status-msg');
  if (el) el.innerHTML = limpo
    ? `<span style="color:${cor};display:inline-flex;align-items:center;gap:6px">${icone}${limpo}</span>`
    : '';

  const ind = document.getElementById('escala-save-indicator');
  if (ind && limpo) {
    if (erro) {
      ind.innerHTML = `<span style="color:#fc8181;display:inline-flex;align-items:center;gap:6px">${escalaIconeSolto('alert', 12)}${limpo}</span>`;
    } else if (aviso) {
      // Aviso ainda significa SALVO — o indicador do cabeçalho registra a
      // hora normalmente, só com a cor de atenção.
      const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      ind.innerHTML = `<span style="color:#f6ad55;display:inline-flex;align-items:center;gap:6px">${escalaIconeSolto('check', 12)}Salvo às ${hora} — com aviso</span>`;
    } else {
      const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      ind.innerHTML = `<span style="color:#5fa87a;display:inline-flex;align-items:center;gap:6px">${escalaIconeSolto('check', 12)}Salvo às ${hora}</span>`;
    }
  }
}

async function escalaAdicionarFeriado() {
  if (escalaVerificarTravada()) return;
  const base = window._escalaBase;
  const dataStr = prompt(`Data do feriado estadual/municipal de ${base} (formato DD/MM/AAAA):`);
  if (!dataStr) return;
  const partes = dataStr.trim().split('/');
  if (partes.length !== 3) { alert('Data inválida. Use o formato DD/MM/AAAA.'); return; }
  const [dd, mm, yyyy] = partes;
  const dataISO = `${yyyy}-${mm.padStart(2,'0')}-${dd.padStart(2,'0')}`;
  const nome = prompt('Nome do feriado (ex: Aniversário da cidade):');
  if (!nome) return;
  const tipo = confirm('É feriado ESTADUAL? (Cancelar = municipal)') ? 'estadual' : 'municipal';

  const { error } = await db.from('escala_feriado').upsert(
    { base, data: dataISO, nome, tipo }, { onConflict: 'base,data' }
  );
  if (error) { escalaMsg('Erro ao salvar feriado: ' + error.message, true); return; }
  escalaMsg(`Feriado "${nome}" adicionado em ${dataStr} pra ${base}.`);
  escalaRenderGrade(document.getElementById('page-content'));
}

// ══════════════════════════════════════════════════════
// PASSADA DE MELHORIA DA DISTRIBUIÇÃO
// ══════════════════════════════════════════════════════

// Tenta mover cada folga recém-gerada para um dia melhor, medindo pelo
// PIOR dia do grupo+turno (a folga mais apertada da cobertura). Só aceita
// a troca se o pior dia melhorar de verdade — assim a passada nunca piora
// o resultado, e para sozinha quando não há mais ganho.
//
// Repete no máximo algumas rodadas: é busca local, não otimização exata.
// A garantia que importa (6x1 e nunca 2 folgas coladas) continua vindo do
// laço principal; aqui as trocas são checadas contra as mesmas regras.
function escalaMelhorarDistribuicao(inserts, colabs, ano, mesNum, diasNoMes, escalaDiasCalc, modelo, maxRodadas) {
  const rodadas = maxRodadas || 8;
  let movidas = 0;

  const chaveDe = (c) => escalaChaveCobertura(c, ano, mesNum, diasNoMes);

  // ── Estado incremental ────────────────────────────────────────────
  // Mover uma folga do dia A pro dia B só muda dois números do grupo:
  // disponíveis[A] sobe 1, disponíveis[B] desce 1. Guardando esse vetor,
  // o custo de cada candidato sai em tempo constante — sem isso seriam
  // centenas de milhares de varreduras do mês e a tela travaria.
  const disponiveis = new Map(); // chave -> array por dia
  for (const [chave, g] of modelo.grupos) {
    const arr = new Array(diasNoMes);
    for (let d = 1; d <= diasNoMes; d++) {
      arr[d-1] = escalaDisponiveisNoDia(g.membros, d, ano, mesNum, escalaDiasCalc);
    }
    disponiveis.set(chave, arr);
  }

  // Alvo por dia = efetivo sustentável do grupo modulado pela demanda.
  // O piso (modelo.piso) continua sendo o limite que não se cruza; o alvo
  // é onde a cobertura DEVERIA ficar.
  const alvo = new Map();
  for (const [chave, g] of modelo.grupos) {
    const somaMetas = g.somaMetas;
    const base = g.membros.length - (somaMetas / diasNoMes);
    const picoMedio = modelo.picos.reduce((a, b) => a + b, 0) / diasNoMes;
    const arr = new Array(diasNoMes);
    for (let d = 1; d <= diasNoMes; d++) {
      arr[d-1] = base * escalaRelativoDemanda(modelo.picos[d-1], picoMedio);
    }
    alvo.set(chave, arr);
  }

  // Custo de cobertura de um dia: desvio ao quadrado em relação ao alvo.
  // Elevar ao quadrado é o que faz a otimização ESPALHAR: dois dias com
  // desvio 1 custam menos que um dia com desvio 2. O critério anterior
  // olhava só o pior dia e parava assim que ele não melhorava mais — por
  // isso sobravam dias com 20 pessoas ao lado de dias com 15.
  const custoDia = (chave, dia, valor) => {
    const a = alvo.get(chave)[dia-1];
    const piso = modelo.piso.get(chave)?.[dia-1] ?? 0;
    let c = (valor - a) ** 2;
    // Furar o piso é muito pior que ficar acima do alvo.
    if (valor < piso) c += 25 * (piso - valor) ** 2;
    return c;
  };

  // ── Regularidade do intervalo entre folgas ────────────────────────
  // Sem isso a escala fica com folga em dia 5, 6 e depois só no 19 — cada
  // pessoa vira um sorteio. O intervalo ideal é o mês dividido pelo número
  // de folgas da pessoa; desvios grandes pesam.
  const folgasDoColabCache = new Map();
  const folgasOrdenadas = (c) => {
    const chave = c.matricula;
    if (!folgasDoColabCache.has(chave)) {
      folgasDoColabCache.set(chave,
        [...escalaFolgasDoColab(c, ano, mesNum, diasNoMes, escalaDiasCalc)].sort((a, b) => a - b));
    }
    return folgasDoColabCache.get(chave);
  };
  const custoEspacamento = (lista) => {
    if (lista.length < 2) return 0;
    const ideal = diasNoMes / lista.length;
    let c = 0;
    for (let i = 1; i < lista.length; i++) c += (lista[i] - lista[i-1] - ideal) ** 2;
    return c;
  };
  const PESO_ESPACAMENTO = 0.35; // cobertura manda; regularidade ajusta

  const ehDomingo = (d) => new Date(ano, mesNum-1, d).getDay() === 0;

  const podeMover = (c, deDia, paraDia) => {
    if (escalaDiasCalc.has(`${c.matricula}|${paraDia}`)) return false;
    if (escalaEstaDeFerias(c.matricula, ano, mesNum, paraDia)) return false;

    const antes = escalaFolgasDoColab(c, ano, mesNum, diasNoMes, escalaDiasCalc);
    const depois = new Set(antes);
    depois.delete(deDia);
    depois.add(paraDia);

    const agrupadas = new Set();
    for (let d = 1; d <= diasNoMes; d++) {
      if (escalaDiasCalc.get(`${c.matricula}|${d}`)?.status === 'FA') agrupadas.add(d);
    }
    const v = escalaValidarRegrasFolga(depois, ano, mesNum, diasNoMes, agrupadas);
    if (!v.ok) return false;

    const domingosAntes = escalaValidarRegrasFolga(antes, ano, mesNum, diasNoMes, agrupadas).domingos;
    if (domingosAntes >= 1 && v.domingos === 0) return false;
    return true;
  };

  // Custo total da distribuição: é o placar que decide se uma tentativa
  // ficou melhor que a anterior.
  const custoTotal = () => {
    let total = 0;
    for (const [chave, disp] of disponiveis) {
      for (let d = 1; d <= diasNoMes; d++) total += custoDia(chave, d, disp[d-1]);
    }
    for (const c of colabs) total += custoEspacamento(folgasOrdenadas(c)) * PESO_ESPACAMENTO;
    return total;
  };

  // Fotografia do estado atual, pra poder voltar se a tentativa piorar.
  const salvar = () => inserts.map(r => r.dia);
  // Restaura em DUAS FASES. Numa fase só, se duas folgas trocam de dia
  // entre si (A vai pro dia da B e vice-versa), a primeira grava por cima
  // da chave da segunda e a segunda depois apaga a chave da primeira — o
  // resultado é uma folga sumindo do mapa. Apagar tudo antes de regravar
  // elimina a colisão.
  const restaurar = (foto) => {
    const mudam = [];
    inserts.forEach((reg, i) => {
      if (reg.dia !== foto[i]) mudam.push({ reg, destino: foto[i] });
    });
    if (!mudam.length) return;

    for (const { reg } of mudam) {
      const c = colabs.find(x => x.matricula === reg.matricula);
      const disp = c ? disponiveis.get(chaveDe(c)) : null;
      escalaDiasCalc.delete(`${reg.matricula}|${reg.dia}`);
      if (disp) disp[reg.dia-1]++;
    }
    for (const { reg, destino } of mudam) {
      const c = colabs.find(x => x.matricula === reg.matricula);
      const disp = c ? disponiveis.get(chaveDe(c)) : null;
      reg.dia = destino;
      escalaDiasCalc.set(`${reg.matricula}|${destino}`, reg);
      if (disp) disp[destino-1]--;
      folgasDoColabCache.delete(reg.matricula);
    }
  };

  // Gerador pseudoaleatório com semente: a semente muda a cada clique
  // (por isso o resultado é diferente), mas dentro de uma execução a
  // sequência é reprodutível — dá pra investigar um caso ruim.
  let semente = (window._escalaSementeGeracao ?? Date.now()) >>> 0;
  const aleatorio = () => {
    semente = (semente * 1664525 + 1013904223) >>> 0;
    return semente / 4294967296;
  };

  // "Sacode" parte das folgas pra dias aleatórios válidos. É o que tira a
  // busca de um mínimo local: sem isso a descida sempre termina no mesmo
  // ponto e clicar duas vezes dá exatamente o mesmo resultado.
  const perturbar = (fracao) => {
    for (const reg of inserts) {
      if (aleatorio() > fracao) continue;
      const c = colabs.find(x => x.matricula === reg.matricula);
      if (!c) continue;
      const chave = chaveDe(c);
      const disp = disponiveis.get(chave);
      if (!disp) continue;
      const candidatos = [];
      for (let d = 1; d <= diasNoMes; d++) {
        if (d !== reg.dia && podeMover(c, reg.dia, d)) candidatos.push(d);
      }
      if (!candidatos.length) continue;
      const destino = candidatos[Math.floor(aleatorio() * candidatos.length)];
      escalaDiasCalc.delete(`${c.matricula}|${reg.dia}`);
      disp[reg.dia-1]++;
      reg.dia = destino;
      escalaDiasCalc.set(`${c.matricula}|${destino}`, reg);
      disp[destino-1]--;
      folgasDoColabCache.delete(c.matricula);
    }
  };

  const descer = () => {
  for (let rodada = 0; rodada < rodadas; rodada++) {
    let ganhoDaRodada = 0;

    for (const reg of inserts) {
      const c = colabs.find(x => x.matricula === reg.matricula);
      if (!c) continue;
      const chave = chaveDe(c);
      const disp = disponiveis.get(chave);
      if (!disp) continue;

      const de = reg.dia;
      const listaAtual = folgasOrdenadas(c);
      const espacamentoAtual = custoEspacamento(listaAtual);

      let melhorDestino = null, melhorGanho = 1e-6; // só aceita ganho real

      for (let para = 1; para <= diasNoMes; para++) {
        if (para === de) continue;

        // Delta de cobertura em O(1): sai do dia `de`, entra no dia `para`.
        const deltaCobertura =
          (custoDia(chave, de,   disp[de-1]   + 1) - custoDia(chave, de,   disp[de-1])) +
          (custoDia(chave, para, disp[para-1] - 1) - custoDia(chave, para, disp[para-1]));

        // Delta de regularidade.
        const nova = listaAtual.filter(d => d !== de).concat(para).sort((a, b) => a - b);
        const deltaEspacamento = (custoEspacamento(nova) - espacamentoAtual) * PESO_ESPACAMENTO;

        const ganho = -(deltaCobertura + deltaEspacamento);
        if (ganho <= melhorGanho) continue;
        if (!podeMover(c, de, para)) continue; // checagem cara só nos promissores

        melhorGanho = ganho;
        melhorDestino = para;
      }

      if (melhorDestino !== null) {
        escalaDiasCalc.delete(`${c.matricula}|${de}`);
        reg.dia = melhorDestino;
        escalaDiasCalc.set(`${c.matricula}|${melhorDestino}`, reg);
        disp[de-1]++;
        disp[melhorDestino-1]--;
        folgasDoColabCache.delete(c.matricula);
        movidas++;
        ganhoDaRodada += melhorGanho;
      }
    }

    if (ganhoDaRodada < 0.5) break; // convergiu
  }
  };

  // ── Multi-tentativa ───────────────────────────────────────────────
  // Descida simples só encontra o mínimo mais próximo do ponto de partida,
  // e o ponto de partida é sempre o mesmo — daí clicar duas vezes em
  // "Gerar folgas" produzir a escala idêntica. Aqui cada tentativa parte
  // de um embaralhamento diferente e a melhor de todas é a que fica.
  descer();
  let melhorCusto = custoTotal();
  let melhorFoto = salvar();
  const historico = [melhorCusto];

  const TENTATIVAS = 7;
  for (let t = 1; t < TENTATIVAS; t++) {
    // Sacode mais nas primeiras tentativas (explora) e menos nas últimas
    // (refina) — 40% caindo até 12%.
    perturbar(0.40 - (0.28 * t / (TENTATIVAS - 1)));
    descer();
    const custo = custoTotal();
    historico.push(custo);
    if (custo < melhorCusto - 1e-9) {
      melhorCusto = custo;
      melhorFoto = salvar();
    } else {
      restaurar(melhorFoto);
    }
  }
  restaurar(melhorFoto);

  // Semente nova pra próxima vez: é isso que faz o próximo clique explorar
  // uma região diferente em vez de repetir a mesma busca.
  window._escalaSementeGeracao = (semente + 0x9E3779B9) >>> 0;

  return { movidas, custo: melhorCusto, tentativas: TENTATIVAS, historico };
}


// ══════════════════════════════════════════════════════
// REGRAS DURAS DA FOLGA — validador único
//
// Existia a mesma regra escrita em três lugares (passo 1 do 6x1, passo 3
// da meta, e a passada de melhoria), cada um conferindo um subconjunto
// diferente. A passada de melhoria, por exemplo, checava o domingo só na
// ida e deixava tirar o único domingo da pessoa. Com um validador só, as
// três passam pelo mesmo crivo.
// ══════════════════════════════════════════════════════

// Conjunto de dias em que o colaborador NÃO trabalha no mês (folga, férias,
// afastamento ou compensação). Curso (K) não entra: é dia de trabalho.
function escalaFolgasDoColab(c, ano, mesNum, diasNoMes, escalaDiasCalc) {
  const dias = new Set();
  for (let d = 1; d <= diasNoMes; d++) {
    const st = escalaDiasCalc.get(`${c.matricula}|${d}`)?.status;
    if (st === 'F' || st === 'FA' || st === 'J' || st === 'CH') { dias.add(d); continue; }
    if (escalaEstaDeFerias(c.matricula, ano, mesNum, d)) dias.add(d);
  }
  return dias;
}

// Confere as três regras duras de uma vez e devolve o diagnóstico, não só
// um booleano — quem chama às vezes precisa saber QUAL regra falhou.
//   1. Nunca mais de 6 dias seguidos trabalhando (6x1 — é lei)
//   2. Nunca duas folgas coladas
//   3. No máximo 1 domingo de folga (o mínimo de 1 é garantido à parte,
//      porque depende de haver domingo livre no mês)
// `agrupadas` (opcional) traz os dias marcados como FA — folga agrupada.
// A FA é a ÚNICA exceção à regra de "nunca duas folgas coladas": ela existe
// justamente pra colar no domingo, formando sábado+domingo ou
// domingo+segunda. Por isso só pode cair em sábado ou segunda, e só vale
// como par se o domingo vizinho também for folga.
/* `opcoes.conjugada` diz se o mês foi gerado no 5x2 com folga conjugada.
   Faz diferença grande: sem ela, duas folgas coladas são erro — é a
   definição de 5x2 mal distribuído. Com ela, UM par por pessoa é
   justamente o que foi pedido, e manter o alerta faria o painel acusar
   de errado o que o próprio painel acabou de gerar: alerta vermelho em
   todo mundo, todo mês, até ninguém mais olhar para nenhum.

   O segundo par continua sendo erro. E o par que começa no domingo não
   vale como conjugada: ele atravessa a virada da semana e tira folga de
   semanas diferentes, que é o que a regra não quer. */
function escalaValidarRegrasFolga(diasFolga, ano, mesNum, diasNoMes, agrupadas, opcoes) {
  const folgas = diasFolga instanceof Set ? diasFolga : new Set(diasFolga);
  const fa = agrupadas instanceof Set ? agrupadas : new Set(agrupadas || []);
  const conjugadaOn = opcoes && 'conjugada' in opcoes
    ? !!opcoes.conjugada
    : (typeof escalaFolgaConjugada === 'function' ? escalaFolgaConjugada() : false);
  const diaSemana = (d) => new Date(ano, mesNum-1, d).getDay();
  const ehDomingo = (d) => diaSemana(d) === 0;

  let maxSequencia = 0, seq = 0;
  for (let d = 1; d <= diasNoMes; d++) {
    if (folgas.has(d)) { seq = 0; continue; }
    seq++;
    if (seq > maxSequencia) maxSequencia = seq;
  }

  // Par sábado+domingo ou domingo+segunda formado por uma FA é intencional
  // e não conta como colagem.
  const parDeFA = (a, b) => {
    const [dom, outro] = ehDomingo(a) ? [a, b] : ehDomingo(b) ? [b, a] : [null, null];
    return dom !== null && fa.has(outro) && (diaSemana(outro) === 6 || diaSemana(outro) === 1);
  };

  let coladas = 0, conjugadas = 0;
  // Em ordem: o par isento tem de ser SEMPRE o mesmo, senão o número de
  // alertas mudaria conforme a ordem em que o Set devolve os dias.
  for (const d of [...folgas].sort((x, y) => x - y)) {
    if (!folgas.has(d + 1)) continue;
    if (parDeFA(d, d + 1)) continue;
    // Um par por pessoa é a folga conjugada do mês — e só o que começa
    // dentro da semana, nunca no domingo.
    if (conjugadaOn && conjugadas === 0 && diaSemana(d) !== 0) { conjugadas++; continue; }
    coladas++;
  }

  // FA fora de sábado/segunda, ou sem o domingo do lado, é marcação inválida.
  const faInvalidas = [];
  for (const d of fa) {
    const dow = diaSemana(d);
    if (dow !== 6 && dow !== 1) { faInvalidas.push({ dia: d, motivo: 'FA só pode cair em sábado ou segunda' }); continue; }
    const domVizinho = dow === 6 ? d + 1 : d - 1;
    if (!folgas.has(domVizinho)) faInvalidas.push({ dia: d, motivo: 'FA sem o domingo do lado — não está agrupando nada' });
  }

  const domingos = [...folgas].filter(ehDomingo).length;

  /* A ILHA: um dia trabalhado sozinho entre duas folgas.

     O motor evita o desenho quando gera, mas aqui a escala pode ter sido
     digitada, importada de planilha ou remendada à mão depois — e é
     exatamente aí que a ilha aparece. A tela acusa e não conserta: quem
     marcou pode ter tido motivo, e desfazer marcação de gente é decisão
     de quem está olhando, não da validação.

     Conta separado a ilha de fim de semana porque é a que pesa: o dia
     espremido cai onde já há menos gente no posto. */
  const ilhas = [];
  for (let d = 1; d + 2 <= diasNoMes; d++) {
    if (folgas.has(d) && !folgas.has(d + 1) && folgas.has(d + 2)) ilhas.push(d + 1);
  }
  const ilhasFds = ilhas.filter((d) => diaSemana(d) === 0 || diaSemana(d) === 6);

  return {
    maxSequencia, coladas, domingos, faInvalidas, conjugadas,
    ilhas, ilhasFds,
    // Pedida e não entregue também é informação: quem ficou sem a
    // conjugada do mês aparece no relatório, não some.
    semConjugada: conjugadaOn && conjugadas === 0,
    ok: maxSequencia <= 6 && coladas === 0 && domingos <= 1 && faInvalidas.length === 0,
  };
}

// Rede de segurança: quem terminou o mês sem nenhum domingo de folga ganha
// um. Roda depois de tudo, inclusive da passada de melhoria, porque é o
// único ponto em que dá pra afirmar que a pessoa realmente ficou sem.
// Devolve os registros novos, pra entrarem no mesmo lote de gravação.
function escalaGarantirDomingoDeFolga(colabs, ano, mesNum, diasNoMes, escalaDiasCalc, novoRegistro) {
  const ehDomingo = (d) => new Date(ano, mesNum-1, d).getDay() === 0;
  const domingosDoMes = [];
  for (let d = 1; d <= diasNoMes; d++) if (ehDomingo(d)) domingosDoMes.push(d);

  const criados = [];
  const semDomingo = [];
  const movidosParaAbrirDomingo = [];
  for (const c of colabs) {
    const folgas = escalaFolgasDoColab(c, ano, mesNum, diasNoMes, escalaDiasCalc);
    if ([...folgas].some(ehDomingo)) continue;

    // Tenta cada domingo livre; fica com o primeiro que não quebre as
    // outras regras duras.
    let colocado = null;
    for (const dom of domingosDoMes) {
      if (escalaDiasCalc.has(`${c.matricula}|${dom}`)) continue;
      if (escalaEstaDeFerias(c.matricula, ano, mesNum, dom)) continue;
      const teste = new Set(folgas);
      teste.add(dom);
      if (!escalaValidarRegrasFolga(teste, ano, mesNum, diasNoMes).ok) continue;
      colocado = dom;
      break;
    }
    // Nenhum domingo encaixa direto. O motivo quase sempre é adjacência:
    // se as folgas caíram todas em sábado, TODO domingo fica colado numa
    // folga existente e a regra de "nunca duas coladas" barra as quatro
    // opções. Nesse caso vale REMANEJAR — tirar a folga que está colada e
    // devolvê-la em outro dia — em vez de desistir do domingo.
    if (colocado === null) {
      const remanejou = escalaAbrirEspacoParaDomingo(
        c, ano, mesNum, diasNoMes, escalaDiasCalc, domingosDoMes, folgas);
      if (remanejou) {
        movidosParaAbrirDomingo.push(c.matricula);
        const reg = novoRegistro(c.matricula, remanejou.domingo);
        criados.push(reg);
        escalaDiasCalc.set(`${c.matricula}|${remanejou.domingo}`, reg);
        continue;
      }
      semDomingo.push(c.matricula);
      continue;
    }

    const reg = novoRegistro(c.matricula, colocado);
    criados.push(reg);
    escalaDiasCalc.set(`${c.matricula}|${colocado}`, reg);
  }
  return { criados, semDomingo, remanejados: movidosParaAbrirDomingo };
}

// Tenta liberar um domingo movendo a folga vizinha que o bloqueia para
// outro dia. Só aceita se o resultado final continuar válido nas três
// regras duras. Devolve o domingo liberado, ou null se não houve jeito.
function escalaAbrirEspacoParaDomingo(c, ano, mesNum, diasNoMes, escalaDiasCalc, domingosDoMes, folgasAtuais) {
  for (const dom of domingosDoMes) {
    if (escalaDiasCalc.has(`${c.matricula}|${dom}`)) continue;
    if (escalaEstaDeFerias(c.matricula, ano, mesNum, dom)) continue;

    // Quem está atrapalhando: a folga em dom-1 ou dom+1.
    for (const vizinho of [dom - 1, dom + 1]) {
      const reg = escalaDiasCalc.get(`${c.matricula}|${vizinho}`);
      // Só remaneja folga que o próprio gerador colocou. Marcação manual,
      // férias e afastamento não se mexe.
      if (!reg || reg.status !== 'F' || reg.origem !== 'auto') continue;

      for (let destino = 1; destino <= diasNoMes; destino++) {
        if (destino === vizinho || destino === dom) continue;
        if (escalaDiasCalc.has(`${c.matricula}|${destino}`)) continue;
        if (escalaEstaDeFerias(c.matricula, ano, mesNum, destino)) continue;

        const teste = new Set(folgasAtuais);
        teste.delete(vizinho);
        teste.add(dom);
        teste.add(destino);
        if (!escalaValidarRegrasFolga(teste, ano, mesNum, diasNoMes).ok) continue;

        // Aplica o remanejamento: a folga vizinha muda de dia.
        escalaDiasCalc.delete(`${c.matricula}|${vizinho}`);
        reg.dia = destino;
        escalaDiasCalc.set(`${c.matricula}|${destino}`, reg);
        return { domingo: dom, de: vizinho, para: destino };
      }
    }
  }
  return null;
}

// ══════════════════════════════════════════════════════
// AUDITORIA DAS REGRAS — avisos de marcação manual
//
// O gerador automático respeita as regras por construção. Quem digita F/A
// na mão, não: dá pra deixar alguém sem domingo, criar 7 dias seguidos ou
// colar duas folgas sem querer. Esta auditoria roda a cada redesenho da
// grade e aponta quem está fora.
// ══════════════════════════════════════════════════════

function escalaAuditarRegras(ano, mesNum, diasNoMes) {
  const problemas = [];
  const colabs = window._escalaColabs || [];

  for (const c of colabs) {
    const folgas = escalaFolgasDoColab(c, ano, mesNum, diasNoMes, window._escalaDias);
    const agrupadas = new Set();
    for (let d = 1; d <= diasNoMes; d++) {
      if (window._escalaDias.get(`${c.matricula}|${d}`)?.status === 'FA') agrupadas.add(d);
    }
    const v = escalaValidarRegrasFolga(folgas, ano, mesNum, diasNoMes, agrupadas);
    const meta = escalaMetaFolgasDoColab(
      window.eoColabs?.get(c.matricula)?.ch || c.ch_manual, diasNoMes, ano, mesNum);

    const desteColab = [];
    if (v.maxSequencia > 6) {
      desteColab.push({ tipo: 'sequencia', grave: true,
        texto: `${v.maxSequencia} dias seguidos trabalhando (o limite é 6)` });
    }
    if (v.domingos === 0) {
      desteColab.push({ tipo: 'domingo', grave: true,
        texto: 'sem nenhum domingo de folga no mês' });
    }
    if (v.domingos > 1) {
      desteColab.push({ tipo: 'domingo', grave: false,
        texto: `${v.domingos} domingos de folga (o previsto é 1)` });
    }
    if (v.coladas > 0) {
      desteColab.push({ tipo: 'coladas', grave: false,
        texto: `${v.coladas} par(es) de folgas coladas fora de FA` });
    }
    v.faInvalidas.forEach(f => desteColab.push({ tipo: 'fa', grave: false,
      texto: `FA no dia ${f.dia}: ${f.motivo}` }));

    // Contagem de folgas contra a meta — só F e FA contam.
    const contadas = [...folgas].filter(d => {
      const st = window._escalaDias.get(`${c.matricula}|${d}`)?.status;
      return st === 'F' || st === 'FA' || escalaEstaDeFerias(c.matricula, ano, mesNum, d);
    }).length;
    if (contadas > meta) {
      desteColab.push({ tipo: 'meta', grave: false,
        texto: `${contadas} folgas contra meta de ${meta}` });
    }

    if (desteColab.length) {
      problemas.push({ matricula: c.matricula, nome: c.nome, itens: desteColab,
        grave: desteColab.some(i => i.grave) });
    }
  }
  return problemas;
}

// Resumo no rodapé + detalhe sob demanda. Fica sempre visível quando há
// problema, porque avisar só no console não serve pra quem monta escala.
function escalaRenderAvisos(problemas) {
  const el = document.getElementById('escala-avisos-regras');
  if (!el) return;
  if (!problemas.length) {
    el.style.display = 'none';
    el.innerHTML = '';
    return;
  }
  const graves = problemas.filter(p => p.grave).length;
  const leves = problemas.length - graves;
  const partes = [];
  if (graves) partes.push(`${graves} com problema grave`);
  if (leves) partes.push(`${leves} com aviso`);

  el.style.display = 'flex';
  el.style.alignItems = 'center';
  el.style.gap = '6px';
  el.style.color = graves ? '#fc8181' : 'var(--amber)';
  el.style.cursor = 'pointer';
  el.title = 'Clique pra ver a lista';
  el.onclick = () => escalaMostrarDetalheAvisos(problemas);
  el.innerHTML = `${escalaIconeSolto('alert', 12)}Regras da escala: ${partes.join(' · ')} — clique pra ver`;
}

function escalaMostrarDetalheAvisos(problemas) {
  const linhas = problemas.map(p =>
    `${p.grave ? '[GRAVE] ' : '        '}${p.matricula} ${String(p.nome||'').slice(0,30)}\n` +
    p.itens.map(i => `           · ${i.texto}`).join('\n')
  );
  const texto = [
    `REGRAS DA ESCALA — ${window._escalaBase} · ${window._escalaMes}`,
    ``,
    `${problemas.length} colaborador(es) fora das regras:`,
    ``,
    ...linhas,
    ``,
    `Regras conferidas: máximo 6 dias seguidos trabalhando · 1 domingo de`,
    `folga por mês · nunca duas folgas coladas (exceto FA) · FA só em`,
    `sábado ou segunda, colada no domingo · folgas dentro da meta da CH.`,
  ].join('\n');
  console.log(texto);
  alert(texto + `\n\n(o mesmo texto está no console, F12)`);
}

function escalaSetAmortecimentoDemanda(valor) {
  window._escalaAmortecimentoDemanda = parseFloat(valor);
  try { localStorage.setItem('gde_escala_amortecimento', String(window._escalaAmortecimentoDemanda)); } catch (_) {}
  escalaMsg(`Sensibilidade à malha em ${Math.round(escalaAmortecimentoDemanda()*100)}% — vale a partir da próxima geração de folgas.`);
}

// ══════════════════════════════════════════════════════
// HISTÓRICO DE FOLGA AGRUPADA (FA)
//
// A FA é um benefício que roda entre a equipe: quem recebeu num mês não
// tem prioridade no seguinte. O histórico não precisa de tabela nova —
// as marcações já ficam em escala_dia com status 'FA', então basta olhar
// o mês anterior da mesma base.
// ══════════════════════════════════════════════════════

function escalaMesAnteriorDe(mesISO) {
  if (!mesISO || typeof mesISO !== 'string' || !/^\d{4}-\d{2}$/.test(mesISO)) return null;
  const [ano, mes] = mesISO.split('-').map(Number);
  const d = new Date(ano, mes - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/* Quem teve FOLGA CONJUGADA no mês anterior — duas folgas em dias
   seguidos.

   Antes isto procurava o código FA, que o motor não escreve mais. Se
   ficasse como estava, o histórico voltaria vazio para sempre e os dois
   filtros que dependem dele responderiam "ninguém" com cara de resposta
   certa. Agora procura o que a regra nova produz: folga encostada em
   folga. Guardado em cache por base+mês, porque a grade é redesenhada a
   cada tecla e isso não pode virar uma consulta por redesenho. */
async function escalaCarregarHistoricoFA() {
  const base = window._escalaBase;
  // Chamada antes da escala carregar não pode derrubar a página inteira:
  // sem base ou mês, devolve histórico vazio e segue.
  if (!base || !window._escalaMes) {
    window._escalaHistoricoFA = window._escalaHistoricoFA || new Map();
    return window._escalaHistoricoFA;
  }
  const mesAnterior = escalaMesAnteriorDe(window._escalaMes);
  const chave = `${base}|${mesAnterior}`;
  if (window._escalaHistoricoFAChave === chave) return window._escalaHistoricoFA;

  try {
    const { data, error } = await db.from('escala_dia')
      .select('matricula,dia')
      .eq('base', base).eq('mes', mesAnterior).eq('cenario', escalaCenario())
      .in('status', ['F', 'FA']);
    if (error) throw new Error(error.message);
    const porPessoa = new Map();
    for (const r of (data || [])) {
      if (!porPessoa.has(r.matricula)) porPessoa.set(r.matricula, new Set());
      porPessoa.get(r.matricula).add(Number(r.dia));
    }
    const mapa = new Map();
    for (const [mat, dias] of porPessoa) {
      const pares = [...dias].filter((d) => dias.has(d + 1)).sort((a, b) => a - b);
      if (pares.length) mapa.set(mat, pares);
    }
    window._escalaHistoricoFA = mapa;
  } catch (e) {
    console.warn('[escala/FA] não consegui ler o histórico:', e.message);
    window._escalaHistoricoFA = new Map();
  }
  window._escalaHistoricoFAChave = chave;
  window._escalaHistoricoFAMes = mesAnterior;
  return window._escalaHistoricoFA;
}

function escalaTeveConjugadaNoMesAnterior(matricula) {
  return (window._escalaHistoricoFA?.get(matricula) || []).length > 0;
}

// Traduz erro cru do Postgres em instrução acionável. "violates check
// constraint escala_dia_status_check" não diz a ninguém o que fazer; a
// causa real é o banco não conhecer os status novos (FA e T), e a solução
// é rodar a migração — não mexer na escala.
function escalaTraduzirErroBanco(mensagem, contexto) {
  const m = String(mensagem || '');

  if (/escala_dia_status_check|violates check constraint.*status/i.test(m)) {
    return 'O banco ainda não aceita esse status. A tabela escala_dia tem uma '
      + 'restrição criada quando só existiam F, J, K e CH — falta liberar FA '
      + '(folga agrupada) e T (exceção de férias). Rode sql/escala_dia_status.sql '
      + 'no SQL Editor do Supabase. Nada do que você marcou foi perdido: é só repetir depois.';
  }
  if (/column .*(funcao_manual|ch_manual|fora_cadastro).* does not exist/i.test(m)) {
    return 'Faltam colunas em escala_colaborador para o cadastro manual '
      + '(funcao_manual, ch_manual, fora_cadastro). Crie-as no Supabase antes de usar essa função.';
  }
  if (/duplicate key|already exists/i.test(m)) {
    return 'Esse registro já existe. Recarregue a tela (F5) pra ver o estado atual antes de marcar de novo.';
  }
  if (/permission denied|row-level security|RLS/i.test(m)) {
    return 'Seu usuário não tem permissão pra gravar nessa base. Fale com o administrador do painel.';
  }
  if (/Failed to fetch|NetworkError|timeout/i.test(m)) {
    return 'Sem conexão com o banco. Verifique a internet e tente de novo — nada foi gravado.';
  }
  return `${contexto || 'Erro ao salvar'}: ${m}`;
}

// ══════════════════════════════════════════════════════
// APLICAR DIMENSIONAMENTO À ESCALA DIMENSIONADA
//
// O Gerador grava as POSIÇÕES em escala_dimensionamento (função, CH,
// entrada, saída, quantidade). Virar escala é casar cada posição com uma
// pessoa de verdade.
//
// O obstáculo é que os nomes de função do dimensionamento não são os do
// cadastro: o arquivo diz "ASA", "AGENTE PAX", "AUX. LIDER"; o RH diz
// "AUXILIAR DE RAMPA I", "AGENTE SERV A PASSAGEIRO I", "AUX.LIDER DE
// RAMPA I". Quatro das onze funções caem no grupo errado se deixar o
// agrupador automático decidir — e "ASA" não dá pra deduzir de jeito
// nenhum. Por isso existe o mapeamento confirmado pelo usuário, guardado
// por base e reaproveitado nas próximas vezes.
// ══════════════════════════════════════════════════════

// Vocabulário do arquivo de dimensionamento → grupos da escala.
// É um dicionário separado do escalaGrupoDaFuncao porque as duas fontes
// falam línguas diferentes: o RH escreve "AUXILIAR DE RAMPA I", o
// dimensionamento escreve "ASA". Confirmado com o cliente.
//
// A ORDEM das regras importa. "LIDER PAX" tem que cair em PAX antes de
// bater na regra de líder, e "AUX. LIDER" tem que cair em Auxiliar Líder
// antes de bater na regra de líder genérico.
function escalaGrupoDaFuncaoDim(funcaoRaw) {
  const f = String(funcaoRaw || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (!f) return null;

  // ASA = Auxiliar de Rampa. Palavra inteira, pra não pegar "ASA" dentro
  // de outra coisa.
  if (/\bASA\b/.test(f)) return 'Auxiliar de Rampa';

  // Tudo de passageiro é PAX — inclusive o líder de PAX.
  if (f.includes('PAX') || f.includes('PASSAGEIRO')) return 'PAX';

  // ASG e qualquer coisa de limpeza (inclusive encarregado).
  if (/\bASG\b/.test(f) || f.includes('LIMPEZA')) return 'Limpeza';

  if (f.includes('SUPERVISOR')) return 'Supervisores';

  // Auxiliar líder (de rampa) antes do líder genérico.
  if (f.includes('LIDER') && (/\bAUX\b/.test(f) || f.includes('AUXILIAR') || f.includes('RAMPA'))) return 'Auxiliar Líder';
  if (f.includes('LIDER')) return 'Líder de Operações';

  if (f.includes('OPERADOR')) return 'Operadores';

  // APRENDIZ LOG = aprendiz de logística = rampa. Mesma regra do cadastro.
  if (f.includes('APRENDIZ') && f.includes('LOG')) return 'Auxiliar de Rampa';

  /* O que as regras acima não pegam cai nas regras do CADASTRO.

     Devolver null aqui era deliberado — a ideia era deixar a tela de
     mapeamento perguntar em vez de chutar. Fazia sentido quando o
     dimensionamento só servia para aplicar horários. Deixou de fazer
     quando a malha passou a desenhar a Capacity inteira: null virou
     "some da tela", e sumir é a pior resposta possível.

     O caso real: AUX. DE ESTEIRA, 84 posições. Nenhuma regra daqui a
     reconhece, então as 84 desapareciam — enquanto as PESSOAS dessa
     função iam para Administração, porque o cadastro nunca devolve null,
     tem a Administração como destino final. Posições num grupo, gente em
     outro: exatamente o que o comentário de escalaGrupoDaFuncao avisa
     que não pode acontecer.

     Delegar o resto ao cadastro garante que os dois lados concordem
     sempre, inclusive em funções que ninguém previu. Quando a dedução
     cair aqui, escalaFuncoesSemRegra() conta e a faixa avisa, para a
     classificação poder ser corrigida no mapeamento. */
  return escalaGrupoDaFuncao(funcaoRaw);
}

/* Funções do dimensionamento que nenhuma regra específica reconhece e
   que caíram no destino final do cadastro. Não é erro — é um palpite que
   merece conferência, e que precisa ser visível para poder ser
   conferido. */
function escalaFuncoesSemRegra() {
  const especificas = /\bASA\b|PAX|PASSAGEIRO|\bASG\b|LIMPEZA|SUPERVISOR|LIDER|OPERADOR|APRENDIZ/;
  const mapa = escalaCarregarMapaDim(window._escalaBase) || {};
  const por = new Map();
  for (const p of (window._escalaPosicoesDim || [])) {
    if (mapa[p.funcao]) continue;              // já classificada à mão
    const f = String(p.funcao || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (especificas.test(f)) continue;
    por.set(p.funcao, (por.get(p.funcao) || 0) + (p.qtd || 1));
  }
  return [...por.entries()].map(([funcao, qtd]) => ({ funcao, qtd, grupo: escalaGrupoDaFuncao(funcao) }))
    .sort((a, b) => b.qtd - a.qtd);
}

function escalaChaveMapaDim(base) { return `gde_dim_mapa_${base}`; }

function escalaCarregarMapaDim(base) {
  try { return JSON.parse(localStorage.getItem(escalaChaveMapaDim(base)) || '{}'); }
  catch (_) { return {}; }
}
function escalaSalvarMapaDim(base, mapa) {
  try { localStorage.setItem(escalaChaveMapaDim(base), JSON.stringify(mapa)); } catch (_) {}
}

// Normaliza CH pra comparar ("6H", "6h", 6, "180" mensal).
function escalaChDiariaDaPosicao(carga) {
  const n = parseInt(String(carga || '').replace(/\D/g, ''), 10);
  if (!n) return null;
  return n <= 12 ? n : null; // no dimensionamento a carga é diária (3H, 4H, 6H, 7H)
}

// CH mensal do colaborador → jornada diária, pela mesma tabela de regras
// que governa folgas e saída.
function escalaJornadaDoColab(matricula, c) {
  const ch = window.eoColabs?.get(matricula)?.ch || c?.ch_manual;
  const regra = ESCALA_CH_REGRAS[parseInt(String(ch || '').replace(/\D/g, ''), 10)];
  return regra ? regra.jornadaDiaria : null;
}

async function escalaAplicarDimensionamento(silencioso) {
  if (escalaCenario() === 'planejada') {
    escalaMsg('Os horários do dimensionamento pertencem à Escala Capacity. Abra-a no menu lateral.', true);
    return;
  }
  if (escalaVerificarTravada()) return;

  const base = window._escalaBase, mes = window._escalaMes;
  const { data: posicoes, error } = await db.from('escala_dimensionamento')
    .select('funcao,entrada,saida,carga,qtd,setor').eq('base', base).eq('mes', mes);
  if (error) { escalaMsg(escalaTraduzirErroBanco(error.message, 'Erro ao ler o dimensionamento'), true); return; }
  if (!posicoes || !posicoes.length) {
    if (!silencioso) escalaMsg(`Não há dimensionamento salvo para ${base} em ${mes}. Suba o arquivo no Gerador e clique em "Escala Online".`, true);
    return;
  }

  // ── Mapeamento função do dimensionamento → grupo da escala ──────
  const funcoesDim = [...new Set(posicoes.map(p => p.funcao))].sort();
  const mapa = escalaCarregarMapaDim(base);
  const pendentes = funcoesDim.filter(f => !mapa[f]);
  if (pendentes.length) {
    escalaAbrirMapeamentoDim(base, funcoesDim, mapa, posicoes);
    return;
  }

  await escalaExecutarAplicacaoDim(posicoes, mapa);
}

// Tela de mapeamento. Aparece só quando há função sem correspondência
// definida — depois disso a escolha fica salva e não incomoda mais.
function escalaAbrirMapeamentoDim(base, funcoesDim, mapa, posicoes) {
  const gruposDisponiveis = [...new Set((window._escalaColabs || []).map(c => escalaFuncaoGrupoDoColab(c).label))];
  const todosGrupos = gruposDisponiveis.length ? gruposDisponiveis : ESCALA_GRUPOS;

  const contagem = new Map();
  posicoes.forEach(p => contagem.set(p.funcao, (contagem.get(p.funcao) || 0) + (p.qtd || 1)));

  const linhas = funcoesDim.map(f => {
    const sugerido = mapa[f] || escalaGrupoDaFuncaoDim(f);
    const confiavel = !!sugerido && todosGrupos.includes(sugerido);
    return `<tr>
      <td style="padding:7px 10px;color:var(--text-primary);font-weight:600">${escalaEscapeAttr(f)}</td>
      <td style="padding:7px 10px;color:var(--text-muted);text-align:center">${contagem.get(f) || 0}</td>
      <td style="padding:7px 10px">
        <select data-dim-func="${escalaEscapeAttr(f)}" class="adh-month-select" style="width:100%">
          <option value="">— escolha o grupo —</option>
          ${todosGrupos.map(g => `<option value="${escalaEscapeAttr(g)}" ${g === sugerido && confiavel ? 'selected' : ''}>${g}</option>`).join('')}
          <option value="__ignorar__">Ignorar esta função</option>
        </select>
      </td>
      <td style="padding:7px 10px;font-size:10.5px;color:${confiavel ? '#5fa87a' : 'var(--amber)'}">
        ${confiavel ? 'sugerido automaticamente' : 'não consegui deduzir — confirme'}
      </td>
    </tr>`;
  }).join('');

  const html = `
    <div id="escala-modal-dim" style="position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:200;display:flex;align-items:center;justify-content:center;padding:32px">
      <div style="background:var(--bg-surface);border:1px solid var(--border-strong);border-radius:12px;max-width:820px;width:100%;max-height:86vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.55)">
        <div style="padding:18px 22px;border-bottom:1px solid var(--border)">
          <h2 style="margin:0;font-size:17px;font-weight:700">De qual grupo é cada função do dimensionamento?</h2>
          <p style="margin:6px 0 0;font-size:12px;color:var(--text-secondary);line-height:1.5">
            O arquivo de dimensionamento usa nomes próprios (ASA, AGENTE PAX, AUX. LIDER) que não são os do
            cadastro do RH. Diga uma vez a que grupo cada um corresponde — fica salvo para ${escalaEscapeAttr(base)}
            e não será perguntado de novo.
          </p>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12.5px">
          <thead><tr style="background:var(--bg-hover)">
            <th style="padding:8px 10px;text-align:left;font-size:10.5px;color:var(--text-muted);text-transform:uppercase">Função no dimensionamento</th>
            <th style="padding:8px 10px;text-align:center;font-size:10.5px;color:var(--text-muted);text-transform:uppercase">Posições</th>
            <th style="padding:8px 10px;text-align:left;font-size:10.5px;color:var(--text-muted);text-transform:uppercase">Grupo na escala</th>
            <th style="padding:8px 10px;text-align:left;font-size:10.5px;color:var(--text-muted);text-transform:uppercase"></th>
          </tr></thead>
          <tbody>${linhas}</tbody>
        </table>
        <div style="padding:16px 22px;border-top:1px solid var(--border);display:flex;gap:10px;justify-content:flex-end">
          <button class="adh-refresh-btn" onclick="document.getElementById('escala-modal-dim').remove()">Cancelar</button>
          <button class="adh-refresh-btn" style="background:var(--blue);color:#0b0f1a;border:none;font-weight:600"
            onclick="escalaConfirmarMapeamentoDim('${escalaEscapeAttr(base)}')">Salvar e aplicar</button>
        </div>
      </div>
    </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
  window._escalaPosicoesDim = posicoes;
}

async function escalaConfirmarMapeamentoDim(base) {
  const mapa = {};
  let faltando = 0;
  document.querySelectorAll('[data-dim-func]').forEach(sel => {
    if (!sel.value) { faltando++; return; }
    mapa[sel.dataset.dimFunc] = sel.value;
  });
  if (faltando) { alert(`Faltam ${faltando} função(ões) sem grupo definido. Escolha um grupo ou marque "Ignorar esta função".`); return; }

  escalaSalvarMapaDim(base, mapa);
  document.getElementById('escala-modal-dim')?.remove();
  await escalaExecutarAplicacaoDim(window._escalaPosicoesDim || [], mapa);
}

// Casa posições com pessoas e grava os horários. Sem folgas: o cenário
// dimensionado nasce só com os horários, e as folgas são geradas depois
// pelo mesmo botão da escala planejada.
async function escalaExecutarAplicacaoDim(posicoes, mapa) {
  const base = window._escalaBase, mes = window._escalaMes;
  const [ano, mesNum] = mes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();

  let colabs = window._escalaColabs || [];
  if (!colabs.length) {
    escalaMsg('A Escala Capacity está sem ninguém. Use "Alocar staff nos horários" — ele traz o efetivo e casa com a malha de uma vez.', true);
    return;
  }

  // ── Expande as posições: qtd 8 vira 8 vagas ─────────────────────
  const vagas = [];
  posicoes.forEach(p => {
    const grupo = mapa[p.funcao];
    if (!grupo || grupo === '__ignorar__') return;
    const jornada = escalaChDiariaDaPosicao(p.carga);
    for (let i = 0; i < (p.qtd || 1); i++) {
      vagas.push({ grupo, jornada, entrada: p.entrada, saida: p.saida, funcaoDim: p.funcao });
    }
  });

  const resultado = escalaCasarVagasComPessoas(vagas, colabs, ano, mesNum, diasNoMes);

  /* ── Confirmação, horário por horário ────────────────────────────

     Antes aqui só vinha um total por grupo+jornada. Quem dimensionou 12
     ASG às 00:00 e viu 10 na grade não tinha como saber, no momento de
     aplicar, que faltavam dois — descobria depois, olhando a escala. Agora
     o descoberto vem nomeado pelo horário, que é a unidade que o
     dimensionamento fala. */
  const descobertos = resultado.porHorario.filter((h) => h.falta > 0);
  const sobrando = [...resultado.pessoasSobrando];

  const resumo = [
    `APLICAR DIMENSIONAMENTO — ${base} · ${mes}`,
    ``,
    `${vagas.length} posição(ões) no dimensionamento`,
    `${colabs.length} colaborador(es) na escala`,
    `${resultado.atribuicoes.length} horário(s) serão gravados`,
  ];

  if (descobertos.length) {
    resumo.push(``, `HORÁRIOS QUE NÃO FECHAM (pedido x atendido):`);
    descobertos.slice(0, 12).forEach((h) =>
      resumo.push(`   ${h.horario}: ${h.pedido} pedidos, ${h.atendido} atendidos — faltam ${h.falta}`));
    if (descobertos.length > 12) resumo.push(`   ...e mais ${descobertos.length - 12} horário(s)`);
    resumo.push(`   O buraco cai nos horários com mais posições, para não zerar os pequenos.`);
  } else {
    resumo.push(``, `Todos os horários do dimensionamento fecham com gente.`);
  }

  if (resultado.enxertos.length) {
    resumo.push(``, `${resultado.enxertos.length} ENXERTO(S) de jornada diferente:`);
    resultado.enxertos.slice(0, 8).forEach((e) =>
      resumo.push(`   ${e.nome}: entra ${e.entrada} (posição de ${e.jornadaVaga}h) e sai ${e.saida}, pela própria CH de ${e.jornadaPessoa}h/dia`));
    if (resultado.enxertos.length > 8) resumo.push(`   ...e mais ${resultado.enxertos.length - 8}`);
  }

  if (sobrando.length) {
    resumo.push(``, `GENTE SEM POSIÇÃO (fica SEM horário na Capacity):`);
    sobrando.slice(0, 8).forEach(([g, n]) => resumo.push(`   ${g}: ${n} pessoa(s)`));
    if (sobrando.length > 8) resumo.push(`   ...e mais ${sobrando.length - 8} grupo(s)`);
    resumo.push(`   É efetivo que já está no painel e o dimensionamento deste mês não pede:`);
    resumo.push(`   fica na escala, visível, mas SEM horário — a Capacity só mostra horário da malha.`);
  }

  /* Posição vazia de um lado, gente parada do outro: dizer quais
     funções ficaram em cada lado é o que permite consertar antes de
     aplicar — quase sempre é grafia do arquivo contra grafia do
     cadastro, ou CH que não corresponde à posição. */
  if (resultado.naoCasaram.length) {
    resumo.push(``, `POSIÇÃO VAZIA COM GENTE SOBRANDO — não se reconheceram:`);
    resultado.naoCasaram.slice(0, 6).forEach((x) => {
      resumo.push(`   ${x.grupo}`);
      resumo.push(`      posição pede: ${x.vagas.join(', ')}`);
      resumo.push(`      disponível:   ${x.pessoas.join(', ')}`);
    });
    if (resultado.naoCasaram.length > 6) resumo.push(`   ...e mais ${resultado.naoCasaram.length - 6} grupo(s)`);
    resumo.push(`   Confira a função no arquivo e no cadastro, e a CH de quem sobrou.`);
  }

  resumo.push(``, `Confirma?`);
  const linhasGap = descobertos.concat(sobrando.length ? [{}] : []);

  if (!confirm(resumo.join('\n'))) { escalaMsg('Aplicação cancelada — nada foi alterado.'); return; }

  // ── Gravação ────────────────────────────────────────────────────
  escalaMostrarLoading('Aplicando horários do dimensionamento...');
  try {
    const linhas = resultado.atribuicoes.map(a => ({
      base, mes, cenario: escalaCenario(), matricula: a.matricula, nome: a.nome,
      entrada_manual: a.entrada, saida_manual: a.saida,
    }));
    const LOTE = 200;
    for (let i = 0; i < linhas.length; i += LOTE) {
      const { error } = await db.from('escala_colaborador')
        .upsert(linhas.slice(i, i + LOTE), { onConflict: 'base,mes,cenario,matricula' });
      if (error) throw new Error(error.message);
      escalaLoadingAtualiza(Math.min(i + LOTE, linhas.length), linhas.length);
    }
    /* Quem NÃO recebeu posição tem o horário apagado.

       Sem isto, aplicar o dimensionamento duas vezes deixava resíduo: o
       horário da aplicação anterior continuava gravado em quem não foi
       casado desta vez, e a Capacity mostrava horários que o
       dimensionamento de hoje não pede. Horário em branco é a resposta
       certa — essa pessoa não tem posição na malha, e é isso que o
       contador de "sem horário" mostra. */
    const comPosicao = new Set(resultado.atribuicoes.map(a => a.matricula));
    const aLimpar = colabs
      .filter(c => !comPosicao.has(c.matricula) && (c.entrada_manual || c.saida_manual))
      .map(c => ({ base, mes, cenario: escalaCenario(), matricula: c.matricula, nome: c.nome,
                   entrada_manual: null, saida_manual: null }));
    for (let i = 0; i < aLimpar.length; i += LOTE) {
      const { error } = await db.from('escala_colaborador')
        .upsert(aLimpar.slice(i, i + LOTE), { onConflict: 'base,mes,cenario,matricula' });
      if (error) throw new Error(error.message);
    }

    resultado.atribuicoes.forEach(a => {
      const c = colabs.find(x => x.matricula === a.matricula);
      if (c) { c.entrada_manual = a.entrada; c.saida_manual = a.saida; }
    });
    aLimpar.forEach(l => {
      const c = colabs.find(x => x.matricula === l.matricula);
      if (c) { c.entrada_manual = null; c.saida_manual = null; }
    });

    escalaGradeAtualiza();
    /* Os dois lados da conferência vão no aviso, porque são as duas
       perguntas que a pessoa faz depois de aplicar: faltou gente para
       algum horário, e sobrou gente sem horário. O número de quem ficou
       sem é o de quem realmente ficou — conta o efetivo inteiro, não só
       os grupos listados no resumo. */
    const semHorario = colabs.filter(c => !comPosicao.has(c.matricula)).length;
    const partes = [];
    if (descobertos.length) partes.push(`${descobertos.length} horário(s) sem fechar`);
    if (resultado.enxertos.length) partes.push(`${resultado.enxertos.length} enxerto(s) de jornada`);
    if (semHorario) partes.push(`${semHorario} pessoa(s) sem horário`);
    const aviso = partes.length ? ` ${partes.join(', ')} — veja no console.` : '';
    escalaMsg(`${resultado.atribuicoes.length} horário(s) aplicados do dimensionamento.` + aviso,
      descobertos.length || semHorario ? 'aviso' : 'ok');
    if (descobertos.length || resultado.enxertos.length) {
      console.log(['[escala/dimensionamento] conferência por horário:',
        ...resultado.porHorario.map((h) =>
          `   ${h.horario}: pedido ${h.pedido}, atendido ${h.atendido}${h.falta > 0 ? `, FALTAM ${h.falta}` : ''}`),
        ...(resultado.enxertos.length ? ['', '   enxertos de jornada diferente:'] : []),
        ...resultado.enxertos.map((e) =>
          `   ${e.matricula} ${e.nome}: ${e.entrada}–${e.saida} (posição ${e.jornadaVaga}h, CH ${e.jornadaPessoa}h/dia)`),
      ].join('\n'));
    }
  } catch (err) {
    escalaGradeAtualiza();
    escalaMsg(escalaTraduzirErroBanco(err.message, 'Erro ao aplicar dimensionamento'), true);
  }
}

/* ══════════════════════════════════════════════════════════════
   O casamento entre as posições do dimensionamento e a gente da escala

   Ordenar os dois lados pelo horário de entrada e emparelhar em sequência
   é o que MINIMIZA o deslocamento total (resultado clássico de
   emparelhamento em uma dimensão com custo monótono). Na prática: quem já
   entra cedo continua cedo, quem entra tarde continua tarde, e o que
   aparecer diferente é diferença real de dimensionamento — não
   embaralhamento.

   Duas coisas mudaram, e as duas vinham de queixa real.

   1) A jornada diária deixou de ser parede. Antes, grupo+jornada era uma
      caixa fechada: 12 posições de 6h com 10 pessoas de CH 180 e 2 de CH
      210 deixavam 2 posições vazias enquanto 2 pessoas do MESMO grupo
      sobravam ao lado. Agora, esgotada a jornada exata, a posição é
      enxertada com quem está mais perto no mesmo grupo — guardando o
      ENTRADA do dimensionamento, que é o que a malha exige, e calculando
      a SAÍDA pela jornada da própria pessoa, que é o que a CH dela
      permite. Honra o horário sem estourar a carga de ninguém, e cada
      enxerto sai nomeado no relatório.

   2) Quando falta gente de verdade, a escolha de qual posição fica vazia
      é deliberada, não sobra do algoritmo: o buraco cai primeiro nos
      horários com MAIS posições. Um horário de 12 perder 1 é diferente de
      um horário de 2 ser zerado.
   ══════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════
   Famílias de função — o casamento não mistura quem não se mistura

   O emparelhamento era feito por GRUPO. Em Limpeza convivem ASG
   LIMPEZA, ENC. LIMPEZA II e SUPERVISOR LIMPEZA IV: todos caíam na mesma
   fila, e uma posição de ASG das 05:00 às 08:00 (3H) podia receber um
   encarregado de CH 180. O horário batia, a função não — e a escala
   passava a afirmar que havia encarregado num horário que o
   dimensionamento não pede para encarregado nenhum.

   O obstáculo é que os dois lados escrevem a mesma função de jeitos
   diferentes: o arquivo diz "ENC. LIMPEZA II", o cadastro diz "ENC. DE
   LIMPEZA II". Comparar cruas nunca casa. Reduzidas à FAMÍLIA — sem
   acentos, sem artigos, sem o nível romano, sem pontuação — as duas
   viram "ENC LIMPEZA" e se reconhecem.

   O grupo continua valendo como rede de segurança: o que não casar por
   família é emparelhado dentro do grupo, e sai nomeado no relatório.
   ══════════════════════════════════════════════════════ */
function escalaFamiliaDaFuncao(f) {
  return String(f || '')
    .toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,/\-]/g, ' ')
    .replace(/\b(DE|DA|DO|DAS|DOS)\b/g, ' ')
    .replace(/\b(I{1,3}|IV|V|VI{0,3}|IX|X)\b/g, ' ')   // nível: I, II, III, IV…
    .replace(/\s+/g, ' ')
    .trim();
}

/* Duas escritas da mesma função, quando uma delas vem ABREVIADA.

   A redução a família resolve acento, artigo, ponto e nível romano. Não
   resolve o que a BEL mostrou: o dimensionamento escreve "SUPERVISOR
   OP." e o cadastro escreve "SUPERVISOR DE OPERAÇÕES". Reduzidas, viram
   "SUPERVISOR OP" e "SUPERVISOR OPERACOES" — diferentes como strings, a
   mesma função para qualquer pessoa que trabalhe ali. O efeito era o
   pior possível: quatro posições de supervisor vazias com os quatro
   supervisores ao lado, sem horário, e nenhuma explicação na tela.

   Dicionário de abreviaturas eu não quis: envelhece, e cada base
   abrevia do seu jeito. A regra aqui é estrutural — mesma quantidade de
   palavras, e cada palavra sendo prefixo da outra ("OP" de
   "OPERACOES", "ENC" de "ENCARREGADO", "AUX" de "AUXILIAR"). Isso
   abrange a forma como se abrevia em português sem listar nada.

   O que ela NÃO aproxima importa tanto quanto: "OPERADOR" e "OPERACOES"
   divergem na quinta letra, nenhuma é prefixo da outra, e continuam
   funções distintas; "ASG LIMPEZA" e "ENC LIMPEZA" divergem na primeira
   palavra. Exigir o mesmo número de palavras é o que impede "AUX RAMPA"
   de casar com "AUX RAMPA EXTRA".

   Devolve 0 (não casam), 1 (casam por abreviatura) ou 2 (idênticas),
   para que, havendo escolha, a igualdade ganhe da abreviatura. */
function escalaCompatFuncoes(a, b) {
  const fa = escalaFamiliaDaFuncao(a), fb = escalaFamiliaDaFuncao(b);
  if (!fa || !fb) return 0;
  if (fa === fb) return 2;
  const pa = fa.split(' '), pb = fb.split(' ');
  if (pa.length !== pb.length) return 0;
  for (let i = 0; i < pa.length; i++) {
    const [curta, longa] = pa[i].length <= pb[i].length ? [pa[i], pb[i]] : [pb[i], pa[i]];
    /* Uma letra não abrevia nada: "A LIMPEZA" casaria com qualquer
       função cuja primeira palavra comece com A. */
    if (curta.length < 2 || !longa.startsWith(curta)) return 0;
  }
  return 1;
}

/* Mesmo relatório, pela via curta: a alocação de um grupo não abre
   diálogo de conferência, então o aviso vai para a tela e o detalhe
   para o console. */
function escalaRelatarNaoCasaram(naoCasaram) {
  if (!naoCasaram || !naoCasaram.length) return;
  console.log(['[escala] posição vazia com gente sobrando — não se reconheceram:',
    ...naoCasaram.flatMap((x) => [
      `   ${x.grupo}`,
      `      posição pede: ${x.vagas.join(', ')}`,
      `      disponível:   ${x.pessoas.join(', ')}`,
    ]),
    '   Confira a função no arquivo e no cadastro, e a CH de quem sobrou.',
  ].join('\n'));
}

function escalaCasarVagasComPessoas(vagas, colabs, ano, mesNum, diasNoMes) {
  const minutos = (h) => escalaMinutosDeHora(h) ?? 9999;
  const horarioDe = (v) => `${v.entrada || '?'}–${v.saida || '?'}`;
  const chaveHorario = (v) => `${v.grupo} · ${horarioDe(v)}`;

  // Quanto cada horário pede, para o relatório poder dizer 12 e 10.
  const pedido = new Map();
  vagas.forEach((v) => {
    const k = chaveHorario(v);
    pedido.set(k, (pedido.get(k) || 0) + 1);
  });

  const porGrupo = new Map();
  vagas.forEach((v) => {
    if (!porGrupo.has(v.grupo)) porGrupo.set(v.grupo, []);
    porGrupo.get(v.grupo).push(v);
  });

  const pessoasPorGrupo = new Map();
  colabs.forEach((c) => {
    const grupo = escalaFuncaoGrupoDoColab(c).label;
    if (!pessoasPorGrupo.has(grupo)) pessoasPorGrupo.set(grupo, []);
    pessoasPorGrupo.get(grupo).push({
      matricula: c.matricula, nome: c.nome,
      funcao: window.eoColabs?.get(c.matricula)?.funcao || c.funcao_manual || '',
      jornada: escalaJornadaDoColab(c.matricula, c),
      entradaAtual: escalaEntradaEfetivaDoColab(c, ano, mesNum, diasNoMes) || '',
    });
  });

  const atribuicoes = [];
  const enxertos = [];                 // quem entrou por jornada diferente
  const trocasDeFuncao = [];           // quem cobriu posição de outra função
  const atendido = new Map();          // horário → quantos conseguiram gente
  const pessoasSobrando = new Map();   // grupo → quantos ficaram sem posição
  const naoCasaram = [];               // grupo → que função ficou de cada lado

  /* Emparelha duas listas já do mesmo grupo, pelo horário, e devolve o
     que não encontrou par de cada lado. */
  const emparelhar = (v, p) => {
    v.sort((a, b) => minutos(a.entrada) - minutos(b.entrada));
    p.sort((a, b) => minutos(a.entradaAtual) - minutos(b.entradaAtual));
    const n = Math.min(v.length, p.length);
    for (let i = 0; i < n; i++) {
      const vaga = v[i], pes = p[i];
      let saida = vaga.saida;
      /* A SAÍDA é a do dimensionamento, sempre.

         Eu havia decidido o contrário: quando a jornada da pessoa não
         batia com a da posição, mantinha a entrada da malha e calculava
         a saída pela CH dela. A intenção era não estourar a carga mensal
         de quem fosse encaixado — mas o efeito era pôr na escala um
         horário que o dimensionamento não pede. Uma posição de 06:00 às
         09:00 virava 06:00 às 12:00 para alguém de CH 180, e a planilha
         exportada deixava de bater com o arquivo. Era esse o "horário
         doido".

         A posição manda. A diferença de carga não desaparece por isso —
         ela passa a ser relatada em vez de silenciosamente compensada,
         que é onde esse tipo de decisão pertence: à vista de quem
         responde pela escala. */
      /* Estas duas listas só se enchem quando a posição não declara
         função — o único caso em que o balde é curinga. Ficam porque o
         relatório que as consome continua existindo, e porque uma lista
         vazia é a prova de que a regra está valendo. */
      const famV = escalaFamiliaDaFuncao(vaga.funcaoDim || '');
      const famP = escalaFamiliaDaFuncao(pes.funcao || '');
      if (famV && famP && !escalaCompatFuncoes(famV, famP)) {
        trocasDeFuncao.push({
          matricula: pes.matricula, nome: pes.nome, grupo: vaga.grupo,
          entrada: vaga.entrada, saida: vaga.saida,
          funcaoVaga: vaga.funcaoDim || '', funcaoPessoa: pes.funcao || '',
        });
      }
      if (pes.jornada && vaga.jornada && pes.jornada !== vaga.jornada) {
        enxertos.push({
          matricula: pes.matricula, nome: pes.nome, grupo: vaga.grupo,
          entrada: vaga.entrada, saida,
          jornadaVaga: vaga.jornada, jornadaPessoa: pes.jornada,
        });
      }
      atribuicoes.push({ matricula: pes.matricula, nome: pes.nome, entrada: vaga.entrada, saida });
      const k = chaveHorario(vaga);
      atendido.set(k, (atendido.get(k) || 0) + 1);
    }
    return { vagasRestantes: v.slice(n), pessoasRestantes: p.slice(n) };
  };

  const grupos = new Set([...porGrupo.keys(), ...pessoasPorGrupo.keys()]);
  for (const grupo of grupos) {
    let vg = (porGrupo.get(grupo) || []).slice();
    let pg = (pessoasPorGrupo.get(grupo) || []).slice();

    /* Falta gente no grupo: decide AGORA quais posições ficam de fora,
       tirando dos horários mais numerosos, em rodadas, para não zerar um
       horário pequeno enquanto um grande fica cheio. */
    if (vg.length > pg.length) {
      const sobra = vg.length - pg.length;
      const grupoPorHorario = new Map();
      vg.forEach((v) => {
        const k = chaveHorario(v);
        if (!grupoPorHorario.has(k)) grupoPorHorario.set(k, []);
        grupoPorHorario.get(k).push(v);
      });
      const descartar = new Set();
      for (let i = 0; i < sobra; i++) {
        let maior = null, tam = -1;
        for (const [k, lista] of grupoPorHorario) {
          const livres = lista.filter((v) => !descartar.has(v)).length;
          if (livres > tam) { tam = livres; maior = k; }
        }
        if (!maior || tam <= 0) break;
        descartar.add(grupoPorHorario.get(maior).find((v) => !descartar.has(v)));
      }
      vg = vg.filter((v) => !descartar.has(v));
    }

    /* Primeiro por FAMÍLIA de função, depois o resto no grupo.

       Já tentei fazer isto por JORNADA e dei para trás: a primeira
       passada tomava os horários da ponta antes de os enxertos entrarem
       na conta, e quem entrava às 21:00 ia parar na vaga das 06:00.
       Jornada é característica da pessoa; o horário devia decidir.

       Função é outra coisa. Um encarregado não cobre posição de ASG por
       estar livre no mesmo horário — a posição existe para uma função
       determinada, e preenchê-la com outra faz a escala afirmar o que o
       dimensionamento não disse. Aqui a função é a restrição, e o
       horário decide DENTRO dela, que é o único lugar onde ele deve
       decidir. */
    /* Posição só é preenchida por quem serve: mesma FUNÇÃO e mesma
       JORNADA. Não havendo, fica em branco.

       Esta regra já foi o contrário duas vezes, e vale registrar por
       quê. Primeiro a jornada era parede, e posições ficavam vazias com
       gente parada ao lado — parecia desperdício porque a vaga vazia não
       aparecia em lugar nenhum. Daí eu afrouxei: encaixava assim mesmo e
       ajustava a saída pela CH da pessoa, o que pôs na escala horários
       que o dimensionamento não pedia. Depois a saída voltou a ser a da
       posição, e aí o encaixe virou mentira pior ainda — uma pessoa de
       CH 180 numa posição de 3H, escrita como se cumprisse 3H.

       O que mudou entre a primeira versão e esta não foi a regra: foi a
       tela. A posição vazia agora é uma LINHA, com horário, função e
       jornada, e entra nos contadores da faixa. Deixar em branco deixou
       de ser esconder o problema e passou a ser enunciá-lo: esta posição
       precisa de alguém com esta CH, e não temos.

       Quando a posição não declara função — extras antigas —, a função
       deixa de ser exigida; a jornada continua sendo. */
    const chaveVaga = (v) => `${escalaFamiliaDaFuncao(v.funcaoDim || '') || '*'}|${v.jornada || '?'}`;
    const chavePessoa = (p) => `${escalaFamiliaDaFuncao(p.funcao || '')}|${p.jornada || '?'}`;

    const baldes = new Map();
    vg.forEach((v) => {
      const k = chaveVaga(v);
      if (!baldes.has(k)) baldes.set(k, { v: [], p: [] });
      baldes.get(k).v.push(v);
    });
    pg.forEach((x) => {
      const k = chavePessoa(x);
      if (baldes.has(k)) { baldes.get(k).p.push(x); return; }
      /* Mesma jornada e função compatível: é aqui que "SUPERVISOR OP."
         do arquivo encontra o "SUPERVISOR DE OPERAÇÕES" do cadastro.
         Havendo mais de um balde possível, ganha o de maior pontuação —
         igualdade antes de abreviatura — e o desempate é pelo nome da
         família, para que duas execuções com os mesmos dados deem
         sempre o mesmo resultado. */
      const jorn = `|${x.jornada || '?'}`;
      let alvo = null, melhor = 0;
      for (const chave of baldes.keys()) {
        if (!chave.endsWith(jorn)) continue;
        const fam = chave.slice(0, -jorn.length);
        if (fam === '*') continue;
        const pontos = escalaCompatFuncoes(fam, x.funcao || '');
        if (pontos > melhor || (pontos === melhor && pontos && chave < alvo)) { melhor = pontos; alvo = chave; }
      }
      if (alvo) { baldes.get(alvo).p.push(x); return; }
      // Posição sem função declarada aceita qualquer função da mesma jornada.
      const curinga = `*${jorn}`;
      if (baldes.has(curinga)) baldes.get(curinga).p.push(x);
    });

    let sobraramPessoas = pg.length;
    const vagasOrfas = [], pessoasOrfas = [];
    for (const [, par] of baldes) {
      const r = emparelhar(par.v, par.p, true);
      sobraramPessoas -= (par.p.length - r.pessoasRestantes.length);
      vagasOrfas.push(...r.vagasRestantes);
      pessoasOrfas.push(...r.pessoasRestantes);
    }
    /* Quem não entrou em balde nenhum também é órfão — e é justamente o
       caso da função que não encontrou par. */
    const emBaldes = new Set();
    for (const [, par] of baldes) par.p.forEach((p) => emBaldes.add(p));
    pg.forEach((p) => { if (!emBaldes.has(p)) pessoasOrfas.push(p); });

    if (sobraramPessoas > 0) pessoasSobrando.set(grupo, sobraramPessoas);

    /* Posição vazia de um lado e gente parada do outro, no mesmo grupo:
       alguma coisa nos dois lados não se reconheceu. Dizer QUAIS é o que
       transforma "4 sem gente" em algo que dá para resolver — na BEL,
       era o arquivo escrevendo SUPERVISOR OP. e o cadastro SUPERVISOR DE
       OPERAÇÕES. */
    if (vagasOrfas.length && pessoasOrfas.length) {
      const resume = (lista, campo) => {
        const m = new Map();
        lista.forEach((x) => {
          const k = `${x[campo] || '(sem função)'} · ${x.jornada || '?'}h/dia`;
          m.set(k, (m.get(k) || 0) + 1);
        });
        return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n}× ${k}`);
      };
      naoCasaram.push({
        grupo,
        vagas: resume(vagasOrfas, 'funcaoDim'),
        pessoas: resume(pessoasOrfas, 'funcao'),
      });
    }
  }

  /* Relatório por horário: o que a malha pediu, o que conseguiu gente e o
     que ficou descoberto. É isto que faltava aparecer antes de aplicar. */
  const porHorario = [];
  for (const [k, pede] of pedido) {
    const tem = atendido.get(k) || 0;
    porHorario.push({ horario: k, pedido: pede, atendido: tem, falta: pede - tem });
  }
  porHorario.sort((a, b) => (b.falta - a.falta) || a.horario.localeCompare(b.horario, 'pt-BR'));

  /* Os nomes antigos continuam valendo: vagasSobrando agregava por
     grupo+jornada, e quem chamava só queria contar o descompasso. */
  const vagasSobrando = new Map();
  porHorario.filter((h) => h.falta > 0).forEach((h) => vagasSobrando.set(h.horario, h.falta));

  return { atribuicoes, vagasSobrando, pessoasSobrando, porHorario, enxertos, trocasDeFuncao, naoCasaram };
}

// O botão "Comparar" só faz sentido quando existem os DOIS cenários com
// gente dentro — comparar contra vazio não diz nada. Por isso ele nasce
// escondido e aparece depois da checagem.
async function escalaAtualizarBotaoComparar() {
  const btn = document.getElementById('escala-btn-comparar');
  if (!btn) return;
  try {
    const { count } = await db.from('escala_colaborador')
      .select('matricula', { count: 'exact', head: true })
      .eq('base', window._escalaBase).eq('mes', window._escalaMes)
      .eq('cenario', escalaCenario() === 'planejada' ? 'dimensionada' : 'planejada');
    const temOutro = (count || 0) > 0;
    const temEste = (window._escalaColabs || []).length > 0;
    btn.style.display = (temOutro && temEste) ? '' : 'none';
  } catch (_) { btn.style.display = 'none'; }
}

function escalaIrParaComparador() {
  window._cmpBase = window._escalaBase;
  window._cmpMes = window._escalaMes;
  navigateTo('comparador');
}

// ══════════════════════════════════════════════════════
// COMPARADOR — Planejada × Dimensionada
//
// A Planejada é o que a base realmente vai rodar, com as particularidades
// que só quem está lá conhece. A Dimensionada é o que a malha pede. A
// comparação não existe pra dizer qual está certa — existe pra tornar a
// diferença explícita e discutível.
// ══════════════════════════════════════════════════════

// Lê um cenário SEM trocar o que está na tela.
async function escalaLerCenario(cenario) {
  const base = window._escalaBase, mes = window._escalaMes;
  /* As duas consultas eram cruas. Em escala_dia isso é 1.200 pessoas ×
     30 dias = 36 mil linhas cortadas em 1.000: o gráfico comparava menos
     de 3% da escala e parecia funcionar, porque corte do PostgREST não
     levanta erro — só devolve menos. */
  const [colabs, dias] = await Promise.all([
    escalaFetchColaboradores(base, mes, 'created_at', cenario),
    escalaFetchDias(base, mes, cenario),
  ]);
  return {
    colabs,
    dias: new Map(dias.map(d => [`${d.matricula}|${d.dia}`, d])),
  };
}

// Quantas pessoas trabalham em cada dia, num cenário.
function escalaCoberturaDoCenario(colabs, dias, ano, mesNum, diasNoMes) {
  const porDia = new Array(diasNoMes).fill(0);
  for (const c of colabs) {
    for (let d = 1; d <= diasNoMes; d++) {
      const st = dias.get(`${c.matricula}|${d}`)?.status;
      if (st === 'F' || st === 'FA' || st === 'J' || st === 'CH') continue;
      if (st !== 'T' && escalaEstaDeFerias(c.matricula, ano, mesNum, d)) continue;
      porDia[d-1]++;
    }
  }
  return porDia;
}

async function escalaCompararCenarios() {
  escalaMsg('Lendo os dois cenários...');
  const [ano, mesNum] = window._escalaMes.split('-').map(Number);
  const diasNoMes = new Date(ano, mesNum, 0).getDate();

  let plan, dim;
  try {
    [plan, dim] = await Promise.all([escalaLerCenario('planejada'), escalaLerCenario('dimensionada')]);
  } catch (e) {
    escalaMsg(escalaTraduzirErroBanco(e.message, 'Erro ao ler os cenários'), true);
    return;
  }

  if (!plan.colabs.length && !dim.colabs.length) {
    escalaMsg('Os dois cenários estão vazios — não há o que comparar.', true);
    return;
  }
  if (!dim.colabs.length) {
    escalaMsg('A Escala Dimensionada está vazia. Preencha com Staff e aplique o dimensionamento antes de comparar.', true);
    return;
  }

  const covPlan = escalaCoberturaDoCenario(plan.colabs, plan.dias, ano, mesNum, diasNoMes);
  const covDim  = escalaCoberturaDoCenario(dim.colabs, dim.dias, ano, mesNum, diasNoMes);
  const picos = [];
  for (let d = 1; d <= diasNoMes; d++) picos.push(escalaPicoDoDia(d) || 0);

  // ── Quem mudou de horário ───────────────────────────────────────
  const horarioPlan = new Map(plan.colabs.map(c => [c.matricula, c.entrada_manual || '']));
  const mudancas = [];
  for (const c of dim.colabs) {
    const antes = horarioPlan.get(c.matricula);
    const depois = c.entrada_manual || '';
    if (antes && depois && antes !== depois) {
      const delta = (escalaMinutosDeHora(depois) ?? 0) - (escalaMinutosDeHora(antes) ?? 0);
      mudancas.push({ matricula: c.matricula, nome: c.nome, antes, depois, delta });
    }
  }
  mudancas.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

  // ── Efetivo por grupo e turno ───────────────────────────────────
  const porGrupo = new Map();
  const acumula = (colabs, campo) => {
    for (const c of colabs) {
      const grupo = escalaGrupoDaFuncao(window.eoColabs?.get(c.matricula)?.funcao || c.funcao_manual || '');
      const turno = escalaSetorDoTurno(c.entrada_manual || '') || '—';
      const k = `${grupo} · ${turno}`;
      if (!porGrupo.has(k)) porGrupo.set(k, { plan: 0, dim: 0 });
      porGrupo.get(k)[campo]++;
    }
  };
  acumula(plan.colabs, 'plan');
  acumula(dim.colabs, 'dim');

  escalaMsg('');
  escalaAbrirPainelComparacao({ covPlan, covDim, picos, mudancas, porGrupo, plan, dim, ano, mesNum, diasNoMes });
}

function escalaAbrirPainelComparacao(d) {
  const { covPlan, covDim, picos, mudancas, porGrupo, plan, dim, diasNoMes, ano, mesNum } = d;
  const media = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const amplitude = (a) => a.length ? Math.max(...a) - Math.min(...a) : 0;

  const linhaDias = (titulo, valores, cor, referencia) => `
    <tr>
      <td style="padding:6px 10px;font-size:11px;color:${cor};font-weight:700;white-space:nowrap;position:sticky;left:0;background:var(--bg-surface)">${titulo}</td>
      ${valores.map((v, i) => {
        const dif = referencia ? v - referencia[i] : 0;
        const destaque = referencia && Math.abs(dif) >= 3 ? (dif < 0 ? '#fc8181' : '#63b3ed') : cor;
        return `<td style="text-align:center;padding:6px 3px;font-size:11px;color:${destaque};font-variant-numeric:tabular-nums"
          title="dia ${i+1}${referencia ? ` · ${dif > 0 ? '+' : ''}${dif} em relação à planejada` : ''}">${v}</td>`;
      }).join('')}
    </tr>`;

  const cabDias = [];
  for (let i = 1; i <= diasNoMes; i++) {
    const dow = new Date(ano, mesNum-1, i).getDay();
    const cor = dow === 0 ? '#f6ad55' : dow === 6 ? '#63b3ed' : 'var(--text-muted)';
    cabDias.push(`<th style="padding:5px 3px;font-size:10px;color:${cor};font-weight:700">${i}</th>`);
  }

  const linhasGrupo = [...porGrupo.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([k, v]) => {
      const dif = v.dim - v.plan;
      const cor = dif === 0 ? 'var(--text-muted)' : dif < 0 ? '#fc8181' : '#63b3ed';
      return `<tr>
        <td style="padding:6px 10px;font-size:12px">${k}</td>
        <td style="padding:6px 10px;text-align:center;font-size:12px;color:#00a0d2;font-weight:600">${v.plan}</td>
        <td style="padding:6px 10px;text-align:center;font-size:12px;color:#9f7aea;font-weight:600">${v.dim}</td>
        <td style="padding:6px 10px;text-align:center;font-size:12px;color:${cor};font-weight:700">${dif > 0 ? '+' : ''}${dif || '—'}</td>
      </tr>`;
    }).join('');

  const linhasMudanca = mudancas.slice(0, 30).map(m => {
    const h = Math.round(m.delta / 60 * 10) / 10;
    return `<tr>
      <td style="padding:5px 10px;font-size:11.5px;font-family:monospace">${m.matricula}</td>
      <td style="padding:5px 10px;font-size:11.5px">${escalaEscapeAttr(String(m.nome || '').slice(0, 28))}</td>
      <td style="padding:5px 10px;text-align:center;font-size:11.5px;color:#00a0d2">${m.antes}</td>
      <td style="padding:5px 10px;text-align:center;font-size:11.5px;color:#9f7aea">${m.depois}</td>
      <td style="padding:5px 10px;text-align:center;font-size:11.5px;color:${Math.abs(h) >= 4 ? '#f6ad55' : 'var(--text-muted)'}">${h > 0 ? '+' : ''}${h}h</td>
    </tr>`;
  }).join('');

  const bloco = (titulo, conteudo) => `
    <div style="padding:16px 22px;border-top:1px solid var(--border)">
      <h3 style="margin:0 0 10px;font-size:13px;font-weight:700;color:var(--text-primary)">${titulo}</h3>
      ${conteudo}
    </div>`;

  const html = `
    <div id="escala-modal-comp" style="position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:200;display:flex;align-items:center;justify-content:center;padding:24px">
      <div style="background:var(--bg-surface);border:1px solid var(--border-strong);border-radius:12px;max-width:1400px;width:100%;max-height:90vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.55)">
        <div style="padding:18px 22px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:flex-start">
          <div>
            <h2 style="margin:0;font-size:17px;font-weight:700">Planejada × Dimensionada — ${window._escalaBase} · ${window._escalaMes}</h2>
            <p style="margin:6px 0 0;font-size:12px;color:var(--text-secondary)">
              <b style="color:#00a0d2">Planejada</b>: ${plan.colabs.length} pessoas · média ${media(covPlan).toFixed(1)}/dia · amplitude ${amplitude(covPlan)}
              &nbsp;·&nbsp;
              <b style="color:#9f7aea">Dimensionada</b>: ${dim.colabs.length} pessoas · média ${media(covDim).toFixed(1)}/dia · amplitude ${amplitude(covDim)}
            </p>
          </div>
          <button class="adh-refresh-btn" onclick="document.getElementById('escala-modal-comp').remove()">Fechar</button>
        </div>

        ${bloco('Cobertura por dia', `
          <div style="overflow-x:auto">
            <table style="border-collapse:collapse;min-width:100%">
              <thead><tr><th style="position:sticky;left:0;background:var(--bg-surface)"></th>${cabDias.join('')}</tr></thead>
              <tbody>
                ${linhaDias('Planejada', covPlan, '#00a0d2', null)}
                ${linhaDias('Dimensionada', covDim, '#9f7aea', covPlan)}
                ${linhaDias('Pico da malha', picos, 'var(--text-muted)', null)}
              </tbody>
            </table>
          </div>
          <p style="margin:8px 0 0;font-size:11px;color:var(--text-muted)">
            Na linha Dimensionada, vermelho marca dia com 3 ou mais pessoas a menos que a planejada; azul, 3 ou mais a mais.
          </p>`)}

        ${bloco(`Efetivo por grupo e turno`, `
          <table style="width:100%;border-collapse:collapse">
            <thead><tr style="background:var(--bg-hover)">
              <th style="padding:7px 10px;text-align:left;font-size:10.5px;color:var(--text-muted);text-transform:uppercase">Grupo · turno</th>
              <th style="padding:7px 10px;text-align:center;font-size:10.5px;color:#00a0d2;text-transform:uppercase">Planejada</th>
              <th style="padding:7px 10px;text-align:center;font-size:10.5px;color:#9f7aea;text-transform:uppercase">Dimensionada</th>
              <th style="padding:7px 10px;text-align:center;font-size:10.5px;color:var(--text-muted);text-transform:uppercase">Diferença</th>
            </tr></thead>
            <tbody>${linhasGrupo}</tbody>
          </table>`)}

        ${bloco(`Quem muda de horário — ${mudancas.length} pessoa(s)`, mudancas.length ? `
          <table style="width:100%;border-collapse:collapse">
            <thead><tr style="background:var(--bg-hover)">
              <th style="padding:7px 10px;text-align:left;font-size:10.5px;color:var(--text-muted);text-transform:uppercase">Matrícula</th>
              <th style="padding:7px 10px;text-align:left;font-size:10.5px;color:var(--text-muted);text-transform:uppercase">Nome</th>
              <th style="padding:7px 10px;text-align:center;font-size:10.5px;color:#00a0d2;text-transform:uppercase">Planejada</th>
              <th style="padding:7px 10px;text-align:center;font-size:10.5px;color:#9f7aea;text-transform:uppercase">Dimensionada</th>
              <th style="padding:7px 10px;text-align:center;font-size:10.5px;color:var(--text-muted);text-transform:uppercase">Desloca</th>
            </tr></thead>
            <tbody>${linhasMudanca}</tbody>
          </table>
          ${mudancas.length > 30 ? `<p style="margin:8px 0 0;font-size:11px;color:var(--text-muted)">Mostrando as 30 maiores mudanças de ${mudancas.length}.</p>` : ''}
          <p style="margin:8px 0 0;font-size:11px;color:var(--text-muted)">
            Ordenado pelo tamanho do deslocamento. Acima de 4h em laranja — é a mudança que mais pesa pra quem trabalha.
          </p>`
          : `<p style="font-size:12px;color:var(--text-secondary)">Ninguém muda de horário entre os dois cenários.</p>`)}
      </div>
    </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

/* ══════════════════════════════════════════════════════
   EXPORTAÇÃO FIEL À TELA

   Já existia "Mais ações → Baixar Excel da escala". Ela serve a outro
   propósito: sai na ordem crua do banco, com as colunas da grade
   completa, e carrega o marcador que permite reimportar o arquivo depois.

   Esta aqui é outra coisa — é a FOTO do que está na tela. Mesma ordem,
   mesmos grupos, mesmas colunas, com as conferências de 6 dias e domingo
   que a grade mostra. É o arquivo que se imprime e se leva para a
   reunião, não o que se reimporta.

   Por isso ela não tem o marcador: um arquivo que parece reimportável mas
   perdeu a coluna Turno voltaria apagando turno de todo mundo.
   ══════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════
   O Excel da tela — agora uma tabela, não uma foto

   A versão anterior copiava a grade fielmente: faixas de grupo mescladas
   atravessando as 39 colunas, como na tela. Bonito de olhar e inútil de
   usar. Célula mesclada quebra o filtro e a ordenação do Excel, e a faixa
   é uma linha que não é ninguém — ao filtrar por função, ela some ou fica
   boiando no meio dos dados.

   Então o grupo virou COLUNA, que é como uma planilha representa um
   atributo repetido. O que se perde em semelhança com a tela se ganha
   em poder filtrar, ordenar e dinamizar — que é o que se faz com uma
   escala depois de baixá-la.
   ══════════════════════════════════════════════════════ */
function escalaExportarTelaExcel() {
  if (typeof XLSX === 'undefined') { escalaMsg('Biblioteca de Excel não carregou — recarregue a página.', true); return; }
  const base = window._escalaBase, mes = window._escalaMes;
  const [ano, mesNum] = mes.split('-').map(Number);
  const D = new Date(ano, mesNum, 0).getDate();
  // A mesma lista da tela: ordenada e filtrada como está sendo vista.
  const colabs = escalaColabsOrdenados(ano, mesNum, D);
  if (!colabs.length) { escalaMsg('Nada pra exportar — nenhum colaborador nessa escala ainda.', true); return; }

  const porGrupo = new Map();
  for (const c of colabs) {
    const g = escalaFuncaoGrupoDoColab(c).label || 'Sem função';
    porGrupo.set(g, (porGrupo.get(g) || 0) + 1);
  }

  /* O cabeçalho do dia sai em UMA linha. Com a quebra, o Excel precisa de
     "quebrar texto" ligado para mostrar os dois pedaços, e sem isso o dia
     da semana escondia o número. */
  const diasCab = [];
  for (let d = 1; d <= D; d++) {
    diasCab.push(`${d} ${ESCALA_DIAS_SEMANA[new Date(ano, mesNum - 1, d).getDay()].toUpperCase()}`);
  }
  const CAB = ['MATRÍCULA', 'NOME', 'GRUPO', 'FUNÇÃO', 'CH', 'ENTRADA', 'SAÍDA',
    '6 DIAS', 'DOM.', 'FOLGAS FEITAS', 'META FOLGAS', ...diasCab];

  const titulo = `${ESCALA_TITULO()} · ${base} · ${typeof adhMonthLabel === 'function' ? adhMonthLabel(mes) : mes}`;
  const linhas = [[titulo], [`Gerado em ${new Date().toLocaleString('pt-BR')}`], [], CAB];

  for (const c of colabs) {
    const info = window.eoColabs?.get(c.matricula);
    const ch = info?.ch || c.ch_manual || '';
    const entrada = escalaEntradaEfetivaDoColab(c, ano, mesNum, D) || '';
    const saida = escalaSaidaEfetivaDoColab(c, entrada, ch);
    const conteudo = escalaConteudoDoMes(c, ano, mesNum, D);

    const folgasDias = escalaFolgasDoColab(c, ano, mesNum, D, window._escalaDias);
    const agrupadas = new Set();
    for (let d = 1; d <= D; d++) {
      if (window._escalaDias.get(`${c.matricula}|${d}`)?.status === 'FA') agrupadas.add(d);
    }
    const r = escalaValidarRegrasFolga(folgasDias, ano, mesNum, D, agrupadas);
    const feitas = conteudo.filter((x) => x.status === 'F' || x.status === 'FA').length;
    const meta = escalaMetaFolgasDoColab(ch, D, ano, mesNum);

    linhas.push([
      /* Matrícula como TEXTO. Como número, o Excel come o zero à esquerda
         e a matrícula deixa de bater com a do sistema do DP. */
      String(c.matricula),
      c.nome || '',
      escalaFuncaoGrupoDoColab(c).label || 'Sem função',
      info?.funcao || c.funcao_manual || '',
      // CH como número, para somar e filtrar por faixa. "180H" não soma.
      ch ? Number(String(ch).replace(/\D/g, '')) : '',
      entrada || '', saida || '',
      // Texto, não símbolo: ✓ e ✗ viram emoji colorido em algumas fontes.
      r.maxSequencia <= 6 ? 'OK' : `${r.maxSequencia} dias`,
      r.domingos === 1 ? 'OK' : `${r.domingos} dom.`,
      /* Separadas em duas colunas numéricas. Como "5/5", não dá para
         somar, nem filtrar por quem está devendo folga. */
      feitas, meta,
      ...conteudo.map((i) => i.status || ''),
    ]);
  }

  /* As posições vazias vão para a planilha também.

     Exportar só quem tem gente devolveria o mesmo retrato incompleto que
     a tela dava antes: a malha pede 274 horários, saem 140 linhas, e a
     diferença só aparece contando no Excel. Com as vagas na planilha, o
     filtro por NOME = "(vaga)" dá a lista do que falta contratar. */
  if (escalaEhCapacity()) {
    const porGrupoGente = new Map();
    for (const c of colabs) {
      const g = escalaFuncaoGrupoDoColab(c).label || 'Sem função';
      if (!porGrupoGente.has(g)) porGrupoGente.set(g, []);
      porGrupoGente.get(g).push(c);
    }
    for (const [grupo] of escalaMalhaDoDimensionamento()) {
      const gente = porGrupoGente.get(grupo) || [];
      for (const v of escalaVagasVaziasDoGrupo(grupo, gente, ano, mesNum, D)) {
        linhas.push([
          '', '(vaga)', grupo, v.funcao || '',
          v.jornada ? v.jornada * 30 : '',
          v.entrada || '', v.saida || '',
          '', '', '', '',
          ...Array.from({ length: D }, () => ''),
        ]);
      }
    }
  }

  const ws = XLSX.utils.aoa_to_sheet(linhas);
  const NC = CAB.length;
  ws['!cols'] = [{ wch: 11 }, { wch: 32 }, { wch: 17 }, { wch: 28 }, { wch: 6 },
    { wch: 9 }, { wch: 9 }, { wch: 8 }, { wch: 8 }, { wch: 9 }, { wch: 9 },
    ...Array.from({ length: D }, () => ({ wch: 5 }))];

  /* Filtro do Excel já ligado no cabeçalho. É a diferença entre abrir o
     arquivo e usar, ou abrir e primeiro ter que montá-lo. */
  ws['!autofilter'] = { ref: XLSX.utils.encode_range(
    { s: { r: 3, c: 0 }, e: { r: linhas.length - 1, c: NC - 1 } }) };

  /* Congela as colunas de identificação e o cabeçalho, como na tela.
     Onze colunas à esquerda: tudo que diz QUEM é a pessoa fica à vista
     enquanto se rola pelos 31 dias. */
  ws['!freeze'] = { xSplit: 11, ySplit: 4 };
  ws['!views'] = [{ state: 'frozen', xSplit: 11, ySplit: 4 }];

  // Sem mesclagem nenhuma: é o que quebrava filtro e ordenação.
  delete ws['!merges'];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Escala');
  XLSX.writeFile(wb, `${ESCALA_TITULO().replace(/\s+/g, '_')}_${base}_${mes}.xlsx`);
  escalaMsg(`Arquivo baixado: ${colabs.length} pessoa(s) em ${porGrupo.size} grupo(s), com filtro pronto.`);
}

/* ═══════════════════════════════════════════════════════════════════════
   Exportar a Capacity para preencher no Excel

   A tela mostra o que o dimensionamento pede: uma linha por posição, com
   função e horário, à espera de gente. Quem monta a escala costuma fazer
   essa parte no Excel, em cima de uma planilha que alguém digitou do
   zero — e digitar do zero uma malha que o painel já conhece é onde
   nascem as posições a menos e os horários trocados.

   Esta exportação entrega a mesma malha em arquivo: os grupos viram
   abas, cada posição vira uma linha com o seu horário, e a aba BD traz o
   efetivo ativo da base. Preencher é digitar a matrícula; o nome e a
   carga horária aparecem sozinhos, puxados da BD.

   O arquivo sai no formato que o Gerenciador de Folgas lê. A única
   diferença visível em relação à tela é a ordem das colunas: função,
   horário e CH ficam à DIREITA dos dias, porque o motor de folgas exige
   os dias a partir da coluna C. Reproduzir a tela coluna por coluna
   daria um arquivo bonito que o gerador recusaria — e o único destino
   de uma escala preenchida é o gerador.
   ═══════════════════════════════════════════════════════════════════════ */
async function escalaExportarParaPreencher() {
  if (typeof XLSX === 'undefined') { escalaMsg('Biblioteca de Excel não carregou — recarregue a página.', true); return; }
  if (typeof FolgaModelos === 'undefined' || typeof fgmEfetivoDaBase !== 'function') {
    escalaMsg('O módulo de modelos não carregou — recarregue a página.', true); return;
  }
  const base = window._escalaBase, mes = window._escalaMes;
  if (!base || !mes) { escalaMsg('Escolha a base e o mês antes de exportar.', true); return; }

  const malhaPorGrupo = escalaMalhaDoDimensionamento();
  if (!malhaPorGrupo.size) {
    escalaMsg('Esta escala não tem dimensionamento carregado para o mês — é dele que saem as posições.', true);
    return;
  }

  const [ano, mesNum] = mes.split('-').map(Number);
  const D = new Date(ano, mesNum, 0).getDate();

  escalaMsg('Montando o arquivo — buscando o efetivo da base…');
  let efetivo = [];
  try {
    efetivo = (await fgmEfetivoDaBase(base)).pessoas || [];
  } catch (e) {
    /* Sem a BD o arquivo ainda serve para conferir a malha, mas não
       serve para preencher: as fórmulas não teriam de onde puxar. Vale
       mais avisar e parar do que entregar um arquivo que não faz o que
       o botão prometeu. */
    escalaMsg(`Não consegui buscar o efetivo da base (${e.message || e}). Sem ele o arquivo não se preenche sozinho.`, true);
    return;
  }

  /* Quem já está alocado entra com a matrícula preenchida.

     Você pediu a escala "sem colaboradores", e hoje ela está vazia. No
     mês em que não estiver, exportar em branco apagaria trabalho já
     feito — então a regra é a mesma da tela: a posição mostra quem
     está nela, e fica vazia quando não há ninguém.

     O casamento entre pessoa e posição é pelo horário de entrada, que é
     o mesmo critério que a tela usa para contar vaga vazia. */
  const todos = escalaColabsOrdenados(ano, mesNum, D);
  const genteDoGrupo = new Map();
  for (const c of todos) {
    const g = escalaFuncaoGrupoDoColab(c).label || 'Sem função';
    if (!genteDoGrupo.has(g)) genteDoGrupo.set(g, []);
    genteDoGrupo.get(g).push(c);
  }

  const abas = [];
  let posicoes = 0, comGente = 0, seq = 0;
  for (const [grupo, malha] of malhaPorGrupo) {
    /* Uma fila de candidatos por horário de entrada. Cada posição puxa
       da fila do seu horário; o que sobrar na fila é gente alocada num
       horário que o dimensionamento não pede mais, e fica de fora. */
    const fila = new Map();
    for (const c of genteDoGrupo.get(grupo) || []) {
      const e = escalaEntradaEfetivaDoColab(c, ano, mesNum, D);
      if (!e) continue;
      if (!fila.has(e)) fila.set(e, []);
      fila.get(e).push(c);
    }

    /* O BLOCO da planilha é o HORÁRIO, não o local.

       Quando o local entrou na identificação da posição, cada local
       virou um bloco seu: quatro posições da triagem, três linhas de
       total, uma em branco; duas do bolsão, três linhas de total, uma
       em branco. Numa aba de 662 posições sobrava mais moldura do que
       conteúdo, e os títulos saíam todos iguais, porque o título diz o
       horário e quem distinguia era a coluna GRUPO.

       O estrago maior era mecânico. O motor equilibra a cobertura
       DENTRO do bloco: num bloco de duas posições, "cobertura" não
       quer dizer nada, a escala de cor pinta 1 de vermelho e 2 de
       verde, e as folgas passam a ser decididas de dois em dois em vez
       de olhar as 29 pessoas daquele horário.

       Então as posições do mesmo horário voltam a um bloco só,
       ordenadas por local, e o local continua inteiro na coluna GRUPO
       — que é onde ele serve para ler, filtrar e conferir. O detalhe
       por local, que o bloco dava de graça, passou para a aba RESUMO. */
    const porHorario = new Map();
    for (const [, h] of malha) {
      const funcao = h.funcao || [...(h.funcoes || [])][0] || '';
      const k = `${funcao}|${h.entrada || ''}|${h.saida || ''}`;
      if (!porHorario.has(k)) porHorario.set(k, { funcao, entrada: h.entrada, saida: h.saida, itens: [] });
      porHorario.get(k).itens.push(h);
    }

    const grupos = [];
    for (const [, bloco] of porHorario) {
      /* Dentro do bloco, os locais em ordem alfabética e sempre a
         mesma: duas exportações do mesmo mês têm de sair iguais, senão
         não dá para comparar uma com a outra. */
      bloco.itens.sort((a, b) => String(a.setor || '').localeCompare(String(b.setor || ''), 'pt-BR'));
      const funcao = bloco.funcao;
      const pessoas = [];
      for (const h of bloco.itens) {
      const quantas = (h.pedido || 0) + (h.extra || 0);
      if (!quantas) continue;
      for (let i = 0; i < quantas; i++) {
        const c = (fila.get(h.entrada) || []).shift();
        if (c) comGente++;
        posicoes++;
        pessoas.push({
          posicao: true,
          mat: c ? c.matricula : null,
          funcao, grupo: h.setor || '', entrada: h.entrada, saida: h.saida,
          /* A carga mensal que esta posição planeja. O dimensionamento
             guarda a jornada DIÁRIA ("6H"); a meta de folgas do mês sai
             da carga MENSAL, então a jornada é convertida pela mesma
             tabela de CH que a planilha carrega. É estimativa: vale
             enquanto a posição está vazia e some assim que alguém for
             digitado, quando passa a valer a CH da pessoa. */
          chPlanejada: escalaChMensalDaJornada(h.jornada),
          chave: `V-${String(++seq).padStart(4, '0')}`,
        });
      }
      }
      if (!pessoas.length) continue;
      /* O título diz o horário, o tamanho do bloco e quantos locais
         ele reúne — a informação que o leitor precisa antes de descer
         29 linhas para descobrir. */
      const locais = new Set(pessoas.map((p) => p.grupo).filter(Boolean));
      grupos.push({
        nome: `${String(funcao || 'SEM FUNÇÃO').toUpperCase()}`
          + `${bloco.entrada ? ` — ${bloco.entrada} ÀS ${bloco.saida || '--:--'}` : ''}`
          + ` · ${pessoas.length} posiç${pessoas.length === 1 ? 'ão' : 'ões'}`
          + (locais.size > 1 ? ` em ${locais.size} locais` : ''),
        pessoas,
      });
    }
    if (grupos.length) {
      abas.push({
        nome: grupo, titulo: grupo, grupos,
        /* Uma folga curta no fim de cada aba, para quem precisar
           acrescentar alguém que o dimensionamento não previu. Curta de
           propósito: o grosso das linhas tem de ser posição de verdade,
           senão o arquivo deixa de ser o espelho da malha. */
        linhasFormula: 20,
      });
    }
  }

  if (!abas.length) { escalaMsg('O dimensionamento deste mês não pede nenhuma posição.', true); return; }

  /* As folgas saem geradas, mesmo nas posições sem ninguém.

     Sem isto o arquivo abria com o mês todo em branco, e não havia como
     saber quantos estariam no posto em cada dia — que é a pergunta que
     a escala existe para responder antes de a operação começar.

     A geração não tem caminho próprio: monta-se o MESMO arquivo com
     cada posição ocupada por uma vaga, entrega-se ao motor de folgas de
     sempre e lê-se o que ele escreveu. Uma posição vazia é literalmente
     uma vaga em aberto — o motor já sabe tratar disso, inclusive
     contando-a na cobertura. */
  escalaMsg('Montando o arquivo — distribuindo as folgas das posições…');
  let geradas = 0;
  try {
    const porChave = new Map();
    const abasVaga = abas.map((a) => ({
      nome: a.nome, titulo: a.titulo, linhasFormula: 0,
      grupos: a.grupos.map((g) => ({
        nome: g.nome,
        pessoas: g.pessoas.map((p) => {
          porChave.set(p.chave, p);
          return { mat: p.chave, nome: p.funcao || 'POSIÇÃO', vaga: true,
            ch: p.chPlanejada, entrada: p.entrada, saida: p.saida };
        }),
      })),
    }));
    const wbGerar = FolgaModelos.construirLivre({
      ano, mes0: mesNum - 1, base, abas: abasVaga, instrucoes: false,
    });
    const E = window.FolgaEngine;
    const modelo = E.buildModel(await E.loadWorkbook(XLSX.write(wbGerar, { bookType: 'xlsx', type: 'array' })));
    const st = Object.assign(E.defaultSettings(), { regime: '5x2' });
    E.generate(modelo, st, { passes: 4 });
    for (const sh of modelo.sheets) for (const b of sh.blocks) for (const g of b.groups) for (const e of g.emps) {
      const p = porChave.get(String(e.mat));
      if (!p) continue;
      p.dias = e.gen.map((c, i) => e.manual[i] || c || '');
      geradas += p.dias.filter(Boolean).length;
    }
  } catch (e) {
    /* Falhar a distribuição não pode custar o arquivo: a malha e a BD
       continuam valendo, e preencher folga à mão é o que se fazia
       antes. O aviso vai junto para ninguém achar que o mês em branco
       é o resultado. */
    console.warn('[escala] não consegui gerar as folgas da exportação:', e && e.stack);
    if (typeof window !== 'undefined') window.__erroGerar = String(e && e.stack || e);
    escalaMsg(`Não consegui distribuir as folgas (${e && e.message}). O arquivo sai com os dias em branco.`, true);
  }

  /* Os feriados que ESTA base tem, não só os nacionais.

     O construtor de modelos sabe calcular os nacionais sozinho, mas o
     painel carrega também os municipais e os da base, e é por eles que
     a escala muda de verdade. Passá-los aqui faz a coluna do feriado
     sair vermelha no Excel pelo mesmo critério da tela. */
  const feriadosDoMes = [];
  for (const [iso, f] of (window._escalaFeriados || new Map())) {
    const [a, m, d] = String(iso).split('-').map(Number);
    if (a === ano && m === mesNum) feriadosDoMes.push(d);
  }

  const wb = FolgaModelos.construirLivre({
    ano, mes0: mesNum - 1, base, abas, efetivo, feriados: feriadosDoMes.length ? feriadosDoMes : undefined,
    subtitulo: `${base} · ${typeof adhMonthLabel === 'function' ? adhMonthLabel(mes) : mes} · posições do dimensionamento`,
  });
  await FolgaModelos.gravar(wb, `Escala_para_preencher_${base}_${mes}.xlsx`, wb._abasEscala);

  const semPosicao = todos.length - comGente;
  escalaMsg(`Arquivo baixado: ${posicoes} posição(ões) em ${abas.length} aba(s), ${comGente} já com gente`
    + `${geradas ? `, ${geradas} folga(s) já distribuídas no regime 5x2` : ''}.`
    + ` Na planilha, digite a matrícula e o nome aparece — o efetivo da base está na aba BD.`
    + (semPosicao > 0 ? ` ${semPosicao} pessoa(s) da escala não entraram: não têm posição no dimensionamento deste mês.` : ''));
}

/* A carga MENSAL que corresponde a uma jornada diária.

   O dimensionamento guarda a jornada do dia ("6H"); a meta de folgas do
   mês sai da carga mensal, que é o que a tabela de CH da planilha
   entende. A volta não é unívoca — 100h e 120h têm a mesma jornada de
   4h —, e nesses casos vale a que a operação mais usa: no cadastro de
   GRU são 171 pessoas em 120h contra 80 em 100h.

   É estimativa, e só vale enquanto a posição está vazia: assim que uma
   matrícula é digitada, a planilha passa a usar a CH da pessoa. */
function escalaChMensalDaJornada(jornada) {
  const j = Number(jornada) || 0;
  return ({ 2: 60, 3: 90, 4: 120, 6: 180, 7: 210 })[j] || 180;
}

/* ═══════════════════════════════════════════════════════════════════════
   Importar a escala preenchida no Excel

   O caminho de ida já existe: a Capacity exporta as posições do
   dimensionamento, a pessoa digita as matrículas no Excel e o painel
   distribui as folgas. Faltava a volta — e sem ela o trabalho feito na
   planilha ficava preso nela.

   Esta importação é diferente da que já havia ("Importar escala do
   Excel"). Aquela lê o arquivo achatado do "Baixar Excel da escala",
   ignora matrícula que não esteja na escala e nunca acrescenta ninguém.
   Esta lê o arquivo de preencher — várias abas, grupos, posições — e faz
   o contrário: o Excel passa a ser a verdade do mês. Quem foi digitado
   lá entra, com o nome que a BD deu; quem sumiu de lá sai; os dias do
   mês passam a ser os do arquivo.

   Quem lê o arquivo é o motor de folgas, o mesmo que lê qualquer escala
   subida no Gerenciador. Escrever um segundo leitor para o arquivo que
   nós mesmos geramos seria criar duas interpretações do mesmo formato.
   ═══════════════════════════════════════════════════════════════════════ */

/* AF é como o motor chama afastamento; o painel chama J. O resto tem o
   mesmo nome dos dois lados. */
const ESCALA_COD_DO_MOTOR = { F: 'F', FA: 'FA', L: 'L', K: 'K', CH: 'CH', AF: 'J' };

function escalaImportarPreenchida(input) {
  const file = input?.files?.[0];
  if (!file) return;
  input.value = '';
  if (escalaVerificarTravada()) return;
  const leitor = new FileReader();
  leitor.onload = async (e) => {
    try { await escalaAplicarPreenchida(new Uint8Array(e.target.result)); }
    catch (err) { escalaMsg(escalaTraduzirErroBanco(err.message || String(err), 'Erro ao importar'), true); }
  };
  leitor.readAsArrayBuffer(file);
}

async function escalaAplicarPreenchida(bytes) {
  const E = window.FolgaEngine;
  if (!E) { escalaMsg('O motor de folgas não carregou — recarregue a página.', true); return; }
  const base = window._escalaBase, mes = window._escalaMes, cen = escalaCenario();
  if (!base || !mes) { escalaMsg('Escolha a base e o mês antes de importar.', true); return; }

  escalaMostrarLoading('Lendo a planilha…');
  let wb, model;
  try {
    wb = await E.loadWorkbook(bytes);
    model = E.buildModel(wb);
  } catch (err) {
    escalaGradeAtualiza();
    /* A dica vinha junto do motor e era jogada fora na hora de montar a
       mensagem: ficava "não achei ninguém" sem dizer o que procurar.
       Ela é a metade acionável do diagnóstico. */
    const diag = (err.diagnostico || [])
      .map((d) => `   ${d.aba}: ${d.motivo}${d.dica ? ' ' + d.dica : ''}`).join('\n');
    escalaMsg(`Não consegui ler a planilha: ${err.message}${diag ? '\n' + diag : ''}`, true);
    return;
  }
  escalaGradeAtualiza();

  /* O mês do arquivo tem de ser o mês da tela. Importar janeiro por cima
     de fevereiro não dá erro em lugar nenhum: grava tudo no mês errado e
     só aparece quando alguém abre a escala e não reconhece nada. */
  const [ano, mesNum] = mes.split('-').map(Number);
  if (model.month.year !== ano || model.month.month !== mesNum - 1) {
    escalaMsg(`A planilha é de ${model.month.label} e a tela está em ${mes}.`
      + ' Troque o mês no topo ou exporte o arquivo do mês certo.', true);
    return;
  }
  const D = model.month.days;

  /* Função e horário de cada linha vêm das colunas que o motor não lê:
     ele entende matrícula, nome, dias e CH, mas a função é referência de
     quem monta. Pego direto da célula, pela linha que o próprio motor
     informou. */
  const celulasDaAba = new Map(wb.sheets.map((s) => [s.name, s.cells]));

  /* O cadastro da base, para fechar o que a planilha deixou pela
     metade.

     Quem preenche o arquivo tem dois caminhos: digitar a matrícula, e o
     nome vem por fórmula da aba BD; ou escrever o nome direto na coluna
     do nome, que é o que a maioria faz — é a coluna que a pessoa está
     lendo. O segundo caminho deixa a linha sem matrícula, e matrícula é
     a chave de tudo no painel: sem ela não há colaborador, não há dia,
     não há nada para gravar.

     Então a matrícula é procurada pelo nome, aqui, contra o efetivo
     ativo da base — o mesmo que a exportação usou para montar a BD. Quem
     não for encontrado não entra, e a tela diz quem foi, com o nome
     escrito e a linha: é um erro de digitação ou alguém que não está no
     cadastro, e os dois se resolvem antes de importar, não depois. */
  const porNomeCadastro = new Map();
  const porMatCadastro = new Map();
  const nomesAmbiguos = new Set();
  if (typeof fgmEfetivoDaBase === 'function') {
    try {
      for (const p of (await fgmEfetivoDaBase(base)).pessoas || []) {
        const n = escalaNormNomePessoa(p.nome);
        porMatCadastro.set(escalaNormMatricula(p.mat), p);
        if (!n) continue;
        /* Dois homônimos no cadastro: não dá para escolher por nome, e
           escolher errado troca a escala de duas pessoas. */
        if (porNomeCadastro.has(n) && escalaNormMatricula(porNomeCadastro.get(n).mat) !== escalaNormMatricula(p.mat)) {
          nomesAmbiguos.add(n);
        } else porNomeCadastro.set(n, p);
      }
    } catch (e) {
      /* Sem cadastro só entra quem tem matrícula digitada — que é o
         comportamento antigo. Vale avisar: o resto vai ficar de fora. */
      console.warn('[escala] não consegui buscar o efetivo da base na importação:', e);
    }
  }

  const doArquivo = new Map();      // matrícula -> { nome, turno, entrada, saida, funcao, dias }
  const semMatricula = [];
  const semCadastro = [];
  const foraDaBD = [];
  for (const sh of model.sheets) {
    const cells = celulasDaAba.get(sh.name);
    for (const b of sh.blocks) for (const g of b.groups) for (const emp of g.emps) {
      if (emp.vaga) continue;                       // posição ainda em aberto: não é gente
      let mat = escalaNormMatricula(emp.mat);
      let matGravada = String(emp.mat ?? '').trim();
      let nome = String(emp.name || '').trim();

      /* Nome escrito à mão, sem matrícula: o cadastro diz quem é. */
      if (!mat && nome) {
        const n = escalaNormNomePessoa(nome);
        if (nomesAmbiguos.has(n)) {
          semCadastro.push(`${nome} (${sh.name} linha ${emp.row}) — há mais de um com esse nome no cadastro`);
          continue;
        }
        const achado = porNomeCadastro.get(n);
        if (!achado) { semCadastro.push(`${nome} (${sh.name} linha ${emp.row})`); continue; }
        mat = escalaNormMatricula(achado.mat);
        matGravada = String(achado.mat).trim();
        nome = String(achado.nome || nome).trim();
      }

      /* Matrícula digitada e nome em branco: ou o leitor não recalculou
         a fórmula, ou a matrícula não está na BD. O cadastro resolve o
         primeiro caso, que é o comum. */
      if (mat && !nome) {
        const achado = porMatCadastro.get(mat);
        if (achado && achado.nome) nome = String(achado.nome).trim();
      }

      if (!mat) continue;
      if (!nome) { semMatricula.push(`${sh.name} linha ${emp.row}`); continue; }
      const dias = {};
      for (let d = 1; d <= D; d++) {
        const bruto = String(emp.fixed[d - 1] || '').trim().toUpperCase();
        if (!bruto) continue;
        const st = ESCALA_COD_DO_MOTOR[bruto];
        if (st) dias[d] = st;
      }
      const anterior = doArquivo.get(mat);
      if (anterior) { foraDaBD.push(`${mat} aparece em ${anterior.turno} e em ${sh.name}`); continue; }
      doArquivo.set(mat, {
        matricula: matGravada, nome, turno: sh.name,
        entrada: emp.entrada || null, saida: emp.saida || null,
        funcao: cells ? String(cells.get('C' + emp.row) || '').trim() : '',
        ch: emp.ch || null, dias,
      });
    }
  }

  if (!doArquivo.size) {
    escalaMsg('Não achei nenhuma pessoa preenchida na planilha — só posições em branco.', true);
    return;
  }

  // ── O que muda ────────────────────────────────────────────────────
  const naTela = new Map((window._escalaColabs || []).map((c) => [escalaNormMatricula(c.matricula), c]));
  const entram = [...doArquivo.keys()].filter((m) => !naTela.has(m));
  const saem = [...naTela.keys()].filter((m) => !doArquivo.has(m));

  let diasGravar = 0, diasApagar = 0;
  const marcacoes = [];
  for (const [, p] of doArquivo) {
    for (let d = 1; d <= D; d++) {
      const chave = `${p.matricula}|${d}`;
      const atual = window._escalaDias.get(chave);
      const novo = p.dias[d] || null;
      if (novo && (!atual || atual.status !== novo)) { marcacoes.push({ matricula: p.matricula, dia: d, status: novo }); diasGravar++; }
      else if (!novo && atual) diasApagar++;
    }
  }

  const resumo = [
    `IMPORTAR A ESCALA PREENCHIDA — ${base} · ${mes}`,
    ``,
    `${doArquivo.size} pessoa(s) na planilha, em ${model.sheets.length} aba(s)`,
    `${entram.length} entram na escala do mês`,
    `${saem.length} saem (estão na escala e não estão na planilha)`,
    `${diasGravar} marcação(ões) a gravar · ${diasApagar} a apagar`,
    ``,
    `A planilha passa a ser a verdade do mês: o que estiver lançado no`,
    `painel e não estiver nela será apagado.`,
  ];
  if (semMatricula.length) {
    resumo.push(``, `${semMatricula.length} linha(s) com matrícula e sem nome serão ignoradas:`,
      `   ${semMatricula.slice(0, 6).join(' · ')}${semMatricula.length > 6 ? ' …' : ''}`);
  }
  /* Quem foi escrito à mão e não existe no cadastro ativo da base. É a
     lista que mais importa aqui: são pessoas que o gestor digitou e que
     NÃO vão entrar — e sem o aviso, a escala viria calada com gente a
     menos. */
  if (semCadastro.length) {
    resumo.push(``, `${semCadastro.length} nome(s) que não achei no cadastro ativo da base — ficam de fora:`,
      ...semCadastro.slice(0, 8).map((x) => `   ${x}`),
      ...(semCadastro.length > 8 ? [`   e mais ${semCadastro.length - 8}`] : []),
      `Confira a grafia na aba BD da planilha, ou digite a matrícula na coluna A.`);
  }
  if (foraDaBD.length) {
    resumo.push(``, `${foraDaBD.length} matrícula(s) repetida(s) — vale a primeira:`,
      ...foraDaBD.slice(0, 6).map((x) => `   ${x}`));
  }
  if (saem.length) {
    resumo.push(``, `Saem: ${saem.slice(0, 8).map((m) => naTela.get(m)?.nome || m).join(', ')}`
      + (saem.length > 8 ? ` e mais ${saem.length - 8}` : ''));
  }
  resumo.push(``, `Confirma?`);
  if (!confirm(resumo.join('\n'))) { escalaMsg('Importação cancelada — nada foi alterado.'); return; }

  // ── Gravação ──────────────────────────────────────────────────────
  escalaMostrarLoading('Importando a escala preenchida…');
  const agora = new Date();
  /* `currentUser` é global solta do app.js: referenciar direto quebra
     onde ela não existe, e uma importação não pode depender disso. */
  const autor = (typeof currentUserProfile !== 'undefined' && currentUserProfile?.id)
    || (typeof currentUser !== 'undefined' && currentUser?.id) || null;
  const LOTE = 200;
  const total = doArquivo.size + saem.length + marcacoes.length;
  let feito = 0;
  try {
    /* 1. As pessoas: quem entra e quem fica, com o turno e o horário da
          planilha. Upsert, não insert: quem já estava recebe o horário
          novo em vez de duplicar. */
    const linhas = [...doArquivo.values()].map((p) => ({
      base, mes, cenario: cen, matricula: p.matricula, nome: p.nome,
      turno: p.turno, entrada_manual: p.entrada || null, saida_manual: p.saida || null,
      created_by: autor,
    }));
    for (let i = 0; i < linhas.length; i += LOTE) {
      const { error } = await db.from('escala_colaborador')
        .upsert(linhas.slice(i, i + LOTE), { onConflict: 'base,mes,cenario,matricula' });
      if (error) throw new Error(error.message);
      escalaLoadingAtualiza((feito = Math.min(i + LOTE, linhas.length)), total);
    }

    /* 2. Quem saiu. Os dias vão junto: deixar as marcações de alguém que
          não está mais na escala cria linha órfã, que reaparece no dia em
          que a pessoa voltar. */
    for (const m of saem) {
      const c = naTela.get(m);
      if (!c) continue;
      const alvo = db.from('escala_dia').delete()
        .eq('base', base).eq('mes', mes).eq('cenario', cen).eq('matricula', c.matricula);
      const r1 = await alvo;
      if (r1.error) throw new Error(r1.error.message);
      const r2 = await db.from('escala_colaborador').delete()
        .eq('base', base).eq('mes', mes).eq('cenario', cen).eq('matricula', c.matricula);
      if (r2.error) throw new Error(r2.error.message);
      for (let d = 1; d <= D; d++) window._escalaDias.delete(`${c.matricula}|${d}`);
      escalaLoadingAtualiza(++feito, total);
    }

    /* 3. Os dias de quem ficou. Apaga o mês inteiro de cada um e grava o
          que a planilha traz — é o que "a planilha é a verdade do mês"
          significa, e é mais previsível que casar marcação por marcação. */
    const mats = [...doArquivo.values()].map((p) => p.matricula);
    for (let i = 0; i < mats.length; i += 50) {
      const { error } = await db.from('escala_dia').delete()
        .eq('base', base).eq('mes', mes).eq('cenario', cen).in('matricula', mats.slice(i, i + 50));
      if (error) throw new Error(error.message);
    }
    for (const p of doArquivo.values()) for (let d = 1; d <= D; d++) window._escalaDias.delete(`${p.matricula}|${d}`);

    const payload = [];
    for (const p of doArquivo.values()) {
      for (const [d, status] of Object.entries(p.dias)) {
        payload.push({ base, mes, cenario: cen, matricula: p.matricula, dia: Number(d),
          status, origem: 'excel', updated_at: agora, updated_by: autor });
      }
    }
    for (let i = 0; i < payload.length; i += LOTE) {
      const { error } = await db.from('escala_dia')
        .upsert(payload.slice(i, i + LOTE), { onConflict: 'base,mes,cenario,matricula,dia' });
      if (error) throw new Error(error.message);
      escalaLoadingAtualiza(Math.min(feito + i + LOTE, total), total);
    }
    payload.forEach((x) => window._escalaDias.set(`${x.matricula}|${x.dia}`, x));

    /* Relê a escala do banco: entraram e saíram pessoas, e redesenhar
       por cima da lista antiga mostraria uma escala que não existe
       mais. */
    window._escalaColabs = await escalaFetchColaboradores(base, mes, 'created_at');
    escalaGradeAtualiza();
    escalaMsg(`Importado: ${doArquivo.size} pessoa(s) na escala (${entram.length} nova(s), ${saem.length} removida(s))`
      + ` e ${payload.length} marcação(ões) do mês.`);
  } catch (err) {
    escalaGradeAtualiza();
    escalaMsg(escalaTraduzirErroBanco(err.message, 'Erro ao importar'), true);
  }
}
