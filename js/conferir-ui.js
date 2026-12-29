/* ══════════════════════════════════════════════════════════════════
   CONFERIR — a tela

   O cálculo mora em js/conferir.js e não sabe que existe navegador: é
   o que permite medi-lo no Node, em escalas inteiras, sem abrir página.
   Aqui fica só o que é tela — ler o arquivo, montar o cartão, pintar.

   O arquivo é lido neste navegador e não sobe para lugar nenhum, igual
   ao resto do Gerenciador. E nada do que está aqui altera a escala que
   chegou: conferir e corrigir são coisas diferentes.
   ══════════════════════════════════════════════════════════════════ */

function conferirCardHTML() {
  const ico = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3 7-7"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`;
  return `
  <div class="fg-scope fg-wrap fg-conferir">
    <div class="fg-top">
      <div>
        <div class="fg-eyebrow">Escala que já veio pronta · auditoria</div>
        <h2 class="fg-title">Conferir escala</h2>
      </div>
    </div>

    <p class="cf-intro">Suba uma escala <b>já preenchida</b> — feita à mão, por outra base ou de um mês
      fechado — e o painel confere as mesmas regras que usa para gerar: dias seguidos sem folga, folgas do
      mês, cota da semana, folgas coladas, domingo, folga conjugada e ilha de folga.
      Depois, se quiser, ele gera a escala dele para a mesma equipe e mostra em que cada uma ganha.
      <b>O arquivo não é alterado nem enviado para lugar nenhum.</b></p>

    <label class="fg-passo req" id="cf-drop" for="cf-file">
      <input type="file" id="cf-file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">
      <span class="fg-passo-n">${ico}</span>
      <span class="fg-passo-txt">
        <span class="fg-passo-tit">Escala preenchida<em class="fg-selo req">.xlsx</em></span>
        <span class="fg-passo-desc">A planilha no mesmo modelo que o Gerenciador usa, com as folgas já lançadas.</span>
        <span class="fg-passo-drop"><b>Solte o arquivo aqui</b> ou clique para escolher<span class="fg-passo-sub">Lido só neste navegador.</span></span>
      </span>
      <span class="fg-passo-ok" id="cf-nome"></span>
    </label>

    <div id="cf-saida"></div>
  </div>`;
}

function conferirMontar() {
  const E = window.FolgaEngine, C = window.Conferir;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const saida = () => $('#cf-saida');
  let estado = null;   // { model, rotulo, auditoria }

  if (!E || !C) { const s = saida(); if (s) s.innerHTML = '<div class="fg-err">Módulo de conferência não carregado nesta página.</div>'; return; }

  const inp = $('#cf-file'), drop = $('#cf-drop');
  if (!inp) return;
  inp.addEventListener('change', () => { if (inp.files && inp.files[0]) ler(inp.files[0]); });
  if (drop) {
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) ler(f); });
  }

  /* O regime da comparação é escolha de quem confere: a escala que
     chegou pode ter sido feita sob uma regra e a pergunta ser sobre
     outra. Começa pelo que está guardado do Gerenciador. */
  function regimeGuardado() {
    try {
      const r = localStorage.getItem('gde_folgas_regime');
      if (r === '5x2c') return { regime: '5x2', conjugada: true };
      if (r && E.REGIMES[r]) return { regime: r, conjugada: localStorage.getItem('gde_folgas_conjugada') === '1' };
    } catch (_) { /* navegador sem storage: cai no padrão */ }
    return { regime: E.REGIME_PADRAO, conjugada: false };
  }

  async function ler(file) {
    const nome = $('#cf-nome');
    if (nome) nome.innerHTML = `<span class="busy"><span class="spin"></span> lendo ${esc(file.name)}…</span>`;
    saida().innerHTML = '';
    try {
      const wb = await E.loadWorkbook(await file.arrayBuffer());
      const model = E.buildModel(wb);
      const g = regimeGuardado();
      const st = Object.assign(E.defaultSettings(), g);
      estado = { model, rotulo: file.name, st, regras: E.REGRAS_PADRAO.slice() };
      reauditar();
      if (nome) nome.textContent = file.name;
      pintar();
    } catch (err) {
      if (nome) nome.textContent = '';
      saida().innerHTML = `<div class="fg-err"><b>Não consegui ler o arquivo.</b> ${esc(err && err.message ? err.message : err)}
        <br><small>Precisa ser o <b>.xlsx</b> da escala no modelo do Gerenciador — não .xls nem .xlsb.</small></div>`;
    }
  }

  /* Refaz a conferência sem reler o arquivo. Trocar uma regra ou o
     regime custa só o validador, que é rápido; reler a planilha de 277
     pessoas a cada clique seria uma espera sem motivo. */
  function reauditar() {
    estado.auditoria = C.auditar(estado.model, estado.st, estado.regras);
    pintar();
  }

  function caixasDeRegra() {
    const porTipo = (estado.auditoria && estado.auditoria.porTipo) || {};
    return `<div class="cf-regras">
      <div class="cf-regras-cab">
        <b>O que procurar</b>
        <span>
          <button type="button" class="cf-mini" id="cf-todas">todas</button>
          <button type="button" class="cf-mini" id="cf-poucas">só as principais</button>
        </span>
      </div>
      <div class="cf-regras-grade">
        ${E.REGRAS_CONFERE.map((r) => {
          const n = porTipo[r.id] || 0;
          const on = estado.regras.includes(r.id);
          return `<label class="cf-regra${n ? '' : ' vazia'}" title="${esc(r.desc)}">
            <input type="checkbox" data-regra="${esc(r.id)}"${on ? ' checked' : ''}>
            <span class="cf-regra-rot">${esc(r.rotulo)}</span>
            <span class="cf-regra-n">${n}</span>
          </label>`;
        }).join('')}
      </div>
    </div>`;
  }

  function selRegime(id, atual) {
    return `<select id="${id}" class="cf-sel">`
      + Object.keys(E.REGIMES).map((r) =>
        `<option value="${r}"${r === atual ? ' selected' : ''}>${esc(E.REGIMES[r].rotulo)}</option>`).join('')
      + '</select>';
  }

  function pintar() {
    const a = estado.auditoria, m = estado.model, st = estado.st;
    const n = a.regras.pessoas;
    const limpo = a.regras.erros === 0;

    /* Escala sem folga lançada não é escala errada: é escala que ainda
       não foi feita. Mostrar as centenas de "faltam folgas" que o
       validador produz nesse caso seria afogar quem só errou o arquivo. */
    if (a.situacao === 'em-branco') {
      saida().innerHTML = `
        <div class="cf-resumo"><div class="stat"><span class="k">Mês</span><span class="v">${esc(m.month.label)}</span></div>
          <div class="stat"><span class="k">Colaboradores</span><span class="v">${n}</span></div>
          <div class="stat"><span class="k">Folgas lançadas</span><span class="v">0</span></div></div>
        <p class="cf-veredito forte">Esta escala está em branco — não há folga lançada em ninguém.</p>
        <p class="cf-veredito">Não há o que conferir aqui: o conferente mediria ${n} pessoas sem nenhuma folga
          e devolveria centenas de erros verdadeiros e inúteis. Se o que o senhor quer é <b>gerar</b> as folgas
          deste arquivo, ele vai no cartão de cima, no Gerenciador.</p>`;
      return;
    }
    saida().innerHTML = `
      ${caixasDeRegra()}

      <div class="cf-conf-regime">Conferindo como
        ${selRegime('cf-reg-aud', E.regimeDe(st))}
        <label class="cf-chk"><input type="checkbox" id="cf-conj-aud"${st.conjugada ? ' checked' : ''}> com folgas conjugadas</label>
        <small>As regras de semana e de domingo mudam com o regime — se a escala foi feita em outro, troque aqui.</small>
      </div>

      <div class="cf-resumo ${limpo ? 'bom' : 'ruim'}">
        <div class="stat"><span class="k">Mês</span><span class="v">${esc(m.month.label)}</span></div>
        <div class="stat"><span class="k">Colaboradores</span><span class="v">${n}</span></div>
        <div class="stat ${a.regras.erros ? 'bad' : ''}"><span class="k">Regras quebradas</span><span class="v">${a.regras.erros}</span></div>
        <div class="stat"><span class="k">Avisos</span><span class="v">${a.regras.avisos}</span></div>
        ${a.regras.infos ? `<div class="stat"><span class="k">Para olhar</span><span class="v">${a.regras.infos}</span></div>` : ''}
        <div class="stat ${a.regras.pessoasComErro ? 'bad' : ''}"><span class="k">Pessoas com erro</span><span class="v">${a.regras.pessoasComErro}<small>de ${n}</small></span></div>
      </div>

      ${a.situacao === 'parcial' ? `<p class="cf-veredito forte">Atenção: só
        <b>${a.metricas.pessoasComFolga} de ${n}</b> pessoas têm folga lançada. A escala parece estar pela
        metade, e boa parte dos erros abaixo é disso — não de regra quebrada.</p>` : ''}

      <p class="cf-veredito">${limpo
        ? 'Nenhuma regra quebrada. A escala passa na mesma conferência que o painel faz na que ele gera.'
        : `<b>${a.regras.pessoasComErro} de ${n} pessoas</b> estão com pelo menos uma regra quebrada.`}</p>

      ${(() => {
        const fora = E.REGRAS_CONFERE.filter((r) => !estado.regras.includes(r.id) && (a.porTipo[r.id] || 0) > 0);
        const n = fora.reduce((x, r) => x + a.porTipo[r.id], 0);
        return fora.length ? `<p class="cf-nota">Há <b>${n}</b> aviso(s) de regras que o senhor não marcou:
          ${fora.map((r) => esc(r.rotulo) + ' (' + a.porTipo[r.id] + ')').join(' · ')}.</p>` : '';
      })()}

      ${a.problemas.length ? `<div class="cf-lista">
        ${a.problemas.map((p) => `<div class="cf-pessoa">
          <div class="cf-pessoa-cab"><b>${esc(p.nome)}</b>${p.mat ? ` <span class="cf-mat">${esc(p.mat)}</span>` : ''}${p.grupo ? ` <span class="cf-grupo">${esc(p.grupo)}</span>` : ''}</div>
          <ul>${p.itens.map((i) => `<li class="cf-${i.lv}">${esc(i.t)}</li>`).join('')}</ul>
        </div>`).join('')}
      </div>` : ''}

      <div class="cf-comparar">
        <h3>Comparar com a escala do painel</h3>
        <p>O painel gera a escala dele para esta mesma equipe, neste mesmo mês, com o mesmo histórico do mês
           anterior — e mostra em que cada uma ganha. Férias, cursos e abonos ficam onde estão: só as folgas
           são redistribuídas.</p>
        <div class="cf-ctl">
          <label>Regime ${selRegime('cf-regime', E.regimeDe(st))}</label>
          <label class="cf-chk"><input type="checkbox" id="cf-conj"${st.conjugada ? ' checked' : ''}> folgas conjugadas</label>
          <button class="fg-btn fg-primary" id="cf-go" type="button">Gerar e comparar</button>
        </div>
        <div id="cf-cmp"></div>
      </div>`;

    saida().querySelectorAll('[data-regra]').forEach((cx) => cx.addEventListener('change', () => {
      const id = cx.dataset.regra;
      estado.regras = cx.checked
        ? [...new Set([...estado.regras, id])]
        : estado.regras.filter((x) => x !== id);
      reauditar();
    }));
    const btTodas = $('#cf-todas'), btPoucas = $('#cf-poucas');
    if (btTodas) btTodas.addEventListener('click', () => { estado.regras = E.REGRAS_CONFERE.map((r) => r.id); reauditar(); });
    if (btPoucas) btPoucas.addEventListener('click', () => { estado.regras = E.REGRAS_PADRAO.slice(); reauditar(); });

    const regAud = $('#cf-reg-aud'), conjAud = $('#cf-conj-aud');
    const trocaRegime = () => {
      const r = regAud.value;
      const cabe = (E.REGIMES[r].folgasSemana || 0) >= 2;
      estado.st = Object.assign(E.defaultSettings(), { regime: r, conjugada: cabe && conjAud.checked });
      reauditar();
    };
    if (regAud) regAud.addEventListener('change', trocaRegime);
    if (conjAud) conjAud.addEventListener('change', trocaRegime);

    const go = $('#cf-go');
    if (go) go.addEventListener('click', comparar);
    const sel = $('#cf-regime'), cx = $('#cf-conj');
    const ajusta = () => {
      const cabe = (E.REGIMES[sel.value].folgasSemana || 0) >= 2;
      cx.disabled = !cabe; if (!cabe) cx.checked = false;
      cx.parentElement.classList.toggle('off', !cabe);
    };
    if (sel) { sel.addEventListener('change', ajusta); ajusta(); }
  }

  function comparar() {
    const btn = $('#cf-go'); const antes = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Gerando…'; }
    try {
      const regime = $('#cf-regime').value;
      const conj = $('#cf-conj').checked;
      const st = Object.assign(E.defaultSettings(), { regime, conjugada: conj });
      const doPainel = C.versaoDoPainel(estado.model, st);
      const b = C.auditar(doPainel, st);
      const rot = E.REGIMES[regime].rotulo + (conj ? ' conjugada' : '');
      const cmp = C.comparar(estado.auditoria, b, 'A sua', 'O painel');

      $('#cf-cmp').innerHTML = `
        <p class="cf-veredito forte">${esc(cmp.veredito)}</p>
        <table class="cf-tab">
          <thead><tr><th>O que foi medido</th><th>A sua escala</th><th>O painel · ${esc(rot)}</th></tr></thead>
          <tbody>
            ${cmp.colunas.map((c) => `<tr>
              <td><b>${esc(c.rotulo)}</b><br><small>${esc(c.porque)}</small></td>
              <td class="${c.vence === 'a' ? 'ganha' : ''}">${esc(c.textoA)}${c.vence === 'a' ? ' <span class="cf-tag">melhor</span>' : ''}</td>
              <td class="${c.vence === 'b' ? 'ganha' : ''}">${esc(c.textoB)}${c.vence === 'b' ? ' <span class="cf-tag">melhor</span>' : ''}</td>
            </tr>`).join('')}
          </tbody>
        </table>
        <p class="cf-nota">Não há nota única de propósito: uma escala que ganha em três colunas e perde em
          três não cabe num número, e os pesos desse número seriam discutíveis. A única coluna que não é
          preferência é a primeira — erro é regra quebrada.</p>`;
    } catch (err) {
      $('#cf-cmp').innerHTML = `<div class="fg-err">Não consegui gerar a comparação: ${esc(err && err.message ? err.message : err)}</div>`;
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = antes; }
    }
  }
}
