/* =====================================================================
   teste-nome-dourado.js — a marcação da folga conjugada pela cor do nome

   A operação marca quem recebe a folga conjugada PINTANDO o nome na
   planilha. Não é uma coluna com X: é o fundo dourado da célula do nome,
   e foi assim que o cliente mostrou a regra.

   Conferido nos arquivos reais: há base em que a coluna FOLGA AGRUPADA
   está preenchida com 1 e 0, e há aba em que ela está zerada e a
   marcação vive só na cor. As duas precisam funcionar, nesta ordem — a
   coluna, quando diz algo; a cor, quando a coluna cala.

   A cor NÃO é comparada contra um dourado fixo. Seria um palpite (há
   tons, gradiente, tema claro e escuro), e um palpite errado marcaria
   gente demais ou gente nenhuma. Dentro de cada aba, o preenchimento
   mais comum entre os nomes é o normal, e quem foge dele está marcado.

   Este arquivo monta .xlsx de verdade, byte a byte, porque a marcação
   mora no XML de estilos — um modelo de mentira em memória não provaria
   nada sobre a leitura do arquivo.

   Rodar:  node testes/teste-nome-dourado.js
   ===================================================================== */

'use strict';

const path = require('path');
const E = require(path.join(__dirname, '..', 'js', 'folgas-engine.js'));

let pass = 0, fail = 0;
const falhas = [];
const ok = (c, m) => { if (c) pass++; else { fail++; falhas.push(m); console.log('   \x1b[31m✗\x1b[0m ' + m); } };
const eq = (a, b, m) => ok(a === b, m + '  (esperado ' + JSON.stringify(b) + ', veio ' + JSON.stringify(a) + ')');
const sec = (t) => console.log('\n\x1b[36m── ' + t + '\x1b[0m');

/* ---------------------------------------------------------------
   Um .xlsx mínimo, montado à mão.

   Só o que a leitura precisa: uma aba com a linha de datas, os nomes na
   coluna B e, opcionalmente, a coluna FOLGA CONJUGADA. O estilo 1 é o
   dourado; o 0 é sem preenchimento.
   --------------------------------------------------------------- */
const STYLES = `<?xml version="1.0" encoding="UTF-8"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="3">
  <fill><patternFill patternType="none"/></fill>
  <fill><patternFill patternType="gray125"/></fill>
  <fill><patternFill patternType="solid"><fgColor rgb="FFD4AF37"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="2">
  <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
  <xf numFmtId="0" fontId="0" fillId="2" borderId="0" xfId="0" applyFill="1"/>
</cellXfs>
</styleSheet>`;

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const colName = (n) => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };

/* `pessoas`: [{ mat, nome, dourado, coluna }]  ·  coluna: valor da
   FOLGA CONJUGADA, ou null para deixar a coluna fora da planilha. */
function montarAba(pessoas, { comColuna, ano = 2027, mes0 = 0, dias = 31 }) {
  const linhas = [];
  const cel = (c, r, v, estilo, numero) => {
    const ref = colName(c) + r;
    const s = estilo ? ' s="' + estilo + '"' : '';
    if (v === null || v === undefined || v === '') return '';
    return numero
      ? `<c r="${ref}"${s}><v>${v}</v></c>`
      : `<c r="${ref}"${s} t="inlineStr"><is><t>${esc(v)}</t></is></c>`;
  };

  // Linha 2: cabeçalhos e os dias do mês a partir da coluna C.
  let l2 = cel(1, 2, 'MATRÍCULA') + cel(2, 2, 'NOME');
  for (let d = 0; d < dias; d++) {
    const serial = Math.round((Date.UTC(ano, mes0, d + 1) - Date.UTC(1899, 11, 30)) / 86400000);
    l2 += cel(3 + d, 2, serial, null, true);
  }
  const colConj = 3 + dias + 1;
  /* O cabeçalho da coluna fica na linha ACIMA das datas, como nos
     arquivos da operação — é ali que o leitor procura. */
  if (comColuna) linhas.push(`<row r="1">${cel(colConj, 1, 'FOLGA CONJUGADA')}</row>`);
  linhas.push(`<row r="2">${l2}</row>`);

  pessoas.forEach((p, i) => {
    const r = 3 + i;
    let xml = cel(1, r, p.mat, null, true) + cel(2, r, p.nome, p.dourado ? 1 : 0);
    if (comColuna && p.coluna != null) xml += cel(colConj, r, p.coluna);
    linhas.push(`<row r="${r}">${xml}</row>`);
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetData>${linhas.join('')}</sheetData></worksheet>`;
}

async function montarArquivo(abas, opcoes = {}) {
  const enc = new TextEncoder();
  const nomes = Object.keys(abas);
  const files = [
    { name: '[Content_Types].xml', data: enc.encode(`<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
${nomes.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`) },
    { name: '_rels/.rels', data: enc.encode(`<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`) },
    { name: 'xl/workbook.xml', data: enc.encode(`<?xml version="1.0" encoding="UTF-8"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
 xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets>${nomes.map((n, i) => `<sheet name="${esc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`) },
    { name: 'xl/_rels/workbook.xml.rels', data: enc.encode(`<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
${nomes.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}
<Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`) },
    { name: 'xl/styles.xml', data: enc.encode(opcoes.styles || STYLES) },
  ];
  nomes.forEach((n, i) => files.push({ name: `xl/worksheets/sheet${i + 1}.xml`, data: enc.encode(abas[n]) }));

  const zip = await E.writeZip(files);
  const bytes = zip instanceof Uint8Array ? zip : new Uint8Array(await zip.arrayBuffer());
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

const gente = (m) => m.sheets.flatMap((s) => s.blocks.flatMap((b) => b.groups.flatMap((g) => g.emps)));

/* ===================================================================== */

(async () => {

sec('1. O arquivo de teste é lido');
{
  const pessoas = [
    { mat: 161010, nome: 'ANA DOURADA', dourado: true },
    { mat: 161020, nome: 'BRUNO BRANCO', dourado: false },
    { mat: 161030, nome: 'CARLA DOURADA', dourado: true },
    { mat: 161040, nome: 'DAVI BRANCO', dourado: false },
  ];
  const buf = await montarArquivo({ ESCALA: montarAba(pessoas, { comColuna: false }) });
  const m = E.buildModel(await E.loadWorkbook(buf));
  eq(gente(m).length, 4, 'as quatro pessoas são lidas do arquivo montado à mão');
  eq(m.month.days, 31, 'e o mês tem os 31 dias que a linha de datas diz');
}

sec('2. Sem coluna, manda a cor do nome');
{
  const pessoas = [
    { mat: 161010, nome: 'ANA DOURADA', dourado: true },
    { mat: 161020, nome: 'BRUNO BRANCO', dourado: false },
    { mat: 161030, nome: 'CARLA DOURADA', dourado: true },
    { mat: 161040, nome: 'DAVI BRANCO', dourado: false },
    { mat: 161050, nome: 'ELI BRANCO', dourado: false },
  ];
  const buf = await montarArquivo({ ESCALA: montarAba(pessoas, { comColuna: false }) });
  const m = E.buildModel(await E.loadWorkbook(buf));
  const g = gente(m);
  eq(m.sheets[0].marcacao, 'cor', 'a aba é reconhecida como marcada pela cor');
  const dourados = g.filter((e) => e.gold).map((e) => e.name);
  eq(dourados.length, 2, 'dois nomes pintados, dois marcados');
  ok(dourados.every((n) => /DOURADA/.test(n)), 'e são exatamente os pintados · ' + dourados.join(', '));
  ok(g.filter((e) => !e.gold).every((e) => /BRANCO/.test(e.name)), 'os de fundo branco ficam de fora');
}

sec('3. A cor não é um dourado fixo: é o que foge do comum');
{
  /* Mesma planilha, outra paleta. Se a leitura procurasse um dourado
     específico, esta aba sairia sem ninguém marcado — e o cliente que
     usa outro tom ficaria sem a regra, sem aviso nenhum. */
  const outroTom = STYLES.replace('FFD4AF37', 'FF8FBC8F');   // verde, nada de dourado
  const pessoas = [
    { mat: 162010, nome: 'FABIO MARCADO', dourado: true },
    { mat: 162020, nome: 'GI NORMAL', dourado: false },
    { mat: 162030, nome: 'HUGO NORMAL', dourado: false },
  ];
  const buf = await montarArquivo({ ESCALA: montarAba(pessoas, { comColuna: false }) }, { styles: outroTom });
  const g = gente(E.buildModel(await E.loadWorkbook(buf)));
  eq(g.filter((e) => e.gold).length, 1, 'com outra cor, continua marcando um');
  eq(g.find((e) => e.gold).name, 'FABIO MARCADO', 'e é o certo');
}

sec('4. Ninguém pintado: ninguém marcado');
{
  const pessoas = [
    { mat: 163010, nome: 'IGOR', dourado: false },
    { mat: 163020, nome: 'JOANA', dourado: false },
    { mat: 163030, nome: 'KAIO', dourado: false },
  ];
  const buf = await montarArquivo({ ESCALA: montarAba(pessoas, { comColuna: false }) });
  const m = E.buildModel(await E.loadWorkbook(buf));
  eq(m.sheets[0].marcacao, 'nenhuma', 'a aba é reconhecida como sem marcação');
  eq(gente(m).filter((e) => e.gold).length, 0,
    'e ninguém é marcado — aba sem nome pintado é aba sem ninguém escolhido');
}

sec('5. A coluna manda quando diz algo');
{
  /* A coluna é explícita; a cor é inferência. Onde as duas existem e
     discordam, vence o que foi escrito de propósito. */
  const pessoas = [
    { mat: 164010, nome: 'LIA PINTADA', dourado: true, coluna: '' },
    { mat: 164020, nome: 'MARCO DA COLUNA', dourado: false, coluna: 'X' },
    { mat: 164030, nome: 'NINA NADA', dourado: false, coluna: '' },
  ];
  const buf = await montarArquivo({ ESCALA: montarAba(pessoas, { comColuna: true }) });
  const m = E.buildModel(await E.loadWorkbook(buf));
  eq(m.sheets[0].marcacao, 'coluna', 'a aba é reconhecida como marcada pela coluna');
  const marcados = gente(m).filter((e) => e.gold).map((e) => e.name);
  eq(marcados.join(','), 'MARCO DA COLUNA',
    'quem tem X na coluna é marcado, e a cor não desempata por cima dela');
}

sec('6. Cada aba decide sozinha');
{
  /* Uma base pode ter a coluna preenchida na rampa e a marcação só na
     cor no checkin. Decidir pelo arquivo inteiro faria uma das duas ser
     ignorada, e sem nada na tela dizendo por quê. */
  const comColuna = [
    { mat: 165010, nome: 'PEDRO COLUNA', dourado: false, coluna: '1' },
    { mat: 165020, nome: 'QUEZIA', dourado: false, coluna: '0' },
  ];
  const comCor = [
    { mat: 166010, nome: 'RUI PINTADO', dourado: true },
    { mat: 166020, nome: 'SARA', dourado: false },
  ];
  const buf = await montarArquivo({
    RAMPA: montarAba(comColuna, { comColuna: true }),
    CHECKIN: montarAba(comCor, { comColuna: false }),
  });
  const m = E.buildModel(await E.loadWorkbook(buf));
  const porAba = Object.fromEntries(m.sheets.map((s) => [s.name, s.marcacao]));
  eq(porAba.RAMPA, 'coluna', 'a aba com coluna decide pela coluna');
  eq(porAba.CHECKIN, 'cor', 'e a aba sem coluna decide pela cor');
  const marcados = gente(m).filter((e) => e.gold).map((e) => e.name).sort();
  eq(marcados.join(','), 'PEDRO COLUNA,RUI PINTADO', 'e cada uma entrega o seu marcado');
}

sec('7. A marcação chega até a folga conjugada');
{
  /* O fim da linha: o nome pintado na planilha vira par de folgas na
     escala. Sem este passo, tudo o que está acima é leitura sem efeito. */
  const pessoas = Array.from({ length: 10 }, (_, i) => ({
    mat: 167000 + i, nome: 'COLAB ' + i, dourado: i < 5,
  }));
  const buf = await montarArquivo({ ESCALA: montarAba(pessoas, { comColuna: false, mes0: 0 }) });
  const m = E.buildModel(await E.loadWorkbook(buf));
  const st = Object.assign(E.defaultSettings(), { regime: '5x2', conjugada: true });
  E.generate(m, st);
  const g = gente(m);
  const temPar = (e) => {
    let seq = 0, mx = 0;
    for (let d = 0; d < m.month.days; d++) {
      const k = E.kind(E.eff(e, d), st);
      if (k === 'offC' || k === 'offX') { seq++; if (seq > mx) mx = seq; } else seq = 0;
    }
    return mx >= 2;
  };
  const comPar = g.filter(temPar);
  eq(comPar.length, 5, 'os cinco nomes pintados recebem a folga conjugada');
  ok(comPar.every((e) => e.gold), 'e nenhum dos brancos recebe');
  eq(E.contagemConjugada(m, st).naVez, 5, 'a contagem da tela bate com os pintados');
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

})();
