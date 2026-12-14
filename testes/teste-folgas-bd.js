/* =====================================================================
   teste-folgas-bd.js — a aba BD, as fórmulas e o que o painel entende

   A mecânica aqui é: a pessoa digita a matrícula na coluna A e o nome, a
   carga horária e a função aparecem, puxados da aba BD por PROCV. Isso
   só funciona porque o Excel grava o RESULTADO da fórmula junto com a
   fórmula, e é esse resultado que o motor lê — ele não sabe nem que
   havia fórmula.

   Testar isso lendo o que o gerador escreveu não provaria nada: a
   fórmula pode estar sintaticamente perfeita e devolver a coluna errada,
   somar a jornada errada, ou não disparar o alarme quando devia. Então
   esta suíte faz a viagem inteira:

     1. gera o modelo com a aba BD;
     2. preenche como o usuário preencheria (openpyxl);
     3. RECALCULA de verdade, com o LibreOffice headless;
     4. entrega ao FolgaEngine de verdade e confere o que ele entendeu.

   O passo 3 é o que dá valor ao resto. Sem ele, estaríamos conferindo
   texto de fórmula.

   Precisa de: python3 com openpyxl, e soffice no PATH. Faltando
   qualquer um, a suíte se pula em vez de mentir que passou.

   Rodar:  node testes/teste-folgas-bd.js
   ===================================================================== */

'use strict';

const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync, spawnSync } = require('child_process');

const BASE = path.join(__dirname, '..');
const SHEETJS = path.join(BASE, 'node_modules', 'xlsx', 'dist', 'xlsx.full.min.js');

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('   \x1b[31m✗\x1b[0m ' + m); } };
const eq = (a, b, m) => ok(a === b, m + '  (esperado ' + JSON.stringify(b) + ', veio ' + JSON.stringify(a) + ')');
const sec = (t) => console.log('\n\x1b[36m── ' + t + '\x1b[0m');

const temCmd = (c) => spawnSync('sh', ['-c', `command -v ${c}`]).status === 0;
const temPy = () => spawnSync('python3', ['-I', '-c', 'import openpyxl']).status === 0;

(async () => {
  if (!fs.existsSync(SHEETJS)) { console.log('\x1b[33m⚠ SheetJS não instalado — suíte pulada.\x1b[0m'); process.exit(0); }
  if (!temCmd('soffice')) { console.log('\x1b[33m⚠ LibreOffice (soffice) não encontrado — suíte pulada.\x1b[0m'); process.exit(0); }
  if (!temPy()) { console.log('\x1b[33m⚠ python3 com openpyxl não encontrado — suíte pulada.\x1b[0m'); process.exit(0); }

  global.XLSX = require(SHEETJS.replace(/\.min\.js$/, '.min.js'));
  const XLSX = global.XLSX;
  const FM = require(path.join(BASE, 'js', 'folgas-modelos.js'));
  const E = require(path.join(BASE, 'js', 'folgas-engine.js'));

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'folgas-bd-'));
  const limpar = () => { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {} };

  const EFETIVO = [
    { mat: 1001, nome: 'ANA PAULA SOUZA',  funcao: 'AUX RAMPA I',   ch: 180, base: 'GRU' },
    { mat: 1002, nome: 'BRUNO LIMA COSTA', funcao: 'ASG LIMPEZA I', ch: 210, base: 'GRU' },
    { mat: 1003, nome: 'CARLA MENDES',     funcao: 'ASG LIMPEZA I', ch: 180, base: 'GRU' },
  ];

  /* Preenche a planilha como o usuário preencheria e manda o LibreOffice
     calcular. `edicoes` é uma lista de [aba, célula, valor-python]. */
  function preencherERecalcular(wb, edicoes, nome) {
    const entrada = path.join(tmp, nome + '.xlsx');
    /* `writeFile` do bundle de navegador não enxerga o sistema de
       arquivos; gravar pelo Node é o caminho que não depende disso. */
    fs.writeFileSync(entrada, Buffer.from(XLSX.write(wb, { bookType: 'xlsx', type: 'array' })));
    const py = path.join(tmp, nome + '.py');
    fs.writeFileSync(py, `import openpyxl, datetime
wb = openpyxl.load_workbook(${JSON.stringify(entrada)})
${edicoes.map(([aba, cel, val]) => `wb[${JSON.stringify(aba)}][${JSON.stringify(cel)}] = ${val}`).join('\n')}
wb.save(${JSON.stringify(entrada)})
`);
    /* -I: o script lê um arquivo que nós mesmos geramos, mas o diretório
       dele é temporário e compartilhado — sem isolamento, um módulo
       plantado ali entraria no lugar do openpyxl. */
    execFileSync('python3', ['-I', py], { stdio: 'pipe' });

    const saida = path.join(tmp, 'calc-' + nome);
    fs.mkdirSync(saida, { recursive: true });
    /* O openpyxl grava a fórmula e APAGA o valor em cache. O LibreOffice,
       sem cache para exibir, é obrigado a calcular — é esse cálculo que
       estamos conferindo. */
    execFileSync('soffice', ['--headless', '--norestore', '--convert-to', 'xlsx', '--outdir', saida, entrada],
      { stdio: 'pipe', timeout: 180000 });
    return fs.readFileSync(path.join(saida, path.basename(entrada)));
  }

  /* Quando o motor recusa o arquivo inteiro, a falha interessa como
     linha de teste, não como stack trace: um arquivo irreconhecível é
     exatamente o sintoma de que as fórmulas pararam de produzir nome, e
     quem lê a saída precisa ver isso dito, não um throw. */
  const lerCom = async (buf, oque) => {
    const lido = await E.loadWorkbook(new Uint8Array(buf));
    try {
      return { lido, model: E.buildModel(lido) };
    } catch (e) {
      ok(false, `${oque || 'o arquivo'} devia ser legível pelo motor — ${e.message}`);
      return { lido, model: { sheets: [], diag: e.diagnostico || [], estrutura: [] } };
    }
  };
  const cel = (lido, aba, ref) => lido.sheets.find((s) => s.name === aba)?.cells.get(ref);

  // ═══════════════════════════════════════════════════════════════════
  sec('1. A aba BD vem com o efetivo e não é lida como escala');
  {
    const wb = FM.construir('grupos', { ano: 2026, mes0: 11, base: 'GRU', efetivo: EFETIVO });
    ok(wb.SheetNames.includes('BD'), 'o arquivo tem a aba BD');
    /* Com uma pessoa digitada, para o arquivo ser uma escala válida —
       sem ninguém o motor recusa o arquivo inteiro, e aí não dá para
       perguntar o que ele achou da BD. */
    const buf = preencherERecalcular(wb, [
      ['ESCALA', 'A6', '1001'], ['ESCALA', 'E6', 'datetime.time(6, 0)'],
    ], 'comBD');
    const { model } = await lerCom(buf, 'o modelo com a BD preenchida');

    ok(!model.sheets.some((s) => s.name === 'BD'), 'o motor não a trata como aba de escala');
    /* Antes ela caía no diagnóstico como "aba sem a linha dos dias" — e o
       diagnóstico é o que a pessoa lê quando NENHUMA aba serve. Mandar
       procurar defeito na BD, no meio de um erro de verdade, é o tipo de
       ruído que faz o erro verdadeiro passar batido. */
    ok(!(model.diag || []).some((d) => d.aba === 'BD'), 'nem a cita no diagnóstico');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('2. Digitar a matrícula preenche o resto');
  let model2, lido2;
  {
    const wb = FM.construir('grupos', { ano: 2026, mes0: 11, base: 'GRU', efetivo: EFETIVO });
    const AP = FM.colLetra(FM.COL_CH), ENT = 'AR';
    const buf = preencherERecalcular(wb, [
      ['ESCALA', 'A6', '1001'], ['ESCALA', 'E6', 'datetime.time(6, 0)'],
      ['ESCALA', 'A7', '1002'], ['ESCALA', 'E7', 'datetime.time(22, 0)'],
    ], 'preenchido');
    const r = await lerCom(buf, 'o modelo com duas matrículas digitadas'); model2 = r.model; lido2 = r.lido;

    eq(cel(lido2, 'ESCALA', 'B6'), 'ANA PAULA SOUZA', 'o nome veio da BD pela matrícula');
    eq(cel(lido2, 'ESCALA', 'G6'), 180, 'a carga horária também, e como número');
    eq(cel(lido2, 'ESCALA', 'C6'), 'AUX RAMPA I', 'e a função, ao lado do nome');

    const emps = (model2.sheets[0] ? model2.sheets[0].blocks[0].groups : []).flatMap((g) => g.emps);
    eq(emps.length, 2, 'o motor leu as duas linhas como pessoas');
    eq(emps[0] && emps[0].name, 'ANA PAULA SOUZA', 'com o nome que a fórmula produziu');
    eq(emps[0] && emps[0].ch, 180, 'e a CH que define a meta de folgas do mês');
    ok(!cel(lido2, 'ESCALA', 'AN6'), 'linha sem problema não escreve nada em CONFERIR');
  }

  sec('2b. A saída sai da jornada da carga horária');
  {
    /* 180h são 6 horas de jornada; 210h são 7 mais uma de intervalo. A
       volta do relógio precisa fechar: quem entra às 22:00 com 210h sai
       às 06:00 do dia seguinte, não às 30:00. */
    const emps = (model2.sheets[0] ? model2.sheets[0].blocks[0].groups : []).flatMap((g) => g.emps);
    if (!emps.length) ok(false, 'sem pessoas lidas, não dá para conferir horário');
    eq(emps[0] && emps[0].entrada, '06:00', 'entrada de quem tem 180h');
    eq(emps[0] && emps[0].saida, '12:00', 'e a saída seis horas depois');
    eq(emps[1] && emps[1].entrada, '22:00', 'entrada da madrugada com 210h');
    eq(emps[1] && emps[1].saida, '06:00', 'sai às 06:00 — sete horas mais o intervalo, virando o dia');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('3. Os três estados que o painel lia calado');
  let model3;
  {
    const wb = FM.construir('grupos', { ano: 2026, mes0: 11, base: 'GRU', efetivo: EFETIVO });
    /* A ordem das linhas importa para medir o estrago: a matrícula em
       texto só vira rótulo de alguém se vier gente LOGO ABAIXO dela, e a
       linha sem nome só parte o grupo se houver grupo aberto. Então o
       arranjo imita o que acontece de verdade numa lista digitada. */
    const buf = preencherERecalcular(wb, [
      ['ESCALA', 'A6', '1001'], ['ESCALA', 'E6', 'datetime.time(6, 0)'],
      ['ESCALA', 'A7', "'0001003'"],                         // matrícula colada como texto
      ['ESCALA', 'A8', '1002'], ['ESCALA', 'E8', 'datetime.time(8, 0)'],
      ['ESCALA', 'A9', '9999'],                              // não existe na BD
      ['ESCALA', 'A10', '1003'], ['ESCALA', 'E10', "'14:00'"], // entrada como texto
    ], 'ruins');
    const r = await lerCom(buf, 'o modelo com as linhas problemáticas'); model3 = r.model;
    const L = r.lido;

    /* Primeiro o alarme NA PLANILHA, que é a defesa que age antes do
       upload: a pessoa lê e corrige sem precisar subir nada. */
    ok(/TEXTO/.test(String(cel(L, 'ESCALA', 'AN7') || '')),
      'CONFERIR acusa a matrícula em texto na própria planilha');
    ok(/não está na aba BD/.test(String(cel(L, 'ESCALA', 'AN9') || '')),
      'e a matrícula que não existe na BD');
    ok(/Entrada digitada como TEXTO/.test(String(cel(L, 'ESCALA', 'AN10') || '')),
      'e a entrada que virou texto');

    /* Depois o relato NO PAINEL, para quem subiu assim mesmo. */
    const tipos = (model3.estrutura || []).map((e) => e.tipo);
    ok(tipos.includes('matricula-texto'), 'o painel relata a matrícula em texto');
    ok(tipos.includes('sem-nome'), 'relata a matrícula que não achou nome');
    ok(tipos.includes('entrada-texto'), 'e relata a entrada que ele não conseguiu ler como hora');
    const linhas = (model3.estrutura || []).map((e) => e.linha);
    ok(linhas.includes(7) && linhas.includes(9) && linhas.includes(10),
      'dizendo em que linha cada uma está — sem isso não dá para corrigir');
  }

  sec('3b. No arquivo do painel, nenhum desses estados perde gente');
  {
    /* Este teste media o estrago: a matrícula em texto virava título de
       grupo e a pessoa sumia; a matrícula sem nome partia o bloco em
       dois. O estrago era real e foi medido aqui por boas razões — mas
       ele existia num arquivo que o PRÓPRIO painel gera, onde não havia
       ambiguidade nenhuma a respeitar.

       O motor agora reconhece esse layout (MATRÍCULA e NOME nas duas
       primeiras colunas, CH na sexta, dia 1º na sétima) e lê a linha
       pelo que ela é. O alarme continua, porque o usuário ainda precisa
       corrigir; o que não acontece mais é perder a pessoa calado. A
       seção 3c prova que a escala de outro formato não mudou. */
    const grupos = model3.sheets[0] ? model3.sheets[0].blocks[0].groups : [];
    const nomes = grupos.map((g) => g.name);
    ok(!nomes.some((n) => /0001003/.test(n)),
      'a matrícula em texto não vira mais nome de grupo');
    eq(grupos.length, 1, 'e o bloco continua inteiro, num grupo só');
    const emps = grupos.flatMap((g) => g.emps);
    ok(emps.some((e) => Number(e.mat) === 1003),
      'a linha com a matrícula em texto está na escala, como gente');
    ok(emps.some((e) => Number(e.mat) === 9999),
      'e a matrícula que não existe na BD também — sem nome, mas sem partir o grupo');
    const carla = emps.find((e) => e.name === 'CARLA MENDES');
    ok(carla && !carla.entrada, 'e quem digitou a entrada como texto ficou sem horário');
  }

  sec('3c. A escala de outro formato continua sendo lida como sempre');
  {
    /* O reconhecimento do layout do painel é o que permite inverter a
       leitura; fora dele, texto na coluna B com a A vazia é TÍTULO DE
       GRUPO, e é assim que as escalas da operação sempre marcaram turno
       e setor. Se esta seção falhar, a correção vazou para arquivos que
       não são nossos — e aí cada título de grupo vira uma pessoa
       fantasma recebendo folga. */
    const ws = { '!ref': 'A1:AZ12' };
    const põe = (ref, v) => { ws[ref] = typeof v === 'number' ? { t: 'n', v } : { t: 's', v }; };
    /* Layout da operação: nada de MATRÍCULA/NOME no cabeçalho e os dias
       começando na coluna C. */
    põe('A1', 'ESCALA DEZEMBRO'); põe('B2', 'RAMPA-A');
    const prim = Math.round((Date.UTC(2026, 11, 1) - Date.UTC(1899, 11, 30)) / 86400000);
    for (let d = 0; d < 31; d++) ws[XLSX.utils.encode_col(2 + d) + '3'] = { t: 'n', v: prim + d };
    põe('B4', 'TURNO DA MANHÃ');            // título de grupo, do jeito da operação
    põe('A5', 1001); põe('B5', 'ANA PAULA SOUZA');
    const wbLegado = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wbLegado, ws, 'ESCALA');
    const buf = XLSX.write(wbLegado, { bookType: 'xlsx', type: 'array' });
    const { model } = await lerCom(buf, 'uma escala no formato da operação');
    const grupos = model.sheets[0] ? model.sheets[0].blocks[0].groups : [];
    ok(grupos.some((g) => /TURNO DA MANHÃ/.test(g.name)),
      'o texto na coluna B continua sendo o nome do grupo');
    const emps = grupos.flatMap((g) => g.emps);
    eq(emps.length, 1, 'e só a linha com matrícula é pessoa');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('4. Matrícula que não está na BD não inventa ninguém');
  {
    /* Sem o SEERRO, o PROCV devolveria #N/A, o motor leria a string
       "#ERR" como NOME e a linha viraria uma pessoa chamada #ERR —
       recebendo folgas, domingo e meta de mês. */
    const emps = (model3.sheets[0] ? model3.sheets[0].blocks[0].groups : []).flatMap((g) => g.emps);
    ok(!emps.some((e) => /ERR|N\/A/i.test(String(e.name || ''))),
      'ninguém entrou na escala com nome de erro de fórmula');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('5. Linhas prontas para digitar');
  {
    /* Linha inserida no fim de um bloco não herda fórmula: quem digitar
       a matrícula ali não vê nome nenhum e não entende por quê. Por isso
       o modelo sai com folga sobre o efetivo. */
    ok(FM.linhasParaDigitar(0) >= 60, 'base vazia ainda sai com linhas para digitar');
    ok(FM.linhasParaDigitar(300) > 300, 'e uma base de 300 sai com mais de 300');
    ok(FM.linhasParaDigitar(100000) <= 2000, 'com teto, para o arquivo não ficar impossível de abrir');

    const wb = FM.construir('enxuto', { ano: 2026, mes0: 11, base: 'GRU', efetivo: EFETIVO });
    const ws = wb.Sheets.ESCALA;
    let comFormula = 0;
    for (let r = 5; r < 200; r++) if (ws['B' + r] && ws['B' + r].f) comFormula++;
    ok(comFormula >= 60, `as linhas saem com a fórmula já esticada (${comFormula})`);
    ok(ws.B6 && ws.B6.v === '', 'e com o resultado em cache vazio, para o arquivo nascer coerente');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('6. Um arquivo intocado continua legível');
  {
    /* O caso de quem baixa e sobe sem preencher: não pode explodir, tem
       de dizer que não há ninguém. */
    const wb = FM.construir('enxuto', { ano: 2026, mes0: 11, base: 'GRU', efetivo: EFETIVO });
    const bytes = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    let erro = null, model = null;
    try { model = E.buildModel(await E.loadWorkbook(bytes)); } catch (e) { erro = e; }
    ok(!!erro, 'sem ninguém digitado, o motor recusa o arquivo em vez de gerar escala vazia');
    ok(erro && /Nenhuma aba de escala/.test(erro.message), 'com a mensagem de sempre');
    ok(erro && !(erro.diagnostico || []).some((d) => d.aba === 'BD'),
      'e sem culpar a aba BD, que não é escala');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('7. Linhas de posição, exportadas da escala online');
  {
    /* A posição já sabe o que é: função e horário vêm do
       dimensionamento e entram como VALOR, porque são exigência da
       posição e não escolha de quem preenche. O que falta é quem — e
       isso é fórmula.

       O erro que isto previne é o mais caro de todos aqui: a saída ser
       recalculada pela CH da pessoa. Uma posição de 06:00 às 12:00 em
       que entre alguém de 210h viraria 06:00 às 14:00, e a escala
       deixaria de honrar o dimensionamento sem nenhum aviso. */
    const wb = FM.construirLivre({
      ano: 2026, mes0: 11, base: 'GRU', efetivo: EFETIVO, linhasFormula: 5,
      abas: [{ nome: 'RAMPA', grupos: [{ nome: 'AUX RAMPA I — 06:00 ÀS 12:00', pessoas: [
        { posicao: true, mat: null, funcao: 'AUX RAMPA I', entrada: '06:00', saida: '12:00' },
        { posicao: true, mat: null, funcao: 'AUX RAMPA I', entrada: '06:00', saida: '12:00' },
        { posicao: true, mat: 1003, funcao: 'AUX RAMPA I', entrada: '06:00', saida: '12:00' },
      ] }] }],
    });
    /* A linha 5 é o título do grupo; as posições começam na 6. */
    const buf = preencherERecalcular(wb, [
      ['RAMPA', 'A6', '1001'],   // função bate com a da posição
      ['RAMPA', 'A7', '1002'],   // ASG LIMPEZA numa posição de AUX RAMPA, e 210h
    ], 'posicoes');
    const { lido, model } = await lerCom(buf, 'o arquivo exportado da escala');

    eq(cel(lido, 'RAMPA', 'B6'), 'ANA PAULA SOUZA', 'digitar a matrícula na posição traz o nome');
    eq(cel(lido, 'RAMPA', 'G6'), 180, 'e a carga horária da pessoa, que é o que define a meta de folgas');
    eq(cel(lido, 'RAMPA', 'C6'), 'AUX RAMPA I', 'a função mostrada é a que a POSIÇÃO pede');

    const emps = (model.sheets[0] ? model.sheets[0].blocks[0].groups : []).flatMap((g) => g.emps);
    const ana = emps.find((e) => e.name === 'ANA PAULA SOUZA');
    const bruno = emps.find((e) => e.name === 'BRUNO LIMA COSTA');
    ok(ana && ana.entrada === '06:00' && ana.saida === '12:00', 'o horário é o do dimensionamento');
    ok(bruno && bruno.saida === '12:00',
      'e continua sendo, mesmo para quem tem 210h — a posição manda, não a CH');
    ok(bruno && bruno.ch === 210, 'a CH da pessoa vem junto, para a meta de folgas sair certa');

    /* Pessoa na posição errada: o arquivo fica válido e a escala fica
       errada. É o tipo de engano que só aparece no dia da operação. */
    ok(/Função de cadastro/.test(String(cel(lido, 'RAMPA', 'AN7') || '')),
      'CONFERIR acusa quem foi posto numa posição de outra função');
    ok(!cel(lido, 'RAMPA', 'AN6'), 'e fica calado quando a função bate');

    eq(cel(lido, 'RAMPA', 'A8'), 1003, 'posição que já tinha gente sai com a matrícula preenchida');
    eq(cel(lido, 'RAMPA', 'B8'), 'CARLA MENDES', 'e o nome dela aparece pela mesma fórmula');

    /* Posição vazia não pode virar pessoa: sem matrícula, o motor tem de
       ignorar a linha, não inventar alguém sem nome. */
    eq(emps.length, 3, 'as três posições com matrícula entraram; as vazias, não');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('8. O arquivo é legível para quem preenche');
  {
    /* A primeira versão desta planilha era ilegível, e não por pouco:
       matrícula e nome, depois 38 colunas de dia, e só então função,
       horário e carga horária. Aberta no Excel, ela mostrava um título,
       uma linha de datas e um bloco de linhas em branco — o que
       identifica cada posição estava trinta e oito colunas à direita.

       Estas verificações trancam as duas coisas que a tornaram
       utilizável: a identidade na frente dos dias, e o painel congelado
       para que ela continue na tela ao rolar até o dia 31. */
    const wb = FM.construir('grupos', { ano: 2026, mes0: 11, base: 'GRU', efetivo: EFETIVO });
    const ws = wb.Sheets.ESCALA;
    const cab = ['A4', 'B4', 'C4', 'D4', 'E4', 'F4', 'G4'].map((c) => ws[c] && ws[c].v);
    eq(cab.join('|'), 'MATRÍCULA|NOME|FUNÇÃO|GRUPO|ENTRADA|SAÍDA|CH',
      'as sete colunas de identidade vêm antes dos dias, na ordem da tela');
    ok(typeof (ws.H4 || {}).v === 'number', 'e o mês começa logo depois delas');

    /* A escala de um mês abre nesse mês.

       Os sete dias do mês anterior vinham primeiro, e a escala de
       janeiro abria em 25/12: quem olhava via dezembro antes do dia 1º
       e concluía, com razão, que estava errada. Eles continuam no
       arquivo — é por eles que o painel sabe quem vinha emendando dias
       de trabalho na virada —, mas depois do dia 31.

       O motor não se importa: separa mês de histórico comparando as
       DATAS, não as posições. Quem se importava era quem abria. */
    const serial = (ref) => (ws[ref] || {}).v;
    const dataDe = (v) => new Date(Date.UTC(1899, 11, 30) + v * 86400000);
    const prim = dataDe(serial('H4'));
    eq(prim.getUTCDate(), 1, 'a primeira coluna de data é o dia 1º');
    eq(prim.getUTCMonth(), 11, 'do mês da escala (dezembro, no caso deste teste)');
    const ultimo = dataDe(serial(FM.colLetra(7 + 31) + '4'));
    eq(ultimo.getUTCDate(), 31, 'a última do mês é o dia 31');
    /* E para. Nenhuma data de outro mês depois do dia 31 — foi por
       isso que a escala de janeiro parecia errada ao abrir. */
    const depois = ws[FM.colLetra(7 + 31 + 1) + '4'];
    ok(!depois || typeof depois.v !== 'number',
      'e não há mais nenhuma data depois do último dia do mês');

    /* O painel congelado não é enfeite: sem ele, rolar até o dia 20
       esconde a matrícula e quem preenche passa a contar linhas. O
       SheetJS não escreve <pane> nenhum, então isto só existe porque o
       arquivo é reescrito depois — e é justamente o tipo de coisa que
       some num refactor sem ninguém notar. */
    const bytes = await E.finalizarXlsx(XLSX.write(wb, { bookType: 'xlsx', type: 'array' }),
      { paineis: { ESCALA: FM.CANTO_CONGELADO } });
    const buf = Buffer.from(await bytes.arrayBuffer());
    const saida = path.join(tmp, 'congelado.xlsx');
    fs.writeFileSync(saida, buf);
    /* O conteúdo vem comprimido, então procurar no arquivo cru não
       acha nada — é preciso descompactar para ver o XML. */
    const lerDoZip = (arq, dentro) => {
      const py = path.join(tmp, 'lerzip.py');
      fs.writeFileSync(py, `import zipfile,sys
with zipfile.ZipFile(${JSON.stringify(arq)}) as z:
    sys.stdout.write(z.read(${JSON.stringify(dentro)}).decode('utf-8', 'replace'))
`);
      return execFileSync('python3', ['-I', py], { stdio: 'pipe' }).toString();
    };
    const folha1 = lerDoZip(saida, 'xl/worksheets/sheet1.xml');
    ok(/<pane xSplit="7" ySplit="4" topLeftCell="H5"[^>]*state="frozen"/.test(folha1),
      'o arquivo sai com as sete colunas de identidade e as quatro linhas congeladas');
    ok(/fullCalcOnLoad="1"/.test(lerDoZip(saida, 'xl/workbook.xml')),
      'e marcado para recalcular ao abrir, para as fórmulas terem valor em qualquer leitor');

    /* Reescrever o zip à mão é onde se estraga um arquivo sem perceber:
       o Excel não ignora um <pane> fora de ordem, recusa o arquivo
       inteiro. Passar pelo LibreOffice é a prova de que ele abre. */
    const conv = path.join(tmp, 'abre');
    fs.mkdirSync(conv, { recursive: true });
    let abriu = true;
    try {
      execFileSync('soffice', ['--headless', '--norestore', '--convert-to', 'xlsx', '--outdir', conv, saida],
        { stdio: 'pipe', timeout: 180000 });
    } catch (_) { abriu = false; }
    ok(abriu && fs.existsSync(path.join(conv, 'congelado.xlsx')),
      'e continua sendo um .xlsx que abre, depois de reescrito');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('9. Matrícula: número e texto, os dois achando a pessoa');
  {
    /* O defeito que deixava a planilha sem saída.

       O cadastro devolve a matrícula como TEXTO, e era assim que ela ia
       para a aba BD. Quem digitava 254973 na escala — número, como se
       digita — não achava ninguém: o PROCV exato não casa número com
       texto. Quem digitava como texto achava o nome e quebrava a
       leitura no painel, que exige número na coluna A para reconhecer
       uma pessoa. Não existia forma certa de digitar, e a coluna
       CONFERIR não ajudava: o COUNTIF que ela usa é tolerante a tipo,
       então ela dizia que estava tudo bem enquanto o nome não vinha.

       Agora a BD grava número quando a matrícula é só dígitos, e a
       fórmula tenta a forma trocada se a primeira falhar. */
    const texto = [
      { mat: '254973', nome: 'EDERSON DA SILVA SANTOS', funcao: 'AUX RAMPA I', ch: 90, base: 'GRU' },
      { mat: '254968', nome: 'WELLINGTON BUSCARATTI', funcao: 'OPERADOR I', ch: 180, base: 'GRU' },
    ];
    const wb = FM.construir('enxuto', { ano: 2026, mes0: 11, base: 'GRU', efetivo: texto });
    eq(typeof wb.Sheets.BD.B2.v, 'number', 'a BD grava a matrícula como número, não como texto');

    const buf = preencherERecalcular(wb, [
      ['ESCALA', 'A6', '254973'], ['ESCALA', 'E6', 'datetime.time(6, 0)'],   // número: o jeito certo
      ['ESCALA', 'A7', "'254968'"], ['ESCALA', 'E7', 'datetime.time(6, 0)'], // texto, como vem de um colar
    ], 'matricula');
    const { lido } = await lerCom(buf, 'o modelo com matrículas digitadas');
    eq(cel(lido, 'ESCALA', 'B6'), 'EDERSON DA SILVA SANTOS',
      'digitada como NÚMERO, a matrícula traz a pessoa — era isto que não funcionava');
    eq(cel(lido, 'ESCALA', 'G6'), 90, 'com a carga horária junto');
    eq(cel(lido, 'ESCALA', 'B7'), 'WELLINGTON BUSCARATTI',
      'digitada como texto, também traz: a fórmula tenta a forma trocada');
    ok(/TEXTO/.test(String(cel(lido, 'ESCALA', 'AN7') || '')),
      'mas avisa, porque em texto o painel lê a linha como título de grupo');
    ok(!cel(lido, 'ESCALA', 'AN6'), 'e fica calada quando está certo');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('10. O resumo por dia: posições, folgas e quem fica no posto');
  {
    /* A pergunta que a planilha passou a responder: quantos vão estar
       no posto em cada dia. Sem isso, a escala só dizia quem folga, e
       era preciso contar linha por linha para saber o que sobrava. */
    const pos = (f, e, s, q) => Array.from({ length: q },
      () => ({ posicao: true, mat: null, funcao: f, entrada: e, saida: s, chPlanejada: 180 }));
    const wb = FM.construirLivre({ ano: 2026, mes0: 11, base: 'GRU', efetivo: EFETIVO, abas: [
      { nome: 'Rampa', titulo: 'Rampa', linhasFormula: 3, grupos: [
        { nome: 'AUX RAMPA I — 06:00 ÀS 12:00', pessoas: pos('AUX RAMPA I', '06:00', '12:00', 4) },
        { nome: 'AUX RAMPA I — 14:00 ÀS 20:00', pessoas: pos('AUX RAMPA I', '14:00', '20:00', 3) },
      ] },
    ] });
    /* Dia 1: duas folgas e umas férias no primeiro grupo, uma folga
       adicional no segundo. Dia 2: ninguém fora. */
    const buf = preencherERecalcular(wb, [
      ['Rampa', 'H6', "'F'"], ['Rampa', 'H7', "'F'"], ['Rampa', 'H8', "'L'"],
      ['Rampa', 'H15', "'FA'"],
      /* Uma matrícula de verdade, para o arquivo ser uma escala legível
         — sem nenhuma pessoa o motor recusa o arquivo inteiro e não dá
         para perguntar o que ele achou das linhas de resumo. */
      ['Rampa', 'A9', '1001'],
      /* E alguém nas linhas de sobra, DEPOIS do resumo da aba: é a
         única posição do arquivo em que um rótulo de resumo seria o
         último título visto pelo motor. */
      ['Rampa', 'A26', '1002'], ['Rampa', 'E26', 'datetime.time(6, 0)'],
    ], 'resumo');
    const { lido, model } = await lerCom(buf, 'o arquivo com resumo');

    const v = (ref) => cel(lido, 'Rampa', ref);
    eq(v('A10'), 'TOTAL DE POSIÇÕES', 'o resumo fecha o bloco do grupo');
    eq(v('H10'), 4, 'as quatro posições do grupo');
    eq(v('H11'), 2, 'duas folgas no dia 1º');
    eq(v('H12'), 1, 'e um só no posto — férias também tiram do posto');
    eq(v('I12'), 4, 'num dia sem ninguém fora, os quatro trabalham');
    eq(v('H19'), 1, 'a folga adicional do outro grupo conta como folga');
    eq(v('H20'), 2, 'sobrando dois no posto');
    eq(v('A22'), 'TOTAL DE POSIÇÕES · ABA INTEIRA', 'e a aba fecha com o total dela');
    eq(v('H22'), 7, 'somando as posições dos dois grupos');
    eq(v('H24'), 3, 'e quem fica no posto na aba inteira');

    /* A armadilha deste resumo: o motor lê qualquer texto na coluna A
       como título de grupo. Sem o prefixo TOTAL, estas três linhas
       viravam três grupos fantasmas e engoliam as pessoas abaixo. */
    const nomes = (model.sheets[0] ? model.sheets[0].blocks[0].groups : []).map((g) => g.name);
    /* A asserção é pela lista INTEIRA, não pela ausência de "TOTAL":
       procurar o que não deve estar lá passa de graça quando o rótulo
       muda de nome. O que tranca o comportamento é dizer quais grupos
       existem — e são os dois do dimensionamento, nenhum a mais. */
    eq(nomes.join(' | '), 'AUX RAMPA I — 06:00 ÀS 12:00 | SEM GRUPO — LINHAS PARA ACRESCENTAR GENTE',
      'e nenhuma linha de resumo virou grupo na leitura do painel');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('11. Cores: fim de semana, feriado e a linha de quem fica no posto');
  {
    /* Na tela, domingo é dourado, sábado é azul e feriado é vermelho —
       e é por essas cores que se lê uma escala de relance. No Excel
       eram 31 colunas iguais, e achar o domingo exigia conferir o
       cabeçalho coluna a coluna.

       Vão como formatação CONDICIONAL, e não como cor fixa de célula,
       porque cor fixa só existe em célula que existe: numa escala em
       branco a coluna do domingo é justamente a que não tem célula
       nenhuma. O SheetJS não escreve nem uma coisa nem outra, então
       isto só existe porque o arquivo é reescrito depois. */
    const pos = (q) => Array.from({ length: q },
      () => ({ posicao: true, mat: null, funcao: 'AUX RAMPA I', entrada: '06:00', saida: '12:00', chPlanejada: 180 }));
    const wb = FM.construirLivre({ ano: 2027, mes0: 0, base: 'GRU', efetivo: EFETIVO, abas: [
      { nome: 'Rampa', titulo: 'Rampa', linhasFormula: 0,
        grupos: [{ nome: 'AUX RAMPA I — 06:00 ÀS 12:00', pessoas: pos(4) }] },
    ] });
    const abasEsc = wb._abasEscala || [];
    const bytes = await E.finalizarXlsx(XLSX.write(wb, { bookType: 'xlsx', type: 'array' }), {
      paineis: Object.fromEntries(abasEsc.map((n) => [n, FM.CANTO_CONGELADO])),
      cores: FM.coresDoWorkbook(wb, abasEsc),
    });
    const arq = path.join(tmp, 'cores.xlsx');
    fs.writeFileSync(arq, Buffer.from(await bytes.arrayBuffer()));
    const lerZip = (dentro) => {
      const py = path.join(tmp, 'lz.py');
      fs.writeFileSync(py, `import zipfile,sys
with zipfile.ZipFile(${JSON.stringify(arq)}) as z:
    sys.stdout.write(z.read(${JSON.stringify(dentro)}).decode('utf-8','replace'))
`);
      return execFileSync('python3', ['-I', py], { stdio: 'pipe' }).toString();
    };
    const folha = lerZip('xl/worksheets/sheet1.xml');
    const estilos = lerZip('xl/styles.xml');

    ok(/<dxfs count="4">/.test(estilos),
      'o arquivo ganha as três cores da tela e o filete que separa os locais');
    ok(/<dxf><border><top style="thin"/.test(estilos),
      'o filete é só borda: convive com o fundo de sábado e domingo em vez de apagá-lo');
    ok(/FFFCE4C4/.test(estilos) && /FFD9E9F7/.test(estilos) && /FFF9D2D2/.test(estilos),
      'dourado para domingo, azul para sábado, vermelho para feriado');

    /* Janeiro de 2027 começa numa sexta: os domingos caem nos dias 3,
       10, 17, 24 e 31. Com a coluna GRUPO, o dia 1º passou a ser a H e
       os domingos caminharam uma casa: J, Q, X, AE e AL. */
    ok(/sqref="J5:J\d+ Q5:Q\d+ X5:X\d+ AE5:AE\d+ AL5:AL\d+"/.test(folha),
      'os cinco domingos de janeiro/2027 estão pintados, e só eles');
    ok(/sqref="I5:I\d+ P5:P\d+ W5:W\d+ AD5:AD\d+ AK5:AK\d+"/.test(folha),
      'e os cinco sábados');
    /* 1º de janeiro é feriado nacional e cai numa sexta: a coluna do
       dia 1º tem de sair vermelha, não sem cor. */
    ok(/sqref="H5:H\d+"/.test(folha), 'o feriado do dia 1º também ganha cor');

    /* A escala de cor da linha de quem fica no posto é relativa ao que
       o GRUPO pede: 4 de 4 é verde e 4 de 20 é vermelho. Uma escala
       pelo mínimo e máximo da própria linha pintaria os dois iguais. */
    ok(/type="colorScale"/.test(folha), 'a linha de quem fica no posto ganha escala de cor');

    /* E ganha ANTES do fundo de fim de semana.

       Quando duas regras alcançam a mesma célula e as duas mexem no
       preenchimento, o Excel aplica a de menor prioridade e descarta a
       outra. Com o fundo emitido primeiro, a coluna de sábado, domingo
       e feriado apagava o calor justamente nos dias em que ele mais
       importa: a linha ficava com buracos de três em três colunas. */
    const prioridades = [...folha.matchAll(/<cfRule type="(\w+)"[^>]*priority="(\d+)"/g)]
      .map((m) => ({ tipo: m[1], prio: Number(m[2]) }));
    const escala = prioridades.filter((x) => x.tipo === 'colorScale').map((x) => x.prio);
    const fundos = prioridades.filter((x) => x.tipo === 'expression').map((x) => x.prio);
    ok(escala.length && fundos.length && Math.max(...escala) < Math.min(...fundos),
      'a escala de calor tem prioridade sobre o fundo do fim de semana, e não o contrário'
      + ` (calor ${escala.join()}, fundo ${fundos.join()})`);
    ok(/<cfvo type="num" val="2"\/><cfvo type="num" val="3.2"\/><cfvo type="num" val="4"\/>/.test(folha),
      'com os cortes em metade, 80% e cheio das 4 posições do grupo');
    ok(/FFF8696B[\s\S]{0,80}FF63BE7B/.test(folha), 'do vermelho ao verde');

    /* Reescrever o zip à mão é onde se estraga um arquivo sem
       perceber: formatação condicional fora de ordem faz o Excel
       recusar o arquivo inteiro, não ignorar a tag. */
    const conv = path.join(tmp, 'abrecores');
    fs.mkdirSync(conv, { recursive: true });
    let abriu = true;
    try {
      execFileSync('soffice', ['--headless', '--norestore', '--convert-to', 'xlsx', '--outdir', conv, arq],
        { stdio: 'pipe', timeout: 180000 });
    } catch (_) { abriu = false; }
    ok(abriu && fs.existsSync(path.join(conv, 'cores.xlsx')),
      'e o arquivo continua abrindo depois de reescrito');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('12. Preenchido só com NOMES, o arquivo volta a ser lido');
  {
    /* O relato do usuário, inteiro: exportou as posições, preencheu as
       folgas e escreveu os nomes à mão, e a importação devolveu "achei
       os dias do mês na linha 4, mas nenhuma pessoa abaixo deles" — em
       todas as abas, sem nenhuma linha aproveitada.

       Escrever o nome é o caminho mais natural: é a coluna que a pessoa
       está lendo, e a coluna da matrícula sai vazia justamente porque a
       posição ainda não tem ninguém. Só que, no resto do mundo das
       escalas, nome com matrícula vazia significa TÍTULO DE GRUPO — e
       era isso que cada nome digitado virava.

       Este teste faz o caminho que o usuário fez, com LibreOffice no
       meio para que as fórmulas vivam de verdade. */
    const wb = FM.construirLivre({
      ano: 2027, mes0: 0, base: 'GRU', efetivo: EFETIVO, linhasFormula: 0,
      abas: [{ nome: 'Auxiliar de Rampa', grupos: [{ nome: 'AUX RAMPA I — 06:00 ÀS 12:00', pessoas: [
        { posicao: true, mat: null, funcao: 'AUX RAMPA I', entrada: '06:00', saida: '12:00', chPlanejada: 180 },
        { posicao: true, mat: null, funcao: 'AUX RAMPA I', entrada: '06:00', saida: '12:00', chPlanejada: 180 },
        { posicao: true, mat: null, funcao: 'AUX RAMPA I', entrada: '06:00', saida: '12:00', chPlanejada: 180 },
      ] }] }],
    });
    const buf = preencherERecalcular(wb, [
      ['Auxiliar de Rampa', 'B6', "'ANA PAULA SOUZA'"],      // nome à mão, sem matrícula
      ['Auxiliar de Rampa', 'H6', "'F'"], ['Auxiliar de Rampa', 'I6', "'F'"],
      ['Auxiliar de Rampa', 'B7', "'BRUNO LIMA COSTA'"],
      ['Auxiliar de Rampa', 'I7', "'FA'"],
      ['Auxiliar de Rampa', 'A8', '1003'],                   // e uma pela matrícula, como antes
    ], 'so-nomes');

    const { model } = await lerCom(buf, 'o arquivo preenchido só com nomes');
    const grupos = model.sheets[0] ? model.sheets[0].blocks[0].groups : [];
    const emps = grupos.flatMap((g) => g.emps);
    eq(emps.length, 3, 'as três linhas voltam como gente — era zero antes');
    eq(grupos.length, 1, 'e no mesmo grupo: nome digitado não vira título');
    eq((grupos[0] || {}).name, 'AUX RAMPA I — 06:00 ÀS 12:00',
      'o título do grupo continua sendo o do dimensionamento');

    const ana = emps.find((e) => e.name === 'ANA PAULA SOUZA');
    ok(ana && !ana.mat, 'quem foi escrito só pelo nome vem sem matrícula');
    ok(ana && ana.fixed[0] === 'F' && ana.fixed[1] === 'F', 'com as folgas que foram preenchidas');
    ok(ana && ana.entrada === '06:00', 'e com o horário da posição que ocupou');

    /* Sem matrícula não há como gravar colaborador nenhum, então a
       linha precisa ser RELATADA — é o que a importação lê para ir
       procurar essa pessoa no cadastro da base. */
    const semMat = (model.estrutura || []).filter((e) => e.tipo === 'sem-matricula');
    eq(semMat.length, 2, 'o painel relata as linhas sem matrícula');
    ok(semMat.every((e) => e.linha === 6 || e.linha === 7), 'dizendo em que linha cada uma está');

    const carla = emps.find((e) => Number(e.mat) === 1003);
    ok(carla && carla.name === 'CARLA MENDES',
      'e quem digitou a matrícula continua ganhando o nome pela fórmula');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('13. A coluna GRUPO, ao lado da função');
  {
    /* O local que o dimensionamento pede para a posição — TRIAGEM
       TÉRREO, INTERLINE, TPS3 — vinha escrito ao lado de cada bloco no
       arquivo de origem e não chegava à planilha. Agora é uma coluna,
       colada na função, porque as duas respondem à mesma pergunta: o
       que a pessoa faz, e onde.

       Acrescentar coluna no meio é o tipo de mudança que quebra em
       silêncio: todos os dias andam uma casa, o painel congelado muda
       de lugar e o motor, que procurava o dia 1º numa coluna fixa,
       deixaria de achar o mês. É isso que esta seção cobra. */
    const wb = FM.construirLivre({
      ano: 2027, mes0: 0, base: 'BEL', efetivo: EFETIVO, linhasFormula: 0,
      abas: [{ nome: 'Rampa', grupos: [{ nome: 'ASA — 19:00 ÀS 01:00', pessoas: [
        { posicao: true, mat: null, funcao: 'ASA', grupo: 'TRIAGEM - TERREO',
          entrada: '19:00', saida: '01:00', chPlanejada: 180 },
        { posicao: true, mat: null, funcao: 'ASA', grupo: 'INTERLINE',
          entrada: '19:00', saida: '01:00', chPlanejada: 180 },
      ] }] }],
    });
    const ws = wb.Sheets.Rampa;
    eq((ws.D4 || {}).v, 'GRUPO', 'a coluna nasce entre FUNÇÃO e ENTRADA');
    eq((ws.D6 || {}).v, 'TRIAGEM - TERREO', 'cada posição leva o seu local');
    eq((ws.D7 || {}).v, 'INTERLINE', 'inclusive quando é outro no mesmo horário');
    ok(typeof (ws.H4 || {}).v === 'number', 'e o mês agora começa na coluna H');

    /* A volta: o arquivo com a coluna nova continua sendo uma escala
       que o motor lê, com os dias no lugar certo. */
    const buf = preencherERecalcular(wb, [
      ['Rampa', 'A6', '1001'], ['Rampa', 'H6', "'F'"], ['Rampa', 'I6', "'F'"],
      ['Rampa', 'B7', "'BRUNO LIMA COSTA'"], ['Rampa', 'J7', "'F'"],
    ], 'grupo');
    const { lido, model } = await lerCom(buf, 'o arquivo com a coluna GRUPO');
    const emps = model.sheets[0].blocks[0].groups.flatMap((g) => g.emps);
    eq(emps.length, 2, 'as duas linhas continuam sendo gente');
    const ana = emps.find((e) => Number(e.mat) === 1001);
    ok(ana && ana.fixed[0] === 'F' && ana.fixed[1] === 'F',
      'as folgas dos dias 1 e 2 são lidas nas colunas novas');
    ok(ana && ana.entrada === '19:00', 'a entrada continua sendo achada, uma coluna adiante');
    const bruno = emps.find((e) => e.name === 'BRUNO LIMA COSTA');
    ok(bruno && bruno.fixed[2] === 'F', 'e a folga de quem foi escrito só pelo nome também');
    eq(cel(lido, 'Rampa', 'D6'), 'TRIAGEM - TERREO', 'o local sobrevive ao recálculo');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('14. A aba RESUMO: gente no posto por local e por dia');
  {
    /* O detalhe por local vinha de graça enquanto cada local era um
       bloco na escala — ao preço de encher a aba de moldura: para 662
       posições, mais linha de total do que linha de posição. O resumo
       devolve o detalhe num lugar onde ele cabe: uma tela que responde
       "quantos tenho na CONEXÃO HOT no dia 12?".

       Tudo por fórmula, porque a planilha é preenchida à mão: um
       resumo de números fixos estaria errado na primeira folga
       digitada. */
    const pos = (local, ent, sai, q) => Array.from({ length: q }, () => ({
      posicao: true, mat: null, funcao: 'ASA', grupo: local,
      entrada: ent, saida: sai, chPlanejada: 180 }));
    const wb = FM.construirLivre({
      ano: 2027, mes0: 0, base: 'GRU', efetivo: EFETIVO, linhasFormula: 0,
      abas: [{ nome: 'Rampa', titulo: 'Rampa', grupos: [
        { nome: 'ASA — 00:00 ÀS 06:00 · 5 posições em 2 locais', pessoas: [
          ...pos('BOLSÃO DE CARGA', '00:00', '06:00', 2),
          ...pos('TRIAGEM - LOCAL L1 / L2', '00:00', '06:00', 3),
        ] },
        { nome: 'ASA — 19:00 ÀS 01:00 · 2 posições', pessoas: pos('CONEXÃO HOT', '19:00', '01:00', 2) },
      ] }],
    });

    const rs = wb.Sheets.RESUMO;
    ok(rs, 'o arquivo ganha a aba RESUMO');
    eq((rs.A4 || {}).v, 'ABA', 'com a tabela começando na linha 4');
    eq((rs.C5 || {}).v, 'BOLSÃO DE CARGA', 'uma linha por local');
    eq((rs.C6 || {}).v, 'TRIAGEM - LOCAL L1 / L2', 'na ordem em que a escala os desenha');
    eq((rs.C7 || {}).v, 'CONEXÃO HOT', 'inclusive os de outro horário');
    eq((rs.B7 || {}).v, '19:00 às 01:00', 'com o horário ao lado, que é o que dá sentido ao local');
    eq((rs.D5 || {}).v, 2, 'e quantas posições o local tem');
    ok(/TOTAL — Rampa/.test(String((rs.C8 || {}).v || '')), 'depois dos locais, o total da aba');

    /* A conta tem de ser a MESMA da linha TOTAL TRABALHANDO da escala.
       Dois números para a mesma pergunta seria pior do que nenhum. */
    ok(/^2-SUMPRODUCT\(COUNTIF\('Rampa'!H\d+:H\d+,\{"F";"FA";"L";"K";"AF";"CH"\}\)\)$/
      .test(String((rs.E5 || {}).f || '')),
      'a conta do dia é posições menos quem não está no posto: ' + ((rs.E5 || {}).f || '(vazio)'));
    ok(/^SUM\(E5:E7\)$/.test(String((rs.E8 || {}).f || '')),
      'e o total da aba soma as próprias linhas, em vez de recontar');

    const freeze = rs['!freeze'] || {};
    eq(freeze.xSplit, 4, 'o painel congela as quatro colunas de identidade, não as sete da escala');

    /* E o número tem de bater de verdade, com fórmula viva. */
    const buf = preencherERecalcular(wb, [
      ['Rampa', 'H6', "'F'"], ['Rampa', 'H7', "'F'"],   // os dois do bolsão folgam no dia 1
      ['Rampa', 'I8', "'L'"],                            // um da triagem, de férias no dia 2
    ], 'resumo');
    const lido = XLSX.read(buf, { type: 'buffer' });
    const v = (ref) => (lido.Sheets.RESUMO[ref] || {}).v;
    eq(v('E5'), 0, 'no dia em que os dois do bolsão folgam, o bolsão fica zerado');
    eq(v('F6'), 2, 'férias também tiram do posto: a triagem cai de 3 para 2');
    eq(v('E8'), 5, 'o total da aba acompanha: 0 + 3 + 2');
    eq(v('F8'), 6, 'e no dia seguinte, 2 + 2 + 2');
  }

  // ═══════════════════════════════════════════════════════════════════
  sec('15. CONFERIR acusa a ilha: dia trabalhado sozinho entre duas folgas');
  {
    /* O relato veio com um print: sábado de folga, domingo trabalhado,
       segunda de folga — cinco pessoas do mesmo turno no mesmo desenho.
       O dia espremido é o que mais vira atestado, e some do fim de
       semana, que já é onde há menos gente no posto.

       O motor passou a evitar o desenho ao gerar, mas a planilha é
       preenchida à mão e circula fora do painel. Por isso a conta está
       na própria célula: SUMPRODUCT varre as três janelas deslizantes
       (folga · trabalhado · folga) de uma vez, e a segunda conta filtra
       pelo cabeçalho do dia do meio, que já traz SÁB e DOM.

       Aqui o teste vale pelo RECÁLCULO: o openpyxl apaga o valor em
       cache e o LibreOffice é obrigado a calcular. Se a fórmula tiver
       erro de sintaxe ou de faixa, o resultado não bate. */
    const wb = FM.construir("grupos", { ano: 2027, mes0: 0, base: "GRU", efetivo: EFETIVO });
    // Janeiro/2027 começa numa sexta, então H = dia 1 e a coluna do dia
    // d é H+(d-1). Linhas de gente começam na 6.
    const colDia = (d) => XLSX.utils.encode_col(7 + d - 1);
    const linha = (lin, mat, dias) => {
      const e = [['ESCALA', `A${lin}`, String(mat)], ['ESCALA', `E${lin}`, 'datetime.time(6, 0)']];
      for (const d of dias) e.push(['ESCALA', `${colDia(d)}${lin}`, '"F"']);
      return e;
    };
    const buf = preencherERecalcular(wb, [
      ...linha(6, 1001, [23, 25]),        // sáb 23 · DOM 24 espremido · seg 25
      ...linha(7, 1002, [13, 15]),        // qua 13 · qui 14 espremida · sex 15
      ...linha(8, 1003, [9, 10, 17, 24]), // par colado e folgas espalhadas: nenhuma ilha
      ...linha(9, 1001, [2, 4, 16, 23]),  // sáb 2 · DOM 3 espremido · seg 4
      /* O segundo desenho do print, e o que separa a fórmula certa da
         quase-certa: a folga que ABRE a ilha cai na sexta, dia de semana,
         e quem está espremido é o SÁBADO. Uma fórmula que olhasse o dia
         da primeira folga em vez do dia do meio acusaria a ilha, mas sem
         o agravante — e passaria por boa. */
      ...linha(10, 1002, [8, 10, 17, 24]), // sex 8 · SÁB 9 espremido · dom 10
    ], 'ilhas');
    const rec = XLSX.read(new Uint8Array(buf), { type: 'array' });
    const conf = (lin) => ((rec.Sheets.ESCALA[`AN${lin}`] || {}).v ?? null);

    ok(/fim de semana/.test(String(conf(6))),
      'folga no sábado e na segunda, com o domingo trabalhado, é acusada como ilha de fim de semana'
      + ` (veio ${JSON.stringify(conf(6))})`);
    ok(/sozinho/.test(String(conf(7))) && !/fim de semana/.test(String(conf(7))),
      'a do meio da semana também é acusada, sem o agravante do fim de semana'
      + ` (veio ${JSON.stringify(conf(7))})`);
    eq(conf(8), '', 'folgas coladas ou espalhadas não são ilha — não há dia espremido');
    ok(/fim de semana/.test(String(conf(9))),
      'e a varredura pega o começo do mês, não só o meio' + ` (veio ${JSON.stringify(conf(9))})`);
    ok(/fim de semana/.test(String(conf(10))),
      'sexta e domingo de folga, com o SÁBADO espremido, também é ilha de fim de semana'
      + ' — o que conta é o dia do meio, não o da primeira folga'
      + ` (veio ${JSON.stringify(conf(10))})`);
  }

  limpar();
  console.log('');
  if (fail) { console.log(`\x1b[31m✗ ${fail} falha(s) de ${pass + fail}\x1b[0m`); process.exit(1); }
  console.log(`\x1b[32m✓ ${pass} verificações passaram\x1b[0m`);
})().catch((e) => { console.error(e); process.exit(1); });
