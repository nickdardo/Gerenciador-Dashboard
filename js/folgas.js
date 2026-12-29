// ══════════════════════════════════════════════════════
// GERADOR DE FOLGAS — aba do Admin
//
// Ferramenta separada da Escala Online, de propósito. A Escala Online monta
// a escala do zero no banco; esta aqui pega uma planilha que já existe, no
// formato próprio de quem a mantém, preenche as folgas e devolve o MESMO
// arquivo com a formatação intacta.
//
// Por que não reaproveita o SheetJS que o painel já carrega: o SheetJS livre
// reescreve a planilha e perde formatação, fórmulas e mesclagens. O motor
// (folgas-engine.js) lê e regrava o zip/XML do .xlsx na mão justamente pra
// alterar só as células dos dias e não tocar em mais nada.
//
// O solver também é diferente: programação dinâmica por colaborador, que
// encontra o ótimo dado o custo de cada dia — enquanto a Escala Online usa
// busca local com múltiplas tentativas. Ver MIGRACAO-GERADOR-FOLGAS.md.
// ══════════════════════════════════════════════════════

// A aba do Admin carrega só um cartão. A ferramenta em si abre sobreposta ao
// painel, numa camada com rolagem própria — a grade de 31 dias renderizada
// dentro da página fazia o navegador refluir o Admin inteiro a cada rolagem.
function adminFolgasTab(el) {
  el.innerHTML = folgasLauncherHTML();
  folgasLauncherMontar();
}

/* ─────────────────────────────────────────────────────────────────────
   PÁGINA DO MENU — Gerenciador de Folgas

   A mesma ferramenta, agora como porta de entrada do mês em vez de aba
   escondida no Admin. O que a página acrescenta ao cartão do Admin é o
   que faltava para ela se bastar: os modelos de planilha. Sem eles, o
   fluxo só servia para quem JÁ tinha uma escala no formato certo — quem
   não tinha não tinha por onde começar.
   ───────────────────────────────────────────────────────────────────── */
function pageFolgas(el) {
  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Gerenciador de Folgas</h1>
        <p class="page-sub">Baixe o modelo, preencha com a sua equipe e suba de volta — a distribuição das folgas é feita aqui, no seu navegador.</p>
      </div>
    </div>
    <div id="fg-modelos"></div>
    <div id="fg-launcher"></div>
    <div id="fg-conferir"></div>`;

  document.getElementById('fg-modelos').innerHTML = fgmBlocoHTML();
  document.getElementById('fg-launcher').innerHTML = folgasLauncherHTML({
    eyebrow: 'Com a planilha preenchida · escala 6x1, 5x2 e 5x2 equilibrada',
    titulo: 'Suba o arquivo e gere as folgas',
  });
  folgasLauncherMontar();
  fgmMontar();
  /* O conferente é um cartão à parte, e de propósito: ele não gera nada,
     não mexe no que o Gerenciador carregou e responde a outra pergunta —
     "a escala que me mandaram está legal?". Se não estiver carregado na
     página, o Gerenciador continua funcionando sem ele. */
  const cf = document.getElementById('fg-conferir');
  if (cf && typeof conferirCardHTML === 'function') {
    cf.innerHTML = conferirCardHTML();
    conferirMontar();
  }
}

/* ---------------------------------------------------------- cartão da aba */
/* `opts.titulo` / `opts.eyebrow` existem porque o mesmo cartão aparece em
   dois lugares com pesos diferentes. Na aba do Admin ele É a ferramenta,
   e leva o nome dela. Na página do menu ele é o passo seguinte ao
   download do modelo, e repetir "Gerador de Folgas" logo abaixo de
   "Gerenciador de Folgas" dava três títulos na mesma tela. */
function folgasLauncherHTML(opts = {}) {
  // Três entradas, na ordem em que o trabalho acontece. Os passos 1 e 3 são
  // caminhos alternativos para a mesma coisa — os cursos do mês —, e por isso
  // os dois são opcionais: um serve para quando as datas ainda estão abertas,
  // o outro para quando já estão fechadas. Só a escala é obrigatória.
  // ids preservados: o resto do módulo já conversa com eles
  const passo = (n, ids, tit, selo, txt, sub, icone) => `
    <label class="fg-passo ${selo === 'obrigatório' ? 'req' : ''}" id="${ids.drop}" for="${ids.file}">
      <input type="file" id="${ids.file}" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">
      <span class="fg-passo-n">${n}</span>
      <span class="fg-passo-txt">
        <span class="fg-passo-tit">${tit}<em class="fg-selo ${selo === 'obrigatório' ? 'req' : ''}">${selo}</em></span>
        <span class="fg-passo-desc">${txt}</span>
        <span class="fg-passo-drop">${icone}<b>Solte o arquivo aqui</b> ou clique para escolher<span class="fg-passo-sub">${sub}</span></span>
      </span>
      <span class="fg-passo-ok" id="${ids.nome}"></span>
    </label>`;

  const icoCal = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4M16 2v4M3 10h18"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 14h3M8 18h6"/></svg>`;
  const icoDoc = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6M12 11v8"/></svg>`;
  const icoLista = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h11l3 3v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8 7h6M8 11h8M8 15h5"/></svg>`;

  return `
  <div class="fg-scope fg-wrap fg-launcher">
    <div class="fg-top">
      <div>
        <div class="fg-eyebrow">${opts.eyebrow || 'Escala 6x1 · distribuição automática'}</div>
        <h2 class="fg-title">${opts.titulo || 'Gerador de Folgas'}</h2>
      </div>
      <div class="fg-actions">
        <button class="fg-btn fg-primary" id="fgl-open" type="button">Abrir gerador</button>
      </div>
    </div>

    <div class="fg-como">
      <h3>Como funciona</h3>
      <p>A escala é a base de tudo — sem ela o painel não tem o que distribuir. Os cursos entram de duas maneiras,
         e você usa a que combinar com o seu mês:</p>
      <div class="fg-como-vias">
        <div class="fg-via">
          <span class="fg-via-n">Ainda escolhendo as datas</span>
          Suba a <b>programação</b> no passo 1 junto com a escala. O painel propõe as datas que menos
          afetam a operação, você confere e baixa a planilha preenchida.
        </div>
        <div class="fg-via">
          <span class="fg-via-n">Datas já fechadas</span>
          Pule o passo 1 e suba o <b>arquivo de cursos</b> no passo 3, com as datas que você já recebeu.
        </div>
      </div>
      <p class="fg-como-fim">Nos dois caminhos o fim é o mesmo: o gerador lança os cursos como <b>K</b> e
         distribui as folgas em volta deles, respeitando 6x1, domingo único e a meta do mês.</p>
    </div>

    ${passo(1, { drop: 'fgl-pdrop', file: 'fgl-pfile', nome: 'fgl-pfile-name' }, 'Programação de cursos', 'opcional',
      'A planilha com as abas <b>CURSOS</b> e <b>JANELAS</b>, com a coluna DATA em branco no que você quer que o painel resolva. Linha que já tiver data fica travada.',
      'Só isto não gera nada — é preciso a escala do passo 2 para medir o impacto.', icoCal)}

    ${passo(2, { drop: 'fgl-drop', file: 'fgl-file', nome: 'fgl-file-name' }, 'Escala do mês', 'obrigatório',
      'A planilha da escala, como ela já é hoje. O arquivo é lido só neste navegador — nada sobe pro banco.',
      'Ao terminar de ler, a tela cheia abre sozinha.', icoDoc)}

    ${passo(3, { drop: 'fgl-cdrop', file: 'fgl-cfile', nome: 'fgl-cfile-name' }, 'Cursos do mês', 'opcional',
      'O arquivo com as datas já decididas — o que você recebe pronto, ou a programação que baixou no passo 1. Dele só leio <b>matrícula</b> e <b>data</b>.',
      'Pode carregar antes ou depois da escala.', icoLista)}

    <div id="fgl-status" class="fg-lstatus"></div>
  </div>`;
}

// Estado do cartão: reflete o que já está carregado, sem montar a grade.
function folgasLauncherSync() {
  const box = document.getElementById('fgl-status');
  if (!box) return;
  const S = window._fgState;
  if (!S || !S.model || S.sample) { box.innerHTML = ''; return; }
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let gen = 0, err = 0;
  for (const s of S.model.sheets) for (const b of s.blocks) for (const g of b.groups) for (const e of g.emps) {
    gen += e.gen.filter(Boolean).length + e.manual.filter(Boolean).length;
    err += (e.issues || []).filter((i) => i.lv === 'erro').length;
  }
  box.innerHTML = `
    <div class="stat"><span class="k">Arquivo</span><span class="v" style="font-size:14px">${esc(S.file || '—')}</span></div>
    <div class="stat"><span class="k">Mês</span><span class="v">${esc(S.model.month.label)}</span></div>
    <div class="stat"><span class="k">Colaboradores</span><span class="v">${S.model.empCount}<small>em ${S.model.sheets.length} aba${S.model.sheets.length > 1 ? 's' : ''}</small></span></div>
    <div class="stat"><span class="k">Folgas lançadas</span><span class="v">${gen}</span></div>
    <div class="stat ${err ? 'bad' : ''}"><span class="k">Regras quebradas</span><span class="v">${err}</span></div>`;
}

function folgasLauncherMontar() {
  const drop = document.getElementById('fgl-drop');
  const inp = document.getElementById('fgl-file');
  document.getElementById('fgl-open').addEventListener('click', () => folgasAbrir());
  inp.addEventListener('change', (ev) => { const f = ev.target.files[0]; if (f) folgasAbrir(f); });
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (ev) => { ev.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (ev) => { ev.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (ev) => { const f = ev.dataTransfer.files[0]; if (f) folgasAbrir(f); });

  // Cursos: não abre a tela cheia sozinho. Guarda o arquivo e, se a escala já
  // estiver carregada, aplica na hora; senão espera a escala chegar.
  const cdrop = document.getElementById('fgl-cdrop');
  const cinp = document.getElementById('fgl-cfile');
  const pegar = (f) => { if (f) folgasCarregarCursos(f); };
  cinp.addEventListener('change', (ev) => pegar(ev.target.files[0]));
  ['dragenter', 'dragover'].forEach((t) => cdrop.addEventListener(t, (ev) => { ev.preventDefault(); cdrop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => cdrop.addEventListener(t, (ev) => { ev.preventDefault(); cdrop.classList.remove('over'); }));
  cdrop.addEventListener('drop', (ev) => { ev.preventDefault(); pegar(ev.dataTransfer.files[0]); });

  const pdrop = document.getElementById('fgl-pdrop');
  const pinp = document.getElementById('fgl-pfile');
  const pegarP = (f) => { if (f) folgasCarregarProgramacao(f); };
  pinp.addEventListener('change', (ev) => pegarP(ev.target.files[0]));
  ['dragenter', 'dragover'].forEach((t) => pdrop.addEventListener(t, (ev) => { ev.preventDefault(); pdrop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => pdrop.addEventListener(t, (ev) => { ev.preventDefault(); pdrop.classList.remove('over'); }));
  pdrop.addEventListener('drop', (ev) => { ev.preventDefault(); pegarP(ev.dataTransfer.files[0]); });

  folgasLauncherSync();
}

function folgasCarregarProgramacao(file) {
  folgasEnsureOverlay();
  if (window._fgLoadProg) window._fgLoadProg(file);
}

// Ponto de entrada do arquivo de cursos, usado pelo cartão e pela camada.
// A camada precisa existir porque é lá que moram o parser e o estado.
function folgasCarregarCursos(file) {
  folgasEnsureOverlay();
  if (window._fgLoadCursos) window._fgLoadCursos(file);
}

/* ------------------------------------------------- abrir / fechar a camada */
// A camada é construída uma única vez e fica em document.body. Trocar de aba
// no Admin não a desmonta, então a planilha lida e as edições manuais
// sobrevivem — e não se paga o custo de remontar a grade.
function folgasEnsureOverlay() {
  let ov = document.getElementById('fg-overlay');
  if (ov) return ov;
  ov = document.createElement('div');
  ov.id = 'fg-overlay';
  ov.className = 'fg-ov';
  ov.hidden = true;
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', 'Gerador de Folgas');
  ov.innerHTML = folgasOverlayHTML();
  document.body.appendChild(ov);
  folgasMontar();
  return ov;
}

function folgasAbrir(file) {
  const ov = folgasEnsureOverlay();
  ov.hidden = false;
  document.body.classList.add('fg-locked');
  if (window._fgRender) window._fgRender();
  if (file && window._fgLoadFile) window._fgLoadFile(file);
  const f = ov.querySelector('.fg-close'); if (f) f.focus();
}

function folgasFechar() {
  const ov = document.getElementById('fg-overlay');
  if (!ov || ov.hidden) return;
  ov.hidden = true;
  document.body.classList.remove('fg-locked');
  folgasLauncherSync();
  const b = document.getElementById('fgl-open'); if (b) b.focus();
}

/* --------------------------------------------------------- conteúdo da camada */
function folgasOverlayHTML() {
  return `
  <div class="fg-scope">
    <header class="fg-bar">
      <div>
        <div class="fg-eyebrow" id="fg-eyebrow">Escala 6x1 · distribuição automática</div>
        <h2>Gerador de Folgas</h2>
      </div>
      <!-- O regime decide quantas folgas o mês tem, então é a primeira
           escolha da tela, não um item escondido em "Regras aplicadas". -->
      <div class="fg-regime" role="group" aria-label="Regime de folga">
        <button class="fg-regime-op" type="button" data-regime="6x1" aria-pressed="true"
          title="Folgas saem do teto de horas da CH — 5 ou 6 no mês">6x1</button>
        <button class="fg-regime-op" type="button" data-regime="5x2" aria-pressed="false"
          title="2 folgas em cada semana, de segunda a domingo">5x2</button>
        <button class="fg-regime-op" type="button" data-regime="5x2e" aria-pressed="false"
          title="5x2 equilibrada: o domingo passa a receber mais folgas que os dias úteis, porque tem menos voo">5x2 equilibrada</button>
      </div>
      <!-- A conjugada é uma chave, e não um quarto botão, porque ela vale
           igual no 5x2 e no 5x2 equilibrada: como botão, cada regime novo
           dobraria a fileira. Fora do 5x2 ela não existe, então desliga. -->
      <label class="fg-conj" id="fg-conj-wrap"
        title="Em uma semana do mês as duas folgas saem juntas, no par de dias que o painel achar melhor">
        <input type="checkbox" id="fg-conj"> <span>Folgas conjugadas</span>
      </label>
      <span class="fg-conj-meia" id="fg-conj-meia"></span>
      <span class="fg-barmeta" id="fg-file-name"></span>
      <div class="fg-actions">
        <button class="fg-btn" id="fg-btn-regen" type="button" disabled>Gerar de novo</button>
        <button class="fg-btn" id="fg-btn-clear" type="button" disabled>Desfazer minhas edições</button>
        <button class="fg-btn" id="fg-btn-plan" type="button" title="Planejar as datas dos cursos">Planejar cursos…<input type="file" id="fg-pfile" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden></button>
        <button class="fg-btn" id="fg-btn-cursos" type="button" title="Carregar o arquivo mensal de cursos">Cursos…<input type="file" id="fg-cfile" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden></button>
        <button class="fg-btn fg-primary" id="fg-btn-dl" type="button" hidden>Baixar Excel preenchido</button>
        <button class="fg-close" id="fg-btn-close" type="button" title="Fechar (Esc)" aria-label="Fechar">&times;</button>
      </div>
    </header>

    <div class="fg-body">
      <div class="fg-main" id="fg-scroll">

    <label class="fg-drop" id="fg-drop" for="fg-file">
      <input type="file" id="fg-file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">
      <span class="fg-ico">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="26" height="26"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6M12 11v8"/></svg>
      </span>
      <span><strong>Solte aqui a escala do mês (.xlsx)</strong>
        <span class="fg-dsub">ou clique para escolher. O arquivo é lido só neste navegador — nada sobe pro banco.</span></span>
    </label>
    <div id="fg-note"></div>

    <section class="fg-summary" id="fg-summary" aria-live="polite"></section>

    <details class="fg-rules" id="fg-rules">
      <summary><span class="fg-chev">&#9654;</span> Regras aplicadas <span class="fg-hint" id="fg-rules-hint"></span></summary>
      <div class="fg-rules-body">
        <div class="fg-rule">
          <label for="fg-opt-run">Máximo de dias seguidos trabalhando</label>
          <select id="fg-opt-run" class="adh-month-select">
            <option value="6">6 dias (6x1)</option>
            <option value="5">5 dias (5x1)</option>
            <option value="4">4 dias (4x1)</option>
          </select>
          <p>Conta desde a última folga da semana do mês anterior. Curso (K) conta como dia trabalhado.</p>
        </div>
        <div class="fg-rule">
          <label>Folgas do mês</label>
          <p>Pela tabela de carga horária da própria planilha (CH &rarr; horas máximas &divide; jornada). Ex.: 186h &rarr; no máx. 150h &rarr; 25 dias &rarr; <b>6 folgas</b>. F, FA e L entram na conta.</p>
          <label class="fg-check" for="fg-opt-af"><input type="checkbox" id="fg-opt-af"> AF e CH também contam como folga do mês</label>
        </div>
        <div class="fg-rule">
          <label>Domingo e folga conjugada</label>
          <ul>
            <li>Todo colaborador folga <b>exatamente 1 domingo</b> no mês — nem nenhum, nem dois. Um segundo domingo é erro, mesmo que já venha lançado na planilha. Domingo dentro das férias (L) não conta: quem estava de férias não gastou o domingo dele.</li>
            <li>Com <b>folgas conjugadas</b> ligado, cada colaborador tem <b>uma semana do mês com as duas folgas juntas</b>. O painel escolhe a semana e o par de dias mais barato para a operação; sábado+domingo vale, domingo+segunda não, porque atravessa a virada da semana. Vale no 5x2 e no 5x2 equilibrada.</li>
            <li>No regime <b>5x2 equilibrada</b>, o <b>domingo recebe mais folgas que os dias úteis</b>, porque tem menos voo. Cada colaborador fica com <b>1 ou 2 domingos</b> no mês, em vez de exatamente 1. Medido com 29 pessoas: o domingo sai de 5,8 pessoas de folga para cerca de 11, e os dias úteis caem de 8,8 para 7,8. O número de folgas de cada um no mês não muda.</li>
            <li>Não é folga a mais: são as <b>mesmas duas folgas daquela semana</b>, uma colada na outra. O total do mês não muda.</li>
            <li>O código <b>FA</b> saiu: a conjugada são dois <b>F</b> lado a lado. Planilhas antigas com FA continuam sendo lidas, e ali ele vale como folga.</li>
          </ul>
        </div>
        <div class="fg-rule" id="fg-rule-unknown" hidden>
          <label>Outros códigos encontrados</label>
          <p>Marque os que são folga (zeram a sequência). Os demais contam como dia trabalhado.</p>
          <div id="fg-unknown-list"></div>
        </div>
      </div>
    </details>

        <div class="fg-panels">
          <div class="fg-panel">
            <h4>Como colar no Excel</h4>
            <ol class="fg-how">
              <li>Clique em <b>Copiar bloco</b> no grupo.</li>
              <li>No Excel, clique na célula indicada no botão (ex.: <b>Q12</b>) — é o dia 1 do primeiro nome.</li>
              <li><b>Ctrl+V</b>. Só as células dos dias daquelas linhas mudam.</li>
            </ol>
          </div>
          <div class="fg-panel">
            <h4>Pendências</h4>
            <div id="fg-issues"></div>
          </div>
          <div class="fg-panel fg-panel-larga" id="fg-panel-plano" hidden>
            <h4>Plano de cursos</h4>
            <div id="fg-plano"></div>
          </div>
          <div class="fg-panel" id="fg-panel-cursos" hidden>
            <h4>Cursos do mês</h4>
            <div id="fg-cursos"></div>
          </div>
          <!-- A coluna de aniversário não tem cabeçalho nas escalas em
               uso, então ela é achada pelo conteúdo. Quem acha por
               conteúdo precisa mostrar o que achou: é a diferença entre
               conferir e confiar. -->
          <div class="fg-panel" id="fg-panel-aniv" hidden>
            <h4>Aniversariantes do mês</h4>
            <div id="fg-aniv"></div>
          </div>
          <div class="fg-panel">
            <h4>Legenda</h4>
            <div class="fg-legend">
              <span class="fg-sw c-gen">F</span><span>Folga gerada pelo painel</span>
              <span class="fg-sw c-F">F</span><span>Folga que já estava na escala</span>
              <span class="fg-sw c-FA">FA</span><span>Folga agrupada (código antigo)</span>
              <span class="fg-sw c-K">K</span><span>Curso — conta como trabalhado</span>
              <span class="fg-sw c-K c-curso">K</span><span>Curso vindo do arquivo de cursos</span>
              <span class="fg-sw c-AF">AF</span><span>Folga aniversário</span>
              <span class="fg-sw c-L">L</span><span>Férias</span>
              <span class="fg-sw c-gen c-man">F</span><span>Sua edição manual (fica travada)</span>
              <span class="fg-sw c-man"></span><span>Dia travado como trabalho</span>
            </div>
          </div>
        </div>

        <nav class="fg-tabs" id="fg-tabs" role="tablist" aria-label="Abas da escala"></nav>
        <div class="fg-blocks" id="fg-sheet"></div>
      </div>
    </div>
  </div>
  <div id="fg-toast" class="fg-toast" role="status" hidden></div>`;
}

// Monta os eventos e redesenha. Chamado toda vez que a aba abre — e o Admin
// recria o DOM a cada troca, então precisa ser idempotente.
function folgasMontar() {

  const E = window.FolgaEngine;
  const $ = (s) => document.querySelector(s);
  // Estado guardado fora da função: trocar de aba no Admin desmonta o DOM,
  // e sem isso a planilha lida e as edições manuais se perderiam a cada ida
  // e volta. Só o DOM é recriado; o modelo continua de pé.
  if (!window._fgState) {
    /* O regime escolhido sobrevive ao fechar a camada e ao F5: quem passou
       a base para 5x2 não quer reescolher a cada abertura. */
    const st0 = E.defaultSettings();
    try {
      const salvo = localStorage.getItem('gde_folgas_regime');
      if (salvo === '5x2c') { st0.regime = '5x2'; st0.conjugada = true; }
      else if (salvo && E.REGIMES[salvo]) {
        st0.regime = salvo;
        st0.conjugada = localStorage.getItem('gde_folgas_conjugada') === '1';
      }
      if ((E.REGIMES[E.regimeDe(st0)].folgasSemana || 0) < 2) st0.conjugada = false;
    } catch (_) {}
    window._fgState = { wb: null, model: null, st: st0, tab: 0, file: '', sample: false, open: new Set(), busy: false, cursos: null, cursosFile: '', prog: null, progFile: '', plano: null };
  }
  const S = window._fgState;

  /* ---------- exemplo fictício ---------- */
  function sampleModel() {
    const Y = 2026, M = 9, D = 31;
    const dow = Array.from({ length: D }, (_, i) => new Date(Date.UTC(Y, M, i + 1)).getUTCDay());
    const nomes = ['ANA PAULA MOREIRA', 'BRUNO TEIXEIRA LIMA', 'CAIO FERREIRA DUARTE', 'DANIELA SOUZA PRADO', 'EDSON CARVALHO NUNES', 'FERNANDA LOPES CRUZ',
      'GUSTAVO ALMEIDA REIS', 'HELENA MACHADO VAZ', 'IGOR BARROS MATTOS', 'JULIANA COSTA RAMOS', 'KLEBER MONTEIRO SÁ', 'LARISSA PINTO ARAÚJO',
      'MARCOS VIEIRA CAMPOS', 'NATÁLIA ROCHA DIAS', 'OTÁVIO NEVES PAIVA', 'PRISCILA GOMES LEAL', 'RAFAEL SANTANA BRITO', 'SABRINA MELO FARIAS'];
    let n = 0, row = 9;
    const mk = (gold, prev, fixed) => {
      const f = new Array(D).fill(''); Object.entries(fixed || {}).forEach(([d, c]) => { f[d - 1] = c; });
      const name = nomes[n++ % nomes.length];
      return { id: 'ex!' + row, row: row++, mat: 170100 + n * 7, name, fixed: f, prev, ch: 186, gold, team: 'Exemplo', entrada: '07:00', saida: '13:00',
        gen: new Array(D).fill(''), manual: new Array(D).fill('') };
    };
    const cur = Array.from({ length: D }, (_, i) => 17 + i);
    const g1 = { name: '1º TEMPO', emps: [mk(true, ['F', '', '', '', '', '', ''], {}), mk(false, ['', '', 'F', '', '', '', ''], { 7: 'K', 8: 'K' }), mk(true, ['', '', '', '', 'F', 'FA', ''], {}), mk(false, ['', 'F', '', '', '', '', ''], { 12: 'AF' })] };
    row++;
    const g2 = { name: '2º TEMPO', emps: [mk(false, ['', '', '', 'F', '', '', ''], {}), mk(true, ['', '', '', '', '', '', 'F'], {}), mk(false, ['L', 'L', 'L', 'L', 'L', 'L', 'L'], Object.fromEntries(Array.from({ length: 14 }, (_, i) => [i + 1, 'L']))),
      mk(true, ['', 'F', '', '', '', '', ''], { 21: 'K' }), mk(false, ['F', '', '', '', '', '', ''], {}), mk(true, ['', '', 'F', '', '', '', ''], { 24: 'AF' })] };
    row++;
    const g3 = { name: '3º TEMPO', emps: [mk(false, ['', '', '', '', '', 'F', ''], {}), mk(true, ['', '', '', 'F', '', '', ''], {}), mk(false, ['', '', '', '', '', '', 'F'], { 10: 'F' }), mk(true, ['', 'F', '', '', '', '', ''], {})] };
    const block = { title: 'OPERAÇÃO · EXEMPLO', headerRow: 6, dateRow: 7, cur, prevCols: [9, 10, 11, 12, 13, 14, 15], prevDates: [24, 25, 26, 27, 28, 29, 30], groups: [g1, g2, g3] };
    return { sheets: [{ name: 'EXEMPLO', path: null, chTable: [{ ch: 186, maxH: 150, jorn: 6 }], blocks: [block] }],
      month: { year: Y, month: M, days: D, label: 'outubro/2026', dow }, unknownCodes: [], empCount: 14 };
  }

  /* ---------- util ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let toastT = 0;
  function toast(msg, ms = 4200) { const t = $('#fg-toast'); t.innerHTML = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), ms); }
  const WD = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  const codeClass = (code) => ({ F: 'c-F', FA: 'c-FA', K: 'c-K', AF: 'c-AF', L: 'c-L', CH: 'c-CH' })[code] || (code ? 'c-X' : '');
  const allEmps = (m) => m.sheets.flatMap((s, si) => s.blocks.flatMap((b) => b.groups.flatMap((g) => g.emps.map((e) => ({ e, s, si, b, g })))));

  function sheetErrors(sheet) { let n = 0; for (const b of sheet.blocks) for (const g of b.groups) for (const e of g.emps) n += e.issues.filter((i) => i.lv === 'erro').length; return n; }

  /* ---------- render ---------- */
  function renderSummary() {
    const m = S.model; if (!m) { $('#fg-summary').innerHTML = ''; return; }
    const rows = allEmps(m);
    let gen = 0, conj = 0, err = 0, warn = 0, spreadMax = 0;
    for (const { e, b, g } of rows) {
      gen += e.gen.filter(Boolean).length + e.manual.filter(Boolean).length;
      // Pares de folga gerados: é o que a folga conjugada produz.
      for (let d = 0; d + 1 < e.gen.length; d++) {
        const a = e.gen[d] || e.manual[d], b = e.gen[d + 1] || e.manual[d + 1];
        if (a === 'F' && b === 'F') conj++;
      }
      err += e.issues.filter((i) => i.lv === 'erro').length; warn += e.issues.filter((i) => i.lv === 'aviso').length;
    }
    for (const s of m.sheets) for (const b of s.blocks) for (const g of b.groups) {
      const act = g.emps.filter((e) => !e.stat.allL).length; if (act < 3) continue;
      spreadMax = Math.max(spreadMax, Math.max(...g.work) - Math.min(...g.work));
    }
    $('#fg-summary').innerHTML = `
      <div class="stat"><span class="k">Mês</span><span class="v">${esc(m.month.label)}</span></div>
      <div class="stat"><span class="k">Abas · colaboradores</span><span class="v">${m.sheets.length}<small>abas</small> ${m.empCount}<small>pessoas</small></span></div>
      <div class="stat"><span class="k">Folgas lançadas</span><span class="v">${gen}<small>${S.st.conjugada ? `${conj} conjugada${conj === 1 ? '' : 's'}` : 'nenhuma conjugada pedida'}</small></span></div>
      <div class="stat ${err ? 'bad' : 'good'}"><span class="k">Regras quebradas</span><span class="v">${err}<small>${warn} aviso${warn === 1 ? '' : 's'}</small></span></div>
      <div class="stat"><span class="k">Maior variação/dia</span><span class="v">${spreadMax}<small>pessoa${spreadMax === 1 ? '' : 's'} no grupo</small></span></div>`;
    const reg = E.REGIMES[E.regimeDe(S.st)];
    const quantas = reg.folgasSemana != null ? `${reg.folgasSemana} folgas por semana (segunda a domingo)` : "folgas pelo teto de horas da CH";
    $('#fg-rules-hint').textContent = `· ${quantas} · máx. ${S.st.maxRun} dias seguidos · máx. 2 folgas seguidas`
      + (E.equilibrada(S.st) ? ' · 1 ou 2 domingos, com o domingo recebendo mais folgas' : ' · exatamente 1 domingo')
      + (S.st.conjugada ? ' · uma semana com as folgas conjugadas' : '');
  }

  /* O seletor de regime e o subtítulo andam juntos — se divergirem, a tela
     passa a mentir sobre qual regra acabou de rodar. */
  /* Regime e conjugada são escolhas SEPARADAS na tela, e isso mudou.

     Antes a conjugada era um terceiro botão, "5x2 conjugada", porque só
     havia um regime em que ela cabia. Com o 5x2 equilibrada seriam
     quatro botões para duas perguntas, e cada regime novo dobraria a
     fileira de novo. Como chave, as duas perguntas ficam explícitas: o
     regime diz quantas folgas e com que peso nos dias; a chave diz se
     uma semana do mês sai com as duas juntas. */
  const conjugadaCabe = () => (E.REGIMES[E.regimeDe(S.st)].folgasSemana || 0) >= 2;

  function sincronizarRegime() {
    const atual = E.regimeDe(S.st);
    document.querySelectorAll('.fg-regime-op').forEach((b) => {
      const meu = b.dataset.regime === atual;
      b.classList.toggle('on', meu);
      b.setAttribute('aria-pressed', meu ? 'true' : 'false');
    });
    const cabe = conjugadaCabe();
    const cx = $('#fg-conj'); const wrap = $('#fg-conj-wrap');
    if (cx) { cx.checked = cabe && !!S.st.conjugada; cx.disabled = !cabe; }
    if (wrap) {
      wrap.classList.toggle('off', !cabe);
      wrap.title = cabe
        ? 'Em uma semana do mês as duas folgas saem juntas, no par de dias que o painel achar melhor'
        : 'A folga conjugada precisa de 2 folgas na semana, então não vale no 6x1';
    }
    const olho = $('#fg-eyebrow');
    if (olho) {
      const rot = E.REGIMES[atual].rotulo;
      olho.textContent = `Escala ${rot}${cabe && S.st.conjugada ? ' · folgas conjugadas' : ''} · distribuição automática`;
    }
    sincronizarMeia();
  }

  /* Quantos recebem a conjugada NESTE mês, e quando vem a vez dos
     outros. Sem isso, uma chave ligada que atende zero pessoa fica
     indistinguível de uma chave desligada — e o usuário iria procurar
     defeito no gerador. */
  function sincronizarMeia() {
    const el = $('#fg-conj-meia'); if (!el) return;
    if (!S.st.conjugada || !conjugadaCabe() || !S.model) { el.textContent = ''; el.className = 'fg-conj-meia'; return; }
    const c = E.contagemConjugada(S.model, S.st);
    const prox = E.MESES[(S.model.month.month + 1) % 12];
    if (c.naVez === 0) {
      el.className = 'fg-conj-meia alerta';
      el.textContent = `metade ${c.vez} está vazia — ninguém recebe conjugada neste mês. Clique nos nomes para marcar.`;
      return;
    }
    /* De onde veio a marcação, porque muda o que o usuário deve editar:
       se veio da cor do nome, mexer na coluna não adianta, e vice-versa. */
    const origens = [...new Set((S.model.sheets || []).map((x) => x.marcacao).filter(Boolean))];
    const comoRot = origens.length !== 1 ? ''
      : origens[0] === 'cor' ? ' · lido do nome dourado na planilha'
      : origens[0] === 'coluna' ? ' · lido da coluna FOLGA CONJUGADA'
      : ' · nenhum nome marcado na planilha';
    el.className = 'fg-conj-meia';
    el.textContent = `metade ${c.vez} · ${c.naVez} de ${c.total} pessoas neste mês · em ${prox} vai para os outros ${c.vez === 'A' ? c.grupoB : c.grupoA}${comoRot}`;
  }

  /* Guarda as duas escolhas. O valor antigo '5x2c' ainda está no
     navegador de quem já usava o painel, e é lido como 5x2 com a chave
     ligada — sem isso, quem estava na conjugada voltaria para o 5x2 puro
     sem perceber. */
  function salvarEscolha() {
    try {
      localStorage.setItem('gde_folgas_regime', E.regimeDe(S.st));
      localStorage.setItem('gde_folgas_conjugada', S.st.conjugada ? '1' : '0');
    } catch (_) {}
  }

  function aplicarEscolha(regime, conjugada, aviso) {
    S.st.regime = regime;
    S.st.conjugada = !!conjugada && (E.REGIMES[regime].folgasSemana || 0) >= 2;
    salvarEscolha();
    sincronizarRegime();
    // Trocar o regime muda quantas folgas cada pessoa tem: sem regerar, a
    // tela ficaria mostrando a distribuição do regime antigo.
    if (S.model) regenerate();
    else if (aviso) toast(aviso, 5000);
  }

  function trocarRegime(regime) {
    if (!E.REGIMES[regime] || regime === E.regimeDe(S.st)) return;
    aplicarEscolha(regime, S.st.conjugada,
      `Regime ${E.REGIMES[regime].rotulo}: ${E.REGIMES[regime].desc}. Solte a escala do mês para gerar.`);
  }

  function trocarConjugada(ligada) {
    if (!conjugadaCabe() || !!S.st.conjugada === !!ligada) return;
    aplicarEscolha(E.regimeDe(S.st), ligada, ligada
      ? 'Folgas conjugadas ligadas: em uma semana do mês as duas folgas saem juntas. Solte a escala do mês para gerar.'
      : 'Folgas conjugadas desligadas. Solte a escala do mês para gerar.');
  }

  function renderTabs() {
    const m = S.model;
    $('#fg-tabs').innerHTML = m.sheets.map((s, i) => {
      const n = sheetErrors(s);
      return `<button class="tab" role="tab" type="button" data-tab="${i}" aria-selected="${i === S.tab}">${esc(s.name)}<span class="badge ${n ? '' : 'ok'}">${n ? n : '✓'}</span></button>`;
    }).join('');
  }

  function statusPill(e, key) {
    if (e.stat.allL) return `<span class="pill vac">férias</span>`;
    const er = e.issues.filter((i) => i.lv === 'erro').length, w = e.issues.filter((i) => i.lv === 'aviso').length;
    if (!er && !w) return `<span class="pill ok">ok</span>`;
    return `<button type="button" class="pill ${er ? 'err' : 'warn'}" data-toggle="${esc(key)}" aria-expanded="${S.open.has(key)}">${er ? er + ' erro' + (er > 1 ? 's' : '') : w + ' aviso' + (w > 1 ? 's' : '')}</button>`;
  }

  // Uma célula de dia. O <td> é o próprio alvo de clique — a versão anterior
  // punha um <button> dentro de cada um, dobrando os nós justamente na parte
  // mais pesada da tela (31 dias × todo mundo), e o `all:unset` desse botão
  // obrigava o navegador a recalcular estilo de cada célula.
  function cellHTML(e, d, key, dow) {
    const fx = e.fixed[d], man = e.manual[d], gn = e.gen[d];
    const code = fx || (man === '·' ? '' : man) || gn;
    let cls = codeClass(code);
    if (!fx && (man || gn) && code === 'F') cls = 'c-gen';
    if (man) cls += ' c-man';
    // K vindo do arquivo de cursos ganha marca própria: assim dá para
    // distinguir o que o painel lançou do que já estava na planilha.
    const doCurso = e.curso && e.curso.has(d);
    if (doCurso) cls += ' c-curso';
    const cc = dow[d] === 0 ? 'sun' : dow[d] === 6 ? 'sat' : '';
    const orig = doCurso && e._fixed0 ? e._fixed0[d] : '';
    const tip = doCurso ? (orig && orig !== 'K'
        ? `curso lançado pelo arquivo — este dia tinha ${orig}, a folga foi remanejada`
        : 'curso lançado pelo arquivo de cursos')
      : fx ? `${code} já estava na escala` : man === '·' ? 'Travado como trabalho (clique para liberar)'
      : man ? `Sua edição: ${code} (clique para trocar)` : gn ? `${code} gerada — clique para trocar` : 'Clique para lançar F';
    return `<td class="dc ${cc} ${cls} ${fx ? 'locked' : ''}" data-cell="${key}|${d}" title="Dia ${d + 1}: ${tip}"${fx ? ' aria-disabled="true"' : ''}>${esc(code)}</td>`;
  }

  // Rodapé do grupo: quantas pessoas trabalham em cada dia, + a média.
  function workCells(g, D) {
    const lo = Math.min(...g.work), hi = Math.max(...g.work);
    const avg = g.work.reduce((a, b) => a + b, 0) / D;
    let h = '';
    for (let d = 0; d < D; d++) h += `<td class="dc ${hi - lo >= 2 && g.work[d] === lo ? 'lo' : ''}">${g.work[d]}</td>`;
    return h + `<td class="st" colspan="5" style="text-align:left;font-family:var(--f-body);font-weight:500">média ${avg.toFixed(1).replace('.', ',')}</td>`;
  }

  // As 5 colunas de conferência da direita, na ordem em que aparecem.
  function statCells(e, key) {
    const s = e.stat;
    const need = s.allL ? '<span class="dash">—</span>' : `${s.counted}/${s.required}`;
    // Dom: ✓ = exatamente 1 domingo. Mais de um é erro, então mostra quantos
    // em vez de um visto — senão dois domingos passariam como "certo".
    const sun = s.allL ? '<span class="dash">—</span>'
      : s.sun > 1 ? `<span class="cross">${s.sun}</span>`
      : s.sunOff ? '<span class="tick">✓</span>' : '<span class="cross">✗</span>';
    /* A coluna era do FA e olhava e.gold — o X que vinha da planilha.
       A coluna FOLGA AGRUPADA saiu, então e.gold é falso em todo mundo e
       a coluna mostraria um ponto para a escala inteira. Agora ela
       responde pela conjugada, e só quando ela foi pedida: fora disso
       não há o que conferir. */
    /* O ✗ só vale para quem está na metade da vez. Para os outros a
       conjugada não é devida neste mês, e um ✗ ali seria o painel
       acusando a própria regra em metade do quadro. */
    const conj = !S.st.conjugada ? '<span class="dash">·</span>'
      : !E.recebeConjugada(e, S.st, S.model.month) ? '<span class="dash" title="Fora da metade da vez neste mês">·</span>'
      : s.allL ? '<span class="dash">—</span>'
      : s.conjugadas ? '<span class="tick">✓</span>' : '<span class="cross">✗</span>';
    const seqCls = s.maxRun > S.st.maxRun ? 'cross' : '';
    return [need, sun, conj, `<span class="${seqCls}">${s.maxRun}</span>`, statusPill(e, key)];
  }

  function renderSheet() {
    const m = S.model, sheet = m.sheets[S.tab]; if (!sheet) return;
    const D = m.month.days, dow = m.month.dow;
    let html = '';
    sheet.blocks.forEach((b, bi) => {
      const empN = b.groups.reduce((a, g) => a + g.emps.length, 0);
      html += `<section class="block"><div class="block-head"><h2>${esc(b.title)}</h2><span class="meta">${empN} colaboradores · ${b.groups.length} grupo${b.groups.length > 1 ? 's' : ''}</span></div>`;
      b.groups.forEach((g, gi) => {
        const act = g.emps.filter((e) => !e.stat.allL);
        const lo = Math.min(...g.work), hi = Math.max(...g.work);
        const first = g.emps[0];
        const target = E.colName(b.cur[0]) + first.row;
        const lastRow = g.emps[g.emps.length - 1].row;
        const contiguous = lastRow - first.row + 1 === g.emps.length;
        html += `<div class="grp" id="g-${bi}-${gi}"><div class="grp-head"><h3>${esc(g.name)}</h3><span class="n">${g.emps.length} pessoa${g.emps.length > 1 ? 's' : ''}${act.length !== g.emps.length ? ` · ${g.emps.length - act.length} de férias` : ''}</span>
          <span class="spread">trabalhando por dia: <b>${lo}${hi !== lo ? '–' + hi : ''}</b></span>
          ${g.prevUnknown ? `<span class="warnline">Semana do mês anterior em branco — virada não conferida</span>` : ''}
          <span class="copy"><button type="button" class="copy-btn" data-copy="${bi}-${gi}" title="Copia os dias 1–${D} de ${g.emps.length} linha(s)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>
            Copiar bloco · colar em <span class="cell">${sheet.path === null ? 'Q' + first.row : target}</span></button></span>
          ${contiguous ? '' : '<span class="warnline">Linhas não são contínuas na planilha — cole linha a linha</span>'}</div>`;
        html += `<div class="scroller"><table class="grid"><thead><tr><th class="mat">Matr.</th><th class="nm" style="text-align:left;padding-left:8px">Nome</th>`;
        b.prevDates.forEach((d, i) => { html += `<th class="pv ${i === 0 ? 'first' : ''}" title="mês anterior">${d}</th>`; });
        html += `<th class="gap"></th>`;
        for (let d = 0; d < D; d++) html += `<th class="dc ${dow[d] === 0 ? 'sun' : dow[d] === 6 ? 'sat' : ''}"><span class="dn">${d + 1}</span><span class="dw">${WD[dow[d]]}</span></th>`;
        html += `<th class="st" title="Folgas que contam / necessárias">Folgas</th><th class="st sm" title="Domingos de folga — o certo é exatamente 1 por mês">Dom</th><th class="st sm" title="Folga conjugada: uma semana do mês com as duas folgas juntas">Conj.</th><th class="st sm" title="Maior sequência trabalhada">Seq</th><th class="st status">Situação</th></tr></thead><tbody>`;
        g.emps.forEach((e, ei) => {
          const key = `${S.tab}|${bi}|${gi}|${ei}`;
          html += `<tr id="r-${esc(key.replace(/\|/g, '-'))}"><td class="mat">${e.mat ?? ''}</td>
            <td class="nm">${S.st.conjugada
              ? `<button type="button" class="nm-btn${e.gold ? ' ouro' : ''}" data-k="${esc(key)}"
                   title="${e.gold ? 'Metade A — clique para passar para a B' : 'Metade B — clique para passar para a A'}"
                   >${esc(e.name)}</button>`
              : `<span class="nm-txt">${esc(e.name)}</span>`}
            ${e.entrada ? `<span class="hr">${e.entrada}–${e.saida}${e.ch ? ' · ' + e.ch + 'h' : ''}</span>` : ''}</td>`;
          e.prev.forEach((c, i) => { html += `<td class="pv ${i === 0 ? 'first' : ''}"><span class="${codeClass(c)}">${esc(c)}</span></td>`; });
          html += `<td class="gap"></td>`;
          for (let d = 0; d < D; d++) html += cellHTML(e, d, key, dow);
          const sc = statCells(e, key);
          html += `<td class="st">${sc[0]}</td><td class="st sm">${sc[1]}</td><td class="st sm">${sc[2]}</td><td class="st sm">${sc[3]}</td><td class="st status">${sc[4]}</td></tr>`;
          if (S.open.has(key) && e.issues.length) {
            html += `<tr class="issue-row"><td colspan="${2 + b.prevDates.length + 1 + D + 5}"><ul style="margin:0;padding-left:16px">${e.issues.map((i) => `<li><span class="lv-${i.lv}">${i.lv}</span> · ${esc(i.t)}</li>`).join('')}</ul></td></tr>`;
          }
        });
        html += `<tr class="work" id="w-${bi}-${gi}"><td class="mat"></td><td class="nm">Trabalhando no dia</td>${b.prevDates.map((_, i) => `<td class="pv ${i === 0 ? 'first' : ''}"></td>`).join('')}<td class="gap"></td>${workCells(g, D)}</tr>`;
        html += `</tbody></table></div></div>`;
      });
      html += `</section>`;
    });
    $('#fg-sheet').innerHTML = html;
  }

  /* Aba e grupo com o mesmo nome viram um só. */
  const fgLocal = (o) => (o.aba && o.grupo && o.grupo !== o.aba ? `${o.aba} · ${o.grupo}` : (o.aba || o.grupo || ''));

  function renderIssues() {
    const m = S.model; if (!m) { $('#fg-issues').innerHTML = ''; return; }
    const items = [];
    m.sheets.forEach((s, si) => s.blocks.forEach((b, bi) => b.groups.forEach((g, gi) => g.emps.forEach((e, ei) => {
      for (const i of e.issues) if (i.lv !== 'info') items.push({ si, key: `${si}|${bi}|${gi}|${ei}`, sheet: s.name, e, i });
    }))));
    items.sort((a, b) => (a.i.lv === 'erro' ? 0 : 1) - (b.i.lv === 'erro' ? 0 : 1));

    /* Pessoa repetida vem antes de tudo, e uma vez só.

       Ela já aparece na lista comum — com o aviso colado em cada uma das
       cópias, porque é na linha dela que o usuário vai procurar. Mas
       quem abre a tela precisa ver primeiro QUANTAS são e QUEM são: é um
       defeito do arquivo, não da distribuição, e nenhuma folga que o
       painel gere está certa enquanto a pessoa estiver em dois turnos. */
    const rep = (m.repetidos || []);
    const faixa = rep.length ? `
      <div class="fg-repetidos">
        <h4>${rep.length} pessoa(s) lançada(s) em mais de um lugar</h4>
        <ul>${rep.slice(0, 30).map((r) => `<li>
          <b>${esc(r.nome || r.chave)}</b>
          ${r.tipo === 'matricula' ? `<span class="mat">mat. ${esc(r.chave)}</span>` : '<span class="mat alerta">matrículas diferentes</span>'}
          <span class="onde">${r.onde.map((o) => esc(fgLocal(o))).join(' &nbsp;·&nbsp; ')}</span>
        </li>`).join('')}${rep.length > 30 ? `<li class="mais">… e mais ${rep.length - 30}</li>` : ''}</ul>
        <p>Cada cópia recebe uma escala própria — duas metas de folga, dois domingos — e a pessoa pode
          acabar trabalhando em dois turnos no mesmo dia. Decida em qual grupo ela fica e apague a outra linha.</p>
      </div>` : '';

    /* Linhas que o painel leu de um jeito que não é o que foi escrito.

       Não são regras quebradas: são leituras. A pessoa olha a planilha e
       vê uma matrícula, um horário, uma linha no grupo certo; o painel
       leu um título de grupo, nenhum horário, uma linha a menos. Antes
       isso não aparecia em lugar nenhum — a escala saía com gente
       faltando e o arquivo parecia bom.

       Fica acima da lista de regras pelo mesmo motivo dos repetidos:
       nenhuma folga está certa enquanto a leitura do arquivo estiver
       errada. */
    const DITO = {
      'sem-nome': ['Matrícula sem nome', 'Quase sempre é matrícula que não está na aba BD — confira. No arquivo gerado pelo painel a linha ainda entra na escala, sem nome; numa escala de outro formato ela fecha o grupo e joga quem vem abaixo para um grupo novo, com o nome da aba.'],
      'matricula-texto': ['Matrícula gravada como texto', 'A fórmula do nome pode não encontrar a pessoa assim. No arquivo gerado pelo painel a linha ainda é lida como gente; numa escala de outro formato ela vira TÍTULO DE GRUPO e a pessoa some. Apague e digite o número de novo, sem zeros à esquerda e sem apóstrofo.'],
      'entrada-texto': ['Entrada gravada como texto', 'Na planilha aparece o horário; o painel lê a pessoa sem horário nenhum. Formate a célula como Hora e digite de novo.'],
      'sem-matricula': ['Nome sem matrícula', 'A pessoa entra na escala e recebe folga normalmente, mas sem matrícula o painel não consegue ligá-la ao cadastro — na importação para a escala online ela é procurada pelo nome. Digitar a matrícula na coluna A resolve de vez.'],
    };
    const est = m.estrutura || [];
    const porTipo = new Map();
    for (const e of est) { if (!porTipo.has(e.tipo)) porTipo.set(e.tipo, []); porTipo.get(e.tipo).push(e); }
    const faixaEst = est.length ? `
      <div class="fg-repetidos fg-estrutura">
        <h4>${est.length} linha(s) que o painel leu de outro jeito</h4>
        ${[...porTipo.entries()].map(([tipo, lista]) => {
          const [titulo, porque] = DITO[tipo] || [tipo, ''];
          return `<ul><li><b>${esc(titulo)}</b>
            <span class="onde">${lista.slice(0, 12).map((x) => `${esc(x.aba)} linha ${x.linha}${x.valor ? ` (${esc(x.valor)})` : ''}`).join(' &nbsp;·&nbsp; ')}`
            + `${lista.length > 12 ? ` &nbsp;·&nbsp; e mais ${lista.length - 12}` : ''}</span></li></ul>
            <p>${esc(porque)}</p>`;
        }).join('')}
      </div>` : '';

    if (!items.length && !rep.length && !est.length) { $('#fg-issues').innerHTML = `<p class="empty-ok">Tudo dentro das regras em todas as abas.</p>`; return; }
    $('#fg-issues').innerHTML = faixaEst + faixa + `<div class="issues">${items.slice(0, 200).map((x) =>
      `<button type="button" class="${x.i.lv === 'erro' ? 'e' : 'w'}" data-jump="${x.key}"><span class="who">${esc(x.e.name)}</span><span class="what">${esc(x.sheet)} · ${esc(x.i.t)}</span></button>`).join('')}</div>`;
  }

  /* Aniversariantes: quem o painel achou, e o que ele NÃO lançou.

     A coluna é descoberta pelo conteúdo quando não tem cabeçalho, então
     esta lista é a conferência: se aparecerem 200 aniversariantes num mês
     ou nomes com datas que não batem, o painel pegou a coluna errada e dá
     para ver antes de baixar o arquivo. */
  function renderAniv() {
    const box = $('#fg-aniv'), painel = $('#fg-panel-aniv');
    const rel = S.model && S.model.aniversarios;
    if (!rel || (!rel.lancados.length && !rel.emFerias.length && !rel.emCurso.length)) {
      painel.hidden = true; box.innerHTML = ''; return;
    }
    painel.hidden = false;

    const lista = (titulo, itens, cls, linha) => itens.length
      ? `<details class="fg-cur-bloco ${cls || ''}"${itens === rel.lancados ? ' open' : ''}>
           <summary>${esc(titulo)} <b>${itens.length}</b></summary>
           <ul>${itens.slice(0, 60).map(linha).join('')}
           ${itens.length > 60 ? `<li class="mais">… e mais ${itens.length - 60}</li>` : ''}</ul></details>`
      : '';

    const quem = (x) => `<li><b>${esc(x.e.name)}</b> <span class="dia">dia ${x.d + 1}</span>
      <span class="onde">${esc(fgLocal(x))}</span></li>`;

    box.innerHTML = [
      lista('AF lançado', rel.lancados, 'ok', quem),
      lista('Já era folga — virou AF', rel.eraFolga, '', quem),
      lista('Em curso no dia — não lancei', rel.emCurso, 'alerta',
        (x) => `<li><b>${esc(x.e.name)}</b> <span class="dia">dia ${x.d + 1}</span>
          <span class="onde">curso tem data fechada; remarque o curso ou conceda o AF em outro dia</span></li>`),
      lista('De férias ou afastado no dia — não lancei', rel.emFerias, '',
        (x) => `<li><b>${esc(x.e.name)}</b> <span class="dia">dia ${x.d + 1}</span>
          <span class="onde">${esc(x.atual || '')}</span></li>`),
    ].join('')
      + `<p class="fg-aniv-nota">${rel.total} pessoa(s) com data de nascimento na planilha.
         ${rel.semData ? `<b>${rel.semData}</b> sem data — para essas o painel não tem como saber.` : ''}
         O AF conta como uma das duas folgas da semana.</p>`;
  }

  // Relatório dos cursos. A parte que mais importa não é o que entrou, e sim
  // o que ficou de fora: linha sem data, data de outro mês, matrícula que não
  // existe na escala e curso marcado em dia de férias. Cada uma dessas some
  // em silêncio se não for mostrada com nome e dia.
  function renderCursos() {
    const box = $('#fg-cursos'), painel = $('#fg-panel-cursos');
    if (!S.cursos) { painel.hidden = true; box.innerHTML = ''; return; }
    painel.hidden = false;
    const rel = S.model && !S.sample ? S.model.cursos : null;
    const dia = (d) => d + 1;

    const lista = (titulo, itens, linha, cls) => itens.length
      ? `<details class="fg-cur-bloco ${cls || ''}"><summary>${esc(titulo)} <b>${itens.length}</b></summary>
         <ul>${itens.slice(0, 60).map(linha).join('')}${itens.length > 60 ? `<li class="mais">… e mais ${itens.length - 60}</li>` : ''}</ul></details>`
      : '';

    if (!rel) {
      box.innerHTML = `<p class="fg-cur-head"><b>${S.cursos.regs.length}</b> lançamentos lidos de <span class="arq">${esc(S.cursosFile || 'arquivo')}</span>.</p>
        <p class="fg-cur-esperando">Solte a escala do mês para eu cruzar as matrículas e lançar os K.</p>
        ${lista('Linhas sem data utilizável', S.cursos.semData, (r) => `<li><b>${r.mat}</b> · ${esc(r.curso)} · linha ${r.linha} → ${esc(r.texto || 'vazio')}</li>`, 'aviso')}`;
      return;
    }

    box.innerHTML = `
      <p class="fg-cur-head"><b>${rel.aplicados}</b> K lançados para <b>${rel.pessoas}</b> pessoa(s)
        <span class="arq">${esc(S.cursosFile || '')}</span></p>
      <button type="button" class="fg-cur-limpar" id="fg-cur-limpar">Remover os cursos</button>
      ${lista('Folgas remanejadas pelo curso', rel.remanejadas,
        (x) => `<li><b>${x.e.mat}</b> ${esc(x.e.name)} · dia ${dia(x.d)} tinha ${x.atual} → virou K</li>`, 'ok')}
      ${lista('Curso em dia de férias — não mexi', rel.ferias,
        (x) => `<li><b>${x.e.mat}</b> ${esc(x.e.name)} · dia ${dia(x.d)} está de férias (${esc(x.reg.curso)})</li>`, 'erro')}
      ${lista('Dia já ocupado por outro código', rel.ocupados,
        (x) => `<li><b>${x.e.mat}</b> ${esc(x.e.name)} · dia ${dia(x.d)} tem ${esc(x.atual)}</li>`, 'aviso')}
      ${lista('Matrícula não encontrada na escala', rel.naoEncontrados,
        (x) => `<li><b>${x.mat}</b> ${esc(x.nome)} · ${x.dias} data(s)</li>`, 'aviso')}
      ${lista('Data de outro mês — ignorada', rel.foraDoMes,
        (r) => `<li><b>${r.mat}</b> ${esc(r.nome)} · ${r.data.toLocaleDateString('pt-BR', { timeZone: 'UTC' })} (${esc(r.curso)})</li>`, 'aviso')}
      ${lista('Linha sem data utilizável — ignorada', rel.semData,
        (r) => `<li><b>${r.mat}</b> ${esc(r.nome)} · ${esc(r.curso)} · linha ${r.linha} → ${esc(r.texto || 'vazio')}</li>`, 'aviso')}`;
  }

  function renderUnknown() {
    const m = S.model; const box = $('#fg-rule-unknown');
    if (!m || !m.unknownCodes.length) { box.hidden = true; return; }
    box.hidden = false;
    $('#fg-unknown-list').innerHTML = m.unknownCodes.map((c) =>
      `<label class="check" for="unk-${esc(c)}"><input type="checkbox" id="unk-${esc(c)}" data-unk="${esc(c)}" ${S.st.offCodes.includes(c) ? 'checked' : ''}> <b>${esc(c)}</b> é folga</label>`).join('');
  }

  function renderAll() {
    const has = !!S.model;
    $('#fg-btn-regen').disabled = !has; $('#fg-btn-clear').disabled = !has || !allEmps(S.model).some(({ e }) => e.manual.some(Boolean));
    $('#fg-btn-dl').hidden = !S.wb;
    renderSummary(); if (!has) return;
    renderTabs(); renderSheet(); renderIssues(); renderUnknown(); renderCursos(); renderAniv(); renderPlano();
    sincronizarMeia();   // a metade da vez depende do modelo, que só existe depois de carregar
  }

  // Editar um dia mexe em: a célula, as 5 colunas de conferência da linha e o
  // rodapé do grupo. Nada mais. Antes, cada clique reconstruía o innerHTML da
  // planilha inteira — com muitos grupos, meio segundo de tela travada por
  // clique. A validação continua rodando no modelo todo (é barata); só o
  // desenho é que ficou restrito ao que mudou.
  function atualizarCelula(key, d) {
    const [si, bi, gi, ei] = key.split('|').map(Number);
    if (si !== S.tab) { renderAll(); return; }
    const { b, g, e } = findEmp(key);
    const dow = S.model.month.dow, D = S.model.month.days;

    const td = document.querySelector(`[data-cell="${key}|${d}"]`);
    if (!td) { renderAll(); return; }
    td.outerHTML = cellHTML(e, d, key, dow);

    const row = document.getElementById('r-' + key.replace(/\|/g, '-'));
    if (row) {
      const sts = row.querySelectorAll('td.st');
      const sc = statCells(e, key);
      for (let i = 0; i < sts.length && i < sc.length; i++) sts[i].innerHTML = sc[i];
    }

    const wrow = document.getElementById(`w-${bi}-${gi}`);
    if (wrow) {
      const fixas = 2 + b.prevDates.length + 1; // matrícula, nome, mês anterior, respiro
      const antes = Array.from(wrow.children).slice(0, fixas).map((n) => n.outerHTML).join('');
      wrow.innerHTML = antes + workCells(g, D);
    }
    const sp = document.querySelector(`#g-${bi}-${gi} .spread b`);
    if (sp) { const lo = Math.min(...g.work), hi = Math.max(...g.work); sp.textContent = lo + (hi !== lo ? '–' + hi : ''); }

    renderSummary(); renderIssues(); renderTabs();
    $('#fg-btn-clear').disabled = !allEmps(S.model).some(({ e: x }) => x.manual.some(Boolean));
  }

  /* ---------- ações ---------- */
  function run(fn) {
    if (S.busy) return; S.busy = true;
    const b = $('#fg-btn-regen'); const old = b.innerHTML; b.innerHTML = '<span class="spin"></span> Gerando…';
    setTimeout(() => { try { fn(); } catch (err) { showError(err); } finally { S.busy = false; b.innerHTML = old; renderAll(); } }, 30);
  }
  const regenerate = () => run(() => E.generate(S.model, S.st, { passes: 4 }));

  function showError(err) {
    console.error(err);
    const diag = err && err.diagnostico;
    const ocultas = (err && err.ocultas) || [];

    /* Sem diagnóstico (erro de zip, arquivo corrompido), o aviso curto de
       sempre. Com diagnóstico, a tela diz aba por aba o que encontrou —
       é o que permite corrigir a planilha sem adivinhar. */
    if (!diag || !diag.length) {
      $('#fg-note').innerHTML = `<div class="err-note">Não consegui ler esse arquivo: ${esc(err.message || err)}. `
        + 'Confira se é o .xlsx da escala (não .xls nem .xlsb).</div>';
      return;
    }

    const linhas = diag.map((d) => `
      <li>
        <b>${esc(d.aba)}</b> — ${esc(d.motivo)}
        ${d.dica ? `<span class="fg-diag-dica">${esc(d.dica)}</span>` : ''}
      </li>`).join('');

    $('#fg-note').innerHTML = `
      <div class="err-note fg-diag">
        <p class="fg-diag-tit">${esc(err.message || err)}</p>
        <p class="fg-diag-sub">O que encontrei em cada aba:</p>
        <ul class="fg-diag-lista">${linhas}</ul>
        ${ocultas.length ? `<p class="fg-diag-rodape">Abas ocultas no Excel, que não são lidas: ${esc(ocultas.join(', '))}.</p>` : ''}
        <p class="fg-diag-rodape">O arquivo precisa ser o <b>.xlsx</b> da escala — não .xls nem .xlsb.</p>
      </div>`;
  }

  /* Instalar uma escala na tela e distribuir.

     Saiu de dentro de `loadFile` porque agora existem duas procedências:
     o arquivo que o usuário sobe e a escala que o painel monta a partir
     do banco. O que acontece DEPOIS de ter workbook e modelo é idêntico
     nos dois casos — gerar, aplicar cursos pendentes, desenhar —, e
     duplicar esse trecho seria garantir que um dia os dois divirjam.

     A escala chega de um lugar só — o arquivo que o usuário sobe —, mas
     o caminho continua separado do `loadFile`: o que acontece depois de
     ter workbook e modelo não tem nada a ver com ler arquivo, e misturar
     os dois foi o que fez esta função crescer da primeira vez. */
  function aplicarEscala(wb, model, rotulo) {
    S.wb = wb; S.model = model; S.file = rotulo; S.sample = false; S.tab = 0; S.open.clear();
    S.st.offCodes = [];
    $('#fg-note').innerHTML = '';
    $('#fg-file-name').textContent = rotulo;
    E.generate(model, S.st, { passes: 4 });
    // Se os cursos já tinham sido carregados, entram agora — a ordem entre
    // os dois arquivos não importa.
    const rel = S.cursos ? E.aplicarCursos(model, S.cursos, S.st) : null;
    if (S.prog) { try { planejar(); } catch (_) { /* relatado na tela */ } }
    renderAll();
    const fn = document.getElementById('fgl-file-name'); if (fn) fn.textContent = rotulo;
    folgasLauncherSync();
    return rel;
  }

  async function loadFile(file) {
    if (!file) return;
    $('#fg-file-name').innerHTML = `<span class="busy"><span class="spin"></span> lendo ${esc(file.name)}…</span>`;
    try {
      const buf = await file.arrayBuffer();
      const wb = await E.loadWorkbook(buf);
      const model = E.buildModel(wb);
      const rel = aplicarEscala(wb, model, file.name);
      toast(`Escala de ${model.month.label} lida: ${model.sheets.length} abas, ${model.empCount} colaboradores. Folgas geradas.`
        + (rel ? ` ${rel.aplicados} curso(s) lançados como K.` : ''));
    } catch (err) { $('#fg-file-name').textContent = ''; showError(err); }
  }


  /* ---------- cursos ---------- */
  async function loadCursosFile(file) {
    if (!file) return;
    const nome = (el) => { const n = document.getElementById(el); if (n) n.textContent = file.name; };
    try {
      const buf = await file.arrayBuffer();
      S.cursos = await E.loadCursos(buf);
      S.cursosFile = file.name;
      nome('fgl-cfile-name');
      if (!S.model || S.sample) {
        renderCursos();
        toast(`Cursos lidos: ${S.cursos.regs.length} lançamentos. Agora solte a escala do mês para eu aplicar os K.`, 6000);
        folgasLauncherSync();
        return;
      }
      const rel = E.aplicarCursos(S.model, S.cursos, S.st);
      renderAll();
      folgasLauncherSync();
      const extras = [];
      if (rel.remanejadas.length) extras.push(`${rel.remanejadas.length} folga(s) remanejada(s)`);
      if (rel.ferias.length) extras.push(`${rel.ferias.length} em férias (não mexi)`);
      toast(`${rel.aplicados} curso(s) lançados como K para ${rel.pessoas} pessoa(s).`
        + (extras.length ? ' ' + extras.join(' · ') + '.' : '') + ' Veja o painel "Cursos do mês".', 7000);
    } catch (err) {
      console.error(err);
      $('#fg-note').innerHTML = `<div class="err-note">Não consegui ler o arquivo de cursos: ${esc(err.message || err)}. Ele precisa ter as colunas <b>MATRÍCULA</b> e <b>DATA</b>.</div>`;
    }
  }

  /* ---------- planejamento de cursos ---------- */
  const PL = () => window.PlanejadorCursos;

  async function loadProgFile(file) {
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const dias = S.model && !S.sample ? S.model.month.days : 31;
      S.prog = await PL().lerProgramacao(buf, dias);
      S.progFile = file.name;
      const n = document.getElementById('fgl-pfile-name'); if (n) n.textContent = file.name;
      if (!S.model || S.sample) {
        S.plano = null; renderPlano();
        toast(`Programação lida: ${S.prog.linhas.length} inscrições. Agora solte a escala do mês para eu planejar as datas.`, 6000);
        return;
      }
      planejar();
    } catch (err) {
      console.error(err);
      $('#fg-note').innerHTML = `<div class="err-note">Não consegui ler a programação: ${esc(err.message || err)}. Use o modelo com as abas <b>CURSOS</b> e <b>JANELAS</b>.</div>`;
    }
  }

  function planejar() {
    if (!S.prog || !S.model || S.sample) return;
    run(() => {
      const plano = PL().planejar(S.model, S.prog, { tentativas: 6 });
      // "antes": como sairia marcando cada um na primeira data livre do curso.
      // As linhas que já vinham com data ficam onde estão nos dois lados —
      // sem isso a comparação ignora as travadas e o "antes" parece melhor
      // do que é.
      const naMao = PL().medir(S.model, plano.itens
        .map((i) => ({ emp: i.e, dia: i.travado ? i.dia : (i.cands.length ? i.cands[0] : null) }))
        .filter((x) => x.dia !== null));
      const agora = PL().medir(S.model, plano.itens.filter((i) => i.dia !== null).map((i) => ({ emp: i.e, dia: i.dia })));
      S.plano = { plano, naMao, agora };
    });
  }

  function renderPlano() {
    const box = $('#fg-plano'), painel = $('#fg-panel-plano');
    if (!S.prog) { painel.hidden = true; box.innerHTML = ''; return; }
    painel.hidden = false;
    if (!S.plano) {
      box.innerHTML = `<p class="fg-cur-head"><b>${S.prog.linhas.length}</b> inscrições lidas de <span class="arq">${esc(S.progFile)}</span></p>
        <p class="fg-cur-esperando">Solte a escala do mês para eu planejar as datas.</p>`;
      return;
    }
    const { plano, naMao, agora } = S.plano;
    const M = plano.metricas, mm = S.model.month;
    const noLimite = M.pico.pessoas <= M.picoFixo;
    const pct = (v) => (v * 100).toFixed(0) + '%';
    const max = Math.max(1, ...plano.porDia.map((p) => p.pessoas));

    const barras = plano.porDia.map((p, d) => {
      const fds = mm.dow[d] === 0 || mm.dow[d] === 6;
      if (!p.pessoas && fds) return '';
      const q = plano.queda[d] ? plano.queda[d].pct : 0;
      const alerta = q >= 0.5 ? ' alto' : q >= 0.3 ? ' medio' : '';
      return `<div class="fg-pl-dia${alerta}" title="Dia ${d + 1}: ${p.pessoas} pessoa(s) fora${p.externos ? ' · ' + p.externos + ' de curso externo' : ''}${q ? ' · pior queda de cobertura ' + pct(q) : ''}">
        <span class="n">${d + 1}</span>
        <span class="bar"><i style="height:${Math.round(p.pessoas / max * 100)}%"></i>${p.externos ? `<u style="height:${Math.round(p.externos / max * 100)}%"></u>` : ''}</span>
        <span class="v">${p.pessoas || ''}</span></div>`;
    }).join('');

    const sm = plano.semMedicao || [];
    const ced = plano.cederam || [];
    const nada = plano.semSaida || [];
    const erros = plano.avisos.filter((a) => a.lv === 'erro');
    const avs = plano.avisos.filter((a) => a.lv !== 'erro');

    box.innerHTML = `
      <div class="fg-pl-topo">
        <div class="fg-pl-num"><b>${M.total}</b><span>cursos alocados</span></div>
        <div class="fg-pl-num"><b>${M.externos}</b><span>externos (data imposta)</span></div>
        <div class="fg-pl-num"><b>${M.internos}</b><span>internos (distribuídos)</span></div>
        <div class="fg-pl-num ${noLimite ? 'ok' : ''}"><b>${M.pico.pessoas}</b><span>pico no dia ${M.pico.dia + 1}${noLimite ? ' · é o mínimo possível' : ''}</span></div>
        <div class="fg-pl-num ${M.piorQueda.pct >= 0.5 ? 'bad' : ''}"><b>${pct(M.piorQueda.pct)}</b><span>maior queda de cobertura · dia ${M.piorQueda.dia + 1}</span></div>
        ${M.semMedicao ? `<div class="fg-pl-num bad"><b>${M.semMedicao}</b><span>com data, sem medição · ${M.pessoasSemMedicao} pessoa(s)</span></div>` : ''}
        ${M.cederam ? `<div class="fg-pl-num"><b>${M.cederam}</b><span>alocados com regra cedida</span></div>` : ''}
        ${M.semSaida ? `<div class="fg-pl-num bad"><b>${M.semSaida}</b><span>sem data — férias o mês todo</span></div>` : ''}
      </div>

      <p class="fg-pl-frase">${noLimite
        ? `Os cursos externos já ocupam <b>${M.picoFixo}</b> pessoa(s) no dia mais cheio. Com as datas que o fornecedor deu, <b>não dá para melhorar além disto</b> — o ganho do mês que vem depende de negociar essas datas.`
        : `O piso imposto pelos externos é <b>${M.picoFixo}</b>; o plano chegou a <b>${M.pico.pessoas}</b>.`}</p>

      ${M.travados >= M.total ? `<p class="fg-pl-frase">Todas as linhas já vinham com data preenchida, então não houve o que distribuir. Apague a coluna DATA do que quiser que o painel resolva.</p>`
        : `<div class="fg-pl-cmp">
        <span>Marcando na primeira data livre: pico <b>${naMao.pico}</b> · queda <b>${pct(naMao.piorPct)}</b></span>
        <span class="seta">→</span>
        <span>Com o plano: pico <b>${agora.pico}</b> · queda <b>${pct(agora.piorPct)}</b></span>
        ${M.travados ? `<span class="fg-pl-trava">${M.travados} de ${M.total} já vinham com data e ficaram onde estavam nos dois lados</span>` : ''}
      </div>`}

      <div class="fg-pl-graf">${barras}</div>
      <p class="fg-pl-leg"><i></i> pessoas fora &nbsp; <u></u> hachurado: cursos externos, data imposta &nbsp; · &nbsp; a cor da barra mostra a queda de cobertura do dia: azul até 30%, amarelo até 50%, vermelho acima</p>

      <div class="fg-pl-acoes">
        <button type="button" class="fg-btn fg-primary" id="fg-pl-baixar">Baixar programação com as datas</button>
        <button type="button" class="fg-btn" id="fg-pl-aplicar">Aplicar direto na escala</button>
        <button type="button" class="fg-btn" id="fg-pl-refazer">Tentar outra distribuição</button>
      </div>

      ${nada.length ? `<details class="fg-cur-bloco erro" open><summary>Sem data — precisa da sua decisão <b>${nada.length}</b></summary>
        <ul>${nada.map((i) => `<li><b>${i.e.mat}</b> ${esc(i.e.name)} · ${esc(i.curso)} — de férias em todos os dias do mês</li>`).join('')}</ul>
        <p class="fg-pl-nota">Tire a pessoa da lista do curso ou reveja as férias dela. É o único caso em que a linha volta sem data.</p></details>` : ''}
      ${ced.length ? `<details class="fg-cur-bloco aviso"><summary>Alocados com alguma regra cedida <b>${ced.length}</b></summary>
        <ul>${ced.slice(0, 60).map((i) => `<li><b>${i.e.mat}</b> ${esc(i.e.name)} · ${esc(i.curso)} · dia ${i.dia + 1} — ${esc(i.cedeu)}</li>`).join('')}
        ${ced.length > 60 ? `<li class="mais">… e mais ${ced.length - 60}</li>` : ''}</ul>
        <p class="fg-pl-nota">Não havia dia que respeitasse todas as regras para essas pessoas. O painel cedeu a regra menos custosa em vez de deixar a linha em branco — confira se cada caso serve.</p></details>` : ''}
      ${sm.length ? `<details class="fg-cur-bloco aviso" open><summary>Com data, mas sem medição de impacto <b>${sm.length}</b></summary>
        <ul>${sm.slice(0, 60).map((i) => `<li><b>${i.e.mat}</b> ${esc(i.e.name)} · ${esc(i.curso)} · dia ${i.dia + 1} — ${esc(i.motivo)}</li>`).join('')}
        ${sm.length > 60 ? `<li class="mais">… e mais ${sm.length - 60}</li>` : ''}</ul>
        <p class="fg-pl-nota">Essas pessoas receberam data e foram espalhadas pelos dias mais vazios, mas o painel não conseguiu calcular o efeito delas na cobertura. Quem está <b>na escala sem horário</b> se resolve preenchendo entrada e saída na planilha da escala.</p></details>` : ''}
      ${erros.length ? `<details class="fg-cur-bloco erro" open><summary>Precisam de atenção <b>${erros.length}</b></summary>
        <ul>${erros.slice(0, 40).map((a) => `<li>${esc(a.t)}</li>`).join('')}</ul></details>` : ''}
      ${avs.length ? `<details class="fg-cur-bloco aviso"><summary>Avisos <b>${avs.length}</b></summary>
        <ul>${avs.slice(0, 40).map((a) => `<li>${esc(a.t)}</li>`).join('')}</ul></details>` : ''}`;
  }

  async function baixarProgramacao() {
    try {
      const blob = await PL().gravarProgramacao(S.prog, S.plano.plano.itens);
      const nome = S.progFile.replace(/\.xlsx$/i, '') + ' - DATAS.xlsx';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast('Baixado. Confira no Excel, ajuste o que quiser e suba de novo — data preenchida fica travada.', 7000);
    } catch (err) { toast('Não consegui gravar: ' + esc(err.message || err)); }
  }

  // Atalho: em vez de baixar e subir de novo, lança o plano como K agora.
  function aplicarPlano() {
    const itens = S.plano.plano.itens.filter((i) => i.dia !== null);
    const mm = S.model.month;
    const regs = itens.map((i) => ({
      mat: i.e.mat, nome: i.e.name, func: i.l.func || '', curso: i.curso,
      aba: 'PLANO', linha: i.l.linha,
      data: new Date(Date.UTC(mm.year, mm.month, i.dia + 1)),
    }));
    S.cursos = { regs, semData: [], arquivoVazio: false };
    S.cursosFile = (S.progFile || 'programação') + ' (plano)';
    run(() => { E.aplicarCursos(S.model, S.cursos, S.st); });
    toast(`${regs.length} curso(s) lançados na escala como K. O gerador redistribuiu as folgas em volta.`, 6000);
  }

  function tirarCursos() {
    S.cursos = null; S.cursosFile = '';
    if (S.model) E.limparCursos(S.model, S.st);
    const n = document.getElementById('fgl-cfile-name'); if (n) n.textContent = '';
    renderAll(); folgasLauncherSync();
    toast('Cursos removidos. A escala voltou ao que veio na planilha.');
  }

  function findEmp(key) {
    const [si, bi, gi, ei] = key.split('|').map(Number);
    const sheet = S.model.sheets[si], b = sheet.blocks[bi], g = b.groups[gi];
    return { sheet, b, g, e: g.emps[ei] };
  }

  async function copyGroup(bi, gi, btn) {
    const sheet = S.model.sheets[S.tab], b = sheet.blocks[bi], g = b.groups[gi];
    const tsv = E.groupTSV(S.model, g);
    const target = E.colName(b.cur[0]) + g.emps[0].row;
    const ok = () => {
      btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1800);
      toast(`Copiado: ${g.emps.length} linha${g.emps.length > 1 ? 's' : ''} × ${S.model.month.days} dias. No Excel, aba <b>${esc(sheet.name)}</b>, clique em <b>${target}</b> e cole (Ctrl+V).`, 6500);
    };
    try { await navigator.clipboard.writeText(tsv); ok(); }
    catch (_) {
      const host = btn.closest('.grp');
      let fb = host.querySelector('.fallback');
      if (!fb) { fb = document.createElement('div'); fb.className = 'fallback'; fb.style.padding = '0 16px 12px'; host.querySelector('.grp-head').after(fb); }
      fb.innerHTML = `<span style="font-size:13px;color:var(--ink-2)">O navegador bloqueou a cópia automática. O texto abaixo já está selecionado — use Ctrl+C e cole em <b>${target}</b>.</span><textarea id="fb-${bi}-${gi}" readonly></textarea>`;
      const ta = fb.querySelector('textarea'); ta.value = tsv; ta.focus(); ta.select();
    }
  }

  // Download nativo. O projeto original usava a API de downloads dos artifacts, que só
  // existe dentro de um artifact — no painel publicado isso não existe, e a
  // tela ficava sem o botão principal. Aqui é Blob + link, igual ao resto do
  // painel faz com Excel.
  async function download() {
    try {
      const blob = await E.buildXlsx(S.wb, S.model);
      const nome = S.file.replace(/\.xlsx$/i, '') + ' - FOLGAS.xlsx';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = nome;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast('Arquivo baixado. Ao abrir, o Excel recalcula as contagens sozinho.');
    } catch (err) {
      toast('Não foi possível baixar: ' + esc(err && (err.message || err.code) || err));
    }
  }

  /* ---------- eventos ---------- */
  const drop = $('#fg-drop');
  $('#fg-file').addEventListener('change', (ev) => loadFile(ev.target.files[0]));
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (ev) => { ev.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (ev) => { ev.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (ev) => { const f = ev.dataTransfer.files[0]; if (f) loadFile(f); });

  $('#fg-tabs').addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-tab]'); if (!t) return;
    S.tab = +t.dataset.tab; renderTabs(); renderSheet();
  });

  $('#fg-sheet').addEventListener('click', (ev) => {
    /* Clicar no nome troca a pessoa de metade no rodízio da conjugada.
       Regera na hora: a metade muda quem tem direito ao par, e deixar a
       tela mostrando a distribuição antiga faria o clique parecer que
       não fez nada. */
    const nb = ev.target.closest('.nm-btn');
    if (nb) {
      const { e } = findEmp(nb.dataset.k);
      e.gold = !e.gold;
      const c0 = E.contagemConjugada(S.model, S.st);
      /* Quando a aba era marcada pela COR, o clique muda a marcação
         para a coluna — a exportação grava X ali, e a coluna manda na
         leitura seguinte. A planilha continuará com o nome pintado como
         estava, então vale dizer, senão a cor e a regra divergem sem
         ninguém perceber. */
      const veioDaCor = (S.model.sheets || []).some((x) => x.marcacao === 'cor');
      toast(`${e.name} passou para a metade ${E.grupoDe(e)}. `
        + `Neste mês a conjugada é da metade ${c0.vez}: ${c0.naVez} de ${c0.total} pessoas.`
        + (veioDaCor ? ' Ao baixar, a marcação vai para a coluna FOLGA CONJUGADA — a partir daí é ela que vale, não a cor do nome.' : ''), 6000);
      regenerate();
      return;
    }
    const c = ev.target.closest('[data-cell]');
    if (c) {
      const parts = c.dataset.cell.split('|'); const d = +parts.pop();
      const { e } = findEmp(parts.join('|'));
      if (e.fixed[d]) { toast(`Dia ${d + 1} já veio preenchido na planilha (${e.fixed[d]}) — edite no Excel se precisar.`); return; }
      const man = e.manual[d], shown = man || e.gen[d];
      let next;
      if (man === '·') next = '';
      else if (shown === '') next = 'F';
      else if (shown === 'F') next = '·';
      else next = '·';
      e.manual[d] = next; e.gen[d] = '';
      E.validate(S.model, S.st);
      atualizarCelula(parts.join('|'), d);
      toast(next === '' ? `Dia ${d + 1} liberado para o gerador.` : next === '·' ? `Dia ${d + 1} travado como trabalho — "Gerar de novo" não põe folga aqui.` : `Dia ${d + 1}: ${next} travado. Use "Gerar de novo" para reequilibrar o resto.`, 3000);
      return;
    }
    const tg = ev.target.closest('[data-toggle]');
    if (tg) { const k = tg.dataset.toggle; S.open.has(k) ? S.open.delete(k) : S.open.add(k); renderSheet(); return; }
    const cp = ev.target.closest('[data-copy]');
    if (cp) { const [bi, gi] = cp.dataset.copy.split('-').map(Number); copyGroup(bi, gi, cp); }
  });

  $('#fg-issues').addEventListener('click', (ev) => {
    const j = ev.target.closest('[data-jump]'); if (!j) return;
    const key = j.dataset.jump; const si = +key.split('|')[0];
    S.tab = si; S.open.add(key); renderTabs(); renderSheet();
    const row = document.getElementById('r-' + key.replace(/\|/g, '-'));
    if (row) { row.scrollIntoView({ behavior: 'smooth', block: 'center' }); row.classList.add('flash'); setTimeout(() => row.classList.remove('flash'), 1700); }
  });

  $('#fg-btn-regen').addEventListener('click', regenerate);
  $('#fg-btn-clear').addEventListener('click', () => {
    for (const { e } of allEmps(S.model)) e.manual.fill('');
    regenerate();
  });
  $('#fg-btn-dl').addEventListener('click', download);

  $('#fg-btn-cursos').addEventListener('click', () => $('#fg-cfile').click());
  $('#fg-cfile').addEventListener('change', (ev) => { const f = ev.target.files[0]; ev.target.value = ''; if (f) loadCursosFile(f); });
  $('#fg-cursos').addEventListener('click', (ev) => { if (ev.target.closest('#fg-cur-limpar')) tirarCursos(); });
  $('#fg-btn-plan').addEventListener('click', () => $('#fg-pfile').click());
  $('#fg-pfile').addEventListener('change', (ev) => { const f = ev.target.files[0]; ev.target.value = ''; if (f) loadProgFile(f); });
  $('#fg-plano').addEventListener('click', (ev) => {
    if (ev.target.closest('#fg-pl-baixar')) baixarProgramacao();
    else if (ev.target.closest('#fg-pl-aplicar')) aplicarPlano();
    else if (ev.target.closest('#fg-pl-refazer')) planejar();
  });
  document.querySelectorAll('.fg-regime-op').forEach((b) =>
    b.addEventListener('click', () => trocarRegime(b.dataset.regime)));
  const cxConj = $('#fg-conj');
  if (cxConj) cxConj.addEventListener('change', () => trocarConjugada(cxConj.checked));
  sincronizarRegime();
  $('#fg-opt-run').addEventListener('change', (ev) => { S.st.maxRun = +ev.target.value; regenerate(); });
  $('#fg-opt-af').addEventListener('change', (ev) => { S.st.afCounts = ev.target.checked; regenerate(); });
  $('#fg-unknown-list').addEventListener('change', (ev) => {
    const c = ev.target.dataset.unk; if (!c) return;
    S.st.offCodes = ev.target.checked ? [...new Set([...S.st.offCodes, c])] : S.st.offCodes.filter((x) => x !== c);
    regenerate();
  });

  $('#fg-btn-close').addEventListener('click', folgasFechar);
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    const ov = document.getElementById('fg-overlay');
    if (ov && !ov.hidden) { ev.preventDefault(); folgasFechar(); }
  });

  /* ---------- ganchos usados pelo cartão da aba ---------- */
  // renderAll é caro; o cartão chama isto só quando a camada abre, e o
  // carregamento de arquivo entra por aqui quando o arquivo foi solto lá fora.
  window._fgRender = renderAll;
  window._fgLoadFile = loadFile;
  window._fgLoadCursos = loadCursosFile;
  window._fgLoadProg = loadProgFile;

  /* ---------- início ---------- */
  // Só monta o exemplo se ainda não há planilha lida. Antes isso rodava
  // sempre, e voltar na aba do Admin apagava o arquivo do usuário.
  if (!S.model) {
    S.model = sampleModel(); S.sample = true;
    E.generate(S.model, S.st, { passes: 4 });
    $('#fg-note').innerHTML = `<div class="sample-note"><b>Exemplo com nomes fictícios.</b> Solte a sua escala acima para gerar as folgas de todas as abas.</div>`;
  }
  renderAll();
}
