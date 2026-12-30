/* ===== Gerador de Folgas — motor (leitura xlsx, regras, solver, escrita) ===== */
(function (root) {
  'use strict';

  /* ---------- ZIP ---------- */
  async function pipe(u8, stream) {
    const s = new Blob([u8]).stream().pipeThrough(stream);
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  const inflateRaw = (u8) => pipe(u8, new DecompressionStream('deflate-raw'));
  const deflateRaw = (u8) => pipe(u8, new CompressionStream('deflate-raw'));

  let CRC_T = null;
  function crc32(u8) {
    if (!CRC_T) {
      CRC_T = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        CRC_T[n] = c >>> 0;
      }
    }
    let c = 0xffffffff;
    for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function readZip(buf) {
    const u8 = new Uint8Array(buf);
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('Arquivo não é um .xlsx válido (zip não encontrado).');
    const count = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const dec = new TextDecoder();
    const entries = [];
    for (let n = 0; n < count; n++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('Zip corrompido.');
      const method = dv.getUint16(p + 10, true);
      const time = dv.getUint16(p + 12, true), date = dv.getUint16(p + 14, true);
      const crc = dv.getUint32(p + 16, true);
      const csize = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true);
      const nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
      const lho = dv.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
      p += 46 + nlen + elen + clen;
      const ln = dv.getUint16(lho + 26, true), le = dv.getUint16(lho + 28, true);
      const start = lho + 30 + ln + le;
      entries.push({ name, method, time, date, crc, csize, usize, raw: u8.subarray(start, start + csize) });
    }
    return entries;
  }

  async function entryBytes(e) {
    if (e.method === 0) return e.raw;
    if (e.method === 8) return inflateRaw(e.raw);
    throw new Error('Compressão não suportada: ' + e.method);
  }

  async function writeZip(entries) {
    const enc = new TextEncoder();
    const parts = [], central = [];
    let off = 0;
    for (const e of entries) {
      let { method, crc, csize, usize, raw } = e;
      if (e.data) {
        crc = crc32(e.data); usize = e.data.length;
        raw = await deflateRaw(e.data); csize = raw.length; method = 8;
      }
      const name = enc.encode(e.name);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0, true);
      lh.setUint16(8, method, true); lh.setUint16(10, e.time || 0, true); lh.setUint16(12, e.date || 0x21, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, csize, true); lh.setUint32(22, usize, true);
      lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, raw);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true);
      ch.setUint16(8, 0, true); ch.setUint16(10, method, true); ch.setUint16(12, e.time || 0, true);
      ch.setUint16(14, e.date || 0x21, true); ch.setUint32(16, crc, true); ch.setUint32(20, csize, true);
      ch.setUint32(24, usize, true); ch.setUint16(28, name.length, true);
      ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), name);
      off += 30 + name.length + raw.length;
    }
    const cdSize = central.reduce((a, b) => a + b.length, 0);
    const eo = new DataView(new ArrayBuffer(22));
    eo.setUint32(0, 0x06054b50, true);
    eo.setUint16(8, entries.length, true); eo.setUint16(10, entries.length, true);
    eo.setUint32(12, cdSize, true); eo.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(eo.buffer)],
      { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /* ---------- XML helpers ---------- */
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  const unesc = (s) => s.replace(/&(#x[0-9a-fA-F]+|#\d+|\w+);/g, (m, e) =>
    e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENT[e] ?? m));
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function attr(tag, name) {
    const m = tag.match(new RegExp('(?:^|\\s)' + name + '="([^"]*)"'));
    return m ? unesc(m[1]) : null;
  }
  function colIdx(letters) { let n = 0; for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64); return n; }
  function colName(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function splitRef(ref) { const m = ref.match(/^([A-Z]+)(\d+)$/); return m ? { c: colIdx(m[1]), r: +m[2] } : null; }
  function textOf(xml) {
    xml = xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '');
    let out = '';
    const re = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g; let m;
    while ((m = re.exec(xml))) out += unesc(m[1]);
    return out;
  }
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, '');

  function parseSST(xml) {
    const out = []; const re = /<si>([\s\S]*?)<\/si>|<si\/>/g; let m;
    while ((m = re.exec(xml))) out.push(m[1] ? textOf(m[1]) : '');
    return out;
  }

  /* As cores das células, por índice de estilo.

     O .xlsx guarda em cada célula um índice (s="12") que aponta para
     cellXfs, que aponta para um fill, que tem a cor. Três saltos. Vale
     a pena porque é assim que a operação marca quem recebe a folga
     conjugada: pintando o nome de dourado na planilha, não digitando X
     numa coluna. Ler só a coluna deixaria a marcação de fora. */
  function fillsPorEstilo(xmlEstilos) {
    if (!xmlEstilos) return [];
    const i = xmlEstilos.indexOf('<fills'), j = xmlEstilos.indexOf('</fills>');
    const fills = (i < 0 || j < 0) ? [] :
      [...xmlEstilos.slice(i, j).matchAll(/<fill\b[^>]*?(?:\/>|>[\s\S]*?<\/fill>)/g)].map((m) => m[0]);
    const a = xmlEstilos.indexOf('<cellXfs'), b = xmlEstilos.indexOf('</cellXfs>');
    if (a < 0 || b < 0) return [];
    const xfs = [...xmlEstilos.slice(a, b).matchAll(/<xf\b[^>]*?(?:\/>|>[\s\S]*?<\/xf>)/g)].map((m) => m[0]);
    return xfs.map((xf) => {
      const fid = Number((xf.match(/fillId="(\d+)"/) || [])[1] || 0);
      const f = fills[fid] || '';
      /* A assinatura é o texto do preenchimento, não uma cor resolvida:
         tema, tonalidade e RGB entram todos. Não é preciso saber QUE
         cor é — basta saber que é diferente da dos outros nomes. */
      if (/patternType="none"/.test(f) || !f) return '';
      return f.replace(/\s+/g, '');
    });
  }

  function parseSheet(xml, sst, estilos) {
    const cells = new Map();
    const a = xml.indexOf('<sheetData'); const b = xml.lastIndexOf('</sheetData>');
    if (a < 0 || b < 0) return cells;
    const data = xml.slice(a, b);
    const re = /<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g; let m;
    while ((m = re.exec(data))) {
      const at = m[1], body = m[2] || '';
      const ref = attr(at, 'r'); if (!ref) continue;
      const t = attr(at, 't');
      let v = null;
      const vm = body.match(/<v>([\s\S]*?)<\/v>/);
      if (t === 's') v = vm ? sst[+vm[1]] ?? '' : null;
      else if (t === 'inlineStr') v = textOf(body);
      else if (t === 'str') v = vm ? unesc(vm[1]) : '';
      else if (t === 'b') v = vm ? vm[1] === '1' : null;
      else if (t === 'e') v = vm ? '#ERR' : null;
      else v = vm ? Number(vm[1]) : null;
      if (estilos) {
        const si = attr(at, 's');
        if (si != null && si !== '') estilos.set(ref, Number(si));
      }
      if (v === null || v === '') continue;
      cells.set(ref, v);
    }
    return cells;
  }

  async function loadWorkbook(buf) {
    const entries = readZip(buf);
    const byName = new Map(entries.map((e) => [e.name, e]));
    const txt = async (n) => { const e = byName.get(n); return e ? new TextDecoder().decode(await entryBytes(e)) : null; };
    const wbXml = await txt('xl/workbook.xml');
    if (!wbXml) throw new Error('Não encontrei xl/workbook.xml — o arquivo precisa ser .xlsx.');
    const rels = await txt('xl/_rels/workbook.xml.rels');
    const relMap = {};
    for (const m of rels.matchAll(/<Relationship\s[^>]*>/g)) {
      const id = attr(m[0], 'Id'); let tgt = attr(m[0], 'Target');
      tgt = tgt.startsWith('/') ? tgt.slice(1) : 'xl/' + tgt.replace(/^\.\//, '');
      relMap[id] = tgt;
    }
    const fillsXf = fillsPorEstilo(await txt('xl/styles.xml'));
    const sstXml = await txt('xl/sharedStrings.xml');
    const sst = sstXml ? parseSST(sstXml) : [];
    const sheets = [];
    for (const m of wbXml.matchAll(/<sheet\s[^>]*>/g)) {
      const name = attr(m[0], 'name'); const state = attr(m[0], 'state') || 'visible';
      const rid = attr(m[0], 'r:id'); const path = relMap[rid];
      sheets.push({ name, state, path });
    }
    for (const s of sheets) {
      if (s.state !== 'visible' || !byName.has(s.path)) { s.cells = new Map(); continue; }
      s.estilos = new Map();
      s.cells = parseSheet(await txt(s.path), sst, s.estilos);
    }
    // `date1904` muda o significado de toda data do arquivo (ver serialToDate).
    const date1904 = /<workbookPr[^>]*date1904="(1|true)"/.test(wbXml);
    return { entries, byName, sheets, wbXml, date1904, fillsXf };
  }

  /* ---------- Modelo ---------- */
  const DOW = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  /* O Excel tem DOIS calendários, e a diferença entre eles é de 1462 dias.

     O comum conta a partir de 30/12/1899. O outro, herdado do Excel de Mac,
     conta a partir de 01/01/1904 e fica marcado no arquivo com
     `date1904="1"` em workbook.xml. O mesmo número quer dizer datas com
     quatro anos de diferença: o serial 44895 é 30/11/2022 num calendário e
     01/12/2026 no outro.

     Ler tudo como 1900 fazia uma escala de dezembro/2026 aparecer como
     dezembro/2022 — e, pior, com o dia 31 caindo fora do mês, porque o
     dezembro de 2022 começa num dia da semana diferente. O arquivo estava
     certo; a leitura é que ignorava o calendário dele. */
  const DESLOC_1904 = 1462;
  function serialToDate(n, d1904) { return new Date(Math.round((n + (d1904 ? DESLOC_1904 : 0) - 25569) * 86400000)); }
  const isSerial = (v) => typeof v === 'number' && Number.isInteger(v) && v > 40000 && v < 60000;
  const clean = (v) => (v === null || v === undefined ? '' : String(v).trim().toUpperCase());

  /* Por que uma aba foi descartada.

     A leitura tem quatro peneiras — aba visível, linha com os dias do mês,
     mês completo, matrículas abaixo — e todas descartavam em silêncio. No
     fim sobrava "Nenhuma aba de escala encontrada", que diz o que faltou
     mas não o que havia no lugar. Estas funções olham o arquivo com os
     olhos de quem vai consertá-lo: dizem a linha, a coluna e o que está lá.

     Só aparece na tela quando nenhuma aba passou — arquivo bom não ganha
     relatório de erro. */

  const soDigitos = (v) => typeof v === 'string' && /^\d{3,}$/.test(v.trim());
  // "01/10/2026", "1/10", "01-10-2026" — data escrita como texto.
  const dataTexto = (v) => typeof v === 'string' && /^\s*\d{1,2}[\/\-.]\d{1,2}([\/\-.]\d{2,4})?\s*$/.test(v);
  const diaSolto = (v) => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 31;

  function listarDias(ns) {
    if (ns.length <= 6) return ns.join(', ');
    return ns.slice(0, 6).join(', ') + ' e mais ' + (ns.length - 6);
  }
  // "1 linha tem" / "14 linhas têm" — a mensagem é lida por gente, e
  // "14 linha(s) têm" num aviso de erro parece rascunho.
  const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);

  /* Não achei a linha de datas: procuro o que o arquivo tem no lugar dela. */
  function pistaDeDatas(get, maxRow, maxCol) {
    let melhorSerial = { r: 0, n: 0 }, melhorTexto = { r: 0, n: 0 }, melhorSolto = { r: 0, n: 0 };
    const ate = Math.min(maxCol, 90);
    for (let r = 1; r <= Math.min(maxRow, 200); r++) {
      let s = 0, t = 0, d = 0;
      for (let c = 3; c <= ate; c++) {
        const v = get(r, c);
        if (isSerial(v)) s++;
        else if (dataTexto(v)) t++;
        else if (diaSolto(v)) d++;
      }
      if (s > melhorSerial.n) melhorSerial = { r, n: s };
      if (t > melhorTexto.n) melhorTexto = { r, n: t };
      if (d > melhorSolto.n) melhorSolto = { r, n: d };
    }
    if (melhorTexto.n >= 20) {
      return `Na linha ${melhorTexto.r} os dias estão como texto (ex.: "01/10/2026"). `
        + 'Selecione essa linha no Excel e formate como Data — o painel precisa de datas de verdade, não do texto.';
    }
    if (melhorSolto.n >= 20) {
      return `Na linha ${melhorSolto.r} os dias são números soltos (1, 2, 3…), sem mês nem ano. `
        + 'A linha precisa ter a data completa de cada dia.';
    }
    if (melhorSerial.n > 0) {
      return `A linha com mais datas é a ${melhorSerial.r}, com ${melhorSerial.n} — preciso de pelo menos 28, `
        + 'uma por dia do mês, a partir da coluna C.';
    }
    return 'Não há nenhuma data da coluna C em diante. É esta a aba da escala do mês?';
  }

  /* Achei os dias, mas ninguém embaixo deles. */
  function pistaDeMatriculas(get, de, ate) {
    let texto = 0, pequena = 0, semNome = 0, exemplo = '';
    for (let r = de; r <= Math.min(ate, de + 400); r++) {
      const A = get(r, 1), B = get(r, 2);
      const temNome = typeof B === 'string' && B.trim();
      if (soDigitos(A) && temNome) { texto++; if (!exemplo) exemplo = String(A).trim(); }
      else if (typeof A === 'number' && A > 0 && A < 1000 && temNome) pequena++;
      else if (typeof A === 'number' && A >= 1000 && !temNome) semNome++;
    }
    if (texto) {
      return `${plural(texto, 'linha tem', 'linhas têm')} a matrícula como texto na coluna A${exemplo ? ` (ex.: "${exemplo}")` : ''}. `
        + 'Formate a coluna A como Número e suba de novo.';
    }
    if (pequena) {
      return `${plural(pequena, 'linha tem', 'linhas têm')} na coluna A um número menor que 1000, que não parece matrícula.`;
    }
    if (semNome) {
      return `${plural(semNome, 'linha tem', 'linhas têm')} matrícula na coluna A mas a coluna B (nome) está vazia. Preciso das duas.`;
    }
    return 'Abaixo da linha de datas, preciso de matrícula na coluna A e nome na coluna B.';
  }

  /* ───────── A MARCAÇÃO DO NOME DOURADO ─────────

     A operação marca quem recebe a folga conjugada PINTANDO o nome na
     planilha, não digitando X numa coluna. Conferido no arquivo do
     cliente: a coluna existe e traz 1 e 0, mas há bases em que ela está
     zerada e a marcação vive só na cor.

     Então são duas fontes, nesta ordem: a coluna, quando ela diz algo;
     a cor do nome, quando a coluna cala.

     A cor não é comparada contra um dourado fixo. Seria um palpite — há
     tons de dourado, gradiente, tema claro e escuro — e um palpite
     errado marcaria gente demais ou gente nenhuma. Em vez disso, dentro
     de cada aba, o preenchimento MAIS COMUM entre os nomes é tido como
     o normal, e quem foge dele está marcado. Isso se calibra sozinho em
     qualquer paleta, e falha apenas se mais da metade estiver pintada —
     caso em que a tela mostra a contagem e o usuário vê na hora. */
  const marcadoNaColuna = (v) => {
    if (v === 1 || v === true) return true;
    const t = String(v ?? '').trim().toUpperCase();
    return t === '1' || t === 'X' || t === 'SIM' || t === 'S';
  };

  function buildModel(wb) {
    const fillsXf = wb.fillsXf || [];
    const fillDoNome = (sh, linha) => {
      if (!sh || !sh.estilos) return '';
      const si = sh.estilos.get('B' + linha);
      return si == null ? '' : (fillsXf[si] || '');
    };
    // O calendário do arquivo vale para todas as datas dele.
    const d1904 = !!(wb && wb.date1904);
    const out = { sheets: [], month: null, unknownCodes: new Set(), empCount: 0, diag: [], ocultas: [],
      /* Linhas que o motor interpreta de um jeito que não é o que o
         usuário quis — e que, até aqui, ele interpretava calado. Ver
         `estrutura()` mais abaixo. */
      estrutura: [] };
    for (const sh of wb.sheets) {
      const anota = (motivo, dica) => out.diag.push({ aba: sh.name, motivo, dica: dica || '' });
      /* A aba de banco de dados não é escala e nunca será.

         Ela cai sozinha na primeira peneira (não tem linha com 28
         datas), mas caía anotada no diagnóstico — e o diagnóstico é o
         que o usuário lê quando NENHUMA aba serve. Ver ali "A aba BD não
         tem a linha com os dias do mês" manda procurar defeito onde não
         há, no meio de um erro de verdade. */
      if (/^(BD|DB|BANCO|CADASTRO|EFETIVO)$/i.test(String(sh.name || '').trim())) continue;
      if (sh.state !== 'visible') { out.ocultas.push(sh.name); continue; }
      if (!sh.cells.size) { anota('A aba está vazia.'); continue; }
      const get = (r, c) => sh.cells.get(colName(c) + r);
      let maxRow = 0, maxCol = 0;
      for (const k of sh.cells.keys()) { const p = splitRef(k); if (p.r > maxRow) maxRow = p.r; if (p.c > maxCol) maxCol = p.c; }
      // linhas de datas
      const dateRows = [];
      for (let r = 1; r <= maxRow; r++) {
        const cols = [];
        for (let c = 3; c <= Math.min(maxCol, 90); c++) { const v = get(r, c); if (isSerial(v)) cols.push([c, v]); }
        if (cols.length >= 28) dateRows.push({ r, cols });
      }
      if (!dateRows.length) {
        anota('Não achei a linha com os dias do mês.', pistaDeDatas(get, maxRow, maxCol));
        continue;
      }
      // tabela CH
      let chTable = [];
      for (let r = 1; r <= 4 && !chTable.length; r++) for (let c = 40; c <= maxCol; c++) {
        if (norm(get(r, c)) === 'CH' && norm(get(r, c + 1)).startsWith('HORA')) {
          for (let rr = r + 1; rr <= r + 12; rr++) {
            const ch = get(rr, c), mh = get(rr, c + 1), j = get(rr, c + 2);
            if (typeof ch === 'number' && typeof mh === 'number' && typeof j === 'number' && j > 0) chTable.push({ ch, maxH: mh, jorn: j });
            else if (chTable.length) break;
          }
          break;
        }
      }
      const sheet = { name: sh.name, path: sh.path, blocks: [], chTable };
      dateRows.forEach((dr, bi) => {
        /* De que mês é esta escala.

           Era a MAIOR data da linha. A linha, porém, não tem só o mês: ela
           começa com os últimos dias do mês anterior (que viram o histórico
           de sequência) e, nos modelos mais novos, termina com o primeiro
           dia do mês seguinte. Numa escala de novembro que fecha em 1º de
           dezembro, a maior data é dezembro — e o mês inteiro passava a ser
           procurado em dezembro, achando um dia só. Nenhuma aba passava.

           O mês da escala é o que tem mais dias na linha. Empate vai para o
           mais recente: o rabicho do mês anterior nunca é maior que o mês
           em si, mas se fosse, a escala ainda é a do mês de frente. */
        const porMes = new Map();
        for (const [, v] of dr.cols) {
          const d = serialToDate(v, d1904);
          const k = d.getUTCFullYear() * 12 + d.getUTCMonth();
          porMes.set(k, (porMes.get(k) || 0) + 1);
        }
        let chave = -1, maisDias = -1;
        for (const [k, n] of porMes) if (n > maisDias || (n === maisDias && k > chave)) { chave = k; maisDias = n; }
        const Y = Math.floor(chave / 12), M = chave % 12;
        const D = new Date(Date.UTC(Y, M + 1, 0)).getUTCDate();
        if (!out.month) out.month = { year: Y, month: M, days: D, label: MESES[M] + '/' + Y,
          dow: Array.from({ length: D }, (_, i) => new Date(Date.UTC(Y, M, i + 1)).getUTCDay()) };
        const cur = new Array(D).fill(0); const prev = [];
        const first = Date.UTC(Y, M, 1);
        for (const [c, v] of dr.cols) {
          const d = serialToDate(v, d1904);
          if (d.getUTCFullYear() === Y && d.getUTCMonth() === M) cur[d.getUTCDate() - 1] = c;
          else if (d.getTime() < first) prev.push([v, c]);
        }
        prev.sort((a, b) => a[0] - b[0]);
        const prevCols = prev.map((x) => x[1]); const prevDates = prev.map((x) => serialToDate(x[0], d1904).getUTCDate());
        if (cur.some((c) => !c)) {
          const faltam = [];
          cur.forEach((c, i) => { if (!c) faltam.push(i + 1); });
          anota(`Na linha ${dr.r} o mês de ${MESES[M]}/${Y} está incompleto.`,
            `Não achei coluna para ${faltam.length === 1 ? 'o dia' : 'os dias'} ${listarDias(faltam)}`
            + ` — o mês tem ${D} dias e preciso de todos.`);
          return;
        }
        const hdr = dr.r - 1;
        const lastCur = Math.max(...cur);
        const firstCur = Math.min(...cur, ...prevCols.length ? prevCols : [lastCur]);

        /* As colunas de apoio podem estar antes dos dias.

           Nas escalas que esta operação sempre usou elas ficam depois do
           mês, e é lá que se procura primeiro — nada muda para nenhum
           arquivo que já existe.

           Mas quem preenche a escala olha para a função, o horário e a
           carga horária da linha o tempo todo, e depois de 38 colunas de
           dia nenhuma delas está na tela: a planilha exportada do painel
           parecia um bloco de linhas vazias. Pô-las à esquerda, ao lado
           do nome, é o que a torna legível — e isso só funciona se o
           motor souber procurar ali.

           A busca à esquerda é FALLBACK, nunca atalho: só acontece
           quando a coluna não existe depois dos dias. Assim um arquivo
           antigo com "CH" dos dois lados continua lendo o lado de
           sempre. Começa na coluna 3 para não topar com matrícula e
           nome, e olha as duas linhas de cabeçalho porque os modelos
           usam ora uma, ora outra. */
        const olha = (pred, de, ate, linhas) => {
          for (let c = de; c <= ate; c++) for (const lr of linhas) if (pred(norm(get(lr, c)))) return c;
          return 0;
        };
        const find = (pred) => olha(pred, lastCur + 1, maxCol, [hdr])
          || olha(pred, 3, firstCur - 1, [hdr, dr.r]);
        /* A coluna que diz quem está na metade A do rodízio da folga
           conjugada. O cabeçalho novo é FOLGA CONJUGADA; o antigo,
           FOLGA AGRUPADA, continua sendo aceito — planilha que o cliente
           já tem em mãos ainda o traz, e deixar de ler o cabeçalho faria
           a coluna virar dia de escala ou atrapalhar a conta das colunas
           vizinhas. */
        const goldCol = find((s) => s === 'FOLGACONJUGADA' || s === 'FOLGAAGRUPADA');
        const chCol = find((s) => s === 'CARGAHORARIA' || s === 'CH');
        const teamCol = find((s) => s === 'EQUIPE');
        const ehEntrada = (s) => s === 'ENTRADA';
        const entCol = olha(ehEntrada, lastCur + 1, maxCol, [dr.r + 1, dr.r])
          || olha(ehEntrada, 3, firstCur - 1, [hdr, dr.r]);

        /* A coluna de aniversário.

           Nas escalas de verdade ela não tem cabeçalho: na BEL é a BI, com
           dd/mm, entre a coluna de equipe e as colunas "Data" dos cursos, e
           a linha de cabeçalho ali está em branco. Então procurar por texto
           não acha, e procurar só por posição acerta no arquivo de hoje e
           erra calado no de janeiro.

           Por isso as duas vias: cabeçalho quando existe (é o que os
           modelos gerados pelo painel passam a trazer), e, não existindo,
           uma coluna cujo conteúdo PAREÇA aniversário na maioria das
           linhas — dia/mês válidos, variando de pessoa para pessoa. A
           segunda via exige maioria justamente para não confundir com uma
           coluna de data única repetida, que é data de outra coisa. */
        const endRow = bi + 1 < dateRows.length ? dateRows[bi + 1].r - 2 : maxRow;
        let anivCol = find((s) => /^(ANIVERSARIO|DATADEANIVERSARIO|ANIV|NASCIMENTO|DATADENASCIMENTO|DTNASC)$/.test(s));
        if (!anivCol) {
          /* A busca por conteúdo para na primeira coluna "Data" ou
             "ch max". Depois delas vêm as datas dos cursos — que são
             datas de verdade, variadas e uma por pessoa, exatamente o
             perfil do que se procura. Sem este limite o painel marcaria
             AF no dia do curso de quem tem curso, que é o pior erro
             possível aqui: plausível e calado. */
          let limite = maxCol;
          for (let c = lastCur + 1; c <= maxCol; c++) {
            const h = norm(get(hdr, c));
            if (h === 'DATA' || h === 'CHMAX' || /^F\d$/.test(h)) { limite = c - 1; break; }
          }
          let gente = 0;
          for (let r = dr.r + 1; r <= endRow; r++) {
            const A = get(r, 1), B = get(r, 2);
            if (typeof B === 'string' && B.trim() && (typeof A === 'number' ? A >= 1000 : !!String(A ?? '').trim())) gente++;
          }
          anivCol = acharColunaAniversario(get, dr.r + 1, endRow, lastCur + 1, limite, d1904, gente);
        }
        /* Esta aba foi gerada pelo painel?

           A diferença não é cosmética. Numa escala da operação, texto na
           coluna B com a coluna A vazia é TÍTULO DE GRUPO — é assim que
           essas planilhas marcam "Rampa-A", "Limpeza manhã", e mudar
           isso quebraria todas elas.

           No arquivo que o painel exporta para preencher, a mesma coisa
           significa o oposto: a coluna A nasce vazia (a posição ainda
           não tem matrícula), a B é a fórmula que puxa o nome da BD, e
           quem preenche digita a matrícula OU escreve o nome direto por
           cima da fórmula. Escrever o nome é o caminho mais natural —
           e era o que fazia o arquivo inteiro voltar como "achei os dias
           do mês, mas nenhuma pessoa abaixo deles": cada nome digitado
           virava um título de grupo, e a escala chegava vazia.

           O layout do painel é reconhecível sem carimbo nenhum, o que
           importa porque os arquivos já exportados e já preenchidos
           precisam entrar: MATRÍCULA e NOME nas duas primeiras colunas,
           CH na sexta, e o dia 1º na sétima. Nenhuma escala da operação
           tem essa forma. Reconhecida a aba, a leitura inverte:

             • nome na coluna B  → pessoa, com ou sem matrícula;
             • matrícula na A sem nome → pessoa (o nome é resolvido
               depois, pelo cadastro — é o caso de quem digitou a
               matrícula num leitor que não recalculou a fórmula);
             • texto na A com a B vazia → título de grupo, que é
               exatamente como o painel os escreve. */
        /* A detecção é pela FORMA do bloco de identidade, não pela
           coluna exata: MATRÍCULA e NOME nas duas primeiras, CH na
           última antes dos dias, e o dia 1º logo depois. Assim ela
           sobrevive a uma coluna nova — GRUPO entrou entre FUNÇÃO e
           ENTRADA, empurrando CH de 6 para 7 e o dia 1º de 7 para 8 —
           sem deixar de reconhecer os arquivos do layout anterior, que
           podem estar preenchidos e esperando para ser importados. */
        const modeloPainel = norm(get(dr.r, 1)) === 'MATRICULA' && norm(get(dr.r, 2)) === 'NOME'
          && firstCur >= 5 && firstCur <= 10 && norm(get(dr.r, firstCur - 1)) === 'CH';

        const title = String(get(hdr, 2) ?? get(hdr, 1) ?? sh.name).trim() || sh.name;
        const block = { title, headerRow: hdr, dateRow: dr.r, cur, prevCols, prevDates, groups: [] };
        let label = null, run = null, labelUse = {};
        const closeRun = () => {
          if (run && run.emps.length) {
            const base = run.label || title;
            labelUse[base] = (labelUse[base] || 0) + 1;
            run.name = labelUse[base] > 1 ? base + ' (parte ' + labelUse[base] + ')' : base;
            block.groups.push(run);
          }
          run = null;
        };
        for (let r = dr.r + 1; r <= endRow; r++) {
          const A = get(r, 1), B = get(r, 2);
          const temNome = typeof B === 'string' && B.trim();
          /* Vaga aberta: a linha existe na escala, tem carga horária e
             horário, mas ainda não tem gente — a matrícula é um código
             curto ("C16", "A3") no lugar do número. Antes essas linhas não
             eram lidas como pessoa, então não recebiam folga nenhuma: o
             código caía no ramo de rótulo e virava NOME DE GRUPO, que é
             pior ainda, porque quebrava o grupo em pedaços de uma linha.
             A vaga precisa de folga como qualquer um — é ela que vai ser
             ocupada, e a escala do mês já tem que prever a cobertura. */
          const codigoVaga = typeof A === 'string' && /^[A-Za-z]{1,3}[-_ ]?\d{1,4}$/.test(A.trim());
          const vaga = !!(codigoVaga && temNome);
          /* Matrícula digitada em célula de texto. Fora do modelo do
             painel ela continua caindo no ramo de rótulo, com o aviso
             de sempre; aqui ela é o que é. */
          const matTexto = modeloPainel && typeof A === 'string' && /^\d{3,}$/.test(A.trim());
          const temMat = (typeof A === 'number' && A >= 1000) || matTexto;
          const isEmp = (typeof A === 'number' && A >= 1000 && temNome) || vaga
            || (modeloPainel && !/^total/i.test(String(A ?? '').trim()) && (temNome || temMat));
          if (!isEmp) {
            closeRun();
            const a = typeof A === 'string' ? A.trim() : '', b = typeof B === 'string' ? B.trim() : '';

            /* Duas leituras que o motor fazia sem dizer nada, e que
               custam gente na escala.

               MATRÍCULA SEM NOME. A linha não vira pessoa, fecha o grupo
               aberto e zera o rótulo: quem vem depois cai num grupo novo
               batizado com o nome da aba. Uma linha meio preenchida
               muda o grupo de todo mundo abaixo dela.

               MATRÍCULA EM TEXTO. O motor exige número na coluna A. Uma
               matrícula colada de outro sistema ("0012345") não é número
               nem código de vaga, então cai aqui e vira NOME DE GRUPO —
               a pessoa some da escala e o grupo ganha um título de
               dígitos.

               Nos dois casos o comportamento continua o mesmo: mudar o
               que o motor faz mexeria em escalas que hoje funcionam. O
               que muda é que agora ele CONTA o que fez. */
            if (typeof A === 'number' && A >= 1000 && !temNome) {
              out.estrutura.push({ aba: sh.name, linha: r, tipo: 'sem-nome', valor: A });
            } else if (a && /^\d{3,}$/.test(a)) {
              out.estrutura.push({ aba: sh.name, linha: r, tipo: 'matricula-texto', valor: a });
            }

            if (a && !/^vers/i.test(a) && !/^total/i.test(a) && !/^matr/i.test(a)) label = a;
            else if (!a && b && !/^total/i.test(b)) label = b;
            else if (typeof A === 'number') label = null;
            continue;
          }
          if (!run) run = { label, emps: [] };
          const fixed = cur.map((c) => clean(get(r, c)));
          const prevCodes = prevCols.map((c) => clean(get(r, c)));
          const chv = chCol ? get(r, chCol) : null;
          const gv = goldCol ? get(r, goldCol) : null;
          const fmtTime = (v) => { if (typeof v !== 'number') return ''; const m = Math.round((v % 1) * 1440); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
          /* No modelo do painel a matrícula pode faltar (quem preencheu
             escreveu só o nome) ou vir como texto (colada de outro
             sistema). Nos dois casos a linha é gente: o que varia é o
             que dá para gravar depois, e isso quem resolve é a tela de
             importação, contra o cadastro da base. */
          const matLida = vaga ? String(A).trim()
            : matTexto ? Number(String(A).trim())
            : (typeof A === 'number' ? A : null);
          /* O relato continua, mesmo agora que a linha é lida como
             gente: a matrícula em texto quebra o PROCV do nome, a
             matrícula sem nome quase sempre é matrícula que não está na
             BD, e o nome sem matrícula não tem como virar colaborador
             sozinho. O que mudou foi o estrago — não a necessidade de
             contar o que foi encontrado. */
          if (modeloPainel) {
            if (matTexto) out.estrutura.push({ aba: sh.name, linha: r, tipo: 'matricula-texto', valor: String(A).trim() });
            else if (!temNome && matLida !== null) out.estrutura.push({ aba: sh.name, linha: r, tipo: 'sem-nome', valor: matLida });
            else if (temNome && matLida === null) out.estrutura.push({ aba: sh.name, linha: r, tipo: 'sem-matricula', valor: B.trim() });
          }
          const emp = {
            id: sh.name + '!' + r, row: r, mat: matLida, name: temNome ? B.trim() : '', vaga, fixed, prev: prevCodes,
            ch: typeof chv === 'number' ? Math.round(chv) : null,
            gold: marcadoNaColuna(gv),
            _fillNome: fillDoNome(sh, r),
            team: teamCol ? String(get(r, teamCol) ?? '') : '',
            entrada: entCol ? fmtTime(get(r, entCol)) : '', saida: entCol ? fmtTime(get(r, entCol + 1)) : '',
            _entTexto: entCol && typeof get(r, entCol) === 'string' && get(r, entCol).trim() ? get(r, entCol).trim() : '',
            aniv: anivCol ? diaMes(get(r, anivCol), d1904) : null,
            gen: new Array(D).fill(''), manual: new Array(D).fill(''),
          };
          for (const code of [...fixed, ...prevCodes]) if (code && !KNOWN.has(code)) out.unknownCodes.add(code);
          /* Horário que é texto não é horário.

             O Excel guarda hora como fração do dia. "06:00" digitado
             numa célula formatada como Texto, ou colado de outro
             sistema, chega aqui como string — e o motor, que só lê
             número, devolve a pessoa sem horário. Na planilha está
             escrito 06:00; na escala, nada. É o tipo de divergência que
             ninguém procura, porque os dois lados parecem certos. */
          if (emp._entTexto) {
            out.estrutura.push({ aba: sh.name, linha: r, tipo: 'entrada-texto', valor: emp._entTexto, nome: emp.name });
          }
          run.emps.push(emp); out.empCount++;
        }
        closeRun();
        /* A coluna da metade viaja com o bloco: é ela que a gravação
           usa para devolver ao arquivo quem foi marcado na tela. Sem
           isso, o clique no nome viveria só na sessão do navegador e o
           próximo mês começaria do zero. */
        block.goldCol = goldCol != null ? goldCol : null;
        if (block.groups.length) sheet.blocks.push(block);
        else {
          anota(`Achei os dias do mês na linha ${dr.r}, mas nenhuma pessoa abaixo deles.`,
            pistaDeMatriculas(get, dr.r + 1, endRow));
        }
      });
      if (sheet.blocks.length) out.sheets.push(sheet);
    }
    if (!out.sheets.length) {
      const err = new Error('Nenhuma aba de escala encontrada neste arquivo.');
      err.diagnostico = out.diag;
      err.ocultas = out.ocultas;
      throw err;
    }
    /* A cor do nome entra quando a coluna cala.

       Por ABA, não pelo arquivo inteiro: uma base pode ter a coluna
       preenchida na rampa e a marcação só na cor no checkin, e decidir
       pelo arquivo todo faria uma das duas ser ignorada.

       O preenchimento mais comum entre os nomes daquela aba é o normal;
       quem foge dele está marcado. Se todos forem iguais, não há
       marcação nenhuma — e aí ninguém é marcado, que é o certo: uma aba
       sem nome pintado é uma aba sem ninguém escolhido. */
    for (const sh of out.sheets) {
      const gente = (sh.blocks || []).flatMap((b) => (b.groups || []).flatMap((g) => g.emps || []));
      if (!gente.length) continue;
      if (gente.some((e) => e.gold)) { sh.marcacao = 'coluna'; continue; }

      const quantos = new Map();
      for (const e of gente) {
        const f = e._fillNome || '';
        quantos.set(f, (quantos.get(f) || 0) + 1);
      }
      if (quantos.size < 2) { sh.marcacao = 'nenhuma'; continue; }

      /* Sem pintura é o normal, quando há alguém sem pintura. Pintar é
         o ato deliberado; não pintar é o estado de repouso.

         A regra da maioria sozinha não serve e isso foi medido: numa
         aba de duas pessoas, uma pintada e uma não, o empate deixava a
         ordem do Map decidir — e a leitura saía invertida, marcando
         justamente quem não tinha sido pintado. Com metade do quadro
         marcado, que é o caso de uso, o empate é o caso COMUM.

         A maioria fica como reserva para a aba em que todos os nomes
         têm alguma cor e a diferença é entre dois tons. */
      let comum, max = -1;
      if (quantos.has('')) comum = '';
      else for (const [f, n] of quantos) if (n > max) { max = n; comum = f; }
      for (const e of gente) e.gold = (e._fillNome || '') !== comum;
      sh.marcacao = 'cor';
    }

    out.unknownCodes = [...out.unknownCodes].sort();
    return out;
  }

  /* ---------- Regras ---------- */
  const KNOWN = new Set(['F', 'FA', 'L', 'K', 'AF', 'CH']);
  /* O regime decide de onde sai a quantidade de folgas do mês.

     No 6x1 quem manda é o TETO DE HORAS da CH: 150h de teto com jornada de
     6h dão 25 dias trabalhados, e a folga é o resto do mês — 5 num mês de
     30 dias, 6 num de 31.

     No 5x2 a lógica inverte: a folga passa a mandar e o teto de horas deixa
     de ser o limite. São 8 folgas no mês, fechadas, o que derruba os dias
     trabalhados para 22 e exige jornada maior para manter a mesma CH. Essa
     conta é de contrato, não de escala, e por isso não entra aqui. */
  const REGIMES = {
    '6x1': { rotulo: '6x1', desc: 'Folgas saem do teto de horas da CH', folgasSemana: null },
    '5x2': { rotulo: '5x2', desc: '2 folgas em cada semana, de segunda a domingo', folgasSemana: 2 },
    '5x2e': { rotulo: '5x2 equilibrada', folgasSemana: 2, equilibrada: true,
      desc: '2 folgas por semana, com o domingo recebendo mais folgas que os dias úteis' },
  };
  /* O DOMINGO NO REGIME EQUILIBRADO

     Medido no 5x2 de hoje, com 29 pessoas: o domingo é o dia com MENOS
     gente de folga do mês inteiro — 5,8 contra 8,8 a 9,4 nos outros
     dias. A conta é aritmética. A regra manda exatamente um domingo por
     pessoa, então os 29 domingos de folga se espalham pelos 5 domingos
     do mês e dão 5,8 por domingo, enquanto nos outros dias a escolha é
     livre e fica perto de 9. Resultado: três pessoas A MAIS trabalhando
     no domingo do que numa terça, justamente no dia de menos voo.

     A correção tem duas partes, e as duas são necessárias.

     A primeira é a FAIXA. O piso continua 1 — ninguém fica sem domingo
     — e o TETO sobe de 1 para 2. Dentro da faixa não há preferência
     nenhuma: medi que qualquer empurrão em direção a 2, por menor que
     fosse, fazia todo mundo terminar com exatamente 2, e aí o dia
     voltava a depender do calendário.

     A segunda é o PESO, e é ela que faz o trabalho. Uma cota fixa por
     pessoa não é equilíbrio: medi o alvo de 2 e ele dá 11,6 pessoas de
     folga por domingo num mês de 5 domingos e 14,5 num de 4 — um salto
     de 25% decidido pelo calendário, não pela operação. Com o peso, o
     domingo fica mais barato no equilíbrio diário e o solver chega
     sozinho ao número de domingos que o mês exige, mantendo estável o
     que de fato importa: quantas pessoas ficam no posto.

     PESO_DOM foi calibrado contra o alvo da operação: 11 a 12 pessoas
     de folga num domingo de 29. A conta teórica — o equilíbrio do custo
     quadrático se dá onde peso × (2·dom + 1) = (2·útil + 1), que para
     11,5 contra 7,5 dá dois terços — serviu de ponto de partida, e a
     medição corrigiu para 0,60. Varrido em 0,75 · 0,667 · 0,60 · 0,55,
     com 29 pessoas em meses de 4 e de 5 domingos: 0,75 dá 9,8 a 10,3
     (abaixo do pedido), 0,667 dá 10,8 a 11,3, 0,60 dá 11,4 a 12,3 (o
     alvo) e 0,55 começa a passar, com 12,8. */
  const PESO_DOM = 0.60;
  const TETO_DOM_EQ = 2;
  const equilibrada = (st) => !!REGIMES[regimeDe(st)].equilibrada;

  /* O peso de um dia no equilíbrio diário. Vive aqui, e não embutido no
     laço de `generate`, para poder ser cobrado sozinho: aplicar o peso
     fora do regime equilibrado muda a escala do 5x2 de quem não pediu
     nada — e muda sem alterar nenhum número agregado, porque o teto de
     um domingo por pessoa continua valendo. Foi medido: a escala sai
     diferente, dia a dia, e nenhum teste de distribuição percebia. */
  const pesoDoDia = (st, diaDaSemana) =>
    (equilibrada(st) && diaDaSemana === 0 ? PESO_DOM : 1);

  /* Quantos domingos de folga o mês comporta, por pessoa.

     Mora aqui porque DOIS lugares precisam do mesmo número: o gerador,
     que decide, e o validador, que confere. Quando o teto do regime
     equilibrado entrou, só o gerador soube — e o painel passou a gerar
     escala com 2 domingos e a marcá-la de vermelho em seguida, em 28
     das 29 pessoas. Um número que o gerador e o conferente leem de
     fontes diferentes é um defeito esperando a hora. */
  const tetoDomingos = (st) => (equilibrada(st) ? TETO_DOM_EQ : 1);

  /* ───────── O CATÁLOGO DAS REGRAS DA CONFERÊNCIA ─────────

     Cada aviso do validador carrega um `tipo`, e é por ele que a tela
     deixa escolher o que procurar. O motivo é de uso, não de código: a
     conferência de uma escala real devolve centenas de linhas, e quem
     confere está atrás de UMA coisa de cada vez. Mostrar tudo sempre é
     o mesmo que não mostrar nada.

     `padrao: true` é o que vem ligado — as regras que a operação
     apontou como as que importam. O resto fica disponível, desligado. */
  const REGRAS_CONFERE = [
    { id: 'virada', rotulo: 'Virada do mês', padrao: true,
      desc: 'A semana que atravessa a virada ficou com as folgas certas entre os dois meses' },
    { id: 'sequencia', rotulo: 'Dias seguidos trabalhados', padrao: true,
      desc: 'Mais de 7 dias seguidos sem folga' },
    { id: 'coladas', rotulo: '3 folgas seguidas', padrao: true,
      desc: 'Três ou mais folgas emendadas' },
    { id: 'curso-fds', rotulo: 'Curso em fim de semana', padrao: true,
      desc: 'Curso marcado em sábado ou domingo' },
    { id: 'domingo-conta', rotulo: 'Quantos domingos de folga', padrao: true,
      desc: 'Quem ficou fora do número de domingos que o regime dá como normal' },
    { id: 'domingo-zero', rotulo: 'Sem nenhum domingo', padrao: true,
      desc: 'Passou o mês inteiro sem um domingo de folga' },
    { id: 'repetida', rotulo: 'Pessoa em duas abas', padrao: true,
      desc: 'Mesma matrícula em mais de uma escala — recebe duas e pode cair em dois turnos' },
    { id: 'domingo', rotulo: 'Domingos acima do limite', padrao: false,
      desc: 'Mais domingos de folga do que o regime permite' },
    { id: 'semana', rotulo: 'Cota da semana', padrao: false,
      desc: 'Semana com mais ou menos folgas do que o regime pede' },
    { id: 'piso', rotulo: 'Folgas do mês', padrao: false,
      desc: 'Menos folgas no mês do que a carga horária exige' },
    { id: 'ilha', rotulo: 'Ilha de folga', padrao: false,
      desc: 'Um dia trabalhado sozinho entre duas folgas' },
    { id: 'conjugada', rotulo: 'Folga conjugada', padrao: false,
      desc: 'Quem ficou sem o par do mês, ou com pares demais' },
    { id: 'historico', rotulo: 'Histórico do mês anterior', padrao: false,
      desc: 'A planilha não trouxe os dias do mês anterior' },
    { id: 'ch', rotulo: 'Carga horária desconhecida', padrao: false,
      desc: 'Carga horária que não está na tabela CH da planilha' },
  ];
  const REGRAS_PADRAO = REGRAS_CONFERE.filter((r) => r.padrao).map((r) => r.id);

  /* ───────── QUEM RECEBE A FOLGA CONJUGADA ─────────

     A conjugada deixou de ser de todos. A planilha marca uma METADE do
     quadro — a coluna FOLGA CONJUGADA, X para quem está nela — e o mês
     decide qual das duas metades recebe. Mês par, metade marcada; mês
     ímpar, a outra. Assim em dois meses todo mundo passa, e ninguém
     fica de fora para sempre, que é o que aconteceria com uma marcação
     fixa: a mesma metade levaria conjugada todos os meses.

     O rodízio sai do CALENDÁRIO, não de memória guardada. É de
     propósito: guardar em arquivo ou no navegador criaria um estado que
     pode se perder, divergir entre máquinas ou ficar velho — e aí duas
     pessoas gerando o mesmo mês teriam resultados diferentes. Pelo mês,
     a conta é a mesma em qualquer lugar e em qualquer ordem.

     Uma observação medida, que vale registrar aqui porque alguém vai
     perguntar: limitar a conjugada a metade do quadro NÃO economiza
     efetivo. Com 29 pessoas, a gente de folga por dia foi de 1,36 de
     desvio com ninguém marcado a 1,39 com todos, e o pior dia de um
     grupo de cinco ficou em 2 de 5 fora nos três cenários. A conjugada
     não dá folga a mais: junta as duas que a semana já tinha. O que a
     metade compra é controle sobre QUEM fica fora dois dias seguidos —
     coisa que o modelo não enxerga, porque não conhece função nem
     habilitação. */
  const GRUPOS_CONJ = ['A', 'B'];

  function grupoDaVez(st, month) {
    if (st && st.conjugadaGrupo && GRUPOS_CONJ.includes(st.conjugadaGrupo)) return st.conjugadaGrupo;
    if (st && st.conjugadaGrupo === 'todos') return 'todos';
    const m = month && typeof month.month === 'number' ? month.month : 0;
    return GRUPOS_CONJ[m % 2];
  }

  const grupoDe = (emp) => (emp && emp.gold ? 'A' : 'B');

  function recebeConjugada(emp, st, month) {
    if (!st || !st.conjugada) return false;
    if ((REGIMES[regimeDe(st)].folgasSemana || 0) < 2) return false;
    const vez = grupoDaVez(st, month);
    return vez === 'todos' ? true : grupoDe(emp) === vez;
  }

  /* Quantos recebem neste mês, e quantos ficam para o próximo. A tela
     precisa dizer isso antes de gerar: uma chave ligada que atende 0
     pessoas é indistinguível de uma chave desligada. */
  function contagemConjugada(model, st) {
    const todos = (model && model.sheets ? model.sheets : [])
      .flatMap((s) => (s.blocks || []).flatMap((b) => (b.groups || []).flatMap((g) => g.emps || [])));
    const vez = grupoDaVez(st, model && model.month);
    const naVez = todos.filter((e) => (vez === 'todos' ? true : grupoDe(e) === vez)).length;
    return { total: todos.length, naVez, vez,
      grupoA: todos.filter((e) => grupoDe(e) === 'A').length,
      grupoB: todos.filter((e) => grupoDe(e) === 'B').length };
  }
  const REGIME_PADRAO = '6x1';
  const regimeDe = (st) => (st && REGIMES[st.regime] ? st.regime : REGIME_PADRAO);

  /* As semanas de segunda a domingo que o mês atravessa.

     A regra do 5x2 é por semana, não por mês: um total mensal de 8 fecha
     igual com 4 semanas de 2 ou com 2 semanas de 4 e 2 semanas de zero, e
     só a primeira serve. Por isso a conta passa a ser semana a semana.

     Duas semanas são especiais, e são as duas pontas:

     - A PRIMEIRA quase nunca começa no dia 1º. Em novembro/2026, que
       começa num domingo, a semana do dia 1º começou em 26 de outubro. Os
       dias que faltam vêm do rabicho do mês anterior (`prev`), que o motor
       já carrega — então a semana é fechada contando as folgas de lá.
     - A ÚLTIMA quase nunca termina no último dia. Essa fica aberta: quem
       completa é o mês seguinte, pelo mesmo mecanismo, quando aquele mês
       enxergar este como `prev`. Forçar 2 folgas num toco de três dias
       seria apertar a escala por um acidente de calendário.

     `antes` = quantos dias dessa semana ficaram no mês anterior. Só a
     primeira tem valor > 0. `aberta` marca a última quando ela não fecha
     dentro do mês. */
  function semanasDoMes(D, dow) {
    const semanas = [];
    let ini = 0;
    const antes = (dow[0] + 6) % 7;          // domingo=0 -> 6 dias atrás na segunda
    for (let d = 0; d < D; d++) {
      if (dow[d] === 0) {                     // domingo fecha a semana
        semanas.push({ ini, fim: d, antes: semanas.length === 0 ? antes : 0, aberta: false });
        ini = d + 1;
      }
    }
    if (ini < D) semanas.push({ ini, fim: D - 1, antes: semanas.length === 0 ? antes : 0, aberta: true });
    return semanas;
  }

  /* Quantas folgas cada semana precisa receber DENTRO deste mês.

     Semana fechada pede 2, menos o que o mês anterior já entregou nela.

     Semana aberta no fim do mês é o caso que mudou. Ela pedia a parte
     proporcional — num toco de quatro dias, round(2 × 4/7) = 1 — e o
     painel parava por aí. Só que quatro dias úteis comportam as duas
     folgas, e deixá-las para o mês seguinte empurra para lá um problema
     que este mês resolvia sozinho.

     Agora, com METADE DA SEMANA OU MAIS visível, ela mira as duas; com
     menos que isso, segue na parte proporcional. O corte existe porque um
     toco de um ou dois dias não comporta a regra: mirar duas folgas num
     único dia faria o mês inteiro terminar com todo mundo de folga, e o
     mês seguinte tem cinco ou seis dias daquela mesma semana para
     acomodá-las com folga.

     `alvo` é o que o solver persegue; `minimo`, o que o validador cobra.
     A diferença entre os dois é dívida legítima — a segunda folga cai nos
     primeiros dias do mês seguinte, que é o que a semana de segunda a
     domingo permite. O validador escreve isso em vez de acusar falta. */
  /* Uma semana é BRANDA quando a cota dela não pode ser cobrada inteira.

     Duas situações: a semana aberta no fim do mês, que continua no mês
     seguinte, e — esta é nova — a semana da virada quando não há
     histórico nenhum do mês anterior.

     A segunda apareceu quando as colunas do mês anterior saíram da
     planilha. Sem elas, `folgasNoRabicho` devolve zero, e zero era lido
     como "não houve folga lá, então as duas desta semana têm de caber
     aqui". Numa virada de três dias isso obriga quase todo mundo a
     folgar dois dos três — e a cobertura do início do mês some. Medi:
     8 posições, 8 folgas no dia 1º, ninguém no posto.

     Zero folgas no rabicho não é a mesma coisa que zero folgas lá: é
     não saber. Diante de não saber, a semana vira proporcional, com
     faixa livre entre o piso e o ideal, e o solver escolhe pela
     cobertura em vez de ser forçado. O validador continua apontando a
     dívida da virada. */
  const brandaSemHistorico = (s, semHistorico) => s.aberta || (s.antes && semHistorico);


  function alvosDaSemana(semanas, porSemana, folgasNoPrev, semHistorico) {
    return semanas.map((s) => {
      const dias = s.fim - s.ini + 1;
      let alvo;
      if (s.antes && semHistorico && !s.aberta) {
        /* Semana de ABERTURA sem saber nada do mês anterior.

           Pedir as duas folgas inteiras aqui equivale a afirmar que o
           mês anterior não deu nenhuma — e o mês anterior, fechando a
           mesma semana, pediu as duas dele pelo mesmo raciocínio. Os
           dois lados pagavam a semana inteira: medido no ano de 2027,
           111 folgas por pessoa em vez das 104 que a regra semanal
           pede, com semanas saindo com 3.

           Não saber não é saber que não houve. A parte proporcional é
           o que a ignorância permite afirmar: a semana tem 7 dias e
           este mês tem `dias` deles. Quando a virada É conhecida — o
           painel lê do banco — o desconto exato entra pelo ramo abaixo
           e esta aproximação não é usada. */
        alvo = Math.round(porSemana * dias / 7);
      } else if (brandaSemHistorico(s, semHistorico)) {
        alvo = dias >= 4 ? Math.min(porSemana, dias) : Math.round(porSemana * dias / 7);
      } else if (s.antes) alvo = porSemana - (folgasNoPrev || 0);
      else alvo = porSemana;
      /* Nunca mais folgas do que a semana tem dia DENTRO deste mês.
         Novembro/2026 começa num domingo: a semana do dia 1º tem um dia só
         aqui e seis no mês anterior. Se lá não houve folga nenhuma, a
         semana ficaria devendo duas e cabendo uma — pedir as duas tornaria
         o mês insolúvel por um acidente de calendário. O que não coube é
         dívida do mês anterior, e o validador diz isso. */
      return Math.max(0, Math.min(alvo, porSemana, dias));
    });
  }

  /* O piso de cada semana: abaixo disto é erro, não dívida.

     Só a semana aberta tem piso menor que o alvo, e o piso dela é a parte
     proporcional — o que o painel cobrava antes desta mudança. O que
     passar disso o solver tenta, e não conseguindo não é falta: é a
     segunda folga da semana caindo no mês seguinte, como a regra de
     segunda a domingo permite. */
  function minimosDaSemana(semanas, alvos, porSemana, semHistorico) {
    return semanas.map((s, i) => {
      if (!brandaSemHistorico(s, semHistorico)) return alvos[i];
      const dias = s.fim - s.ini + 1;
      return Math.min(alvos[i], Math.round(porSemana * dias / 7));
    });
  }

  /* Folgas que o mês anterior já lançou na semana da virada. `prev` são os
     últimos 7 dias do mês anterior, com prev[6] colado no dia 1º. */
  function folgasNoRabicho(prev, antes, st) {
    if (!antes || !prev || !prev.length) return 0;
    let n = 0;
    for (let i = Math.max(0, prev.length - antes); i < prev.length; i++) {
      const k = kind(prev[i], st);
      if (k === 'offC' || k === 'offX') n++;
    }
    return n;
  }

  function defaultSettings() { return { maxRun: 6, afCounts: false, offCodes: [], regime: REGIME_PADRAO, conjugada: false }; }
  // tipo de um código: 'free' | 'offC' (folga que conta) | 'offX' (folga que não conta) | 'work'
  /* Folga de verdade para efeito do par conjugado: férias, curso e
     afastamento colados não são "duas folgas juntas" — são ausência
     longa, e contar o par ali daria por cumprido um direito que a
     pessoa não exerceu. */
  function ehFolga(code, st) { return code === 'F' || code === 'FA' || (st.afCounts && code === 'CH'); }

  function kind(code, st) {
    if (!code) return 'free';
    if (code === '·') return 'work';
    if (code === 'F' || code === 'FA' || code === 'L') return 'offC';
    if (code === 'AF' || code === 'CH') return st.afCounts ? 'offC' : 'offX';
    if (code === 'K') return 'work';
    return st.offCodes.includes(code) ? 'offX' : 'work';
  }

  function requirement(emp, sheet, D, st, dow) {
    const row = emp.ch != null ? sheet.chTable.find((t) => t.ch === emp.ch) : null;
    const jorn = row ? row.jorn : (emp.ch ? Math.round(emp.ch / D) : 6);
    const porSemana = REGIMES[regimeDe(st)].folgasSemana;

    /* 5x2: o total do mês deixa de ser um número escolhido e passa a ser a
       soma do que cada semana pede — o que varia com o calendário e com o
       que o mês anterior deixou aberto na semana da virada. A mesma conta
       vale para todo mundo, venha ou não a CH na tabela; o teto de horas
       segue reportado porque a tela usa para mostrar o saldo. */
    if (porSemana != null && dow) {
      const semanas = semanasDoMes(D, dow);
      const noPrev = folgasNoRabicho(emp.prev, semanas[0] ? semanas[0].antes : 0, st);
      /* Sem rabicho nenhum não se sabe o que aconteceu na virada — e
         não saber é diferente de saber que não houve folga. */
      const semHistorico = !emp.prev || !emp.prev.length || !emp.prev.some((c) => c && String(c).trim());
      const alvos = alvosDaSemana(semanas, porSemana, noPrev, semHistorico);
      const minimos = minimosDaSemana(semanas, alvos, porSemana, semHistorico);
      const required = alvos.reduce((a, b) => a + b, 0);
      const requiredMin = minimos.reduce((a, b) => a + b, 0);
      /* `required` é o que o solver persegue; `requiredMin`, o que o
         validador cobra. Cobrar o ideal faria a semana da virada com uma
         folga só — que a regra permite — aparecer como "falta 1 folga". */
      return { required: Math.min(required, D), requiredMin: Math.min(requiredMin, D),
        maxH: row ? row.maxH : null, jorn, known: !!row, semanas, alvos, minimos, porSemana, semHistorico };
    }
    if (row) {
      const maxWork = Math.floor(row.maxH / row.jorn + 1e-9);
      return { required: Math.max(0, D - maxWork), maxH: row.maxH, jorn, known: true };
    }
    return { required: D === 31 ? 6 : 5, maxH: null, jorn, known: false };
  }

  // código efetivo de um dia (fixo > manual > gerado)
  const eff = (emp, d) => { const v = emp.fixed[d] || emp.manual[d] || emp.gen[d]; return v === '·' ? '' : v; };

  // O FA é folga para a meta do mês, mas NÃO é o descanso semanal: ele vem
  // grudado no F do domingo, como dia extra do nome dourado. Então não zera a
  // contagem do 6x1 — a sequência é medida de descanso a descanso, e o próprio
  // dia de FA entra nela. Ex.: F no sábado 17 e FA no sábado 24 seguido de F no
  // domingo 25 são 7 dias (18 a 24) até o descanso de verdade.
  function quebraSequencia(code, st) {
    if (code === 'FA') return false;
    const k = kind(code, st);
    return k === 'offC' || k === 'offX';
  }

  function prevRun(emp, st) {
    if (emp.prevUnknown) return { run: 0, found: true, unknown: true };
    let run = 0;
    for (let i = emp.prev.length - 1; i >= 0; i--) {
      if (quebraSequencia(emp.prev[i], st)) return { run, found: true };
      run++;
    }
    return { run, found: false };
  }

  /* ---------- Solver (programação dinâmica por colaborador) ---------- */
  // SUN2PEN pune o domingo excedente. Fica abaixo de SHORT e de BIG de
  // propósito: o solver nunca deve furar a meta de folgas nem o 6x1 para
  // evitar um segundo domingo — se a planilha já vier com dois fixos, ele
  // aceita e a validação acusa, em vez de estragar o resto da escala.
  /* GAP1 e GAP1F cobram a ILHA: folga · UM dia trabalhado · folga.

     É o desenho que a operação pede para evitar — o dia do meio, espremido
     entre dois descansos, é o que mais vira atestado, e no fim de semana
     ele cai justamente onde já há menos gente no posto.

     Os dois valores vivem na escala do costDay, que mede equilíbrio de
     carga entre os dias e vale algo entre 5 e 20 pontos, não na escala de
     BIG/SHORT — por isso 60 aqui não é um número grande: são cerca de três
     dias de diferença de carga. Em 8, o valor antigo, a multa quase não
     era sentida.

     60 é o ponto onde a curva para. Medido em 15 cenários (meses que
     começam em dias diferentes, férias, curso, afastamento, conjugada,
     6x1, grupos de 2 a 29): 16 → 20 ilhas, 24 → 14, 40 → 7, 60 → 6, e de
     60 em diante nada muda. O preço é o equilíbrio diário ficar um pouco
     menos parelho — desvio da curva de gente no posto sobe de 1,85 para
     2,23 —, e num dos quinze o pior dia do mês perde uma pessoa. As
     folgas de cada um, o domingo único e a cota semanal não mudam.

     GAP1 olha para trás — a segunda folga da ilha é a que está sendo
     decidida. GAP1F olha para os dois lados e enxerga folga que o solver
     não escolheu: férias, curso, marcação da planilha e o par conjugado.
     Sem ele a ilha se formava de graça contra qualquer folga já travada,
     que é de onde vinham quase todas. */
  const BIG = 1e6, SHORT = 1e5, SUNPEN = 5e4, SUN2PEN = 4e4,  CONJPEN = 2e4, EXTRA = 300, ADJ = 60,
    GAP1 = 60, GAP1F = 60;

/* Não há um ADJ especial para a conjugada, e isso foi medido antes de
   ficar assim.

   A suspeita era que o par do mês, por ser forçado e não pagar
   adjacência, abrisse caminho para OUTROS pares. Não abre: os 60
   pontos de ADJ já são mais caros que qualquer diferença de cobertura
   entre dois dias (dezenas de pontos, e menores quanto maior o grupo),
   então uma segunda folga emendada nunca compensa. Subir o ADJ para
   4.000 com a conjugada ligada deu escala idêntica, dia a dia, em
   fevereiro/2027 — um botão que não mexia em nada. */

  /* A segunda folga da semana que atravessa a virada do mês.

     Ela NÃO pode entrar na meta dura. Meta dura vale SHORT (100.000) por
     folga faltando, contra 10 a 40 do custo de cobertura de um dia — o
     solver então coloca as duas custe o que custar, e foi o que
     aconteceu: dezembro fechou com os dias 28 a 31 abaixo do efetivo em
     todos os turnos, porque todo mundo tirou duas folgas num toco de
     quatro dias. A folga cabia no calendário e não cabia na operação.

     Aqui ela vale um pouco mais que o custo MÉDIO de cobertura daquele
     grupo no mês. Não pode ser constante: o custo de um dia cresce com
     1/tamanho do grupo, então um número fixo que equilibra um grupo de
     seis ganha sempre num grupo de trinta, e todo mundo tira as duas de
     novo. Sendo relativo, a conta é a mesma em qualquer grupo — vale a
     pena folgar num dia mais vazio que a média, e não vale num dia mais
     cheio.

     O efeito é o que a operação pede: os primeiros pegam a segunda folga
     nos dias leves; quando a última semana começa a esvaziar, ela passa
     a custar mais que a média e os seguintes ficam com uma, com a
     segunda caindo no mês que vem — que é o direito deles, e lá a semana
     inteira está disponível para acomodá-la. */
  const ABERTA_FATOR = 1.1;

  function solveEmp(emp, ctx, costDay) {
    const { D, dow, st } = ctx;
    const maxRun = st.maxRun;
    // estado fixo do dia (fixos + edições manuais)
    const fx = new Array(D); let counted = 0, sunAvail = 0;
    for (let d = 0; d < D; d++) {
      const code = emp.fixed[d] || emp.manual[d];
      const k = kind(code, st);
      // `quebra` separa "é folga" de "zera a sequência": o FA é folga para a
      // meta, mas a sequência do 6x1 atravessa ele.
      fx[d] = { k, quebra: quebraSequencia(code, st), sun: dow[d] === 0 && (code === 'F' || code === 'AF' || code === 'CH') };
      if (k === 'offC') counted++;
      if (dow[d] === 0 && k === 'free') sunAvail++;
    }
    /* A meta dura é o PISO; o ideal é só o topo de uma faixa.

       Entre um e outro está a segunda folga da semana da virada, que é
       direito mas não é obrigação deste mês. Dentro da faixa o solver
       não paga nada — nem SHORT por faltar, nem EXTRA por sobrar —, e
       quem decide é o custo de cobertura do dia contra ABERTA. */
    /* O preço da segunda folga da virada, medido contra o custo médio de
       cobertura DESTE grupo neste mês — ver ABERTA_FATOR. */
    const ABERTA = (costDay.reduce((a, b) => a + b, 0) / Math.max(1, D)) * ABERTA_FATOR;
    const piso = emp.req.requiredMin != null ? emp.req.requiredMin : emp.req.required;
    const need = Math.max(0, piso - counted);
    const needMax = Math.max(need, emp.req.required - counted);
    const pr = prevRun(emp, st);
    const r0 = Math.min(pr.run, maxRun);
    const prevOff = pr.found && pr.run === 0 && !pr.unknown;
    const anyFree = fx.some((x) => x.k === 'free');
    if (!anyFree) return { gen: new Array(D).fill(''), cost: 0 };
    const isOff = (d) => d >= 0 && d < D && (fx[d].k === 'offC' || fx[d].k === 'offX');
    const adjFixed = (d) => (isOff(d - 1) || isOff(d + 1) || (d === 0 && prevOff) ? ADJ : 0);

    /* Cota semanal. No 5x2 cada semana de segunda a domingo tem a sua, e o
       domingo é onde ela é cobrada. `semIdx[d]` diz de que semana é o dia e
       `semAlvo[s]` quanto ela pede; `semFecha[d]` marca o dia em que a
       conta é conferida — o domingo, ou o último dia do mês na semana que
       fica aberta. Fora do 5x2 nada disso existe e o laço nem olha. */
    const temCota = !!(emp.req.semanas && emp.req.alvos);
    const semIdx = new Int8Array(D), semFecha = new Int8Array(D);
    const semAlvo = temCota ? emp.req.alvos : [];
    const semPiso = temCota && emp.req.minimos ? emp.req.minimos : semAlvo;
    if (temCota) {
      emp.req.semanas.forEach((s, i) => {
        for (let d = s.ini; d <= s.fim; d++) semIdx[d] = i;
        /* 1 = fecha duro (semana inteira dentro do mês: faltar é erro).
           2 = fecha brando (semana da virada: o piso é duro, o que passa
           dele é preferência que perde para a cobertura). */
        /* 2 = fecha brando: o que não couber cabe no mês seguinte.
           A virada sem histórico fecha FIRME, mas num alvo
           proporcional — ver alvosDaSemana. */
        semFecha[s.fim] = s.aberta ? 2 : 1;
      });
    }
    /* Estados da cota semanal: 0, 1, 2 e 3 folgas.

       Eram três (0, 1, 2) e o 2 saturava, o que escondia a folga a mais:
       uma semana com duas folgas geradas MAIS um dia travado na planilha
       — o AF do aniversariante é o caso que trouxe isso à tona — fechava
       com três e o estado continuava dizendo 2, então `fechaCota` não
       cobrava nada. Com o quarto estado o excedente aparece e custa BIG,
       e o solver gera uma folga a menos naquela semana, que é o certo:
       o AF é uma das duas, não um terceiro dia. */
    const COTA = temCota ? 4 : 1;
    const teto = (w) => Math.min(w, COTA - 1);

    /* Folgas seguidas que o mês anterior já deixou abertas. Sem isso, um mês
       que termina em duas folgas ganharia uma terceira no dia 1º. */
    let fr0 = 0;
    if (!pr.unknown) {
      for (let i = emp.prev.length - 1; i >= 0 && fr0 < 2; i--) {
        const k = kind(emp.prev[i], st);
        if (k === 'offC' || k === 'offX') fr0++; else break;
      }
    }

    function dp(forced) {
      const Kc = need + 8;
      const R = maxRun + 1;
      /* Folga que o solver não escolhe: férias, curso, marcação da
         planilha — e o par conjugado, que chega aqui como dia forçado.
         O par tinha de entrar: enquanto não entrava, a ilha se formava
         encostando nele, e era a única que sobrava no modo conjugada. */
      const offFixo = (d) => d >= 0 && d < D && (isOff(d) || !!(forced && forced[d]));
      const gapFixed = (d) => ((offFixo(d + 2) && !offFixo(d + 1))
        || (offFixo(d - 2) && !offFixo(d - 1)) ? GAP1F : 0);
      // `s` = já folgou algum domingo. O excedente não é contado no estado e
      // sim cobrado na hora: cada domingo depois do primeiro paga SUN2PEN.
      // Contar "0, 1, 2+" no estado não servia — o 2 virava absorvente e o
      // terceiro domingo saía de graça, então a planilha que já vinha com
      // dois ganhava um terceiro do gerador.
      /* `fr` = folgas seguidas que vêm de trás, travado em 2. Era um bit só
         ("ontem foi folga"), o que permitia a terceira folga sair por 120
         pontos de penalidade — barato demais perto do resto. Com três
         estados o solver enxerga o bloco inteiro e a terceira custa BIG.
         Trava em 2 porque é só isso que a regra precisa saber: a partir
         daí qualquer folga nova já é a proibida. */
      /* O estado do domingo deixa de ser um bit e passa a contar, com
         teto. Contar sem teto não serve: o valor máximo viraria estado
         absorvente e o domingo seguinte sairia de graça — foi o mesmo
         erro que o comentário do SUN2PEN já registra. */
      const equi = equilibrada(st);
      const TETO_DOM = tetoDomingos(st);
      const NS = TETO_DOM + 1;
      const S = R * (Kc + 1) * NS * 3 * COTA;
      const idx = (run, k, s, fr, w) => ((((run * (Kc + 1) + k) * NS + s) * 3 + fr) * COTA) + (w || 0);
      /* O piso continua 1 e o que muda é o TETO: 1 no regime de hoje,
         2 no equilibrado. Dentro da faixa não há empurrão nenhum, e
         isso foi medido: com um empurrão para o ideal, por menor que
         fosse, TODOS acabavam com exatamente 2 domingos, e aí o dia
         volta a depender do calendário — 11,6 pessoas de folga num mês
         de 5 domingos contra 14,5 num de 4. Sem empurrão, quem decide
         é o peso do dia, e o domingo fica estável perto de 11 nos dois
         casos, com cada um levando 1 ou 2. */
      const domExtra = (s, ehDom) => (ehDom && s >= TETO_DOM ? SUN2PEN : 0);
      const maisDom = (s, ehDom) => (ehDom ? Math.min(s + 1, TETO_DOM) : s);
      // Dia de folga que já vem travado na planilha não é recusado — o
      // solver não pode mudá-lo. Ele só conta, para não encostar outra.
      const maisUma = (fr) => Math.min(fr + 1, 2);
      const tresSeguidas = (fr) => (fr >= 2 ? BIG : 0);
      let cur = new Float64Array(S).fill(Infinity);
      cur[idx(r0, 0, 0, Math.min(fr0, 2), 0)] = 0;
      const back = [];
      for (let d = 0; d < D; d++) {
        const nxt = new Float64Array(S).fill(Infinity);
        const bp = new Int32Array(S).fill(-1); const bc = new Int8Array(S);
        const f = fx[d];
        const fecha = temCota && semFecha[d];
        const alvoSem = temCota ? semAlvo[semIdx[d]] : 0;
        for (let run = 0; run < R; run++) for (let k = 0; k <= Kc; k++) for (let s = 0; s < NS; s++) for (let fr = 0; fr < 3; fr++) for (let w = 0; w < COTA; w++) {
          const i = idx(run, k, s, fr, w); const c0 = cur[i]; if (c0 === Infinity) continue;
          /* No dia que fecha a semana, a cota é conferida: o estado segue
             para o dia seguinte zerado, e quem não bateu o alvo paga BIG.
             Cobrar aqui, e não no fim do mês, é o que torna a regra
             semanal — no total mensal, 4+0 fecha igual a 2+2. */
          const relax = (j, c, ch) => { if (c < nxt[j]) { nxt[j] = c; bp[j] = i; bc[j] = ch; } };
          // Cota da semana: `folgou` diz se o dia gastou uma. No dia que
          // fecha, o estado sai zerado e a diferença para o alvo custa BIG.
          const proxW = (folgou) => (fecha ? 0 : (folgou ? Math.min(w + 1, COTA - 1) : w));
          /* Fechamento duro: bater o alvo ou pagar BIG. Fechamento brando
             (semana da virada): abaixo do PISO ainda é BIG — ficar sem
             folga nenhuma não se justifica —, e entre o piso e o alvo
             custa ABERTA por folga faltando, que é da ordem do custo de
             cobertura e perde dele quando o dia está cheio. Passar do
             alvo continua proibido em qualquer semana. */
          const fechaCota = (folgou) => {
            if (!fecha) return 0;
            const n = folgou ? w + 1 : w;
            if (fecha === 1) return n !== alvoSem ? BIG : 0;
            if (n > alvoSem) return BIG;
            const pisoSem = semPiso[semIdx[d]];
            if (n < pisoSem) return BIG;
            return (alvoSem - n) * ABERTA;
          };
          // Folga gerada não passa do alvo da semana. Dia travado na
          // planilha passa — o solver não pode mudá-lo, e o validador acusa.
          const cotaCheia = temCota && w >= alvoSem;
          if (f.k !== 'free') {
            if (f.k === 'work') {
              const over = run + 1 > maxRun;
              relax(idx(Math.min(run + 1, maxRun), k, s, 0, proxW(false)), c0 + (over ? BIG : 0) + fechaCota(false), 0);
            } else if (!f.quebra) {
              // FA já lançado na planilha: não trabalha, mas a sequência de
              // trabalho segue. Para folgas seguidas ele conta como folga.
              const over = run + 1 > maxRun;
              relax(idx(Math.min(run + 1, maxRun), k, s, maisUma(fr), proxW(true)), c0 + (over ? BIG : 0) + fechaCota(true), 0);
            } else relax(idx(0, k, s || (f.sun ? 1 : 0), maisUma(fr), proxW(true)), c0 + domExtra(s, f.sun) + fechaCota(true), 0);
            continue;
          }
          const fd = forced && forced[d];
          if (fd) {
            // O F do domingo zera a sequência de trabalho; o FA colado nele, não.
            if (k + 1 <= Kc) {
              if (fd === 'FA') {
                const over = run + 1 > maxRun;
                relax(idx(Math.min(run + 1, maxRun), k + 1, s, maisUma(fr), proxW(true)),
                  c0 + costDay[d] + adjFixed(d) * 0.5 + (over ? BIG : 0) + tresSeguidas(fr) + fechaCota(true), 2);
              } else {
                relax(idx(0, k + 1, maisDom(s, dow[d] === 0), maisUma(fr), proxW(true)),
                  c0 + costDay[d] + adjFixed(d) * 0.5 + domExtra(s, dow[d] === 0) + tresSeguidas(fr) + fechaCota(true), 1);
              }
            }
            continue;
          }
          // trabalhar
          const over = run + 1 > maxRun;
          relax(idx(Math.min(run + 1, maxRun), k, s, 0, proxW(false)), c0 + (over ? BIG : 0) + fechaCota(false), 0);
          // folgar
          if (k + 1 <= Kc && !cotaCheia) {
            const pen = costDay[d] + (fr ? ADJ : 0) + adjFixed(d) + gapFixed(d)
              + (run === 1 && !(pr.unknown && d - 2 < 0) ? GAP1 : 0);
            relax(idx(0, k + 1, maisDom(s, dow[d] === 0), maisUma(fr), proxW(true)),
              c0 + pen + domExtra(s, dow[d] === 0) + tresSeguidas(fr) + fechaCota(true), 1);
          }
        }
        back.push({ bp, bc });
        cur = nxt;
      }
      let best = Infinity, bi = -1;
      for (let run = 0; run < R; run++) for (let k = 0; k <= Kc; k++) for (let s = 0; s < NS; s++) for (let fr = 0; fr < 3; fr++) for (let w = 0; w < COTA; w++) {
        const i = idx(run, k, s, fr, w); if (cur[i] === Infinity) continue;
        // Exatamente 1 domingo: a falta é punida aqui, o excedente já foi
        // cobrado dia a dia por domExtra().
        // Faixa livre entre o piso e o ideal: abaixo do piso é falta de
        // verdade, acima do ideal é folga a mais, e no meio é a segunda
        // folga da virada, que não se cobra nem se proíbe.
        const faltou = k < need ? (need - k) * SHORT : 0;
        const sobrou = k > needMax ? (k - needMax) * EXTRA : 0;
        /* Ficar sem nenhum domingo é falta dura, e continua sendo. O
           piso é 1 nos dois regimes; o que o equilibrado solta é o
           teto, não o piso. */
        const pisoDom = Math.min(1, sunAvail);
        let c = cur[i] + faltou + sobrou + Math.max(0, pisoDom - s) * SUNPEN;
        if (c < best) { best = c; bi = i; }
      }
      const gen = new Array(D).fill('');
      let i = bi;
      for (let d = D - 1; d >= 0; d--) {
        const { bp, bc } = back[d];
        if (bc[i] === 1) gen[d] = 'F'; else if (bc[i] === 2) gen[d] = 'FA';
        i = bp[i];
      }
      return { gen, cost: best };
    }

    /* ---------- A FOLGA CONJUGADA ----------

       Uma vez no mês, as duas folgas de uma semana saem coladas. Não é
       folga a mais: é a mesma cota da semana, junta — o total do mês não
       muda, e por isso a mudança não custa efetivo.

       Três decisões, todas medidas antes de escolher:

       1. O par fica DENTRO de uma semana de segunda a domingo, o que
          exclui domingo+segunda. Sábado+domingo continua valendo, porque
          os dois são da mesma semana. Assim uma semana aparece com as
          duas folgas juntas, que é o que a regra promete; um par que
          atravessa a virada deixaria duas semanas com uma folga colada
          em cada, e nenhuma com as duas.

       2. Um candidato por semana, o par mais barato dela, em vez dos
          trinta pares do mês. Medido num grupo de 29: varrer tudo leva
          10,3s contra 2,2s, e a cobertura sai praticamente igual. O que
          decide é em que SEMANA o par cai, não qual dos pares daquela
          semana.

       3. Os dois dias são F. Antes existia um código próprio (FA) para o
          segundo dia, colado ao domingo — e ele trazia um defeito
          silencioso: o FA não registrava o domingo como "o domingo
          daquela pessoa", e o solver devolvia um segundo domingo de
          folga mais adiante. Medido: 41 domingos para 29 pessoas, contra
          os 29 que a regra pede. Com dois F o problema não existe,
          porque o domingo entra pela porta normal. */
    /* ctx.faOn vinha fixo em true desde que a folga agrupada saiu. É
       aqui que a conjugada deixa de ser de todos: quem não está na
       metade da vez passa direto, com as duas folgas soltas da semana. */
    const conjugadaOn = ctx.faOn && recebeConjugada(emp, st, ctx.month);
    if (conjugadaOn) {
      /* Par que já veio da planilha (férias coladas não contam — o que
         interessa é folga encostada em folga) não é substituído. */
      const ehOff = (d) => d >= 0 && d < D && (fx[d].k === 'offC' || fx[d].k === 'offX');
      const jaTemPar = fx.some((x, d) => d + 1 < D
        && (x.k === 'offC' || x.k === 'offX') && (fx[d + 1].k === 'offC' || fx[d + 1].k === 'offX'));
      if (!jaTemPar) {
        /* Tentei também escolher o par comparando as ESCALAS prontas,
           contando as ilhas de cada resultado. Não mudou um número
           sequer das quinze medições — o filtro de candidato abaixo já
           pega o que havia para pegar —, então ficou de fora. */
        let best = dp(null); best.cost += CONJPEN;
        let melhorDaSemana = -1, custoDaSemana = Infinity;
        const tentar = () => {
          if (melhorDaSemana < 0) return;
          const d0 = melhorDaSemana;
          const r = dp({ [d0]: 'F', [d0 + 1]: 'F' });
          if (r.cost < best.cost) best = r;
          melhorDaSemana = -1; custoDaSemana = Infinity;
        };
        /* O par não pode nascer a um dia de distância de outra folga:
           folga · dia trabalhado · par é a mesma ilha que a multa evita
           no resto do mês, e era de onde vinha quase todo o resíduo no
           modo conjugada. Aqui vale como preço, não como proibição: se
           a semana inteira só tiver candidatos assim, o par ainda sai —
           perder a conjugada do mês seria pior que a ilha. */
        const ilhaAoLado = (d) => (ehOff(d - 2) && !ehOff(d - 1)) || (ehOff(d + 3) && !ehOff(d + 2));
        for (let d = 0; d + 1 < D; d++) {
          /* Domingo é o último dia da semana: um par que começa nele
             atravessa a virada. */
          if (dow[d] !== 0 && fx[d].k === 'free' && fx[d + 1].k === 'free') {
            const c = costDay[d] + costDay[d + 1] + (ilhaAoLado(d) ? GAP1F * 2 : 0);
            if (c < custoDaSemana) { custoDaSemana = c; melhorDaSemana = d; }
          }
          if (dow[d] === 0) tentar();
        }
        tentar();
        return best;
      }
    }
    return dp(null);
  }

  function isNonWorking(code) { return !!code; } // convenção da planilha: trabalhando = célula vazia

  function generate(model, st, opts = {}) {
    const D = model.month.days, dow = model.month.dow;
    const ctx = { D, dow, st, faOn: true, month: model.month };
    /* O AF do aniversariante entra antes da distribuição: a data é fixa e
       o solver precisa enxergá-la como ponto travado, não escolher em
       cima dela. É idempotente — decide sempre a partir de `_fixed0`, o
       que veio na planilha —, então rodar de novo não empilha nada. */
    aplicarAniversarios(model, st);
    for (const sheet of model.sheets) for (const block of sheet.blocks) {
      const all = block.groups.flatMap((g) => g.emps);
      for (const g of block.groups) for (const e of g.emps) {
        e.req = requirement(e, sheet, D, st, dow);
        if (!opts.keep) e.gen = new Array(D).fill('');
        e._g = g;
      }
      for (const g of block.groups) {
        g.prevUnknown = g.emps.every((e) => e.prev.every((c) => !c));
        for (const e of g.emps) e.prevUnknown = g.prevUnknown;
      }
      const loadG = new Map(block.groups.map((g) => [g, new Array(D).fill(0)]));
      const loadB = new Array(D).fill(0);
      const add = (e, sign) => {
        const lg = loadG.get(e._g);
        for (let d = 0; d < D; d++) if (isNonWorking(eff(e, d))) { lg[d] += sign; loadB[d] += sign; }
      };
      all.forEach((e) => add(e, 1));
      /* O equilíbrio diário mira uma curva que não é mais plana.

         O custo é quadrático na quantidade de gente já de folga no dia,
         o que espalha as folgas por igual. Espalhar por igual é o certo
         quando todos os dias pesam o mesmo — e o domingo não pesa: tem
         menos voo. Multiplicar o custo do domingo por PESO_DOM torna
         folgar nele mais barato, e o equilíbrio passa a se dar com mais
         gente de folga ali, que é o que a operação pede. */
      const pesoDia = (d) => pesoDoDia(st, dow[d]);
      const cost = (e, ei) => {
        const lg = loadG.get(e._g); const gsz = e._g.emps.length; const bsz = all.length;
        return Array.from({ length: D }, (_, d) =>
          ((2 * lg[d] + 1) * (12 / Math.max(3, gsz))
            + 0.35 * (2 * loadB[d] + 1) * (12 / Math.max(6, bsz))) * pesoDia(d) +
          0.002 * ((d * 7 + ei * 13) % 17));
      };
      const freeCount = (e) => e.fixed.filter((c, d) => !c && !e.manual[d]).length;
      /* Quem tem menos dias livres primeiro: é quem tem menos saída.
         O desempate pelo "dourado" saiu junto com a folga agrupada — ele
         dava a vez a quem tinha o X na planilha, e numa regra em que a
         conjugada é de todos isso seria privilégio sem motivo, decidido
         por uma coluna que nem existe mais. Resta a ordem da planilha,
         que é estável e não premia ninguém. */
      const order = all.map((e, i) => [e, i]).sort((a, b) => (freeCount(a[0]) - freeCount(b[0])) || (a[1] - b[1]));
      const passes = opts.passes ?? 5;
      for (let p = 0; p < passes; p++) {
        const seq = p === 0 ? order : all.map((e, i) => [e, i]);
        for (const [e, ei] of seq) {
          add(e, -1); e.gen = new Array(D).fill(''); add(e, 1);
          const r = solveEmp(e, ctx, cost(e, ei));
          add(e, -1); e.gen = r.gen.map((g, d) => (e.fixed[d] || e.manual[d] ? '' : g)); add(e, 1);
        }
      }
    }
    validate(model, st);
    return model;
  }

  /* ---------- Validação ---------- */
  function validate(model, st) {
    const D = model.month.days, dow = model.month.dow;
    let issues = 0;
    for (const sheet of model.sheets) for (const block of sheet.blocks) for (const g of block.groups) {
      for (const e of g.emps) {
        if (!e.req) e.req = requirement(e, sheet, D, st, dow);
        const codes = Array.from({ length: D }, (_, d) => eff(e, d));
        const list = [];
        const allL = codes.every((c) => c === 'L');
        /* O AF que o painel lançou pela coluna de aniversário conta como
           uma das folgas da semana — foi decisão da operação. A opção
           "AF conta na meta" continua valendo para os AF que já vinham
           digitados na planilha, que são outra coisa: ali o painel não
           sabe de onde vieram nem por quê. */
        const afAniv = e.aniversario != null && kind('AF', st) !== 'offC' ? 1 : 0;
        const counted = codes.filter((c) => kind(c, st) === 'offC').length + afAniv;
        const offs = codes.filter((c) => { const k = kind(c, st); return k === 'offC' || k === 'offX'; }).length;
        // sequência (inclui mês anterior)
        const pr = prevRun(e, st);
        let run = pr.run, maxSeen = 0, runStart = pr.run ? -pr.run : 0, worst = null;
        if (!pr.found && e.prev.length) list.push({ tipo: 'historico', lv: 'aviso', t: `Sem folga nos ${e.prev.length} dias do mês anterior — tratei como ${e.prev.length} dias trabalhados` });
        let temFAnaSeq = false, faNaSeq = false;
        for (let d = 0; d < D; d++) {
          if (quebraSequencia(codes[d], st)) { run = 0; runStart = d + 1; faNaSeq = false; }
          else {
            if (codes[d] === 'FA') faNaSeq = true;
            run++;
            if (run > maxSeen) { maxSeen = run; worst = [runStart, d]; temFAnaSeq = faNaSeq; }
          }
        }
        if (maxSeen > st.maxRun) {
          const a = worst[0] < 0 ? 'desde o mês anterior' : `dia ${worst[0] + 1}`;
          const porFA = temFAnaSeq ? ' — a FA no meio (código antigo) não quebra a sequência' : '';
          list.push({ tipo: 'sequencia', lv: 'erro', t: `${maxSeen} dias seguidos sem folga (${a} até o dia ${worst[1] + 1})${porFA}` });
        }
        /* O piso, e não o ideal. No 5x2 a semana que atravessa a virada
           pode fechar com uma folga só, com a outra caindo no mês
           seguinte; cobrar o ideal aqui acusaria falta onde a regra
           permite. Fora do 5x2 os dois números são o mesmo. */
        const piso = e.req.requiredMin != null ? e.req.requiredMin : e.req.required;
        if (!allL && counted < piso) list.push({ tipo: 'piso', lv: 'erro', t: `Faltam ${piso - counted} folga(s): tem ${counted} de ${piso}` });

        /* Cota semanal do 5x2: 2 folgas em cada semana de segunda a
           domingo. O total do mês não diz nada sobre isso — 4 numa semana e
           0 na seguinte somam os mesmos 8 de 2+2+2+2. */
        if (!allL && e.req.semanas && e.req.alvos) {
          e.req.semanas.forEach((sm, i) => {
            let n = 0;
            for (let d = sm.ini; d <= sm.fim; d++) {
              const k = kind(codes[d], st);
              if (k === 'offC' || k === 'offX') n++;
            }
            const alvo = e.req.alvos[i];
            if (n === alvo) return;
            const faixa = `dias ${sm.ini + 1} a ${sm.fim + 1}`;

            /* A semana que atravessa a virada do mês. Ela não fecha aqui:
               os dias que faltam estão no mês seguinte, e a regra de
               segunda a domingo permite que a segunda folga caia lá. O
               que não se pode é ela ficar sem nenhuma. */
            if (sm.aberta) {
              const falta = alvo - n;
              if (n < (e.req.minimos ? e.req.minimos[i] : 1)) {
                list.push({ tipo: 'virada', lv: 'erro', t: `Semana da virada (${faixa}) sem folga nenhuma — `
                  + 'ela precisa de pelo menos uma dentro deste mês' });
              } else if (falta > 0) {
                list.push({ tipo: 'virada', lv: 'info', t: `Semana da virada (${faixa}) com ${n} folga(s) de ${alvo}: `
                  + `${falta} precisa(m) cair nos primeiros dias do mês seguinte, para fechar a semana de segunda a domingo` });
              }
              return;
            }
            if (sm.antes && alvo < e.req.porSemana) {
              // A semana da virada já entrou devendo: o mês anterior é que
              // não entregou a parte dele, e aqui não cabe mais.
              list.push({ tipo: 'virada', lv: 'aviso', t: `Semana da virada (${faixa}) com ${n} folga(s) de ${alvo} — `
                + `${sm.antes} dia(s) dessa semana ficaram no mês anterior; confira lá` });
            } else {
              list.push({ tipo: 'semana', lv: 'erro', t: `Semana ${i + 1} (${faixa}) com ${n} folga(s) — o 5x2 pede ${alvo}` });
            }
          });
        }

        /* Folgas seguidas. Duas são aceitas (é o fim de semana da folga
           agrupada); três não, em nenhum regime. Férias não entram: um mês
           de férias é um bloco de 30 folgas e acusar isso seria ruído. */
        if (!allL) {
          let fseq = 0, fini = 0, piorF = 0, ondeF = null;
          for (let d = 0; d < D; d++) {
            const c = codes[d];
            const k = kind(c, st);
            const folga = (k === 'offC' || k === 'offX') && c !== 'L';
            if (folga) { if (!fseq) fini = d; fseq++; if (fseq > piorF) { piorF = fseq; ondeF = [fini, d]; } }
            else fseq = 0;
          }
          if (piorF >= 3) {
            const quais = [];
            for (let d = ondeF[0]; d <= ondeF[1]; d++) quais.push(`${d + 1} (${DOW[dow[d]]}, ${codes[d]})`);
            list.push({ tipo: 'coladas', lv: 'erro', t: `${piorF} folgas seguidas — dias ${quais.join(', ')}. O limite é 2` });
          }
        }
        // Domingo de folga: exatamente um por mês. Férias (L) não entram —
        // quem está de férias no domingo não "gastou" o domingo dele.
        const sunDays = codes.map((c, d) => (dow[d] === 0 && (c === 'F' || c === 'AF' || c === 'CH') ? d : -1)).filter((d) => d >= 0);
        const sunOff = sunDays.length > 0;
        const sunBlocked = codes.every((c, d) => dow[d] !== 0 || (c && c !== 'F' && c !== 'AF' && c !== 'CH'));
        if (!sunOff && !allL) {
          list.push(sunBlocked
            ? { tipo: 'domingo-zero', lv: 'info', t: 'Nenhum domingo livre (férias/curso em todos)' }
            : { tipo: 'domingo-zero', lv: 'erro', t: 'Sem domingo de folga no mês' });
        }
        const tetoDom = tetoDomingos(st);
        if (sunDays.length > tetoDom) {
          const quais = sunDays.map((d) => d + 1).join(', ');
          const fixos = sunDays.filter((d) => e.fixed[d]).length;
          const origem = fixos === sunDays.length ? ' — todos já vinham na planilha, ajuste no Excel'
            : fixos ? ' — ' + fixos + ' já vinha na planilha' : '';
          const certo = tetoDom === 1 ? 'o certo é 1 por mês' : `o limite deste regime é ${tetoDom} por mês`;
          list.push({ tipo: 'domingo', lv: 'erro', t: `${sunDays.length} domingos de folga (dias ${quais}) — ${certo}${origem}` });
        }
        /* A folga conjugada: duas folgas coladas DENTRO da mesma semana.

           O código FA saiu de cena — o par agora são dois F —, mas ele
           continua sendo lido: meses fechados e planilhas antigas têm FA
           gravado, e ali ele vale como folga do mesmo jeito. */
        const pares = [];
        for (let d = 0; d + 1 < D; d++) {
          if (dow[d] === 0) continue;                 // o par não atravessa a virada da semana
          if (ehFolga(codes[d], st) && ehFolga(codes[d + 1], st)) pares.push(d);
        }
        const faDays = codes.map((c, d) => (c === 'FA' ? d : -1)).filter((d) => d >= 0);
        /* Só cobra de quem está na metade da vez. Sem isso, metade do
           quadro sairia com "sem folga conjugada no mês" — um aviso
           verdadeiro e errado ao mesmo tempo: a pessoa não tinha mesmo
           de ter, e o painel estaria acusando a própria regra. */
        if (st.conjugada && recebeConjugada(e, st, model.month)) {
          if (!pares.length) {
            const temEspaco = codes.some((c, d) => d + 1 < D && dow[d] !== 0
              && !e.fixed[d] && !e.manual[d] && !e.fixed[d + 1] && !e.manual[d + 1]);
            list.push(temEspaco
              ? { tipo: 'conjugada', lv: 'aviso', t: 'Sem folga conjugada no mês — nenhuma semana coube com as duas juntas' }
              : { tipo: 'conjugada', lv: 'info', t: 'Sem espaço para a folga conjugada (férias, curso ou afastamento)' });
          } else if (pares.length > 1) {
            list.push({ tipo: 'conjugada', lv: 'aviso', t: `${pares.length} pares de folgas coladas — o combinado é 1 por mês` });
          }
        }
        /* A ILHA: folga, UM dia trabalhado, folga.

           O solver evita o desenho, mas não manda em folga marcada na
           planilha nem em férias, curso e afastamento — e é aí que a
           ilha aparece. Por isso ela é acusada e não corrigida: quem
           digitou pode ter tido motivo, e o lugar de decidir é a tela.

           O dia do meio sai nomeado porque a conversa é sobre ele: o
           fim de semana é o caso que pesa, já que o dia espremido cai
           onde há menos gente no posto. */
        const DIA_SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
        // Qualquer dia em que a pessoa não aparece: folga, férias, curso,
        // afastamento. Do ponto de vista de quem fica no posto, e de quem
        // pensa em emendar, os quatro são a mesma coisa.
        const foraDoPosto = (d) => {
          if (d < 0 || d >= D) return false;
          const k = kind(codes[d], st);
          return k === 'offC' || k === 'offX';
        };
        const ilhas = [];
        for (let d = 0; d + 2 < D; d++) {
          const meio = d + 1;
          if (foraDoPosto(d) && !foraDoPosto(meio) && foraDoPosto(d + 2)) ilhas.push(meio);
        }
        if (ilhas.length) {
          const fds = ilhas.filter((d) => dow[d] === 0 || dow[d] === 6);
          const meio = ilhas.filter((d) => dow[d] !== 0 && dow[d] !== 6);
          const lista1 = (ds) => ds.map((d) => `${d + 1} (${DIA_SEM[dow[d]]})`).join(', ');
          /* A de fim de semana entra como ERRO, junto das regras
             quebradas: é a do relato, cai onde há menos gente no posto e
             some o fim de semana inteiro de quem emenda. A de meio de
             semana fica em aviso — incomoda menos e nem sempre é descuido. */
          if (fds.length) {
            list.push({ tipo: 'ilha', lv: 'erro',
              t: `${fds.length === 1 ? 'Dia de fim de semana trabalhado sozinho entre duas folgas'
                : `${fds.length} dias de fim de semana trabalhados sozinhos entre duas folgas`}`
                + `: ${lista1(fds)} — é onde mais falta gente no posto` });
          }
          if (meio.length) {
            list.push({ tipo: 'ilha', lv: 'aviso',
              t: `${meio.length === 1 ? 'Dia trabalhado sozinho entre duas folgas'
                : `${meio.length} dias trabalhados sozinhos entre duas folgas`}: ${lista1(meio)}` });
          }
        }
        /* CURSO EM FIM DE SEMANA.

           Curso marcado em sábado ou domingo custa caro duas vezes: o
           dia é o de menos gente no posto, e quem faz o curso perde o
           fim de semana sem receber folga por isso. Quase sempre é
           descuido de quem lançou, não decisão. */
        {
          /* O ajudante de listagem é redeclarado aqui de propósito: o do
             bloco da ilha morre com aquele bloco, e usá-lo daqui dava
             ReferenceError só quando havia curso na planilha — erro que
             passa por qualquer teste rodado sem curso. */
          const diaECoisa = (ds) => ds.map((d) => `${d + 1} (${DIA_SEM[dow[d]]})`).join(', ');
          const fds = [];
          for (let d = 0; d < D; d++) {
            if (dow[d] !== 0 && dow[d] !== 6) continue;
            const c = String(eff(e, d) || '').trim().toUpperCase();
            if (c === 'CH') fds.push(d);
          }
          if (fds.length) {
            list.push({ tipo: 'curso-fds', lv: 'aviso',
              t: `${fds.length} dia(s) de curso em fim de semana: ${diaECoisa(fds)}`
                + ' — é quando há menos gente no posto, e o colaborador perde o fim de semana' });
          }
        }

        /* QUANTOS DOMINGOS, dito em voz alta.

           O erro já existe para quem passa do teto. Isto é outra coisa:
           é mostrar quem ficou com UM domingo e quem ficou com TRÊS,
           mesmo quando o regime permite, porque é aí que nasce a
           reclamação de "fulano folgou três domingos e eu um". Fica em
           info: não é regra quebrada, é o que o senhor quer enxergar. */
        if (!allL && sunDays.length <= tetoDom) {
          /* Zero domingos JÁ é cobrado acima, como erro — eu havia
             acrescentado uma segunda regra para isso sem procurar
             direito, e a mesma pessoa saía com dois avisos dizendo a
             mesma coisa. Aqui fica só o que faltava mesmo: quem está
             dentro do permitido, porém fora do que o regime dá como
             normal. */
          if (sunDays.length && sunDays.length !== tetoDom) {
            /* Dentro do permitido, mas fora do que o regime dá como
               normal. Não é regra quebrada: é o que faz um colaborador
               perguntar por que o colega folgou dois domingos e ele um. */
            list.push({ tipo: 'domingo-conta', lv: 'info',
              t: `${sunDays.length} domingo(s) de folga (dias ${sunDays.map((d) => d + 1).join(', ')})`
                + ` — neste regime o comum são ${tetoDom}` });
          }
        }

        if (!e.req.known) list.push({ tipo: 'ch', lv: 'info', t: `Carga horária ${e.ch ?? '—'} não está na tabela CH; usei ${e.req.required} folgas` });
        const hours = e.req.maxH != null ? (e.ch - e.req.jorn * counted) : null;
        e.stat = { counted, offs, required: e.req.required, maxRun: maxSeen, sunOff, sun: sunDays.length,
          fa: pares.length, conjugadas: pares.length, faLegado: faDays.length,
          ilhas: ilhas.length, ilhasFds: ilhas.filter((d) => dow[d] === 0 || dow[d] === 6).length,
          hours, maxH: e.req.maxH, allL };
        e.issues = list;
        issues += list.filter((x) => x.lv === 'erro').length;
      }
      g.work = Array.from({ length: D }, (_, d) => g.emps.filter((e) => !eff(e, d)).length);
    }
    issues += marcarRepetidos(model);
    model.errorCount = issues;
    return model;
  }

  /* ---------- Aniversário ----------

     O ano não interessa: o que a escala precisa é do dia e do mês. A
     célula pode vir de três jeitos, e os três acontecem no mesmo arquivo:
     data de verdade (serial do Excel), texto "20/06", ou texto com ano
     "20/06/1989". Fórmula quebrada (#REF!, #N/D) e célula vazia voltam
     nulo em silêncio — é ausência de dado, não erro de leitura. */
  function diaMes(v, d1904) {
    if (v == null || v === '') return null;
    if (typeof v === 'number') {
      if (!(v > 20000 && v < 80000)) return null;        // não é data: é CH, matrícula, contador
      const d = serialToDate(v, d1904);
      return { dia: d.getUTCDate(), mes: d.getUTCMonth() + 1 };
    }
    const m = /^\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,2})(?:\s*[\/\-.]\s*\d{2,4})?\s*$/.exec(String(v));
    if (!m) return null;
    const dia = +m[1], mes = +m[2];
    if (dia < 1 || dia > 31 || mes < 1 || mes > 12) return null;
    return { dia, mes };
  }

  /* Acha a coluna de aniversário pelo conteúdo, quando ela não tem
     cabeçalho — que é o caso das escalas em uso.

     Exige que a maioria das linhas pareça dia/mês E que haja variedade: a
     mesma data repetida em todo mundo é data de outra coisa (vigência,
     competência), não aniversário. Varre da direita das colunas de dia
     até o fim, e devolve a primeira que passa nos dois crivos. */
  function acharColunaAniversario(get, r0, r1, c0, c1, d1904, linhasComGente) {
    const total = linhasComGente || (r1 - r0 + 1);
    let melhor = 0, melhorScore = 0;
    for (let c = c0; c <= c1; c++) {
      let lidas = 0, validas = 0;
      const vistas = new Set();
      for (let r = r0; r <= r1; r++) {
        const v = get(r, c);
        if (v == null || v === '') continue;
        lidas++;
        const dm = diaMes(v, d1904);
        if (dm) { validas++; vistas.add(dm.dia + '/' + dm.mes); }
      }
      if (lidas < 4) continue;                       // pouca amostra: não dá para afirmar
      if (validas / lidas < 0.7) continue;           // maioria tem de parecer data
      if (vistas.size < Math.max(3, validas * 0.4)) continue;   // variedade: aniversário não se repete
      /* Densidade. É o crivo que separa aniversário de data de curso: as
         colunas "Data" das escalas guardam datas de verdade, variadas e
         uma por pessoa — mas só para quem tem curso no mês, que é um
         punhado. Aniversário todo mundo tem. */
      if (validas < total * 0.6) continue;
      const score = validas * (vistas.size / validas);
      if (score > melhorScore) { melhorScore = score; melhor = c; }
    }
    return melhor;
  }

  /* Lança o AF de quem faz aniversário no mês da escala.

     Roda ANTES do solver, e não depois, porque a data é fixa: não é uma
     folga que o painel escolhe, é um ponto travado em volta do qual ele
     tem de distribuir o resto. Lançar depois obrigaria a desfazer o que
     já tivesse sido decidido naquela semana.

     Precedência, decidida com a operação:
       férias e afastamento vencem  — a pessoa já está fora, não há folga
                                      a conceder, e sobrescrever L apagaria
                                      férias da planilha;
       curso vence, com aviso       — curso tem data fechada com
                                      fornecedor e não se remarca por isso;
       folga vira AF                — é o mesmo dia livre, com o nome certo;
       dia vazio recebe AF.

     O AF conta como uma das duas folgas da semana — foi a decisão da
     operação —, e é por isso que ele entra em `fixed`: dali o solver o
     enxerga na cota semanal e procura só a segunda folga. */
  function aplicarAniversarios(model, st) {
    const D = model.month.days;
    const mesEscala = model.month.month + 1;
    const rel = { lancados: [], emFerias: [], emCurso: [], eraFolga: [], foraDoMes: 0, semData: 0, total: 0 };

    for (const sheet of model.sheets) for (const b of sheet.blocks) for (const g of b.groups) for (const e of g.emps) {
      if (!e._fixed0) e._fixed0 = e.fixed.slice();
      e.aniversario = null;
      if (e.vaga) continue;                       // vaga não faz aniversário
      if (!e.aniv) { rel.semData++; continue; }
      rel.total++;
      if (e.aniv.mes !== mesEscala) { rel.foraDoMes++; continue; }

      const d = e.aniv.dia - 1;
      if (d < 0 || d >= D) continue;              // 31 num mês de 30: data inválida, ignora

      const onde = { e, d, aba: sheet.name, grupo: g.name || g.label };
      const atual = e._fixed0[d];
      const k = kind(atual, st);

      if (atual === 'L' || (atual && k !== 'free' && atual !== 'F' && atual !== 'FA' && atual !== 'AF' && atual !== 'K')) {
        rel.emFerias.push({ ...onde, atual }); continue;
      }
      if (atual === 'K' || (e.curso && e.curso.has(d))) { rel.emCurso.push({ ...onde }); continue; }
      if (atual === 'F' || atual === 'FA') rel.eraFolga.push({ ...onde, atual });

      e.fixed[d] = 'AF';
      e.aniversario = d;
      rel.lancados.push(onde);
    }

    model.aniversarios = rel;
    return rel;
  }

  /* ---------- A mesma pessoa em dois lugares ----------

     Alguém lançado no Rampa-A e também no Rampa-C recebe duas escalas
     independentes: duas metas de folga, duas sequências, dois domingos.
     Cada uma fecha certinho sozinha, então nenhuma validação por pessoa
     acusa nada — e na soma a pessoa aparece trabalhando em dois turnos no
     mesmo dia. É um defeito que só existe olhando o arquivo inteiro, e é
     por isso que esta conferência mora fora do laço por aba.

     Cruza por matrícula e por nome, separadamente, porque os dois erros
     acontecem: a mesma matrícula repetida em dois grupos, e a mesma
     pessoa lançada duas vezes com matrículas diferentes (uma delas
     errada). Nome vira comparável tirando acento, pontuação e espaço
     dobrado — "JOSÉ DA SILVA" e "JOSE DA  SILVA" são a mesma pessoa.

     Só sinaliza. Resolver é decidir quem fica em qual turno, e isso não
     é decisão de software. */
  const chaveNome = (s) => String(s || '')
    .toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

  function marcarRepetidos(model) {
    const porMat = new Map(), porNome = new Map();
    for (const sheet of model.sheets) for (const block of sheet.blocks) for (const g of block.groups) {
      for (const e of g.emps) {
        if (e.vaga) continue;                 // vaga em aberto repete de propósito
        const onde = { e, aba: sheet.name, grupo: g.name || g.label || block.title };
        const mat = e.mat != null && e.mat !== '' ? String(e.mat) : null;
        if (mat) { if (!porMat.has(mat)) porMat.set(mat, []); porMat.get(mat).push(onde); }
        const nm = chaveNome(e.name);
        if (nm) { if (!porNome.has(nm)) porNome.set(nm, []); porNome.get(nm).push(onde); }
      }
    }

    // Aba e grupo com o mesmo nome viram um só: "RAMPA-A · RAMPA-A"
    // faz o leitor procurar a diferença que não existe.
    const local = (o) => (o.aba && o.grupo && o.grupo !== o.aba ? `${o.aba} · ${o.grupo}` : (o.aba || o.grupo));
    const lugares = (lista) => lista.map(local).join(', ');
    const repetidos = [];
    let erros = 0;

    const anota = (lista, texto, tipo) => {
      for (const o of lista) {
        o.e.issues = o.e.issues || [];
        o.e.issues.push({ tipo: tipo || 'repetida', lv: 'erro', t: texto });
      }
      erros += lista.length;
    };

    for (const [mat, lista] of porMat) {
      if (lista.length < 2) continue;
      repetidos.push({ tipo: 'matricula', chave: mat, nome: lista[0].e.name, onde: lista.map((o) => ({ aba: o.aba, grupo: o.grupo })) });
      anota(lista, `Matrícula ${mat} aparece ${lista.length}× na escala: ${lugares(lista)} — a pessoa recebe duas escalas e pode acabar em dois turnos no mesmo dia`);
    }

    for (const [, lista] of porNome) {
      if (lista.length < 2) continue;
      // Já acusado pela matrícula: não repetir o mesmo defeito duas vezes.
      const mats = new Set(lista.map((o) => String(o.e.mat ?? '')));
      if (mats.size <= 1) continue;
      repetidos.push({ tipo: 'nome', chave: lista[0].e.name, nome: lista[0].e.name,
        onde: lista.map((o) => ({ aba: o.aba, grupo: o.grupo, mat: o.e.mat })) });
      anota(lista, `${lista[0].e.name} aparece ${lista.length}× na escala, com matrículas diferentes `
        + `(${[...mats].join(', ')}): ${lugares(lista)} — confira se não é a mesma pessoa lançada duas vezes`);
    }

    model.repetidos = repetidos;
    return erros;
  }

  /* ---------- Saída ---------- */
  /* ══════════════════════════════════════════════════════
     CURSOS
     Arquivo mensal recebido pronto, num formato que não é uma tabela
     corrida: são blocos por curso (PCA, SGSO, AVSEC OPS…), cada um com o
     seu próprio cabeçalho MATRÍCULA/NOME/FUNÇÃO/HORA/DATA repetido. Daqui
     só interessam matrícula e data — a coluna HORA veio vazia em todas as
     linhas do arquivo real, e nome e função servem só para o relatório.
     ══════════════════════════════════════════════════════ */

  /* Data da coluna DATA dos cursos. Mais tolerante que isSerial(), que exige
     inteiro porque é usada para descobrir a linha de datas da escala e não
     pode confundir um número qualquer com data.
     Aqui aceita:
       · serial com hora junto (46303,87 → 09/10/2026) — se rejeitasse, um
         arquivo exportado com data+hora perderia os cursos em silêncio;
       · data escrita como texto, dd/mm/aaaa, com ano de 4 dígitos.
     Rejeita o resto, inclusive ano truncado ("29/10/202") e dia impossível
     ("31/02/2026") — esses viram relatório, não chute. */
  function dataCurso(v, d1904) {
    if (v instanceof Date && !isNaN(v)) return new Date(Date.UTC(v.getUTCFullYear(), v.getUTCMonth(), v.getUTCDate()));
    if (typeof v === 'number') {
      if (!(v > 40000 && v < 60000)) return null;
      // O arquivo de cursos é outra pasta de trabalho: tem calendário próprio.
      const d = serialToDate(Math.floor(v), d1904);
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    }
    const s = String(v ?? '').trim();
    const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s);
    if (!m) return null;
    const dia = +m[1], mes = +m[2], ano = +m[3];
    const d = new Date(Date.UTC(ano, mes - 1, dia));
    // round-trip: descarta 31/02 e afins em vez de deixar o Date "corrigir"
    if (d.getUTCDate() !== dia || d.getUTCMonth() !== mes - 1 || d.getUTCFullYear() !== ano) return null;
    return d;
  }

  // Matrículas chegam ora como número, ora como texto ("160622"). Comparar
  // sem normalizar perderia um terço dos registros.
  function matNum(v) {
    if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v) : 0;
    const s = String(v ?? '').trim();
    if (!/^\d{3,}$/.test(s)) return 0;
    return parseInt(s, 10);
  }

  async function loadCursos(buf) {
    const wb = await loadWorkbook(buf);
    const regs = [], semData = [];
    for (const sh of wb.sheets) {
      if (sh.state !== 'visible' || !sh.cells.size) continue;
      const get = (r, c) => sh.cells.get(colName(c) + r);
      let maxRow = 0, maxCol = 0;
      for (const k of sh.cells.keys()) { const p = splitRef(k); if (p.r > maxRow) maxRow = p.r; if (p.c > maxCol) maxCol = p.c; }

      // Posição das colunas vem do primeiro cabeçalho encontrado; os demais
      // se repetem iguais a cada bloco de curso.
      let cMat = 0, cNome = 0, cData = 0, cFunc = 0;
      for (let r = 1; r <= maxRow && !cMat; r++) {
        for (let c = 1; c <= maxCol; c++) {
          if (norm(get(r, c)) !== 'MATRICULA') continue;
          cMat = c;
          for (let c2 = c; c2 <= Math.min(maxCol, c + 10); c2++) {
            const h = norm(get(r, c2));
            if (h === 'NOME') cNome = c2;
            else if (h === 'DATA') cData = c2;
            else if (h === 'FUNCAO') cFunc = c2;
          }
          break;
        }
      }
      if (!cMat || !cData) continue;

      let curso = '';
      for (let r = 1; r <= maxRow; r++) {
        const bruto = get(r, cMat);
        const h = norm(bruto);
        if (h === 'MATRICULA') continue;
        // Linha de título do bloco: texto na coluna da matrícula.
        if (typeof bruto === 'string' && bruto.trim() && !/^\d+$/.test(bruto.trim())) { curso = bruto.trim(); continue; }
        const mat = matNum(bruto);
        if (!mat) continue;
        const nome = String(get(r, cNome) ?? '').trim();
        const func = cFunc ? String(get(r, cFunc) ?? '').trim() : '';
        const dv = get(r, cData);
        const base = { mat, nome, func, curso, aba: sh.name, linha: r };
        const data = dataCurso(dv, wb.date1904);
        if (data) regs.push(Object.assign({ data }, base));
        else semData.push(Object.assign({ texto: dv === null || dv === undefined ? '' : String(dv).trim() }, base));
      }
    }
    if (!regs.length && !semData.length) throw new Error('Não encontrei as colunas MATRÍCULA e DATA nesse arquivo.');
    return { regs, semData, arquivoVazio: !regs.length };
  }

  // Cruza os cursos com o mês da escala. Datas de outros meses e linhas sem
  // data legível não viram K — saem no relatório para conferência.
  function indexarCursos(cursos, month) {
    const porMat = new Map();
    const foraDoMes = [];
    for (const r of cursos.regs) {
      const d = r.data;
      if (d.getUTCFullYear() !== month.year || d.getUTCMonth() !== month.month) { foraDoMes.push(r); continue; }
      const dia = d.getUTCDate() - 1;
      if (!porMat.has(r.mat)) porMat.set(r.mat, new Map());
      // Duas inscrições no mesmo dia viram um K só.
      porMat.get(r.mat).set(dia, r);
    }
    return { porMat, foraDoMes, semData: cursos.semData };
  }

  /* Aplica os cursos na escala.
     O K vira célula fixa: o gerador não escreve por cima e a sequência do
     6x1 atravessa ele, como qualquer curso lançado na planilha.
     - férias (L) nunca são sobrescritas — quem está de férias não vai ao
       curso, e isso é erro na origem;
     - folga (F/FA) cede lugar ao K, e a folga perdida volta a ser cobrada
       na meta do mês, então o gerador a repõe em outro dia. */
  function aplicarCursos(model, cursos, st) {
    const idx = indexarCursos(cursos, model.month);
    const D = model.month.days;
    const rel = { aplicados: 0, pessoas: 0, remanejadas: [], ferias: [], ocupados: [],
      naoEncontrados: [], foraDoMes: idx.foraDoMes, semData: idx.semData, porMat: idx.porMat };
    const vistos = new Set();

    for (const sheet of model.sheets) for (const b of sheet.blocks) for (const g of b.groups) for (const e of g.emps) {
      // Restaura a planilha original antes de reaplicar: assim trocar de
      // arquivo de cursos não acumula K de uma leitura anterior.
      if (e._fixed0) e.fixed = e._fixed0.slice(); else e._fixed0 = e.fixed.slice();
      e.curso = new Set();
      const dias = idx.porMat.get(e.mat);
      if (!dias) continue;
      vistos.add(e.mat);
      for (const [d, reg] of dias) {
        if (d < 0 || d >= D) continue;
        const atual = e._fixed0[d];
        if (atual === 'L') { rel.ferias.push({ e, d, reg }); continue; }
        if (atual === 'K') { e.curso.add(d); rel.aplicados++; continue; }
        if (atual && atual !== 'F' && atual !== 'FA') { rel.ocupados.push({ e, d, reg, atual }); continue; }
        if (atual === 'F' || atual === 'FA') rel.remanejadas.push({ e, d, reg, atual });
        e.fixed[d] = 'K';
        e.curso.add(d);
        rel.aplicados++;
      }
      if (e.curso.size) rel.pessoas++;
    }

    for (const [mat, dias] of idx.porMat) {
      if (vistos.has(mat)) continue;
      const qualquer = dias.values().next().value;
      rel.naoEncontrados.push({ mat, nome: qualquer ? qualquer.nome : '', dias: dias.size });
    }

    model.cursos = rel;
    generate(model, st, { passes: 4 });
    return rel;
  }

  // Desfaz a aplicação, devolvendo a planilha ao estado lido do arquivo.
  function limparCursos(model, st) {
    for (const sheet of model.sheets) for (const b of sheet.blocks) for (const g of b.groups) for (const e of g.emps) {
      if (e._fixed0) e.fixed = e._fixed0.slice();
      e.curso = new Set();
    }
    model.cursos = null;
    generate(model, st, { passes: 4 });
  }

  function groupTSV(model, g) {
    const D = model.month.days;
    return g.emps.map((e) => Array.from({ length: D }, (_, d) => eff(e, d)).join('\t')).join('\r\n');
  }

  async function buildXlsx(wb, model) {
    const D = model.month.days;
    const bySheet = new Map();
    for (const sheet of model.sheets) {
      const upd = new Map();
      for (const block of sheet.blocks) for (const g of block.groups) for (const e of g.emps) for (let d = 0; d < D; d++) {
        // `_fixed0` é o que veio na planilha; `fixed` já pode ter o K dos
        // cursos por cima. Dia que o curso ocupou precisa ser gravado mesmo
        // tendo conteúdo original — é justamente a folga que saiu de lá.
        const orig = e._fixed0 ? e._fixed0[d] : e.fixed[d];
        const temCurso = e.curso && e.curso.has(d);
        /* O AF do aniversariante é escrito mesmo quando o dia já tinha
           conteúdo: o caso de a folga F virar AF é exatamente esse — o
           dia continua livre, muda o nome do código. */
        const temAniv = e.aniversario === d;
        if (orig && !temCurso && !temAniv) continue;
        const v = temCurso ? 'K' : (temAniv ? 'AF' : (e.manual[d] || e.gen[d]));
        if (!v || v === '·') continue;
        if (!upd.has(e.row)) upd.set(e.row, new Map());
        upd.get(e.row).set(block.cur[d], v);
      }
      /* A metade do rodízio volta para a planilha — mas com cuidado.

         Só quando a coluna existe no arquivo: criar coluna aqui mexeria
         na largura e na conta das colunas vizinhas.

         E NUNCA por cima de uma fórmula. Isto custou um arquivo
         corrompido na mão do usuário: na planilha dele, 279 das 300
         células dessa coluna são calculadas, e a gravação as trocava
         por um X literal. O Excel abriu pedindo para recuperar o
         conteúdo. Uma coluna que o cliente calcula é resposta dele, não
         campo de anotação do painel — a marcação vai para lá só onde há
         célula livre para recebê-la. A decisão de pular fica no
         `patchSheet`, que é quem enxerga o conteúdo original. */
      for (const block of sheet.blocks) {
        /* `> 0`, e não `!= null`.

           Quando a aba não tem a coluna, o leitor devolve 0 — e 0 passa
           por qualquer teste de nulo. A coluna 0 não existe: colName(0)
           é string vazia, e a célula saía com referência <c r="10">, sem
           letra. O Excel recusa o arquivo inteiro e abre em branco. */
        if (!(block.goldCol > 0)) continue;
        for (const g of block.groups) for (const e of g.emps) {
          if (!upd.has(e.row)) upd.set(e.row, new Map());
          upd.get(e.row).set(block.goldCol, { v: e.gold ? 'X' : '', soFormulaNao: true });
        }
      }
      if (upd.size) bySheet.set(sheet.path, upd);
    }
    return patchWorkbook(wb, bySheet);
  }

  /* Regrava o .xlsx trocando só as células indicadas, preservando todo o
     resto do arquivo — formatação, fórmulas, mesclagens. `bySheet` é um
     Map de caminho da aba para Map de linha para Map de coluna para valor.
     Separado de buildXlsx porque o planejador de cursos precisa do mesmo
     mecanismo para devolver a programação com as datas preenchidas. */
  /* Congelar painéis e mandar recalcular ao abrir.

     Duas coisas que o arquivo precisa ter e que o SheetJS não escreve:
     ele não emite <pane> nenhum (nem por `!freeze` nem por `!views` —
     essas propriedades existem na edição paga) e não marca o livro para
     recalcular na abertura.

     A primeira é o que torna uma escala de 38 colunas de dia utilizável:
     sem congelar, rolar até o dia 31 esconde a matrícula e o nome, e
     quem preenche passa a contar linhas. A segunda garante que as
     fórmulas tenham valor em qualquer leitor, não só no Excel.

     Isto vive aqui, e não no gerador de modelos, porque o escritor de
     ZIP é daqui: é o mesmo que já reescreve a planilha na hora de
     baixar a escala preenchida.

     `paineis` mapeia nome de aba para a célula do canto ("G5"); aba que
     não estiver no mapa fica como está. */
  /* As três cores do fim de semana e do feriado, iguais às da tela.

     Vão como formatação CONDICIONAL, não como cor fixa de célula, e a
     razão é prática: cor fixa só existe em célula que existe, e numa
     escala em branco a coluna do domingo é justamente a que não tem
     célula nenhuma. A regra condicional pinta a faixa inteira, cheia ou
     vazia. */
  const DXF_FDS = [
    { nome: 'dom', cor: 'FFFCE4C4' },   // domingo, dourado
    { nome: 'sab', cor: 'FFD9E9F7' },   // sábado, azul frio
    { nome: 'fer', cor: 'FFF9D2D2' },   // feriado, vermelho
  ];

  /* O filete que separa um local do outro dentro do bloco.

     É o último dxf da lista, e carrega SÓ borda: regras de formatação
     condicional se acumulam quando não brigam, então a linha de
     separação convive com o fundo de sábado, domingo e feriado em vez
     de apagá-lo. */
  const DXF_SEPARADOR = '<dxf><border><top style="thin"><color rgb="FF9AA3AE"/></top></border></dxf>';
  const N_DXFS = DXF_FDS.length + 1;

  function blocoDxfs(xml) {
    const dxfs = DXF_FDS.map((d) =>
      `<dxf><fill><patternFill patternType="solid"><fgColor rgb="${d.cor}"/>`
      + `<bgColor rgb="${d.cor}"/></patternFill></fill></dxf>`).join('') + DXF_SEPARADOR;
    const novo = `<dxfs count="${N_DXFS}">${dxfs}</dxfs>`;
    if (/<dxfs[^>]*\/>/.test(xml)) return xml.replace(/<dxfs[^>]*\/>/, novo);
    if (/<dxfs[^>]*>[\s\S]*?<\/dxfs>/.test(xml)) {
      /* Já havia dxfs: os nossos entram no FIM e os índices saem daí.
         Reescrever os de alguém mais apagaria formatação existente. */
      const m = /<dxfs count="(\d+)">([\s\S]*?)<\/dxfs>/.exec(xml);
      if (m) return xml.replace(m[0], `<dxfs count="${Number(m[1]) + N_DXFS}">${m[2]}${dxfs}</dxfs>`);
    }
    return xml.replace('</styleSheet>', `${novo}</styleSheet>`);
  }

  function baseDxf(xml) {
    const m = /<dxfs count="(\d+)"/.exec(xml);
    return m ? Number(m[1]) : 0;
  }

  /* A escala de cor da linha "TOTAL TRABALHANDO NO DIA".

     Relativa ao que o GRUPO pede, não ao melhor dia do mês: 4 de 4 é
     verde e 4 de 20 é vermelho, e uma escala pelo mínimo e máximo da
     própria linha pintaria os dois iguais. Vermelho na metade do
     efetivo, amarelo em 80%, verde no cheio. */
  function regraEscala(ref, posicoes, prioridade) {
    const p = Math.max(1, Number(posicoes) || 1);
    const val = (f) => Math.max(0, Math.round(p * f * 100) / 100);
    return `<conditionalFormatting sqref="${ref}"><cfRule type="colorScale" priority="${prioridade}">`
      + `<colorScale><cfvo type="num" val="${val(0.5)}"/><cfvo type="num" val="${val(0.8)}"/>`
      + `<cfvo type="num" val="${val(1)}"/>`
      + `<color rgb="FFF8696B"/><color rgb="FFFFEB84"/><color rgb="FF63BE7B"/></colorScale></cfRule>`
      + `</conditionalFormatting>`;
  }

  function comCores(xml, cfg, dxf0) {
    if (!cfg) return xml;
    let out = '', prio = 1;
    const faixa = (cols, nome) => (cols || []).map((c) => `${c}${cfg.de}:${c}${cfg.ate}`).join(' ');

    /* A ORDEM aqui é o que decide quem pinta o quê.

       Quando duas regras alcançam a mesma célula e as duas mexem no
       preenchimento, o Excel aplica a de MENOR prioridade e descarta a
       outra. O fundo de sábado, domingo e feriado cobre a coluna
       inteira, e a escala de calor vive dentro dela, nas linhas de
       TOTAL TRABALHANDO: emitindo o fundo primeiro, a coluna do fim de
       semana apagava o calor justamente nos dias em que ele mais
       importa — e o mês ficava com buracos de leitura de três em três
       colunas.

       Então a escala de calor vem primeiro e ganha onde as duas se
       encontram. O fundo continua pintando todo o resto da coluna, que
       é o trabalho dele. */
    for (const t of cfg.trabalhando || []) out += regraEscala(`${t.inicio}:${t.fim}`, t.posicoes, prio++);

    DXF_FDS.forEach((d, i) => {
      const cols = (cfg.colunas || {})[d.nome] || [];
      if (!cols.length) return;
      /* Uma regra só para todas as colunas daquele tipo: o atributo
         sqref aceita várias faixas separadas por espaço, e uma regra
         por coluna multiplicaria por 31 o tamanho do arquivo. */
      out += `<conditionalFormatting sqref="${faixa(cols, d.nome)}">`
        + `<cfRule type="expression" dxfId="${dxf0 + i}" priority="${prio++}"><formula>TRUE()</formula></cfRule>`
        + `</conditionalFormatting>`;
    });

    /* O filete entre locais.

       Uma regra só para a folha inteira, por fórmula: pinta a borda de
       cima sempre que o local da linha for diferente do da linha
       acima. Marcar linha a linha daria uma regra por local — centenas
       num arquivo da GRU — e o Excel começa a engasgar bem antes
       disso. */
    if (cfg.separadores && cfg.separadores.length && cfg.colSeparador) {
      const col = cfg.colSeparador;
      out += `<conditionalFormatting sqref="A${cfg.de}:${cfg.ultimaColuna || 'AZ'}${cfg.ate}">`
        + `<cfRule type="expression" dxfId="${dxf0 + DXF_FDS.length}" priority="${prio++}">`
        + `<formula>AND($${col}${cfg.de}&lt;&gt;"",$${col}${cfg.de}&lt;&gt;$${col}${cfg.de - 1})</formula>`
        + `</cfRule></conditionalFormatting>`;
    }
    if (!out) return xml;
    /* Pelo esquema do OOXML, conditionalFormatting vem depois de
       sheetData e ANTES de ignoredErrors. Fora de ordem, o Excel recusa
       o arquivo inteiro em vez de ignorar a tag. */
    if (xml.includes('<ignoredErrors')) return xml.replace('<ignoredErrors', out + '<ignoredErrors');
    return xml.replace('</worksheet>', out + '</worksheet>');
  }

  async function finalizarXlsx(buf, { paineis = {}, calcular = true, cores = {} } = {}) {
    const entries = readZip(buf);
    const byName = new Map(entries.map((e) => [e.name, e]));
    const dec = new TextDecoder(), enc = new TextEncoder();
    const txt = async (n) => (byName.has(n) ? dec.decode(await entryBytes(byName.get(n))) : null);

    /* Nome de aba -> caminho do XML, pelo mesmo par workbook.xml +
       rels que loadWorkbook usa. Sem isso só daria para congelar todas
       as abas iguais, e a aba BD não quer seis colunas congeladas. */
    const porCaminho = new Map();
    const coresPorCaminho = new Map();
    const wbXml = await txt('xl/workbook.xml');
    const relsXml = await txt('xl/_rels/workbook.xml.rels');
    if (wbXml && relsXml) {
      const relMap = {};
      for (const m of relsXml.matchAll(/<Relationship\s[^>]*>/g)) {
        const id = attr(m[0], 'Id'); let tgt = attr(m[0], 'Target');
        relMap[id] = tgt.startsWith('/') ? tgt.slice(1) : 'xl/' + tgt.replace(/^\.\//, '');
      }
      for (const m of wbXml.matchAll(/<sheet\s[^>]*>/g)) {
        const nome = attr(m[0], 'name'), caminho = relMap[attr(m[0], 'r:id')];
        if (!caminho) continue;
        if (paineis[nome]) porCaminho.set(caminho, paineis[nome]);
        if (cores[nome]) coresPorCaminho.set(caminho, cores[nome]);
      }
    }

    /* Os dxfs são do livro inteiro, e os índices das regras apontam
       para eles — então a base é lida UMA vez, antes de reescrever
       qualquer folha. */
    const stylesXml = coresPorCaminho.size ? await txt('xl/styles.xml') : null;
    const dxf0 = stylesXml ? baseDxf(stylesXml) : 0;

    const out = [];
    for (const e of entries) {
      if (porCaminho.has(e.name) || coresPorCaminho.has(e.name)) {
        let xml = dec.decode(await entryBytes(e));
        if (porCaminho.has(e.name)) xml = comPainelCongelado(xml, porCaminho.get(e.name));
        if (coresPorCaminho.has(e.name)) xml = comCores(xml, coresPorCaminho.get(e.name), dxf0);
        out.push({ name: e.name, time: e.time, date: e.date, data: enc.encode(xml) });
      } else if (stylesXml && e.name === 'xl/styles.xml') {
        out.push({ name: e.name, time: e.time, date: e.date, data: enc.encode(blocoDxfs(stylesXml)) });
      } else if (calcular && e.name === 'xl/workbook.xml') {
        let xml = dec.decode(await entryBytes(e));
        if (/<calcPr\b/.test(xml)) { if (!/fullCalcOnLoad=/.test(xml)) xml = xml.replace(/<calcPr\b/, '<calcPr fullCalcOnLoad="1"'); }
        else xml = xml.replace('</workbook>', '<calcPr fullCalcOnLoad="1"/></workbook>');
        out.push({ name: e.name, time: e.time, date: e.date, data: enc.encode(xml) });
      } else out.push(e);
    }
    return writeZip(out);
  }

  function comPainelCongelado(xml, celula) {
    const m = /^([A-Z]+)(\d+)$/.exec(String(celula || '').toUpperCase());
    if (!m) return xml;
    let x = 0;
    for (const ch of m[1]) x = x * 26 + (ch.charCodeAt(0) - 64);
    const y = Number(m[2]) - 1;
    const pane = `<pane xSplit="${x - 1}" ySplit="${y}" topLeftCell="${m[1]}${m[2]}"`
      + ` activePane="bottomRight" state="frozen"/>`
      + `<selection pane="bottomRight" activeCell="${m[1]}${m[2]}" sqref="${m[1]}${m[2]}"/>`;
    /* O <pane> tem de ser o PRIMEIRO filho de <sheetView>, pelo esquema
       do OOXML. Fora de ordem, o Excel recusa o arquivo inteiro com
       "conteúdo ilegível" — não ignora a tag, recusa o arquivo. */
    if (/<sheetView\b[^>]*\/>/.test(xml)) {
      return xml.replace(/<sheetView\b([^>]*)\/>/, `<sheetView$1>${pane}</sheetView>`);
    }
    if (/<sheetView\b[^>]*>/.test(xml)) {
      return xml.replace(/(<sheetView\b[^>]*>)/, `$1${pane}`);
    }
    /* Sem <sheetViews> o bloco entra antes de <sheetFormatPr> ou de
       <sheetData>, que são os vizinhos que o esquema permite. */
    const alvo = /<sheetFormatPr\b/.test(xml) ? '<sheetFormatPr' : '<sheetData';
    return xml.replace(alvo, `<sheetViews><sheetView workbookViewId="0">${pane}</sheetView></sheetViews>${alvo}`);
  }

  async function patchWorkbook(wb, bySheet) {
    const dec = new TextDecoder(), enc = new TextEncoder();
    const out = [];
    for (const e of wb.entries) {
      if (bySheet.has(e.name)) {
        const xml = dec.decode(await entryBytes(e));
        out.push({ name: e.name, time: e.time, date: e.date, data: enc.encode(patchSheet(xml, bySheet.get(e.name))) });
      } else if (e.name === 'xl/workbook.xml') {
        let xml = dec.decode(await entryBytes(e));
        if (/<calcPr\b/.test(xml)) { if (!/fullCalcOnLoad=/.test(xml)) xml = xml.replace(/<calcPr\b/, '<calcPr fullCalcOnLoad="1"'); }
        else xml = xml.replace('</workbook>', '<calcPr fullCalcOnLoad="1"/></workbook>');
        out.push({ name: e.name, time: e.time, date: e.date, data: enc.encode(xml) });
      } else out.push(e);
    }
    return writeZip(out);
  }

  function patchSheet(xml, upd) {
    const cellXml = (ref, s, v) => `<c r="${ref}"${s != null ? ` s="${s}"` : ''} t="inlineStr"><is><t>${esc(v)}</t></is></c>`;
    return xml.replace(/<row\s([^>]*?)(\/>|>([\s\S]*?)<\/row>)/g, (whole, at, tail, body) => {
      const r = +attr(at, 'r');
      const u = upd.get(r); if (!u) return whole;
      const cells = [];
      const re = /<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g; let m;
      body = body || '';
      while ((m = re.exec(body))) cells.push({ c: splitRef(attr(m[1], 'r')).c, xml: m[0], s: attr(m[1], 's') });
      /* Um valor pode vir embrulhado em { v, soFormulaNao } — é a
         marcação da metade, que não pode sobrescrever conta nenhuma.
         Célula com <f> dentro é fórmula do cliente: passa batido. */
      const valorDe = (x) => (x && typeof x === 'object' && 'v' in x) ? x.v : x;
      const ehSuave = (x) => !!(x && typeof x === 'object' && x.soFormulaNao);
      const temFormula = (xml) => /<f[\s>/]/.test(xml);

      /* Rede de segurança: coluna que não é inteiro positivo não vira
         célula. Uma referência sem letra — <c r="10"> — não é XML
         inválido, então passa por qualquer verificação de boa formação,
         e o Excel recusa o arquivo inteiro sem dizer onde. Barrar aqui
         custa uma comparação e fecha a classe inteira do problema. */
      for (const c of [...u.keys()]) if (!(c > 0) || !Number.isFinite(c)) u.delete(c);

      const seen = new Set();
      for (const cell of cells) {
        if (!u.has(cell.c)) continue;
        const bruto = u.get(cell.c);
        seen.add(cell.c);
        if (ehSuave(bruto) && temFormula(cell.xml)) continue;   // a conta do cliente fica
        cell.xml = cellXml(colName(cell.c) + r, cell.s, valorDe(bruto));
      }
      for (const [c, v] of u) if (!seen.has(c)) cells.push({ c, xml: cellXml(colName(c) + r, null, valorDe(v)) });
      cells.sort((a, b) => a.c - b.c);
      const openAt = at.replace(/\/$/, '').trimEnd();
      return `<row ${openAt}>${cells.map((x) => x.xml).join('')}</row>`;
    });
  }

  const api = { loadWorkbook, buildModel, generate, validate, groupTSV, buildXlsx, defaultSettings, kind, quebraSequencia, eff, colName, DOW, MESES,
    loadCursos, indexarCursos, aplicarCursos, limparCursos, matNum, dataCurso, patchWorkbook,
    REGIMES, REGIME_PADRAO, regimeDe, equilibrada, PESO_DOM, pesoDoDia, tetoDomingos,
    recebeConjugada, grupoDaVez, grupoDe, contagemConjugada, GRUPOS_CONJ,
    REGRAS_CONFERE, REGRAS_PADRAO, requirement, serialToDate, marcarRepetidos, chaveNome,
    aplicarAniversarios, diaMes, acharColunaAniversario, finalizarXlsx,
    /* O leitor e o escritor de zip saem daqui porque o otimizador de
       distribuição precisa fazer cirurgia no mesmo tipo de arquivo, e
       duplicar uma implementação de zip é a melhor forma de ter duas
       com bugs diferentes. */
    readZip, entryBytes, writeZip };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FolgaEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
