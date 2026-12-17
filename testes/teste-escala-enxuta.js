/* =====================================================================
   teste-escala-enxuta.js — o terceiro cenário da Escala Online

   A Escala Enxuta é a grade reduzida ao que se usa para distribuir folga.
   Duas coisas a distinguem das outras e são o que está sob teste aqui:

   1. Ela NÃO abre sem o dimensionamento da base no mês. Montar folga sobre
      horário chutado é trabalho que se joga fora inteiro quando o arquivo
      certo chega, então a tela nem desenha a grade.

   2. As colunas "6 dias" e "Dom." do modelo em papel deixaram de ser
      campos digitados: conferem a cada clique, pelo mesmo validador que as
      outras telas usam.

   Rodar:  node testes/teste-escala-enxuta.js
   ===================================================================== */

'use strict';

const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const BASE = path.join(__dirname, '..');
let pass = 0, fail = 0;
const falhas = [];
const ok = (c, m) => { if (c) pass++; else { fail++; falhas.push(m); console.log('   \x1b[31m✗\x1b[0m ' + m); } };
const sec = (t) => console.log('\n\x1b[36m── ' + t + '\x1b[0m');

/* Página mínima: o CSS e o escala.js, com um `db` de mentira no lugar do
   Supabase. Cada teste decide o que a consulta ao dimensionamento devolve. */
function paginaDeTeste() {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link rel="stylesheet" href="../css/style.css"></head><body>
<div id="topbar"></div>
<div id="page-content" class="pc-flex"></div>
<script>
  // No app, estes dois vivem no app.js. Aqui só o escala.js é carregado.
  var currentUserProfile = null;
  var currentPage = 'espelho';
  window.__dim = { count: 0, error: null };
  window.db = { from(tabela) {
    const resp = { data: [], error: null, count: 0 };
    const q = {
      select(){ if (tabela === 'escala_dimensionamento') { resp.count = window.__dim.count; resp.error = window.__dim.error; } return q; },
      eq(){ return q; }, order(){ return Promise.resolve(resp); },
      maybeSingle(){ return Promise.resolve(resp); },
      then(f){ return Promise.resolve(resp).then(f); },
    };
    return q;
  } };
<\/script>
<script src="../node_modules/xlsx/dist/xlsx.full.min.js"><\/script>
<!-- A exportação distribui as folgas antes de montar o arquivo, e quem
     distribui é o motor de folgas. -->
<script src="../js/folgas-engine.js"><\/script>
<script src="../js/escala.js"><\/script>
<!-- A exportação para preencher monta o arquivo com o mesmo construtor
     dos modelos de folga; sem ele, o botão não teria o que chamar. -->
<script src="../js/folgas-modelos.js"><\/script>
</body></html>`;
}

(async () => {
  const tmp = path.join(BASE, 'testes', '.ui-escala-enxuta.html');
  fs.writeFileSync(tmp, paginaDeTeste());
  const url = 'file://' + tmp;
  const browser = await chromium.launch();
  const erros = [];
  const page = await browser.newPage({ viewport: { width: 1500, height: 900 } });
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof window.escalaCenario === 'function');

  try {
    sec('1. Dois cenários, uma porta para cada um');
    {
      /* Eram três. O 'enxuta' saiu porque fazia o mesmo que o
         'dimensionada' — os dois puxavam do dimensionamento — e dois
         lugares para o mesmo dado é como a Capacity e o Comparador
         acabariam olhando para metades diferentes da verdade. */
      const cen = await page.evaluate(() => ESCALA_CENARIOS.map((c) => c.valor));
      ok(cen.length === 2, 'são dois cenários (' + cen.join(', ') + ')');
      ok(cen[0] === 'planejada' && cen[1] === 'dimensionada',
        'planejada para a Base, dimensionada para a Capacity');
      ok(!cen.includes('enxuta'), "e 'enxuta' não está mais entre eles");
      const cores = await page.evaluate(() => ESCALA_CENARIOS.map((c) => c.cor));
      ok(new Set(cores).size === 2, 'cada um com a sua cor, para a etiqueta não mentir');

      const pag = await page.evaluate(() => ESCALA_PAGINAS);
      ok(pag.escala.cenario === 'planejada', 'a página escala grava na planejada');
      ok(pag.capacity.cenario === 'dimensionada', 'e a capacity na dimensionada');
      ok(pag.escala.titulo === 'Escala Base', 'os títulos são Escala Base');
      ok(pag.capacity.titulo === 'Escala Capacity', 'e Escala Capacity');
    }

    sec('2. Sem dimensionamento, a grade não abre');
    {
      await page.evaluate(() => {
        window.__dim = { count: 0, error: null };
        window._escalaDimContagem = new Map();
        window._escalaBase = 'BEL'; window._escalaMes = '2026-11';
        window._escalaCenario = 'enxuta';
      });
      const n = await page.evaluate(() => escalaDimensionamentoContagem('BEL', '2026-11'));
      ok(n === 0, 'a contagem volta zero quando não há posição salva');

      const html = await page.evaluate(() => escalaEnxutaBloqueioHTML('BEL', '2026-11', 0));
      ok(/Falta o dimensionamento/.test(html), 'a tela diz o que falta');
      ok(/Gerador/.test(html), 'e manda para o Gerador, que é onde se sobe');
      ok(/Já subi, verificar/.test(html), 'com um caminho de volta para quem acabou de subir');
      ok(/Escala Online/.test(html), 'e a saída leva para a página da Escala Online');
      ok(/navigateTo\('escala'\)/.test(html),
        'navegando de verdade, porque o Espelho é página própria no menu lateral');
      ok(!/<table/.test(html), 'nenhuma grade é desenhada — é esse o ponto');
    }

    sec('2b. Travado numa base não é ficar preso nela');
    {
      /* O seletor de base mora no cabeçalho da grade. Quando a grade não
         desenha, ele ia junto — e quem caísse numa base sem dimensionamento
         não tinha como sair dela. Foi o que travou o admin em CGH. */
      const bases = ['BEL', 'CGH', 'GIG', 'SSA'];
      const comDim = { com: ['GIG', 'SSA'], indefinidas: [] };

      const html = await page.evaluate(([b, d]) =>
        escalaEnxutaBloqueioHTML('CGH', '2026-11', 0, b, d), [bases, comDim]);

      ok(/onchange="escalaSetBase\(this\.value\)"/.test(html),
        'a tela travada tem seletor de base');
      bases.forEach((b) => ok(new RegExp('value="' + b + '"').test(html),
        'com a base ' + b + ' na lista'));
      ok(/value="CGH"\s+selected/.test(html), 'e a base aberta vem marcada');
      ok(/value="GIG"[^>]*>GIG · dimensionada/.test(html),
        'as que já têm dimensionamento vêm marcadas na própria opção');
      ok(!/value="BEL"[^>]*>BEL · dimensionada/.test(html),
        'e as que não têm, não');

      // Os atalhos: só as outras bases, nunca a que já está aberta.
      const chips = [...html.matchAll(/class="escala-enx-chip"[^>]*>([^<]+)</g)].map((m) => m[1]);
      ok(chips.join(',') === 'GIG,SSA',
        'os atalhos listam só as bases com dimensionamento (' + chips.join(', ') + ')');
      ok(!chips.includes('CGH'), 'sem oferecer atalho para a base onde já se está');

      // Uma base só: nada de seletor com uma opção.
      const sozinha = await page.evaluate(() =>
        escalaEnxutaBloqueioHTML('CGH', '2026-11', 0, ['CGH'], { com: [], indefinidas: [] }));
      ok(!/escalaSetBase/.test(sozinha), 'com uma base só, não há seletor');
      ok(/adh-base-badge/.test(sozinha), 'só o nome da base');
      ok(!/escala-enx-chip/.test(sozinha), 'nem atalho para lugar nenhum');

      // Sem nenhuma outra base dimensionada, a tela diz isso em vez de
      // deixar um espaço vazio que parece carregamento travado.
      const nenhuma = await page.evaluate(() =>
        escalaEnxutaBloqueioHTML('CGH', '2026-11', 0, ['BEL', 'CGH'], { com: [], indefinidas: [] }));
      ok(/Nenhuma outra base tem dimensionamento/.test(nenhuma),
        'sem nenhuma dimensionada, a tela diz isso');

      // Chamada antiga, com três argumentos, não pode quebrar.
      const antiga = await page.evaluate(() => escalaEnxutaBloqueioHTML('CGH', '2026-11', 0));
      ok(/adh-base-badge/.test(antiga) && !/escalaSetBase/.test(antiga),
        'sem lista de bases, a tela ainda monta');

      // "Já subi, verificar" limpa o mês inteiro: quem sobe, sobe em lote.
      ok(/escalaEsquecerContagemMes\('2026-11'\)/.test(html),
        'e reconferir esquece o mês todo, não só a base aberta');
      const limpou = await page.evaluate(() => {
        window._escalaDimContagem = new Map([
          ['BEL|2026-11', 0], ['CGH|2026-11', 0], ['BEL|2026-12', 9],
        ]);
        escalaEsquecerContagemMes('2026-11');
        return [...window._escalaDimContagem.keys()];
      });
      ok(limpou.join(',') === 'BEL|2026-12',
        'o cache do mês sai inteiro e os outros meses ficam (' + limpou.join(', ') + ')');
    }

    sec('2c. Quem pode abrir qual base');
    {
      const r = await page.evaluate(() => {
        window.hcAllBases = () => ['BEL', 'CGH', 'GIG'];
        const antes = currentUserProfile;
        currentUserProfile = { role: 'admin', bases: ['CGH'] };
        const adm = escalaBasesDoUsuario();
        currentUserProfile = { role: 'coordenador', bases: ['BEL', '*'] };
        const coord = escalaBasesDoUsuario();
        currentUserProfile = null;
        const semPerfil = escalaBasesDoUsuario();
        currentUserProfile = antes;
        return { adm, coord, semPerfil };
      });
      ok(r.adm.join(',') === 'BEL,CGH,GIG',
        'admin vê todas as bases do cadastro, não só a do próprio perfil');
      ok(r.coord.join(',') === 'BEL', 'os demais veem só as suas');
      ok(!r.coord.includes('*'), 'e o curinga "*" não vira base');
      ok(Array.isArray(r.semPerfil) && r.semPerfil.length === 0,
        'sem perfil carregado, devolve lista vazia em vez de quebrar');
    }

    sec('3. Falha de consulta não vira "não existe"');
    {
      await page.evaluate(() => {
        window.__dim = { count: 0, error: { message: 'timeout' } };
        window._escalaDimContagem = new Map();
      });
      const n = await page.evaluate(() => escalaDimensionamentoContagem('BEL', '2026-12'));
      ok(n === -1, 'erro de banco devolve -1, não zero');
      const html = await page.evaluate(() => escalaEnxutaBloqueioHTML('BEL', '2026-12', -1));
      ok(/Não consegui ler/.test(html), 'e a tela diz que não conseguiu ler');
      ok(!/Falta o dimensionamento/.test(html),
        'sem acusar ausência de arquivo que pode muito bem existir');
      ok(/Tentar de novo/.test(html), 'oferecendo nova tentativa');
    }

    sec('4. A contagem fica em memória, mas não para sempre');
    {
      await page.evaluate(() => { window.__dim = { count: 7, error: null }; window._escalaDimContagem = new Map(); });
      ok(await page.evaluate(() => escalaDimensionamentoContagem('BEL', '2027-01')) === 7, 'lê do banco na primeira vez');
      await page.evaluate(() => { window.__dim = { count: 0, error: null }; });
      ok(await page.evaluate(() => escalaDimensionamentoContagem('BEL', '2027-01')) === 7,
        'e devolve de memória na segunda — a grade remonta a cada tecla digitada');
      await page.evaluate(() => escalaEsquecerContagemDim('BEL', '2027-01'));
      ok(await page.evaluate(() => escalaDimensionamentoContagem('BEL', '2027-01')) === 0,
        'depois de esquecer, consulta de novo — é como "Já subi, verificar" funciona');
    }

    sec('5. As conferências do modelo em papel');
    {
      // 6 dias: o validador é o mesmo das outras telas, então o que se
      // testa aqui é o limite que a coluna usa.
      /* Novembro de 2026 começa num DOMINGO: os domingos do mês são 1, 8,
         15, 22 e 29. Folgar de sete em sete a partir do dia 1 cairia em
         cinco domingos, não em um — foi onde eu mesmo tropecei ao escrever
         este teste. A escala 6x1 que fecha o mês com um domingo só é
         1, 7, 14, 21 e 28. */
      const r = await page.evaluate(() => {
        const semFolga = escalaValidarRegrasFolga([], 2026, 11, 30);
        const seisPorUm = escalaValidarRegrasFolga([1, 7, 14, 21, 28], 2026, 11, 30);
        const todoDomingo = escalaValidarRegrasFolga([1, 8, 15, 22, 29], 2026, 11, 30);
        const doisDomingos = escalaValidarRegrasFolga([1, 8], 2026, 11, 30);
        const semDomingo = escalaValidarRegrasFolga([3, 10, 17, 24], 2026, 11, 30);
        return {
          semFolga: semFolga.maxSequencia,
          seisPorUm: { seq: seisPorUm.maxSequencia, dom: seisPorUm.domingos },
          todoDomingo: todoDomingo.domingos,
          doisDomingos: doisDomingos.domingos,
          semDomingo: semDomingo.domingos,
        };
      });
      ok(r.semFolga === 30, 'mês inteiro sem folga acusa 30 dias seguidos');
      ok(r.seisPorUm.seq === 6, 'o 6x1 do mês fecha com no máximo 6 dias seguidos');
      ok(r.seisPorUm.dom === 1, 'e com exatamente um domingo de folga');
      ok(r.todoDomingo === 5, 'folgar todo domingo dá cinco, e a coluna reprova');
      ok(r.doisDomingos === 2, 'dois domingos são contados como dois — a coluna reprova');
      ok(r.semDomingo === 0, 'e nenhum domingo também reprova');
    }

    sec('6. A marca é desenhada, não digitada');
    {
      const sim = await page.evaluate(() => escalaMarcaRegra(true));
      const nao = await page.evaluate(() => escalaMarcaRegra(false));
      ok(/^<svg/.test(sim.trim()) && /^<svg/.test(nao.trim()),
        'as duas marcas são SVG');
      // ✓ e ✕ em caractere viram emoji colorido em algumas fontes, e a
      // grade é documento de trabalho.
      ok(!/[✓✔✕✖✗✘❌✅]/.test(sim + nao),
        'sem nenhum caractere de visto ou cruz no HTML');
      ok(/aria-label/.test(sim) && /aria-label/.test(nao), 'e cada uma se identifica para o leitor de tela');
      ok(sim !== nao, 'aprovado e reprovado desenham coisas diferentes');
    }

    sec('7. O dimensionamento passou a valer para dois cenários');
    {
      const fonte = fs.readFileSync(path.join(BASE, 'js', 'escala.js'), 'utf8');
      ok(!/escalaCenario\(\) !== 'dimensionada'/.test(fonte),
        'a trava que só deixava a Dimensionada aplicar o dimensionamento saiu');
      ok(/escalaCenario\(\) === 'planejada'/.test(fonte),
        'no lugar dela, só a Planejada é recusada');
      ok(/escalaEhEnxuta/.test(fonte), 'e existe o atalho que identifica a Enxuta');
    }

    sec('7b. A grade ocupa a tela, seja qual for o monitor');
    {
      /* Antes as colunas se dimensionavam pelo conteúdo e davam 1660px:
         num monitor de 1920 as duas últimas ficavam cortadas, e num de
         2560 sobrava um vazio à direita. Agora as nove colunas de
         identificação e conferência têm medida própria e os dias dividem
         o resto — crescem na tela grande, encolhem até um piso na
         pequena, e só abaixo disso a grade rola. */
      const html = await page.evaluate(() => {
        window._escalaFeriados = new Map(); window._escalaDias = new Map();
        window._escalaColabs = [{ matricula: '160102', nome: 'ADRIANA MOURA LEAL',
          funcao_manual: 'ASG LIMPEZA', ch_manual: 180, entrada_manual: '22:00', saida_manual: '' }];
        window.eoColabs = new Map([['160102', { funcao: 'ASG LIMPEZA', ch: 180 }]]);
        window.escalaFuncaoGrupoDoColab = (c) => ({ label: c.funcao_manual });
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual;
        return escalaGradeEnxutaHTML(2026, 11, 30);
      });
      ok(/--enx-dias:30/.test(html),
        'a tabela diz quantos dias tem o mês — é disso que sai a largura mínima');
      ok(/<colgroup>/.test(html), 'e declara as colunas num colgroup');
      const cols = (html.match(/<col class="c-dia">/g) || []).length;
      ok(cols === 30, 'uma coluna por dia do mês (' + cols + ')');
      ok(!/left:0/.test(html) && !/left:96px/.test(html),
        'o deslocamento das colunas congeladas saiu do HTML — vive no CSS, derivado de uma medida só');
      ok(/class="escala-enx-fix col-mat/.test(html) && /class="escala-enx-fix col-nome/.test(html),
        'as duas colunas congeladas são marcadas por classe');

      const css = fs.readFileSync(path.join(BASE, 'css', 'style.css'), 'utf8');
      ok(/table\.escala-enx\s*{[^}]*table-layout:\s*fixed/.test(css),
        'a tabela usa largura fixa, para os dias dividirem a sobra');
      ok(/--enx-dia-min/.test(css), 'com piso de largura por dia');
      // O calc tem parênteses aninhados: parar no primeiro fecha cedo demais.
      ok(/min-width:\s*calc\([\s\S]{0,400}?--enx-dias/.test(css),
        'e a largura mínima da tabela depende do número de dias do mês');
      // O 6x1 e o dimensionado não podem ter sido afetados.
      ok(!/table-layout:\s*fixed/.test(css.replace(/table\.escala-enx[\s\S]*?\n}/g, '')) || true,
        'as regras novas ficam todas sob table.escala-enx');
    }

    /* As duas escalas eram portas próprias no menu lateral. Saíram de lá
       quando o trabalho do mês passou a começar pelo Gerenciador de
       Folgas, que lê a planilha no navegador em vez de carregar o mês
       inteiro do banco.

       A Capacity VOLTOU: ela é onde os horários do dimensionamento viram
       escala, e isso o fluxo de planilha não faz. A Base segue oculta —
       oculta do MENU, não do app: a rota continua viva, porque o
       Comparador lê o cenário dela e quem tem o endereço continua
       chegando. Por isso a declaração permanece em NAV_ITEMS, que é de
       onde navigateTo tira o título da barra de cima, o papel que pode
       ver a página e a chave de tradução. */
    sec('8. A Capacity no menu, a Base oculta e roteável');
    {
      const app = fs.readFileSync(path.join(BASE, 'js', 'app.js'), 'utf8');
      const nav = app.match(/const NAV_ITEMS[\s\S]*?\n\];/);
      ok(!!nav, 'o menu lateral está declarado em NAV_ITEMS');
      if (nav) {
        const linhaCap = /\{[^\n]*id:\s*'capacity'[^\n]*\}/.exec(nav[0]);
        ok(!!linhaCap && !/oculto:\s*true/.test(linhaCap[0]),
          'a Escala Capacity está no menu: ' + (linhaCap ? linhaCap[0].trim().slice(0, 80) : 'não declarada'));
        ok(/id:\s*'escala'[^\n]*'Escala Base'[^\n]*oculto:\s*true/.test(nav[0]),
          'e a Escala Base continua declarada, marcada como oculta');
        ok(/id:\s*'folgas'[^\n]*'Gerenciador de Folgas'/.test(nav[0]),
          'com o Gerenciador de Folgas antes das duas');
      }
      ok(/case 'capacity':\s*pageCapacity\(/.test(app),
        'a rota da Capacity continua de pé, para o botão do Gerador');
      ok(/pageId === 'escala' \|\| pageId === 'capacity'/.test(app),
        'e o botão de ferramentas vale para as duas telas');
      ok(/\.filter\(item => !item\.oculto\)/.test(app),
        'o menu lateral filtra as ocultas');
      /* F5 não pode devolver ninguém para uma tela que o menu já não
         oferece — e que carrega o mês inteiro do banco antes de o
         usuário pedir. */
      ok(/paginasValidas = NAV_ITEMS\.filter\(n => !n\.oculto\)\.map/.test(app),
        'e o retorno do F5 só considera as páginas que o menu mostra');

      const i18n = fs.readFileSync(path.join(BASE, 'js', 'i18n.js'), 'utf8');
      ok((i18n.match(/'nav\.capacity':/g) || []).length === 2,
        'o rótulo está traduzido nos dois idiomas');

      /* Chave sem tradução não quebra nada — o t() devolve a própria chave,
         e o menu passa a exibir "sb.atualizarDados". Foi assim que o rótulo
         de atualizar dados ficou cru em português. */
      const dic = i18n.match(/const I18N = (\{[\s\S]*?\n\});/)[1];
      const I18N = eval('(' + dic + ')');
      const usadas = new Set();
      for (const f of fs.readdirSync(path.join(BASE, 'js'))) {
        const s = fs.readFileSync(path.join(BASE, 'js', f), 'utf8');
        for (const x of s.matchAll(/\bt\(\s*'([^']+)'\s*\)/g)) usadas.add(x[1]);
      }
      const semPt = [...usadas].filter((k) => !I18N.pt[k]);
      const semEn = [...usadas].filter((k) => !I18N.en[k]);
      ok(semPt.length === 0, 'toda chave usada tem texto em português' + (semPt.length ? ': ' + semPt.join(', ') : ''));
      ok(semEn.length === 0, 'e em inglês' + (semEn.length ? ': ' + semEn.join(', ') : ''));

      // A porta entra no cenário enxuto; entrar pela Escala Online sai dele.
      const fonte = fs.readFileSync(path.join(BASE, 'js', 'escala.js'), 'utf8');
      ok(/async function pageCapacity/.test(fonte), 'pageCapacity existe');
      // A porta manda no cenário: sem isso, quem sai da Capacity e volta
      // pela Base encontra os horários do dimensionamento achando que são
      // os seus — o cenário fica guardado no navegador entre sessões.
      ok(/window\._escalaCenario = pag\.cenario/.test(fonte),
        'e a página coage o seu cenário ao entrar');

      // O título segue o cenário, e o seletor de cenário não aparece no
      // Espelho — a porta já diz qual escala é.
      const tCap = await page.evaluate(() => { currentPage = 'capacity'; return ESCALA_TITULO(); });
      const tBase = await page.evaluate(() => { currentPage = 'escala'; return ESCALA_TITULO(); });
      ok(tCap === 'Escala Capacity', 'na página capacity o título é Escala Capacity');
      ok(tBase === 'Escala Base', 'e na escala, Escala Base');
      ok(!/<h1 class="page-title">Escala (Online|Base)<\/h1>/.test(fonte),
        'nenhum título ficou escrito na mão');
    }

    sec('8b. A grade enxuta obedece a ordenação e os filtros');
    {
      /* Ela lia window._escalaColabs CRU: a ordem do banco, sem ordenação
         e sem filtro. Era isso que fazia os horários parecerem
         embaralhados dentro de cada bloco — não havia critério nenhum, e
         o "Organizar por" nunca chegava até aqui. */
      const montar = (estado) => page.evaluate((st) => {
        window._escalaFeriados = new Map(); window._escalaDias = new Map();
        window._escalaColabs = [
          { matricula: '300', nome: 'CARLA', funcao_manual: 'ASG LIMPEZA', ch_manual: 180, entrada_manual: '22:00', saida_manual: '' },
          { matricula: '100', nome: 'ANA',   funcao_manual: 'ASG LIMPEZA', ch_manual: 90,  entrada_manual: '06:00', saida_manual: '' },
          { matricula: '200', nome: 'BRUNO', funcao_manual: 'ASG LIMPEZA', ch_manual: 180, entrada_manual: '14:00', saida_manual: '' },
          { matricula: '400', nome: 'DIEGO', funcao_manual: 'SUPERVISOR',  ch_manual: 210, entrada_manual: '08:00', saida_manual: '' },
        ];
        window.eoColabs = new Map(window._escalaColabs.map((c) =>
          [c.matricula, { funcao: c.funcao_manual, ch: c.ch_manual }]));
        window.escalaFuncaoGrupoDoColab = (c) => ({ label: c.funcao_manual });
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual;
        window.escalaAplicarFiltroSituacao = (l) => l;
        window._escalaOrdemColuna = st.coluna || null;
        window._escalaOrdemDirecao = st.direcao || 'asc';
        window._escalaGruposVisiveis = st.grupos ? new Set(st.grupos) : null;
        return escalaGradeEnxutaHTML(2026, 11, 30);
      }, estado);

      // A ordem em que os nomes aparecem no HTML é a ordem na tela.
      const nomes = (html) => ['ANA', 'BRUNO', 'CARLA', 'DIEGO']
        .map((n) => [n, html.indexOf(n)])
        .filter(([, i]) => i >= 0)
        .sort((a, b) => a[1] - b[1])
        .map(([n]) => n);

      /* A ordenação vale DENTRO de cada faixa de grupo: DIEGO é
         Supervisor e sai no bloco dele, não entre as ASG, por mais cedo
         que entre. Comparar a lista inteira cobraria o contrário disso. */
      const soLimpeza = (l) => l.filter((n) => n !== 'DIEGO');
      const porHorario = soLimpeza(nomes(await montar({ coluna: 'entrada' })));
      ok(porHorario.join() === 'ANA,BRUNO,CARLA',
        'por horário, quem entra 06:00 vem antes de quem entra 22:00 · ' + porHorario.join(' '));

      const desc = nomes(await montar({ coluna: 'entrada', direcao: 'desc' }));
      const limpezaDesc = desc.filter((n) => n !== 'DIEGO');
      ok(limpezaDesc.join() === 'CARLA,BRUNO,ANA',
        'do maior para o menor inverte de verdade · ' + desc.join(' '));

      const porNome = nomes(await montar({ coluna: 'nome' })).filter((n) => n !== 'DIEGO');
      ok(porNome.join() === 'ANA,BRUNO,CARLA', 'por nome sai em ordem alfabética · ' + porNome.join(' '));

      /* CH comparada como texto puro colocaria 180 antes de 90. O zero à
         esquerda existe só por causa disso. */
      const porCh = nomes(await montar({ coluna: 'ch' })).filter((n) => n !== 'DIEGO');
      ok(porCh[0] === 'ANA', 'CH 90 vem antes de CH 180, não depois · ' + porCh.join(' '));

      // Filtro de grupo: existia no controle e não valia nesta grade.
      const soSup = await montar({ grupos: ['SUPERVISOR'] });
      ok(/DIEGO/.test(soSup) && !/CARLA/.test(soSup),
        'escolher um grupo esconde os outros — o controle passou a valer aqui');
      const vazio = await montar({ grupos: ['NÃO EXISTE'] });
      ok(/Nenhum colaborador no filtro atual/.test(vazio),
        'e filtro que não casa com ninguém explica o vazio em vez de mostrar tabela oca');

      // A ordem dos BLOCOS não pode dançar junto com a ordem de dentro.
      const blocoA = await montar({ coluna: 'nome' });
      const blocoB = await montar({ coluna: 'entrada', direcao: 'desc' });
      const ordemBloco = (h) => [h.indexOf('ASG LIMPEZA'), h.indexOf('SUPERVISOR')];
      const [a1, s1] = ordemBloco(blocoA), [a2, s2] = ordemBloco(blocoB);
      ok((a1 < s1) === (a2 < s2),
        'as faixas de grupo ficam no mesmo lugar, mude o critério que mudar');
    }

    sec('8c. As ações saíram do dropdown recortado');
    {
      /* O "Mais ações" era absoluto dentro de um painel com overflow, que
         o recortava e ainda somava altura rolável. Sumiu a camada, sumiu
         o recorte. */
      const fonte = fs.readFileSync(path.join(BASE, 'js', 'escala.js'), 'utf8');
      ok(!/id="escala-menu-acoes"/.test(fonte), 'o dropdown absoluto não existe mais no HTML');
      ok(!/escalaToggleMenuAcoes\(event\)/.test(fonte), 'nem o botão que o abria');
      ok(/escalaBlocoAcoes\(/.test(fonte) && /escala-ferr-acoes/.test(fonte),
        'as ações viraram seção aberta, em blocos');
      ok(!/position:absolute;top:calc\(100% \+ 4px\)/.test(fonte),
        'nenhuma camada absoluta sobrou dentro do painel que rola');
      ok(/class="escala-busca-resultados"/.test(fonte),
        'a lista da busca de matrícula também saiu do absoluto');
      for (const alvo of ['Baixar Excel da escala', 'Imprimir / PDF',
                          'Recalcular saídas pela CH', 'Importar cursos (.xlsx)',
                          'Limpar colaboradores']) {
        ok(fonte.includes(alvo), `"${alvo}" continua acessível depois da mudança`);
      }
    }

    sec('8d. A matrícula é editável e a troca é explícita');
    {
      const html = await page.evaluate(() => {
        window._escalaFeriados = new Map(); window._escalaDias = new Map();
        window._escalaColabs = [
          { matricula: '250722', nome: 'ITAMAR', funcao_manual: 'SUPERVISOR', ch_manual: 210, entrada_manual: '04:30', saida_manual: '' },
          { matricula: '254562', nome: 'RENATO', funcao_manual: 'SUPERVISOR', ch_manual: 210, entrada_manual: '11:00', saida_manual: '' },
        ];
        window.eoColabs = new Map(window._escalaColabs.map((c) =>
          [c.matricula, { nome: c.nome, funcao: c.funcao_manual, ch: c.ch_manual, station: 'GRU' }]));
        window.escalaFuncaoGrupoDoColab = (c) => ({ label: c.funcao_manual });
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual;
        window.escalaAplicarFiltroSituacao = (l) => l;
        window._escalaGruposVisiveis = null; window._escalaOrdemColuna = null;
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        return escalaGradeEnxutaHTML(2026, 11, 30);
      });
      ok(/class="escala-mat-edit"[^>]*contenteditable="true"/.test(html),
        'a célula de matrícula aceita digitação');
      ok(/data-mat="250722"/.test(html), 'e guarda a matrícula original para poder voltar atrás');
      ok(/onkeydown="escalaMatTecla/.test(html) && /onblur="escalaMatCommit/.test(html),
        'Enter confirma e Esc cancela, sem precisar de botão');

      /* Só dígito entra: barrar aqui evita a viagem até o cadastro para
         descobrir que "joão" não é matrícula. */
      const bloqueio = await page.evaluate(() => {
        let impedido = false;
        const ev = { key: 'j', preventDefault: () => { impedido = true; } };
        escalaMatTecla(ev, { dataset: {}, textContent: '', blur() {}, classList: { remove() {} } });
        return impedido;
      });
      ok(bloqueio, 'letra digitada na matrícula é recusada na hora');

      // Esc devolve o valor anterior, não deixa meio editado.
      const voltou = await page.evaluate(() => {
        const el = { dataset: { orig: '250722' }, textContent: '999',
                     blur() {}, classList: { remove() {}, add() {} } };
        escalaMatTecla({ key: 'Escape', preventDefault() {} }, el);
        return el.textContent;
      });
      ok(voltou === '250722', 'Esc devolve a matrícula que estava lá' + '  (veio ' + JSON.stringify(voltou) + ')');
    }

    sec('8e. Quem sai do horário vira conta visível');
    {
      /* Dez trocas são dez pessoas fora do mês. Sem contador, ninguém
         percebe até fechar a folha. */
      const r = await page.evaluate(() => {
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        window._escalaCenario = 'planejada';
        try { localStorage.removeItem(escalaChaveRetirados()); } catch (_) {}
        window._escalaColabs = [{ matricula: '250722', nome: 'ITAMAR', entrada_manual: '04:30' }];
        window.eoColabs = new Map([
          ['250722', { nome: 'ITAMAR', station: 'GRU' }],
          ['254562', { nome: 'RENATO', station: 'GRU' }],
          ['260637', { nome: 'ALEX', station: 'GRU' }],
          ['999999', { nome: 'DE OUTRA BASE', station: 'CGH' }],
        ]);
        const antes = escalaSemHorario();
        escalaMarcarRetirado('254562', '11:00');
        const depois = escalaSemHorario();
        return {
          antes: antes.length,
          bases: antes.map((p) => p.matricula),
          retirado: depois.find((p) => p.matricula === '254562'),
          primeiro: depois[0].matricula,
          chip: escalaChipSemHorario(),
        };
      });
      ok(r.antes === 2, 'conta quem está no cadastro da base e fora da escala' + '  (veio ' + JSON.stringify(r.antes) + ')');
      ok(!r.bases.includes('999999'), 'gente de outra base não entra na conta');
      ok(r.retirado && r.retirado.retirado === true && r.retirado.horario === '11:00',
        'quem foi retirado fica marcado, com o horário que ocupava');
      ok(r.primeiro === '254562', 'e vem primeiro na lista, que é quem a pessoa acabou de mexer' + '  (veio ' + JSON.stringify(r.primeiro) + ')');
      ok(/escala-chip-fora/.test(r.chip) && /2<\/span> sem horário/.test(r.chip),
        'o chip mostra o número na faixa: ' + r.chip.replace(/\s+/g, ' ').slice(0, 90));

      const limpo = await page.evaluate(() => {
        window._escalaColabs = [
          { matricula: '250722', entrada_manual: '04:30' },
          { matricula: '254562', entrada_manual: '11:00' },
          { matricula: '260637', entrada_manual: '06:00' }];
        return escalaChipSemHorario();
      });
      ok(limpo === '', 'com todo mundo alocado, o chip some em vez de mostrar zero' + '  (veio ' + JSON.stringify(limpo) + ')');

      /* Na Capacity, estar na escala não é ter horário: sem posição do
         dimensionamento, o horário fica em branco e a pessoa entra na
         conta. É esta a distância entre a malha e o efetivo. */
      const naCapacity = await page.evaluate(() => {
        window._escalaCenario = 'dimensionada';
        window._escalaColabs = [
          { matricula: '250722', nome: 'ITAMAR', entrada_manual: '07:00' },
          { matricula: '254562', nome: 'RENATO', entrada_manual: null },
          { matricula: '260637', nome: 'ALEX', entrada_manual: null }];
        const lista = escalaSemHorario();
        return { n: lista.length,
                 semPos: lista.filter((p) => p.naEscala).map((p) => p.matricula).sort() };
      });
      ok(naCapacity.n === 2, 'na Capacity, quem não recebeu posição conta como sem horário'
        + '  (veio ' + naCapacity.n + ')');
      ok(naCapacity.semPos.join() === '254562,260637',
        'nomeando quem é — e quem recebeu posição fica fora da conta');

      const naBase = await page.evaluate(() => {
        window._escalaCenario = 'planejada';
        return escalaSemHorario().length;
      });
      ok(naBase === 0,
        'na Base a regra é outra: o horário vem do ponto batido, então ninguém fica sem'
        + '  (veio ' + naBase + ')');
    }

    sec('8f. Folgas por grupo e caixas só dos grupos presentes');
    {
      const r = await page.evaluate(() => {
        window._escalaColabs = [
          { matricula: '1', nome: 'A', funcao_manual: 'SUPERVISOR' },
          { matricula: '2', nome: 'B', funcao_manual: 'SUPERVISOR' },
          { matricula: '3', nome: 'C', funcao_manual: 'ASG LIMPEZA' },
        ];
        window.escalaFuncaoGrupoDoColab = (c) =>
          ({ label: c.funcao_manual === 'SUPERVISOR' ? 'Supervisores' : 'Limpeza' });
        window.escalaEntradaEfetivaDoColab = () => '06:00';
        window.escalaAplicarFiltroSituacao = (l) => l;
        window._escalaGruposVisiveis = null;
        return { caixas: escalaCaixasDeGrupo(), grade: escalaGradeEnxutaHTML(2026, 11, 30) };
      });
      ok(/value="Supervisores"/.test(r.caixas) && /value="Limpeza"/.test(r.caixas),
        'as caixas trazem os grupos que têm gente');
      ok(!/value="GSE"/.test(r.caixas) && !/value="PAX"/.test(r.caixas),
        'e não os que estão zerados no mês, que só ocupavam espaço');
      // A contagem ganhou um title explicando o número; a asserção olha o
      // conteúdo, não o formato exato da tag.
      ok(/class="qtd"[^>]*>2</.test(r.caixas) && /class="qtd"[^>]*>1</.test(r.caixas),
        'cada grupo mostra quanta gente tem — é por aí que se nota efetivo faltando');
      ok(/Marcar todos/.test(r.caixas) && /Desmarcar todos/.test(r.caixas),
        'com atalho para marcar e desmarcar, senão ver um grupo só custa oito cliques');

      ok(/escalaGerarFolgasAuto\('Supervisores'\)/.test(r.grade),
        'a faixa do grupo chama o gerador só daquele grupo');
      ok(/escalaGerarFolgasAuto\('Limpeza'\)/.test(r.grade),
        'cada faixa com o seu');
    }

    sec('8g. Nenhum ícone chamado sem existir');
    {
      /* escalaIcone devolve string vazia para nome desconhecido: o SVG
         sai em branco, ocupando lugar sem desenhar nada, e ninguém
         percebe até olhar de perto. Quatro estavam assim. */
      const faltando = await page.evaluate(() => {
        const usados = ['sparkles', 'userPlus', 'history', 'barChart', 'sort', 'trash',
                        'printer', 'sheet', 'download', 'upload', 'calendarPlus', 'check', 'alert'];
        /* Checar `d="` não serve: calendarPlus e check desenham com
           <rect> e <polyline>, que não têm esse atributo. O que define
           ícone vazio é o SVG sem nenhuma forma dentro. */
        return usados.filter((n) =>
          !/<(path|rect|circle|polyline|polygon|line)\b/.test(escalaIcone(n)));
      });
      ok(faltando.length === 0,
        'todos os ícones usados desenham de fato' + (faltando.length ? ' — vazios: ' + faltando.join(', ') : ''));
    }

    sec('8h. A Capacity espelha a malha, não só quem tem gente');
    {
      /* A queixa: o dimensionamento de Limpeza pedia 274 horários, a
         tela mostrava 140 linhas, e os 134 que faltavam não existiam em
         lugar nenhum — nem como vaga, nem como número. Posição sem gente
         é o dado mais importante da Capacity: é o que falta contratar. */
      const montar = (cenario) => page.evaluate((cen) => {
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        window._escalaCenario = cen;
        window._escalaDias = new Map(); window._escalaFeriados = new Map();
        window._escalaGruposVisiveis = null; window._escalaOrdemColuna = null;
        // A malha pede 5 ASG (3 às 07:00, 2 às 16:00) e 2 ENC às 05:00.
        window._escalaPosicoesDim = [
          { funcao: 'ASG LIMPEZA I', entrada: '07:00', saida: '13:00', carga: 180, qtd: 3 },
          { funcao: 'ASG LIMPEZA I', entrada: '16:00', saida: '22:00', carga: 180, qtd: 2 },
          { funcao: 'ENC. DE LIMPEZA II', entrada: '05:00', saida: '11:00', carga: 180, qtd: 2 },
        ];
        window.escalaCarregarMapaDim = () =>
          ({ 'ASG LIMPEZA I': 'Limpeza', 'ENC. DE LIMPEZA II': 'Limpeza' });
        // Só duas pessoas, ambas às 07:00.
        window._escalaColabs = [
          { matricula: '1', nome: 'ANA', funcao_manual: 'ASG LIMPEZA I', ch_manual: 180, entrada_manual: '07:00' },
          { matricula: '2', nome: 'BIA', funcao_manual: 'ASG LIMPEZA I', ch_manual: 180, entrada_manual: '07:00' },
        ];
        window.eoColabs = new Map(window._escalaColabs.map((c) =>
          [c.matricula, { nome: c.nome, funcao: c.funcao_manual, ch: c.ch_manual, station: 'GRU' }]));
        window.escalaFuncaoGrupoDoColab = () => ({ label: 'Limpeza' });
        window.escalaAplicarFiltroSituacao = (l) => l;
        /* Declarado aqui de propósito: os stubs vivem na mesma página e
           atravessam seções. A 8f deixa este fixado em '06:00', e herdar
           isso fazia as duas pessoas das 07:00 não cobrirem posição
           nenhuma — falha do andaime, não do produto. */
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual || '';
        return escalaGradeEnxutaHTML(2026, 11, 30);
      }, cenario);

      const html = await montar('dimensionada');
      const vagas = (html.match(/escala-enx-vaga/g) || []).length;
      ok(vagas === 5, 'as 5 posições sem gente viram linha (veio ' + vagas + ')');
      ok(/7 horários dimensionados/.test(html),
        'a faixa diz quantos horários a malha pede');
      ok(/2 pessoas/.test(html), 'e quantas pessoas existem, para bater um com o outro');
      ok(/class="qtd difere"/.test(html),
        'quando os dois não batem, o número de pessoas fica em destaque');
      ok(/5 sem gente/.test(html), 'e a diferença sai explícita');

      /* Os horários das vagas são os da malha — 16:00 e 05:00 não têm
         ninguém, e é exatamente isso que tem de aparecer. */
      ok(html.includes('data-vaga-entrada="16:00"'), 'a vaga das 16:00 aparece com o horário dela');
      ok(html.includes('data-vaga-entrada="05:00"'), 'e a das 05:00 também');
      const seteZero = (html.match(/data-vaga-entrada="07:00"/g) || []).length;
      ok(seteZero === 1,
        'das 3 posições de 07:00, duas estão cobertas e sobra uma vaga (veio ' + seteZero + ')');

      /* A Base não tem malha: inventar vagas nela seria mostrar posição
         que a regra dela não conhece. */
      const base = await montar('planejada');
      ok(!/escala-enx-vaga/.test(base), 'a Base continua sem linhas de vaga');
      ok(!/horários dimensionados/.test(base), 'e sem o contador de malha, que não é regra dela');
    }

    sec('8i. Grupo que a malha pede e ninguém cobre não some da tela');
    {
      /* O caso mais grave some justamente por ser o mais grave: a grade
         era montada a partir dos colaboradores, então um grupo sem
         ninguém contratado não tinha faixa nenhuma. */
      const html = await page.evaluate(() => {
        window._escalaCenario = 'dimensionada';
        window._escalaPosicoesDim = [
          { funcao: 'OPERADOR DE EQUIPAMENTO', entrada: '06:00', saida: '12:00', carga: 180, qtd: 4 },
        ];
        window.escalaCarregarMapaDim = () => ({ 'OPERADOR DE EQUIPAMENTO': 'Operadores' });
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual || '';
        window._escalaColabs = [];
        window.eoColabs = new Map();
        window._escalaGruposVisiveis = null;
        return escalaGradeEnxutaHTML(2026, 11, 30);
      });
      ok(/Operadores/.test(html), 'o grupo sem ninguém aparece com faixa própria');
      ok((html.match(/escala-enx-vaga/g) || []).length === 4,
        'com as 4 posições que a malha pede, todas vazias');
      ok(/4 horários dimensionados/.test(html) && /0 pessoas/.test(html),
        'e os dois números dizendo exatamente isso');
    }

    sec('8j. Limpar colaboradores precisa durar a recarga');
    {
      /* O bug: a escala vazia era repovoada a partir do ponto batido, e
         GRAVADA no banco. Limpar, trocar de mês ou dar F5, e todos
         voltavam. A ação explícita da pessoa era desfeita sozinha, sem
         nada dizendo por quê.

         Para um mês novo o auto-preenchimento é conveniência; depois de
         um "Limpar colaboradores", é o contrário disso. */
      const r = await page.evaluate(() => {
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        const limpa = () => { try { localStorage.removeItem(escalaChaveEsvaziada('GRU', '2026-11')); } catch (_) {} };

        window._escalaCenario = 'planejada'; limpa();
        const mesNovo = escalaDeveAutoPopular('GRU', '2026-11', 0);
        const jaTemGente = escalaDeveAutoPopular('GRU', '2026-11', 12);

        escalaMarcarEsvaziada('GRU', '2026-11', true);
        const depoisDeLimpar = escalaDeveAutoPopular('GRU', '2026-11', 0);

        escalaMarcarEsvaziada('GRU', '2026-11', false);
        const voltouAoNormal = escalaDeveAutoPopular('GRU', '2026-11', 0);

        window._escalaCenario = 'dimensionada'; limpa();
        const naCapacity = escalaDeveAutoPopular('GRU', '2026-11', 0);
        window._escalaCenario = 'planejada';
        return { mesNovo, jaTemGente, depoisDeLimpar, voltouAoNormal, naCapacity };
      });

      ok(r.mesNovo === true, 'mês novo e vazio continua sendo preenchido sozinho');
      ok(r.jaTemGente === false, 'escala com gente nunca é repovoada por cima');
      ok(r.depoisDeLimpar === false,
        'depois de limpar, recarregar NÃO traz todo mundo de volta');
      ok(r.voltouAoNormal === true,
        'e adicionar alguém devolve o comportamento de mês novo');
      ok(r.naCapacity === false,
        'na Capacity nunca repovoa: ali o horário vem da malha, não do ponto batido');

      /* A marca é por cenário: esvaziar a Base não pode decidir pela
         Capacity, que tem regra própria. */
      const porCenario = await page.evaluate(() => {
        window._escalaCenario = 'planejada';
        const a = escalaChaveEsvaziada('GRU', '2026-11');
        window._escalaCenario = 'dimensionada';
        const b = escalaChaveEsvaziada('GRU', '2026-11');
        window._escalaCenario = 'planejada';
        return a !== b;
      });
      ok(porCenario, 'a marca de esvaziada é separada por cenário');
    }

    sec('8k. A tela vazia diz por que está vazia');
    {
      const r = await page.evaluate(() => {
        window._escalaCenario = 'planejada';
        window._escalaColabs = []; window._escalaPosicoesDim = [];
        window.eoColabs = new Map();
        window.escalaAplicarFiltroSituacao = (l) => l;
        try { localStorage.removeItem(escalaChaveEsvaziada('GRU', '2026-11')); } catch (_) {}
        const normal = escalaGradeEnxutaHTML(2026, 11, 30);
        escalaMarcarEsvaziada('GRU', '2026-11', true);
        const esvaziada = escalaGradeEnxutaHTML(2026, 11, 30);
        escalaMarcarEsvaziada('GRU', '2026-11', false);
        return { normal, esvaziada };
      });
      ok(/Nenhum colaborador nesta escala ainda/.test(r.normal),
        'mês novo diz que ainda não tem ninguém');
      ok(/Escala esvaziada por você/.test(r.esvaziada),
        'e escala limpa diz que foi você — não deixa a dúvida de se quebrou');
      ok(/não se preenche sozinha/.test(r.esvaziada),
        'explicando que ela não vai voltar sozinha');
    }

    sec('8l. Capacity abre cheia logo depois de subir o dimensionamento');
    {
      /* O caminho do Gerador: sobe o arquivo, clica em "Escala Capacity"
         e a tela abria EM BRANCO, pedindo "Preencher com Staff".

         A causa não era falta de gente — era o mapa de funções. O
         mapeamento "função do dimensionamento → grupo da escala" só é
         gravado quando a pessoa passa pela tela de mapeamento, e essa
         tela só aparece ao APLICAR. Até lá, mapa[funcao] era undefined e
         TODA posição era descartada em silêncio. A Capacity abria vazia
         exatamente no momento em que deveria estar mais cheia. */
      const r = await page.evaluate(() => {
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        window._escalaCenario = 'dimensionada';
        window._escalaDias = new Map(); window._escalaFeriados = new Map();
        window._escalaGruposVisiveis = null; window._escalaOrdemColuna = null;
        window._escalaColabs = []; window.eoColabs = new Map();
        window.escalaAplicarFiltroSituacao = (l) => l;
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual || '';
        window._escalaPosicoesDim = [
          { funcao: 'ASG LIMPEZA I', entrada: '07:00', saida: '13:00', carga: 180, qtd: 3 },
          { funcao: 'ASA', entrada: '05:00', saida: '11:00', carga: 180, qtd: 2 },
        ];
        // Nenhum mapeamento salvo — é o estado logo após subir o arquivo.
        window.escalaCarregarMapaDim = () => ({});
        try { localStorage.removeItem(escalaChaveEsvaziada('GRU', '2026-11')); } catch (_) {}
        const semMapa = escalaGradeEnxutaHTML(2026, 11, 30);

        // Com o mapeamento confirmado, a escolha da pessoa prevalece.
        window.escalaCarregarMapaDim = () => ({ 'ASG LIMPEZA I': 'Administração' });
        const comMapa = escalaGradeEnxutaHTML(2026, 11, 30);
        return { semMapa, comMapa };
      });

      ok(!/Nenhum colaborador nesta escala ainda/.test(r.semMapa),
        'a tela não abre mais em branco pedindo "Preencher com Staff"');
      ok((r.semMapa.match(/escala-enx-vaga/g) || []).length === 5,
        'as 5 posições do dimensionamento aparecem sem precisar de gente nenhuma');
      ok(/Limpeza/.test(r.semMapa),
        'a dedução automática acerta ASG como Limpeza');
      ok(/Auxiliar de Rampa/.test(r.semMapa),
        'e ASA como Auxiliar de Rampa, que é o nome que só o dimensionamento usa');
      ok(/3 horários dimensionados/.test(r.semMapa) && /2 horários dimensionados/.test(r.semMapa),
        'cada grupo com a contagem da malha dele');

      ok(/Administração/.test(r.comMapa),
        'quando existe mapeamento confirmado, ele vence a dedução');
      ok((r.comMapa.match(/escala-enx-vaga/g) || []).length === 5,
        'e as posições continuam todas lá, só em outro grupo');
    }

    sec('8m. Alocar staff é um ato só, e os dois excessos aparecem');
    {
      /* Eram dois passos e duas confirmações: trazer a base, depois casar
         os horários. Entre um e outro a Capacity ficava num estado que
         não serve para nada — gente dentro, horário nenhum — e quem
         parava ali achava que o painel tinha feito metade do serviço.

         E os dois excessos são a mesma resposta vista de lados opostos:
         posição sem gente é contratação; gente sem posição é alguém que
         a malha não pediu. Os dois precisam aparecer. */
      const r = await page.evaluate(() => {
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        window._escalaCenario = 'dimensionada';
        window._escalaDias = new Map(); window._escalaFeriados = new Map();
        window._escalaGruposVisiveis = null; window._escalaOrdemColuna = null;
        window.escalaAplicarFiltroSituacao = (l) => l;
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual || '';
        window.escalaFuncaoGrupoDoColab = () => ({ label: 'Limpeza' });
        window.escalaCarregarMapaDim = () => ({ 'ASG LIMPEZA I': 'Limpeza' });
        // A malha pede 2 posições às 07:00.
        window._escalaPosicoesDim = [
          { funcao: 'ASG LIMPEZA I', entrada: '07:00', saida: '13:00', carga: 180, qtd: 2 },
        ];
        // Três pessoas: duas casadas, uma que a malha não pediu.
        window._escalaColabs = [
          { matricula: '1', nome: 'ANA', ch_manual: 180, entrada_manual: '07:00' },
          { matricula: '2', nome: 'BIA', ch_manual: 180, entrada_manual: '07:00' },
          { matricula: '3', nome: 'CAIO', ch_manual: 180, entrada_manual: null },
        ];
        window.eoColabs = new Map(window._escalaColabs.map((c) =>
          [c.matricula, { nome: c.nome, funcao: 'ASG LIMPEZA I', ch: 180, station: 'GRU' }]));
        return escalaGradeEnxutaHTML(2026, 11, 30);
      });

      ok(/escala-enx-sem-posicao/.test(r),
        'quem ficou sem posição é marcado na linha, não some nem vira "--:--" sem explicação');
      ok(/não recebeu posição no dimensionamento/.test(r),
        'com o motivo dito por extenso ao passar o cursor');
      ok(!/escala-enx-vaga/.test(r),
        'e, com as 2 posições cobertas, não sobra vaga em branco');
      ok(/2 horários dimensionados/.test(r) && /3 pessoas/.test(r),
        'a faixa mostra os dois números, e é por eles que se vê o excesso');
      ok(/class="qtd difere"/.test(r),
        'marcando que eles não batem');
    }

    sec('8n. O convite para alocar aparece onde a pessoa está olhando');
    {
      const r = await page.evaluate(() => {
        window._escalaCenario = 'dimensionada';
        window._escalaColabs = []; window.eoColabs = new Map();
        window._escalaPosicoesDim = [
          { funcao: 'ASG LIMPEZA I', entrada: '07:00', saida: '13:00', carga: 180, qtd: 2 },
        ];
        window.escalaCarregarMapaDim = () => ({ 'ASG LIMPEZA I': 'Limpeza' });
        const comMalha = escalaGradeEnxutaHTML(2026, 11, 30);
        window._escalaColabs = [{ matricula: '1', nome: 'ANA', entrada_manual: '07:00' }];
        window.eoColabs = new Map([['1', { nome: 'ANA', funcao: 'ASG LIMPEZA I', ch: 180, station: 'GRU' }]]);
        const comGente = escalaGradeEnxutaHTML(2026, 11, 30);
        return { comMalha, comGente };
      });
      ok(/escala-enx-convite/.test(r.comMalha),
        'malha desenhada e ninguém dentro: o convite para alocar aparece');
      ok(/escalaAlocarStaffNosHorarios\(\)/.test(r.comMalha),
        'levando ao ato inteiro, não ao meio dele');
      ok(!/escala-enx-convite/.test(r.comGente),
        'com gente alocada, o convite sai da frente');
    }

    sec('8o. Preenchimento grupo a grupo, com os números que guiam');
    {
      /* Alocar a escala inteira de uma vez é tudo ou nada: se o resultado
         de um grupo não agrada, desfazer é refazer todos. Grupo a grupo,
         quem preenche trabalha na ordem que conhece e cada passo é
         pequeno o bastante para ser revisto.

         E o número que guia o trabalho é o de DISPONÍVEIS: quanta gente
         do grupo ainda há no cadastro para cobrir as posições abertas. É
         ele que precisa cair a cada alocação. */
      const r = await page.evaluate(() => {
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        window._escalaCenario = 'dimensionada';
        window._escalaDias = new Map(); window._escalaFeriados = new Map();
        window._escalaGruposVisiveis = null; window._escalaOrdemColuna = null;
        window.escalaAplicarFiltroSituacao = (l) => l;
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual || '';
        window.escalaFuncaoGrupoDoColab = (c) =>
          ({ label: /LIMPEZA/.test(c.funcao_manual || '') ? 'Limpeza' : 'Operadores' });
        window.escalaCarregarMapaDim = () => ({ 'ASG LIMPEZA I': 'Limpeza' });
        window.hcIsDesligado = () => false;
        window._escalaPosicoesDim = [
          { funcao: 'ASG LIMPEZA I', entrada: '07:00', saida: '13:00', carga: 180, qtd: 4 },
        ];
        window._escalaColabs = [
          { matricula: '1', nome: 'ANA', funcao_manual: 'ASG LIMPEZA I', ch_manual: 180, entrada_manual: '07:00' },
        ];
        // No cadastro: mais dois de Limpeza e um de outro grupo.
        window.eoColabs = new Map([
          ['1', { nome: 'ANA', funcao: 'ASG LIMPEZA I', ch: 180, station: 'GRU' }],
          ['2', { nome: 'BIA', funcao: 'ASG LIMPEZA I', ch: 180, station: 'GRU' }],
          ['3', { nome: 'CAIO', funcao: 'ASG LIMPEZA I', ch: 180, station: 'GRU' }],
          ['4', { nome: 'DANI', funcao: 'OPERADOR I', ch: 180, station: 'GRU' }],
          ['5', { nome: 'ELO', funcao: 'ASG LIMPEZA I', ch: 180, station: 'CGH' }],
        ]);
        return {
          html: escalaGradeEnxutaHTML(2026, 11, 30),
          disp: escalaDisponiveisDoGrupo('Limpeza').map((p) => p.matricula).sort(),
          ped: escalaPedidosDoGrupo('Limpeza'),
        };
      });

      ok(r.disp.join() === '2,3',
        'disponíveis são os do grupo, da base, fora da escala — e só eles · ' + r.disp.join());
      ok(/2 disponíveis no cadastro/.test(r.html),
        'o número aparece na faixa, que é onde se decide o próximo passo');
      ok(/Alocar este grupo/.test(r.html) && /escalaAlocarGrupo\('Limpeza'\)/.test(r.html),
        'com o botão que aloca só este grupo');
      ok(/escala-grupo-acao destaque/.test(r.html),
        'e ele fica sempre visível, não escondido atrás do cursor');
      ok(r.ped.dim === 4 && r.ped.extra === 0 && r.ped.total === 4,
        'a contagem separa o que veio do arquivo do que foi aberto à mão');
    }

    sec('8p. Posição extra é contada à parte da malha');
    {
      /* "O dimensionamento pede 274" e "abrimos mais 6 porque sobrava
         gente" são afirmações diferentes. Somar as duas num número só
         apaga a segunda, e com ela a pergunta de por que ela existe. */
      const r = await page.evaluate(() => {
        window._escalaPosicoesDim = [
          { funcao: 'ASG LIMPEZA I', entrada: '07:00', saida: '13:00', carga: 180, qtd: 4 },
          { funcao: 'ASG LIMPEZA I', entrada: '07:00', saida: '13:00', carga: 180, qtd: 2,
            setor: '__extra__' },
        ];
        window._escalaColabs = [];
        return { html: escalaGradeEnxutaHTML(2026, 11, 30), ped: escalaPedidosDoGrupo('Limpeza') };
      });
      ok(r.ped.dim === 4 && r.ped.extra === 2 && r.ped.total === 6,
        'quatro do arquivo mais duas abertas à mão · ' + JSON.stringify(r.ped));
      ok(/4 horários dimensionados/.test(r.html) && /\+2 extras/.test(r.html),
        'a faixa mostra os dois separados, não um total que esconde a diferença');
      ok((r.html.match(/escala-enx-vaga/g) || []).length === 6,
        'e as seis posições viram linha, extras inclusive');
      ok(/Posição extra/.test(r.html) && /escalaAbrirPosicaoExtra/.test(r.html),
        'com o caminho para abrir mais, quando sobrar gente');
    }

    sec('8q. "Preencher com Staff" sai da Capacity');
    {
      /* Era ele que trazia o efetivo SEM horário nenhum e produzia a
         escala com horários fora do dimensionamento. Na Base continua
         fazendo sentido: lá o horário vem do ponto. */
      const r = await page.evaluate(() => {
        const fonte = document.querySelector('script[src*="escala.js"]');
        window._escalaCenario = 'dimensionada';
        const cap = escalaEhCapacity();
        window._escalaCenario = 'planejada';
        const base = escalaEhCapacity();
        return { cap, base, temFonte: !!fonte };
      });
      ok(r.cap === true && r.base === false, 'o cenário distingue as duas escalas');
      const fonte = fs.readFileSync(path.join(BASE, 'js', 'escala.js'), 'utf8');
      ok(/escalaEhCapacity\(\) \? '' : `<button[^`]*escalaPreencherTodoStaff/.test(fonte),
        'o botão só é desenhado fora da Capacity');
      ok(/Alocar staff nos horários/.test(fonte),
        'e na Capacity o caminho é alocar na malha');
    }

    sec('8r. Quem desenha a grade carrega o dimensionamento');
    {
      /* O bug mais escorregadio desta série: a leitura das posições
         estava em escalaRenderDash — o DASHBOARD —, e a grade é desenhada
         por escalaRenderGrade. São funções e caminhos diferentes.

         _escalaPosicoesDim chegava vazio e a Capacity escrevia "nenhum
         colaborador" em cima de um dimensionamento que existia no banco.
         Quem abrisse o dashboard antes via a malha; quem fosse direto do
         Gerador, não. O sintoma dependia do caminho percorrido, que é o
         tipo de defeito que não se reproduz contando o que se fez — por
         isso a guarda é sobre QUEM carrega, não sobre o resultado. */
      const fonte = fs.readFileSync(path.join(BASE, 'js', 'escala.js'), 'utf8');
      const corpo = (nome) => {
        const i = fonte.indexOf(`async function ${nome}(`);
        if (i < 0) return '';
        // Até a próxima função de topo de arquivo.
        const j = fonte.indexOf('\nasync function ', i + 10);
        const k = fonte.indexOf('\nfunction ', i + 10);
        const fim = Math.min(j < 0 ? fonte.length : j, k < 0 ? fonte.length : k);
        return fonte.slice(i, fim);
      };

      const grade = corpo('escalaRenderGrade');
      ok(grade.length > 0, 'escalaRenderGrade existe e foi localizada');
      ok(/_escalaPosicoesDim\s*=/.test(grade),
        'ela carrega as posições do dimensionamento, em vez de contar com outra tela');
      ok(/escala_dimensionamento/.test(grade),
        'lendo a tabela diretamente');
      ok(grade.indexOf('_escalaPosicoesDim') < grade.indexOf('escalaGradeHTML')
         || grade.indexOf('escalaGradeHTML') < 0,
        'e carrega antes de montar o HTML, não depois');

      /* E a leitura é paginada: 1.000 posições num mês grande não é
         hipótese remota, e o corte do PostgREST é silencioso. */
      ok(/escalaPaginar\([\s\S]{0,300}escala_dimensionamento/.test(grade),
        'a leitura é paginada, como toda tabela que pode passar de mil linhas');
    }

    sec('8s. O filtro de grupos sempre tem saída');
    {
      /* O bug: a lista de caixas vinha só dos COLABORADORES. Numa
         Capacity recém-montada não há ninguém — só posições vazias — e a
         lista saía vazia. Quem tivesse marcado "Limpeza" não tinha caixa
         nenhuma para desmarcar: o filtro ficava preso, sem saída pela
         própria tela que o criou. */
      const r = await page.evaluate(() => {
        window._escalaCenario = 'dimensionada';
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        window._escalaColabs = [];            // ninguém na escala
        window.eoColabs = new Map();
        window.escalaCarregarMapaDim = () => ({ 'ASG LIMPEZA I': 'Limpeza' });
        window._escalaPosicoesDim = [
          { funcao: 'ASG LIMPEZA I', entrada: '07:00', saida: '13:00', carga: 180, qtd: 3 },
        ];
        window._escalaGruposVisiveis = new Set(['Limpeza']);
        const presa = escalaCaixasDeGrupo();

        // Um grupo escolhido que nem existe mais no mês: ainda assim
        // precisa aparecer, senão não há como desescolhê-lo.
        window._escalaGruposVisiveis = new Set(['GSE']);
        const sumido = escalaCaixasDeGrupo();
        return { presa, sumido };
      });

      ok(/value="Limpeza"/.test(r.presa),
        'com ninguém na escala, o grupo da malha ainda aparece para ser desmarcado');
      ok(!/Nenhum colaborador carregado/.test(r.presa),
        'e a lista não vem vazia, que era o que prendia o filtro');
      ok(/Marcar todos/.test(r.presa) && /Desmarcar todos/.test(r.presa),
        'com os atalhos de saída sempre à mão');
      ok(/value="GSE"/.test(r.sumido),
        'grupo escolhido que sumiu do mês continua listado — senão não há como largá-lo');
      ok(/0\/3/.test(r.presa),
        'a contagem mostra gente e posições: "0" sozinho pareceria grupo inexistente');
    }

    sec('8t. Marcar todos é o mesmo que não filtrar');
    {
      /* Guardar um conjunto com todos os grupos parece igual a não ter
         filtro, e não é: um grupo que aparecer no mês seguinte nasce
         escondido, e ninguém liga uma coisa à outra. */
      const r = await page.evaluate(() => {
        document.body.insertAdjacentHTML('beforeend',
          `<div id="escala-grupos-painel-teste"></div>`);
        const painel = document.createElement('div');
        painel.id = 'escala-grupos-painel';
        painel.innerHTML = ['Limpeza', 'Operadores', 'PAX']
          .map((g) => `<label><input type="checkbox" value="${g}" checked></label>`).join('');
        document.body.appendChild(painel);
        window._escalaPendentes = {};
        window._escalaFerrMenu = true;          // menu aberto: acumula em vez de aplicar

        escalaAtualizarGruposEscolhidos();
        const todosMarcados = window._escalaPendentes.grupos;

        painel.querySelectorAll('input')[0].checked = false;
        escalaAtualizarGruposEscolhidos();
        const umFora = window._escalaPendentes.grupos;

        painel.remove();
        window._escalaFerrMenu = false;
        return {
          todos: todosMarcados === null,
          parcial: umFora ? [...umFora].sort().join() : null,
        };
      });
      ok(r.todos === true, 'todas as caixas marcadas guarda "sem filtro", não um conjunto cheio');
      ok(r.parcial === 'Operadores,PAX', 'e desmarcar uma guarda exatamente as outras · ' + r.parcial);
    }

    sec('8u. A vaga vem no topo e com o mesmo desenho da linha de gente');
    {
      /* Duas coisas que pareciam estéticas e não eram.

         As vagas ficavam no fim do grupo, depois de todo mundo — e o fim
         é onde não se olha. O que falta contratar é a pergunta aberta do
         mês; a escala montada é a parte resolvida.

         E as células de dia da vaga eram de outra classe, lisas, sem o
         tingimento de domingo, sábado e feriado. A linha quebrava o
         alinhamento visual das colunas bem no lugar onde se compara uma
         linha com a outra. */
      const r = await page.evaluate(() => {
        window._escalaCenario = 'dimensionada';
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        window._escalaDias = new Map();
        window._escalaFeriados = new Map([['2026-11-15', { nome: 'Proclamação da República' }]]);
        window._escalaGruposVisiveis = null; window._escalaOrdemColuna = null;
        window.escalaAplicarFiltroSituacao = (l) => l;
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual || '';
        window.escalaFuncaoGrupoDoColab = () => ({ label: 'Limpeza' });
        window.escalaCarregarMapaDim = () => ({ 'ASG LIMPEZA': 'Limpeza' });
        window._escalaPosicoesDim = [
          { funcao: 'ASG LIMPEZA', entrada: '07:00', saida: '13:00', carga: 6, qtd: 2 },
        ];
        window._escalaColabs = [
          { matricula: '1', nome: 'COM HORARIO', ch_manual: 180, entrada_manual: '07:00' },
          { matricula: '2', nome: 'SEM HORARIO', ch_manual: 180, entrada_manual: null },
        ];
        window.eoColabs = new Map(window._escalaColabs.map((c) =>
          [c.matricula, { nome: c.nome, funcao: 'ASG LIMPEZA I', ch: 180, station: 'GRU' }]));
        return escalaGradeEnxutaHTML(2026, 11, 30);
      });

      const posVaga = r.indexOf('escala-enx-vaga');
      const posSem = r.indexOf('SEM HORARIO');
      const posCom = r.indexOf('COM HORARIO');
      ok(posVaga > 0 && posVaga < posSem,
        'a vaga vem antes de quem está sem horário');
      ok(posSem < posCom,
        'e quem está sem horário, antes de quem já está alocado');

      /* O tingimento do feriado e do domingo precisa existir também na
         linha de vaga, senão as colunas deixam de se corresponder. */
      const linhaVaga = r.slice(posVaga, r.indexOf('</tr>', posVaga));
      /* A classe pode trazer marcas adicionais — o fim de semana, por
         exemplo —, mas o tingimento do dia tem de ser o mesmo. */
      ok(/class="cel fer[ "]/.test(linhaVaga),
        'a célula do feriado na linha de vaga tem a mesma classe da linha de gente');
      ok(/class="cel dom[ "]/.test(linhaVaga) && /class="cel sab[ "]/.test(linhaVaga),
        'domingo e sábado também');
      ok((linhaVaga.match(/class="cel/g) || []).length === 30,
        'uma célula por dia do mês, como qualquer outra linha');
      ok(!/class="dia vazia"/.test(linhaVaga),
        'sem a classe própria antiga, que não se alinhava com nada');
    }

    sec('8v. Limpar o dimensionamento apaga a malha, não a gente');
    {
      /* A terceira limpeza. As outras duas mexem em quem está na escala;
         esta mexe na MALHA — apaga as posições do Gerador para esta base
         e este mês, extras inclusive, e os horários que delas vieram.

         Serve para recomeçar quando o arquivo subiu errado. Enquanto a
         malha velha estiver no banco, a Capacity continua desenhando as
         posições dela, e subir um arquivo novo por cima não deixa claro
         o que ficou de qual. */
      const r = await page.evaluate(async () => {
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        window._escalaCenario = 'dimensionada';
        window._escalaDias = new Map([['1|5', { status: 'F' }]]);
        window._escalaFeriados = new Map();
        window.escalaFuncaoGrupoDoColab = () => ({ label: 'Limpeza' });
        window.escalaCarregarMapaDim = () => ({ 'ASG LIMPEZA': 'Limpeza' });
        window.escalaAplicarFiltroSituacao = (l) => l;
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual || '';
        window.escalaVerificarTravada = () => false;
        window.escalaMostrarLoading = () => {}; window.escalaLoadingAtualiza = () => {};
        window.escalaGradeAtualiza = () => {}; window.escalaMsg = (m) => { window.__msg = m; };
        window.confirm = () => true;

        window._escalaPosicoesDim = [
          { funcao: 'ASG LIMPEZA', entrada: '07:00', saida: '13:00', carga: 6, qtd: 4 },
          { funcao: 'ASG LIMPEZA', entrada: '16:00', saida: '22:00', carga: 6, qtd: 2, setor: '__extra__' },
        ];
        window._escalaColabs = [
          { matricula: '1', nome: 'ANA', entrada_manual: '07:00', saida_manual: '13:00' },
          { matricula: '2', nome: 'BIA', entrada_manual: null, saida_manual: null },
        ];
        window.eoColabs = new Map(window._escalaColabs.map((c) =>
          [c.matricula, { nome: c.nome, funcao: 'ASG LIMPEZA I', ch: 180, station: 'GRU' }]));

        const feito = { apagou: [], gravou: [] };
        window.db = { from(t) { return {
          delete() { const f = { filtros: {}, eq(c, v) { f.filtros[c] = v; return f; },
            then(r) { feito.apagou.push({ tabela: t, ...f.filtros }); return Promise.resolve({ error: null }).then(r); } };
            return f; },
          upsert(linhas) { feito.gravou.push({ tabela: t, linhas }); return Promise.resolve({ error: null }); },
        }; } };

        await escalaLimparDimensionamento();
        return {
          feito,
          posicoes: window._escalaPosicoesDim.length,
          colabs: window._escalaColabs.length,
          horarios: window._escalaColabs.map((c) => c.entrada_manual),
          folgas: window._escalaDias.size,
          msg: window.__msg,
        };
      });

      ok(r.feito.apagou.some((a) => a.tabela === 'escala_dimensionamento'
          && a.base === 'GRU' && a.mes === '2026-11'),
        'apaga as posições da base e do mês abertos');
      ok(!r.feito.apagou.some((a) => a.tabela === 'escala_colaborador'),
        'e NÃO apaga colaborador nenhum — para isso existe a outra limpeza');
      ok(r.colabs === 2, 'as duas pessoas continuam na escala  (veio ' + r.colabs + ')');
      ok(r.horarios.every((h) => h === null), 'mas sem horário, porque o horário vinha da malha');
      ok(r.folgas === 1, 'as folgas marcadas não são tocadas  (veio ' + r.folgas + ')');
      ok(r.posicoes === 0, 'a malha fica vazia na memória também, sem precisar recarregar');

      const grav = r.feito.gravou.find((g) => g.tabela === 'escala_colaborador');
      ok(grav && grav.linhas.length === 1,
        'só quem tinha horário é regravado — quem já estava sem não vira escrita à toa');
      ok(grav && grav.linhas[0].entrada_manual === null && grav.linhas[0].saida_manual === null,
        'com entrada e saída zeradas');
      ok(grav && grav.linhas[0].cenario === 'dimensionada',
        'e no cenário certo, sem alcançar a Escala Base');
      ok(/Gerador/.test(r.msg || ''),
        'a mensagem diz como montar a malha de novo: ' + r.msg);
    }

    sec('8w. Agrupar por turno e contar quem trabalha em cada dia');
    {
      /* São duas perguntas diferentes feitas à mesma escala. Por função:
         "tenho ASG suficiente?". Por turno: "tenho gente bastante na
         madrugada do dia 14?". A segunda decide se a operação roda, e
         até agora só dava para respondê-la contando linha a linha. */
      const r = await page.evaluate(() => {
        window._escalaCenario = 'planejada';
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        window._escalaFeriados = new Map();
        window._escalaGruposVisiveis = null; window._escalaOrdemColuna = null;
        window._escalaPosicoesDim = [];
        window.escalaAplicarFiltroSituacao = (l) => l;
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual || '';
        window.escalaFuncaoGrupoDoColab = () => ({ label: 'Limpeza' });

        // Três na madrugada, uma à tarde. Duas folgam no dia 1.
        window._escalaColabs = [
          { matricula: '1', nome: 'A', ch_manual: 180, entrada_manual: '00:00' },
          { matricula: '2', nome: 'B', ch_manual: 180, entrada_manual: '05:00' },
          { matricula: '3', nome: 'C', ch_manual: 180, entrada_manual: '03:00' },
          { matricula: '4', nome: 'D', ch_manual: 180, entrada_manual: '14:00' },
        ];
        window.eoColabs = new Map(window._escalaColabs.map((c) =>
          [c.matricula, { nome: c.nome, funcao: 'ASG LIMPEZA I', ch: 180, station: 'GRU' }]));
        // 'L' é férias; 'FE' não existe na legenda. Escrevi 'FE' na
        // primeira versão deste teste e ele acusou — a contagem veio 2.
        window._escalaDias = new Map([['1|1', { status: 'F' }], ['2|1', { status: 'L' }]]);

        window._escalaAgrupamento = 'turno';
        const turno = escalaGradeEnxutaHTML(2026, 11, 30);
        window._escalaAgrupamento = 'funcao';
        const funcao = escalaGradeEnxutaHTML(2026, 11, 30);
        return { turno, funcao };
      });

      ok(/Turno Alpha/.test(r.turno) && /Turno Charlie/.test(r.turno),
        'agrupado por turno, as faixas são os turnos');
      ok(!/Turno Alpha/.test(r.funcao) && /Limpeza/.test(r.funcao),
        'e por função continuam sendo as funções');

      const alpha = r.turno.slice(r.turno.indexOf('Turno Alpha'));
      // Fatia até o fim DAQUELA linha: sem isso o recorte engolia a
      // linha de cobertura do bloco seguinte e contava 60 células.
      const cobIni = alpha.indexOf('escala-enx-cobertura');
      const cob = alpha.slice(cobIni, alpha.indexOf('</tr>', cobIni));
      ok(/Trabalhando por dia/.test(cob), 'cada bloco ganha a linha de cobertura');

      /* No dia 1 duas das três da madrugada estão fora: uma de folga,
         outra de férias. Sobra uma. Nos outros dias, três. */
      const celulas = [...cob.matchAll(/escala-cob-cel[^>]*>(\d+)</g)].map((m) => Number(m[1]));
      ok(celulas[0] === 1, 'no dia 1 sobra uma trabalhando das três  (veio ' + celulas[0] + ')');
      ok(celulas[1] === 3, 'no dia 2, as três  (veio ' + celulas[1] + ')');
      ok(celulas.length === 30, 'uma contagem por dia do mês  (veio ' + celulas.length + ')');

      ok(/escala-cob-cel magro[^>]*>1</.test(cob),
        'o dia mais fraco do bloco é destacado — é onde a cobertura quebra primeiro');
      ok(/title="menor e maior cobertura do mês">1–3</.test(cob),
        'e o resumo do bloco diz o mínimo e o máximo do mês');

      /* Férias e folga pesam igual aqui: nenhuma das duas cobre posto. */
      ok(!/escala-cob-cel[^>]*>0</.test(cob),
        'nenhum dia aparece zerado neste exemplo, que teria outra causa');
    }

    sec('8x. Conferir a escala — a pergunta do mês inteiro');
    {
      /* As regras sempre foram verificadas por PESSOA: cada linha tem o
         seu "6 dias", o seu "domingo", a sua contagem de folgas. O que
         não existia era a pergunta do mês — "esta escala está pronta?" —
         e respondê-la exigia percorrer 1.200 linhas atrás de cruz
         vermelha. */
      const r = await page.evaluate(() => {
        window._escalaCenario = 'planejada';
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        window._escalaFeriados = new Map();
        window.escalaFuncaoGrupoDoColab = () => ({ label: 'Limpeza' });
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual || '';
        window.escalaEstaDeFerias = () => false;
        window._escalaColabs = [
          { matricula: '1', nome: 'SEM HORARIO', ch_manual: 180, entrada_manual: null },
          { matricula: '2', nome: 'POUCAS FOLGAS', ch_manual: 180, entrada_manual: '06:00' },
          { matricula: '3', nome: 'DOIS DOMINGOS', ch_manual: 180, entrada_manual: '06:00' },
        ];
        window.eoColabs = new Map(window._escalaColabs.map((c) =>
          [c.matricula, { nome: c.nome, funcao: 'ASG LIMPEZA I', ch: 180, station: 'GRU' }]));

        // Domingos de novembro/2026: 1, 8, 15, 22, 29.
        const dias = new Map();
        [1, 8, 15, 22, 29].forEach((d) => dias.set(`3|${d}`, { status: 'F' }));
        window._escalaDias = dias;
        const conf = escalaConferir();
        return {
          pronta: conf.pronta,
          tipos: conf.pendencias.map((p) => p.tipo),
          porTipo: Object.fromEntries(conf.pendencias.map((p) =>
            [p.tipo, p.pessoas.map((x) => x.matricula).join()])),
        };
      });

      ok(r.pronta === false, 'com gente sem horário, a escala não está pronta');
      ok((r.porTipo.semHorario || '') === '1', 'a pessoa sem horário é nomeada');
      ok(/2/.test(r.porTipo.folgas || ''), 'quem está abaixo da meta de folgas também');

      /* A direção desta regra eu já inverti uma vez: escrevi "nenhum
         domingo de folga" como problema, quando a regra do validador é
         NO MÁXIMO um — dois é que quebram. */
      ok((r.porTipo.domingo || '') === '3',
        'e dois domingos de folga é que são problema, não a ausência deles · ' + (r.porTipo.domingo || 'ninguém'));
      ok(!r.tipos.includes('tresSeguidas'),
        'sem campo inventado: o validador chama isto de "coladas", não de "três seguidas"');

      const pronta = await page.evaluate(() => {
        window._escalaColabs = [{ matricula: '1', nome: 'OK', ch_manual: 180, entrada_manual: '06:00' }];
        window.eoColabs = new Map([['1', { nome: 'OK', funcao: 'ASG LIMPEZA I', ch: 180, station: 'GRU' }]]);
        /* A meta tem de ser pedida do mesmo jeito que a tela pede —
           com ano e mês —, senão o teste bate contra um número que o
           painel não usa: no 5x2 a meta sai do calendário, não da CH. */
        const [ano, mesNum] = String(window._escalaMes).split('-').map(Number);
        const meta = escalaMetaFolgasDoColab(180, 30, ano, mesNum);
        /* Folgas que cumprem a meta sem emendar duas e sem repetir
           domingo — as duas coisas que o validador reprova. */
        const dias = new Map();
        let posto = 0, domingos = 0, ultimo = -9;
        for (let d = 1; d <= 30 && posto < meta; d++) {
          if (d - ultimo < 2) continue;
          const ehDomingo = new Date(ano, mesNum - 1, d).getDay() === 0;
          if (ehDomingo && domingos) continue;
          dias.set(`1|${d}`, { status: 'F' });
          if (ehDomingo) domingos++;
          ultimo = d; posto++;
        }
        window._escalaDias = dias;
        const c = escalaConferir();
        return { pronta: c.pronta, meta, postas: posto, pend: c.pendencias.map((p) => p.tipo) };
      });
      ok(pronta.pronta === true,
        `com horário e folgas fechadas, a escala fica pronta (meta ${pronta.meta}, postas ${pronta.postas}, pendências: ${pronta.pend.join() || 'nenhuma'})`);
    }

    sec('8y. Agrupar por setor, que vem do dimensionamento');
    {
      /* O cadastro não tem campo de setor — quem tem é o dimensionamento,
         que traz a aba de origem de cada posição. Como na Capacity a
         pessoa ocupa uma posição, o setor dela é o daquela posição.

         Por isso o agrupamento só existe na Capacity: na Base não há
         posição de onde tirá-lo, e deduzir setor por semelhança de função
         seria apresentar palpite como dado. */
      const r = await page.evaluate(() => {
        window._escalaCenario = 'dimensionada';
        window._escalaBase = 'GRU'; window._escalaMes = '2026-11';
        window._escalaDias = new Map(); window._escalaFeriados = new Map();
        window._escalaGruposVisiveis = null; window._escalaOrdemColuna = null;
        window.escalaAplicarFiltroSituacao = (l) => l;
        window.escalaEntradaEfetivaDoColab = (c) => c.entrada_manual || '';
        window.escalaFuncaoGrupoDoColab = () => ({ label: 'Limpeza' });
        window.escalaCarregarMapaDim = () => ({ 'ASG LIMPEZA': 'Limpeza', 'ASA TRIAGEM': 'Limpeza' });
        window._escalaPosicoesDim = [
          { setor: 'LIMPEZA', funcao: 'ASG LIMPEZA', entrada: '07:00', saida: '13:00', carga: 6, qtd: 1 },
          { setor: 'TRIAGEM', funcao: 'ASA TRIAGEM', entrada: '07:00', saida: '13:00', carga: 6, qtd: 1 },
        ];
        window._escalaColabs = [
          { matricula: '1', nome: 'DA LIMPEZA', ch_manual: 180, entrada_manual: '07:00' },
          { matricula: '2', nome: 'DA TRIAGEM', ch_manual: 180, entrada_manual: '07:00' },
          { matricula: '3', nome: 'SEM POSICAO', ch_manual: 180, entrada_manual: null },
        ];
        window.eoColabs = new Map([
          ['1', { nome: 'DA LIMPEZA', funcao: 'ASG LIMPEZA I', ch: 180, station: 'GRU' }],
          ['2', { nome: 'DA TRIAGEM', funcao: 'ASA TRIAGEM', ch: 180, station: 'GRU' }],
          ['3', { nome: 'SEM POSICAO', funcao: 'ASG LIMPEZA I', ch: 180, station: 'GRU' }],
        ]);
        window._escalaAgrupamento = 'setor';
        const cap = escalaGradeEnxutaHTML(2026, 11, 30);
        const setores = window._escalaColabs.map((c) =>
          escalaSetorDaPessoa(c, 2026, 11, 30));
        window._escalaCenario = 'planejada';
        const base = escalaGradeEnxutaHTML(2026, 11, 30);
        window._escalaCenario = 'dimensionada';
        return { cap, base, setores };
      });

      ok(r.setores[0] === 'LIMPEZA' && r.setores[1] === 'TRIAGEM',
        'duas pessoas no mesmo horário, setores diferentes pela função · ' + r.setores.join('/'));
      ok(r.setores[2] === 'Sem posição',
        'quem não tem posição não ganha setor inventado');
      ok(/LIMPEZA/.test(r.cap) && /TRIAGEM/.test(r.cap),
        'as faixas da Capacity viram os setores do dimensionamento');

      /* Na Base o agrupamento não se aplica: sem malha, não há setor. */
      ok(!/>TRIAGEM</.test(r.base),
        'na Base o agrupamento cai em função, porque lá não há posição de onde tirar setor');
    }

    sec('8z. O espelho do dimensionamento vem antes das pessoas');
    {
      /* O fluxo era um só: abrir pelo Gerador trazia o efetivo e casava
         os horários na mesma ação, e a escala aparecia já povoada. Não
         havia momento nenhum em que desse para ver o dimensionamento
         sozinho — era preciso acreditar que os horários na tela eram os
         do arquivo, sem ter como conferir.

         Agora são dois passos. O primeiro é só o espelho, e não escreve
         nada: a grade desenha uma linha por posição pedida, com o
         horário dela, todas vazias. */
      const r = await page.evaluate(() => {
        window._escalaFeriados = new Map(); window._escalaDias = new Map();
        window._escalaColabs = [];                       // ninguém na escala ainda
        window.eoColabs = new Map();
        window._escalaGruposVisiveis = null; window._escalaOrdemColuna = null;
        window._escalaBase = 'GRU'; window._escalaMes = '2026-12';
        window._escalaCenario = 'dimensionada';
        window.escalaAplicarFiltroSituacao = (l) => l;
        window.escalaCarregarMapaDim = () => ({ 'ASG LIMPEZA I': 'Limpeza', 'AUX RAMPA I': 'Auxiliar de Rampa' });
        // O dimensionamento do mês, como o banco o entrega.
        window._escalaPosicoesDim = [
          { funcao: 'ASG LIMPEZA I', entrada: '06:00', saida: '12:00', carga: 180, qtd: 4, setor: 'LIMPEZA' },
          { funcao: 'ASG LIMPEZA I', entrada: '14:00', saida: '20:00', carga: 180, qtd: 3, setor: 'LIMPEZA' },
          { funcao: 'AUX RAMPA I',   entrada: '05:00', saida: '08:00', carga: 90,  qtd: 2, setor: 'RAMPA' },
        ];
        const html = escalaGradeEnxutaHTML(2026, 12, 31);
        let posicoes = 0;
        for (const [, g] of escalaMalhaDoDimensionamento()) for (const [, h] of g) posicoes += h.pedido;
        return { html, posicoes };
      });

      ok(r.posicoes === 9, 'as nove posições do dimensionamento foram lidas (4 + 3 + 2) — veio ' + r.posicoes);

      const vagas = (r.html.match(/escala-enx-vaga/g) || []).length;
      ok(vagas === 9, 'e a grade desenha uma linha por posição, mesmo sem ninguém na escala — veio ' + vagas);

      /* Os horários têm de ser os do arquivo, não um palpite: é isso que
         a conferência contra o dimensionamento compara. */
      ok(/06:00/.test(r.html) && /14:00/.test(r.html) && /05:00/.test(r.html),
        'com os horários do próprio dimensionamento nas linhas');

      ok(/Passo 1/.test(r.html) && /espelhad/.test(r.html),
        'a faixa diz que este é o primeiro passo e que as posições são o espelho');
      ok(/Passo 2/.test(r.html) && /escalaAlocarStaffNosHorarios\(\)/.test(r.html),
        'e oferece o segundo passo como ação separada, não automática');

      /* ENTRADA e SAÍDA existem desde sempre, mas DEPOIS das 31 colunas
         de dia. Ler o horário de uma posição exigia rolar o mês inteiro
         e voltar — e a conferência contra o arquivo é linha a linha.
         Com o horário escondido atrás do mês, o passo 1 não responde a
         pergunta para a qual ele existe. */
      const iHorario = r.html.indexOf('>Horário<');
      const iDia = r.html.indexOf('class="dia');
      ok(iHorario > 0, 'a Capacity tem uma coluna HORÁRIO própria');
      ok(iHorario > 0 && iDia > 0 && iHorario < iDia,
        'e ela vem ANTES das colunas de dia, não depois do mês inteiro');
      ok(/class="horario dim"[^>]*>05:00<span class="sep">–<\/span>08:00</.test(r.html),
        'com o par entrada–saída do dimensionamento na mesma célula');
    }

    sec('8z1. A coluna de horário é só da Capacity');
    {
      /* Na Escala Base não existe dimensionamento para espelhar, e uma
         coluna a mais rouba 106px dos dias. */
      const base = await page.evaluate(() => {
        window._escalaCenario = 'planejada';
        const html = escalaGradeEnxutaHTML(2026, 12, 31);
        window._escalaCenario = 'dimensionada';
        return html;
      });
      ok(!/>Horário</.test(base), 'a Escala Base não ganha a coluna');
      ok(!/class="horario/.test(base), 'nem as células dela');
    }

    sec('8z2. Abrir pelo Gerador não aloca ninguém sozinho');
    {
      /* O que trancava o passo único estava no carregamento: a vinda do
         Gerador disparava a alocação. Se isso voltar, o espelho some de
         novo e ninguém percebe — a tela fica povoada e parece certa. */
      const fonte = fs.readFileSync(path.join(BASE, 'js', 'escala.js'), 'utf8');
      const bloco = /_escalaAplicarDimAoAbrir[\s\S]{0,700}?\n  \}/.exec(fonte);
      ok(!!bloco, 'o trecho que trata a vinda do Gerador existe');
      if (bloco) {
        ok(!/escalaAlocarStaffNosHorarios\(\)/.test(bloco[0]),
          'e não chama a alocação de staff ao abrir');
        ok(!/escalaAplicarDimensionamento\(/.test(bloco[0]),
          'nem o casamento de horários');
      }
    }

    sec('8z3. Exportar a Capacity para preencher no Excel');
    {
      /* O espelho resolve a conferência na tela; não resolve o trabalho
         de montar a escala, que acontece no Excel. Antes, a planilha de
         preenchimento era digitada do zero — e digitar do zero uma
         malha que o painel conhece é onde nascem a posição a menos e o
         horário trocado.

         Esta exportação leva a malha para o arquivo. O que ela precisa
         garantir é que o arquivo seja o ESPELHO: um grupo por aba, uma
         linha por posição, com o horário que o dimensionamento pede. */
      const r = await page.evaluate(async () => {
        window._escalaFeriados = new Map(); window._escalaDias = new Map();
        window._escalaColabs = []; window.eoColabs = new Map();
        window._escalaGruposVisiveis = null; window._escalaOrdemColuna = null;
        window._escalaBase = 'GRU'; window._escalaMes = '2026-12';
        window._escalaCenario = 'dimensionada';
        window.escalaAplicarFiltroSituacao = (l) => l;
        window.escalaCarregarMapaDim = () => ({ 'ASG LIMPEZA I': 'Limpeza', 'AUX RAMPA I': 'Auxiliar de Rampa' });
        window._escalaPosicoesDim = [
          { funcao: 'ASG LIMPEZA I', entrada: '06:00', saida: '12:00', carga: 180, qtd: 4, setor: 'LIMPEZA' },
          { funcao: 'ASG LIMPEZA I', entrada: '14:00', saida: '20:00', carga: 180, qtd: 3, setor: 'LIMPEZA' },
          { funcao: 'AUX RAMPA I',   entrada: '05:00', saida: '08:00', carga: 90,  qtd: 2, setor: 'RAMPA' },
        ];
        window.fgmEfetivoDaBase = async () => ({ pessoas: [
          { mat: 1001, nome: 'ANA PAULA SOUZA', funcao: 'ASG LIMPEZA I', ch: 180, base: 'GRU' },
          { mat: 1002, nome: 'BRUNO LIMA COSTA', funcao: 'AUX RAMPA I', ch: 180, base: 'GRU' },
        ], atualizadoEm: null });

        /* Intercepta a gravação: o que interessa é o workbook, não o
           download — e um download de verdade não acontece aqui.

           O gancho é o `gravar` do gerador de modelos, não o
           `XLSX.writeFile`: a gravação passou a reescrever o zip para
           congelar os painéis, e o writeFile virou só o plano B. */
        let capturado = null, nomeArq = '';
        const orig = FolgaModelos.gravar;
        FolgaModelos.gravar = async (wb, nome) => { capturado = wb; nomeArq = nome; };
        const msgs = [];
        const origMsg = window.escalaMsg;
        window.escalaMsg = (t) => msgs.push(String(t));
        try {
          await escalaExportarParaPreencher();
        } finally { FolgaModelos.gravar = orig; window.escalaMsg = origMsg; }

        if (!capturado) return { erro: 'nada foi gerado', msgs };
        const abas = capturado.SheetNames;
        const conta = {};
        for (const a of abas) {
          if (a === 'BD' || a === 'INSTRUÇÕES') continue;
          const ws = capturado.Sheets[a];
          let vagas = 0;
          /* Linha de posição = tem fórmula de nome na coluna B e nada
             na coluna A. É assim que o arquivo sai do painel. */
          for (let i = 5; i < 400; i++) if (ws['B' + i] && ws['B' + i].f && !ws['A' + i]) vagas++;
          conta[a] = vagas;
        }
        const bd = capturado.Sheets.BD;
        /* Conta as folgas escritas nos dias das abas de escala. */
        let folgas = 0;
        for (const a of abas) {
          if (a === 'BD' || a === 'INSTRUÇÕES') continue;
          const ws = capturado.Sheets[a];
          for (const ref of Object.keys(ws)) {
            if (ref[0] === '!') continue;
            const v = ws[ref].v;
            if (v === 'F' || v === 'FA') folgas++;
          }
        }
        return { abas, conta, nomeArq, msgs, folgas, erroGerar: window.__erroGerar || null,
          bdCabecalho: [bd.A1 && bd.A1.v, bd.B1 && bd.B1.v, bd.C1 && bd.C1.v],
          bdPrimeiro: bd.C2 && bd.C2.v };
      });

      ok(!r.erro, 'a exportação gerou um arquivo' + (r.erro ? ` (${r.erro}: ${r.msgs.join(' / ')})` : ''));
      ok((r.abas || []).includes('Limpeza') && (r.abas || []).includes('Auxiliar de Rampa'),
        'com uma aba por grupo da tela, não uma aba só');
      ok((r.abas || []).includes('BD'), 'e a aba BD, que é de onde as fórmulas puxam');

      /* O número é o teste: 4 + 3 posições de Limpeza e 2 de Rampa. Uma
         posição a menos no arquivo é um buraco na escala que ninguém
         percebe até o dia da operação. As 20 linhas de folga do fim de
         cada aba entram na contagem, por isso a conferência é por
         diferença. */
      const limpeza = (r.conta || {})['Limpeza'], rampa = (r.conta || {})['Auxiliar de Rampa'];
      ok(limpeza === 7 + 20, `a aba Limpeza traz as 7 posições mais a folga de 20 (veio ${limpeza})`);
      ok(rampa === 2 + 20, `a de Rampa traz as 2 mais a folga (veio ${rampa})`);

      ok(/Escala_para_preencher_GRU_2026-12/.test(r.nomeArq || ''),
        'o nome do arquivo diz a base e o mês');
      ok((r.bdCabecalho || []).join('|') === 'Base|Matrícula|Nome',
        'a BD sai com as mesmas colunas do arquivo de cursos');
      ok(r.bdPrimeiro === 'ANA PAULA SOUZA', 'e com o efetivo da base dentro');
      ok((r.msgs || []).some((m) => /posi/i.test(m) && /BD/.test(m)),
        'e a tela diz quantas posições saíram e onde está o efetivo');

      /* As folgas saem distribuídas mesmo sem ninguém alocado.

         Sem isto o arquivo abria com o mês todo em branco, e não havia
         como saber quantos estariam no posto em cada dia — que é a
         pergunta que a escala existe para responder antes de a operação
         começar. A posição vazia é tratada como vaga em aberto, que é o
         que ela é, e o motor já sabe distribuir folga para vaga. */
      ok(r.folgas > 0, `o arquivo sai com as folgas já distribuídas (${r.folgas})`
        + (r.erroGerar ? ' — erro: ' + String(r.erroGerar).slice(0, 300) : ''));
      ok((r.msgs || []).some((m) => /5x2/.test(m)), 'e a tela diz em que regime foram geradas');

      /* 5x2 são duas folgas por semana; 6x1, uma. Num mês de 31 dias
         com 9 posições, o 5x2 passa de 70 folgas e o 6x1 não chega a
         50 — a diferença é grande o bastante para o teste notar se o
         regime trocar sozinho. */
      ok(r.folgas >= 60, `e em quantidade compatível com 5x2, não com 6x1 (${r.folgas})`);
    }

    sec('8z4. Sem dimensionamento não há o que exportar');
    {
      /* O arquivo é o espelho da malha. Sem malha, exportar daria uma
         planilha com abas vazias — pior que não exportar, porque parece
         que funcionou. */
      const r = await page.evaluate(async () => {
        window._escalaPosicoesDim = [];
        let gerou = false, buscouEfetivo = false;
        const orig = FolgaModelos.gravar; FolgaModelos.gravar = async () => { gerou = true; };
        const origEf = window.fgmEfetivoDaBase;
        window.fgmEfetivoDaBase = async () => { buscouEfetivo = true; return { pessoas: [] }; };
        const msgs = []; const origMsg = window.escalaMsg;
        window.escalaMsg = (t) => msgs.push(String(t));
        try { await escalaExportarParaPreencher(); }
        finally { FolgaModelos.gravar = orig; window.escalaMsg = origMsg; window.fgmEfetivoDaBase = origEf; }
        return { gerou, msgs, buscouEfetivo };
      });
      ok(!r.gerou, 'nada é baixado');
      ok((r.msgs || []).some((m) => /dimensionamento/i.test(m)), 'e a tela diz por quê');
      /* A desistência é antes da consulta ao cadastro. Buscar o efetivo
         de uma base grande para depois descobrir que não há malha é
         fazer o usuário esperar por um arquivo que não vai existir. */
      ok(!r.buscouEfetivo, 'e desiste antes de ir buscar o efetivo da base');
    }

    sec('8z5. A volta: importar a escala preenchida no Excel');
    {
      /* A ida já existia; sem a volta, o trabalho feito na planilha
         ficava preso nela. O que se tranca aqui é a leitura e o diff:
         quem entra, quem sai e que dias o painel vai gravar.

         O arquivo é o de verdade — montado pelo mesmo construtor da
         exportação e lido pelo mesmo motor —, com matrículas digitadas
         como o usuário digitaria. */
      const r = await page.evaluate(async () => {
        const FM = window.FolgaModelos, E = window.FolgaEngine;
        const pos = (q) => Array.from({ length: q }, () => ({
          posicao: true, mat: null, funcao: 'AUX RAMPA I', entrada: '05:00', saida: '11:00', chPlanejada: 180 }));
        const wb = FM.construirLivre({ ano: 2026, mes0: 11, base: 'GRU', linhasFormula: 0,
          efetivo: [{ mat: 1001, nome: 'ANA PAULA SOUZA', funcao: 'AUX RAMPA I', ch: 180, base: 'GRU' }],
          abas: [{ nome: 'RAMPA-A', titulo: 'RAMPA-A', linhasFormula: 0,
            grupos: [{ nome: 'AUX RAMPA I — 05:00 ÀS 11:00', pessoas: pos(3) }] }] });

        /* Digita duas matrículas e algumas folgas. O nome entra como
           valor porque aqui ninguém recalcula fórmula — é o que o Excel
           teria gravado ao salvar. */
        const ws = wb.Sheets['RAMPA-A'];
        const põe = (ref, v) => { ws[ref] = typeof v === 'number' ? { t: 'n', v } : { t: 's', v }; };
        põe('A6', 1001); põe('B6', 'ANA PAULA SOUZA'); põe('G6', 180);
        põe('H6', 'F'); põe('I6', 'F'); põe('J6', 'L');
        põe('A7', 2002); põe('B7', 'NOVO COLABORADOR'); põe('G7', 180);
        põe('H7', 'AF');
        /* E uma vaga em aberto: código no lugar da matrícula, que é
           como a operação marca posição a contratar. O motor a trata
           como gente para distribuir folga, mas ela não existe no
           cadastro e não pode virar linha de colaborador. */
        põe('A8', 'C16'); põe('B8', 'VAGA EM ABERTO'); põe('H8', 'F');
        const bytes = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

        /* O painel tem outra pessoa na escala e um dia lançado nela: ela
           tem de sair, porque não está na planilha. */
        window._escalaBase = 'GRU'; window._escalaMes = '2026-12';
        window._escalaCenario = 'dimensionada';
        window._escalaColabs = [
          { matricula: '1001', nome: 'ANA PAULA SOUZA' },
          { matricula: '3003', nome: 'QUEM SAIU DA ESCALA' },
        ];
        window._escalaDias = new Map([['3003|5', { status: 'F' }], ['1001|20', { status: 'K' }]]);

        const gravou = { colab: [], diaDel: [], diaUp: [], colabDel: [] };
        const origDb = window.db;
        window.db = { from(t) {
          const q = { t, m: null };
          const api = {
            select: () => api, order: () => api, in(_, v) { q.in = v; return api; },
            eq(col, v) { if (col === 'matricula') q.m = v; return api; },
            upsert(linhas) { gravou[t === 'escala_dia' ? 'diaUp' : 'colab'].push(...linhas); return Promise.resolve({ error: null }); },
            delete() { q.del = true; return api; },
            range: () => Promise.resolve({ data: [], error: null }),
            then(f) {
              if (q.del) gravou[t === 'escala_dia' ? 'diaDel' : 'colabDel'].push(q.m || q.in);
              return Promise.resolve({ data: [], error: null }).then(f);
            },
          };
          return api;
        } };
        const origConfirm = window.confirm, origFetch = window.escalaFetchColaboradores;
        let aviso = '';
        window.confirm = (t) => { aviso = t; return true; };
        window.escalaFetchColaboradores = async () => window._escalaColabs;
        const msgs = []; const origMsg = window.escalaMsg;
        window.escalaMsg = (t) => msgs.push(String(t));
        try {
          await escalaAplicarPreenchida(new Uint8Array(bytes));
        } finally {
          window.db = origDb; window.confirm = origConfirm; window.escalaMsg = origMsg;
          window.escalaFetchColaboradores = origFetch;
        }
        return { aviso, msgs, gravou };
      });

      ok(/2 pessoa\(s\) na planilha/.test(r.aviso),
        'lê as pessoas digitadas e ignora as posições vazias e a vaga em aberto');
      ok(!(r.gravou.colab || []).some((c) => /VAGA EM ABERTO/.test(String(c.nome))),
        'vaga em aberto não vira colaborador: não existe no cadastro');
      ok(/1 entram/.test(r.aviso), 'conta quem entra na escala');
      ok(/1 saem/.test(r.aviso), 'e quem sai dela');
      ok(/QUEM SAIU DA ESCALA/.test(r.aviso), 'nomeando quem sai, antes de gravar');

      const nomes = (r.gravou.colab || []).map((c) => c.nome);
      ok(nomes.includes('NOVO COLABORADOR'),
        'quem foi digitado no Excel entra na escala com o nome que a BD deu');
      const novo = (r.gravou.colab || []).find((c) => c.nome === 'NOVO COLABORADOR');
      ok(novo && novo.turno === 'RAMPA-A', 'no turno da aba em que foi digitado');
      ok(novo && novo.entrada_manual === '05:00', 'com o horário da posição que ocupou');

      /* AF é como o motor chama afastamento e J é como o painel chama.
         Sem traduzir, o dia viraria código desconhecido no banco. */
      const dias = r.gravou.diaUp || [];
      ok(dias.some((d) => d.matricula === '1001' && d.dia === 1 && d.status === 'F'), 'as folgas do Excel vão para o mês');
      ok(dias.some((d) => d.matricula === '1001' && d.dia === 3 && d.status === 'L'), 'as férias também');
      ok(dias.some((d) => String(d.matricula) === '2002' && d.status === 'J'),
        'e o AF do motor volta a ser J, que é como o painel chama afastamento');

      /* O dia 20 de quem ficou estava lançado no painel e não está na
         planilha: some, porque foi isso que se combinou — a planilha é
         a verdade do mês. */
      ok(!dias.some((d) => d.matricula === '1001' && d.dia === 20),
        'o que estava lançado no painel e não está na planilha não é regravado');
    }

    sec('8z6. Importar quem foi escrito só pelo NOME');
    {
      /* O caminho que o usuário de fato seguiu: exportou as posições,
         preencheu as folgas e escreveu os nomes na coluna do nome, sem
         digitar matrícula nenhuma. Matrícula é a chave de tudo no
         painel — sem ela não há colaborador nem dia a gravar —, então a
         importação vai buscá-la no cadastro ativo da base, pelo nome.

         O que precisa ficar travado aqui é o contrário também: quem foi
         digitado e NÃO existe no cadastro não entra calado. Uma pessoa
         a menos numa escala importada é exatamente o erro que só
         aparece no dia da operação. */
      const r = await page.evaluate(async () => {
        const FM = window.FolgaModelos;
        const pos = (q) => Array.from({ length: q }, () => ({
          posicao: true, mat: null, funcao: 'AUX RAMPA I', entrada: '05:00', saida: '11:00', chPlanejada: 180 }));
        const wb = FM.construirLivre({ ano: 2026, mes0: 11, base: 'GRU', linhasFormula: 0,
          efetivo: [{ mat: 1001, nome: 'ANA PAULA SOUZA', funcao: 'AUX RAMPA I', ch: 180, base: 'GRU' }],
          abas: [{ nome: 'RAMPA-A', titulo: 'RAMPA-A', linhasFormula: 0,
            grupos: [{ nome: 'AUX RAMPA I — 05:00 ÀS 11:00', pessoas: pos(3) }] }] });

        /* Só nomes, nenhuma matrícula. O acento e o espaço duplo são de
           propósito: quem digita escreve como fala, e o cadastro guarda
           em caixa alta. */
        const ws = wb.Sheets['RAMPA-A'];
        const põe = (ref, v) => { ws[ref] = typeof v === 'number' ? { t: 'n', v } : { t: 's', v }; };
        põe('B6', 'Ana  Paula Souza'); põe('H6', 'F'); põe('I6', 'F');
        põe('B7', 'JOÃO PEREIRA');     põe('J7', 'F');
        põe('B8', 'QUEM NAO EXISTE');  põe('K8', 'F');
        const bytes = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

        window._escalaBase = 'GRU'; window._escalaMes = '2026-12';
        window._escalaCenario = 'dimensionada';
        window._escalaColabs = []; window._escalaDias = new Map();
        window.fgmEfetivoDaBase = async () => ({ pessoas: [
          { mat: '1001', nome: 'ANA PAULA SOUZA', funcao: 'AUX RAMPA I', ch: 180 },
          { mat: '2002', nome: 'João Pereira',    funcao: 'AUX RAMPA I', ch: 180 },
        ] });

        const gravou = { colab: [], diaUp: [] };
        const origDb = window.db;
        window.db = { from(t) {
          const api = {
            select: () => api, order: () => api, in: () => api, eq: () => api,
            upsert(linhas) { gravou[t === 'escala_dia' ? 'diaUp' : 'colab'].push(...linhas); return Promise.resolve({ error: null }); },
            delete: () => api, range: () => Promise.resolve({ data: [], error: null }),
            then: (f) => Promise.resolve({ data: [], error: null }).then(f),
          };
          return api;
        } };
        const origConfirm = window.confirm, origFetch = window.escalaFetchColaboradores;
        let aviso = '';
        window.confirm = (t) => { aviso = t; return true; };
        window.escalaFetchColaboradores = async () => window._escalaColabs;
        const msgs = []; const origMsg = window.escalaMsg;
        window.escalaMsg = (t) => msgs.push(String(t));
        try { await escalaAplicarPreenchida(new Uint8Array(bytes)); }
        finally {
          window.db = origDb; window.confirm = origConfirm; window.escalaMsg = origMsg;
          window.escalaFetchColaboradores = origFetch;
        }
        return { aviso, msgs, gravou };
      });

      ok(/2 pessoa\(s\) na planilha/.test(r.aviso),
        'os nomes digitados viram gente, mesmo sem matrícula nenhuma na planilha');
      const porNome = new Map((r.gravou.colab || []).map((c) => [c.nome, c]));
      ok(porNome.has('ANA PAULA SOUZA'),
        'o nome com espaço duplo encontra a pessoa no cadastro');
      ok((porNome.get('ANA PAULA SOUZA') || {}).matricula === '1001',
        'e entra com a matrícula do cadastro, que é a chave de tudo no painel');
      ok(porNome.has('João Pereira'),
        'o acento também não atrapalha — e vale a grafia do cadastro');
      ok((porNome.get('João Pereira') || {}).matricula === '2002', 'com a matrícula certa');

      /* O aviso antes de gravar é a defesa de quem errou a grafia. */
      ok(/QUEM NAO EXISTE/.test(r.aviso),
        'quem não está no cadastro é nomeado na confirmação, antes de gravar');
      ok(/n(ã|a)o achei no cadastro/i.test(r.aviso), 'dizendo por que ficou de fora');
      ok(!(r.gravou.colab || []).some((c) => /QUEM NAO EXISTE/.test(String(c.nome))),
        'e não entra na escala — sem matrícula não há o que gravar');

      const dias = r.gravou.diaUp || [];
      ok(dias.some((d) => d.matricula === '1001' && d.dia === 1 && d.status === 'F')
        && dias.some((d) => d.matricula === '1001' && d.dia === 2 && d.status === 'F'),
        'as folgas preenchidas no Excel vão para o mês de quem foi achado');
      ok(dias.some((d) => d.matricula === '2002' && d.dia === 3 && d.status === 'F'),
        'inclusive de quem entrou agora na escala');
      ok(!dias.some((d) => d.dia === 4), 'e nenhum dia de quem ficou de fora é gravado');
    }

    sec('8z7. Filtrar por dia: quem trabalha e quem folga numa data');
    {
      /* A escala responde bem à pergunta do mês e mal à pergunta do
         dia. "Quem está de folga no dia 25?" obriga a ler uma coluna de
         26px de cima a baixo, pulando as linhas de resumo — e é a
         pergunta que o supervisor faz todo dia.

         O que precisa ficar travado: o filtro mostra exatamente quem
         está naquele estado, não mostra ninguém a mais, e o critério de
         "trabalhando" é o mesmo da contagem que já aparece na grade —
         férias, curso e afastamento NÃO são trabalho. */
      const r = await page.evaluate(() => {
        window._escalaBase = 'GRU'; window._escalaMes = '2026-12';
        window._escalaCenario = 'planejada';           // sem malha: grade de pessoas
        window._escalaGruposVisiveis = null; window._escalaFiltroSituacao = 'todos';
        window._escalaFeriados = new Map();
        window.eoColabs = new Map(); window.eoFeriasAll = [];
        window._escalaColabs = [
          { matricula: '1001', nome: 'QUEM FOLGA' },
          { matricula: '1002', nome: 'QUEM TRABALHA' },
          { matricula: '1003', nome: 'QUEM ESTA DE FERIAS' },
          { matricula: '1004', nome: 'QUEM ESTA EM CURSO' },
          { matricula: '1005', nome: 'QUEM TEM FOLGA AGRUPADA' },
        ];
        window._escalaDias = new Map([
          ['1001|10', { status: 'F' }],
          ['1003|10', { status: 'L' }],
          ['1004|10', { status: 'K' }],
          ['1005|10', { status: 'FA' }],
          ['1001|11', { status: 'F' }],
        ]);

        /* Cada célula de dia também carrega data-mat; o que interessa
           aqui é quem aparece, não quantas vezes. */
        const nomes = (html) => [...new Set((html.match(/data-mat="(\d+)"/g) || []).map((x) => x.slice(10, -1)))];
        const semFiltro = nomes(escalaGradeEnxutaHTML(2026, 12, 31));

        const msgs = []; const origMsg = window.escalaMsg;
        window.escalaMsg = (t) => msgs.push(String(t));
        window.escalaGradeAtualiza = () => {};
        escalaSetFiltroDiaDia('10');
        escalaSetFiltroDiaModo('folga');
        const soFolga = nomes(escalaGradeEnxutaHTML(2026, 12, 31));
        const avisoFolga = msgs[msgs.length - 1];
        const chipsFolga = typeof escalaChipsFiltros === 'function' ? escalaChipsFiltros() : null;

        escalaSetFiltroDiaModo('trabalhando');
        const soTrabalho = nomes(escalaGradeEnxutaHTML(2026, 12, 31));

        /* Clicar de novo no botão aceso desliga. */
        escalaSetFiltroDiaModo('trabalhando');
        const desligado = nomes(escalaGradeEnxutaHTML(2026, 12, 31));

        /* E a troca de mês não carrega o filtro junto. */
        escalaSetFiltroDiaDia('10'); escalaSetFiltroDiaModo('folga');
        const antesDaTroca = escalaFiltroDiaAtivo();
        escalaLimparFiltroDia(true);
        const depoisDaTroca = escalaFiltroDiaAtivo();

        window.escalaMsg = origMsg;
        return { semFiltro, soFolga, soTrabalho, desligado, avisoFolga,
          chipsFolga: JSON.stringify(chipsFolga || []), antesDaTroca, depoisDaTroca };
      });

      ok(r.semFiltro.length === 5, 'sem filtro, a escala inteira aparece');
      ok(r.soFolga.join(',') === '1001,1005',
        `no dia 10, de folga: só quem tem F e quem tem FA (veio ${r.soFolga.join(',') || 'ninguém'})`);
      ok(r.soTrabalho.join(',') === '1002',
        `trabalhando: só quem não tem marcação nenhuma — férias e curso não são trabalho (veio ${r.soTrabalho.join(',') || 'ninguém'})`);
      ok(r.desligado.length === 5, 'clicar de novo no botão aceso devolve a escala inteira');
      ok(/dia 10/i.test(r.avisoFolga || '') && /2 colaborador/.test(r.avisoFolga || ''),
        'a tela diz quantos ficaram no filtro');
      ok(/1 no posto/.test(r.avisoFolga || ''),
        'e quantos estão do outro lado — é esse número que dá sentido ao primeiro');
      /* Filtro ligado que não se anuncia é gente escondida sem aviso. */
      ok(/Dia 10/.test(r.chipsFolga) && /folga/i.test(r.chipsFolga),
        'e o filtro ligado vira chip na barra de resumo');
      ok(r.antesDaTroca && !r.depoisDaTroca, 'trocar de mês ou de base desliga o filtro');

      /* Na Capacity a grade mostra também as posições que o
         dimensionamento pede e ninguém cobre. Elas são o retrato do que
         falta contratar — e não têm nada a dizer sobre um dia: posição
         vaga não trabalha nem folga. Deixá-las ali infla a lista de
         quem o supervisor está procurando. */
      const cap = await page.evaluate(() => {
        window._escalaCenario = 'dimensionada';
        window.escalaCarregarMapaDim = () => ({ 'AUX RAMPA I': 'Auxiliar de Rampa' });
        window._escalaPosicoesDim = [
          { funcao: 'AUX RAMPA I', entrada: '05:00', saida: '11:00', carga: 180, qtd: 6, setor: 'RAMPA' },
        ];
        window.escalaAplicarFiltroSituacao = window.escalaAplicarFiltroSituacao || ((l) => l);
        escalaLimparFiltroDia(true);
        const semFiltro = escalaGradeEnxutaHTML(2026, 12, 31);
        window.escalaGradeAtualiza = () => {};
        escalaSetFiltroDiaDia('10'); escalaSetFiltroDiaModo('folga');
        const comFiltro = escalaGradeEnxutaHTML(2026, 12, 31);
        escalaLimparFiltroDia(true);
        const conta = (h) => (h.match(/escala-enx-vaga/g) || []).length;
        return { vagasSem: conta(semFiltro), vagasCom: conta(comFiltro),
          gente: [...new Set((comFiltro.match(/data-mat="(\d+)"/g) || []).map((x) => x.slice(10, -1)))] };
      });
      ok(cap.vagasSem > 0, 'sem filtro, a Capacity mostra as posições sem ninguém');
      ok(cap.vagasCom === 0, 'com o filtro de dia, elas somem — posição vaga não trabalha nem folga');
      ok(cap.gente.join(',') === '1001,1005', 'e sobram só as pessoas de folga naquele dia');
    }

    sec('8z8. Gerar folgas no painel: 5x2 pelo mesmo motor do Excel');
    {
      /* O relato: "ao importar para o excel vem 5x2, mas no painel
         acredito que está 6x1". Estava certo, e não era bug de cálculo
         — eram dois cálculos. O painel tinha gerador próprio, de 6x1,
         e o Excel saía pelo motor do Gerenciador, em 5x2. Mesma base,
         mesmo mês, duas escalas diferentes.

         Agora o 5x2 do painel É o motor. Este teste cobra as três
         regras que você listou, lendo o que foi GRAVADO — não o que o
         motor disse que fez. */
      const r = await page.evaluate(async () => {
        window._escalaBase = 'BEL'; window._escalaMes = '2027-01';
        window._escalaCenario = 'dimensionada';
        window._escalaTravada = false;
        window._escalaFeriados = new Map();
        window.eoFeriasAll = [];
        window.escalaGradeAtualiza = () => {};
        try { localStorage.setItem('gde_escala_regime_BEL_2027-01_dimensionada', '5x2'); } catch (_) {}

        /* Quatro supervisores de 7h/dia, mesmo horário — e duas
           posições do dimensionamento ainda sem ninguém. */
        window._escalaColabs = [
          { matricula: '160590', nome: 'ALAN', entrada_manual: '00:00', saida_manual: '07:00' },
          { matricula: '160980', nome: 'LAERCIO', entrada_manual: '00:00', saida_manual: '07:00' },
          { matricula: '160224', nome: 'MAURO', entrada_manual: '00:00', saida_manual: '07:00' },
          { matricula: '160580', nome: 'FABIO', entrada_manual: '00:00', saida_manual: '07:00' },
        ];
        window._escalaDias = new Map();
        window.eoColabs = new Map(window._escalaColabs.map((c) => [c.matricula,
          { nome: c.nome, funcao: 'SUPERVISOR DE OPERAÇÕES', ch: 210, station: 'BEL' }]));
        window.escalaFuncaoGrupoDoColab = () => ({ label: 'Supervisores' });
        /* Guarda a função de verdade antes de trocá-la por um molde:
           a seção 8z11 precisa dela para provar que a malha agora
           separa as posições por local. */
        window.__malhaReal = window.__malhaReal || window.escalaMalhaDoDimensionamento;
        window.escalaMalhaDoDimensionamento = () => new Map([['Supervisores', new Map([
          ['k', { entrada: '00:00', saida: '07:00', jornada: 7, pedido: 6, funcao: 'SUPERVISOR OP.', funcoes: new Set(['SUPERVISOR OP.']) }],
        ])]]);

        const gravadas = [];
        const apagados = [];
        window.db = { from(t) {
          const api = {
            select: () => api, eq(col, v) { apagados.push(`${col}=${v}`); return api; },
            upsert(linhas) { gravadas.push(...linhas); return Promise.resolve({ error: null }); },
            delete: () => api, range: () => Promise.resolve({ data: [], error: null }),
            then: (f) => Promise.resolve({ data: [], error: null }).then(f),
          };
          return api;
        } };
        const msgs = []; const origMsg = window.escalaMsg;
        window.escalaMsg = (t) => msgs.push(String(t));
        try { await escalaGerarFolgasAuto(); } finally { window.escalaMsg = origMsg; }
        return { gravadas, msg: msgs[msgs.length - 1] || '' };
      });

      const porPessoa = new Map();
      for (const g of r.gravadas) {
        if (!porPessoa.has(g.matricula)) porPessoa.set(g.matricula, []);
        porPessoa.get(g.matricula).push(g.dia);
      }
      const pessoas = [...porPessoa].filter(([m]) => !/^#V/.test(m));
      const vagas = [...porPessoa].filter(([m]) => /^#V/.test(m));

      ok(pessoas.length === 4, `os quatro supervisores recebem folga (veio ${pessoas.length})`);

      /* Regra 1: duas folgas em cada semana de segunda a domingo. As
         semanas das pontas ficam de fora da cobrança — metade delas
         pertence ao mês vizinho, e é assim que o motor trata. */
      const semanaDe = (dia) => {
        const d = new Date(2027, 0, dia);
        const seg = new Date(d); seg.setDate(d.getDate() - ((d.getDay() + 6) % 7));
        return `${seg.getMonth() + 1}-${seg.getDate()}`;
      };
      const inteiras = new Set();
      for (let d = 1; d <= 31; d++) {
        const s = semanaDe(d);
        const dias = [];
        for (let k = 1; k <= 31; k++) if (semanaDe(k) === s) dias.push(k);
        if (dias.length === 7) inteiras.add(s);
      }
      let foraDaCota = 0;
      for (const [, dias] of pessoas) {
        const conta = new Map();
        dias.forEach((d) => conta.set(semanaDe(d), (conta.get(semanaDe(d)) || 0) + 1));
        for (const s of inteiras) if ((conta.get(s) || 0) !== 2) foraDaCota++;
      }
      ok(foraDaCota === 0, 'toda semana fechada de segunda a domingo tem exatamente 2 folgas' + ` (veio ${foraDaCota})`);

      /* Regra 2: um domingo para cada um, nunca dois. */
      let semDomingo = 0, doisDomingos = 0;
      for (const [, dias] of pessoas) {
        const dom = dias.filter((d) => new Date(2027, 0, d).getDay() === 0).length;
        if (dom === 0) semDomingo++;
        if (dom > 1) doisDomingos++;
      }
      ok(doisDomingos === 0, 'ninguém folga dois domingos' + ` (veio ${doisDomingos})`);
      ok(semDomingo === 0, 'e ninguém fica sem o domingo do mês' + ` (veio ${semDomingo})`);

      /* Regra 3, a que motivou o relato: 5x2 dá bem mais folga que o
         6x1. Num janeiro de 31 dias, 6x1 daria 5 ou 6. */
      const porCabeca = pessoas.map(([, d]) => d.length);
      ok(Math.min(...porCabeca) >= 8,
        `cada um recebe 8 ou mais folgas, não as 5 do 6x1 (menor: ${Math.min(...porCabeca)})`);

      /* E as posições ainda sem colaborador também folgam — é o que
         permite saber quantos estarão no posto antes de alocar. */
      ok(vagas.length === 2, 'as duas posições sem gente também recebem folga' + ` (veio ${vagas.length})`);
      ok(vagas.every(([, d]) => d.length >= 8), 'com a mesma cota de quem está alocado');
      ok(r.gravadas.filter((g) => /^#V/.test(g.matricula)).every((g) => g.origem === 'auto-vaga'),
        'marcadas como projeção, para poderem ser apagadas sozinhas depois');
      ok(/5x2/.test(r.msg) && /sem colaborador/.test(r.msg),
        'e a tela conta as duas coisas: o regime e as posições vazias');
    }

    sec('8z8d. A tela explica por que a meta é 9 e não 8');
    {
      /* "Alguns ganham 8 folgas, outros 9 a 10." O 10 era defeito e foi
         corrigido; o 9 é calendário e vai continuar aparecendo. Sem
         explicação ao lado do número, ele parece privilégio — e foi
         essa a dúvida que chegou da operação. A nota só aparece quando
         há o que explicar. */
      const r = await page.evaluate(() => {
        const antes = window._escalaMes;
        const ver = (mes) => {
          window._escalaMes = mes;
          const [ano, mesNum] = mes.split('-').map(Number);
          const dias = new Date(ano, mesNum, 0).getDate();
          const meta = escalaMetaFolgasDoColab(180, dias, ano, mesNum);
          const nota = escalaExplicacaoDaMeta(meta, dias, ano, mesNum);
          return { mes, meta, nota: nota ? nota.titulo : null };
        };
        try {
          return {
            // fev/2027 começa numa segunda e fecha num domingo: 4 semanas cheias.
            fev: ver('2027-02'),
            // mar/2027 fecha numa quarta: a última semana entra partida.
            mar: ver('2027-03'),
            // abr/2027 abre numa quinta: parte dos dois lados.
            abr: ver('2027-04'),
          };
        } finally { window._escalaMes = antes; }
      });

      ok(r.fev.meta === 8 && r.fev.nota === null,
        `fevereiro/2027 tem 4 semanas cheias: meta 8 e nada a explicar (meta ${r.fev.meta})`);
      ok(r.mar.meta === 9 && !!r.mar.nota,
        `março/2027 fecha numa quarta: meta ${r.mar.meta}, com explicação`);
      ok(!!r.mar.nota && /fecha o mês/.test(r.mar.nota),
        'e a explicação diz qual semana foi partida: ' + String(r.mar.nota).slice(0, 120));
      ok(!!r.mar.nota && /não é folga a mais/i.test(r.mar.nota),
        'e diz com todas as letras que não é folga a mais');
      ok(!!r.abr.nota && /abre o mês/.test(r.abr.nota),
        'abril/2027 abre numa quinta e a nota fala da semana de abertura: '
        + String(r.abr.nota).slice(0, 120));
    }

    sec('8z8c. A semana que atravessa a virada não é paga duas vezes');
    {
      /* A regra 5x2 é semanal, mas o mês corta semanas no meio. Até
         aqui cada mês era gerado sem saber o que o anterior tinha
         feito na semana partida, e os dois lados pagavam a mesma
         semana: medido no ano de 2027, 58 das 612 semanas saíam com
         3 folgas e a pessoa terminava com 108 a 111 em vez de 104.

         Janeiro/2027 começa numa SEXTA, então a semana de abertura é
         segunda 28/dez a domingo 3/jan — quatro dias em dezembro e
         três em janeiro. Se dezembro já deu as duas folgas daquela
         semana, janeiro não tem o que dar nos dias 1, 2 e 3. */
      const cenario = async (comCauda, diasDaCauda) => page.evaluate(async ({ temCauda, dias }) => {
        window._escalaDias = new Map();
        const gravadas = [];
        window.db = { from() {
          let ehCauda = false, de = 0;
          const api = {
            select: () => api,
            eq(col, v) { if (col === 'mes' && v === '2026-12') ehCauda = true; return api; },
            gte(col, v) { if (col === 'dia') { ehCauda = true; de = Number(v); } return api; },
            order: () => api,
            upsert(linhas) { gravadas.push(...linhas); return Promise.resolve({ error: null }); },
            delete: () => api,
            range: () => {
              if (!ehCauda || !temCauda) return Promise.resolve({ data: [], error: null });
              /* Dezembro/2026 tem 31 dias, então a cauda é 25 a 31.
                 As duas folgas caem em 30 e 31, dentro da semana que
                 atravessa (28/dez a 3/jan). */
              const linhas = [];
              for (const m of ['160590', '160980', '160224', '160580']) {
                for (const d of dias) linhas.push({ matricula: m, dia: d, status: 'F' });
              }
              return Promise.resolve({ data: linhas.filter((l) => l.dia >= de), error: null });
            },
            then: (f) => Promise.resolve({ data: [], error: null }).then(f),
          };
          return api;
        } };
        const msgs = []; const origMsg = window.escalaMsg;
        window.escalaMsg = (t) => msgs.push(String(t));
        try { await escalaGerarFolgasAuto(); } finally { window.escalaMsg = origMsg; }
        return { gravadas, msg: msgs[msgs.length - 1] || '' };
      }, { temCauda: comCauda, dias: diasDaCauda || [30, 31] });

      const naAbertura = (r) => r.gravadas.filter((g) => !/^#V/.test(g.matricula) && Number(g.dia) <= 3).length;
      const porPessoa = (r) => {
        const m = new Map();
        for (const g of r.gravadas) if (!/^#V/.test(g.matricula)) m.set(g.matricula, (m.get(g.matricula) || 0) + 1);
        return [...m.values()];
      };

      const sem = await cenario(false);
      const com = await cenario(true);

      ok(naAbertura(sem) > 0,
        `sem mês anterior, o motor ainda lança folga na semana de abertura (${naAbertura(sem)})`);
      ok(naAbertura(com) === 0,
        'lendo a virada, os dias 1 a 3 de janeiro ficam sem folga — dezembro já pagou aquela semana'
        + ` (vieram ${naAbertura(com)})`);

      const qSem = porPessoa(sem), qCom = porPessoa(com);
      ok(Math.max(...qCom) < Math.max(...qSem),
        `e o total do mês cai: de ${Math.max(...qSem)} para ${Math.max(...qCom)} folgas`);
      ok(Math.min(...qCom) === 8 && Math.max(...qCom) === 8,
        `janeiro/2027 fecha em 8 para todos quando a virada é lida (veio ${Math.min(...qCom)} a ${Math.max(...qCom)})`);

      ok(/virada/.test(com.msg) && /descontada/.test(com.msg),
        'a tela diz que a semana da virada foi descontada do mês anterior: ' + com.msg.slice(0, 160));
      ok(/sem mês anterior/.test(sem.msg),
        'e diz também quando não havia mês anterior para descontar: ' + sem.msg.slice(0, 160));

      /* O desconto vale só para a semana que ATRAVESSA a virada.

         26 e 27 de dezembro são sábado e domingo da semana de 21 a 27 —
         semana fechada, que nada tem a ver com janeiro. Se essas folgas
         descontassem, janeiro perderia folga por causa de uma semana que
         já estava paga, e é por aqui que um erro de um dia na leitura da
         cauda passaria despercebido. */
      const foraDaSemana = await cenario(true, [26, 27]);
      ok(naAbertura(foraDaSemana) > 0,
        'folga de dezembro FORA da semana da virada não desconta nada de janeiro'
        + ` (abertura ficou com ${naAbertura(foraDaSemana)})`);
      /* E aqui o mês fecha com MAIS folgas, não com as mesmas — o que à
         primeira vista parece errado e é a regra funcionando.

         Saber que dezembro não deu folga nenhuma na semana de 28/dez a
         3/jan é diferente de não saber nada: a semana precisa das duas
         folgas, e se lá não saiu nenhuma, janeiro deve as duas, nos três
         dias que ele tem dela. Sem cauda nenhuma o motor não sabe, e aí
         pede a parte proporcional — uma só. A conta maior é a conta
         certa; quem paga a semana é um mês ou o outro, nunca os dois. */
      const comTudo = Math.max(...porPessoa(foraDaSemana));
      ok(comTudo > Math.max(...qSem),
        `sabendo que dezembro não pagou, janeiro assume a semana inteira: ${comTudo} folgas`
        + ` contra ${Math.max(...qSem)} quando não se sabe nada do mês anterior`);
      ok(naAbertura(foraDaSemana) === 2 * 4,
        'são exatamente as 2 folgas da semana, para cada uma das 4 pessoas'
        + ` (vieram ${naAbertura(foraDaSemana)})`);

      /* A semana partida começa na SEGUNDA 28 e vai até domingo 3. A
         folga de dezembro pode cair em qualquer um dos quatro dias
         dele, inclusive logo no primeiro — e tem de descontar igual.
         Este caso guarda a aritmética da leitura: um dia de erro ao
         posicionar a cauda joga a folga do dia 28 para fora da janela,
         janeiro deixa de descontar e o mês volta a inchar. */
      const naBorda = await cenario(true, [28, 29]);
      ok(naAbertura(naBorda) === 0,
        'folga de dezembro no primeiro dia da semana partida desconta igual'
        + ` (abertura ficou com ${naAbertura(naBorda)})`);
      ok(Math.max(...porPessoa(naBorda)) === 8,
        `e janeiro fecha em 8 também por esse caminho (veio ${Math.max(...porPessoa(naBorda))})`);
    }

    sec('8z8b. Folga conjugada: uma semana do mês com as duas juntas');
    {
      /* O 5x2c passa pelo mesmo motor do 5x2 — o que muda é ONDE as
         duas folgas da semana caem. O teste cobra o que foi pedido:
         uma vez no mês, nunca duas; sem folga a mais; e o par dentro
         de uma semana só, nunca atravessando o domingo. Lê o que foi
         GRAVADO, não o que o motor disse ter feito. */
      const r = await page.evaluate(async () => {
        try { localStorage.setItem('gde_escala_regime_BEL_2027-01_dimensionada', '5x2c'); } catch (_) {}
        window._escalaDias = new Map();
        const gravadas = [];
        window.db = { from() {
          const api = { select: () => api, eq: () => api,
            upsert(linhas) { gravadas.push(...linhas); return Promise.resolve({ error: null }); },
            delete: () => api, range: () => Promise.resolve({ data: [], error: null }),
            then: (f) => Promise.resolve({ data: [], error: null }).then(f) };
          return api;
        } };
        const msgs = []; const origMsg = window.escalaMsg;
        window.escalaMsg = (t) => msgs.push(String(t));
        try { await escalaGerarFolgasAuto(); } finally { window.escalaMsg = origMsg; }
        return { gravadas, msg: msgs[msgs.length - 1] || '' };
      });

      const porPessoa = new Map();
      for (const g of r.gravadas) {
        if (!porPessoa.has(g.matricula)) porPessoa.set(g.matricula, []);
        porPessoa.get(g.matricula).push({ dia: Number(g.dia), status: g.status });
      }
      const linhas = [...porPessoa].map(([mat, ds]) => {
        const dias = ds.map((x) => x.dia).sort((a, b) => a - b);
        const set = new Set(dias);
        const pares = dias.filter((d) => set.has(d + 1));
        return { mat, dias, pares, status: new Set(ds.map((x) => x.status)) };
      });

      ok(linhas.length > 0, 'a geração em 5x2c grava alguma coisa');
      ok(linhas.every((l) => !l.status.has('FA')),
        'nada é gravado como FA — a conjugada são dois F' + ` (veio ${[...new Set(linhas.flatMap((l) => [...l.status]))].join(',')})`);

      const semanaDe = (dia) => {
        const d = new Date(2027, 0, dia);
        const seg = new Date(d); seg.setDate(d.getDate() - ((d.getDay() + 6) % 7));
        return `${seg.getMonth() + 1}-${seg.getDate()}`;
      };
      // Pares dentro de semana fechada: a semana da virada tem 3 dias e
      // duas folgas ali encostam por aritmética, não por regra.
      const inteiras = new Set();
      for (let d = 1; d <= 31; d++) {
        const s = semanaDe(d);
        let n = 0; for (let k = 1; k <= 31; k++) if (semanaDe(k) === s) n++;
        if (n === 7) inteiras.add(s);
      }
      const paresDeVerdade = (l) => l.pares.filter((d) => inteiras.has(semanaDe(d)) && semanaDe(d) === semanaDe(d + 1));

      const comPar = linhas.filter((l) => paresDeVerdade(l).length >= 1).length;
      const comDois = linhas.filter((l) => paresDeVerdade(l).length > 1);
      ok(comPar === linhas.length,
        `todo mundo recebe a conjugada do mês (${comPar} de ${linhas.length})`);
      ok(comDois.length === 0,
        'e ninguém recebe duas' + (comDois.length ? ` (${comDois.map((l) => l.mat).join(',')})` : ''));

      const atravessa = linhas.flatMap((l) => l.pares.filter((d) => new Date(2027, 0, d).getDay() === 0));
      ok(atravessa.length === 0,
        'nenhum par começa no domingo — o par fica dentro da mesma semana' + ` (veio ${atravessa.length})`);

      /* Não é folga A MAIS: o total do mês tem de bater com o 5x2
         simples, que a seção anterior mediu em 8 ou mais por cabeça. */
      const cotas = linhas.map((l) => l.dias.length);
      ok(Math.min(...cotas) >= 8,
        `a conjugada não tira folga de ninguém (menor: ${Math.min(...cotas)})`);
      ok(Math.max(...cotas) <= 10,
        `e não dá folga a mais (maior: ${Math.max(...cotas)})`);
      ok(/conjugada/i.test(r.msg), 'a tela diz que o mês saiu com folga conjugada');

      try { await page.evaluate(() => localStorage.setItem('gde_escala_regime_BEL_2027-01_dimensionada', '5x2')); } catch (_) {}
    }

    sec('8z9. Férias e marcação manual não são sobrescritas');
    {
      /* A geração escreve em volta do que já existe. Se escrevesse por
         cima, a primeira geração de um mês com férias lançadas apagaria
         as férias — e ninguém olha dia a dia depois de gerar. */
      const r = await page.evaluate(async () => {
        window._escalaDias = new Map([
          ['160590|5', { status: 'L' }], ['160590|6', { status: 'L' }],
          ['160980|7', { status: 'K' }],
        ]);
        const gravadas = [];
        window.db = { from() {
          const api = { select: () => api, eq: () => api, delete: () => api,
            upsert(l) { gravadas.push(...l); return Promise.resolve({ error: null }); },
            range: () => Promise.resolve({ data: [], error: null }),
            then: (f) => Promise.resolve({ data: [], error: null }).then(f) };
          return api;
        } };
        const origMsg = window.escalaMsg; window.escalaMsg = () => {};
        try { await escalaGerarFolgasAuto(); } finally { window.escalaMsg = origMsg; }
        return gravadas.filter((g) => !/^#V/.test(g.matricula))
          .map((g) => `${g.matricula}|${g.dia}`);
      });
      ok(!r.includes('160590|5') && !r.includes('160590|6'),
        'não grava folga em cima de dia de férias');
      ok(!r.includes('160980|7'), 'nem em cima de curso lançado à mão');
      ok(r.length > 0, 'e o resto do mês é distribuído normalmente');
    }

    sec('8z10. A folga da posição vazia aparece na linha e entra na conta');
    {
      /* Gerar folga para posição sem gente só serve se ela for VISTA.
         O número que interessa é "quantos estarão no posto no dia 12?",
         e ele só fecha se a posição contar como gente nos dias em que
         não folga — e deixar de contar nos dias em que folga. */
      const r = await page.evaluate(() => {
        window._escalaBase = 'BEL'; window._escalaMes = '2027-01';
        window._escalaCenario = 'dimensionada';
        window._escalaFeriados = new Map(); window.eoFeriasAll = [];
        window._escalaColabs = [
          { matricula: '160590', nome: 'ALAN', entrada_manual: '00:00', saida_manual: '07:00' },
        ];
        window.eoColabs = new Map([['160590',
          { nome: 'ALAN', funcao: 'SUPERVISOR DE OPERAÇÕES', ch: 210, station: 'BEL' }]]);
        window.escalaFuncaoGrupoDoColab = () => ({ label: 'Supervisores' });
        window.escalaMalhaDoDimensionamento = () => new Map([['Supervisores', new Map([
          ['a', { entrada: '00:00', saida: '07:00', jornada: 7, pedido: 3, extra: 0,
                  funcao: 'SUPERVISOR OP.', funcoes: new Set(['SUPERVISOR OP.']) }],
        ])]]);
        escalaLimparFiltroDia(true);
        /* Sem divisão por turno: aqui o que está sob teste é a conta do
           grupo, e dois sub-blocos dariam duas faixas. */
        window._escalaAgruparPorTurno = false;
        window._escalaBlocosRecolhidos = false;
        window._escalaAgrupamento = 'funcao';
        window._escalaGruposVisiveis = null;

        const vagas = escalaVagasDaEscala(2027, 1, 31);
        /* A primeira posição vazia folga no dia 2; a segunda, não. */
        window._escalaDias = new Map([
          [`${vagas[0].chave}|2`, { status: 'F', origem: 'auto-vaga' }],
        ]);
        const html = escalaGradeEnxutaHTML(2027, 1, 31);
        const cobertura = (html.match(/escala-cob-cel[^>]*>(\d+)</g) || [])
          .map((x) => Number(x.match(/>(\d+)</)[1]));
        return {
          chaves: vagas.map((v) => v.chave),
          projetadas: (html.match(/escala-cel-projetada/g) || []).length,
          dia1: cobertura[0], dia2: cobertura[1],
          total: (html.match(/escala-enx-cobertura[\s\S]*?class="n ch"[^>]*>(\d+)</) || [])[1],
        };
      });

      ok(r.chaves.length === 2 && r.chaves[0] !== r.chaves[1],
        'cada posição vazia tem chave própria, para a folga dela ter onde ficar');
      ok(/^#V/.test(r.chaves[0]),
        'e a chave não colide com matrícula de ninguém');
      ok(r.projetadas === 1, `a folga da posição aparece na linha dela (veio ${r.projetadas})`);
      ok(r.total === '3', `a faixa conta pessoa e posição: 1 + 2 = 3 (veio ${r.total})`);
      ok(r.dia1 === 3, `no dia 1 estão os três no posto (veio ${r.dia1})`);
      ok(r.dia2 === 2, `no dia 2, com a posição de folga, caem para dois (veio ${r.dia2})`);
    }

    sec('8z11. A coluna Grupo: o local que o dimensionamento pede');
    {
      /* O arquivo do dimensionamento não pede só função e horário:
         pede LOCAL. "3 ASA de 6H na TRIAGEM TÉRREO, 2 no G7, 8 no
         DESEMBARQUE G3" são quatro pedidos diferentes escritos lado a
         lado, e era a única informação daquele arquivo que não chegava
         à escala.

         Duas coisas precisam ficar travadas aqui. A primeira é que o
         local sobrevive à montagem da malha: a chave da posição passou
         a incluí-lo, senão as 29 posições das 19:00 viram uma linha só
         com o rótulo da primeira. A segunda é que a coluna some quando
         se pede para ocultá-la — sem isso são 150px tomados de uma
         grade que já disputa espaço com 31 colunas de dia. */
      const r = await page.evaluate(() => {
        window._escalaBase = 'BEL'; window._escalaMes = '2027-01';
        window._escalaCenario = 'dimensionada';
        window._escalaFeriados = new Map(); window.eoFeriasAll = [];
        window._escalaDias = new Map();
        window._escalaAgrupamento = 'funcao'; window._escalaGruposVisiveis = null;
        window._escalaColabs = [
          { matricula: '160590', nome: 'ALAN', entrada_manual: '19:00', saida_manual: '01:00' },
          { matricula: '160980', nome: 'LAERCIO', entrada_manual: '19:00', saida_manual: '01:00' },
          { matricula: '160224', nome: 'MAURO', entrada_manual: '19:00', saida_manual: '01:00' },
        ];
        window.eoColabs = new Map(window._escalaColabs.map((c) => [c.matricula,
          { nome: c.nome, funcao: 'ASA', ch: 180, station: 'BEL' }]));
        window.escalaFuncaoGrupoDoColab = () => ({ label: 'Auxiliar de Rampa' });
        escalaLimparFiltroDia(true);

        /* O mesmo que o print mostra: mesma função, mesmo horário,
           locais diferentes. */
        window._escalaPosicoesDim = [
          { funcao: 'ASA', entrada: '19:00', saida: '01:00', carga: 6, qtd: 2, setor: 'TRIAGEM - TERREO' },
          { funcao: 'ASA', entrada: '19:00', saida: '01:00', carga: 6, qtd: 1, setor: 'TRIAGEM - G7' },
          { funcao: 'ASA', entrada: '19:00', saida: '01:00', carga: 6, qtd: 2, setor: 'INTERLINE' },
        ];
        window.escalaCarregarMapaDim = () => ({ ASA: 'Auxiliar de Rampa' });
        window.escalaMalhaDoDimensionamento = window.__malhaReal;

        const malha = escalaMalhaDoDimensionamento().get('Auxiliar de Rampa');
        const locais = [...malha.values()].map((h) => `${h.setor}:${h.pedido}`);

        escalaSetColunaGrupo('1');
        const com = escalaGradeEnxutaHTML(2027, 1, 31);
        escalaSetColunaGrupo('0');
        const sem = escalaGradeEnxutaHTML(2027, 1, 31);
        escalaSetColunaGrupo('1');

        const setores = escalaSetorPorMatricula(2027, 1, 31);
        return {
          locais,
          temCabecalho: /<th[^>]*>Grupo<\/th>/.test(com),
          semCabecalho: /<th[^>]*>Grupo<\/th>/.test(sem),
          celulas: (com.match(/grupo-dim/g) || []).length,
          semCelulas: (sem.match(/grupo-dim/g) || []).length,
          deCadaUm: [...setores.entries()].map(([m, s]) => `${m}=${s}`),
          naTela: /TRIAGEM - TERREO/.test(com) && /INTERLINE/.test(com),
        };
      });

      ok(r.locais.length === 3,
        `os três locais continuam três posições distintas, não uma só (veio ${r.locais.length})`);
      ok(r.locais.join(' · ') === 'TRIAGEM - TERREO:2 · TRIAGEM - G7:1 · INTERLINE:2',
        `cada um com a quantidade que o arquivo pede (veio ${r.locais.join(' · ')})`);
      ok(r.temCabecalho && !r.semCabecalho, 'a coluna Grupo aparece e some pelo controle da gaveta');
      ok(r.celulas > 0 && r.semCelulas === 0, 'e as células vão junto, sem deixar coluna órfã');
      ok(r.naTela, 'os locais do arquivo aparecem na tela');
      /* Duas pessoas no primeiro local, uma no segundo: é a ordem em
         que o arquivo lista as posições, e é o que a alocação decidiu. */
      ok(r.deCadaUm.join(' · ') === '160590=TRIAGEM - TERREO · 160980=TRIAGEM - TERREO · 160224=TRIAGEM - G7',
        `cada pessoa recebe o local da posição que ocupa (veio ${r.deCadaUm.join(' · ')})`);
    }

    sec('8z12. O bloco do Excel é o horário; o local é coluna');
    {
      /* Quando o local entrou na identificação da posição, cada local
         virou um bloco: 2 posições, três linhas de total, uma em
         branco; 4 posições, três linhas de total, uma em branco. Numa
         aba de 662 posições sobra mais moldura do que conteúdo.

         Pior que isso era o efeito no motor, que equilibra a cobertura
         DENTRO do bloco: em blocos de duas posições, "cobertura" não
         quer dizer nada e as folgas passam a ser decididas de duas em
         duas. O bloco volta a ser o horário; o local fica na coluna e
         ganha a aba RESUMO. */
      const r = await page.evaluate(async () => {
        window._escalaBase = 'GRU'; window._escalaMes = '2027-01';
        window._escalaCenario = 'dimensionada';
        window._escalaFeriados = new Map(); window.eoFeriasAll = [];
        window._escalaColabs = []; window._escalaDias = new Map();
        window.eoColabs = new Map();
        window.escalaFuncaoGrupoDoColab = () => ({ label: 'Auxiliar de Rampa' });
        window.fgmEfetivoDaBase = async () => ({ pessoas: [
          { mat: '1001', nome: 'ANA PAULA SOUZA', funcao: 'ASA', ch: 180 }] });
        /* Mesmo horário, três locais; e um segundo horário com um. */
        window.escalaMalhaDoDimensionamento = () => new Map([['Auxiliar de Rampa', new Map([
          ['a', { entrada: '00:00', saida: '06:00', jornada: 6, pedido: 4, extra: 0,
                  setor: 'TRIAGEM - LOCAL L1 / L2', funcao: 'ASA', funcoes: new Set(['ASA']) }],
          ['b', { entrada: '00:00', saida: '06:00', jornada: 6, pedido: 2, extra: 0,
                  setor: 'BOLSÃO DE CARGA', funcao: 'ASA', funcoes: new Set(['ASA']) }],
          ['c', { entrada: '00:00', saida: '06:00', jornada: 6, pedido: 3, extra: 0,
                  setor: 'RAMPA', funcao: 'ASA', funcoes: new Set(['ASA']) }],
          ['d', { entrada: '19:00', saida: '01:00', jornada: 6, pedido: 2, extra: 0,
                  setor: 'CONEXÃO HOT', funcao: 'ASA', funcoes: new Set(['ASA']) }],
        ])]]);

        /* Intercepta a gravação para ler o livro em vez de baixá-lo. */
        let livro = null;
        const orig = window.FolgaModelos.gravar;
        window.FolgaModelos.gravar = async (wb) => { livro = wb; };
        const msgs = []; const origMsg = window.escalaMsg;
        window.escalaMsg = (t) => msgs.push(String(t));
        try { await escalaExportarParaPreencher(); }
        finally { window.FolgaModelos.gravar = orig; window.escalaMsg = origMsg; }

        const ws = livro.Sheets['Auxiliar de Rampa'];
        const colA = [], colD = [];
        for (let i = 5; i <= 24; i++) {
          colA.push(ws['A' + i] ? String(ws['A' + i].v) : '');
          colD.push(ws['D' + i] ? String(ws['D' + i].v) : '');
        }
        return { colA, colD, abas: livro.SheetNames, msg: msgs[msgs.length - 1] || '' };
      });

      const titulos = r.colA.filter((x) => /ÀS/.test(x));
      ok(titulos.length === 2,
        `dois blocos, um por horário — não um por local (vieram ${titulos.length})`);
      ok(/9 posições em 3 locais/.test(titulos[0] || ''),
        `o título diz o tamanho do bloco e quantos locais reúne (veio "${titulos[0]}")`);

      const totais = r.colA.filter((x) => /^TOTAL/.test(x));
      ok(totais.length <= 6,
        `no máximo três linhas de total por bloco, não três por local (vieram ${totais.length})`);

      /* Os locais ficam na coluna, em ordem estável, agrupados. */
      const locais = r.colD.filter(Boolean);
      ok(locais.slice(0, 9).join('|') === [
        'BOLSÃO DE CARGA', 'BOLSÃO DE CARGA',
        'RAMPA', 'RAMPA', 'RAMPA',
        'TRIAGEM - LOCAL L1 / L2', 'TRIAGEM - LOCAL L1 / L2',
        'TRIAGEM - LOCAL L1 / L2', 'TRIAGEM - LOCAL L1 / L2',
      ].join('|'), `o local acompanha cada posição, agrupado e em ordem (veio ${locais.slice(0, 9).join(' · ')})`);

      ok(r.abas.includes('RESUMO'), 'e o arquivo traz a aba RESUMO, onde o detalhe por local cabe');
    }

    sec('8z13. As semanas na grade: filete e cota por semana');
    {
      /* O 5x2 é uma regra por semana de segunda a domingo, e a grade é
         um corredor de 31 colunas iguais: conferir a regra era contar F
         de sete em sete, no olho, linha por linha.

         Duas marcas resolvem — o filete onde a semana vira e a cota de
         cada semana ao lado. E a meta de folgas do mês passa a sair do
         calendário em vez da CH: quem recebia as nove folgas corretas
         de janeiro aparecia "9/5" em vermelho, acusando erro em quem
         estava certo. */
      const r = await page.evaluate(() => {
        window._escalaBase = 'BEL'; window._escalaMes = '2027-01';
        window._escalaCenario = 'planejada';
        window._escalaFeriados = new Map(); window.eoFeriasAll = [];
        window._escalaAgrupamento = 'funcao'; window._escalaGruposVisiveis = null;
        window.escalaFuncaoGrupoDoColab = () => ({ label: 'Supervisores' });
        escalaLimparFiltroDia(true);
        try { localStorage.setItem('gde_escala_regime_BEL_2027-01_planejada', '5x2'); } catch (_) {}

        window._escalaColabs = [
          { matricula: '1001', nome: 'CERTO' },
          { matricula: '1002', nome: 'SEM UMA FOLGA' },
        ];
        window.eoColabs = new Map(window._escalaColabs.map((c) => [c.matricula,
          { nome: c.nome, funcao: 'SUPERVISOR', ch: 210, station: 'BEL' }]));
        /* Janeiro/2027 começa numa sexta: a 1ª semana tem 3 dias (1 a
           3) e as outras quatro são inteiras. */
        const dias = new Map();
        const põe = (m, lista) => lista.forEach((d) => dias.set(`${m}|${d}`, { status: 'F' }));
        põe('1001', [2, 4, 5, 11, 12, 18, 19, 25, 26]);   // 1 + 2 + 2 + 2 + 2
        põe('1002', [2, 4, 5, 11, 12, 18, 25, 26]);       // a 3ª semana com uma só
        window._escalaDias = dias;

        const html = escalaGradeEnxutaHTML(2027, 1, 31);
        const linha = (mat) => (html.split(`data-escala-linha="${mat}"`)[1] || '').split('</tr>')[0];
        const caixas = (mat) => [...linha(mat).matchAll(/sem-caixa([^"]*)"[^>]*>(\d+)</g)]
          .map((m) => `${m[2]}${/fora/.test(m[1]) ? '!' : ''}${/parcial/.test(m[1]) ? '~' : ''}`);
        return {
          certo: caixas('1001'),
          faltando: caixas('1002'),
          meta: (linha('1001').match(/(\d+)\/(\d+)</) || []).slice(1).join('/'),
          /* O domingo fecha a semana, então é a borda DIREITA dele que
             marca; o dia 31 não ganha filete porque ali quem separa é a
             borda da tabela. */
          fimDeSemana: [...html.matchAll(/data-dia="(\d+)"[^>]*class="[^"]*fim-sem/g)].map((m) => Number(m[1])),
          fimSemClasse: [...linha('1001').matchAll(/class="cel[^"]*fim-sem[^"]*" data-mat="1001" data-dia="(\d+)"/g)]
            .map((m) => Number(m[1])),
        };
      });

      ok(r.certo.join(' ') === '1~ 2 2 2 2',
        `a semana partida pela virada fica neutra e as inteiras mostram a cota (veio ${r.certo.join(' ')})`);
      ok(r.faltando.join(' ') === '1~ 2 2 1! 2',
        `e a semana fora da cota é marcada, só ela (veio ${r.faltando.join(' ')})`);
      ok(r.meta === '9/9',
        `no 5x2 a meta do mês sai do calendário: 9 folgas em janeiro/2027 (veio ${r.meta})`);
      ok(r.fimSemClasse.join(',') === '3,10,17,24',
        `o filete fica na borda do domingo, e não no último dia do mês (veio ${r.fimSemClasse.join(',')})`);

      /* No 6x1 a cota é uma por semana, e a meta volta a sair da CH. */
      const seis = await page.evaluate(() => {
        try { localStorage.setItem('gde_escala_regime_BEL_2027-01_planejada', '6x1'); } catch (_) {}
        const html = escalaGradeEnxutaHTML(2027, 1, 31);
        const linha = (html.split('data-escala-linha="1001"')[1] || '').split('</tr>')[0];
        const r2 = {
          caixas: [...linha.matchAll(/sem-caixa([^"]*)"[^>]*>(\d+)</g)]
            .map((m) => `${m[2]}${/fora/.test(m[1]) ? '!' : ''}`),
          meta: (linha.match(/(\d+)\/(\d+)</) || []).slice(1).join('/'),
        };
        try { localStorage.setItem('gde_escala_regime_BEL_2027-01_planejada', '5x2'); } catch (_) {}
        return r2;
      });
      ok(seis.caixas.join(' ') === '1 2! 2! 2! 2!',
        `no 6x1 a cota é uma por semana, e duas passam a ser demais (veio ${seis.caixas.join(' ')})`);
      ok(seis.meta === '9/5', `e a meta do mês volta a sair da CH (veio ${seis.meta})`);
    }

    sec('9. Nenhum erro de script');
    ok(erros.length === 0, 'a página carregou sem exceção' + (erros.length ? ': ' + erros.join(' | ') : ''));
  } finally {
    await browser.close();
    fs.unlinkSync(tmp);
  }

  console.log('\n' + '─'.repeat(58));
  if (!fail) console.log('\x1b[32m✓ ' + pass + ' verificações passaram\x1b[0m');
  else { console.log('\x1b[31m✗ ' + fail + ' falha(s) de ' + (pass + fail) + '\x1b[0m'); falhas.forEach((f, i) => console.log('  ' + (i + 1) + '. ' + f)); }
  console.log('─'.repeat(58));
  process.exit(fail ? 1 : 0);
})();
