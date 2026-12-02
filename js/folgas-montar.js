/* ===== Gerenciador de Folgas — montar a escala pelo próprio painel ======

   Até aqui o gerador de folgas só sabia receber: o usuário baixava um
   modelo, preenchia à mão o efetivo, os turnos, os horários, as férias e
   os sete dias do mês anterior, e subia de volta. Tudo isso o painel já
   sabe — está no cadastro, na escala online do mês e no mês anterior.
   Redigitar dado que o sistema tem é trabalho que só pode dar errado.

   O que este arquivo faz é montar, a partir do banco, o MESMO arquivo que
   o usuário subiria. Não um modelo interno paralelo: um .xlsx de verdade,
   no formato que `folgas-modelos.js` produz, que em seguida passa pelo
   leitor de sempre (`FolgaEngine.loadWorkbook` → `buildModel`).

   Esse desvio pelo arquivo parece volta desnecessária e é o contrário
   disso:

   - Não passam a existir dois caminhos (montado aqui, subido por você)
     capazes de divergir. O leitor é um só, e é o que já está em produção.
   - O download no fim continua funcionando sem nenhuma mudança: ele
     escreve as folgas por cima do workbook em memória, exatamente como
     faz com o arquivo que você sobe.
   - Se o que montamos não for legível, o erro aparece na montagem, não
     três telas adiante.

   O que o painel NÃO tem, e por isso não é inventado aqui: data de
   nascimento (então não sai AF de aniversário), equipe e folga agrupada
   (o dourado que decide o FA colado no domingo). Esses três continuam
   vindo só pelo arquivo subido, e a tela diz isso em vez de omitir.
   ========================================================================= */
(function (root) {
  'use strict';

  /* Os códigos dos dois lados.

     A escala online e o motor de folgas nasceram separados e batizaram a
     mesma coisa de formas diferentes. O caso que importa é o afastamento:
     online é `J`, no motor é `AF`. Sem traduzir, o afastamento chegaria ao
     motor como código desconhecido — ele avisaria, e o dia ficaria livre
     para receber folga por cima de quem está afastado.

     `T` é a exceção de férias lançada na escala ("trabalha mesmo constando
     férias no RH"): vira célula vazia, que é como o motor escreve "dia
     trabalhado". */
  const CODIGO = { F: 'F', FA: 'FA', L: 'L', K: 'K', CH: 'CH', J: 'AF', T: '' };
  const traduzir = (st) => (st == null ? '' : (CODIGO[String(st).trim().toUpperCase()] ?? ''));

  const diasNoMes = (ano, mes0) => new Date(Date.UTC(ano, mes0 + 1, 0)).getUTCDate();
  const iso = (ano, mes0, dia) =>
    `${ano}-${String(mes0 + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;

  /* Matrícula como chave.

     O cadastro guarda número, a escala às vezes guarda texto, e o Excel
     devolve o que lhe deram. Comparar sem normalizar faz 1001 e "1001"
     serem duas pessoas — e a segunda chega sem horário e sem dias. */
  const chaveMat = (m) => String(m ?? '').trim().replace(/^0+(?=\d)/, '').toUpperCase();

  const hhmm = (v) => {
    const s = String(v ?? '').trim();
    const m = /^(\d{1,2}):(\d{2})/.exec(s);
    return m ? `${m[1].padStart(2, '0')}:${m[2]}` : '';
  };

  /* ------------------------------------------------- dias já lançados ---- */

  /* O mês de uma pessoa, do jeito que o motor espera: um código por dia,
     índice 0 = dia 1º.

     Três fontes se somam, nesta ordem de prioridade:
       1. o que está lançado em escala_dia (o que alguém digitou na tela);
       2. as férias do RH, para os dias em que não há lançamento;
       3. vazio, que é "trabalha".

     A ordem não é arbitrária. O lançamento na tela é decisão desta base
     para este mês e tem de vencer o cadastro do RH — é exatamente para
     isso que existe a exceção `T`. */
  function diasDaPessoa(mat, D, ano, mes0, porDia, periodosFerias) {
    const k = chaveMat(mat);
    const out = new Array(D).fill('');
    for (let d = 1; d <= D; d++) {
      const reg = porDia.get(k + '|' + d);
      if (reg) { out[d - 1] = traduzir(reg.status); continue; }
      const alvo = iso(ano, mes0, d);
      const fer = (periodosFerias.get(k) || []).some((f) => alvo >= f.inicio && alvo <= f.fim);
      if (fer) out[d - 1] = 'L';
    }
    return out;
  }

  /* Os últimos dias do mês anterior.

     Este é o ganho mais direto sobre o arquivo preenchido à mão: no
     arquivo subido o rabicho quase sempre volta em branco, e em branco o
     motor abre o mês sem saber quantos dias seguidos a pessoa já vinha
     trabalhando — podendo emendar um sétimo. Aqui ele vem do banco.

     Sai alinhado pela direita e com o tamanho que der: se o mês anterior
     não está no painel, volta vazio, e aí não é pior que hoje. */
  function rabichoDaPessoa(mat, n, anoAnt, mes0Ant, porDiaAnt, periodosFerias) {
    const k = chaveMat(mat);
    const Dant = diasNoMes(anoAnt, mes0Ant);
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = Dant - i;
      if (d < 1) { out.push(''); continue; }
      const reg = porDiaAnt.get(k + '|' + d);
      if (reg) { out.push(traduzir(reg.status)); continue; }
      const alvo = iso(anoAnt, mes0Ant, d);
      const fer = (periodosFerias.get(k) || []).some((f) => alvo >= f.inicio && alvo <= f.fim);
      out.push(fer ? 'L' : '');
    }
    return out;
  }

  /* ---------------------------------------------------- a cascata -------- */

  /* De onde saem as abas, os grupos e os horários.

     O cadastro sabe função e carga horária de todo mundo. Ele NÃO sabe
     turno nem horário: isso só existe no mês, em escala_colaborador. Por
     isso a montagem cai num de três casos, e o que muda entre eles é o
     quanto a escala sai parecida com a de verdade:

       escala  — a escala online do mês já está montada. Abas, grupos,
                 horários e a ordem das pessoas saem dela. É a mesma
                 escala, então sai idêntica.
       malha   — não há escala online, mas o dimensionamento do mês foi
                 carregado. Os horários que o mês pede existem; quem senta
                 em cada um, não. Agrupa por função e horário pedido.
       cadastro— nem um nem outro. Só função e CH. Uma aba, grupos por
                 função, horário em branco.

     O caso `cadastro` não é um defeito a esconder: é o que o painel
     honestamente sabe. O que não se pode fazer é inventar uma divisão
     por turno plausível — ela ficaria parecida com a certa e erraria
     calada. Por isso `origem` sai junto e a tela mostra. */
  function escolherOrigem({ escalaColabs, posicoesDim }) {
    if (escalaColabs && escalaColabs.length) return 'escala';
    if (posicoesDim && posicoesDim.length) return 'malha';
    return 'cadastro';
  }

  const SEM_TURNO = 'SEM TURNO';

  /* O nome do grupo dentro da aba, como aparece na escala de papel:
     função e horário. Sem horário, só a função — e não "(sem horário)",
     que viraria nome de grupo no arquivo. */
  function nomeGrupo(funcao, entrada, saida) {
    const f = String(funcao || 'SEM FUNÇÃO').trim().toUpperCase();
    if (!entrada) return f;
    return saida ? `${f} — ${entrada} ÀS ${saida}` : `${f} — ${entrada}`;
  }

  /* Monta a lista de abas no formato que `construirLivre` consome.

     `pessoas` já vem com tudo resolvido (turno, função, horário, dias,
     rabicho). Aqui é só a arrumação: uma aba por turno, e dentro dela um
     grupo por função+horário. A ordem das pessoas dentro do grupo é a que
     veio — quando a origem é a escala online, é a ordem da escala. */
  function arrumarAbas(pessoas) {
    const porTurno = new Map();
    for (const p of pessoas) {
      const t = String(p.turno || '').trim() || SEM_TURNO;
      if (!porTurno.has(t)) porTurno.set(t, new Map());
      const g = nomeGrupo(p.funcao, p.entrada, p.saida);
      const grupos = porTurno.get(t);
      if (!grupos.has(g)) grupos.set(g, []);
      grupos.get(g).push(p);
    }
    /* SEM TURNO vai para o fim: é a aba das sobras, e abrir o arquivo
       nela daria a impressão de que a base inteira está sem turno. */
    const nomes = [...porTurno.keys()].sort((a, b) => {
      if (a === SEM_TURNO) return 1;
      if (b === SEM_TURNO) return -1;
      return a.localeCompare(b, 'pt-BR', { numeric: true });
    });
    return nomes.map((t) => ({
      nome: t,
      titulo: t,
      grupos: [...porTurno.get(t).entries()]
        .sort((a, b) => a[0].localeCompare(b[0], 'pt-BR', { numeric: true }))
        .map(([nome, pessoas]) => ({ nome, pessoas })),
    }));
  }

  /* --------------------------------------------------- conferência ------- */

  /* O que a tela precisa dizer ANTES de gerar.

     Gerar em cima de dado incompleto não dá erro: dá um arquivo bonito e
     errado. Quem está sem CH não recebe meta de folga nenhuma no 6x1 e
     sai do mês sem folga — calado. Quem está duplicado recebe folga em
     dois turnos. Por isso a conferência é uma etapa, não um rodapé. */
  function conferir(pessoas, abas, origem) {
    const semCH = pessoas.filter((p) => !p.ch);
    const semHorario = pessoas.filter((p) => !p.entrada);
    const semTurno = pessoas.filter((p) => !String(p.turno || '').trim());

    /* Duplicados por matrícula e por nome, a mesma regra do motor: a
       mesma pessoa em dois turnos aparece duas vezes e receberia duas
       escalas de folga independentes. */
    const porMat = new Map(), porNome = new Map();
    const normNome = (s) => String(s || '').toUpperCase().normalize('NFD')
      .replace(/[̀-ͯ]/g, '').replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const p of pessoas) {
      const k = chaveMat(p.mat);
      if (!porMat.has(k)) porMat.set(k, []);
      porMat.get(k).push(p);
      const n = normNome(p.nome);
      if (!n) continue;
      if (!porNome.has(n)) porNome.set(n, []);
      porNome.get(n).push(p);
    }
    const dupMat = [...porMat.entries()].filter(([, v]) => v.length > 1);
    const dupNome = [...porNome.entries()].filter(([, v]) => v.length > 1
      && new Set(v.map((p) => chaveMat(p.mat))).size > 1);

    const comDias = pessoas.filter((p) => p.dias.some(Boolean)).length;
    const comRabicho = pessoas.filter((p) => p.prev.some(Boolean)).length;

    return {
      origem,
      pessoas: pessoas.length,
      abas: abas.length,
      grupos: abas.reduce((n, a) => n + a.grupos.length, 0),
      semCH: semCH.map((p) => `${p.mat} ${p.nome}`),
      semHorario: semHorario.map((p) => `${p.mat} ${p.nome}`),
      semTurno: semTurno.length,
      duplicados: [
        ...dupMat.map(([k, v]) => `matrícula ${k} em ${v.map((p) => p.turno || SEM_TURNO).join(' e ')}`),
        ...dupNome.map(([, v]) => `${v[0].nome} com ${v.length} matrículas (${v.map((p) => p.mat).join(', ')})`),
      ],
      comDias, comRabicho,
    };
  }

  /* ------------------------------------------------------ a montagem ----- */

  /* Junta tudo e devolve o que a tela precisa, sem tocar no banco nem no
     DOM: recebe as linhas já lidas, decide a origem, resolve cada pessoa e
     arruma as abas. É o pedaço testável — e é onde moram as regras. */
  function montarFonte({ ano, mes0, colabs, escalaColabs, dias, diasMesAnterior, ferias, posicoesDim, diasPrev = 7 }) {
    const D = diasNoMes(ano, mes0);
    const anoAnt = mes0 === 0 ? ano - 1 : ano;
    const mes0Ant = mes0 === 0 ? 11 : mes0 - 1;

    const porDia = new Map();
    for (const r of dias || []) porDia.set(chaveMat(r.matricula) + '|' + r.dia, r);
    const porDiaAnt = new Map();
    for (const r of diasMesAnterior || []) porDiaAnt.set(chaveMat(r.matricula) + '|' + r.dia, r);

    const periodos = new Map();
    for (const f of ferias || []) {
      const k = chaveMat(f.matricula);
      if (!periodos.has(k)) periodos.set(k, []);
      periodos.get(k).push({ inicio: String(f.data_inicio || '').slice(0, 10), fim: String(f.data_fim || '').slice(0, 10) });
    }

    const cadastro = new Map();
    for (const c of colabs || []) cadastro.set(chaveMat(c.matricula), c);

    const origem = escolherOrigem({ escalaColabs, posicoesDim });
    const avisos = [];

    /* Um status que a tradução não conhece vira dia vazio — ou seja,
       dia de trabalho, livre para receber folga. É o default seguro
       para a planilha, mas é uma decisão, não um não-evento: se a
       escala online ganhar um código novo amanhã, esta montagem
       continuaria rodando e ignorando-o em silêncio. */
    const desconhecidos = new Set();
    for (const r of [...(dias || []), ...(diasMesAnterior || [])]) {
      const st = String(r.status ?? '').trim().toUpperCase();
      if (st && !(st in CODIGO)) desconhecidos.add(st);
    }
    if (desconhecidos.size) {
      avisos.push(`Códigos que não sei traduzir e tratei como dia de trabalho: ${[...desconhecidos].sort().join(', ')}.`
        + ' Confira se algum deles deveria bloquear folga.');
    }

    /* Quem entra na escala.

       Com escala online, a lista é a DELA, não a do cadastro: quem foi
       tirado da escala do mês foi tirado de propósito, e trazê-lo de
       volta pelo cadastro desfaria a decisão de alguém. O cadastro entra
       só para completar função e CH de cada um.

       Sem escala online, a lista é o cadastro ativo. */
    let linhas;
    if (origem === 'escala') {
      linhas = escalaColabs.map((ec) => {
        const c = cadastro.get(chaveMat(ec.matricula)) || {};
        const entrada = hhmm(ec.entrada_manual);
        return {
          mat: ec.matricula,
          nome: ec.nome || c.nome || '',
          funcao: ec.funcao_manual || c.funcao || '',
          ch: Number(String(ec.ch_manual || c.ch || '').replace(/\D/g, '')) || null,
          turno: ec.turno || '',
          entrada,
          saida: hhmm(ec.saida_manual),
          noCadastro: !!cadastro.get(chaveMat(ec.matricula)),
        };
      });
      const fora = linhas.filter((l) => !l.noCadastro).length;
      if (fora) avisos.push(`${fora} pessoa(s) na escala do mês não estão no cadastro ativo da base — entram assim mesmo, com o que a escala tem.`);
    } else {
      /* Sem escala online o turno não existe, e inventar um seria pior
         que não ter: ficaria plausível e erraria calado. Todo mundo cai
         numa aba só, e a tela diz por quê. */
      const porFuncaoHorario = new Map();
      if (origem === 'malha') {
        for (const p of posicoesDim || []) {
          const f = String(p.funcao || '').trim().toUpperCase();
          if (!porFuncaoHorario.has(f)) porFuncaoHorario.set(f, []);
          for (let i = 0; i < (p.qtd || 1); i++) {
            porFuncaoHorario.get(f).push({ entrada: hhmm(p.entrada), saida: hhmm(p.saida) });
          }
        }
      }
      linhas = (colabs || []).map((c) => {
        const f = String(c.funcao || '').trim().toUpperCase();
        const fila = porFuncaoHorario.get(f);
        const vaga = fila && fila.length ? fila.shift() : null;
        return {
          mat: c.matricula, nome: c.nome || '',
          funcao: c.funcao || '',
          ch: Number(String(c.ch || '').replace(/\D/g, '')) || null,
          turno: '', entrada: vaga ? vaga.entrada : '', saida: vaga ? vaga.saida : '',
          noCadastro: true,
        };
      });
      if (origem === 'malha') {
        const sobrou = [...porFuncaoHorario.values()].reduce((n, v) => n + v.length, 0);
        if (sobrou) avisos.push(`${sobrou} posição(ões) do dimensionamento ficaram sem gente — a escala sai sem elas.`);
        const semH = linhas.filter((l) => !l.entrada).length;
        if (semH) avisos.push(`${semH} pessoa(s) sem posição no dimensionamento — entram sem horário.`);
      }
    }

    const pessoas = linhas.map((l) => ({
      ...l,
      dias: diasDaPessoa(l.mat, D, ano, mes0, porDia, periodos),
      prev: rabichoDaPessoa(l.mat, diasPrev, anoAnt, mes0Ant, porDiaAnt, periodos),
    }));

    const abas = arrumarAbas(pessoas);
    const resumo = conferir(pessoas, abas, origem);

    /* Gente sem turno numa escala que TEM turnos.

       Quando a origem é a escala online, as abas são os turnos de
       verdade — e quem está sem turno cai numa aba à parte. Essa aba é
       fácil de não ver: fica por último e parece mais um turno. Se
       ninguém a notar, essas pessoas recebem folga num grupo que não
       existe na operação, equilibrado contra ninguém. */
    if (origem === 'escala' && resumo.semTurno && abas.length > 1) {
      avisos.push(`${resumo.semTurno} pessoa(s) estão sem turno na escala online e foram para uma aba "${SEM_TURNO}" —`
        + ' a cobertura delas é calculada à parte, não junto do turno em que de fato trabalham.');
    }
    if (origem === 'malha') avisos.unshift('A escala online deste mês ainda não foi montada: os horários vieram do dimensionamento e as abas por turno não existem.');
    if (origem === 'cadastro') avisos.unshift('Não há escala online nem dimensionamento para este mês: a escala sai só com função e carga horária, numa aba, sem turnos e sem horários.');
    if (!resumo.comRabicho) avisos.push('O mês anterior não tem nada lançado no painel: a escala abre sem histórico de sequência, como se ninguém viesse trabalhando na virada.');

    return { origem, pessoas, abas, resumo, avisos, ano, mes0, D };
  }

  /* ---------------------------------------------- de volta para o painel - */

  /* As folgas geradas, prontas para virar linha em escala_dia.

     Só o que o motor GEROU entra: o que já estava lançado veio do painel e
     regravar seria escrever por cima de si mesmo, com o risco de mudar o
     `origem` de um lançamento manual para um automático. Por isso lê-se
     `gen`, e não o código efetivo da célula. */
  function folgasGeradas(model) {
    const out = [];
    for (const s of model.sheets) {
      for (const b of s.blocks) {
        for (const g of b.groups) {
          for (const e of g.emps) {
            if (e.vaga) continue;            // vaga não tem matrícula no cadastro
            const gen = e.gen || [];
            const man = e.manual || [];
            for (let i = 0; i < gen.length; i++) {
              const code = man[i] || gen[i];
              if (!code) continue;
              out.push({ matricula: e.mat, dia: i + 1, status: code === 'AF' ? 'J' : code });
            }
          }
        }
      }
    }
    return out;
  }

  const api = { CODIGO, traduzir, chaveMat, diasDaPessoa, rabichoDaPessoa, escolherOrigem,
    nomeGrupo, arrumarAbas, conferir, montarFonte, folgasGeradas, SEM_TURNO, diasNoMes };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FolgaMontagem = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* ═══════════════════════════════════════════════════════════════════════
   A parte que fala com o banco e com o Excel.

   Fica fora do módulo de propósito: o que está acima é regra pura e roda
   no Node, nos testes, sem navegador e sem Supabase. Aqui embaixo mora o
   que depende de `db`, de `XLSX` e dos outros módulos do painel.
   ═══════════════════════════════════════════════════════════════════════ */

/* O mês anterior em "AAAA-MM". Vira a leitura do rabicho. */
function fmoMesAnterior(mes) {
  const [a, m] = String(mes).split('-').map(Number);
  return m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, '0')}`;
}

/* Paginação própria, pelo mesmo motivo de sempre: o PostgREST corta em
   1.000 linhas sem avisar, e 1.200 pessoas × 31 dias são 37 mil. Uma
   leitura crua traria mil dias e a escala sairia com o mês quase todo em
   branco — sem erro nenhum na tela. */
async function fmoPaginar(consulta, oque) {
  const PAGE = 1000;
  const todas = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await consulta(from, from + PAGE - 1);
    if (error) throw new Error(`${oque}: ${error.message}`);
    if (data && data.length) todas.push(...data);
    if (!data || data.length < PAGE) break;
  }
  return todas;
}

/* Lê do painel tudo o que a escala do mês precisa.

   São cinco consultas e elas não dependem umas das outras, então vão
   juntas: numa base grande a diferença entre encadear e paralelizar é a
   diferença entre o usuário esperar e o usuário desistir. */
async function fmoLerPainel(base, mes, cenario) {
  const mesAnt = fmoMesAnterior(mes);

  /* Qual cenário.

     A escala online tem dois: a Capacity ("dimensionada") e a Base
     ("planejada"). Nada obriga uma base a usar os dois, e nem sempre é a
     Capacity que está montada. Fixar um dos dois faria o painel dizer
     "não há escala online neste mês" para quem tem a escala montada no
     outro — e cair para o cadastro, perdendo turnos e horários que
     existem.

     Então olham-se os dois e usa-se o que tem gente. Havendo os dois, a
     Capacity vence: é a que carrega os horários do dimensionamento. */
  const lerEscala = (cen) => fmoPaginar((de, ate) => db.from('escala_colaborador').select('*')
    .eq('base', base).eq('mes', mes).eq('cenario', cen)
    .order('created_at').order('matricula').range(de, ate), `escala do mês (${cen})`);

  let cen = cenario;
  let escalaColabs;
  if (cen) {
    escalaColabs = await lerEscala(cen);
  } else {
    const [dim, plan] = await Promise.all([lerEscala('dimensionada'), lerEscala('planejada')]);
    if (dim.length) { cen = 'dimensionada'; escalaColabs = dim; }
    else if (plan.length) { cen = 'planejada'; escalaColabs = plan; }
    else { cen = 'dimensionada'; escalaColabs = []; }
  }

  const [colabs, dias, diasAnt, posicoesDim] = await Promise.all([
    fmoPaginar((de, ate) => db.from('colaboradores')
      .select('matricula,nome,funcao,ch,situacao')
      .eq('station', base).eq('ativo', true).order('matricula').range(de, ate), 'cadastro'),
    fmoPaginar((de, ate) => db.from('escala_dia').select('matricula,dia,status')
      .eq('base', base).eq('mes', mes).eq('cenario', cen)
      .order('matricula').order('dia').range(de, ate), 'dias do mês'),
    fmoPaginar((de, ate) => db.from('escala_dia').select('matricula,dia,status')
      .eq('base', base).eq('mes', mesAnt).eq('cenario', cen)
      .order('matricula').order('dia').range(de, ate), 'dias do mês anterior'),
    fmoPaginar((de, ate) => db.from('escala_dimensionamento').select('funcao,entrada,saida,qtd')
      .eq('base', base).eq('mes', mes).order('entrada').range(de, ate), 'dimensionamento'),
  ]);

  /* As férias vêm do cadastro do RH, que é por matrícula e não por base.
     Filtrar depois, em memória, custa menos que uma consulta por pessoa. */
  let ferias = [];
  try {
    ferias = (await dbFetchAll('colaboradores_ferias', 'matricula,data_inicio,data_fim', 'matricula')) || [];
  } catch (e) {
    /* Férias indisponíveis não impedem montar: impedem saber quem está
       de férias. O aviso sobe para a tela em vez de virar exceção. */
    ferias = [];
  }

  return { colabs, escalaColabs, dias, diasMesAnterior: diasAnt, posicoesDim, ferias, cenario: cen, mesAnterior: mesAnt };
}

/* Monta o arquivo e o entrega ao leitor de verdade.

   O ponto desta função é a última metade: o workbook que acabamos de
   escrever é lido de volta por `FolgaEngine.loadWorkbook`, o mesmo que lê
   o arquivo que o usuário sobe. Não existe atalho aqui — se existisse,
   seria um segundo formato para manter, e o dia em que os dois
   divergissem ninguém saberia qual está certo. */
async function fmoMontar(base, mes, opcoes = {}) {
  const E = window.FolgaEngine, FM = window.FolgaModelos, M = window.FolgaMontagem;
  if (!E || !FM || !M) throw new Error('Os módulos de folgas não carregaram.');
  const [ano, mesNum] = String(mes).split('-').map(Number);
  const mes0 = mesNum - 1;

  const lido = await fmoLerPainel(base, mes, opcoes.cenario);
  const fonte = M.montarFonte({ ano, mes0, ...lido, diasPrev: FM.DIAS_PREV });
  if (!fonte.pessoas.length) {
    const err = new Error(`Não há ninguém para montar a escala de ${base} em ${mes}.`);
    err.fonte = fonte;
    throw err;
  }

  const wbXlsx = FM.construirLivre({
    ano, mes0, base, abas: fonte.abas,
    subtitulo: `${base} · ${FM.MESES[mes0]} de ${ano} · montada pelo painel`,
  });
  const bytes = XLSX.write(wbXlsx, { bookType: 'xlsx', type: 'array' });

  const wb = await E.loadWorkbook(bytes);
  const model = E.buildModel(wb);
  return { wb, model, fonte, bytes, cenario: lido.cenario };
}

/* Grava as folgas geradas de volta na escala online do mês.

   Botão separado, nunca automático: o usuário confere na tela e só então
   escreve. E escreve só o que o motor gerou — o que já estava lançado veio
   daqui e regravar mudaria a origem de um lançamento manual para um
   automático, apagando quem decidiu o quê. */
async function fmoGravarNoPainel(model, base, mes, cenario) {
  const M = window.FolgaMontagem;
  const cen = cenario || 'dimensionada';
  const linhas = M.folgasGeradas(model);
  if (!linhas.length) return { gravadas: 0 };

  const autor = window.currentUserProfile?.id || window.currentUser?.id || null;
  const agora = new Date();
  const payload = linhas.map((l) => ({
    base, mes, cenario: cen, matricula: l.matricula, dia: l.dia, status: l.status,
    origem: 'gerador_folgas', updated_at: agora, updated_by: autor,
  }));

  const LOTE = 500;
  let gravadas = 0;
  for (let i = 0; i < payload.length; i += LOTE) {
    const { error } = await db.from('escala_dia')
      .upsert(payload.slice(i, i + LOTE), { onConflict: 'base,mes,cenario,matricula,dia' });
    if (error) throw new Error(error.message);
    gravadas += Math.min(LOTE, payload.length - i);
  }
  return { gravadas };
}

/* ═══════════════════════════════════════════════════════════════════════
   O cartão na página do Gerenciador de Folgas.

   Ele reaproveita a base e o mês já escolhidos no bloco de modelos logo
   acima: eram dois seletores iguais na mesma tela, e dois seletores que
   podem discordar entre si são uma armadilha — o usuário baixa o modelo
   de uma base e monta a escala de outra sem perceber.
   ═══════════════════════════════════════════════════════════════════════ */

/* "2026-12" não é jeito de mostrar um mês para quem está conferindo uma
   escala — e é justamente aqui que a pessoa confirma se está montando o
   mês certo. */
function fmoMesPorExtenso(mes) {
  const [a, m] = String(mes).split('-').map(Number);
  const nome = window.FolgaModelos?.MESES?.[m - 1];
  return nome ? `${nome} de ${a}` : String(mes);
}

function fmoBlocoHTML() {
  return `
  <div class="fg-scope fmo-wrap">
    <div class="fmo-top">
      <div>
        <div class="fg-eyebrow">Atalho · sem preencher planilha</div>
        <h2 class="fg-title">Montar a escala pelo painel</h2>
        <p class="fmo-sub">O painel já sabe quem está ativo na base, em que turno cada um está, com que horário,
          quem está de férias, quem tem curso lançado e o que aconteceu nos últimos dias do mês passado.
          Em vez de você digitar tudo isso num modelo, ele monta a escala do mês com esses dados —
          a mesma escala, no mesmo formato — e segue direto para a distribuição das folgas.</p>
      </div>
      <div class="fmo-acoes">
        <button class="fg-btn fg-primary" type="button" id="fmo-montar" onclick="fmoMontarClick()">Montar a escala do mês</button>
      </div>
    </div>
    <div class="fmo-resultado" id="fmo-resultado" aria-live="polite"></div>
  </div>`;
}

/* A conferência.

   É uma etapa, não um rodapé. Gerar em cima de dado incompleto não
   levanta erro nenhum: sai um arquivo bonito e errado. Quem está sem
   carga horária não recebe meta de folga no 6x1 e atravessa o mês sem
   folga nenhuma, calado. Por isso o que falta aparece aqui, com nome e
   matrícula, antes de existir qualquer folga. */
function fmoConferenciaHTML(fonte, base, mes) {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const r = fonte.resumo;
  const ORIGEM = {
    escala:   { rotulo: 'Escala online do mês', detalhe: 'Abas, turnos, horários e a ordem das pessoas saíram da escala online — é a mesma escala.' },
    malha:    { rotulo: 'Dimensionamento do mês', detalhe: 'A escala online ainda não foi montada: os horários vieram do dimensionamento e não há divisão por turno.' },
    cadastro: { rotulo: 'Só o cadastro', detalhe: 'Não há escala online nem dimensionamento: só função e carga horária, sem turnos e sem horários.' },
  }[fonte.origem];

  const lista = (titulo, itens, limite = 8) => {
    if (!itens.length) return '';
    const mostra = itens.slice(0, limite).map((x) => `<li>${esc(x)}</li>`).join('');
    const resto = itens.length > limite ? `<li class="fmo-mais">e mais ${itens.length - limite}</li>` : '';
    return `<div class="fmo-lista"><b>${esc(titulo)}</b><ul>${mostra}${resto}</ul></div>`;
  };

  const problema = r.duplicados.length || r.semCH.length;

  return `
    <div class="fmo-conf">
      <div class="fmo-stats">
        <div class="stat"><span class="k">Origem</span><span class="v" style="font-size:15px">${esc(ORIGEM.rotulo)}</span></div>
        <div class="stat"><span class="k">Base · mês</span><span class="v" style="font-size:15px">${esc(base)}<small>${esc(fmoMesPorExtenso(mes))}</small></span></div>
        <div class="stat"><span class="k">Pessoas</span><span class="v">${r.pessoas}<small>em ${r.abas} aba(s), ${r.grupos} grupo(s)</small></span></div>
        <div class="stat"><span class="k">Já lançado no mês</span><span class="v">${r.comDias}<small>pessoa(s) com férias, curso ou folga</small></span></div>
        <div class="stat ${r.comRabicho ? '' : 'bad'}"><span class="k">Histórico do mês anterior</span><span class="v">${r.comRabicho}<small>pessoa(s) com os últimos dias</small></span></div>
        <div class="stat ${problema ? 'bad' : 'good'}"><span class="k">Pendências</span><span class="v">${r.duplicados.length + r.semCH.length}<small>${r.duplicados.length} duplicado(s) · ${r.semCH.length} sem CH</small></span></div>
      </div>

      <p class="fmo-origem">${esc(ORIGEM.detalhe)}</p>

      ${lista('Duplicados — a mesma pessoa receberia duas escalas de folga', r.duplicados)}
      ${lista('Sem carga horária — no 6x1 não recebem meta de folga nenhuma', r.semCH)}
      ${lista('Sem horário na escala', r.semHorario, 5)}
      ${fonte.avisos.length ? `<div class="fmo-avisos"><ul>${fonte.avisos.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></div>` : ''}

      <div class="fmo-proximo">
        <p><b>Montou. Quer lançar os cursos do mês antes de distribuir as folgas?</b>
           Com os cursos, o painel lança os K primeiro e distribui as folgas em volta deles.
           Sem eles, distribui só as folgas, no regime escolhido na tela do gerador.</p>
        <div class="fmo-botoes">
          <button class="fg-btn fg-primary" type="button" onclick="fmoSeguir(true)">Subir o arquivo de cursos</button>
          <button class="fg-btn" type="button" onclick="fmoSeguir(false)">Gerar só as folgas</button>
        </div>
      </div>
    </div>`;
}

/* O estado do cartão. Fica fora da função porque "montar" e "seguir" são
   dois cliques separados: sem isto, o segundo não saberia o que o
   primeiro montou e teria de ler o banco de novo. */
window._fmoPronto = null;

async function fmoMontarClick() {
  let box = document.getElementById('fmo-resultado');
  const btn = document.getElementById('fmo-montar');
  let { base, ano, mes0 } = fgmEscolha();
  if (!base) {
    /* "Escolha a base" só ajuda quando há base para escolher. Quando o
       seletor está vazio, mandar escolher é devolver o problema para o
       usuário — ele vê a lista vazia e não tem o que fazer. Então, antes
       de reclamar, o painel busca; e, se buscou e não achou, diz o que
       de fato aconteceu. */
    box.innerHTML = `<p class="fmo-lendo"><span class="spin"></span> Buscando as bases do cadastro…</p>`;
    await fgmCarregarBases();
    ({ base, ano, mes0 } = fgmEscolha());
    if (!base) {
      const semNenhuma = !(window._fgmBasesBanco || []).length;
      box.innerHTML = `<p class="fmo-erro">${semNenhuma
        ? 'Não há ninguém ativo no cadastro, então não há base para montar. Importe o efetivo no Admin.'
        : 'Escolha a base no bloco acima — é ela que diz de quem é a escala.'}</p>`;
      return;
    }
    /* A busca redesenhou o bloco: a caixa de resultado é outra. */
    box = document.getElementById('fmo-resultado');
  }
  const mes = `${ano}-${String(mes0 + 1).padStart(2, '0')}`;

  btn.disabled = true;
  box.innerHTML = `<p class="fmo-lendo"><span class="spin"></span> Lendo o cadastro, a escala de ${fmoMesPorExtenso(mes)}, o mês anterior e as férias…</p>`;
  try {
    const pronto = await fmoMontar(base, mes);
    window._fmoPronto = { ...pronto, base, mes };
    box.innerHTML = fmoConferenciaHTML(pronto.fonte, base, mes);
  } catch (e) {
    const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    box.innerHTML = `<p class="fmo-erro">Não consegui montar: ${esc(e.message || e)}</p>`;
  } finally {
    btn.disabled = false;
  }
}

/* Abre o gerador com a escala montada já dentro.

   `comCursos` só muda o que acontece ao chegar lá: a tela do gerador tem
   o botão de cursos, e abri-lo por aqui poupa o usuário de procurá-lo. */
function fmoSeguir(comCursos) {
  const p = window._fmoPronto;
  if (!p) return;
  folgasAbrir();
  if (window._fgLoadMontado) {
    /* O cenário vai junto porque é ele que diz PARA ONDE as folgas
       voltam. Gravar na Capacity o que foi montado a partir da Base
       criaria uma segunda escala do mesmo mês, com as folgas numa e as
       pessoas na outra. */
    window._fgLoadMontado(p.wb, p.model, `${p.base} · ${fmoMesPorExtenso(p.mes)} — montada pelo painel`,
      { base: p.base, mes: p.mes, cenario: p.cenario });
  }
  if (comCursos) {
    const inp = document.getElementById('fg-cfile');
    if (inp) inp.click();
  }
}
