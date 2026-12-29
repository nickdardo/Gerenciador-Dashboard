/* =====================================================================
   teste-folgas-ui.js — a camada sobreposta do Gerador de Folgas

   Sobe a aba num navegador de verdade (Chromium) e mede o que o usuário
   sente: abrir, clicar numa célula, rolar a grade. Foi escrito depois do
   relato de "não consigo movimentar a página, está muito pesado".

   Rodar:  node testes/teste-folgas-ui.js
   ===================================================================== */

'use strict';

const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const BASE = path.join(__dirname, '..');
let pass = 0, fail = 0;
const falhas = [];
const ok = (c, m) => { if (c) pass++; else { fail++; falhas.push(m); console.log('   \x1b[31m✗\x1b[0m ' + m); } };
const eq = (a, b, m) => ok(a === b, m + '  (esperado ' + JSON.stringify(b) + ', veio ' + JSON.stringify(a) + ')');
const sec = (t) => console.log('\n\x1b[36m── ' + t + '\x1b[0m');

// Página mínima: só o CSS do painel e os dois arquivos do gerador. Não sobe
// Supabase nem o resto do app — o que está sob teste é a aba.
function paginaDeTeste() {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link rel="stylesheet" href="../css/style.css">
</head><body>
<div id="admin-host" style="padding:16px"></div>
<script src="../js/folgas-engine.js"></script>
<script src="../js/folgas.js"></script>
<script>window.addEventListener('load',()=>{adminFolgasTab(document.getElementById('admin-host'));});<\/script>
</body></html>`;
}

(async () => {
  const tmp = path.join(BASE, 'testes', '.ui-folgas.html');
  fs.writeFileSync(tmp, paginaDeTeste());

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });

  const erros = [];
  // Falha de rede não é erro do painel: aqui a página roda offline e as fontes
  // externas do style.css não carregam. O que interessa é erro de JavaScript.
  const deRede = (t) => /Failed to load resource|ERR_|net::|fonts\.googleapis/i.test(t);
  page.on('pageerror', (e) => erros.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !deRede(m.text())) erros.push(m.text()); });

  await page.goto('file://' + tmp);
  await page.waitForSelector('#fgl-open');

  /* ------------------------------------------------ 1. a aba fica leve */
  sec('1. A aba do Admin carrega leve');
  {
    const n = await page.evaluate(() => document.querySelectorAll('#admin-host *').length);
    console.log('   nós na aba: ' + n);
    ok(n < 200, 'a aba continua leve — sem tabela nenhuma (veio ' + n + ' elementos)');
    eq(await page.locator('#admin-host table').count(), 0, 'nenhuma tabela é montada na aba');
    eq(await page.locator('#fg-overlay').count(), 0, 'a camada nem existe antes de abrir');
    const larg = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    ok(larg, 'a página não ganha rolagem horizontal — era o que travava a navegação');
  }

  sec('1b. Os três passos, na ordem, com a escala marcada como obrigatória');
  {
    const r = await page.evaluate(() => {
      const ps = [...document.querySelectorAll('.fg-passo')];
      return {
        qtd: ps.length,
        ordem: ps.map((e) => e.querySelector('.fg-passo-n').textContent.trim() + ':' + e.querySelector('.fg-passo-tit').firstChild.textContent.trim()),
        obrig: ps.filter((e) => e.classList.contains('req')).map((e) => e.querySelector('.fg-passo-tit').firstChild.textContent.trim()),
        temComo: !!document.querySelector('.fg-como'),
        vias: document.querySelectorAll('.fg-via').length,
        inputs: ps.map((e) => e.querySelector('input[type=file]').id),
      };
    });
    eq(r.qtd, 3, 'são três passos');
    eq(JSON.stringify(r.ordem), JSON.stringify(['1:Programação de cursos', '2:Escala do mês', '3:Cursos do mês']),
      'na ordem do trabalho: planejar, escala, cursos');
    eq(JSON.stringify(r.obrig), JSON.stringify(['Escala do mês']), 'só a escala é obrigatória');
    ok(r.temComo, 'tem o texto explicando como funciona');
    eq(r.vias, 2, 'com os dois caminhos possíveis');
    eq(JSON.stringify(r.inputs), JSON.stringify(['fgl-pfile', 'fgl-file', 'fgl-cfile']),
      'cada passo tem o seu campo de arquivo, com os ids que o resto do módulo usa');
  }

  sec('1c. O botão de abrir não fica coberto pelo campo de arquivo');
  {
    // O input dos passos é position:absolute inset:0 dentro do label. Se um
    // deles escapar do próprio cartão, engole os cliques da tela toda — já
    // aconteceu antes nesta aba.
    const r = await page.evaluate(() => {
      const b = document.getElementById('fgl-open').getBoundingClientRect();
      const emCima = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
      const vazam = [...document.querySelectorAll('.fg-passo input[type=file]')].filter((i) => {
        const r = i.getBoundingClientRect(), p = i.closest('.fg-passo').getBoundingClientRect();
        return r.width > p.width + 2 || r.height > p.height + 2;
      }).length;
      return { quemRecebe: emCima ? emCima.id || emCima.tagName : 'nada', vazam };
    });
    eq(r.quemRecebe, 'fgl-open', 'o clique no botão chega nele');
    eq(r.vazam, 0, 'nenhum campo de arquivo ultrapassa o próprio passo');
  }

  /* ------------------------------------------------- 2. abrir a camada */
  sec('2. Abrir sobrepõe o painel');
  {
    const t0 = Date.now();
    await page.click('#fgl-open');
    await page.waitForSelector('#fg-overlay:not([hidden]) table.grid');
    const ms = Date.now() - t0;
    console.log('   abrir + montar a grade: ' + ms + ' ms');
    ok(ms < 1500, 'abre em menos de 1,5 s (levou ' + ms + ' ms)');

    const box = await page.evaluate(() => {
      const o = document.getElementById('fg-overlay');
      const r = o.getBoundingClientRect();
      const cs = getComputedStyle(o);
      return { pos: cs.position, top: r.top, left: r.left, w: r.width, h: r.height, z: +cs.zIndex,
        travado: document.body.classList.contains('fg-locked'),
        overflowBody: getComputedStyle(document.body).overflow };
    });
    eq(box.pos, 'fixed', 'a camada é fixa na viewport');
    eq(box.top, 0, 'cobre a partir do topo');
    eq(box.left, 0, 'cobre a partir da esquerda');
    eq(box.w, 1600, 'ocupa a largura inteira');
    eq(box.h, 900, 'ocupa a altura inteira');
    ok(box.z >= 100, 'fica acima do painel (z-index ' + box.z + ')');
    ok(box.travado, 'o body trava a rolagem enquanto a camada está aberta');
    eq(box.overflowBody, 'hidden', 'o painel embaixo não rola junto');
  }

  /* ------------------------------ 3. a grade rola dentro da própria área */
  sec('3. A grade rola dentro da camada, não na página');
  {
    const r = await page.evaluate(() => {
      const m = document.getElementById('fg-scroll');
      const cs = getComputedStyle(m);
      return { overflow: cs.overflowY, bounce: cs.overscrollBehaviorY,
        rola: m.scrollHeight > m.clientHeight, alturaFixa: m.clientHeight <= window.innerHeight };
    });
    eq(r.overflow, 'auto', 'a área principal tem rolagem própria');
    eq(r.bounce, 'contain', 'a rolagem não vaza para o painel de trás');
    ok(r.alturaFixa, 'a área tem altura limitada pela tela (sticky fica barato)');

    // rola de fato e confere que a página não se mexeu
    const antes = await page.evaluate(() => window.scrollY);
    await page.evaluate(() => { document.getElementById('fg-scroll').scrollTop = 400; });
    await page.waitForTimeout(60);
    const depois = await page.evaluate(() => ({ janela: window.scrollY, area: document.getElementById('fg-scroll').scrollTop }));
    eq(depois.janela, antes, 'a janela não se mexeu');
    ok(depois.area > 0, 'a área da grade rolou (' + depois.area + 'px)');
  }

  /* ----------------------------------- 4. só pinta o que está à vista */
  sec('4. Grupos fora da tela não são desenhados');
  {
    const cv = await page.evaluate(() => {
      const g = document.querySelector('.fg-scope .grp');
      return { cv: getComputedStyle(g).contentVisibility, contida: getComputedStyle(document.querySelector('.fg-scope .block')).contain };
    });
    eq(cv.cv, 'auto', 'cada grupo usa content-visibility:auto');
    ok(/layout/.test(cv.contida), 'o bloco isola o próprio layout (contain: ' + cv.contida + ')');
  }

  /* ------------------------------- 5. célula é <td>, não <button> */
  sec('5. Célula de dia sem botão dentro');
  {
    const c = await page.evaluate(() => ({
      tds: document.querySelectorAll('td[data-cell]').length,
      botoes: document.querySelectorAll('td[data-cell] button').length,
      antigo: document.querySelectorAll('.cellbtn').length,
      total: document.querySelectorAll('#fg-overlay *').length,
    }));
    console.log('   células: ' + c.tds + ' · nós na camada: ' + c.total);
    ok(c.tds > 300, 'a grade do exemplo tem as células todas (' + c.tds + ')');
    eq(c.botoes, 0, 'nenhum <button> dentro das células');
    eq(c.antigo, 0, 'a classe .cellbtn saiu de cena');
  }

  /* --------------------------- 6. clique não redesenha a planilha toda */
  sec('6. Clicar num dia só mexe no que mudou');
  {
    const alvo = await page.evaluate(() => {
      const td = [...document.querySelectorAll('td[data-cell]:not(.locked)')].find((t) => !t.textContent.trim());
      return td ? td.getAttribute('data-cell') : null;
    });
    ok(!!alvo, 'achei um dia livre para clicar');

    // marca todas as tabelas; se o render for global, elas somem do DOM
    await page.evaluate(() => { document.querySelectorAll('table.grid').forEach((t, i) => (t.dataset.marca = 'm' + i)); });

    const t0 = Date.now();
    await page.click(`td[data-cell="${alvo}"]`);
    await page.waitForTimeout(40);
    const ms = Date.now() - t0;
    console.log('   clique → tela atualizada: ' + ms + ' ms');
    ok(ms < 350, 'o clique responde em menos de 350 ms (levou ' + ms + ' ms)');

    const r = await page.evaluate((k) => ({
      marcasVivas: document.querySelectorAll('table.grid[data-marca]').length,
      tabelas: document.querySelectorAll('table.grid').length,
      texto: document.querySelector(`td[data-cell="${k}"]`).textContent.trim(),
      manual: document.querySelector(`td[data-cell="${k}"]`).classList.contains('c-man'),
    }), alvo);
    eq(r.marcasVivas, r.tabelas, 'as tabelas continuam as mesmas — não houve redesenho geral');
    eq(r.texto, 'F', 'a célula clicada virou F');
    ok(r.manual, 'a célula ficou marcada como edição manual');
  }

  sec('7. Rodapé e conferência acompanham a edição');
  {
    const r = await page.evaluate(() => {
      const w = document.querySelector('tr.work');
      const nums = [...w.querySelectorAll('td.dc')].map((t) => +t.textContent);
      const spread = document.querySelector('.grp .spread b').textContent;
      const sit = document.querySelector('tbody tr .st.status').textContent.trim();
      return { nums, spread, sit };
    });
    ok(r.nums.every((n) => Number.isFinite(n)), 'a linha "trabalhando no dia" continua numérica');
    ok(/^\d+(–\d+)?$/.test(r.spread), 'o resumo do grupo foi reescrito (' + r.spread + ')');
    ok(r.sit.length > 0, 'a coluna Situação tem conteúdo (' + r.sit + ')');
  }

  /* ---------------------------- 7b. faixas não podem ser esmagadas ---- */
  sec('7b. Resumo e abas mantêm altura');
  {
    // .fg-main é uma coluna flex de altura fixa. Sem flex:none nos filhos, o
    // navegador encolhe as faixas baixas para caber: o resumo virou 2px e a
    // barra de abas 5px, com o conteúdo lá dentro, invisível.
    const r = await page.evaluate(() => {
      const h = (s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().height) : -1; };
      return { resumo: h('#fg-summary'), stat: h('#fg-summary .stat'), abas: h('#fg-tabs'), aba: h('#fg-tabs .tab'), paineis: h('.fg-panels') };
    });
    console.log('   resumo ' + r.resumo + 'px · abas ' + r.abas + 'px · painéis ' + r.paineis + 'px');
    ok(r.resumo >= 40, 'a faixa de resumo tem altura de verdade (' + r.resumo + 'px)');
    ok(r.resumo >= r.stat, 'o resumo acomoda o conteúdo dos cartões');
    ok(r.abas >= 20, 'a barra de abas não foi esmagada (' + r.abas + 'px)');
    ok(r.paineis >= 80, 'a faixa de painéis tem altura (' + r.paineis + 'px)');
  }

  sec('7c. Tipografia aplicada');
  {
    // As regras usam o atalho `font:` com var(--f-display). Se esse token
    // valer `inherit`, a família é inválida e o navegador descarta a
    // declaração inteira — tamanho e peso junto. Tudo cai para 13px/400.
    const t = await page.evaluate(() => {
      const f = (s) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e); return { px: parseFloat(c.fontSize), peso: +c.fontWeight }; };
      return { titulo: f('.fg-bar h2'), valor: f('#fg-summary .stat .v'), bloco: f('.block-head h2'), grupo: f('.grp-head h3') };
    });
    ok(t.titulo.px >= 24, 'o título da camada usa o tamanho de display (' + t.titulo.px + 'px)');
    ok(t.valor.px >= 20, 'os números do resumo são grandes (' + t.valor.px + 'px)');
    ok(t.bloco.px >= 20, 'o título do bloco usa display (' + t.bloco.px + 'px)');
    ok(t.grupo.px >= 15, 'o nome do grupo usa display (' + t.grupo.px + 'px)');
    ok(t.valor.peso >= 600, 'os números do resumo têm peso (' + t.valor.peso + ')');
  }

  sec('7d. Código do dia vence o tom de fim de semana');
  {
    /* O bug original era com o FA: ele caía sempre em sábado ou segunda,
       e nos sábados o tom do fim de semana cobria o fundo vermelho do
       código — sobrava texto branco sobre azul claro, invisível no tema
       claro. O FA saiu da geração, mas o caso não: a folga conjugada cai
       em sábado+domingo com frequência.

       O que o teste cobra mudou de lugar junto com isso. Fundo próprio e
       opaco só faz sentido para os códigos que TÊM fundo (K, AF, CH, o
       gerado e o FA que ainda aparece em planilha antiga): neles o tom
       por cima é que apagava a cor. O F não tem fundo e não deve ter —
       são nove células por pessoa, pintá-las acabaria com a leitura do
       fim de semana. Dele se cobra o que o bug realmente era: dá para
       ler. Contraste medido contra o fundo composto, nos dois temas.

       c-gen (a folga que o painel gerou) fica no meio: o fundo dela é um
       véu de propósito — rgba com alpha —, para o fim de semana continuar
       aparecendo por baixo. Dela se cobra ser distinta do tom puro e
       legível, não ser opaca; exigir opacidade aqui seria pedir que a
       classe mais comum da grade apagasse o calendário. */
    const OPACOS = ['c-FA', 'c-K', 'c-AF', 'c-CH'];
    const VEUS = ['c-gen'];
    for (const tema of ['dark', 'light']) {
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), tema);
      await page.waitForTimeout(40);
      const r = await page.evaluate(({ opacos, veus }) => {
        const px = (s) => { const n = (s.match(/[\d.]+/g) || []).map(Number); return { r: n[0] || 0, g: n[1] || 0, b: n[2] || 0, a: n.length > 3 ? n[3] : 1 }; };
        const fundo = (el) => { const p = []; let n = el; while (n) { p.push(px(getComputedStyle(n).backgroundColor)); n = n.parentElement; }
          let o = { r: 255, g: 255, b: 255 };
          for (let i = p.length - 1; i >= 0; i--) { const c = p[i]; if (!c.a) continue;
            o = { r: c.r * c.a + o.r * (1 - c.a), g: c.g * c.a + o.g * (1 - c.a), b: c.b * c.a + o.b * (1 - c.a) }; }
          return o; };
        const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
          return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
        const contraste = (el) => { const L1 = lum(px(getComputedStyle(el).color)), L2 = lum(fundo(el));
          return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05); };
        // Um dia de fim de semana sem código: é o tom que estava vazando por cima.
        const tom = document.querySelector('tbody td.dc.sat:not([class*="c-"])') || document.querySelector('tbody td.dc.sun:not([class*="c-"])');
        const bgTom = tom ? getComputedStyle(tom).backgroundColor : null;

        const folga = document.querySelector('tbody td.dc.c-F.sat') || document.querySelector('tbody td.dc.c-F.sun');
        const achados = [];
        for (const [grupo, lista] of [['opaco', opacos], ['veu', veus]]) {
          for (const cls of lista) {
            const el = document.querySelector('tbody td.dc.sat.' + cls) || document.querySelector('tbody td.dc.sun.' + cls);
            if (!el) continue;
            const bg = getComputedStyle(el).backgroundColor;
            achados.push({ cls, grupo, opaco: px(bg).a === 1, diferente: !bgTom || bg !== bgTom, contraste: contraste(el) });
          }
        }
        return {
          achados,
          folga: folga ? { dia: folga.classList.contains('sat') ? 'sábado' : 'domingo', contraste: contraste(folga) } : null,
        };
      }, { opacos: OPACOS, veus: VEUS });

      ok(!!r.folga, '[' + tema + '] a escala tem folga em fim de semana para medir');
      if (r.folga) {
        ok(r.folga.contraste >= 3.5,
          '[' + tema + '] o F no ' + r.folga.dia + ' fica legível sobre o tom (contraste ' + r.folga.contraste.toFixed(2) + ':1)');
      }
      ok(r.achados.length > 0, '[' + tema + '] há código com fundo no fim de semana para conferir');
      for (const a of r.achados) {
        const exigeOpaco = a.grupo === 'opaco';
        ok((!exigeOpaco || a.opaco) && a.diferente && a.contraste >= 3.5,
          '[' + tema + '] ' + a.cls + ' no fim de semana '
          + (exigeOpaco ? 'mantém o próprio fundo' : 'continua distinta do tom puro')
          + (exigeOpaco && !a.opaco ? ' (transparente)' : '') + (a.diferente ? '' : ' (virou o tom do dia)')
          + ' · contraste ' + a.contraste.toFixed(2) + ':1');
      }
    }
    await page.evaluate(() => document.documentElement.removeAttribute('data-theme'));
  }

  /* ------------------------------------------------ 8. fechar a camada */
  sec('7e. Regime e folga conjugada são duas escolhas, não uma fileira de botões');
  {
    /* Antes a conjugada era um terceiro botão, "5x2 conjugada". Com o
       5x2 equilibrada seriam quatro botões para duas perguntas, e cada
       regime novo dobraria a fileira. Como chave, as duas perguntas
       ficam separadas — e o que este teste cobra é que elas continuem
       casadas com o motor, porque uma tela que mostra um regime e gera
       outro é pior do que uma tela feia. */
    const ler = () => page.evaluate(() => ({
      botoes: [...document.querySelectorAll('.fg-regime-op')].map((b) => ({
        r: b.dataset.regime, on: b.classList.contains('on'),
        pressed: b.getAttribute('aria-pressed') })),
      chave: (() => { const c = document.getElementById('fg-conj');
        return c ? { marcada: c.checked, desligada: c.disabled } : null; })(),
      apagada: !!document.querySelector('#fg-conj-wrap.off'),
      olho: (document.getElementById('fg-eyebrow') || {}).textContent || '',
    }));

    const ini = await ler();
    eq(ini.botoes.length, 3, 'são três botões de regime, e não cinco');
    ok(ini.botoes.map((b) => b.r).join(',') === '6x1,5x2,5x2e',
      'na ordem 6x1, 5x2, 5x2 equilibrada · ' + ini.botoes.map((b) => b.r).join(','));
    ok(!!ini.chave, 'e existe a chave de folgas conjugadas ao lado');

    /* No 6x1 a conjugada não existe: precisa de 2 folgas na semana. Ela
       apaga em vez de sumir, para a tela não mudar de tamanho. */
    ok(ini.chave.desligada && ini.apagada,
      'no 6x1 a chave fica desligada e apagada, porque a conjugada precisa de 2 folgas na semana');

    await page.click('.fg-regime-op[data-regime="5x2e"]');
    await page.waitForTimeout(250);
    const eqb = await ler();
    ok(eqb.botoes.find((b) => b.r === '5x2e').on, 'clicar no equilibrada acende o botão');
    eq(eqb.botoes.find((b) => b.r === '5x2e').pressed, 'true', 'e marca aria-pressed, para quem navega por teclado');
    ok(!eqb.chave.desligada && !eqb.apagada, 'e a chave da conjugada acorda');
    ok(/equilibrada/i.test(eqb.olho), 'o subtítulo acompanha · ' + eqb.olho);

    await page.click('#fg-conj');
    await page.waitForTimeout(250);
    const comConj = await ler();
    ok(comConj.chave.marcada, 'a chave liga');
    ok(/conjugada/i.test(comConj.olho) && /equilibrada/i.test(comConj.olho),
      'e o subtítulo passa a mostrar as DUAS escolhas · ' + comConj.olho);

    /* Voltar para o 6x1 tem de desligar a conjugada de verdade, não só
       escondê-la: deixar o estado ligado por baixo faria o motor
       receber uma combinação que não existe. */
    await page.click('.fg-regime-op[data-regime="6x1"]');
    await page.waitForTimeout(250);
    const volta = await ler();
    ok(!volta.chave.marcada && volta.chave.desligada,
      'voltando ao 6x1 a conjugada desliga de verdade');
    ok(!/conjugada/i.test(volta.olho), 'e some do subtítulo · ' + volta.olho);

    await page.click('.fg-regime-op[data-regime="5x2"]');
    await page.waitForTimeout(250);
    const cinco = await ler();
    ok(cinco.botoes.find((b) => b.r === '5x2').on && !cinco.chave.desligada,
      'e o 5x2 comum também aceita a conjugada');
  }

  sec('7f. O nome volta a ser botão: a metade do rodízio da conjugada');
  {
    /* O nome era texto desde que a conjugada passou a valer para todos
       — botão que não faz nada é pior do que nenhum. Com a regra por
       metade ele volta a decidir algo, e some de novo quando a chave
       está desligada. */
    const cx = await page.$('#fg-conj');
    if (cx) await cx.uncheck();
    await page.waitForTimeout(250);
    eq(await page.evaluate(() => document.querySelectorAll('.nm-btn').length), 0,
      'com a conjugada desligada o nome é texto, sem botão');
    eq(await page.evaluate(() => (document.querySelector('#fg-conj-meia') || {}).textContent || ''), '',
      'e a linha da metade fica calada');

    if (cx) await cx.check();
    await page.waitForTimeout(400);
    const n = await page.evaluate(() => document.querySelectorAll('.nm-btn').length);
    ok(n > 0, `ligando a chave, os ${n} nomes viram botão`);
    const ouro = await page.evaluate(() => document.querySelectorAll('.nm-btn.ouro').length);
    ok(ouro > 0 && ouro < n, `e parte deles sai dourada — a metade A (${ouro} de ${n})`);

    const linha = await page.evaluate(() => (document.querySelector('#fg-conj-meia') || {}).textContent || '');
    ok(/metade [AB]/.test(linha), 'a linha diz qual metade recebe neste mês · ' + linha);
    ok(/de \d+ pessoas/.test(linha), 'e quantas pessoas são');
    ok(/em \w+ vai para/.test(linha), 'e quando vem a vez dos outros — senão a chave parece não fazer nada');

    /* Clicar troca a pessoa de metade e regera. Sem regerar, o clique
       pareceria não ter efeito: quem muda de metade muda de direito. */
    const antes = await page.evaluate(() => document.querySelectorAll('.nm-btn.ouro').length);
    await page.click('.nm-btn:not(.ouro)');
    await page.waitForTimeout(700);
    const depois = await page.evaluate(() => document.querySelectorAll('.nm-btn.ouro').length);
    ok(depois !== antes, `clicar num nome troca a metade dele (${antes} dourados viraram ${depois})`);
  }

  sec('8. Fechar devolve o painel');
  {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(60);
    const r = await page.evaluate(() => ({
      escondida: document.getElementById('fg-overlay').hidden,
      travado: document.body.classList.contains('fg-locked'),
      status: document.getElementById('fgl-status').innerHTML.length,
    }));
    ok(r.escondida, 'Esc fecha a camada');
    ok(!r.travado, 'a rolagem do painel volta');

    await page.click('#fgl-open');
    await page.waitForSelector('#fg-overlay:not([hidden])');
    const voltou = await page.evaluate(() => {
      const td = document.querySelector('td[data-cell].c-man');
      return !!td && td.textContent.trim();
    });
    eq(voltou, 'F', 'reabrir mantém a edição manual — o estado não se perde');
    await page.click('#fg-btn-close');
    await page.waitForTimeout(40);
    eq(await page.evaluate(() => document.getElementById('fg-overlay').hidden), true, 'o botão × também fecha');
  }

  /* --------------------------------------------------- 9. sem erros JS */
  sec('9. Console limpo');
  {
    if (erros.length) erros.slice(0, 5).forEach((e) => console.log('   ' + e));
    eq(erros.length, 0, 'nenhum erro de JavaScript durante o teste');
  }

  await browser.close();
  fs.unlinkSync(tmp);

  console.log('\n' + '─'.repeat(58));
  if (!fail) console.log('\x1b[32m✓ ' + pass + ' verificações passaram\x1b[0m');
  else { console.log('\x1b[31m✗ ' + fail + ' falha(s) de ' + (pass + fail) + '\x1b[0m'); falhas.forEach((f, i) => console.log('  ' + (i + 1) + '. ' + f)); }
  console.log('─'.repeat(58));
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
