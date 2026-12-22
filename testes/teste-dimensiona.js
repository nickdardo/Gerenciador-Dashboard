/* O OTIMIZADOR DE DISTRIBUIÇÃO DO DIMENSIONAMENTO
   ============================================================

   O fixture é a FORMA do dimensionamento real de uma base — a curva de
   necessidade hora a hora e as barras que a operação montou à mão —, com
   os nomes das funções trocados. O arquivo do cliente não entra no
   repositório; o que entra é o desenho dele, que é o que os testes
   precisam para valer alguma coisa.

   Os números abaixo não foram escolhidos: saíram de rodar o arquivo real
   contra um solver de programação inteira (HiGHS) antes de escrever uma
   linha de código. É contra ele que a forma fechada deste módulo é
   cobrada. */

const path = require('path');
const D = require(path.join(__dirname, '..', 'js', 'dimensiona.js'));
const FIX = require(path.join(__dirname, 'fixtures', 'dimensionamento.json'));

let pass = 0, fail = 0;
const sec = (t) => console.log(`\n\x1b[1m${t}\x1b[0m`);
/* (condição, nome, detalhe) — nesta ordem. Escrevi a definição ao
   contrário na primeira versão e metade das verificações passou no
   vazio: o nome, sendo texto, era sempre verdadeiro. O sintoma na tela
   era "✓ true", que é como um teste mente sem dar erro. */
const ok = (cond, nome, detalhe) => {
  if (cond) { pass++; console.log(`   \x1b[32m✓\x1b[0m ${nome}`); }
  else { fail++; console.log(`   \x1b[31m✗\x1b[0m ${nome}${detalhe ? ` · ${detalhe}` : ''}`); }
};
/* eq chamava ok na ordem antiga e, por isso, TODA comparação deste
   arquivo passava no vazio: o nome ia no lugar da condição e, sendo
   texto, era sempre verdadeiro. Só apareceu quando quebrei o módulo de
   propósito e o teste continuou verde. */
const eq = (a, b, nome) => ok(a === b, nome, `veio ${JSON.stringify(a)}, esperado ${JSON.stringify(b)}`);

/* Reconstrói as barras no formato que o módulo espera. */
const barrasDe = (aba) => FIX[aba].barras.map(([minuto, qtd, funcao, ch, desc]) =>
  ({ minuto, qtd, funcao, ch, desc }));
/* O fixture guarda os números CRUS do arquivo — 3,2 e 9,6 —, não os
   arredondados. É de propósito: o arredondamento é regra do módulo, e
   se o fixture já viesse redondo o teste nunca saberia se ela existe. */
const necDe = (aba, f) => FIX[aba].necessidade[f].map(D.inteiro);
const ONDAS_BASE = [9, 16, 23];

// ════════════════════════════════════════════════════════════════
sec('1. A forma fechada de uma onda');
{
  /* Todos os turnos de uma onda entram na mesma hora, então a cobertura
     é uma escada que só desce. Estes casos pequenos cobram a escada,
     porque é dela que sai o plano inteiro. */
  const p = (d6) => D.planoDaOnda(d6);

  eq(JSON.stringify(p([5, 5, 5, 5, 5, 5])), JSON.stringify({ 6: 5, 4: 0, 3: 0, 2: 0 }),
    'necessidade reta nas seis horas: só 6H, nenhum turno curto');
  eq(JSON.stringify(p([5, 5, 0, 0, 0, 0])), JSON.stringify({ 6: 0, 4: 0, 3: 0, 2: 5 }),
    'necessidade só nas duas primeiras horas: só 2H');
  eq(JSON.stringify(p([5, 5, 3, 3, 1, 1])), JSON.stringify({ 6: 1, 4: 2, 3: 0, 2: 2 }),
    'escada descendo: cada degrau vira uma carga');
  eq(JSON.stringify(p([0, 0, 0, 0, 0, 0])), JSON.stringify({ 6: 0, 4: 0, 3: 0, 2: 0 }),
    'sem necessidade, ninguém entra');

  /* O caso que separa a conta certa da quase-certa: a necessidade SOBE no
     meio da onda. Quem entrou já está lá, então o degrau de trás manda —
     a cobertura não pode cair e voltar a subir. */
  const sobe = p([1, 1, 5, 5, 1, 1]);
  const cob = [0, 0, 0, 0, 0, 0];
  for (const [L, q] of Object.entries(sobe)) for (let k = 0; k < Number(L); k++) cob[k] += q;
  ok(cob.every((c, k) => c >= [1, 1, 5, 5, 1, 1][k]),
    'necessidade que sobe no meio da onda é coberta mesmo assim · ' + JSON.stringify(cob));
  eq(sobe[2], 0, 'e não sobra turno de 2H onde a necessidade ainda vai subir');

  /* Quantidade negativa nunca pode sair daqui.

     Cada carga é a diferença entre dois degraus da escada, e se a escada
     deixar de ser monótona a subtração fica negativa. O número negativo
     se cancela na soma da cobertura e o resultado continua parecendo
     coberto — foi assim que uma quebra proposital passou despercebida —,
     mas "menos quatro turnos de 2H" não é escala, é conta errada. */
  for (const caso of [[1, 1, 5, 5, 1, 1], [1, 1, 9, 1, 1, 1], [0, 0, 9, 0, 0, 0],
                      [2, 1, 3, 1, 4, 1], [0, 5, 0, 5, 0, 5]]) {
    const r = p(caso);
    ok(Object.values(r).every((q) => q >= 0),
      `necessidade ${caso.join(',')} não gera quantidade negativa · ` + JSON.stringify(r));
    const c2 = [0, 0, 0, 0, 0, 0];
    for (const [L, q] of Object.entries(r)) for (let k = 0; k < Number(L); k++) c2[k] += q;
    ok(c2.every((c, k) => c >= caso[k]),
      `necessidade ${caso.join(',')} fica coberta · ` + JSON.stringify(c2));
  }
}

// ════════════════════════════════════════════════════════════════
sec('2. O plano do dia inteiro, contra o solver exato');
{
  /* Números apurados com HiGHS no arquivo real, antes deste código
     existir. Se a forma fechada divergir, um dos dois está errado. */
  const ESPERADO = {
    'ASG LIMPEZA': { horas: 76, pessoas: 20 },
    'AUX.LIDER': { horas: 48, pessoas: 11 },
    'AUX.RAMPA': { horas: 184, pessoas: 44 },
    'AUX.RAMPA TRI-DES': { horas: 48, pessoas: 11 },
    'OP.EQUIPAMENTOS': { horas: 50, pessoas: 12 },
  };
  let totH = 0, totP = 0;
  for (const [f, esperado] of Object.entries(ESPERADO)) {
    const r = D.otimizar(necDe('BASE_A', f), ONDAS_BASE);
    totH += r.horas; totP += r.pessoas;
    ok(r.horas === esperado.horas && r.pessoas === esperado.pessoas,
      `${f}: ${esperado.horas}h / ${esperado.pessoas} pessoas (o mesmo que o solver exato)`,
      `veio ${r.horas}h / ${r.pessoas}`);
    ok(r.furos.length === 0, `${f}: nenhuma hora descoberta`,
      r.furos.length ? JSON.stringify(r.furos.slice(0, 3)) : '');
  }
  eq(totH, 406, 'o dia inteiro fecha em 406 horas-homem');
  eq(totP, 98, 'com 98 pessoas');
}

// ════════════════════════════════════════════════════════════════
sec('3. A cobertura é conferida por fora, não pela palavra do otimizador');
{
  /* Recalcula a cobertura a partir dos turnos devolvidos, sem usar o
     vetor que o próprio módulo montou: é a única forma de o teste pegar
     um erro que esteja nos dois lugares ao mesmo tempo. */
  for (const f of Object.keys(FIX.BASE_A.necessidade)) {
    const nec = necDe('BASE_A', f);
    const r = D.otimizar(nec, ONDAS_BASE);
    const cob = new Array(24).fill(0);
    for (const t of r.turnos) {
      for (let k = 0; k < t.carga; k++) cob[(t.inicio + k) % 24] += t.qtd;
    }
    const furos = cob.map((c, h) => (c < nec[h] ? h : -1)).filter((h) => h >= 0);
    ok(furos.length === 0, `${f}: cobertura recontada do zero não tem furo`,
      furos.length ? `horas ${furos.join(',')}` : '');
    ok(JSON.stringify(cob) === JSON.stringify(r.cobertura),
      `${f}: a cobertura que o módulo relata é a que os turnos produzem`);
  }
}

// ════════════════════════════════════════════════════════════════
sec('4. O dia dá a volta: turno que entra às 23h cobre a madrugada');
{
  const nec = new Array(24).fill(0);
  nec[23] = 3; nec[0] = 3; nec[1] = 2; nec[2] = 3;
  const r = D.otimizar(nec, [23]);
  ok(r.furos.length === 0, 'necessidade de 23h a 02h é coberta por uma onda das 23h');
  ok(r.cobertura[0] >= 3 && r.cobertura[2] >= 3,
    'e a cobertura atravessa a meia-noite · ' + JSON.stringify(r.cobertura.slice(0, 3)));
  eq(r.turnos.length, 1, 'com um único tipo de turno');
  eq(r.turnos[0].carga, 4, 'de 4H, que é o que cobre 23h a 03h');
}

// ════════════════════════════════════════════════════════════════
sec('5. Ondas que não alcançam a necessidade são denunciadas');
{
  /* Em AJU as ondas de 09h, 16h e 23h com carga máxima de 6H não chegam
     nas 05h, nem nas 15h, nem nas 22h. Se a necessidade pedir gente ali,
     não existe combinação de cargas que resolva — falta uma onda. Dizer
     isso é melhor que devolver uma proposta furada. */
  const nec = new Array(24).fill(0);
  nec[9] = 3; nec[15] = 4;
  const fora = D.horasForaDeAlcance(nec, ONDAS_BASE);
  eq(JSON.stringify(fora), JSON.stringify([15]),
    'a hora que nenhuma onda alcança é apontada');
  eq(D.horasForaDeAlcance([...Array(24)].map((_, h) => (h === 9 ? 3 : 0)), ONDAS_BASE).length, 0,
    'e uma necessidade dentro do alcance não gera alarme');
}

// ════════════════════════════════════════════════════════════════
sec('6. Encavalamento de ondas é detectado e declarado');
{
  ok(!D.temEncavalamento([9, 16, 23]),
    'as ondas reais de AJU não se encavalam — 7, 7 e 10 horas de distância');
  ok(D.temEncavalamento([16, 17, 23]),
    'ondas a uma hora de distância se encavalam: 6H da primeira ainda está no pátio');
  ok(D.temEncavalamento([2, 9, 16, 23]),
    'e a volta do dia conta: 23h mais 6H alcança 05h, passando por cima das 02h');
  ok(D.otimizar(necDe('BASE_A', 'ASG LIMPEZA'), ONDAS_BASE).exato,
    'o resultado se declara exato quando as ondas não se encavalam');
  ok(!D.otimizar(necDe('BASE_A', 'ASG LIMPEZA'), [16, 17, 23]).exato,
    'e não se declara exato quando se encavalam');

  /* Encavalado continua VÁLIDO: pode não ser o mínimo, mas não deixa
     ninguém descoberto. É a propriedade que permite usar a forma fechada
     em qualquer configuração sem medo. */
  for (const ondas of [[2, 9, 16, 23], [0, 4, 8, 12, 16, 20], [1, 5, 9, 13, 17, 21]]) {
    let furos = 0;
    for (const f of Object.keys(FIX.BASE_A.necessidade)) {
      furos += D.otimizar(necDe('BASE_A', f), ondas).furos.length;
    }
    ok(furos === 0, `ondas ${ondas.join('/')}: encavalado, mas sem furo`, `${furos} furos`);
  }

  /* Encavalar não é o mesmo que alcançar. 16h, 17h e 23h se encavalam E
     deixam o miolo do dia fora do alcance: das 05h às 15h não chega
     ninguém. O furo que aparece aí não é defeito do otimizador — é a
     escolha de ondas que não fecha o dia, e quem tem de dizer isso é
     horasForaDeAlcance, antes de qualquer proposta. */
  const apertado = [16, 17, 23];
  const foraMiolo = D.horasForaDeAlcance(necDe('BASE_A', 'AUX.RAMPA'), apertado);
  ok(foraMiolo.length > 0,
    `ondas 16/17/23 deixam ${foraMiolo.length} hora(s) do dia fora de alcance`);
  ok(foraMiolo.includes(9) && foraMiolo.includes(12),
    'incluindo o miolo da manhã e do meio-dia · ' + foraMiolo.join(','));
}

// ════════════════════════════════════════════════════════════════
sec('7. A leitura do arquivo acha o bloco sem depender da linha');
{
  /* O bloco muda de linha conforme a aba — e dentro da linha, o nome da
     função mora na coluna da âncora, não na primeira coluna com texto:
     a linha do Operador tem "Staff Alocação" na coluna A. */
  const linhas = [];
  linhas[94] = []; linhas[94][4] = 'Quantidade por função';
  linhas[95] = []; linhas[95][4] = 'ASG';
  linhas[96] = []; linhas[96][4] = 'Aux.Lider';
  linhas[97] = []; linhas[97][0] = 'Staff Alocação'; linhas[97][4] = 'Operador Equip';
  linhas[98] = []; linhas[98][0] = 'Qtd'; linhas[98][1] = 'Cargo';
  // hora 9 começa na coluna 5 + 6*9 = 59
  linhas[95][5 + 6 * 9] = 3.2;
  linhas[96][5 + 6 * 9] = 3.2;
  linhas[97][5 + 6 * 9] = 6.4;

  const r = D.lerNecessidade(linhas, {});
  ok(!!r, 'o bloco é encontrado pela âncora');
  eq(r.ancora.linha, 94, 'na linha certa');
  eq(r.funcoes.length, 3, 'com as três funções, parando no cabeçalho da tabela de staff');
  eq(r.funcoes[2].nome, 'Operador Equip',
    'e o nome vem da coluna da âncora, não da coluna A com "Staff Alocação"');
  eq(r.funcoes[0].horas[9], 3, '3,2 é lido como 3');
  eq(r.funcoes[2].horas[9], 6, 'e 6,4 como 6');

  /* Os números deste arquivo são múltiplos de 1,6, então 1 pessoa cravada
     nunca aparece nele — e um filtro que exigisse "maior que 1" passaria
     despercebido aqui para reaparecer noutra base, engolindo a única
     pessoa de uma hora. O limite é maior que ZERO. */
  const miudos = [];
  miudos[0] = []; miudos[0][4] = 'Quantidade por função';
  miudos[1] = []; miudos[1][4] = 'UMA PESSOA SÓ';
  miudos[1][5 + 6 * 3] = 1;      // 1 cravado às 03h
  miudos[1][5 + 6 * 4] = 0.6;    // 0,6 às 04h: arredonda para 1
  miudos[1][5 + 6 * 5] = 0.4;    // 0,4 às 05h: arredonda para 0
  const rm = D.lerNecessidade(miudos, {});
  eq(rm.funcoes[0].horas[3], 1, 'necessidade de exatamente 1 pessoa é lida, não descartada');
  eq(rm.funcoes[0].horas[4], 1, '0,6 sobe para 1 e também entra');
  eq(rm.funcoes[0].horas[5], 0, 'e 0,4 desce para 0, que é ninguém');
  ok(!rm.funcoes[0].vazia, 'uma função com uma pessoa só não é tratada como vazia');
}

// ════════════════════════════════════════════════════════════════
sec('8. Arredondamento: 3,2 vira 3 e 3,6 vira 4');
{
  eq(D.inteiro(3.2), 3, '3,2 desce para 3');
  eq(D.inteiro(3.6), 4, '3,6 sobe para 4');
  eq(D.inteiro(4.8), 5, '4,8 sobe para 5');
  eq(D.inteiro(9.6), 10, '9,6 sobe para 10');
  eq(D.inteiro(1.6), 2, '1,6 sobe para 2');
  eq(D.inteiro(3.5), 4, 'e a metade exata sobe, como manda a regra da operação');
  eq(D.inteiro(8), 8, 'inteiro continua inteiro');
}

// ════════════════════════════════════════════════════════════════
sec('9. As ondas saem das barras que já existem no arquivo');
{
  const ondas = D.ondasDasBarras(barrasDe('BASE_A'));
  eq(JSON.stringify(ondas), JSON.stringify([9, 16, 23]),
    'os três horários de entrada da base são lidos das próprias barras');

  /* A barra que entra 16:20 pertence à onda das 16h: o minuto é
     informação da barra, a onda é a hora. */
  const comQuebrado = D.ondasDasBarras([{ minuto: 16 * 60 + 20, qtd: 1, ch: 3 }]);
  eq(JSON.stringify(comQuebrado), JSON.stringify([16]),
    'entrada às 16:20 conta como onda das 16h');
  eq(D.ondasDasBarras([]).length, 0, 'aba sem barra nenhuma não inventa onda');
}

// ════════════════════════════════════════════════════════════════
sec('10. A proposta contra a distribuição que está no arquivo');
{
  const linhas = [];
  linhas[0] = []; linhas[0][4] = 'Quantidade por função';
  Object.entries(FIX.BASE_A.necessidade).forEach(([nome, horas], i) => {
    linhas[i + 1] = []; linhas[i + 1][4] = nome;
    horas.forEach((v, h) => { if (v) linhas[i + 1][5 + 6 * h] = v; });
  });
  const barras = barrasDe('BASE_A');

  /* Sem passar `casar`: a amarração de nomes é do próprio módulo agora,
     e é ela que o teste tem de exercitar. O arquivo chama o mesmo cargo
     de "AUX.RAMPA" em cima e de "ASA" embaixo — não há prefixo comum,
     então é a tabela de sinônimos que decide. */
  const p = D.propor(linhas, barras, {});
  ok(!p.erro, 'a proposta é montada sem erro' + (p.erro ? ` · ${p.erro}` : ''));
  eq(JSON.stringify(p.ondas), JSON.stringify([9, 16, 23]), 'nas ondas do próprio arquivo');
  /* 420, e não as 406 de antes, porque AUX. LIDER e OPERADOR passaram a
     ter 4H como carga mínima: onde o otimizador abria um turno de 2H ou
     3H para esses dois, agora abre um de 4H. O preço da regra no AJU é
     de 14 horas-homem por dia, e NENHUMA pessoa a mais — as 98 continuam
     as mesmas, só com jornada maior. Essa separação entre as duas contas
     é o motivo de o teste cobrar as duas: uma regra que economizasse
     horas às custas de gente passaria despercebida se só uma fosse
     olhada. */
  eq(p.total.horas, 420, 'a proposta fecha em 420 horas-homem com a carga mínima de 4H');
  eq(p.total.pessoas, 98, 'com as mesmas 98 pessoas');
  eq(p.totalAtual.horas, 464, 'contra 464 horas da distribuição que está no arquivo');
  eq(p.totalAtual.pessoas, 98, 'que usa as mesmas 98 pessoas');
  ok(p.exato, 'e o resultado se declara exato, porque as ondas não se encavalam');
  eq(p.total.furos, 0, 'a proposta não deixa hora descoberta');

  /* O furo que a distribuição à mão tem hoje: a função especial não tem
     ninguém de madrugada. É o achado que motivou a conta toda, e o teste
     guarda que a comparação continua mostrando isso. */
  const especial = p.linhas.find((l) => /TRI-?DES/i.test(l.funcao));
  D.marcarFuros(especial.atual, especial.necessidade);
  const noturnos = especial.atual.furos.filter((f) => f.hora >= 23 || f.hora <= 4);
  ok(noturnos.length >= 5,
    `a distribuição atual fica sem ninguém de madrugada na função especial (${noturnos.length} horas)`);
  ok(especial.proposta.furos.length === 0, 'e a proposta cobre essa madrugada');
}

// ════════════════════════════════════════════════════════════════
sec('10b. Os nomes: a legenda da necessidade manda');
{
  /* O bloco "Quantidade por função" traz os nomes OFICIAIS, que a
     operação padronizou. As barras trazem os nomes curtos do dia a dia.
     Entre "AUX.RAMPA" e "ASA" não há letra em comum, então nenhuma
     comparação esperta resolve: é tabela de sinônimos, e o nome que sai
     na proposta é sempre o oficial. */
  const casos = [
    [{ funcao: 'ASG LIMPEZA', desc: '' }, 'ASG LIMPEZA', true, 'nome igual dos dois lados'],
    [{ funcao: 'AUX. LIDER', desc: '' }, 'AUX.LIDER', true, 'só o espaço e o ponto diferem'],
    [{ funcao: 'ASA', desc: '' }, 'AUX.RAMPA', true, 'ASA é AUX.RAMPA, sem nenhuma letra em comum'],
    [{ funcao: 'OPERADOR', desc: '' }, 'OP.EQUIPAMENTOS', true, 'OPERADOR é OP.EQUIPAMENTOS'],
    [{ funcao: 'ASA', desc: 'TRIAGEM/DESEMBARQUE' }, 'AUX.RAMPA TRI-DES', true,
      'a especialidade casa pelo texto ao lado da barra'],
    [{ funcao: 'ASA', desc: 'TRIAGEM/DESEMBARQUE' }, 'AUX.RAMPA', false,
      'barra de triagem NÃO entra na rampa comum'],
    [{ funcao: 'ASA', desc: '' }, 'AUX.RAMPA TRI-DES', false,
      'e rampa comum não entra na triagem'],
    [{ funcao: 'AGENTE PAX', desc: '' }, 'AUX.RAMPA', false, 'cargo de outra área não casa'],
    [{ funcao: 'OPERADORIII', desc: '' }, 'OP.EQUIPAMENTOS', false,
      'OPERADORIII é outro cargo — o casamento é exato, não por começo de palavra'],
    [{ funcao: 'ENC. LIMPEZA', desc: '' }, 'ASG LIMPEZA', false,
      'encarregado de limpeza não é ASG, mesmo compartilhando a palavra'],
  ];
  for (const [barra, oficial, esperado, porque] of casos) {
    eq(D.casarPadrao(barra, oficial), esperado, `${barra.funcao} × ${oficial}: ${porque}`);
  }

  /* O nome oficial é o que aparece na proposta, não o da barra. */
  const linhas = [];
  linhas[0] = []; linhas[0][4] = 'Quantidade por função';
  Object.entries(FIX.BASE_A.necessidade).forEach(([nome, horas], i) => {
    linhas[i + 1] = []; linhas[i + 1][4] = nome;
    horas.forEach((v, h) => { if (v) linhas[i + 1][5 + 6 * h] = v; });
  });
  const p = D.propor(linhas, barrasDe('BASE_A'), {});
  const nomes = p.linhas.map((l) => l.funcao);
  ok(nomes.includes('AUX.RAMPA') && !nomes.includes('ASA'),
    'a proposta sai com AUX.RAMPA, o nome oficial — nunca com ASA · ' + nomes.join(' / '));
  ok(nomes.includes('OP.EQUIPAMENTOS') && !nomes.includes('OPERADOR'),
    'e com OP.EQUIPAMENTOS, não OPERADOR');
  eq(JSON.stringify(nomes), JSON.stringify(Object.keys(FIX.BASE_A.necessidade)),
    'na mesma ordem em que estão na planilha');
}

// ════════════════════════════════════════════════════════════════
sec('10c. As barras que não têm linha na necessidade são declaradas');
{
  /* Numa base grande, um terço do arquivo é cargo que não aparece no
     bloco de necessidade: supervisor, líder de operações, agente de pax,
     encarregado de limpeza. Gente real, escalada, fora desta conta.

     Comparar "406h contra 464h" sem dizer que 97 horas ficaram de fora
     é comparar coisas diferentes e deixar quem lê achando que a proposta
     cobre o arquivo inteiro. */
  const linhas = [];
  linhas[0] = []; linhas[0][4] = 'Quantidade por função';
  Object.entries(FIX.BASE_B.necessidade).forEach(([nome, horas], i) => {
    linhas[i + 1] = []; linhas[i + 1][4] = nome;
    horas.forEach((v, h) => { if (v) linhas[i + 1][5 + 6 * h] = v; });
  });
  const p = D.propor(linhas, barrasDe('BASE_B'), {});
  ok(!p.erro, 'a base grande é processada' + (p.erro ? ` · ${p.erro}` : ''));
  ok(p.foraDaNecessidade.length > 0,
    `cargos sem linha na necessidade são listados (${p.foraDaNecessidade.length})`);
  ok(p.horasForaDaNecessidade > 0,
    `com as horas que representam (${p.horasForaDaNecessidade}h/dia)`);

  const nomesFora = p.foraDaNecessidade.map((x) => x.cargo);
  ok(nomesFora.some((n) => /AGENTE PAX/i.test(n)),
    'agente de pax entra na lista dos que ficaram de fora · ' + nomesFora.join(', '));
  ok(nomesFora.some((n) => /SUPERVISOR/i.test(n)), 'e supervisor também');
  ok(!nomesFora.some((n) => /^ASA$/i.test(n)),
    'enquanto ASA, que casa com AUX.RAMPA, NÃO aparece como fora');

  /* A soma tem de fechar: toda barra ou entrou numa linha, ou está na
     lista de fora. Nenhuma pode sumir no meio do caminho. */
  const horasTodas = FIX.BASE_B.barras.reduce((n, [, q, , ch]) => n + q * ch, 0);
  const horasDentro = p.linhas.reduce((n, l) => n + l.atual.horas, 0);
  eq(horasDentro + p.horasForaDaNecessidade, horasTodas,
    `as horas fecham: ${horasDentro} dentro + ${p.horasForaDaNecessidade} fora = ${horasTodas} no arquivo`);

  /* Esta base entra com gente de hora em hora em alguns trechos, então
     as ondas se encavalam — e o resultado precisa dizer isso em vez de
     se apresentar como mínimo absoluto. */
  ok(!p.exato, `as ondas desta base se encavalam, e a proposta não se declara exata`);
}

// ════════════════════════════════════════════════════════════════
sec('10d. Ondas muitas e coladas: a janela de cada uma para na seguinte');
{
  /* Uma base entra com gente de hora em hora em alguns trechos — onze
     horários de entrada contra os três da outra. Deixar cada onda
     enxergar as seis horas à frente comprometia a onda das 13h com a
     necessidade das 16h, e para alcançá-la ela precisava de turnos de
     6H que passavam três horas vazias: 572 horas-homem, PIOR que a
     distribuição feita à mão. Uma proposta que piora é pior que nenhuma.

     Truncando a janela de cada onda onde a próxima entra, a necessidade
     das 16h passa a ser servida pela onda das 16h, que está do lado. */
  const ondas = [...new Set(FIX.BASE_B.barras.map(([m]) => Math.floor(m / 60)))].sort((a, b) => a - b);
  ok(ondas.length >= 10, `a base tem muitas ondas (${ondas.length}): ${ondas.join(',')}`);

  let horas = 0, furos = 0;
  for (const f of Object.keys(FIX.BASE_B.necessidade)) {
    const r = D.otimizar(necDe('BASE_B', f), ondas);
    horas += r.horas; furos += r.furos.length;
  }
  const hoje = FIX.BASE_B.barras.reduce((n, [, q, fn, ch, desc]) => {
    const casa = Object.keys(FIX.BASE_B.necessidade)
      .some((nome) => D.casarPadrao({ funcao: fn, desc }, nome));
    return n + (casa ? q * ch : 0);
  }, 0);

  eq(furos, 0, 'nenhuma hora fica descoberta');
  ok(horas < hoje,
    `a proposta economiza em vez de piorar: ${horas}h contra ${hoje}h de hoje`);
  ok(horas <= 290,
    `e fica perto do mínimo exato, que é 265h (veio ${horas}h)`);

  /* A janela da ÚLTIMA onda do dia é a que mais erra fácil: ela precisa
     dar a volta na meia-noite. O resto do JavaScript guarda o sinal, e
     (3 - 23) % 24 dá -20 em vez de 4 — com janela negativa, a onda da
     noite não cobre nada e a madrugada sai descoberta. */
  const sóNoite = new Array(24).fill(0);
  sóNoite[23] = 4; sóNoite[0] = 4; sóNoite[1] = 3;
  const r = D.otimizar(sóNoite, [3, 23]);
  eq(r.furos.length, 0, 'a onda das 23h cobre a virada da meia-noite mesmo com outra onda às 03h');
  ok(r.horas <= 12, `sem gastar horas à toa para isso (${r.horas}h)`);

  /* As duas varreduras empatam em tudo que consegui construir: ondas de
     hora em hora, ondas coladas com necessidade só no fim, duas ondas a
     uma hora com necessidade longa. Quem resolve o caso ruim é a
     truncada; a larga é rede de segurança sem caso próprio, e este
     comentário existe para que ninguém leia o `min` das duas achando
     que há um teste cobrindo a escolha. */
  for (const [ondas, dem] of [
    [[0, 1, 2, 3], [0, 1, 2, 3]],
    [[0, 1, 2, 3], [3]],
    [[8, 9], [8, 9, 10, 11, 12, 13, 14]],
  ]) {
    const d = new Array(24).fill(0); dem.forEach((h) => { d[h] = 4; });
    const larga = D.varrer(d, ondas, false), trunc = D.varrer(d, ondas, true);
    ok(trunc.furos.length === 0 && trunc.horas <= larga.horas,
      `ondas ${ondas.join(',')}: truncada não perde da larga (${trunc.horas}h contra ${larga.horas}h)`);
  }

  /* E a base de ondas espaçadas não pode mudar por causa desta lógica:
     onde as ondas estão a 7 horas umas das outras, as duas estratégias
     dão o mesmo, e esse mesmo é o ótimo conferido com solver exato. */
  let espacada = 0;
  for (const f of Object.keys(FIX.BASE_A.necessidade)) {
    espacada += D.otimizar(necDe('BASE_A', f), ONDAS_BASE).horas;
  }
  eq(espacada, 406, 'a base de três ondas continua em 406h, o ótimo conferido');
}

// ════════════════════════════════════════════════════════════════
sec('10e. Base em branco: os horários de entrada saem da necessidade');
{
  /* Quase toda aba do dimensionamento tem a necessidade preenchida e
     NENHUMA barra — distribuir ali ainda não foi feito. Para essas não
     há horário de entrada para ler, e é por isso que o motor precisa
     tirá-lo da própria curva. */
  const pf = (aba) => Object.entries(FIX[aba].necessidade)
    .map(([nome, horas]) => ({ nome, horas: horas.map(D.inteiro) }));

  /* Começo de cada bloco de horas seguidas com gente pedida. */
  const d = new Array(24).fill(0);
  [6, 7, 8, 16, 17].forEach((h) => { d[h] = 3; });
  eq(JSON.stringify(D.ondasBrutas(d)), JSON.stringify([6, 16]),
    'dois blocos de necessidade dão duas ondas, no começo de cada um');

  /* Bloco mais longo que a maior carga precisa de mais de uma onda:
     turno de 6H não alcança o fim de um bloco de 13 horas. Sem isto,
     três bases do arquivo real ficavam impossíveis de cobrir. */
  const longo = new Array(24).fill(0);
  for (let h = 8; h <= 20; h++) longo[h] = 4;
  const ondasLongo = D.ondasBrutas(longo);
  ok(ondasLongo.length >= 3,
    `bloco de 13 horas recebe ${ondasLongo.length} ondas, não uma só · ` + ondasLongo.join(','));
  ok(ondasLongo.every((s, i) => i === 0 || s - ondasLongo[i - 1] <= 6),
    'com no máximo 6 horas entre elas, que é o alcance de um turno');
  const semFuro = D.otimizar(longo, ondasLongo);
  eq(semFuro.furos.length, 0, 'e com elas o bloco inteiro fica coberto');

  const diaInteiro = new Array(24).fill(5);
  ok(D.ondasBrutas(diaInteiro).length === 4,
    'necessidade o dia todo vira quatro ondas de 6 em 6 horas');
  eq(D.ondasBrutas(new Array(24).fill(0)).length, 0, 'sem necessidade, nenhuma onda');

  /* O teste que mais vale: rodando na base que JÁ tinha distribuição
     feita à mão, o motor chega sozinho nos mesmos horários que a
     operação usa. Não é coincidência confortável — é o sinal de que a
     regra tem sentido operacional e não só aritmético. */
  const sugeridas = D.ondasSugeridas(pf('BASE_A'));
  eq(JSON.stringify(sugeridas), JSON.stringify([9, 16, 23]),
    'sem ver barra nenhuma, o motor chega nos mesmos três horários da operação');
  let horas = 0, pessoas = 0;
  for (const f of pf('BASE_A')) {
    const r = D.otimizar(f.horas, sugeridas);
    horas += r.horas; pessoas += r.pessoas;
  }
  eq(horas, 406, 'e no mesmo plano: 406 horas-homem');
  eq(pessoas, 98, 'com as mesmas 98 pessoas da distribuição manual');

  /* O enxugamento não pode abrir furo em base nenhuma. */
  for (const aba of Object.keys(FIX)) {
    const funcoes = pf(aba).filter((f) => f.horas.some((v) => v > 0));
    if (!funcoes.length) continue;
    const o = D.ondasSugeridas(funcoes);
    ok(o.length > 0, `${aba}: o motor sugere horários (${o.join(',')})`);
    let furos = 0;
    for (const f of funcoes) furos += D.otimizar(f.horas, o).furos.length;
    eq(furos, 0, `${aba}: os horários sugeridos cobrem a necessidade inteira`);
    ok(o.length <= 8, `${aba}: e são poucos o bastante para a operação tocar (${o.length})`);
  }
}

// ════════════════════════════════════════════════════════════════
sec('10f. A varredura das abas: quais estão em branco');
{
  /* O card varre o arquivo e separa três casos: aba com barras que
     casam (já distribuída), aba com necessidade e sem barra (em branco,
     que é o motivo do card existir) e aba sem números no bloco. */
  const classificar = (aba) => {
    const linhas = [];
    linhas[0] = []; linhas[0][4] = 'Quantidade por função';
    Object.entries(FIX[aba].necessidade).forEach(([nome, horas], i) => {
      linhas[i + 1] = []; linhas[i + 1][4] = nome;
      horas.forEach((v, h) => { if (v) linhas[i + 1][5 + 6 * h] = v; });
    });
    const lido = D.lerNecessidade(linhas, {});
    const comNumero = lido.funcoes.filter((f) => !f.vazia);
    if (!comNumero.length) return 'sem-numeros';
    const barras = barrasDe(aba);
    const casam = barras.filter((b) => comNumero.some((f) => D.casarPadrao(b, f.nome)));
    return casam.length ? 'distribuida' : 'em-branco';
  };

  eq(classificar('BASE_A'), 'distribuida', 'a base com barras que casam é dada como distribuída');
  eq(classificar('BASE_B'), 'distribuida', 'mesmo tendo barras de cargos fora da necessidade');
  eq(classificar('BASE_C'), 'em-branco', 'a base com necessidade e sem barra é a em branco');
  eq(classificar('BASE_D'), 'sem-numeros', 'e a base com o bloco vazio não entra na conta');

  /* A proposta de uma base em branco tem de sair sem que ninguém
     informe horário, e tem de DIZER de onde eles vieram — quem olha
     precisa saber se está vendo o horário da casa ou um sugerido. */
  const linhas = [];
  linhas[0] = []; linhas[0][4] = 'Quantidade por função';
  Object.entries(FIX.BASE_C.necessidade).forEach(([nome, horas], i) => {
    linhas[i + 1] = []; linhas[i + 1][4] = nome;
    horas.forEach((v, h) => { if (v) linhas[i + 1][5 + 6 * h] = v; });
  });
  const p = D.propor(linhas, [], {});
  ok(!p.erro, 'a base em branco é distribuída sem que ninguém informe horário'
    + (p.erro ? ` · ${p.erro}` : ''));
  eq(p.ondasDeOnde, 'da necessidade', 'e a proposta diz que os horários saíram da necessidade');
  ok(p.ondas.length > 0, `com horários concretos (${p.ondas.join(', ')})`);
  eq(p.total.furos, 0, 'cobrindo a necessidade inteira');
  ok(p.total.horas > 0 && p.total.pessoas > 0,
    `e com números de verdade: ${p.total.horas}h / ${p.total.pessoas} pessoas`);

  const comBarras = D.propor(linhas, barrasDe('BASE_A'), {});
  eq(comBarras.ondasDeOnde, 'do arquivo',
    'quando há barra, o horário vem dela e não do palpite');
}

// ════════════════════════════════════════════════════════════════
sec('11. O que uma onda a mais compraria');
{
  const porFuncao = Object.entries(FIX.BASE_A.necessidade).map(([nome, horas]) => ({ nome, horas }));
  const extra = D.ondaExtra(porFuncao, ONDAS_BASE);
  ok(!!extra, 'o módulo diz qual seria a quarta onda');
  ok(extra.economiaHoras > 0, `ela economiza horas (${extra.economiaHoras}h/dia)`);
  /* Antes da carga mínima de 4H a quarta onda custava gente, e o teste
     cobrava isso. Com a regra, ela deixou de custar: os turnos curtos
     que ela trocava já não existem para AUX. LIDER e OPERADOR. Então o
     que se cobra aqui é o que continua verdadeiro — que o módulo relata
     os DOIS lados e que o custo em gente nunca é inventado para baixo. */
  ok(extra.custoPessoas >= 0,
    `e diz quanto custa em gente (${extra.custoPessoas} pessoas)`);
  ok(extra.custoEhTeto === true,
    'avisando que esse custo é um teto, porque a onda nova se encavala com as outras');
  ok(extra.pessoas >= 0 && extra.horas > 0,
    `relatando o plano inteiro da alternativa (${extra.horas.toFixed(1)}h / ${extra.pessoas.toFixed(1)}p)`);
  ok(extra.hora >= 0 && extra.hora < 24, `num horário do dia (${extra.hora}h)`);

  /* O custo em gente de uma onda nova costuma sair conservador, porque
     a onda nova quase sempre encavala com alguma que já existe e o
     método não credita a uma a cobertura da outra. Medido contra um
     solver exato: 27 pessoas onde o mínimo real eram 13. Apresentar isso
     como número fechado seria mentir num dado de decisão. */
  ok('custoEhTeto' in extra, 'o resultado diz se o custo em gente é teto ou número fechado');
  const vizinha = D.ondaExtra(porFuncao, [9, 16]);
  ok(!vizinha || typeof vizinha.custoEhTeto === 'boolean',
    'e diz isso em qualquer conjunto de ondas');
  ok(D.ondaExtra(porFuncao, ONDAS_BASE).custoEhTeto === true,
    'com as ondas desta base, a quarta encavala e o custo sai como teto');
}

// ════════════════════════════════════════════════════════════════
sec('12. As abas que ainda não têm distribuição nenhuma');
{
  /* Só uma base do arquivo real tem as barras montadas; as outras têm a
     necessidade preenchida e nada embaixo. É onde a opção paga o
     trabalho, e por isso o caso é testado. */
  for (const aba of ['BASE_C']) {
    eq(FIX[aba].barras.length, 0, `${aba} não tem barra nenhuma no arquivo`);
    let horas = 0, furos = 0;
    for (const f of Object.keys(FIX[aba].necessidade)) {
      const nec = necDe(aba, f);
      horas += D.otimizar(nec, ONDAS_BASE).horas;
      furos += D.horasForaDeAlcance(nec, ONDAS_BASE).length;
    }
    ok(horas > 0,
      `${aba}: o motor tem o que propor a partir da necessidade (${horas}h-homem)`);
    ok(furos > 0,
      `${aba}: e avisa que as ondas de AJU não cobrem o dia desta base (${furos} horas fora de alcance)`);
  }

  /* SSA tem o bloco, com os rótulos das funções, e nenhum número. É caso
     real do arquivo e não pode virar proposta vazia passando por boa: o
     módulo precisa dizer que não há o que otimizar. */
  const vazia = [];
  vazia[0] = []; vazia[0][4] = 'Quantidade por função';
  Object.keys(FIX.BASE_D.necessidade).forEach((nome, i) => {
    vazia[i + 1] = []; vazia[i + 1][4] = nome;
  });
  const rVazia = D.propor(vazia, [], { ondas: ONDAS_BASE });
  ok(!!rVazia.erro && /sem n[úu]meros/i.test(rVazia.erro),
    'aba com o bloco presente mas sem números é denunciada: ' + rVazia.erro);
  const lidoVazio = D.lerNecessidade(vazia, {});
  ok(lidoVazio.funcoes.every((f) => f.vazia),
    'e cada função dessa aba vem marcada como vazia, não como zero legítimo');

  const linhas = [];
  linhas[0] = []; linhas[0][4] = 'Quantidade por função';
  Object.entries(FIX.BASE_C.necessidade).forEach(([nome, horas], i) => {
    linhas[i + 1] = []; linhas[i + 1][4] = nome;
    horas.forEach((v, h) => { if (v) linhas[i + 1][5 + 6 * h] = v; });
  });
  /* Antes, sem barra e sem horário informado, o módulo desistia e pedia
     os horários. Deixou de desistir de propósito: é justamente a base em
     branco que ele existe para resolver, e exigir que alguém digite os
     horários de doze bases devolvia o trabalho a quem veio fugir dele.
     Agora tira os horários da necessidade e diz que foi isso que fez. */
  const semBarras = D.propor(linhas, [], {});
  ok(!semBarras.erro, 'sem barras, o módulo resolve sozinho em vez de pedir horário'
    + (semBarras.erro ? ` · ${semBarras.erro}` : ''));
  eq(semBarras.ondasDeOnde, 'da necessidade', 'avisando de onde tirou os horários');
  eq(semBarras.total.furos, 0, 'e cobrindo a necessidade inteira');

  const comOndas = D.propor(linhas, [], { ondas: ONDAS_BASE });
  eq(comOndas.ondasDeOnde, 'informadas',
    'e quando alguém informa os horários, são os informados que valem');
  ok(!comOndas.erro, 'e com os horários informados, propõe normalmente');
  ok(comOndas.total.horas > 0, `${comOndas.total.horas}h-homem propostas para uma base que não tinha nada`);
}

// ════════════════════════════════════════════════════════════════
sec('13. Escrever as barras dentro da planilha');
{
  /* A entrega de verdade não é o número na tela: é o arquivo com as
     barras desenhadas, do jeito que a operação faz à mão. Esta seção
     cobra a cirurgia no XML. */
  const X = require(path.join(__dirname, '..', 'js', 'dimensiona-xlsx.js'));

  /* Uma aba de mentira com uma barra pronta, no formato do arquivo
     real: quantidade, rótulo, e o vão com estilo próprio. */
  const linhaXml = (r, cels) => `<row r="${r}" spans="1:302">`
    + cels.map(([col, s, v, t]) => {
        const e = s ? ` s="${s}"` : '';
        if (v == null) return `<c r="${col}${r}"${e}/>`;
        if (t === 's') return `<c r="${col}${r}"${e} t="s"><v>${v}</v></c>`;
        return `<c r="${col}${r}"${e}><v>${v}</v></c>`;
      }).join('') + '</row>';

  // BH = coluna 59 (hora 9); 6H ocupa 36 colunas
  const corpo = [];
  for (let k = 61; k <= 94; k++) corpo.push([X.letra(k), '324', null]);
  const abaPronta = '<worksheet><sheetData>'
    + linhaXml(103, [['BH', '326', '5'], ['BI', '325', '0', 's'], ...corpo])
    + linhaXml(105, [])
    + '</sheetData></worksheet>';
  const textos = ['ASA,6H'];

  const molde = X.lerMolde(abaPronta, textos);
  ok(!!molde.ASA, 'o molde é aprendido da aba que já tem barra');
  eq(molde.ASA.sQtd, '326', 'com o estilo da célula da quantidade');
  eq(molde.ASA.sRotulo, '325', 'o do rótulo');
  eq(molde.ASA.sCorpo, '324', 'e o do vão, que é o que dá a cor');

  /* A barra é escrita com texto EMBUTIDO, não pela tabela de strings
     compartilhadas. Cinco dos dezesseis rótulos que o motor produz não
     existem nessa tabela em arquivo nenhum — "ASA,2H" nunca foi
     digitado. A primeira versão procurava lá e, não achando, deixava a
     célula vazia: saía a barra colorida, com a quantidade, e sem dizer
     de que cargo era. */
  const barras = [{ ini: 59, fim: 70, qtd: 7, carga: 2, rotulo: 'ASA,2H',
                    descricao: null, mol: molde.ASA }];
  const emp = X.empacotar(barras);
  eq(emp.usadas, 1, 'uma barra ocupa uma linha');
  eq(emp.barras[0].linha, X.LINHA_PRIMEIRA, 'a primeira linha disponível');

  const escrito = X.escreverAba('<worksheet><sheetData>' + linhaXml(103, []) + '</sheetData></worksheet>',
                                emp.barras);
  ok(/ASA,2H/.test(escrito), 'o rótulo aparece no XML mesmo não existindo na tabela de strings');
  ok(/t="inlineStr"/.test(escrito), 'porque vai como texto embutido');
  ok(/<c r="BH103"[^>]*s="326"[^>]*><v>7<\/v><\/c>/.test(escrito),
    'a quantidade entra com o estilo do molde');
  const vaos = (escrito.match(/s="324"/g) || []).length;
  ok(vaos >= 9, `o vão da barra recebe o estilo que dá a cor (${vaos} células)`);

  /* Ordem das colunas: fora de ordem, o Excel acusa arquivo corrompido
     e não abre. É o tipo de erro que só aparece no cliente. */
  const refs = [...escrito.matchAll(/<c r="([A-Z]+)103"/g)].map((m) => X.numero(m[1]));
  ok(refs.every((n, i) => i === 0 || n > refs[i - 1]),
    'as células saem em ordem crescente de coluna · ' + refs.slice(0, 6).join(','));

  /* Empacotamento: barras que não se cruzam dividem linha; as que se
     cruzam, não. */
  const duas = X.empacotar([
    { ini: 59, fim: 70, qtd: 1, carga: 2, rotulo: 'ASA,2H', mol: molde.ASA },
    { ini: 100, fim: 111, qtd: 1, carga: 2, rotulo: 'ASA,2H', mol: molde.ASA },
  ]);
  eq(duas.usadas, 1, 'duas barras em horários distintos cabem na mesma linha');
  const cruzam = X.empacotar([
    { ini: 59, fim: 94, qtd: 1, carga: 6, rotulo: 'ASA,6H', mol: molde.ASA },
    { ini: 65, fim: 100, qtd: 1, carga: 6, rotulo: 'ASA,6H', mol: molde.ASA },
  ]);
  eq(cruzam.usadas, 2, 'duas que se sobrepõem vão para linhas diferentes');
  ok(cruzam.barras[1].linha - cruzam.barras[0].linha === X.PASSO_LINHA,
    'em linhas alternadas, como no arquivo feito à mão');

  /* A descrição só entra em barra larga: numa de 2H ela empurraria o
     rótulo para fora e sobrariam duas palavras cortadas. */
  const comDesc = X.escreverAba('<worksheet><sheetData>' + linhaXml(103, []) + '</sheetData></worksheet>',
    X.empacotar([{ ini: 59, fim: 94, qtd: 3, carga: 6, rotulo: 'ASA,6H',
                   descricao: 'TRIAGEM/DESEMBARQUE', mol: molde.ASA }]).barras);
  ok(/TRIAGEM\/DESEMBARQUE/.test(comDesc), 'barra de 6H leva a descrição');
  const estreita = X.escreverAba('<worksheet><sheetData>' + linhaXml(103, []) + '</sheetData></worksheet>',
    X.empacotar([{ ini: 59, fim: 70, qtd: 3, carga: 2, rotulo: 'ASA,2H',
                   descricao: 'TRIAGEM/DESEMBARQUE', mol: molde.ASA }]).barras);
  ok(!/TRIAGEM/.test(estreita), 'e a de 2H não, porque não cabe');
  const tresH = X.escreverAba('<worksheet><sheetData>' + linhaXml(103, []) + '</sheetData></worksheet>',
    X.empacotar([{ ini: 59, fim: 76, qtd: 3, carga: 3, rotulo: 'ASA,3H',
                   descricao: 'TRIAGEM/DESEMBARQUE', mol: molde.ASA }]).barras);
  ok(/TRIAGEM/.test(tresH),
    'a de 3H leva, que é onde a aba feita à mão começa a mostrar a descrição');

  /* O limite de linhas existe porque logo abaixo da área das barras há
     um SUM(A102:A176) — escrever além disso entraria noutra conta. */
  const muitas = [];
  for (let i = 0; i < 60; i++) muitas.push({ ini: 59, fim: 94, qtd: 1, carga: 6, rotulo: 'ASA,6H', mol: molde.ASA });
  const cheio = X.empacotar(muitas);
  ok(cheio.barras.some((b) => b.linha == null),
    'barras além do espaço disponível ficam sem linha em vez de invadir a área de baixo');
  ok(cheio.barras.filter((b) => b.linha != null).every((b) => b.linha <= X.LINHA_ULTIMA),
    'e nenhuma passa da última linha da área');

  /* O nome que vai na barra é o curto, da operação, não o oficial. */
  eq(D.nomeDaBarra('AUX.RAMPA').funcao, 'ASA', 'AUX.RAMPA é escrito como ASA na barra');
  eq(D.nomeDaBarra('OP.EQUIPAMENTOS').funcao, 'OPERADOR', 'e OP.EQUIPAMENTOS como OPERADOR');
  ok(D.nomeDaBarra('AUX.RAMPA TRI-DES').comDescricao,
    'o cargo de triagem pede descrição na barra');
  ok(!D.nomeDaBarra('AUX.RAMPA').comDescricao, 'e o de rampa comum não');

  /* Mapear nome de aba para arquivo interno: o nome visível e o nome do
     XML não têm relação nenhuma, e errar isso faz escrever na aba errada. */
  const mapa = X.mapaDasAbas(
    '<workbook><sheets><sheet name="AJU" sheetId="3" r:id="rId9"/>'
    + '<sheet name="BEL" sheetId="4" r:id="rId4"/></sheets></workbook>',
    '<Relationships><Relationship Id="rId9" Target="worksheets/sheet3.xml"/>'
    + '<Relationship Id="rId4" Target="/xl/worksheets/sheet12.xml"/></Relationships>');
  eq(mapa.AJU, 'xl/worksheets/sheet3.xml', 'a aba AJU é resolvida pelo id de relação, não pela ordem');
  eq(mapa.BEL, 'xl/worksheets/sheet12.xml', 'e o caminho absoluto é normalizado');

  /* Número que chega como TEXTO do XML tem de ser aceito: foi isso que
     fez toda aba lida por esse caminho parecer vazia. */
  const linhasTexto = [];
  linhasTexto[0] = []; linhasTexto[0][4] = 'Quantidade por função';
  linhasTexto[1] = []; linhasTexto[1][4] = 'ASG LIMPEZA';
  linhasTexto[1][5 + 6 * 9] = '4.8000000000000007';
  const lidoTexto = D.lerNecessidade(linhasTexto, {});
  eq(lidoTexto.funcoes[0].horas[9], 5, '"4.8" como texto é lido como 5');
  ok(!lidoTexto.funcoes[0].vazia, 'e a função não é dada como vazia');
}

// ════════════════════════════════════════════════════════════════
sec('14. As regras da operação no desenho da planilha');
{
  const X = require(path.join(__dirname, '..', 'js', 'dimensiona-xlsx.js'));

  /* ---- Carga mínima por cargo -------------------------------- */

  /* AUX. LIDER e OPERADOR não entram de 2H nem de 3H. É regra da
     operação: o tempo de abertura do turno come boa parte de um turno
     curto nessas duas funções. */
  for (const nome of ['AUX.LIDER', 'OP.EQUIPAMENTOS']) {
    eq(JSON.stringify(D.cargasDe(nome)), '[4,6]', `${nome} só aceita 4H e 6H`);
  }
  for (const nome of ['ASG LIMPEZA', 'AUX.RAMPA', 'AUX.RAMPA TRI-DES']) {
    eq(JSON.stringify(D.cargasDe(nome)), '[2,3,4,6]', `${nome} continua com as quatro cargas`);
  }

  /* A escada genérica tem de dar o mesmo resultado de antes quando
     recebe as quatro cargas — senão a regra nova teria mexido em quem
     não devia. */
  const d = [5, 5, 4, 4, 3, 3];
  eq(JSON.stringify(D.planoDaOnda(d, [2, 3, 4, 6])), JSON.stringify({ 2: 1, 3: 0, 4: 1, 6: 3 }),
    'com as quatro cargas a escada é a de sempre');
  const so46 = D.planoDaOnda(d, [4, 6]);
  eq(so46[6], 3, 'com 4H e 6H o turno longo cobre as horas que só ele alcança');
  eq(so46[4], 2, 'e o de 4H cobre o resto do pico');
  ok(so46[2] === undefined && so46[3] === undefined, 'sem abrir turno curto nenhum');
  eq(4 * so46[4] + 6 * so46[6], 26, 'custando 26 horas-homem, o mínimo desse par');
  ok(2 * 1 + 3 * 0 + 4 * 1 + 6 * 3 === 24,
    'contra 24 com as quatro cargas: a regra custa horas, e o teste registra quanto');

  /* Pela ponta: um turno que só aceita 4H e 6H nunca pode devolver um
     plano com 2H ou 3H, por mais recortada que seja a necessidade. */
  let vazou = 0;
  for (let semente = 0; semente < 60; semente++) {
    const nec = new Array(24).fill(0);
    for (let h = 0; h < 24; h++) nec[h] = (semente * 7 + h * 13) % 9;
    const r = D.otimizar(nec, [0, 8, 16], 'AUX.LIDER');
    if (r.turnos.some((t) => t.carga < 4)) vazou++;
  }
  eq(vazou, 0, 'em 60 necessidades diferentes, AUX. LIDER nunca recebe turno abaixo de 4H');

  /* ---- A virada da meia-noite -------------------------------- */

  /* Um turno das 23h de 6H sai às 05h. Antes isto era escrito para a
     direita da coluna de 23:50, fora da grade de 24 horas: a base ficava
     com necessidade de madrugada e nenhuma barra, que foi o que o
     usuário viu no BVB. */
  const plano23 = { linhas: [{ funcao: 'AUX.RAMPA',
    proposta: { turnos: [{ inicio: 23, carga: 6, qtd: 4 }] } }] };
  const moldeFalso = { ASA: { sQtd: '326', sRotulo: '325', sCorpo: '324' },
    'ASA|desc': { sQtd: '326', sRotulo: '327', sCorpo: '326' } };
  const bar23 = X.barrasDoPlano(plano23, moldeFalso, () => ({ funcao: 'ASA', comDescricao: false }))[0];
  eq(bar23.partes.length, 2, 'a barra que vira a meia-noite sai em dois pedaços');
  eq(bar23.partes[0].fim, X.COLUNA_ULTIMA, 'o primeiro termina em 23:50, o fim do dia');
  eq(bar23.partes[1].ini, X.COLUNA_ZERO, 'e o segundo recomeça em 00:00');
  eq(bar23.partes[1].fim - bar23.partes[1].ini + 1, 5 * X.POR_HORA,
    'levando as cinco horas que sobraram da virada');
  eq(bar23.partes.reduce((n, p) => n + (p.fim - p.ini + 1), 0), 6 * X.POR_HORA,
    'e os dois pedaços somam exatamente as seis horas do turno');
  ok(bar23.partes.every((p) => p.fim <= X.COLUNA_ULTIMA),
    'nenhum pedaço passa da última coluna da grade de 24 horas');

  const semVirada = X.barrasDoPlano(
    { linhas: [{ funcao: 'AUX.RAMPA', proposta: { turnos: [{ inicio: 9, carga: 6, qtd: 4 }] } }] },
    moldeFalso, () => ({ funcao: 'ASA', comDescricao: false }))[0];
  eq(semVirada.partes.length, 1, 'um turno que cabe no dia continua inteiro, num pedaço só');

  /* No arquivo: só o primeiro pedaço leva quantidade e rótulo. Repetir
     o número na madrugada faria quem somasse a olho contar a mesma
     gente duas vezes. */
  const linhaVazia = '<worksheet><sheetData><row r="103" spans="1:302"/></sheetData></worksheet>';
  const xml23 = X.escreverAba(linhaVazia, X.empacotar([bar23]).barras);
  eq((xml23.match(/ASA,6H/g) || []).length, 1, 'o rótulo aparece uma vez só, no pedaço da entrada');
  eq((xml23.match(/<v>4<\/v>/g) || []).length, 1, 'e a quantidade também, sem repetir na madrugada');
  const colsEscritas = [...xml23.matchAll(/<c r="([A-Z]+)103"/g)].map((m) => X.numero(m[1]));
  ok(colsEscritas.includes(X.COLUNA_ZERO), 'a cor chega à coluna de 00:00');
  ok(colsEscritas.every((c) => c <= X.COLUNA_ULTIMA), 'e nada é escrito além de 23:50');

  /* ---- A ordem das funções e a linha em branco ---------------- */

  const mol = (f) => ({ sQtd: '1', sRotulo: '2', sCorpo: '3' });
  const barra = (funcao, grupo, ini, carga) => ({
    ini, fim: ini + carga * X.POR_HORA - 1, partes: [{ ini, fim: ini + carga * X.POR_HORA - 1 }],
    largura: carga * X.POR_HORA, grupo: grupo || funcao, qtd: 1, carga,
    rotulo: funcao + ',' + carga + 'H', descricao: null, mol: mol(funcao),
  });

  /* De propósito fora de ordem na entrada: é o empacotador que tem de
     pôr cada função no seu lugar. */
  const emb = X.empacotar([
    barra('OPERADOR', null, 59, 6),
    barra('ASA', null, 59, 6),
    barra('ASG LIMPEZA', null, 59, 6),
    barra('AUX. LIDER', null, 59, 6),
    barra('ASA', 'ASA|desc', 59, 6),
  ]);
  const linhaDe = (rot) => emb.barras.find((b) => b.rotulo.startsWith(rot)).linha;
  ok(linhaDe('ASG LIMPEZA') < linhaDe('AUX. LIDER'), 'ASG LIMPEZA vem acima de AUX. LIDER');
  ok(linhaDe('AUX. LIDER') < emb.barras.filter((b) => b.grupo === 'ASA')[0].linha,
    'AUX. LIDER acima de ASA');
  ok(emb.barras.find((b) => b.grupo === 'ASA').linha
     < emb.barras.find((b) => b.grupo === 'ASA|desc').linha,
    'ASA comum acima de ASA com triagem');
  ok(emb.barras.find((b) => b.grupo === 'ASA|desc').linha < linhaDe('OPERADOR'),
    'e OPERADOR por último, como no AJU');

  /* A linha em branco entre blocos é o que deixa ver onde uma função
     acaba e a outra começa. Sem ela, cinco funções da mesma onda saem
     coladas e não se distingue a troca de horário. */
  const linhas5 = emb.barras.map((b) => b.linha).sort((a, b) => a - b);
  for (let i = 1; i < linhas5.length; i++) {
    ok(linhas5[i] - linhas5[i - 1] === 2 * X.PASSO_LINHA,
      `entre ${linhas5[i - 1]} e ${linhas5[i]} fica uma linha em branco de separação`);
  }

  /* Dentro de um mesmo bloco, não: duas barras da MESMA função são
     vizinhas diretas, como no AJU. */
  const doisDoMesmo = X.empacotar([barra('ASA', null, 59, 6), barra('ASA', null, 65, 6)]);
  const ls = doisDoMesmo.barras.map((b) => b.linha).sort((a, b) => a - b);
  eq(ls[1] - ls[0], X.PASSO_LINHA, 'duas barras da mesma função ficam em linhas vizinhas');

  /* ---- As três formas de a linha estar no arquivo ------------ */

  /* Descoberto escrevendo o teste da virada: a linha de destino pode
     vir auto-fechada, <row r="103"/>, que é como o Excel grava uma
     linha existente e vazia. A primeira versão só reconhecia a forma
     com células dentro e devolvia o XML intacto — a barra sumia sem
     erro nenhum, e o arquivo abria parecendo pronto com um buraco de
     gente numa faixa de horário. */
  const umaBarra = X.empacotar([barra('ASA', null, 59, 6)]).barras;
  const comCelulas = X.escreverAba(
    '<worksheet><sheetData><row r="103" spans="1:302"><c r="A103"/></row></sheetData></worksheet>', umaBarra);
  const vazia = X.escreverAba(
    '<worksheet><sheetData><row r="103" spans="1:302"/></sheetData></worksheet>', umaBarra);
  const ausente = X.escreverAba(
    '<worksheet><sheetData><row r="99"/><row r="200"/></sheetData></worksheet>', umaBarra);
  for (const [nome, saida] of [['com células', comCelulas], ['auto-fechada', vazia], ['ausente', ausente]]) {
    ok(/ASA,6H/.test(saida), `linha ${nome}: a barra é escrita`);
    ok(/s="3"/.test(saida), `linha ${nome}: com a cor do molde`);
  }
  const RE_LINHAS = /<row r="(\d+)"/g;
  const ordemLinhas = [...ausente.matchAll(/<row r="(\d+)"/g)].map((m) => Number(m[1]));
  ok(ordemLinhas.every((n, i) => i === 0 || n > ordemLinhas[i - 1]),
    'a linha criada entra na ordem certa · ' + ordemLinhas.join(','));

  /* Nenhuma das três formas pode acabar com a mesma linha duas vezes.

     Esta invariante entrou depois de um teste de quebra: desligando o
     reconhecimento da linha auto-fechada, o código caía no caminho de
     "linha ausente" e CRIAVA uma segunda <row r="103">, ao lado da que
     já estava lá. A barra continuava sendo escrita, então todos os
     testes passavam — e o arquivo abriria no Excel como corrompido. */
  /* E toda célula tem de estar DENTRO de uma linha.

     Esta é a invariante que faltava. Desligando o reconhecimento da
     linha auto-fechada, as células saíam penduradas direto no
     <sheetData>, sem <row> em volta — o arquivo abria no Excel como
     corrompido e nenhum teste reclamava, porque o rótulo, a cor e a
     ordem das colunas continuavam todos certos. */
  const celulasSoltas = (saida) => {
    let dentro = 0, soltas = 0;
    const re = /<row\b[^>]*?(\/)?>|<\/row>|<c\b/g;
    let t;
    while ((t = re.exec(saida))) {
      if (t[0] === '</row>') dentro--;
      else if (t[0] === '<c') { if (dentro <= 0) soltas++; }
      else if (!t[1]) dentro++;
    }
    return soltas;
  };
  for (const [nome, saida] of [['com células', comCelulas], ['auto-fechada', vazia], ['ausente', ausente]]) {
    const nums = [...saida.matchAll(RE_LINHAS)].map((m) => m[1]);
    eq(nums.length, new Set(nums).size,
      `linha ${nome}: nenhum número de linha repetido · ` + nums.join(','));
    eq(celulasSoltas(saida), 0, `linha ${nome}: nenhuma célula fora de um <row>`);
  }

  /* ---- O fio branco entre dois turnos ------------------------ */

  /* Dois turnos seguidos da mesma função se encostam na linha, e sem
     nada entre eles a planilha vira uma faixa de cor contínua. A aba
     feita à mão abre o fio com uma borda esquerda fina e branca na
     célula da quantidade — mas só em duas das quatro funções. */
  const ESTILOS = '<styleSheet>'
    + '<borders count="2"><border><left/><right/><top/><bottom/></border>'
    + '<border><left style="thin"><color theme="0"/></left><right/><top/><bottom/></border></borders>'
    + '<cellXfs count="4">'
    + '<xf numFmtId="0" fontId="5" fillId="1" borderId="0" xfId="0"/>'      // 0 · sem fio
    + '<xf numFmtId="1" fontId="5" fillId="2" borderId="1" xfId="0" applyBorder="1"/>'  // 1 · com fio
    + '<xf numFmtId="0" fontId="5" fillId="1" borderId="0" xfId="0"/>'      // 2
    + '<xf numFmtId="0" fontId="5" fillId="3" borderId="0" xfId="0"/>'      // 3 · sem fio
    + '</cellXfs></styleSheet>';
  const moldeMisto = {
    ASA: { sQtd: '0', sRotulo: '9', sCorpo: '9' },            // sem borda
    'AUX. LIDER': { sQtd: '1', sRotulo: '8', sCorpo: '8' },   // já tem borda
  };
  const sep = X.separarBarras(ESTILOS, moldeMisto);
  eq(sep.molde['AUX. LIDER'].sQtd, '1', 'quem já tinha o fio continua com o estilo de sempre');
  ok(sep.molde.ASA.sQtd !== '0', 'quem não tinha ganha um estilo novo · ' + sep.molde.ASA.sQtd);
  eq(sep.criados, 1, 'e só um estilo é criado');
  eq(sep.molde.ASA.sRotulo, '9', 'o rótulo não é mexido');
  eq(sep.molde.ASA.sCorpo, '9', 'nem o corpo, que é o que dá a cor da barra');

  const novo = [...sep.xml.matchAll(/<xf\b[^>]*\/>/g)].map((m) => m[0])[Number(sep.molde.ASA.sQtd)];
  ok(/borderId="1"/.test(novo), 'o estilo novo usa a MESMA borda que já existia no arquivo');
  ok(/fillId="1"/.test(novo), 'mantendo a cor da função · ' + novo);
  ok(/applyBorder="1"/.test(novo), 'e pedindo ao Excel que aplique a borda');

  const conta = Number((sep.xml.match(/<cellXfs count="(\d+)"/) || [])[1]);
  const quantos = [...sep.xml.slice(sep.xml.indexOf('<cellXfs'), sep.xml.indexOf('</cellXfs>'))
    .matchAll(/<xf\b/g)].length;
  eq(conta, quantos, 'a conta declarada em cellXfs bate com os estilos de verdade');

  /* Duas funções sem fio e com a mesma cor não podem gerar dois estilos
     iguais: o arquivo engorda à toa e o Excel passa a ter duplicata. */
  const doisIguais = X.separarBarras(ESTILOS, {
    ASA: { sQtd: '0', sRotulo: '9', sCorpo: '9' },
    'ASG LIMPEZA': { sQtd: '2', sRotulo: '9', sCorpo: '9' },
    'AUX. LIDER': { sQtd: '1', sRotulo: '8', sCorpo: '8' },
  });
  eq(doisIguais.criados, 1, 'dois estilos idênticos viram um só');
  eq(doisIguais.molde.ASA.sQtd, doisIguais.molde['ASG LIMPEZA'].sQtd,
    'e as duas funções apontam para ele');

  /* Sem nenhuma função com o fio, não há de onde aprender a borda — e
     inventar uma seria desenhar na planilha do usuário. */
  const semFio = X.separarBarras(ESTILOS, { ASA: { sQtd: '0', sRotulo: '9', sCorpo: '9' } });
  eq(semFio.criados, 0, 'sem referência de borda no arquivo, nada é criado');
  eq(semFio.xml, ESTILOS, 'e o styles.xml volta intacto');

  /* Se a conta declarada não bater com os estilos lidos, alguma forma
     de <xf> escapou do regex — e somar no fim poria o estilo novo num
     índice errado, repintando célula alheia. Melhor não mexer. */
  const mentindo = ESTILOS.replace('<cellXfs count="4">', '<cellXfs count="9">');
  const recusa = X.separarBarras(mentindo, moldeMisto);
  eq(recusa.criados, 0, 'com a conta de estilos inconsistente, o módulo não mexe em nada');
  eq(recusa.molde.ASA.sQtd, '0', 'e devolve o molde como estava');

  /* Barras que não se cruzam continuam dividindo a linha, mesmo em
     ondas diferentes — é assim que o AJU põe 09h, 16h e 23h na mesma. */
  const tresOndas = X.empacotar([
    barra('ASA', null, 5 + 9 * 6, 6), barra('ASA', null, 5 + 16 * 6, 4), barra('ASA', null, 5 + 23 * 6, 1),
  ]);
  eq(tresOndas.usadas, 1, 'três ondas da mesma função que não se cruzam cabem numa linha só');
}

// ════════════════════════════════════════════════════════════════
console.log('');
if (fail) { console.log(`\x1b[31m✗ ${fail} falha(s) de ${pass + fail}\x1b[0m`); process.exit(1); }
console.log(`\x1b[32m✓ ${pass} verificações passaram\x1b[0m`);
