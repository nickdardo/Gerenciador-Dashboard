/* ===== Gerenciador de Folgas — modelos de planilha para download =========

   Um modelo que o motor não consegue ler não é um modelo: é um arquivo que
   o usuário preenche à mão e que volta com "Nenhuma aba de escala
   encontrada". Por isso o que está aqui não é um desenho bonito de
   planilha — é o formato que `folgas-engine.js` sabe ler, montado de
   propósito para passar pelas quatro peneiras dele:

     1. aba visível e não vazia;
     2. uma linha com pelo menos 28 datas de verdade (serial do Excel,
        não texto) entre as colunas C e CL;
     3. o mês COMPLETO nessa linha — falta um dia, a aba é descartada;
     4. abaixo dela, linhas com matrícula numérica (>= 1000) na coluna A
        e nome na coluna B.

   Três detalhes que parecem decoração e não são:

   - ENTRADA e SAÍDA precisam ser HORA de verdade (fração do dia), não o
     texto "06:00". O motor lê `typeof v === 'number'`; com texto, o
     horário some e a escala volta sem horário nenhum.
   - A tabela de CH é quem decide quantas folgas o mês pede no 6x1
     (teto de horas ÷ jornada). Os valores são os mesmos de
     ESCALA_CH_REGRAS, em js/escala.js — se as duas tabelas divergirem,
     o mesmo colaborador recebe metas diferentes em cada ferramenta.
   - Os dias do mês ANTERIOR, à esquerda do dia 1º, não são enfeite: são
     o histórico de sequência. Sem eles o motor não sabe quantos dias a
     pessoa já vinha trabalhando na virada do mês, e pode abrir o mês
     emendando um sétimo dia seguido.

   O teste testes/teste-folgas-modelos.js gera cada modelo e o entrega ao
   motor de verdade. É a única forma de saber que o modelo presta antes
   de o usuário descobrir.
   ========================================================================= */
(function (root) {
  'use strict';

  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const DOW = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

  /* Mesma tabela de ESCALA_CH_REGRAS (js/escala.js). O teto é menor que a
     CH de propósito: desconta o descanso. */
  const CH_REGRAS = {
    60:  { jornada: 2, teto30: 48,  teto31: 48 },
    90:  { jornada: 3, teto30: 72,  teto31: 72 },
    100: { jornada: 4, teto30: 100, teto31: 100 },
    120: { jornada: 4, teto30: 100, teto31: 100 },
    180: { jornada: 6, teto30: 150, teto31: 150 },
    210: { jornada: 7, teto30: 171, teto31: 177 },
  };

  const EPOCA = Date.UTC(1899, 11, 30);
  const serialDe = (ano, mes0, dia) => Math.round((Date.UTC(ano, mes0, dia) - EPOCA) / 86400000);
  const diasNoMes = (ano, mes0) => new Date(Date.UTC(ano, mes0 + 1, 0)).getUTCDate();

  /* Hora como o Excel guarda: fração do dia. "06:00" vira 0,25. */
  function fracao(hhmm) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
    if (!m) return null;
    return (Number(m[1]) * 60 + Number(m[2])) / 1440;
  }

  /* Saída = entrada + jornada, somando o intervalo só quando ele é de uma
     hora (CH 210) — a mesma regra de escalaSaidaCalculada. */
  function saidaFracao(entrada, ch) {
    const ini = fracao(entrada);
    const regra = CH_REGRAS[Number(ch)];
    if (ini === null || !regra) return null;
    const intervalo = Number(ch) >= 210 ? 60 : 0;
    return ((ini * 1440 + regra.jornada * 60 + intervalo) % 1440) / 1440;
  }

  /* A1 de uma coluna. As fórmulas precisam escrever referências, e
     referência se escreve em letra. */
  function colLetra(n) {
    let s = '';
    while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }

  /* Quem NÃO está no posto. A escala e a aba RESUMO contam a mesma
     coisa, então a lista é uma só: duas listas que divergissem dariam
     dois números para a mesma pergunta. Curso conta como dia
     trabalhado para a meta de folgas da pessoa, mas quem está em curso
     não está cobrindo a operação — e é a operação que estas contas
     medem. */
  const AUSENTES = ['F', 'FA', 'L', 'K', 'AF', 'CH'];

  const COL_CH = 50;        // a tabela de CH mora longe da grade, à direita
  /* Zero desde que as colunas do mês anterior saíram da planilha. Fica
     exportado porque chamadores antigos o consultam para dimensionar o
     que escrevem, e um `undefined` ali vira NaN silencioso. */
  const DIAS_PREV = 0;

  /* ---------------------------------------------------------- uma aba ---- */

  /* `grupos` é [{ nome, pessoas: [{ mat, nome, ch, entrada, equipe, vaga }] }].
     Grupo sem nome não gera linha de rótulo — é o caso do modelo enxuto,
     em que o bloco inteiro é um grupo só e o título da aba já o nomeia. */
  function montarAba({ titulo, subtitulo, ano, mes0, grupos, exemplo, linhasFormula, feriados }) {
    const D = diasNoMes(ano, mes0);
    const prim = serialDe(ano, mes0, 1);

    const celulas = new Map();                    // "r,c" -> valor
    const datas = [];                             // células com formato de data
    const horas = [];                             // células com formato de hora
    const formulas = [];                          // [r, c, fórmula] — resolvidas pelo Excel
    const set = (r, c, v) => { if (v !== null && v !== undefined && v !== '') celulas.set(r + ',' + c, v); };

    const HDR = 3, LINHA_DATA = 4;

    /* A identidade da linha fica à ESQUERDA dos dias, como na tela.

       Antes era o contrário: matrícula e nome, depois 38 colunas de dia,
       e só então função, horário e carga horária. O motor lia bem, mas
       quem preenchia não via nada — a planilha exportada do painel abria
       como um bloco de linhas em branco, porque o que identifica cada
       posição estava trinta e oito colunas à direita. Era ilegível.

       Agora é a ordem da escala online: matrícula, nome, função,
       entrada, saída, CH, e aí os dias. O motor acha os dias pela linha
       de datas (varre da coluna 3 em diante), então começar na 7 não
       muda nada para ele; e as colunas de apoio ele passou a procurar
       também à esquerda quando não as encontra depois do mês. */
    /* GRUPO é o local que o dimensionamento pede para a posição —
       TRIAGEM TÉRREO, TRIAGEM G7, INTERLINE, TPS3, OOG. No arquivo de
       origem ele vem escrito ao lado de cada bloco de posições, e era a
       única coluna daquele arquivo que não chegava à escala. Fica
       colado na função porque as duas respondem à mesma pergunta: o
       que a pessoa faz, e onde. */
    const C_MAT = 1, C_NOME = 2, C_FUNCAO = 3, C_GRUPO = 4, C_ENT = 5, C_SAI = 6, C_CH = 7;
    const C0 = 8;                                 // dia 1º do mês da escala
    const FIM_MES = C0 + D - 1;                   // último dia do mês

    /* O mês da escala, e só ele.

       Havia aqui sete colunas com os últimos dias do mês anterior. Elas
       serviam para o painel saber quem vinha emendando dias de trabalho
       na virada — informação real e útil. Só que a planilha de janeiro
       passava do dia 31 e continuava em dezembro, e quem abria via uma
       escala que não fecha no mês. Tentei pô-las antes do dia 1º e
       depois do dia 31; em nenhum dos dois lugares elas deixaram de
       confundir.

       Saíram. O histórico da virada continua existindo onde ele de fato
       mora, que é o banco: a exportação da escala online gera as folgas
       no próprio painel, e ali o mês anterior está inteiro à disposição.
       O que se perde é o caso do modelo em branco preenchido à mão e
       subido direto — esse mês abre sem saber da virada, e a instrução
       diz isso. */
    const L = FIM_MES;                            // última coluna de data
    /* Depois das datas ficam só as duas que quase ninguém usa e o
       alarme: fora da vista, porque na maior parte das linhas estão
       vazias. */
    /* A coluna FOLGA CONJUGADA — a antiga FOLGA AGRUPADA, de volta com
       outra pergunta.

       A primeira marcava um privilégio permanente: quem tinha direito à
       folga agrupada. Ela saiu quando a conjugada passou a valer para
       todos, porque coluna sem resposta é lugar onde alguém marca um X
       esperando efeito.

       Agora ela responde de novo, e por outra coisa: qual METADE do
       quadro a pessoa ocupa no rodízio. X é a metade A, vazio é a B, e
       o mês decide qual das duas recebe a conjugada — em dois meses
       todo mundo passa. O painel também grava aqui o que foi marcado
       clicando no nome, então a planilha e a tela não divergem.

       O motor procura as colunas pelo nome e aceita os dois cabeçalhos,
       o novo e o antigo: arquivo que já está em circulação continua
       valendo. */
    /* A coluna nova entra DEPOIS da CONFERIR, não no meio: inserir
       entre as datas e a EQUIPE desloca tudo o que vem atrás, e a
       fórmula da CONFERIR e quem lê o arquivo por posição quebram
       junto. Medido do jeito errado primeiro — 25 verificações caíram
       de uma vez. */
    const C_EQUIPE = L + 1, C_CONF = L + 2, C_CONJ = L + 3;

    set(1, 1, 'GERENCIADOR DE FOLGAS');
    set(2, 1, subtitulo || `${MESES[mes0]} de ${ano}`);

    // Cabeçalho da grade.
    set(HDR, 2, titulo);
    set(LINHA_DATA, C_MAT, 'MATRÍCULA');
    set(LINHA_DATA, C_NOME, 'NOME');
    set(LINHA_DATA, C_FUNCAO, 'FUNÇÃO');
    set(LINHA_DATA, C_GRUPO, 'GRUPO');
    set(LINHA_DATA, C_ENT, 'ENTRADA');
    set(LINHA_DATA, C_SAI, 'SAÍDA');
    set(LINHA_DATA, C_CH, 'CH');
    /* "HORÁRIO" sobre as duas colunas de hora e "CARGA HORARIA" sobre a
       CH: é como a tela rotula, e é também o nome longo que o motor
       procura quando a coluna está à esquerda. */
    set(HDR, C_ENT, 'HORÁRIO');
    set(HDR, C_CH, 'CARGA HORARIA');

    /* As colunas que ganham cor.

       Fim de semana e feriado são lidos de relance na escala de papel e
       na tela do painel; no Excel eram 31 colunas iguais, e achar o
       domingo exigia conferir o cabeçalho coluna a coluna. As mesmas
       três cores da tela vêm para cá: domingo em dourado, sábado em
       azul frio, feriado em vermelho. */
    const feriadoNoDia = new Set((feriados || []).map(Number).filter(Boolean));
    const colunasCor = { sab: [], dom: [], fer: [] };

    for (let dia = 1; dia <= D; dia++) {
      const c = C0 + dia - 1;
      const s = prim + dia - 1;
      const d = new Date(EPOCA + s * 86400000);
      set(HDR, c, DOW[d.getUTCDay()]);
      set(LINHA_DATA, c, s);
      datas.push([LINHA_DATA, c]);
      /* Feriado vence o fim de semana: um feriado que cai no domingo
         continua sendo feriado, e é essa a informação que muda a
         escala. */
      if (feriadoNoDia.has(dia)) colunasCor.fer.push(c);
      else if (d.getUTCDay() === 0) colunasCor.dom.push(c);
      else if (d.getUTCDay() === 6) colunasCor.sab.push(c);
    }

    /* O que sobrou para depois do mês.

       EQUIPE é de uso raro e CONFERIR só tem texto quando há problema.
       Nenhuma das duas merece ocupar a tela ao lado do nome — é
       justamente a diferença entre uma planilha organizada e uma em que
       é preciso rolar para saber de quem é a linha.

       O motor as acha aqui porque é onde ele sempre procurou primeiro.
       CONFERIR ele ignora: procura cabeçalhos conhecidos e uma coluna
       que pareça aniversário, e texto não parece data. */
    set(LINHA_DATA, C_CONJ, 'FOLGA CONJUGADA');
    set(HDR, C_EQUIPE, 'EQUIPE');
    set(LINHA_DATA, C_CONF, 'CONFERIR');

    /* As fórmulas de uma linha, num lugar só.

       Duas situações pedem as mesmas fórmulas: a linha em branco que
       espera uma matrícula, e a linha de POSIÇÃO, exportada da escala
       online, que já traz a função e o horário que o dimensionamento
       pede e espera só a pessoa. A diferença entre as duas é pequena —
       na posição, função e saída vêm do dimensionamento e não da BD —, e
       pequena é exatamente o tamanho de diferença que, escrita duas
       vezes, um dia vira duas regras diferentes sem ninguém notar.

       `opts.funcao` liga a função puxada da BD (linha livre) ou deixa a
       da posição (exportação). `opts.saida` idem para a saída calculada.
       `opts.funcaoPosicao`, quando vem, faz o alarme comparar a função
       de quem foi digitado com a que a posição pede. */
    const cEnt = colLetra(C_ENT), cCH = colLetra(C_CH), cFn = colLetra(C_FUNCAO);
    const faixaCH = `$${colLetra(COL_CH)}$2:$${colLetra(COL_CH + 2)}$7`;
    /* A matrícula é a 1ª coluna da faixa procurada, como o PROCV exige:
       na BD ela é a coluna B, então a faixa começa em B. */
    const BD = 'BD!$B:$G';
    /* Procura pela forma digitada e, falhando, pela forma trocada.

       A BD passou a gravar a matrícula como número, que é o conserto de
       verdade. Mas a BD é uma aba: alguém vai colar linhas nela vindas
       de outro sistema, e o que se cola costuma vir como texto. Quando
       isso acontecer, a segunda tentativa acha assim mesmo, em vez de
       devolver uma linha vazia que ninguém sabe explicar.

       `$A&""` transforma número em texto; `VALUE` faz o inverso e erra
       em matrícula com letra, por isso o IFERROR em volta. */
    const chave = (lin) => `IF(ISTEXT($A${lin}),IFERROR(VALUE($A${lin}),$A${lin}),$A${lin}&"")`;
    const busca = (lin, col) =>
      `IFERROR(VLOOKUP($A${lin},${BD},${col},FALSE),IFERROR(VLOOKUP(${chave(lin)},${BD},${col},FALSE),""))`;

    function formulasDaLinha(lin, opts = {}) {
      const A = `$A${lin}`;
      formulas.push([lin, C_NOME, `IF(${A}="","",${busca(lin, 2)})`]);
      /* A carga horária da linha.

         Com alguém digitado, é a DELE — é a CH da pessoa que define a
         meta de folgas do mês. Sem ninguém, cai na carga que o
         dimensionamento planejou para a posição, que é o que permite
         distribuir folga numa posição ainda vazia e ter noção de
         quantos vão estar no posto. */
      formulas.push([lin, C_CH, opts.chPlanejada
        ? `IF(${A}="",${opts.chPlanejada},${busca(lin, 4)})`
        : `IF(${A}="","",${busca(lin, 4)})`]);
      if (opts.funcao) formulas.push([lin, C_FUNCAO, `IF(${A}="","",${busca(lin, 3)})`]);
      /* Saída = entrada + jornada da CH, com uma hora de intervalo a
         partir de 210h — a mesma regra de escalaSaidaCalculada. MOD
         fecha a volta do relógio para quem entra às 22:00. */
      if (opts.saida) {
        formulas.push([lin, C_SAI,
          `IF(OR(${A}="",${cEnt}${lin}=""),"",`
          + `MOD(${cEnt}${lin}+(IFERROR(VLOOKUP(${cCH}${lin},${faixaCH},3,FALSE),0)`
          + `+IF(N(${cCH}${lin})>=210,1,0))/24,1))`]);
      }
      /* O alarme.

         Aqui estão os estados que o painel lê torto sem reclamar,
         ditos na própria planilha antes do upload:

         - matrícula em texto, que vira título de grupo e some com a
           linha inteira;
         - matrícula que não existe na BD, que deixa o nome vazio,
           parte o grupo em dois e manda o resto para um grupo
           inventado;
         - entrada em texto, que o motor não lê como hora — a pessoa vê
           "06:00" na tela e a escala sai sem horário nenhum. Este
           apareceu no teste com o arquivo recalculado de verdade, não
           na leitura do código;
         - e, nas linhas de posição, a pessoa cuja função não é a que a
           posição pede: o arquivo fica válido, a escala fica errada. */
      const fnPos = opts.funcaoPosicao
        ? `IF(AND(${A}<>"",${cFn}${lin}<>"",${busca(lin, 3)}<>"",${busca(lin, 3)}<>${cFn}${lin}),`
          + `"Função de cadastro ("&${busca(lin, 3)}&") diferente da que esta posição pede",`
        : '';
      const fecha = opts.funcaoPosicao ? ')' : '';
      /* A ILHA, conferida pela própria planilha.

         É um dia trabalhado sozinho entre duas folgas — o desenho que a
         operação pede para evitar, porque o dia do meio é o que mais
         vira atestado. O motor já não o produz, mas aqui a escala pode
         ser preenchida à mão, e a planilha precisa acusar sozinha, sem
         depender de subir para o painel.

         SUMPRODUCT varre as três janelas deslizantes de uma vez: dia de
         folga, dia seguinte trabalhado, terceiro dia de folga. A segunda
         conta filtra pelo cabeçalho do dia do meio, que já traz SÁB e
         DOM na linha ${HDR} — e é a de fim de semana que pesa, porque cai
         onde há menos gente no posto. */
      const janela = (desl) => `${colLetra(C0 + desl)}${lin}:${colLetra(C0 + D - 3 + desl)}${lin}`;
      const meioHdr = `${colLetra(C0 + 1)}$${HDR}:${colLetra(C0 + D - 2)}$${HDR}`;
      const ilhas = `SUMPRODUCT((${janela(0)}<>"")*(${janela(1)}="")*(${janela(2)}<>""))`;
      const ilhasFds = `SUMPRODUCT((${janela(0)}<>"")*(${janela(1)}="")*(${janela(2)}<>"")`
        + `*((${meioHdr}="SÁB")+(${meioHdr}="DOM")))`;

      formulas.push([lin, C_CONF,
        `IF(AND(${A}="",${cEnt}${lin}=""),"",`
        + `IF(ISTEXT(${A}),"Matrícula como TEXTO — o painel vai ler esta linha como título de grupo",`
        + `IF(AND(${A}<>"",COUNTIF(BD!$B:$B,${A})=0),"Matrícula não está na aba BD — o painel vai ignorar esta linha",`
        + `IF(COUNTIF(BD!$B:$B,${A})>1,"Matrícula repetida na aba BD",`
        + `IF(ISTEXT(${cEnt}${lin}),"Entrada digitada como TEXTO — o painel vai ler esta linha sem horário",`
        + `IF(AND(${A}<>"",${cEnt}${lin}=""),"Falta o horário de entrada",`
        + `IF(${ilhasFds}>0,${ilhasFds}&" dia(s) de fim de semana trabalhado(s) sozinho(s) entre duas folgas",`
        + `IF(${ilhas}>0,${ilhas}&" dia(s) trabalhado(s) sozinho(s) entre duas folgas",`
        + fnPos + `""))))))))` + fecha]);
      horas.push([lin, C_ENT], [lin, C_SAI]);
    }

    // Tabela de CH, longe da grade para não disputar colunas com ela.
    set(1, COL_CH, 'CH');
    set(1, COL_CH + 1, 'HORAS NO MÊS');
    set(1, COL_CH + 2, 'JORNADA');
    Object.keys(CH_REGRAS).map(Number).sort((a, b) => a - b).forEach((ch, i) => {
      const regra = CH_REGRAS[ch];
      set(2 + i, COL_CH, ch);
      set(2 + i, COL_CH + 1, D === 31 ? regra.teto31 : regra.teto30);
      set(2 + i, COL_CH + 2, regra.jornada);
    });

    // Pessoas.
    let r = LINHA_DATA + 1;
    /* O resumo por dia, no fim de cada grupo.

       Nasceu de um pedido claro: saber, olhando a planilha, quantos vão
       estar no posto em cada dia do mês. Com as folgas já distribuídas,
       a conta é a diferença entre as posições que o dimensionamento
       pede e quem está fora naquele dia.

       Os rótulos começam com TOTAL de propósito, e isso não é estilo: o
       motor lê qualquer texto na coluna A como TÍTULO DE GRUPO, e três
       linhas de resumo no meio da aba virariam três grupos fantasmas
       engolindo as pessoas abaixo delas. "TOTAL" é o prefixo que ele já
       ignora — é assim que as planilhas da operação sempre fecharam
       blocos. */

    const linhasTrabalhando = [];
    const faixa = (c, r0, r1) => `${colLetra(c)}${r0}:${colLetra(c)}${r1}`;
    function resumo(rotulo, r0, r1, quantas) {
      if (r1 < r0) return;
      set(r, 1, `TOTAL DE POSIÇÕES${rotulo}`);
      for (let d = 0; d < D; d++) set(r, C0 + d, quantas);
      r++;
      set(r, 1, `TOTAL DE FOLGAS NO DIA${rotulo}`);
      for (let d = 0; d < D; d++) {
        const f = faixa(C0 + d, r0, r1);
        formulas.push([r, C0 + d, `COUNTIF(${f},"F")+COUNTIF(${f},"FA")`]);
      }
      r++;
      set(r, 1, `TOTAL TRABALHANDO NO DIA${rotulo}`);
      /* Esta é a linha que ganha a escala de cor: vermelho onde sobra
         pouca gente, verde onde a posição está cheia. Guardo a linha e
         quantas posições ela tem, porque a cor é relativa ao que o
         grupo pede — 4 de 4 é verde, 4 de 20 não. */
      linhasTrabalhando.push({ linha: r, posicoes: quantas });
      for (let d = 0; d < D; d++) {
        const f = faixa(C0 + d, r0, r1);
        /* Posições menos todo mundo que não está no posto: folga, folga
           adicional, férias, curso, afastamento e compensação. Curso
           conta como dia trabalhado para a meta de folgas da pessoa,
           mas quem está em curso não está cobrindo a operação — e é a
           operação que esta linha mede. */
        formulas.push([r, C0 + d,
          `${quantas}-SUMPRODUCT(COUNTIF(${f},{${AUSENTES.map((c) => `"${c}"`).join(';')}}))`]);
      }
      r++;
    }

    const blocos = [];                            // [r0, r1] de cada grupo
    /* Onde cada LOCAL começa e termina dentro do bloco.

       Serve a duas coisas: o filete que separa um local do outro na
       própria escala, e a aba RESUMO, que conta a gente no posto por
       local e precisa saber exatamente que linhas somar. */
    const trechos = [];
    const separadores = [];
    for (const g of grupos) {
      if (g.nome) { set(r, 1, g.nome); r++; }
      const r0Grupo = r;
      let localAtual = null, inicioLocal = r, horarioLocal = null;
      const fechaTrecho = (fim) => {
        if (localAtual === null || fim < inicioLocal) return;
        trechos.push({ bloco: g.nome || '', local: localAtual, r0: inicioLocal, r1: fim,
          qtd: fim - inicioLocal + 1, entrada: (horarioLocal || {}).entrada || '',
          saida: (horarioLocal || {}).saida || '' });
      };
      for (const p of g.pessoas) {
        const localDaLinha = String(p.grupo || '').trim();
        if (localAtual === null) { localAtual = localDaLinha; inicioLocal = r; horarioLocal = p; }
        else if (localDaLinha !== localAtual) {
          fechaTrecho(r - 1);
          separadores.push(r);                    // primeira linha do local seguinte
          localAtual = localDaLinha; inicioLocal = r; horarioLocal = p;
        }
        /* A linha de POSIÇÃO.

           Ela vem da escala online: o dimensionamento já disse que
           função é, em que horário, e quantas iguais a ela existem. O
           que falta é quem. Então função, entrada e saída entram como
           VALOR — são exigência da posição, não escolha de quem
           preenche — e nome e carga horária entram como fórmula, porque
           são da pessoa que ainda vai ser digitada.

           A saída não é calculada aqui: ela é a do dimensionamento. Uma
           posição de 06:00 às 12:00 continua sendo isso mesmo que a
           pessoa que entre nela tenha 210h. */
        if (p.posicao) {
          if (p.mat) set(r, 1, typeof p.mat === 'number' ? p.mat : String(p.mat));
          if (p.funcao) set(r, C_FUNCAO, p.funcao);
          if (p.grupo) set(r, C_GRUPO, p.grupo);
          const entP = fracao(p.entrada);
          if (entP !== null) set(r, C_ENT, entP);
          const saiP = fracao(p.saida);
          if (saiP !== null) set(r, C_SAI, saiP);
          formulasDaLinha(r, { saida: false, funcao: false, funcaoPosicao: true, chPlanejada: p.chPlanejada || 0 });
          /* As folgas que o painel já distribuiu nesta posição. É o que
             permite ver quantos estarão no posto em cada dia antes de
             haver gente — e o `continue` logo abaixo faz esta linha
             pular o bloco comum que escreve os dias, então ele precisa
             estar aqui também. */
          if (Array.isArray(p.dias)) {
            for (let i = 0; i < D && i < p.dias.length; i++) set(r, C0 + i, p.dias[i] || '');
          }
          r++;
          continue;
        }

        set(r, C_MAT, p.vaga ? String(p.mat) : Number(p.mat));
        set(r, C_NOME, p.nome);
        if (p.funcao) set(r, C_FUNCAO, p.funcao);
        if (p.grupo) set(r, C_GRUPO, p.grupo);
        if (p.ch) set(r, C_CH, Number(p.ch));
        if (p.equipe) set(r, C_EQUIPE, p.equipe);
        const ent = fracao(p.entrada);
        if (ent !== null) {
          set(r, C_ENT, ent); horas.push([r, C_ENT]);
          const sai = p.saida ? fracao(p.saida) : saidaFracao(p.entrada, p.ch);
          if (sai !== null) { set(r, C_SAI, sai); horas.push([r, C_SAI]); }
        }

        /* Os dias já lançados.

           No modelo em branco isto não existe: quem preenche é o
           usuário. Quando a escala é montada pelo painel, porém, o mês
           já tem conteúdo — férias, curso, afastamento, folga batida —
           e esse conteúdo PRECISA entrar aqui, porque é ele que o motor
           lê como célula travada e respeita ao distribuir.

           Montar a escala do painel sem os dias lançados daria uma
           folha limpa: o motor distribuiria folga por cima das férias
           de quem está de férias, e o arquivo sairia bonito e errado.

           `dias` é o mês, índice 0 = dia 1º. */
        if (Array.isArray(p.dias)) {
          for (let i = 0; i < D && i < p.dias.length; i++) set(r, C0 + i, p.dias[i] || '');
        }
        r++;
      }
      fechaTrecho(r - 1);
      if (r > r0Grupo) { blocos.push([r0Grupo, r - 1]); resumo('', r0Grupo, r - 1, r - r0Grupo); }
      r++;                                        // uma linha de respiro
    }

    /* E o mesmo resumo para a aba inteira, somando os grupos.

       A faixa passa por cima das linhas de resumo de cada grupo, e isso
       é seguro: elas guardam números, e COUNTIF por código de texto não
       os enxerga. */
    if (blocos.length > 1) {
      const r0 = blocos[0][0], r1 = blocos[blocos.length - 1][1];
      resumo(' · ABA INTEIRA', r0, r1, blocos.reduce((n, [a2, b2]) => n + (b2 - a2 + 1), 0));
    }

    /* As linhas que se preenchem sozinhas.

       Aqui está a mecânica inteira: a pessoa digita a matrícula na
       coluna A e o nome, a carga horária e a função aparecem, puxados da
       aba BD. O horário continua à mão, porque é decisão de operação e
       não existe em cadastro nenhum — só a saída é sugerida a partir da
       jornada da CH, e pode ser sobrescrita.

       Toda fórmula sai com o valor já em cache (vazio), e não só com a
       fórmula. A diferença importa: o motor lê o VALOR das células, não
       a fórmula, e um arquivo em que o leitor não recalculou traria
       nomes em branco — que é justamente o estado que corta grupo. Com o
       cache escrito, o arquivo já nasce coerente: entrada vazia,
       resultado vazio. Quando a matrícula é digitada, quem recalcula é o
       Excel, na hora. */
    const quantas = Number(linhasFormula) || 0;
    if (quantas > 0) {
      /* As linhas de sobra ganham um título próprio.

         Sem ele, quem for acrescentado aqui entra no último grupo que o
         motor viu — o último horário da última aba —, e passa a ser
         contado na cobertura daquele horário. Com título, ele fica num
         grupo à parte, que é a verdade: ainda não foi posto em grupo
         nenhum. */
      set(r, 1, 'SEM GRUPO — LINHAS PARA ACRESCENTAR GENTE');
      r++;
      for (let i = 0; i < quantas; i++, r++) formulasDaLinha(r, { saida: true, funcao: true });
    }

    /* No modelo vazio sobram linhas em branco para digitar. Elas não são
       lidas por ninguém — é espaço de trabalho. */
    if (exemplo) r += 40;

    return { celulas, datas, horas, formulas, ultimaLinha: r, ultimaColuna: COL_CH + 2, L,
      trechos, colGrupo: C_GRUPO, diaIni: C0, diaFim: FIM_MES,
      cores: { colunas: colunasCor, trabalhando: linhasTrabalhando, primeiraLinha: LINHA_DATA + 1,
        diaIni: C0, diaFim: FIM_MES, separadores, colSeparador: colLetra(C_GRUPO),
        ultimaColuna: colLetra(C_CONF) } };
  }

  /* ------------------------------------------------------------ aba BD -- */

  /* O banco de dados do arquivo.

     Mesmas colunas e mesma ordem da aba DB da Programação de Cursos, de
     propósito: é o mesmo dado, vindo do mesmo lugar, e duas versões do
     mesmo cadastro em arquivos irmãos seria um convite a colar de um no
     outro e errar a coluna.

     A matrícula é a segunda coluna porque o PROCV procura na PRIMEIRA
     coluna da faixa que recebe — e a faixa que as fórmulas usam começa
     em B, não em A. Mover a matrícula para A quebraria o arquivo de
     cursos; mudar a faixa das fórmulas, não.

     O motor nunca lê esta aba: ele exige uma linha com 28 datas ou mais
     para considerar uma aba como escala, e aqui há no máximo uma data
     por linha. */
  function folhaBD(pessoas, base) {
    const linhas = [['Base', 'Matrícula', 'Nome', 'Função', 'C.H.', 'Admissão', 'Situação']];
    for (const p of pessoas || []) {
      linhas.push([
        p.base || base || '',
        /* Matrícula como NÚMERO quando for só dígitos.

           Este é o defeito que deixava a planilha sem saída. O cadastro
           devolve a matrícula como texto, e era assim que ela caía aqui.
           Quem digitava 254973 na escala não achava ninguém — o PROCV
           exato não casa número com texto. Quem digitava como texto
           achava o nome e quebrava a leitura no painel, que exige número
           na coluna A. Não existia forma certa de digitar.

           Matrícula com letra ou com zero à esquerda continua texto: ali
           o zero é significativo e virar número o apagaria. */
        /^\d+$/.test(String(p.mat ?? '').trim()) && !/^0\d/.test(String(p.mat).trim())
          ? Number(p.mat) : p.mat,
        p.nome, p.funcao || '',
        /* Número, não texto. O PROCV devolve o que encontrar, e uma CH
           que chegue como "180h" deixa a pessoa sem meta de folga no
           6x1 — sem erro nenhum, só sem folga. */
        p.ch != null && p.ch !== '' ? Number(p.ch) : '',
        p.admissao || '', p.situacao || 'Ativo',
      ]);
    }
    const ws = XLSX.utils.aoa_to_sheet(linhas);
    ws['!cols'] = [{ wch: 8 }, { wch: 11 }, { wch: 32 }, { wch: 28 }, { wch: 7 }, { wch: 12 }, { wch: 11 }];
    ws['!freeze'] = { xSplit: 0, ySplit: 1 };
    return ws;
  }

  /* Quantas linhas prontas para digitar.

     Esticar fórmula é coisa que se faz uma vez: linha inserida no fim de
     um bloco não herda fórmula nenhuma, e quem não souber disso vai
     digitar matrícula numa linha morta e não entender por que o nome não
     aparece. Então sobra folga — o efetivo da base mais um terço, nunca
     menos de 60 nem mais de 2.000, que é onde o arquivo começa a pesar. */
  function linhasParaDigitar(quantasPessoas) {
    const base = Math.ceil((Number(quantasPessoas) || 0) * 1.35);
    return Math.max(60, Math.min(base, 2000));
  }

  /* --------------------------------------------------- aba de instruções - */

  /* O motor descarta esta aba (não tem linha de datas) e anota o motivo
     num diagnóstico que só aparece quando NENHUMA aba serve. Então ela é
     inofensiva — e é o único lugar em que cabe explicar os códigos. */
  function abaInstrucoes(ano, mes0) {
    const D = diasNoMes(ano, mes0);
    return [
      ['GERENCIADOR DE FOLGAS — COMO PREENCHER'],
      [`Modelo gerado para ${MESES[mes0]} de ${ano} (${D} dias).`],
      [],
      ['0. COMO A PLANILHA ESTÁ ORGANIZADA'],
      ['   Da esquerda para a direita: MATRÍCULA, NOME, FUNÇÃO, GRUPO, ENTRADA, SAÍDA, CH e aí'],
      ['   os dias. Essas sete colunas e as quatro linhas de cabeçalho ficam congeladas: role o'],
      ['   mês até o dia 31 que elas continuam na tela. Depois dos dias ficam EQUIPE e CONFERIR,'],
      ['   que são de uso raro ou só avisam quando há problema.'],
      [],
      ['1. NÃO MEXA NA LINHA DAS DATAS'],
      ['   O painel acha o mês por ela. Apagar um dia, transformar a data em texto ou'],
      ['   reordenar as colunas faz a aba inteira ser descartada na leitura.'],
      [],
      ['2. OS SETE DIAS DO MÊS PASSADO, DEPOIS DO DIA 31'],
      ['   Ficam no fim da linha, com uma tarja em cima dizendo de que mês são. Preencha com'],
      ['   o que a pessoa fez de verdade: é assim que o painel sabe quantos dias seguidos ela'],
      ['   já vinha trabalhando e não emenda um sétimo dia na virada. Em branco, o mês começa'],
      ['   do zero — nada quebra, só se perde essa conferência.'],
      [],
      ['3. UMA LINHA POR PESSOA — DIGITE SÓ A MATRÍCULA'],
      ['   Coluna A: a matrícula, como NÚMERO. Nome, carga horária e função aparecem sozinhos,'],
      ['   puxados da aba BD. Não digite por cima deles: são fórmulas, e sobrescrever uma apaga.'],
      ['   Matrícula colada de outro sistema costuma vir como texto ("0012345"). O painel exige'],
      ['   número: em texto, ele lê a linha como TÍTULO DE GRUPO e a pessoa some da escala.'],
      ['   A coluna CONFERIR, no fim da linha, avisa quando isso acontece. Leia antes de subir.'],
      ['   Vaga ainda sem gente: ponha um código curto na matrícula (C16, A3) e o cargo no nome.'],
      ['   A vaga recebe folga como qualquer um — é ela que vai ser ocupada.'],
      [],
      ['3b. ABA BD — O CADASTRO DO ARQUIVO'],
      ['   Vem preenchida com quem está ativo na base escolhida. É dela que as fórmulas puxam.'],
      ['   Quem não estiver na BD não pode ser digitado na escala: acrescente a linha na BD'],
      ['   (base, matrícula, nome, função, C.H. como número) e volte para a escala.'],
      [],
      ['4. LINHA DE GRUPO'],
      ['   Para separar turnos ou funções, deixe uma linha só com o texto na coluna A'],
      ['   (ex.: ASG LIMPEZA — 06:00 ÀS 12:00). Tudo abaixo dela pertence a esse grupo,'],
      ['   até a próxima linha de rótulo.'],
      [],
      ['5. CARGA HORÁRIA E HORÁRIO'],
      ['   CARGA HORARIA vem da aba BD e tem de ser número (180, 210...). É ela que define a'],
      ['   meta de folgas do mês, cruzando com a tabela de CH que está à direita da grade.'],
      ['   ENTRADA é o único campo de horário que você digita, e é decisão de operação:'],
      ['   nenhum cadastro sabe em que turno a pessoa vai ficar neste mês.'],
      ['   SAÍDA vem calculada da jornada da CH (6h para 180, 7h mais intervalo para 210).'],
      ['   Se o caso for outro, digite por cima — a fórmula é só uma sugestão.'],
      ['   ENTRADA tem de ser HORA, não texto. Digitada numa célula de Texto, ou colada de'],
      ['   outro sistema, ela aparece na planilha e o painel lê a pessoa SEM horário nenhum.'],
      ['   A coluna CONFERIR avisa quando isso acontece.'],
      [],
      ['6. CÓDIGOS QUE O PAINEL ENTENDE'],
      ['   F    folga — duas em dias seguidos é a folga conjugada da semana'],
      ['   FA   código antigo de folga agrupada; ainda é lido como folga, mas não se usa mais'],
      ['   L    férias'],
      ['   K    curso / treinamento (conta como dia trabalhado)'],
      ['   AF   afastamento'],
      ['   CH   compensação'],
      ['   Qualquer outro código é avisado na tela antes de gerar.'],
      [],
      ['7. O QUE O PAINEL FAZ'],
      ['   Distribui as folgas que faltam respeitando: no máximo 6 dias seguidos de trabalho,'],
      ['   um domingo de folga por pessoa no mês e a meta de folgas da CH. O que você já'],
      ['   escreveu na planilha fica travado — o painel preenche só o que está em branco.'],
      [],
      ['8. DEPOIS DE PREENCHER'],
      ['   Volte ao painel, suba este arquivo no passo 2 e clique em gerar. O download sai'],
      ['   com a sua formatação intacta: o painel só escreve nas células dos dias.'],
    ];
  }

  /* ------------------------------------------------------- os 3 modelos -- */

  const EXEMPLOS = {
    enxuto: () => [{
      nome: '',
      pessoas: [
        { mat: 1001, nome: 'EXEMPLO — APAGUE ESTA LINHA', ch: 180, entrada: '06:00', equipe: 'A' },
        { mat: 1002, nome: 'EXEMPLO — APAGUE ESTA LINHA', ch: 180, entrada: '14:00', equipe: 'B' },
        { mat: 1003, nome: 'EXEMPLO — APAGUE ESTA LINHA', ch: 210, entrada: '08:00', equipe: 'A' },
      ],
    }],
    grupos: () => [
      { nome: 'ASG LIMPEZA — 06:00 ÀS 12:00', pessoas: [
        { mat: 1001, nome: 'EXEMPLO — APAGUE ESTA LINHA', ch: 180, entrada: '06:00', equipe: 'A' },
        { mat: 1002, nome: 'EXEMPLO — APAGUE ESTA LINHA', ch: 180, entrada: '06:00', equipe: 'A' },
      ] },
      { nome: 'ASG LIMPEZA — 14:00 ÀS 20:00', pessoas: [
        { mat: 1003, nome: 'EXEMPLO — APAGUE ESTA LINHA', ch: 180, entrada: '14:00', equipe: 'B' },
      ] },
      { nome: 'ENCARREGADO', pessoas: [
        { mat: 1004, nome: 'EXEMPLO — APAGUE ESTA LINHA', ch: 210, entrada: '08:00', equipe: 'A' },
      ] },
    ],
    completo: () => [
      { nome: 'ASG LIMPEZA — 06:00 ÀS 12:00', pessoas: [
        { mat: 1001, nome: 'EXEMPLO — APAGUE ESTA LINHA', ch: 180, entrada: '06:00', equipe: 'A' },
        { mat: 1002, nome: 'EXEMPLO — APAGUE ESTA LINHA', ch: 180, entrada: '06:00', equipe: 'A' },
      ] },
      { nome: 'ASG LIMPEZA — 22:00 ÀS 04:00', pessoas: [
        { mat: 1003, nome: 'EXEMPLO — APAGUE ESTA LINHA', ch: 180, entrada: '22:00', equipe: 'C' },
        { mat: 'C16', nome: 'VAGA EM ABERTO — ASG LIMPEZA', ch: 180, entrada: '22:00', equipe: 'C', vaga: true },
      ] },
    ],
  };

  const MODELOS = {
    enxuto: {
      id: 'enxuto',
      nome: 'Enxuto',
      resumo: 'Uma equipe só, numa aba só.',
      detalhe: 'Digite a matrícula e o nome, a carga horária e a função vêm da aba BD. Você preenche o horário. É o menor arquivo que o painel consegue ler.',
      indicado: 'Até cerca de 60 pessoas, sem divisão por turno.',
      abas: ['ESCALA'],
    },
    grupos: {
      id: 'grupos',
      nome: 'Por grupos',
      resumo: 'Turnos e funções separados por rótulo.',
      detalhe: 'Mesma estrutura do enxuto, com linhas de título separando cada grupo. O painel distribui as folgas respeitando a cobertura de cada um.',
      indicado: 'Uma base inteira numa aba, dividida por função e horário.',
      abas: ['ESCALA'],
    },
    completo: {
      id: 'completo',
      nome: 'Completo',
      resumo: 'Uma aba por setor, com vagas em aberto.',
      detalhe: 'Grupos, equipe e linhas de vaga ainda sem gente — a vaga também entra na conta da cobertura. Uma aba por setor, todas puxando da mesma BD.',
      indicado: 'Operação com setores que fecham escala separados.',
      abas: ['LIMPEZA', 'RAMPA', 'ADMINISTRATIVO'],
    },
  };

  /* ------------------------------------- feriados e datas bloqueadas ----- */

  /* Páscoa pelo algoritmo gregoriano anônimo. Serve para carnaval, sexta-feira
     santa e Corpus Christi, que mudam de data todo ano — justamente os que
     alguém esquece de bloquear à mão. */
  function pascoa(ano) {
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
    const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31);
    const dia = ((h + l - 7 * m + 114) % 31) + 1;
    return Date.UTC(ano, mes - 1, dia);
  }

  const DIA = 86400000;

  /* Só os NACIONAIS. Feriado municipal e ponto facultativo variam de base
     para base e ninguém aqui tem essa lista; o modelo diz isso na própria
     planilha, para o usuário acrescentar os dele em vez de supor que está
     tudo coberto. */
  function feriadosNacionais(ano) {
    const p = pascoa(ano);
    const fixos = [
      [0, 1, 'Confraternização Universal'], [3, 21, 'Tiradentes'],
      [4, 1, 'Dia do Trabalho'], [8, 7, 'Independência'],
      [9, 12, 'Nossa Senhora Aparecida'], [10, 2, 'Finados'],
      [10, 15, 'Proclamação da República'], [10, 20, 'Consciência Negra'],
      [11, 25, 'Natal'],
    ].map(([m, d, nome]) => ({ ts: Date.UTC(ano, m, d), nome }));
    const moveis = [
      { ts: p - 48 * DIA, nome: 'Carnaval' },
      { ts: p - 47 * DIA, nome: 'Carnaval' },
      { ts: p - 2 * DIA, nome: 'Sexta-feira Santa' },
      { ts: p + 60 * DIA, nome: 'Corpus Christi' },
    ];
    return [...fixos, ...moveis].sort((a, b) => a.ts - b.ts);
  }

  function feriadosDoMes(ano, mes0) {
    return feriadosNacionais(ano).filter((f) => {
      const d = new Date(f.ts);
      return d.getUTCFullYear() === ano && d.getUTCMonth() === mes0;
    }).map((f) => ({ dia: new Date(f.ts).getUTCDate(), nome: f.nome, ts: f.ts }));
  }

  /* ---------------------------------------- Programação de Cursos -------- */

  /* O arquivo oficial, com as abas que o planejador lê: CURSOS (quem faz o
     quê), JANELAS (em que dias cada curso pode cair), BLOQUEIOS (dias em que
     curso nenhum pode cair) e DB (o efetivo da base, para não redigitar nome
     e função e para o painel conferir quem está de férias).

     Sábado e domingo NÃO entram em BLOQUEIOS: o planejador já nunca marca
     curso em fim de semana. Encher a aba com oito sábados esconderia os
     feriados, que são a informação que ele não tem como adivinhar. */
  function construirCursos({ ano, mes0, base, pessoas } = {}) {
    const hoje = new Date();
    if (ano == null || mes0 == null) {
      const prox = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() + 1, 1));
      ano = prox.getUTCFullYear(); mes0 = prox.getUTCMonth();
    }
    const lista = pessoas || [];
    const wb = XLSX.utils.book_new();
    const datas = [];                    // [aba, r, c] a formatar como data

    // ── CURSOS ────────────────────────────────────────────────────────────
    const cursos = [['MATRÍCULA', 'NOME', 'FUNÇÃO', 'CURSO', 'DATA', 'HORA INÍCIO',
      'HORA FIM', 'SITUAÇÃO', 'OBSERVAÇÃO', 'NA BASE']];
    /* O efetivo NÃO vem aqui — vem na aba DB. Pré-lançar todo mundo com o
       curso em branco pareceria adiantar trabalho, mas uma linha sem curso
       é um erro de leitura: uma base de 300 pessoas abriria o painel com
       300 erros "matrícula sem curso informado", e o aviso que importa se
       perderia no meio. Aqui ficam só duas linhas de exemplo; quem preenche
       copia da aba DB as pessoas que realmente vão fazer curso. */
    const quemExemplo = lista.slice(0, 2);
    if (quemExemplo.length) {
      quemExemplo.forEach((p, i) => cursos.push([p.mat, p.nome, p.funcao || '',
        i ? 'AIRSIDE SAFETY' : 'RAMPA DNATA', '', '', '', 'painel distribui',
        'EXEMPLO — apague ou troque', p.descricao || '']));
    } else {
      cursos.push([1001, 'EXEMPLO — APAGUE ESTA LINHA', 'AUX RAMPA I', 'RAMPA DNATA', '', '', '', 'painel distribui', '', 'Trabalhando']);
    }
    const wsCursos = XLSX.utils.aoa_to_sheet(cursos);
    wsCursos['!cols'] = [{ wch: 11 }, { wch: 32 }, { wch: 26 }, { wch: 26 }, { wch: 11 },
      { wch: 12 }, { wch: 11 }, { wch: 16 }, { wch: 22 }, { wch: 14 }];
    wsCursos['!freeze'] = { xSplit: 0, ySplit: 1 };
    XLSX.utils.book_append_sheet(wb, wsCursos, 'CURSOS');

    // ── JANELAS ───────────────────────────────────────────────────────────
    const janelas = [['CURSO', 'TIPO', 'DIAS PERMITIDOS', 'HORA INÍCIO', 'HORA FIM']];
    const exemplos = [
      ['RAMPA DNATA', 'INTERNO', '', '08:00', '17:00'],
      ['AIRSIDE SAFETY', 'INTERNO', '', '08:00', '12:00'],
      ['SAÚDE E SEGURANÇA/ SMS', 'INTERNO', '', '08:00', '12:00'],
      ['AVSEC OPERAÇÃO DE SOLO', 'EXTERNO', '06 - 11', '08:00', '17:00'],
      ['DG F5', 'EXTERNO', '03, 05, 17, 19, 26', '08:00', '17:00'],
    ];
    janelas.push(...exemplos);
    const wsJan = XLSX.utils.aoa_to_sheet(janelas);
    wsJan['!cols'] = [{ wch: 30 }, { wch: 11 }, { wch: 24 }, { wch: 12 }, { wch: 11 }];
    wsJan['!freeze'] = { xSplit: 0, ySplit: 1 };
    XLSX.utils.book_append_sheet(wb, wsJan, 'JANELAS');

    // ── BLOQUEIOS ─────────────────────────────────────────────────────────
    const blo = [['DATA', 'MOTIVO']];
    for (const f of feriadosDoMes(ano, mes0)) {
      blo.push([serialDe(ano, mes0, f.dia), f.nome + ' (feriado nacional)']);
      datas.push(['BLOQUEIOS', blo.length, 1]);
    }
    const wsBlo = XLSX.utils.aoa_to_sheet(blo);
    wsBlo['!cols'] = [{ wch: 13 }, { wch: 46 }];
    wsBlo['!freeze'] = { xSplit: 0, ySplit: 1 };
    XLSX.utils.book_append_sheet(wb, wsBlo, 'BLOQUEIOS');

    // ── DB ────────────────────────────────────────────────────────────────
    const bd = [['Base', 'Matrícula', 'Nome', 'Função', 'C.H.', 'Admissão', 'Situação', 'Descrição']];
    for (const p of lista) {
      bd.push([p.base || base || '', p.mat, p.nome, p.funcao || '', p.ch || '',
        p.admissao || '', p.situacao || 'Ativo', p.descricao || '']);
    }
    const wsBd = XLSX.utils.aoa_to_sheet(bd);
    wsBd['!cols'] = [{ wch: 8 }, { wch: 11 }, { wch: 32 }, { wch: 28 }, { wch: 7 },
      { wch: 12 }, { wch: 11 }, { wch: 16 }];
    wsBd['!freeze'] = { xSplit: 0, ySplit: 1 };
    XLSX.utils.book_append_sheet(wb, wsBd, 'DB');

    // ── INSTRUÇÕES ────────────────────────────────────────────────────────
    const instr = [
      ['PROGRAMAÇÃO DE CURSOS — COMO PREENCHER'],
      [`Modelo gerado para ${MESES[mes0]} de ${ano}${base ? ' · base ' + base : ''}.`],
      [],
      ['ABA CURSOS — quem faz o quê'],
      ['   Uma linha por pessoa e por curso. Deixe a DATA em branco para o painel escolher;'],
      ['   preencha a DATA só quando ela já estiver fechada com o fornecedor — o painel respeita.'],
      ['   Apague as linhas de quem não vai fazer curso neste mês.'],
      [],
      ['ABA JANELAS — quando cada curso pode acontecer'],
      ['   TIPO: INTERNO (a dnata marca quando quiser) ou EXTERNO (data imposta pelo fornecedor).'],
      ['   DIAS PERMITIDOS: deixe vazio para o mês inteiro, ou escreva os dias — 06 - 11, ou 03, 05, 17.'],
      ['   ATENÇÃO: digite um apóstrofo antes (\'06 - 11), senão o Excel transforma em data e o painel reclama.'],
      [],
      ['ABA BLOQUEIOS — dias em que não se marca curso'],
      ['   Os feriados NACIONAIS do mês já vêm preenchidos. Acrescente os municipais, os pontos'],
      ['   facultativos e qualquer data de parada programada: uma linha por data, com o motivo.'],
      ['   Sábados e domingos NÃO precisam ser listados — o painel já não marca curso em fim de semana.'],
      ['   Dia bloqueado sai da escolha do painel, e não volta nem quando falta data: feriado não cede.'],
      [],
      ['ABA DB — o efetivo da base'],
      ['   Vem preenchida com quem está ativo na base escolhida. O painel usa para completar nome e'],
      ['   função e para avisar quando alguém inscrito está de férias ou afastado. Não precisa mexer.'],
      [],
      ['DEPOIS DE PREENCHER'],
      ['   Suba este arquivo no Gerenciador de Folgas, junto com a escala do mês. O painel escolhe as'],
      ['   datas que menos derrubam a cobertura e devolve a planilha com a coluna DATA preenchida.'],
    ];
    const wsIns = XLSX.utils.aoa_to_sheet(instr);
    wsIns['!cols'] = [{ wch: 104 }];
    XLSX.utils.book_append_sheet(wb, wsIns, 'INSTRUÇÕES');

    for (const [aba, r, c] of datas) {
      const cel = wb.Sheets[aba][ref(r, c)];
      if (cel) cel.z = 'dd/mm/yyyy';
    }
    return wb;
  }

  function baixarCursos(opts = {}) {
    const wb = construirCursos(opts);
    const mm = String((opts.mes0 ?? 0) + 1).padStart(2, '0');
    XLSX.writeFile(wb, `Programacao-de-Cursos${opts.base ? '_' + opts.base : ''}_${opts.ano}-${mm}.xlsx`);
  }

  /* ------------------------------------------------------- construção ---- */

  function matrizDe(aba) {
    const linhas = [];
    for (let r = 1; r <= aba.ultimaLinha; r++) {
      const linha = new Array(aba.ultimaColuna).fill(null);
      for (let c = 1; c <= aba.ultimaColuna; c++) {
        const v = aba.celulas.get(r + ',' + c);
        if (v !== undefined) linha[c - 1] = v;
      }
      linhas.push(linha);
    }
    return linhas;
  }

  const ref = (r, c) => XLSX.utils.encode_cell({ r: r - 1, c: c - 1 });

  function folhaDe(aba) {
    const ws = XLSX.utils.aoa_to_sheet(matrizDe(aba));
    /* O formato não é cosmético para as datas: sem ele o Excel mostra
       46.328 no lugar de 01/11. Para as horas é pior — o usuário vê
       0,25 e "corrige" digitando texto, que o motor não lê. */
    for (const [r, c] of aba.datas) { const cel = ws[ref(r, c)]; if (cel) cel.z = 'dd/mm'; }

    /* As fórmulas entram depois do aoa_to_sheet porque a matriz só
       carrega valores. Cada uma vai com o resultado já em cache (""),
       pelo motivo explicado em montarAba: o arquivo tem de nascer
       coerente mesmo num leitor que não recalcule. */
    for (const [r, c, f] of aba.formulas || []) {
      ws[ref(r, c)] = { t: 's', f, v: '' };
    }

    /* O formato de hora vem DEPOIS das fórmulas: a saída é uma delas, e
       sem o formato o Excel mostraria 0,5 no lugar de 12:00. */
    for (const [r, c] of aba.horas) { const cel = ws[ref(r, c)]; if (cel) cel.z = 'hh:mm'; }
    /* Larguras.

       As seis da esquerda são as que ficam sempre na tela, então somam o
       menos possível: juntas cabem em pouco mais de um terço de um
       monitor comum, deixando o resto para os dias. A de CONFERIR fica
       larga porque, quando tem texto, é um texto que precisa ser lido. */
    const cols = new Array(aba.ultimaColuna).fill(null).map(() => ({ wch: 4.5 }));
    /* 26 para o GRUPO porque "TRIAGEM - DESEMBARQUE CMP" tem 25
       caracteres: um a menos e o nome do local sai cortado justamente
       nos que precisam ser distinguidos entre si. */
    const larg = { 1: 11, 2: 28, 3: 20, 4: 26, 5: 8, 6: 8, 7: 5 };
    for (const [c, w] of Object.entries(larg)) cols[Number(c) - 1] = { wch: w };
    cols[aba.L] = { wch: 8 };             // EQUIPE
    cols[aba.L + 1] = { wch: 52 };        // CONFERIR
    for (let c = COL_CH; c <= COL_CH + 2; c++) cols[c - 1] = { wch: 14 };
    ws['!cols'] = cols;
    /* Congela as seis colunas de identidade e as quatro linhas de
       cabeçalho: rolar o mês até o dia 31 sem perder de vista de quem é
       a linha é o que faz a diferença entre conferir e adivinhar. */
    ws['!freeze'] = { xSplit: 7, ySplit: 4 };
    /* As cores viajam presas à folha porque é o gravador, lá no fim,
       que sabe escrevê-las: o SheetJS não emite formatação
       condicional nenhuma. */
    ws._cores = aba.cores;
    ws._trechos = aba.trechos;
    return ws;
  }

  /* ------------------------------------------------------- aba RESUMO -- */

  /* Gente no posto por LOCAL e por DIA.

     O detalhe por local vinha de graça enquanto cada local era um bloco
     na escala, ao preço de encher a aba de moldura. Aqui ele fica
     melhor: uma tela só responde "quantos vou ter na CONEXÃO HOT no dia
     12?", sem descer 600 linhas, e a escala volta a ser escala.

     Tudo por fórmula, apontando para as linhas de onde o local mora.
     Isso importa: a planilha é feita para ser preenchida à mão, e um
     resumo com números fixos estaria errado no instante seguinte à
     primeira folga digitada. */
  function folhaResumo({ ano, mes0, base, abas, feriados }) {
    const D = diasNoMes(ano, mes0);
    const prim = new Date(Date.UTC(ano, mes0, 1));
    const fer = new Set(feriados || []);
    const COL0 = 5;                                // 1º dia do mês
    const celulas = [], datas = [], formulas = [];
    const colunasCor = { sab: [], dom: [], fer: [] };
    const linhasTrabalhando = [];
    const set = (r, c, v) => { celulas.push([r, c, v]); };

    set(1, 1, 'RESUMO POR LOCAL');
    set(2, 1, `${base ? base + ' · ' : ''}${MESES[mes0]} de ${ano} · gente no posto por dia`);
    set(4, 1, 'ABA'); set(4, 2, 'HORÁRIO'); set(4, 3, 'LOCAL'); set(4, 4, 'POSIÇÕES');
    for (let d = 0; d < D; d++) {
      const dia = new Date(Date.UTC(ano, mes0, d + 1));
      datas.push([4, COL0 + d]);
      /* Serial, não objeto Date: convertendo o objeto, o SheetJS usa o
         fuso da máquina e a data sai com uma fração de dia colada nela
         — 46387,87 em vez de 46387, e o Excel mostra a véspera às 21h.
         A escala já grava assim; o resumo faz igual. */
      set(4, COL0 + d, serialDe(ano, mes0, d + 1));
      const iso = `${ano}-${String(mes0 + 1).padStart(2, '0')}-${String(d + 1).padStart(2, '0')}`;
      const dow = dia.getUTCDay();
      if (fer.has(iso) || fer.has(d + 1)) colunasCor.fer.push(COL0 + d);
      else if (dow === 0) colunasCor.dom.push(COL0 + d);
      else if (dow === 6) colunasCor.sab.push(COL0 + d);
    }

    /* A mesma conta da linha TOTAL TRABALHANDO da escala, para os dois
       números nunca discordarem: posições menos quem não está no posto. */
    const ausentes = `{${AUSENTES.map((c) => `"${c}"`).join(';')}}`;
    const conta = (aba, r0, r1, col, qtd) =>
      `${qtd}-SUMPRODUCT(COUNTIF('${aba}'!${colLetra(col)}${r0}:${colLetra(col)}${r1},${ausentes}))`;

    let r = 5;
    const linhasDaAba = [];
    for (const { nome, trechos, diaIni } of abas) {
      if (!trechos || !trechos.length) continue;
      const r0Aba = r;
      for (const t of trechos) {
        set(r, 1, nome);
        set(r, 2, t.entrada ? `${t.entrada} às ${t.saida || '--:--'}` : '');
        set(r, 3, t.local || '(sem local)');
        set(r, 4, t.qtd);
        linhasTrabalhando.push({ linha: r, posicoes: t.qtd });
        for (let d = 0; d < D; d++) {
          formulas.push([r, COL0 + d, conta(nome, t.r0, t.r1, diaIni + d, t.qtd)]);
        }
        r++;
      }
      /* O total da aba vem da soma das suas próprias linhas: se uma
         conta de local mudar, esta muda junto, sem recontar nada. */
      if (r > r0Aba) {
        const posicoes = trechos.reduce((n, t) => n + t.qtd, 0);
        set(r, 1, nome); set(r, 3, `TOTAL — ${nome}`); set(r, 4, posicoes);
        linhasTrabalhando.push({ linha: r, posicoes });
        for (let d = 0; d < D; d++) {
          formulas.push([r, COL0 + d, `SUM(${colLetra(COL0 + d)}${r0Aba}:${colLetra(COL0 + d)}${r - 1})`]);
        }
        linhasDaAba.push(r);
        r++;
        r++;                                       // respiro entre abas
      }
    }

    if (linhasDaAba.length > 1) {
      set(r, 3, 'TOTAL GERAL');
      const posicoes = abas.reduce((n, a) => n + (a.trechos || []).reduce((m, t) => m + t.qtd, 0), 0);
      set(r, 4, posicoes);
      linhasTrabalhando.push({ linha: r, posicoes });
      for (let d = 0; d < D; d++) {
        const alvo = linhasDaAba.map((l) => `${colLetra(COL0 + d)}${l}`).join(',');
        formulas.push([r, COL0 + d, `SUM(${alvo})`]);
      }
      r++;
    }

    const ultimaColuna = COL0 + D - 1;
    const matriz = [];
    for (const [lr, lc, v] of celulas) {
      while (matriz.length < lr) matriz.push([]);
      const linha = matriz[lr - 1];
      while (linha.length < lc) linha.push(null);
      linha[lc - 1] = v;
    }
    while (matriz.length < r) matriz.push([]);
    const ws = XLSX.utils.aoa_to_sheet(matriz);
    for (const [lr, lc] of datas) { const cel = ws[ref(lr, lc)]; if (cel) cel.z = 'dd/mm'; }
    for (const [lr, lc, f] of formulas) ws[ref(lr, lc)] = { t: 's', f, v: '' };
    const cols = new Array(ultimaColuna).fill(null).map(() => ({ wch: 4.5 }));
    cols[0] = { wch: 22 }; cols[1] = { wch: 15 }; cols[2] = { wch: 30 }; cols[3] = { wch: 9 };
    ws['!cols'] = cols;
    ws['!freeze'] = { xSplit: 4, ySplit: 4 };
    ws._cores = {
      colunas: colunasCor, trabalhando: linhasTrabalhando,
      primeiraLinha: 5, diaIni: COL0, diaFim: ultimaColuna,
    };
    return ws;
  }

  /* `pessoasPorAba` opcional: { 'LIMPEZA': [grupos...] } para a versão
     preenchida com o efetivo da base. Sem ela, o modelo sai com as linhas
     de exemplo. */
  function construir(id, { ano, mes0, base, pessoasPorAba, efetivo, feriados } = {}) {
    const modelo = MODELOS[id];
    if (!modelo) throw new Error('Modelo desconhecido: ' + id);
    const hoje = new Date();
    if (ano == null || mes0 == null) {
      const prox = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() + 1, 1));
      ano = prox.getUTCFullYear(); mes0 = prox.getUTCMonth();
    }

    const wb = XLSX.utils.book_new();
    const subtitulo = `${base ? base + ' · ' : ''}${MESES[mes0]} de ${ano}`;
    const lista = efetivo || [];
    const linhas = linhasParaDigitar(lista.length);

    for (const nomeAba of modelo.abas) {
      const preenchida = pessoasPorAba && pessoasPorAba[nomeAba];
      const grupos = preenchida && preenchida.length ? preenchida : (lista.length ? [] : EXEMPLOS[id]());
      const aba = montarAba({
        titulo: modelo.abas.length > 1 ? nomeAba : (base ? `ESCALA — ${base}` : 'ESCALA'),
        subtitulo, ano, mes0, grupos, exemplo: !preenchida && !lista.length,
        feriados: (feriados || feriadosDoMes(ano, mes0).map((f) => f.dia)),
        /* A primeira aba leva o bloco inteiro de linhas prontas; as
           outras levam um terço. Um arquivo de três abas com 1.500
           linhas de fórmula em cada passaria de 4.500 linhas calculadas
           para nada — e quase sempre é numa aba só que o grosso entra. */
        linhasFormula: modelo.abas[0] === nomeAba ? linhas : Math.max(40, Math.round(linhas / 3)),
      });
      XLSX.utils.book_append_sheet(wb, folhaDe(aba), nomeAba);
    }

    XLSX.utils.book_append_sheet(wb, folhaBD(lista, base), 'BD');

    const wsInstr = XLSX.utils.aoa_to_sheet(abaInstrucoes(ano, mes0));
    wsInstr['!cols'] = [{ wch: 100 }];
    XLSX.utils.book_append_sheet(wb, wsInstr, 'INSTRUÇÕES');
    return wb;
  }

  /* Um arquivo com as abas que a operação tem de verdade.

     `construir` serve aos três modelos de download, e por isso as abas
     dele são fixas: ESCALA, ou LIMPEZA/RAMPA/ADMINISTRATIVO. A escala
     montada pelo painel não cabe nisso — as abas são os turnos da base,
     que variam de base para base e de mês para mês (Rampa-A, Rampa-C,
     Limpeza-B), e são justamente o que precisa sair igual ao arquivo
     que a operação já usa.

     É o mesmo montador de aba, com a mesma estrutura: o que muda é
     quem decide os nomes. */
  function construirLivre({ ano, mes0, base, abas, subtitulo, instrucoes = true, efetivo, linhasFormula, feriados } = {}) {
    if (!Array.isArray(abas) || !abas.length) throw new Error('Nenhuma aba para montar.');
    const wb = XLSX.utils.book_new();
    const sub = subtitulo || `${base ? base + ' · ' : ''}${MESES[mes0]} de ${ano}`;
    const usados = new Set();
    const nomesFinais = [];
    for (const a of abas) {
      /* O Excel não aceita aba com mais de 31 caracteres, nem com
         : \ / ? * [ ], nem duas com o mesmo nome. Um turno chamado
         "RAMPA / CARGA" derrubaria o arquivo inteiro na gravação — e o
         erro apareceria só na hora de abrir, fora do painel. */
      let nome = String(a.nome || 'ESCALA').replace(/[:\\/?*[\]]/g, '-').slice(0, 31).trim() || 'ESCALA';
      if (usados.has(nome.toUpperCase())) {
        let n = 2;
        while (usados.has((nome.slice(0, 28) + ' ' + n).toUpperCase())) n++;
        nome = nome.slice(0, 28) + ' ' + n;
      }
      usados.add(nome.toUpperCase());
      /* O nome que a aba REALMENTE recebeu. "RAMPA / CARGA" vira
         "RAMPA - CARGA" aqui dentro, e quem for congelar o painel
         depois precisa procurar pelo nome gravado, não pelo pedido. */
      nomesFinais.push(nome);
      const aba = montarAba({
        titulo: a.titulo || nome, subtitulo: sub, ano, mes0,
        grupos: a.grupos || [], exemplo: false,
        linhasFormula: a.linhasFormula != null ? a.linhasFormula : linhasFormula,
        feriados: feriados || feriadosDoMes(ano, mes0).map((f) => f.dia),
      });
      XLSX.utils.book_append_sheet(wb, folhaDe(aba), nome);
    }
    /* A aba RESUMO vem depois das escalas e antes da BD: é leitura, não
       preenchimento, e quem abre o arquivo abre para preencher. Só faz
       sentido quando há local declarado — num modelo sem dimensionamento
       ela seria uma linha por horário repetindo o que a escala já diz. */
    const comLocal = nomesFinais
      .map((nome) => ({ nome, trechos: (wb.Sheets[nome]._trechos || []).filter((t) => t.local),
        diaIni: (wb.Sheets[nome]._cores || {}).diaIni || 8 }))
      .filter((a) => a.trechos.length);
    if (comLocal.length) {
      XLSX.utils.book_append_sheet(wb, folhaResumo({
        ano, mes0, base, abas: comLocal,
        feriados: feriados || feriadosDoMes(ano, mes0).map((f) => f.dia),
      }), 'RESUMO');
      nomesFinais.push('RESUMO');
    }

    /* Só as abas de escala ganham painel congelado; a BD e as
       instruções não têm 38 colunas de dia para esconder nada. */
    wb._abasEscala = nomesFinais;
    if (efetivo) XLSX.utils.book_append_sheet(wb, folhaBD(efetivo, base), 'BD');
    if (instrucoes) {
      const wsInstr = XLSX.utils.aoa_to_sheet(abaInstrucoes(ano, mes0));
      wsInstr['!cols'] = [{ wch: 100 }];
      XLSX.utils.book_append_sheet(wb, wsInstr, 'INSTRUÇÕES');
    }
    return wb;
  }

  function nomeArquivo(id, { ano, mes0, base, preenchido }) {
    const mm = String(mes0 + 1).padStart(2, '0');
    return `Modelo_folgas_${MODELOS[id].nome.replace(/\s/g, '')}`
      + `${base ? '_' + base : ''}_${ano}-${mm}${preenchido ? '_com_efetivo' : ''}.xlsx`;
  }

  /* A gravação final.

     O SheetJS não escreve painel congelado nem marca o livro para
     recalcular ao abrir, e as duas coisas fazem falta: sem congelar, uma
     escala de 38 colunas de dia esconde a matrícula assim que se rola
     para o dia 20; sem recalcular, um leitor que não calcule sozinho
     mostra as fórmulas vazias.

     Quem sabe reescrever o zip é o motor — é o mesmo escritor que já
     devolve a planilha preenchida no download das folgas. Faltando ele,
     grava-se o arquivo como o SheetJS o produziu: perde o congelamento,
     não perde o conteúdo. */
  async function gravar(wb, nome, abasDaEscala) {
    const E = typeof FolgaEngine !== 'undefined' ? FolgaEngine
      : (typeof window !== 'undefined' ? window.FolgaEngine : null);
    if (!E || typeof E.finalizarXlsx !== 'function') { XLSX.writeFile(wb, nome); return; }
    const paineis = {};
    /* O RESUMO tem quatro colunas de identidade, não sete: congelar na
       H deixaria metade da tabela presa. O canto sai do que a própria
       folha declarou. */
    for (const aba of abasDaEscala || []) {
      const ws = wb.Sheets[aba];
      paineis[aba] = (ws && ws['!freeze'])
        ? colLetra((ws['!freeze'].xSplit || 0) + 1) + ((ws['!freeze'].ySplit || 0) + 1)
        : CANTO_CONGELADO;
    }
    const cores = coresDoWorkbook(wb, abasDaEscala);
    try {
      const bytes = await E.finalizarXlsx(XLSX.write(wb, { bookType: 'xlsx', type: 'array' }), { paineis, cores });
      baixarBytes(bytes, nome);
    } catch (e) {
      console.warn('[folgas-modelos] não consegui congelar os painéis:', e && e.message);
      XLSX.writeFile(wb, nome);
    }
  }

  /* Primeira célula que rola: as SETE colunas de identidade (matrícula,
     nome, função, grupo, entrada, saída, CH) e as quatro linhas de
     cabeçalho ficam presas. */
  const CANTO_CONGELADO = 'H5';

  /* O que cada aba de escala quer pintar, no formato que o gravador
     entende. Fica separado de `gravar` porque os testes e os scripts
     de verificação montam o arquivo pelo mesmo caminho. */
  function coresDoWorkbook(wb, abasDaEscala) {
    const cores = {};
    for (const aba of abasDaEscala || []) {
      const c = wb.Sheets[aba] && wb.Sheets[aba]._cores;
      if (!c) continue;
      const ref = String(wb.Sheets[aba]['!ref'] || '');
      const ate = ref.split(':')[1] ? Number(ref.split(':')[1].replace(/\D/g, '')) : c.primeiraLinha;
      cores[aba] = {
        colunas: {
          sab: c.colunas.sab.map(colLetra), dom: c.colunas.dom.map(colLetra),
          fer: c.colunas.fer.map(colLetra),
        },
        de: c.primeiraLinha, ate,
        separadores: c.separadores || [], colSeparador: c.colSeparador || '',
        ultimaColuna: c.ultimaColuna || '',
        trabalhando: c.trabalhando.map((t) => ({
          inicio: `${colLetra(c.diaIni)}${t.linha}`, fim: `${colLetra(c.diaFim)}${t.linha}`,
          posicoes: t.posicoes,
        })),
      };
    }
    return cores;
  }

  function baixarBytes(bytes, nome) {
    const url = URL.createObjectURL(new Blob([bytes],
      { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    const a = document.createElement('a');
    a.href = url; a.download = nome; document.body.appendChild(a); a.click();
    a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function baixar(id, opts = {}) {
    const wb = construir(id, opts);
    return gravar(wb, nomeArquivo(id, {
      ano: opts.ano, mes0: opts.mes0, base: opts.base, preenchido: !!opts.pessoasPorAba,
    }), MODELOS[id].abas);
  }

  const api = { MODELOS, CH_REGRAS, MESES, construir, construirLivre, baixar, montarAba, nomeArquivo,
    folhaBD, linhasParaDigitar, colLetra, gravar, coresDoWorkbook, CANTO_CONGELADO,
    diasNoMes, serialDe, fracao, saidaFracao, DIAS_PREV, COL_CH,
    construirCursos, baixarCursos, feriadosNacionais, feriadosDoMes, pascoa };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FolgaModelos = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* ═══════════════════════════════════════════════════════════════════════
   A TELA — bloco de modelos na página do Gerenciador de Folgas

   Fica fora do módulo acima de propósito: ali está só a construção da
   planilha, que o teste roda sem DOM nenhum. Aqui embaixo está o que
   depende de tela, de perfil de usuário e de banco.
   ═══════════════════════════════════════════════════════════════════════ */

/* Quais bases este usuário pode ver.

   O filtro antigo era `(bases || []).filter(b => b !== '*')`, o que para um
   admin — cujo perfil é exatamente ['*'] — devolvia lista vazia e escrevia
   "sem base atribuída" na tela de quem pode ver tudo. O curinga precisa ser
   TROCADO pela lista real, não removido.

   A lista real sai do cadastro já carregado em memória (window.eoColabs),
   que é o mesmo lugar de onde o Admin tira a dele. Base sem ninguém
   cadastrado não aparece: não haveria efetivo para pôr no Excel. */
/* As bases que o banco conhece.

   Guardado à parte do `eoColabs` porque as duas fontes chegam por
   caminhos diferentes: o roster inteiro é carregado pelas telas de
   Aderência e Headcount, e esta aqui pode ser a primeira (e única) que
   o usuário abre na sessão. */
/* Com o guarda porque este arquivo também é carregado fora do navegador:
   o módulo de cima roda em Node (é assim que os testes constroem a
   planilha sem abrir tela), e uma atribuição crua a `window` no corpo do
   arquivo derruba o `require` inteiro antes de qualquer teste rodar. */
if (typeof window !== 'undefined' && window._fgmBasesBanco === undefined) window._fgmBasesBanco = null;

function fgmBasesDisponiveis() {
  const perfil = window.currentUserProfile?.bases || [];
  const todas = new Set();
  if (window.eoColabs?.size) {
    for (const [, r] of window.eoColabs) {
      const st = String(r.station || '').trim().toUpperCase();
      if (st) todas.add(st);
    }
  }
  for (const b of window._fgmBasesBanco || []) todas.add(b);
  const doCadastro = [...todas].sort();
  if (perfil.includes('*')) return doCadastro;
  const autorizadas = perfil.map((b) => String(b).trim().toUpperCase());
  /* Base autorizada que ainda não tem cadastro continua na lista: o usuário
     pode baixar o modelo em branco para ela. Some só a que ninguém
     autorizou. */
  return [...new Set([...autorizadas])].filter(Boolean).sort();
}

/* Efetivo ativo de uma base, com a data do cadastro.

   Prefere a memória: o painel já carrega o cadastro inteiro na abertura,
   então filtrar por base ali é instantâneo e não gasta uma ida ao banco a
   cada download. A consulta fica como reserva para quando a página for
   aberta antes de o cadastro terminar de carregar. */
function fgmEfetivoEmMemoria(base) {
  const alvo = String(base || '').trim().toUpperCase();
  /* O que já foi consultado no banco vale como "em memória": é o mesmo
     dado, veio do mesmo lugar, e sem isto cada redesenho da tela
     dispararia a consulta de novo. */
  const guardado = window._fgmEfetivoCache?.get(alvo);
  if (guardado) return guardado;
  if (!window.eoColabs?.size) return null;
  const out = [];
  let maisRecente = null;
  for (const [, r] of window.eoColabs) {
    if (String(r.station || '').trim().toUpperCase() !== alvo) continue;
    out.push({
      mat: r.matricula, nome: r.nome, funcao: r.funcao,
      ch: Number(String(r.ch || '').replace(/\D/g, '')) || null,
      situacao: r.situacao, descricao: r.situacao, admissao: r.admissao, base: alvo,
    });
    if (r.updated_at && (!maisRecente || r.updated_at > maisRecente)) maisRecente = r.updated_at;
  }
  return { pessoas: out, atualizadoEm: maisRecente };
}

async function fgmEfetivoDaBase(base) {
  const memoria = fgmEfetivoEmMemoria(base);
  if (memoria && memoria.pessoas.length) return memoria;

  /* Sem o teto de mil linhas do PostgREST: o cadastro de uma base grande
     passa de mil, e a consulta simples volta calada com exatamente mil — o
     modelo sairia com 1.000 das 1.200 pessoas e ninguém notaria até a
     escala do mês vir faltando gente. */
  const PAGE = 1000;
  const todas = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db.from('colaboradores')
      .select('matricula,nome,funcao,ch,situacao,admissao,updated_at')
      .eq('station', base).eq('ativo', true)
      .order('funcao', { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    if (data && data.length) todas.push(...data);
    if (!data || data.length < PAGE) break;
  }
  let maisRecente = null;
  for (const r of todas) if (r.updated_at && (!maisRecente || r.updated_at > maisRecente)) maisRecente = r.updated_at;
  return {
    pessoas: todas.map((r) => ({
      mat: r.matricula, nome: r.nome, funcao: r.funcao,
      ch: Number(String(r.ch || '').replace(/\D/g, '')) || null,
      situacao: r.situacao, descricao: r.situacao, admissao: r.admissao,
      base: String(base).toUpperCase(),
    })),
    atualizadoEm: maisRecente,
  };
}

/* O modelo é gerado para um mês: a linha de datas, a tabela de CH, o
   rabicho do mês anterior e os feriados mudam com ele. Por isso a escolha
   vem antes do download, e não depois. */
function fgmMesesOpcoes() {
  const hoje = new Date();
  const out = [];
  for (let d = -1; d <= 3; d++) {
    const m = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() + d, 1));
    const ano = m.getUTCFullYear(), mes0 = m.getUTCMonth();
    out.push({ valor: `${ano}-${String(mes0 + 1).padStart(2, '0')}`, ano, mes0,
      rotulo: `${FolgaModelos.MESES[mes0]} de ${ano}`, padrao: d === 1 });
  }
  return out;
}

function fgmBlocoHTML() {
  const bases = fgmBasesDisponiveis();
  const meses = fgmMesesOpcoes();

  const cartao = (m) => `
    <div class="fgm-card">
      <div class="fgm-card-top">
        <h3>${m.nome}</h3>
        <span class="fgm-tag">${m.abas.length === 1 ? '1 aba' : m.abas.length + ' abas'}</span>
      </div>
      <p class="fgm-resumo">${m.resumo}</p>
      <p class="fgm-detalhe">${m.detalhe}</p>
      <p class="fgm-indicado"><b>Indicado para</b> ${m.indicado}</p>
      <div class="fgm-acoes">
        <button class="fg-btn fg-primary" type="button" onclick="fgmBaixar('${m.id}', true)">Com a base na aba BD</button>
        <button class="fg-btn" type="button" onclick="fgmBaixar('${m.id}', false)">Em branco</button>
      </div>
    </div>`;

  return `
  <div class="fg-scope fgm-wrap">
    <div class="fgm-top">
      <div>
        <div class="fg-eyebrow">Passo zero · modelos</div>
        <h2 class="fg-title">Comece pela planilha</h2>
        <p class="fgm-sub">O arquivo sai pronto para a base e o mês escolhidos: linha de datas, tabela de carga horária,
          legenda dos códigos e os últimos dias do mês anterior já no lugar — é deles que o painel tira
          quantos dias seguidos cada um já vinha trabalhando na virada. A aba <b>BD</b> vem com o efetivo
          ativo da base: na escala você digita só a matrícula, e nome, carga horária e função aparecem.
          O horário é seu — é a única coisa que nenhum cadastro sabe.</p>
      </div>
      <div class="fgm-filtros">
        <label class="fgm-campo"><span>Base</span>
          <select class="adh-month-select" id="fgm-base" onchange="fgmTrocarBase()">
            ${bases.length
              ? bases.map((b) => `<option value="${b}">${b}</option>`).join('')
              : `<option value="">${window._fgmBasesBanco ? 'nenhuma base no cadastro' : 'buscando as bases…'}</option>`}
          </select>
        </label>
        <label class="fgm-campo"><span>Mês</span>
          <select class="adh-month-select" id="fgm-mes">
            ${meses.map((m) => `<option value="${m.valor}"${m.padrao ? ' selected' : ''}>${m.rotulo}</option>`).join('')}
          </select>
        </label>
      </div>
    </div>

    <div class="fgm-efetivo" id="fgm-efetivo"></div>

    <div class="fgm-cards">
      ${Object.values(FolgaModelos.MODELOS).map(cartao).join('')}

      <div class="fgm-card fgm-card-cursos">
        <div class="fgm-card-top">
          <h3>Programação de Cursos</h3>
          <span class="fgm-tag">padrão</span>
        </div>
        <p class="fgm-resumo">O arquivo oficial de cursos do mês.</p>
        <p class="fgm-detalhe">Abas CURSOS, JANELAS, BLOQUEIOS e DB. A aba DB já vem com o efetivo ativo da base,
          e a BLOQUEIOS com os feriados nacionais do mês — acrescente os municipais.</p>
        <p class="fgm-indicado"><b>Indicado para</b> Planejar as datas dos cursos junto com a escala.</p>
        <div class="fgm-acoes">
          <button class="fg-btn fg-primary" type="button" onclick="fgmBaixarCursos(true)">Com o efetivo da base</button>
          <button class="fg-btn" type="button" onclick="fgmBaixarCursos(false)">Em branco</button>
        </div>
      </div>
    </div>

    <p class="fgm-nota" id="fgm-nota">
      <b>Com a base na aba BD</b> leva para a aba BD quem está cadastrado na base escolhida — nenhuma outra —,
      e deixa a escala vazia, com as fórmulas prontas: você digita a matrícula e o resto aparece.
      <b>Em branco</b> traz só a estrutura, com a BD vazia para colar o seu cadastro à mão.
      Nos dois casos os dias do mês saem vazios: é o painel que os preenche.
    </p>
  </div>`;
}

/* Quem o usuário vai baixar, e de quando é esse dado. Sem isso o download é
   uma caixa preta: o arquivo vem com 280 pessoas e não há como saber se o
   cadastro é de ontem ou de abril. */
function fgmTrocarBase() {
  const alvo = document.getElementById('fgm-efetivo');
  const base = document.getElementById('fgm-base')?.value || '';
  if (!alvo) return;
  try { localStorage.setItem('gde_escala_ultima_base', base); } catch (_) {}

  if (!base) {
    /* Três situações diferentes chegavam aqui com a mesma frase, e a
       frase descrevia a menos provável delas. Agora cada uma diz o que
       é: ainda buscando, buscou e não achou ninguém, ou achou e o seu
       acesso não alcança nenhuma. */
    alvo.innerHTML = !window._fgmBasesBanco
      ? '<span class="fgm-efetivo-vazio">Buscando as bases do cadastro…</span>'
      : (window._fgmBasesBanco.length
        ? '<span class="fgm-efetivo-vazio">O seu acesso não tem base atribuída. '
          + 'Fale com o administrador — ou baixe o modelo em branco e monte a lista à mão.</span>'
        : '<span class="fgm-efetivo-vazio">Não há ninguém ativo no cadastro. '
          + 'Importe o efetivo no Admin, ou baixe o modelo em branco.</span>');
    return;
  }

  const m = fgmEfetivoEmMemoria(base);
  if (!m) {
    /* Sem o roster em memória — o caso de quem abre esta tela direto —
       a mensagem antiga dizia "o cadastro ainda está carregando", e não
       estava: ninguém o estava carregando. O usuário ficava sem saber
       quantas pessoas o arquivo traria, numa linha que prometia uma
       espera que nunca terminava.

       Agora consulta. É uma leitura por base escolhida, a mesma que o
       download faria de qualquer jeito, e o resultado fica guardado. */
    alvo.innerHTML = `<span class="fgm-efetivo-vazio">Base <b>${base}</b> · consultando o efetivo no cadastro…</span>`;
    /* A consulta demora e o usuário pode trocar de base no meio. Sem
       este carimbo, a resposta da base antiga chegaria depois e
       sobrescreveria a da nova — mostrando o efetivo de uma base sob o
       nome de outra. */
    const carimbo = (window._fgmPedido = (window._fgmPedido || 0) + 1);
    fgmEfetivoDaBase(base).then((r) => {
      if (carimbo !== window._fgmPedido) return;
      window._fgmEfetivoCache = window._fgmEfetivoCache || new Map();
      /* Guardado como objeto concreto, sempre.

         Esta função redesenha a si mesma ao terminar, e o que a faz
         parar é achar o resultado guardado. Guardar `null` — ou deixar
         de guardar — faz o redesenho cair no mesmo ramo, pedir de novo,
         e girar sem fim consumindo o banco. O caso é raro (resposta
         vazia), e girar para sempre é bem pior que mostrar zero. */
      window._fgmEfetivoCache.set(String(base).trim().toUpperCase(),
        r && Array.isArray(r.pessoas) ? r : { pessoas: [], atualizadoEm: null });
      if (document.getElementById('fgm-base')?.value === base) fgmTrocarBase();
    }).catch((e) => {
      if (carimbo !== window._fgmPedido) return;
      alvo.innerHTML = `<span class="fgm-efetivo-vazio fgm-efetivo-alerta">Base <b>${base}</b> · `
        + `não consegui consultar o efetivo (${String(e.message || e)}). O download tenta de novo.</span>`;
    });
    return;
  }
  if (!m.pessoas.length) {
    alvo.innerHTML = `<span class="fgm-efetivo-vazio">Base <b>${base}</b> · ninguém cadastrado. `
      + 'Baixe o modelo em branco e monte a lista à mão.</span>';
    return;
  }

  const porFuncao = new Set(m.pessoas.map((p) => p.funcao || 'SEM FUNÇÃO'));
  const semCH = m.pessoas.filter((p) => !p.ch).length;
  const quando = m.atualizadoEm
    ? new Date(m.atualizadoEm).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : null;

  alvo.innerHTML = `
    <span class="fgm-efetivo-chip"><b>${m.pessoas.length.toLocaleString('pt-BR')}</b> pessoa(s) em ${base}</span>
    <span class="fgm-efetivo-chip">${porFuncao.size} função(ões)</span>
    ${quando
      ? `<span class="fgm-efetivo-chip">cadastro atualizado em <b>${quando}</b></span>`
      : '<span class="fgm-efetivo-chip fgm-efetivo-alerta">sem data de atualização no cadastro</span>'}
    ${semCH ? `<span class="fgm-efetivo-chip fgm-efetivo-alerta">${semCH} sem carga horária</span>` : ''}`;
}

function fgmMontar() {
  const sel = document.getElementById('fgm-base');
  if (!sel) return;
  // A base da última visita, para não reescolher a cada entrada.
  try {
    const ultima = localStorage.getItem('gde_escala_ultima_base');
    if (ultima && [...sel.options].some((o) => o.value === ultima)) sel.value = ultima;
  } catch (_) {}
  fgmTrocarBase();

  /* O cadastro não carrega sozinho nesta tela.

     Antes havia aqui um laço que esperava `window.eoColabs` aparecer e
     desistia em vinte segundos. Só que esse mapa é carregado pelas telas
     de Aderência e Headcount — quem entra direto no Gerenciador de
     Folgas espera por uma coisa que ninguém vai buscar, e o seletor fica
     em "cadastro ainda carregando" para sempre. Era o que acontecia com
     o admin, que pode ver todas as bases e não via nenhuma.

     Agora a lista é buscada de fato. E é buscada barato: só a coluna
     `station`, não o cadastro inteiro, porque para montar o seletor
     basta saber que bases existem — quem precisa do efetivo de uma base
     é o download, e esse já busca por conta própria. */
  if (!fgmBasesDisponiveis().length) fgmCarregarBases();
}

/* Busca as bases no banco e redesenha o bloco.

   Não lança: lista de bases vazia é uma tela a menos, não um erro de
   aplicação — e o modelo em branco continua disponível. O que não pode
   é a tela seguir dizendo "carregando" para sempre. */
async function fgmCarregarBases() {
  if (window._fgmBasesBanco) return window._fgmBasesBanco;
  const sel = document.getElementById('fgm-base');
  if (sel) sel.innerHTML = '<option value="">buscando as bases…</option>';
  try {
    const PAGE = 1000;
    const set = new Set();
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await db.from('colaboradores')
        .select('station').eq('ativo', true).order('station').range(from, from + PAGE - 1);
      if (error) throw new Error(error.message);
      for (const r of data || []) {
        const st = String(r.station || '').trim().toUpperCase();
        if (st) set.add(st);
      }
      if (!data || data.length < PAGE) break;
    }
    window._fgmBasesBanco = [...set].sort();
  } catch (e) {
    console.warn('[folgas-modelos] bases:', e.message);
    /* Vazio, e não nulo: sem isto a próxima chamada tentaria de novo, e
       uma falha de rede viraria uma consulta por clique. */
    window._fgmBasesBanco = [];
  }
  const bloco = document.getElementById('fgm-base')?.closest('.fgm-wrap');
  if (bloco) { bloco.outerHTML = fgmBlocoHTML(); fgmMontar(); }
  return window._fgmBasesBanco;
}

function fgmAviso(texto, erro) {
  const box = document.getElementById('fgm-nota');
  if (!box) return;
  box.innerHTML = `<span class="${erro ? 'fgm-erro' : 'fgm-ok'}">${texto}</span>`;
}

function fgmEscolha() {
  const base = document.getElementById('fgm-base')?.value || '';
  const [ano, mes] = String(document.getElementById('fgm-mes')?.value || '').split('-');
  return { base, ano: Number(ano), mes0: Number(mes) - 1 };
}


async function fgmBaixar(id, comEfetivo) {
  const { base, ano, mes0 } = fgmEscolha();
  const opts = { ano, mes0, base: base || null };

  if (!comEfetivo) {
    FolgaModelos.baixar(id, opts);
    fgmAviso(`Modelo ${FolgaModelos.MODELOS[id].nome} baixado em branco. Preencha e volte pelo passo 2.`);
    return;
  }
  if (!base) { fgmAviso('Escolha uma base para trazer o efetivo — ou baixe o modelo em branco.', true); return; }

  fgmAviso('Montando o arquivo com o efetivo da base...');
  try {
    const { pessoas } = await fgmEfetivoDaBase(base);
    if (!pessoas.length) {
      fgmAviso(`Não há ninguém cadastrado na base ${base}. Baixe o modelo em branco e monte a lista à mão.`, true);
      return;
    }
    /* O efetivo vai para a aba BD, e a escala sai vazia.

       Antes ele era despejado na primeira aba da escala, agrupado por
       função. Parecia adiantar trabalho e não adiantava: a divisão por
       turno é decisão de operação, o horário também, e quem recebia o
       arquivo tinha de recortar 300 linhas entre as abas antes de
       começar — mais trabalho do que digitar as matrículas de cada
       turno, e com o risco de perder gente no caminho.

       Agora o cadastro fica num lugar só, a BD, e a escala se preenche
       conforme você digita. */
    FolgaModelos.baixar(id, { ...opts, efetivo: pessoas });

    const semCH = pessoas.filter((p) => !p.ch).length;
    const funcoes = new Set(pessoas.map((p) => p.funcao || 'SEM FUNÇÃO')).size;
    fgmAviso(`Modelo ${FolgaModelos.MODELOS[id].nome} baixado com ${pessoas.length.toLocaleString('pt-BR')} pessoa(s) de ${base} na aba BD, em ${funcoes} função(ões).`
      + ' Na escala, digite a matrícula e o resto aparece; o horário é você quem põe.'
      + (semCH ? ` ${semCH} sem carga horária no cadastro — corrija na aba BD, é ela que define a meta de folgas.` : ''));
  } catch (e) {
    fgmAviso('Não consegui buscar o efetivo: ' + (e.message || e) + '. O modelo em branco continua disponível.', true);
  }
}

async function fgmBaixarCursos(comEfetivo) {
  const { base, ano, mes0 } = fgmEscolha();
  const feriados = FolgaModelos.feriadosDoMes(ano, mes0);
  const sobreFeriados = feriados.length
    ? ` A aba BLOQUEIOS já veio com ${feriados.length} feriado(s) nacional(is): ${feriados.map((f) => `dia ${f.dia}`).join(', ')}. Acrescente os municipais.`
    : ' Este mês não tem feriado nacional — acrescente os municipais na aba BLOQUEIOS, se houver.';

  if (!comEfetivo) {
    FolgaModelos.baixarCursos({ ano, mes0, base: base || null });
    fgmAviso('Programação de Cursos baixada em branco.' + sobreFeriados);
    return;
  }
  if (!base) { fgmAviso('Escolha uma base para trazer o efetivo — ou baixe o arquivo em branco.', true); return; }

  fgmAviso('Montando a Programação de Cursos com o efetivo da base...');
  try {
    const { pessoas } = await fgmEfetivoDaBase(base);
    if (!pessoas.length) {
      fgmAviso(`Não há ninguém cadastrado na base ${base}. Baixe o arquivo em branco.`, true);
      return;
    }
    FolgaModelos.baixarCursos({ ano, mes0, base, pessoas });
    fgmAviso(`Programação de Cursos baixada com ${pessoas.length.toLocaleString('pt-BR')} pessoa(s) de ${base} na aba DB.`
      + ' Copie de lá para a aba CURSOS quem vai fazer curso.' + sobreFeriados);
  } catch (e) {
    fgmAviso('Não consegui buscar o efetivo: ' + (e.message || e) + '. O arquivo em branco continua disponível.', true);
  }
}
