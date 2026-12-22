// ══════════════════════════════════════════════════════
// PAGES — Gerador e Comparador
//
// A Escala Online saiu daqui pra js/escala.js.
// ══════════════════════════════════════════════════════

// ── Gerador state ─────────────────────────────────────
let gFile    = null;
let gRows    = [];
let gBase    = null;
let gSheets  = [];
let gHistory = JSON.parse(localStorage.getItem('gen_history') || '[]');

function pageGerador(el) {
  el.innerHTML = `
    <div class="gen3-wrap">

      <!-- LEFT: Upload + info + history -->
      <div class="gen3-left">
        <div class="gen3-section-label">Dimensionamento</div>

        <div class="gen3-drop" id="gen-drop">
          <input type="file" id="gen-file" accept=".xlsx,.xls"
            style="position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%">
          <div class="gen3-drop-icon">
            <i class="ti ti-upload" style="font-size:18px" aria-hidden="true"></i>
          </div>
          <div class="gen3-drop-t">Arraste ou clique</div>
          <div class="gen3-drop-s">Dimensionamento_*.xlsx</div>
        </div>

        <div id="gen-file-area" style="display:none">
          <div class="gen3-file-pill" id="gen-file-name"></div>
          <div class="gen3-info-list" id="gen-info-list"></div>
        </div>

        <div class="gen3-status" id="gen-status" style="display:none"></div>

        <button class="gen3-btn-primary" id="gen-btn" onclick="genGenerate()" disabled>
          <i class="ti ti-bolt" aria-hidden="true"></i> Gerar escala
        </button>

        <div id="gen-history-section" style="display:none">
          <div class="gen3-section-label" style="margin-top:4px">Histórico</div>
          <div class="gen3-history" id="gen-history-list"></div>
        </div>
      </div>

      <!-- CENTER: Stats + filters + table -->
      <div class="gen3-center">
        <!-- Card isolado: aparece ao subir o arquivo, antes de gerar
             escala, e trata de uma coisa só — distribuir as bases que
             estão em branco no dimensionamento. -->
        <div id="gen-bases" class="gen3-bases" style="display:none"></div>

        <div class="gen3-empty" id="gen-empty">
          <i class="ti ti-table" style="font-size:28px;opacity:.2" aria-hidden="true"></i>
          <span>O resultado aparece aqui após gerar</span>
        </div>

        <div id="gen-result" style="display:none;height:100%;display:none;flex-direction:column">
          <div class="gen3-stats-row" id="gen-stats"></div>
          <div class="gen3-filter-bar" id="gen-filters"></div>
          <div class="gen3-table-wrap">
            <table class="gen3-table">
              <thead>
                <tr>
                  <th>Função</th>
                  <th>Horário</th>
                  <th>CH</th>
                  <th>Período</th>
                  <th class="r">Qtd</th>
                </tr>
              </thead>
              <tbody id="gen-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- RIGHT: Charts + actions -->
      <div class="gen3-right">
        <div class="gen3-right-empty" id="gen-right-empty">
          <i class="ti ti-chart-bar" style="font-size:24px;opacity:.15" aria-hidden="true"></i>
        </div>

        <div id="gen-right-content" style="display:none;flex-direction:column;height:100%">
          <div class="gen3-rp-section">
            <div class="gen3-rp-label">Distribuição por período</div>
            <div class="gen3-mini-chart" id="gen-chart-bars"></div>
            <div class="gen3-period-list" id="gen-period-list"></div>
          </div>

          <div class="gen3-rp-section gen3-rp-scroll">
            <div class="gen3-rp-label">Posições por função</div>
            <div class="gen3-func-list" id="gen-func-list"></div>
          </div>

          <div class="gen3-rp-section">
            <div class="gen3-rp-label">Mês desse dimensionamento</div>
            <select id="gen-mes-select" class="adh-month-select" style="width:100%"></select>
            <div id="gen-mes-origem" class="gen3-mes-origem"></div>
          </div>

          <div class="gen3-actions">
            <button class="gen3-act gen3-act-p" onclick="genOtimizar()">Otimizar distribuição</button>
            <button class="gen3-act gen3-act-p" onclick="genGoEscala()">Escala Capacity</button>
            <button class="gen3-act gen3-act-g" onclick="genGoComparador()">Comparar →</button>
            <button class="gen3-act gen3-act-s" onclick="genDownload()">
              <i class="ti ti-download" aria-hidden="true"></i> Excel
            </button>
            <button class="gen3-act gen3-act-s" onclick="genReset()">
              <i class="ti ti-refresh" aria-hidden="true"></i> Novo
            </button>
          </div>
        </div>
      </div>

    </div>
  `;

  genSetupDrop();
  genRenderHistory();

  // If we already have data (navigated away and back), re-render
  if (gRows.length) genRender();
}

// ── Drop zone ─────────────────────────────────────────
function genSetupDrop() {
  const dz  = document.getElementById('gen-drop');
  const inp = document.getElementById('gen-file');
  if (!dz || !inp) return;
  dz.addEventListener('dragover',  e => { e.preventDefault(); dz.classList.add('over'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('over'));
  dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('over'); if (e.dataTransfer.files[0]) genLoadFile(e.dataTransfer.files[0]); });
  inp.addEventListener('change', e => { if (e.target.files[0]) genLoadFile(e.target.files[0]); });
}

function genLoadFile(file) {
  gFile = file;
  document.getElementById('gen-file-area').style.display = 'block';
  document.getElementById('gen-file-name').innerHTML =
    `<i class="ti ti-file-spreadsheet" style="font-size:11px;margin-right:4px" aria-hidden="true"></i>${file.name}`;
  document.getElementById('gen-drop').classList.add('has-file');
  document.getElementById('gen-btn').disabled = false;
  genSetStatus('');

  genReadXlsx(file, wb => {
    gBase   = genDetectBase(wb);
    gSheets = wb.SheetNames;
    genUpdateInfo();
    /* As linhas cruas ficam guardadas aqui também, e não só na geração:
       o card das bases trabalha assim que o arquivo sobe, sem esperar o
       "Gerar escala". Era isso que faltava — quem subia o arquivo não
       via nada acontecer. */
    gLinhasPorAba = {};
    for (const nome of wb.SheetNames) {
      try {
        gLinhasPorAba[nome] = XLSX.utils.sheet_to_json(wb.Sheets[nome], { header: 1, defval: null });
      } catch (_) { /* aba ilegível não derruba o resto */ }
    }
    try { gBarrasPorAba = genBarrasPorAba(wb); } catch (_) { gBarrasPorAba = {}; }
    genVarrerBases();
  });
}

function genReadXlsx(file, cb) {
  const r = new FileReader();
  r.onload = e => {
    try { cb(XLSX.read(e.target.result, { type: 'array' })); }
    catch(err) { genSetStatus('Erro ao ler: ' + err.message, 'err'); }
  };
  r.readAsArrayBuffer(file);
}

function genDetectBase(wb) {
  for (const name of wb.SheetNames) {
    const ws   = wb.Sheets[name];
    const rows = XLSX.utils.sheet_to_json(ws, { header:1, defval:null, range:0 });
    for (let ri = 0; ri <= Math.min(5, rows.length-1); ri++) {
      const row = rows[ri];
      if (!row) continue;
      for (let ci = 0; ci < Math.min(row.length-1, 10); ci++) {
        if (typeof row[ci]==='string' && row[ci].trim().toLowerCase()==='base') {
          const next = row[ci+1];
          if (typeof next==='string' && /^[A-Z]{2,4}$/.test(next.trim())) return next.trim();
        }
      }
    }
  }
  return null;
}

function genUpdateInfo() {
  const list = document.getElementById('gen-info-list');
  if (!list) return;
  list.innerHTML = `
    <div class="gen3-info-row"><span>Base detectada</span><span class="gen3-base-badge">${gBase||'—'}</span></div>
    <div class="gen3-info-row"><span>Abas</span><span>${gSheets.length} setor(es)</span></div>
    <div class="gen3-info-row"><span>Arquivo</span><span class="gen3-arquivo-nome">${gFile?.name||''}</span></div>
  `;
  // Update topbar base badge
  const badge = document.getElementById('tb-base');
  if (badge && gBase) { badge.textContent = gBase; badge.style.display = 'inline-flex'; }
}

// ── Generate ──────────────────────────────────────────
function genGenerate() {
  if (!gFile) return;
  genSetStatus('Processando...', 'load');
  document.getElementById('gen-btn').disabled = true;

  setTimeout(() => {
    genReadXlsx(gFile, wb => {
      try {
        gBase = genDetectBase(wb) || gBase;
        /* As linhas cruas de cada aba ficam guardadas porque o otimizador
           de distribuição precisa do bloco "Quantidade por função", que
           está ACIMA das barras e que genParse não lê — ele começa na
           linha das barras e procura pares quantidade+rótulo. Ler o
           arquivo duas vezes seria o mesmo trabalho feito em dobro. */
        gLinhasPorAba = {};
        for (const nome of wb.SheetNames) {
          try {
            gLinhasPorAba[nome] = XLSX.utils.sheet_to_json(wb.Sheets[nome], { header: 1, defval: null });
          } catch (_) { /* aba ilegível não derruba o resto */ }
        }
        gRows = genParse(wb);
        genRender();
        genSaveHistory();
        document.getElementById('gen-btn').disabled = false;
        genSetStatus('');
      } catch(e) {
        genSetStatus('Erro: ' + e.message, 'err');
        document.getElementById('gen-btn').disabled = false;
      }
    });
  }, 50);
}

/* Linhas cruas por aba, preenchidas na leitura do arquivo. Só o
   otimizador de distribuição usa; fica vazio enquanto nada for subido. */
let gLinhasPorAba = {};

function genParse(wb) {
  const rows = [];
  for (const sheetName of wb.SheetNames) {
    const ws   = wb.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(ws, { header:1, defval:null });
    for (let ri = 99; ri < data.length; ri++) {
      const row = data[ri];
      if (!row || row.length < 7) continue;
      for (let c = 5; c <= 148; c++) {
        const qty = row[c], label = row[c+1];
        if (typeof qty==='number' && qty>0 && qty<2000 &&
            typeof label==='string' && /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ].+,\d+[Hh]$/.test(label.trim())) {
          const [fn, ch] = label.split(',');
          const hours    = parseInt(ch);
          const startMin = (c-5)*10;
          const endMin   = startMin + hours*60;
          const entrada  = genFmt(startMin);
          const saida    = genFmt(endMin >= 1440 ? endMin-1440 : endMin);
          /* A DESCRIÇÃO da posição — "CENTRAL DE EQUIPAMENTOS -
             DIESEL", "CONEXÃO HOT", "PÁTIO VIP", "QTU/QTA".

             No arquivo ela vem na mesma linha, algumas colunas à
             direita do par quantidade/função, e é o que diferencia 15
             operadores de 6H das 06:00 de outros 2 operadores de 6H das
             06:00: uns estão na conexão, outros na viatura. Era a única
             coluna do arquivo que não entrava no painel.

             A posição exata varia de arquivo para arquivo, então em vez
             de fixar um deslocamento varre-se uma janela curta à
             direita e toma-se o primeiro texto que não seja outro
             rótulo de posição. Um número encerra a varredura: ali
             começa o bloco seguinte, e o que vier depois é dele. */
          let descricao = '';
          for (let k = c + 2; k <= c + 8 && k < row.length; k++) {
            const v = row[k];
            if (v === null || v === undefined || v === '') continue;
            if (typeof v === 'number') {
              /* Número seguido de rótulo de função é o bloco seguinte:
                 pára. Número sozinho é outra coisa qualquer da planilha
                 (um total, uma contagem solta) e não deve custar a
                 descrição que vem logo adiante. */
              const prox = row[k + 1];
              if (typeof prox === 'string' && /,\s*\d+\s*[Hh]$/.test(String(prox).trim())) break;
              continue;
            }
            const t = String(v).trim();
            if (!t || /,\s*\d+\s*[Hh]$/.test(t)) break;
            descricao = t;
            break;
          }
          for (let i = 0; i < Math.round(qty); i++) {
            rows.push({ funcao: fn.trim(), entrada, saida, horario: entrada+' – '+saida,
                        carga: ch.trim(), sheetName, descricao });
          }
        }
      }
    }
  }
  return rows;
}

function genFmt(min) {
  return String(Math.floor(min/60)%24).padStart(2,'0')+':'+String(min%60).padStart(2,'0');
}

function genPeriodo(h) {
  if (h>=0&&h<6)  return ['Madrugada','gen3-tma'];
  if (h>=6&&h<12) return ['Manhã',    'gen3-tm'];
  if (h>=12&&h<18)return ['Tarde',    'gen3-tt'];
  return ['Noite','gen3-tn'];
}

// ── Render ────────────────────────────────────────────
let gActiveFilter = 'all';

function genRender() {
  if (!gRows.length) { genSetStatus('Nenhum dado.', 'err'); return; }

  document.getElementById('gen-empty').style.display       = 'none';
  document.getElementById('gen-result').style.display      = 'flex';
  document.getElementById('gen-right-empty').style.display = 'none';
  document.getElementById('gen-right-content').style.display = 'flex';

  // Stats
  const funcoes = [...new Set(gRows.map(r=>r.funcao))];
  const chVals  = gRows.map(r=>parseInt(r.carga));
  document.getElementById('gen-stats').innerHTML = [
    { v: gRows.length,         l: `Total${gBase?' · '+gBase:''}`, c: '#00a0d2' },
    { v: funcoes.length,       l: 'Funções',                        c: '#72c02c' },
    { v: gSheets.length,       l: 'Setores',                        c: '#fbbf24' },
    { v: Math.min(...chVals)+'H', l: 'Menor turno',                 c: '#a78bfa' },
    { v: Math.max(...chVals)+'H', l: 'Maior turno',                 c: '#f472b6' },
  ].map(s => `<div class="gen3-stat"><div class="gen3-stat-v" style="color:${s.c}">${s.v}</div><div class="gen3-stat-l">${s.l}</div></div>`).join('');

  // Filter bar
  const filterEl = document.getElementById('gen-filters');
  filterEl.innerHTML = `<span class="gen3-filter-label">Filtrar</span>
    <span class="gen3-chip${gActiveFilter==='all'?' on':''}" onclick="genFilter('all')">Todos</span>
    ${funcoes.map(f=>`<span class="gen3-chip${gActiveFilter===f?' on':''}" onclick="genFilter('${f.replace(/'/g,"\\'")}')">
      ${f}
    </span>`).join('')}`;

  genRenderTable();
  genRenderRight(funcoes);
  genRenderHistory();
}

function genFilter(f) {
  gActiveFilter = f;
  genRender();
}

function genRenderTable() {
  const filtered = gActiveFilter==='all' ? gRows : gRows.filter(r=>r.funcao===gActiveFilter);
  const unique = {};
  filtered.forEach(r => {
    const k = r.funcao+r.horario;
    if (!unique[k]) unique[k] = { ...r, qty: 0 };
    unique[k].qty++;
  });

  document.getElementById('gen-tbody').innerHTML = Object.values(unique)
    .sort((a,b)=>a.funcao.localeCompare(b.funcao)||a.entrada.localeCompare(b.entrada))
    .map(r => {
      const [per, cls] = genPeriodo(parseInt(r.entrada.split(':')[0]));
      return `<tr>
        <td class="gen3-func-cell">${r.funcao}</td>
        <td style="font-variant-numeric:tabular-nums">${r.horario}</td>
        <td class="gen3-ch-cell">${r.carga}</td>
        <td><span class="gen3-tag ${cls}">${per}</span></td>
        <td class="r gen3-qtd-cell">${r.qty}</td>
      </tr>`;
    }).join('');
}

function genRenderRight(funcoes) {
  const PERIODS = [
    { l:'Madrugada', h:[0,6],   c:'#94a3b8', cls:'gen3-tma' },
    { l:'Manhã',     h:[6,12],  c:'#60a5fa', cls:'gen3-tm'  },
    { l:'Tarde',     h:[12,18], c:'#34d399', cls:'gen3-tt'  },
    { l:'Noite',     h:[18,24], c:'#fbbf24', cls:'gen3-tn'  },
  ];

  const pCounts = PERIODS.map(p => ({
    ...p,
    count: gRows.filter(r => { const h=parseInt(r.entrada.split(':')[0]); return h>=p.h[0]&&h<p.h[1]; }).length
  }));
  const maxP = Math.max(...pCounts.map(p=>p.count), 1);

  document.getElementById('gen-chart-bars').innerHTML = pCounts.map(p =>
    `<div class="gen3-bar" style="height:${Math.round(p.count/maxP*100)}%;background:${p.c}22;border-top:2px solid ${p.c}" title="${p.l}: ${p.count}"></div>`
  ).join('');

  document.getElementById('gen-period-list').innerHTML = pCounts.map(p =>
    `<div class="gen3-period-row">
       <span><span class="gen3-dot" style="background:${p.c}"></span>${p.l}</span>
       <span>${p.count}</span>
     </div>`
  ).join('');

  const fCounts = funcoes.map(f => ({ f, n: gRows.filter(r=>r.funcao===f).length }))
    .sort((a,b)=>b.n-a.n);

  document.getElementById('gen-func-list').innerHTML = fCounts.map(fc =>
    `<div class="gen3-func-row">
       <span>${fc.f}</span>
       <span>${fc.n}</span>
     </div>`
  ).join('');

  genRenderMesSelect();
}

// Mês pra esse dimensionamento — geralmente feito com antecedência, então o
// padrão é o PRÓXIMO mês, mas dá pra escolher o atual ou até 2 à frente.
function genRenderMesSelect() {
  const sel = document.getElementById('gen-mes-select');
  if (!sel) return;
  const hoje = new Date();
  const opts = [];
  for (let i = -2; i < 4; i++) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth()+i, 1);
    opts.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`);
  }
  const atual = `${hoje.getFullYear()}-${String(hoje.getMonth()+1).padStart(2,'0')}`;

  /* O mês lido do ARQUIVO manda. Ele não é um palpite como "próximo
     mês": é o que está escrito em "Período" na planilha que a pessoa
     acabou de subir. Se o arquivo não disser, aí sim vale o padrão. */
  const detectado = (typeof gMesDetectado !== 'undefined' && gMesDetectado) || null;
  if (detectado && !opts.includes(detectado)) opts.push(detectado);
  opts.sort();

  const padrao = detectado
    || (window._genMesEscolhido && opts.includes(window._genMesEscolhido) ? window._genMesEscolhido : null)
    || opts[opts.indexOf(atual) + 1] || atual;

  sel.innerHTML = opts.map(m => `<option value="${m}" ${m===padrao?'selected':''}>${typeof adhMonthLabel==='function'?adhMonthLabel(m):m}${m===atual?' (atual)':''}${m===detectado?' · do arquivo':''}</option>`).join('');

  /* Dizer de onde veio o mês. Um seletor já preenchido não distingue
     "detectei isto no arquivo" de "este é o padrão" — e foi essa
     diferença que custou caro. */
  const aviso = document.getElementById('gen-mes-origem');
  if (aviso) {
    aviso.textContent = detectado
      ? `Mês lido do arquivo (campo "Período").`
      : `O arquivo não traz o período — confira o mês antes de gerar.`;
    aviso.className = detectado ? 'gen3-mes-origem ok' : 'gen3-mes-origem alerta';
  }
}

// ── History ───────────────────────────────────────────
function genSaveHistory() {
  const entry = { base: gBase, file: gFile?.name, total: gRows.length, date: new Date().toLocaleDateString('pt-BR') };
  gHistory = [entry, ...gHistory.filter(h=>h.file!==entry.file)].slice(0,5);
  try { localStorage.setItem('gen_history', JSON.stringify(gHistory)); } catch(_){}
  genRenderHistory();
}

function genRenderHistory() {
  const sec  = document.getElementById('gen-history-section');
  const list = document.getElementById('gen-history-list');
  if (!sec || !list || !gHistory.length) { if(sec) sec.style.display='none'; return; }
  sec.style.display = 'block';
  list.innerHTML = gHistory.map(h => `
    <div class="gen3-hist-item">
      <div class="gen3-hist-name">${h.base||'?'} · ${h.date}</div>
      <div class="gen3-hist-sub">${h.total} posições · ${h.file||''}</div>
    </div>
  `).join('');
}

// ── Actions ───────────────────────────────────────────
async function genGoEscala() {
  const mes = document.getElementById('gen-mes-select')?.value;
  if (!mes) { navigateTo('escala'); return; }
  window._genMesEscolhido = mes;

  genSetStatus('Salvando dimensionamento no banco...', 'load');
  try {
    const grupos = new Map();
    gRows.forEach(r => {
      /* A descrição entra na chave: duas posições de mesma função e
         mesmo horário em locais diferentes são dois pedidos, não um de
         quantidade dobrada. É o que o arquivo diz, linha por linha. */
      const k = `${r.funcao}|${r.horario}|${r.sheetName}|${r.descricao || ''}`;
      if (!grupos.has(k)) {
        grupos.set(k, {
          /* `setor` passa a guardar a descrição da posição, caindo no
             nome da aba quando o arquivo não trouxer uma. É o campo que
             a escala mostra na coluna Grupo e que agrupa a grade por
             local — e "PÁTIO VIP" responde essa pergunta, "LIDER" (o
             nome da aba) não respondia. */
          base: gBase, mes, setor: r.descricao || r.sheetName, funcao: r.funcao,
          entrada: r.entrada, saida: r.saida, carga: r.carga, qtd: 0,
          gerado_por: currentUserProfile?.id || currentUser?.id || null,
        });
      }
      grupos.get(k).qtd++;
    });
    const linhas = [...grupos.values()];

    const { error: eDel } = await db.from('escala_dimensionamento').delete().eq('base', gBase).eq('mes', mes);
    if (eDel) throw new Error(eDel.message);

    const BATCH = 500;
    for (let i = 0; i < linhas.length; i += BATCH) {
      const { error } = await db.from('escala_dimensionamento').insert(linhas.slice(i, i+BATCH));
      if (error) throw new Error(error.message);
    }
    genSetStatus('');
  } catch(e) {
    genSetStatus('Erro ao salvar no banco: ' + e.message, 'err');
    return;
  }

  window._genRows = gRows;
  window._genBase = gBase;
  window._genMes  = mes;

  /* O dimensionamento alimenta a Escala CAPACITY. Antes isto marcava o
     cenário e navegava para 'escala' — funcionava enquanto o cenário era
     um seletor. Agora cada página coage o seu, então sair do Gerador para
     'escala' caía na Base e os horários do dimensionamento não entravam.
     Quem decide o cenário é a porta: basta ir para a porta certa. */
  window._escalaAplicarDimAoAbrir = true;

  /* E a porta tem de abrir no MÊS e na BASE deste dimensionamento.

     Isto faltava, e era o motivo de a Capacity abrir vazia vindo daqui:
     _genBase e _genMes só eram consultados como último recurso, e só
     enquanto a escala nunca tivesse sido aberta. Depois da primeira vez
     ela guardava a própria escolha, e este botão não conseguia mais
     mudá-la — subia-se um dimensionamento de dezembro, clicava-se aqui, e
     caía-se em novembro, onde não há dimensionamento nenhum.

     Clicar neste botão é um pedido explícito: ele vence o que a escala
     lembrava. O localStorage recebe o mesmo valor para que um F5 logo em
     seguida não volte ao mês antigo. */
  window._escalaBase = gBase;
  window._escalaMes = mes;
  try {
    localStorage.setItem('gde_escala_ultima_base', gBase);
    localStorage.setItem('gde_escala_ultimo_mes', mes);
  } catch (_) {}

  navigateTo('capacity');
}

function genGoComparador() {
  window.cDataDim  = gRows.map(r => ({ setor:r.sheetName, funcao:r.funcao, entrada:genTimeToMin(r.entrada), saida:genTimeToMin(r.saida) })).filter(r=>r.entrada!==null);
  window.cBaseName = gBase;
  navigateTo('comparador');
}

function genTimeToMin(t) {
  const m = String(t).match(/(\d{1,2}):(\d{2})/);
  return m ? parseInt(m[1])*60+parseInt(m[2]) : null;
}

function genDownload() {
  if (!gRows.length) return;
  const today = new Date().toISOString().slice(0,10);
  const wsData = [['SETOR','FUNÇÃO','GRUPO','ENTRADA','SAÍDA','HORÁRIO','CARGA']];
  gRows.forEach(r => wsData.push([r.sheetName,r.funcao,r.descricao||'',r.entrada,r.saida,r.horario,r.carga]));
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  ws['!cols'] = [{wch:20},{wch:28},{wch:8},{wch:8},{wch:14},{wch:8}];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'ESCALA');
  XLSX.writeFile(wb, `Escala${gBase?'_'+gBase:''}_${today}.xlsx`);
}

function genReset() {
  gFile=null; gRows=[]; gBase=null; gSheets=[]; gActiveFilter='all';
  const el = document.getElementById('page-content');
  if (el) pageGerador(el);
}

function genSetStatus(msg, type) {
  const el = document.getElementById('gen-status');
  if (!el) return;
  if (!msg) { el.style.display='none'; return; }
  el.style.display='block';
  el.className='gen3-status gen3-status-'+(type||'info');
  el.textContent=msg;
}
// ── Comparador ────────────────────────────────────────
function pageComparador(el) {
  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Comparador de Escalas</h1>
        <p class="page-sub">Planejado vs Real · cobertura e gap de quadro</p>
      </div>
    </div>
    <div class="page-placeholder">
      <div class="placeholder-icon">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>
      </div>
      <p class="placeholder-title">Comparador</p>
      <p class="placeholder-sub">Módulo em integração — disponível em breve.</p>
    </div>
  `;
}

/* ══════════════════════════════════════════════════════════════════
   OTIMIZAR A DISTRIBUIÇÃO
   ══════════════════════════════════════════════════════════════════

   O dimensionamento traz, acima das barras, a NECESSIDADE por função
   hora a hora — quantos de cada cargo cada hora do dia pede. As barras
   abaixo dela são montadas à mão, base por base. Este bloco faz a
   segunda sair da primeira e põe as duas lado a lado.

   O arquivo não é tocado: tudo acontece sobre a cópia em memória, e o
   que sai é uma proposta na tela. Aplicar ou não é decisão de quem olha.

   Medido no dimensionamento real de uma base, com as mesmas ondas de
   entrada que a operação já usa: 464 horas-homem por dia viraram 406,
   com a mesma gente, cobrindo uma faixa da madrugada que a distribuição
   à mão deixava sem ninguém. */

/* ══════════════════════════════════════════════════════════════════
   O CARD DAS BASES
   ══════════════════════════════════════════════════════════════════

   O dimensionamento vem com uma aba por base. Cada uma traz, no bloco
   "Quantidade por função", quantos de cada cargo cada hora do dia pede
   — e, abaixo, as barras de distribuição, montadas à mão. No arquivo
   real quase todas as abas têm a necessidade preenchida e NENHUMA
   barra: o trabalho de distribuir ainda não foi feito ali.

   Este card varre as abas assim que o arquivo sobe, mostra quais estão
   em branco, e distribui as funções e as cargas de cada uma. Para a
   base em branco não há horário de entrada para ler, então ele sai da
   própria necessidade: o começo de cada bloco de horas com gente
   pedida, enxugado enquanto a cobertura aguentar.

   Nada é escrito no arquivo. */

let gBarrasPorAba = {};

/* As barras de cada aba, lidas como genParse lê — par número + rótulo
   "FUNÇÃO,6H" —, mas aba por aba, porque o card compara base a base. */
function genBarrasPorAba(wb) {
  const porAba = {};
  for (const nome of wb.SheetNames) {
    const linhas = gLinhasPorAba[nome];
    if (!linhas) continue;
    const achadas = [];
    const rotulo = /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][^,]*,\s*\d+\s*[Hh]$/;
    for (let r = 0; r < linhas.length; r++) {
      const linha = linhas[r] || [];
      for (let c = 5; c < linha.length - 1; c++) {
        const q = linha[c], lab = linha[c + 1];
        if (typeof q !== 'number' || !(q > 0)) continue;
        if (typeof lab !== 'string' || !rotulo.test(lab.trim())) continue;
        let desc = '';
        for (let k = c + 2; k < Math.min(c + 40, linha.length); k++) {
          const v = linha[k];
          if (typeof v === 'string' && v.trim() && !rotulo.test(v.trim())) { desc = v.trim(); break; }
          if (typeof v === 'number' && v) break;
        }
        const corte = lab.lastIndexOf(',');
        achadas.push({
          minuto: (c - 5) * 10, qtd: Math.round(q),
          funcao: lab.slice(0, corte).trim(),
          ch: parseInt(String(lab.slice(corte + 1)).replace(/\D/g, ''), 10) || 0,
          desc,
        });
      }
    }
    porAba[nome] = achadas.filter((b) => b.ch > 0);
  }
  return porAba;
}

/* Monta as linhas no formato que o módulo lê, a partir das linhas
   cruas de uma aba. */
function genNecessidadeDaAba(aba) {
  const D = (typeof Dimensiona !== 'undefined') ? Dimensiona : null;
  const linhas = (gLinhasPorAba || {})[aba];
  if (!D || !linhas) return null;
  return D.lerNecessidade(linhas, {});
}

function genVarrerBases() {
  const alvo = document.getElementById('gen-bases');
  if (!alvo) return;
  const D = (typeof Dimensiona !== 'undefined') ? Dimensiona : null;
  if (!D) { alvo.style.display = 'none'; return; }

  const bases = [];
  for (const aba of Object.keys(gLinhasPorAba || {})) {
    const lido = genNecessidadeDaAba(aba);
    if (!lido) continue;
    const comNumero = lido.funcoes.filter((f) => !f.vazia);
    if (!comNumero.length) { bases.push({ aba, estado: 'sem-numeros' }); continue; }
    const barras = (gBarrasPorAba || {})[aba] || [];
    const casam = barras.filter((b) => comNumero.some((f) => D.casarPadrao(b, f.nome)));
    bases.push({
      aba, estado: casam.length ? 'distribuida' : 'em-branco',
      funcoes: comNumero, barras, casam,
    });
  }

  const úteis = bases.filter((b) => b.estado !== 'sem-numeros');
  if (!úteis.length) { alvo.style.display = 'none'; return; }
  const brancas = úteis.filter((b) => b.estado === 'em-branco');
  gBasesLidas = bases;

  alvo.style.display = 'block';
  alvo.innerHTML = `
    <div class="gen3-bases-cab">
      <div>
        <div class="gen3-rp-label">Distribuição das bases</div>
        <div class="gen3-bases-sub">
          ${úteis.length} aba(s) com necessidade preenchida ·
          <b>${brancas.length} sem distribuição</b>
          ${bases.length - úteis.length ? ` · ${bases.length - úteis.length} sem números` : ''}
        </div>
      </div>
      <button class="gen3-act gen3-act-p" onclick="genDistribuirBases()"
        ${brancas.length ? '' : 'disabled'}>
        Ver proposta ${brancas.length ? `das ${brancas.length} em branco` : '(nenhuma em branco)'}
      </button>
      <button class="gen3-act gen3-act-p" id="gen-baixar-dist" onclick="genBaixarDistribuido()"
        ${brancas.length ? '' : 'disabled'}>
        Gravar no arquivo e baixar
      </button>
    </div>
    <div class="gen3-bases-lista">
      ${úteis.map((b) => `<span class="gen3-base-chip ${b.estado}">
         ${genEsc(b.aba)}<small>${b.estado === 'em-branco' ? 'em branco' : b.casam.length + ' barras'}</small></span>`).join('')}
    </div>
    <div id="gen-bases-res"></div>`;
}

let gBasesLidas = [];

function genDistribuirBases() {
  const D = (typeof Dimensiona !== 'undefined') ? Dimensiona : null;
  const res = document.getElementById('gen-bases-res');
  if (!D || !res) return;
  const brancas = gBasesLidas.filter((b) => b.estado === 'em-branco');
  if (!brancas.length) return;

  const hh = (h) => String(h).padStart(2, '0') + 'h';
  const blocos = brancas.map((b) => {
    const linhas = (gLinhasPorAba || {})[b.aba];
    const p = D.propor(linhas, [], {});
    if (p.erro) {
      return `<div class="gen3-base-bloco"><b>${genEsc(b.aba)}</b> — ${genEsc(p.erro)}</div>`;
    }
    const corpo = p.linhas.map((l) => `<tr>
        <td>${genEsc(l.funcao)}</td>
        <td class="r">${l.proposta.horas} h</td>
        <td class="r">${l.proposta.pessoas}</td>
        <td><small>${genEsc(l.proposta.turnos.map((t) => `${t.qtd}×${t.carga}H ${hh(t.inicio)}`).join(' · '))}</small></td>
      </tr>`).join('');
    return `<div class="gen3-base-bloco">
      <div class="gen3-base-tit"><b>${genEsc(b.aba)}</b>
        <span>${p.total.horas} h-homem/dia · ${p.total.pessoas} pessoas ·
          entradas às ${p.ondas.map(hh).join(', ')}
          <small>(${p.ondasDeOnde === 'da necessidade' ? 'horários tirados da própria necessidade' : 'horários do arquivo'})</small></span>
      </div>
      <table class="gen3-table gen3-prop-tab">
        <thead><tr><th>Função</th><th class="r">Horas</th><th class="r">Pessoas</th><th>Turnos</th></tr></thead>
        <tbody>${corpo}</tbody>
      </table>
      ${p.total.furos ? `<p class="gen3-nota gen3-furo">${p.total.furos} hora(s) sem cobertura — a necessidade pede gente onde nenhuma onda alcança.</p>` : ''}
    </div>`;
  }).join('');

  res.innerHTML = `<div class="gen3-bases-res">${blocos}
    <p class="gen3-nota">O arquivo não foi alterado — isto é proposta de tela, calculada sobre a cópia em memória.</p></div>`;
}

/* GRAVAR A DISTRIBUIÇÃO DENTRO DA PLANILHA E BAIXAR

   O que o usuário quer no fim não é a proposta na tela: é o arquivo
   pronto, com as barras desenhadas nas abas das bases em branco, do
   jeito que a operação faz à mão — quantidade, rótulo, cor cobrindo o
   vão do turno e a descrição no meio quando o cargo é de triagem.

   O arquivo dele no disco não é tocado. O que sai é um arquivo novo:
   as 239 peças internas voltam byte a byte como estavam, e só o XML
   das abas distribuídas é trocado. Fórmulas, gráficos, formatação
   condicional e tabelas ficam onde estavam. */
async function genBaixarDistribuido() {
  const D = (typeof Dimensiona !== 'undefined') ? Dimensiona : null;
  const X = (typeof DimensionaXlsx !== 'undefined') ? DimensionaXlsx : null;
  const Z = (typeof FolgaEngine !== 'undefined') ? FolgaEngine : null;
  if (!D || !X || !Z) { genSetStatus('Módulos de gravação não carregados.', 'err'); return; }
  if (!gFile) { genSetStatus('Suba o dimensionamento primeiro.', 'err'); return; }

  const botao = document.getElementById('gen-baixar-dist');
  const antes = botao ? botao.textContent : '';
  if (botao) { botao.disabled = true; botao.textContent = 'Gravando…'; }

  try {
    const bytes = new Uint8Array(await gFile.arrayBuffer());
    const entradas = Z.readZip(bytes);
    const dec = new TextDecoder();
    const achar = (n) => entradas.find((e) => e.name === n);
    const texto = async (n) => { const e = achar(n); return e ? dec.decode(await Z.entryBytes(e)) : ''; };

    const textos = X.lerTextos(await texto('xl/sharedStrings.xml'));
    const mapa = X.mapaDasAbas(await texto('xl/workbook.xml'), await texto('xl/_rels/workbook.xml.rels'));

    /* O molde sai da aba que JÁ tem barras. Sem nenhuma, não há de onde
       aprender a cor e o estilo, e inventar os dois daria uma planilha
       que não se parece com as outras. */
    /* Só abas de base: o arquivo tem capa, resumo e auxiliares, e
       nenhuma delas tem bloco de necessidade para distribuir. */
    const ehBase = (nome) => /^[A-Z]{3}$/.test(nome);

    let molde = null;
    let abaMolde = null;
    for (const aba of Object.keys(mapa)) {
      if (!ehBase(aba)) continue;
      const m = X.lerMolde(await texto(mapa[aba]), textos);
      if (Object.keys(m).length) { molde = m; abaMolde = aba; break; }
    }
    if (!molde) {
      genSetStatus('Nenhuma aba deste arquivo tem barras para eu aprender as cores e o formato.', 'err');
      return;
    }

    /* O fio branco que separa um turno do outro. Pode acrescentar
       estilos ao arquivo, por isso o styles.xml entra na lista de
       alterados — é a única peça fora das abas que este caminho toca. */
    const xmlEstilos = await texto('xl/styles.xml');
    const sep = X.separarBarras(xmlEstilos, molde);
    molde = sep.molde;

    const alterados = new Map();
    if (sep.criados) alterados.set('xl/styles.xml', sep.xml);
    const feitas = [];
    const puladas = [];
    for (const aba of Object.keys(mapa)) {
      if (!ehBase(aba)) continue;
      const xml = await texto(mapa[aba]);
      if (!xml) continue;
      if (Object.keys(X.lerMolde(xml, textos)).length) continue;   // já tem barras

      const linhas = [];
      for (let r = 88; r <= 120; r++) {
        const cels = X.celulasDaLinha(xml, r, textos);
        const arr = [];
        for (const col of Object.keys(cels)) arr[X.numero(col)] = cels[col].v;
        linhas[r] = arr;
      }

      /* Uma base sem números no bloco não é uma base para distribuir: é
         uma base que ainda não foi dimensionada. Escrever zero barras
         nela seria dizer que está pronta. */
      const lido = D.lerNecessidade(linhas, {});
      if (!lido || !lido.funcoes.some((f) => !f.vazia)) {
        puladas.push({ aba, porque: 'o bloco de necessidade está vazio' });
        continue;
      }
      const p = D.propor(linhas, [], {});
      if (p.erro) { puladas.push({ aba, porque: p.erro }); continue; }

      /* Cargo que não casa com nenhuma barra conhecida fica de fora, e
         isso precisa aparecer: a base sairia com gente de menos e sem
         nada na tela explicando por quê. */
      const semMolde = [];
      const barras = X.barrasDoPlano(p, molde, (nome) => {
        const alvo = D.nomeDaBarra(nome);
        if (!X.moldeDe(molde, alvo.funcao, alvo.comDescricao)) {
          if (!semMolde.includes(nome)) semMolde.push(nome);
        }
        return alvo;
      });
      if (!barras.length) {
        puladas.push({ aba, porque: 'nenhum cargo casou com as barras do modelo' });
        continue;
      }
      const emp = X.empacotar(barras);
      alterados.set(mapa[aba], X.escreverAba(xml, emp.barras));
      feitas.push({ aba, barras: barras.length, linhas: emp.usadas,
        horas: p.total.horas, pessoas: p.total.pessoas, ondas: p.ondas,
        semMolde,
        semLinha: emp.barras.filter((b) => b.linha == null).length });
    }

    if (!feitas.length) { genSetStatus('Não achei base em branco para distribuir.', 'err'); return; }

    const enc = new TextEncoder();
    const saida = [];
    for (const e of entradas) {
      saida.push({ name: e.name,
        data: alterados.has(e.name) ? enc.encode(alterados.get(e.name)) : await Z.entryBytes(e) });
    }
    const zip = await Z.writeZip(saida);
    const blob = (zip instanceof Blob) ? zip
      : new Blob([zip], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const nome = String(gFile.name || 'Dimensionamento.xlsx').replace(/\.xlsx$/i, '') + ' - DISTRIBUIDO.xlsx';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = nome; document.body.appendChild(a); a.click();
    a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);

    const sobrou = feitas.reduce((n, f) => n + f.semLinha, 0);
    genSetStatus(`${feitas.length} base(s) distribuída(s) e gravada(s) em ${nome}`
      + ` · formato aprendido da aba ${abaMolde}`
      + (sobrou ? ` · ${sobrou} barra(s) não couberam nas linhas disponíveis` : ''), sobrou ? 'warn' : 'ok');
    genMostrarGravadas(feitas, puladas, abaMolde, nome);
  } catch (err) {
    genSetStatus('Não consegui gravar: ' + (err && err.message ? err.message : err), 'err');
  } finally {
    if (botao) { botao.disabled = false; botao.textContent = antes; }
  }
}

function genMostrarGravadas(feitas, puladas, abaMolde, nome) {
  const res = document.getElementById('gen-bases-res');
  if (!res) return;
  const hh = (h) => String(h).padStart(2, '0') + 'h';
  res.innerHTML = `<div class="gen3-bases-res">
    <p class="gen3-nota"><b>${genEsc(nome)}</b> — cores e estilos copiados da aba
      ${genEsc(abaMolde)}. O seu arquivo original não foi alterado.</p>
    <table class="gen3-table gen3-prop-tab">
      <thead><tr><th>Base</th><th class="r">Horas</th><th class="r">Pessoas</th>
        <th class="r">Barras</th><th>Entradas</th></tr></thead>
      <tbody>${feitas.map((f) => `<tr>
        <td><b>${genEsc(f.aba)}</b></td>
        <td class="r">${f.horas} h</td><td class="r">${f.pessoas}</td>
        <td class="r">${f.barras} em ${f.linhas} linha(s)</td>
        <td><small>${f.ondas.map(hh).join(', ')}</small>${
          f.semLinha ? ` <span class="gen3-furo">${f.semLinha} sem linha</span>` : ''}</td>
      </tr>`).join('')}</tbody>
    </table>${(puladas && puladas.length) ? `<p class="gen3-nota">
      Não distribuí: ${puladas.map((x) => `<b>${genEsc(x.aba)}</b> (${genEsc(x.porque)})`).join(' · ')}</p>` : ''}
    ${feitas.some((f) => f.semMolde && f.semMolde.length) ? `<p class="gen3-nota">
      <span class="gen3-furo">Cargos sem barra equivalente no modelo, deixados de fora:</span>
      ${genEsc([...new Set(feitas.flatMap((f) => f.semMolde || []))].join(', '))}</p>` : ''}
    </div>`;
}

/* A amarração de nomes mora no módulo, não aqui.

   O arquivo chama o mesmo cargo de "AUX.RAMPA" no bloco da necessidade
   e de "ASA" nas barras — sem letra em comum —, então é tabela de
   sinônimos, e tabela é parte da regra, não da tela. Fica em
   dimensiona.js, onde os testes alcançam e quem conhece a operação pode
   corrigir sem mexer na página. */

function genAbaAtual() {
  /* As barras guardam a aba de origem; a necessidade tem de vir da
     mesma. Com mais de uma aba no arquivo, usa a que tem barras — é a
     que a operação está trabalhando. */
  const comBarras = [...new Set(gRows.map((r) => r.sheetName))];
  if (comBarras.length === 1) return comBarras[0];
  const nomes = Object.keys(gLinhasPorAba || {});
  return comBarras.find((n) => nomes.includes(n)) || comBarras[0] || nomes[0];
}

function genOtimizar() {
  const D = (typeof Dimensiona !== 'undefined') ? Dimensiona : null;
  if (!D) { genSetStatus('Otimizador não carregado nesta página.', 'err'); return; }
  if (!gRows.length) { genSetStatus('Suba o dimensionamento primeiro.', 'err'); return; }

  const aba = genAbaAtual();
  const linhas = (gLinhasPorAba || {})[aba];
  if (!linhas) { genSetStatus(`Não guardei as linhas da aba ${aba}.`, 'err'); return; }

  const barras = gRows.filter((r) => r.sheetName === aba).map((r) => ({
    minuto: genMinutoDe(r.entrada), qtd: Number(r.qtd || r.quantidade || 0),
    funcao: r.funcao, ch: parseInt(r.carga, 10) || 0, desc: r.descricao || '',
  })).filter((b) => b.qtd > 0 && b.ch > 0);

  const p = D.propor(linhas, barras, {});
  if (p.erro) { genSetStatus(p.erro, 'err'); return; }
  for (const l of p.linhas) D.marcarFuros(l.atual, l.necessidade);
  genMostrarProposta(aba, p);
}

const genMinutoDe = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm || ''));
  return m ? (Number(m[1]) * 60 + Number(m[2])) : 0;
};

function genMostrarProposta(aba, p) {
  const hh = (h) => String(h).padStart(2, '0') + 'h';
  const dH = p.total.horas - p.totalAtual.horas;
  const dP = p.total.pessoas - p.totalAtual.pessoas;
  const sinal = (n, u) => `${n > 0 ? '+' : ''}${n} ${u}`;

  const linhas = p.linhas.map((l) => {
    const turnos = l.proposta.turnos.map((t) => `${t.qtd}×${t.carga}H ${hh(t.inicio)}`).join(' · ');
    const furos = l.atual.furos.length
      ? `<span class="gen3-furo" title="${l.atual.furos.map((f) => `${hh(f.hora)}: tem ${f.tem}, precisa ${f.precisa}`).join(' · ')}">${l.atual.furos.length} hora(s) sem ninguém hoje</span>`
      : '';
    const fora = l.fora.length
      ? `<span class="gen3-furo" title="Nenhuma onda de entrada alcança estas horas">${l.fora.length} hora(s) fora do alcance das ondas</span>`
      : '';
    return `<tr>
      <td>${genEsc(l.funcao)}</td>
      <td class="r">${l.atual.horas} h<br><small>${l.atual.pessoas} pes</small></td>
      <td class="r"><b>${l.proposta.horas} h</b><br><small>${l.proposta.pessoas} pes</small></td>
      <td class="r ${l.proposta.horas < l.atual.horas ? 'gen3-bom' : (l.proposta.horas > l.atual.horas ? 'gen3-alto' : '')}">
        ${sinal(l.proposta.horas - l.atual.horas, 'h')}</td>
      <td><small>${genEsc(turnos)}</small>${furos ? '<br>' + furos : ''}${fora ? '<br>' + fora : ''}</td>
    </tr>`;
  }).join('');

  /* As barras que não têm linha na necessidade precisam aparecer: sem
     isso, "406h contra 464h" parece cobrir o arquivo inteiro quando às
     vezes deixa um terço dele de fora. */
  const fora = (p.foraDaNecessidade && p.foraDaNecessidade.length)
    ? `<p class="gen3-nota"><b>${p.horasForaDaNecessidade} h/dia</b> ficaram fora desta conta:
         ${p.foraDaNecessidade.map((x) => `${genEsc(x.cargo)} (${x.horas}h)`).join(' · ')}.
         São cargos com barra no arquivo e sem linha no bloco "Quantidade por função" —
         o motor não tem contra o que dimensioná-los.</p>`
    : '';

  const extra = p.extra
    ? `<p class="gen3-nota">Uma onda a mais, às <b>${hh(p.extra.hora)}</b>, economizaria
         <b>${p.extra.economiaHoras} h/dia</b> e custaria
         ${p.extra.custoEhTeto ? 'no máximo ' : ''}<b>${p.extra.custoPessoas} pessoa(s)</b>${
           p.extra.custoEhTeto
             ? ' — essa onda fica a menos de 6 horas de outra, e nesse caso o custo em gente é teto, não previsão'
             : ''}.
         Abrir onda mexe em contrato e transporte, então a escolha é sua — o motor só mostra o preço.</p>`
    : '';
  const aviso = p.exato ? ''
    : `<p class="gen3-nota">As ondas desta base se encavalam (ficam a menos de 6 horas umas das
         outras), então esta proposta é válida mas pode não ser o mínimo absoluto.</p>`;

  const alvo = document.getElementById('gen-proposta') || (() => {
    const d = document.createElement('div');
    d.id = 'gen-proposta';
    d.className = 'gen3-proposta';
    const res = document.getElementById('gen-result');
    res.insertBefore(d, res.firstChild);
    return d;
  })();

  alvo.innerHTML = `
    <div class="gen3-prop-cab">
      <div>
        <div class="gen3-rp-label">Distribuição otimizada · aba ${genEsc(aba)}</div>
        <div class="gen3-prop-ondas">entradas às ${p.ondas.map(hh).join(', ')} — as mesmas que já estão no arquivo</div>
      </div>
      <div class="gen3-prop-num">
        <div><b>${p.total.horas} h</b> contra ${p.totalAtual.horas} h hoje
          <span class="${dH < 0 ? 'gen3-bom' : 'gen3-alto'}">${sinal(dH, 'h/dia')}</span></div>
        <div>${p.total.pessoas} pessoas contra ${p.totalAtual.pessoas}
          <span class="${dP <= 0 ? 'gen3-bom' : 'gen3-alto'}">${sinal(dP, 'pes')}</span></div>
      </div>
      <button class="gen3-act gen3-act-s" onclick="genFecharProposta()">Fechar</button>
    </div>
    <table class="gen3-table gen3-prop-tab">
      <thead><tr><th>Função</th><th class="r">Hoje</th><th class="r">Proposta</th><th class="r">Δ</th><th>Turnos propostos</th></tr></thead>
      <tbody>${linhas}</tbody>
    </table>
    ${aviso}${fora}${extra}
    <p class="gen3-nota">O arquivo não foi alterado — isto é proposta de tela, calculada sobre a cópia em memória.</p>`;
  alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function genFecharProposta() {
  const d = document.getElementById('gen-proposta');
  if (d) d.remove();
}

const genEsc = (t) => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ── Aderência — handled by aderencia.js ───────────────
// Function defined in aderencia.js overwrites this placeholder
