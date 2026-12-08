/**
 * ARQUIVO: 00_Main.gs
 * SEÇÃO:   NÚCLEO — Orquestrador da Apresentação Mensal de Propriedades
 *
 * Mesma estrutura de megas-mensal/00_Main.gs: um array `passos` com os
 * slides na ordem, e um laço que roda cada um isolado — slide que falha
 * registra o erro e não derruba os outros.
 *
 * ESTADO: as duas tabelas (Recebimento de Obras e Gestão de Contratações)
 * rodam. As seções de Preventivas, Corretivas e Backlog têm os dados prontos
 * em 02_Dados.gs e faltam só de desenho — entram no pipeline conforme forem
 * implementadas, e não antes: slide com dado inventado é pior que slide
 * nenhum.
 *
 * COMO ACRESCENTAR UM SLIDE
 *   1. Crie Slide_<Nome>.gs com uma função gerarSlide<Nome>().
 *   2. Acrescente { nome: '<Nome>', fn: gerarSlide<Nome> } em `passos`.
 *   3. Leia os dados por uma função de 02_Dados.gs, não direto da planilha
 *      dentro do slide — é o que permite testar sem abrir o Slides.
 */


// ==========================================
// MENU NA BARRA DO SLIDES / SHEETS
// ==========================================
function onOpen() {
  let ui = null;
  try { ui = SlidesApp.getUi(); } catch (e) {}
  if (!ui) {
    try { ui = SpreadsheetApp.getUi(); } catch (e) {}
  }
  if (!ui) return;

  ui.createMenu('🏢 Propriedades 2026')
    // Um deck só: tudo é gerado no deck fixo (DECK_PROPRIEDADES_ID). A cópia do
    // mês é feita à mão pelo Guilherme depois de gerar (decisão de 16/11/2026).
    .addItem('▶ Gerar Apresentação Completa', 'gerarApresentacaoPropriedades')
    .addItem('🔍 Conferir mês e financeiro (antes de gerar)', 'conferirMesPropriedades')
    .addItem('📊 Gerar / Atualizar Dashboard', 'gerarSoDashboard')
    .addItem('📋 Gerar Só Tabelas (Obras + Contratações)', 'gerarTabelasPropriedades')
    .addSeparator()
    .addSubMenu(ui.createMenu('⚡ Slide Avulso')
      .addItem('Capa, Capas de Seção e Encerramento', 'gerarSoCapas')
      .addItem('Dashboard Operacional', 'gerarSoDashboard')
      .addItem('Preventivas', 'gerarSoPreventivas')
      .addItem('Corretivas', 'gerarSoCorretivas')
      .addItem('Backlog Geral', 'gerarSoBacklog')
      .addItem('Backlog Emergencial (Detalhe)', 'gerarSoBacklogEmergencial')
      .addItem('Chamados Pendentes (Motivos)', 'gerarSoChamadosPendentes')
      .addItem('Backlog de Clientes (Properties)', 'gerarSoBacklogClientes')
      .addItem('Recebimento de Obras', 'gerarSoRecebimentoObras')
      .addItem('Gestão de Contratações', 'gerarSoContratacoes')
      .addItem('Monitoramento de Pendências (VistoriaPro)', 'gerarSoPendencias')
      .addItem('DRE — Propriedades (Desp. Operacionais)', 'gerarSoDREPropriedades')
      .addItem('DRE — Manutenção', 'gerarSoDREManutencao')
      .addItem('Bridge — Manutenção (Tabela)', 'gerarSoBridgeManutencao')
      .addItem('Bridge — Manutenção (Gráfico)', 'gerarSoBridgeGrafico')
      .addItem('Farol de Metas', 'gerarSoMetas')
      .addItem('Fotos (Obras, Vistorias, Adequações)', 'gerarSoFotos')
      .addItem('Só reordenar o deck', 'ordenarDeck'))
    .addSeparator()
    .addItem('📥 Importar export da controladoria (CSV)', 'importarExportControladoria')
    .addItem('🔍 Diagnosticar Propriedades', 'diagnosticarPropriedades')
    .addItem('🔍 Conferir arquivos no editor', 'diagnosticarArquivos')
    .addItem('🔍 Diagnosticar Backlog de Clientes', 'diagnosticarBacklogClientes')
    .addItem('🧮 Conferir Backlog (estoque × fluxo)', 'conferirIdentidadeBacklog')
    .addToUi();
}

// ==========================================
// PONTOS DE ENTRADA
// ==========================================
// ==========================================
// CONFERÊNCIA DE PROJETO — roda antes de tudo
// ==========================================
/**
 * O código é colado à mão, arquivo por arquivo, então é normal o editor ficar
 * com metade de uma versão. Quando um arquivo inteiro não entra, TODAS as
 * funções dele somem e a geração devolve um `X is not defined` por slide —
 * oito erros diferentes para uma causa só.
 *
 * Esta função roda na primeira linha do pipeline e agrupa o que falta PELO
 * ARQUIVO que declara, que é a informação de que se precisa: qual recopiar.
 * Mesmo papel de _tvConferirProjeto_ em gestao-tvs/00_Main.gs (lição 6).
 *
 * Só `typeof` — nada aqui pode depender do que está faltando.
 */
const _PROP_DEPENDENCIAS_ = [
  ['00_Helpers.gs',                 ['_num_', '_milhar_', '_norm_', '_dreLimparNome_', '_sTxt', '_sRet_', 'criarHeaderPadrao', 'criarCardPainel', '_slideNovo_', '_slideLimpar_', '_slideFalha_', '_utilEscalaTeto_', '_abrirPlanilha_', '_getClienteLogoBlob_']],
  ['01_Config.gs',                  ['CR_DESIGN_SYSTEM', 'getDeckMensal_', 'DRE_EMPRESAS', 'METAS_PROPRIEDADES', 'LOGOS_CLIENTES', 'TAG_BACKLOG']],
  ['02_Dados.gs',                   ['obterMesReferencia_', 'obterIndicadoresPropriedades_', '_propLerCorretivas_', '_histNorm_', '_bdChamadoFechado_']],
  ['03_Tabelas.gs',                 ['_tabRemoverPorTag_', '_tabMarcarSlide_', '_tabLerAba_', '_tabRotuloReferencia_']],
  ['04_Diagnosticos.gs',            ['diagnosticarPropriedades', 'conferirIdentidadeBacklog', 'diagnosticarBacklogClientes']],
  ['05_DadosSlides.gs',             ['obterIndicadoresVistorias_', 'obterDashboardPropriedades_', 'obterBacklogPorCC_', 'obterDadosTorreManutencao_', 'obterDREManutencao_', 'obterDREPropriedades_', 'obterMetasCalculadas_']],
  ['10_Slide_Capa.gs',              ['gerarSlideCapa']],
  ['11_Slide_IndicadoresGerais.gs', ['gerarSlideIndicadoresGerais', '_dashGrade_']],
  ['12_Slide_Preventivas.gs',       ['gerarSlidePreventivas']],
  ['13_Slide_Corretivas.gs',        ['gerarSlideCorretivas']],
  ['14_Slide_Backlog.gs',           ['gerarSlideBacklog', 'gerarSlideBacklogEmergencialDetalhe', 'gerarSlideChamadosPendentes']],
  ['15_Slide_BacklogClientes.gs',   ['gerarSlideBacklogClientesProperties', '_backlogClientesTabela_']],
  ['16_Slide_RecebimentoObras.gs',  ['gerarSlideRecebimentoObras', '_analiseGerar_', '_analiseIndicadores_']],
  ['17_Slide_Contratacoes.gs',      ['gerarSlideContratacoes']],
  ['18_Slide_TorreManutencao.gs',   ['gerarSlideTorreManutencao']],
  ['19_Slide_DREBridge.gs',         ['gerarSlideDREPropriedades', 'gerarSlideDREManutencao', 'gerarSlideBridgeManutencao', 'gerarSlideBridgeManutencaoGrafico', '_drePosicionarNaSecao_', '_dreFalha_']],
  ['20_Slide_Metas.gs',             ['gerarSlidesMetas', '_metaResolver_']],
  ['21_Slide_Capas.gs',             ['gerarCapasSecoes', 'gerarSlideEncerramento', '_capaImagem_', '_capaTagSecao_', '_capasAcharSecao_', '_capasIndice_', '_capaFeitaAMao_']],
  ['22_Slide_Pendencias.gs',        ['gerarSlidePendenciasVistorias', '_pendDesenhar_', 'diagnosticarVistorias', '_pendCartao_', '_pendVariacao_', '_pendNum_']],
  ['24_OrdemDeck.gs',              ['ordenarDeck', '_estruturaDeck_', '_ordemRank_']],
  ['23_Slide_Fotos.gs',             ['gerarSlidesFotos', '_fotosSecao_', '_fotosNome_', 'gerarSoFotos']],
  ['07_SlidesAvulsos.gs',           ['gerarTabelasPropriedades', 'gerarSoCapas', 'gerarSoDashboard', 'gerarSoMetas']],
  ['06_ImportarControladoria.gs',   ['importarExportControladoria', '_importarControladoria_', '_controladoriaLer_']],
];

function _propConferirProjeto_() {
  const faltando = [];
  _PROP_DEPENDENCIAS_.forEach(par => {
    const arquivo = par[0], nomes = par[1];
    const ausentes = [];
    nomes.forEach(n => {
      let existe = false;
      try { existe = eval('typeof ' + n) !== 'undefined'; } catch (e) { existe = false; }
      if (!existe) ausentes.push(n);
    });
    if (ausentes.length) faltando.push({ arquivo: arquivo, nomes: ausentes });
  });

  if (!faltando.length) return true;

  Logger.log('======================================================');
  Logger.log('⚠ ARQUIVOS QUE FALTAM NO EDITOR — a geração vai falhar');
  Logger.log('======================================================');
  faltando.forEach(f => Logger.log('  · ' + f.arquivo + '  → ' + f.nomes.join(', ')));
  Logger.log('');
  Logger.log('Quando TODAS as funções de um arquivo somem de uma vez, ou ele não');
  Logger.log('foi colado, ou foi colado por cima de outro. Recopie e rode de novo.');
  return false;
}

// Confere se todos os arquivos estão no editor, sem gerar nada.
function diagnosticarArquivos() {
  if (_propConferirProjeto_()) Logger.log('✓ Todos os arquivos esperados estão no editor.');
}

// ==========================================
// PONTOS DE ENTRADA DO MÊS (os únicos que se usa todo mês)
// ==========================================
// O mês é o CONFIG!B1 da PLANILHA PROPRIEDADES. Em 08/12/2026 o deck saiu com
// OUTUBRO porque ninguém trocou o B1 — e nada avisou. Por isso a TRAVA:
// antes de apagar qualquer slide, confere (1) se o B1 é o mês anterior ao de
// hoje e (2) se o export da controladoria já trouxe o realizado desse mês.
// Falhou = erro vermelho e o deck fica como estava.

/** ▶ Todo mês: gera o deck inteiro no deck fixo (com a trava do mês). */
function gerarApresentacaoPropriedades() {
  if (!_propConferirProjeto_()) return;
  _travaMesPropriedades_(true);
  return _gerarApresentacaoCompleta_();
}

/** Só para REGERAR um mês antigo de propósito: usa o CONFIG!B1 sem comparar com o calendário (o realizado do mês continua exigido). */
function gerarApresentacaoMesDoConfig() {
  if (!_propConferirProjeto_()) return;
  _travaMesPropriedades_(false);
  return _gerarApresentacaoCompleta_();
}

/** Confere o mês e o financeiro sem gerar nada (rodar antes de gerar). */
function conferirMesPropriedades() {
  const r = _conferirMesPropriedades_(true);
  r.itens.forEach(t => Logger.log(t));
  Logger.log(r.ok ? '✓ Pode gerar ' + r.ref.nome + '/' + r.ref.ano + '.'
                  : '✗ Ainda não: corrija o que está com ✗ acima.');
  return r.ok;
}

// Devolve { ok, ref, itens: [linhas do log] } — sem lançar, para o
// conferirMesPropriedades mostrar tudo de uma vez.
function _conferirMesPropriedades_(comCalendario) {
  const NOMES = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO',
                 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
  const ref = obterMesReferencia_();
  const itens = [];
  let ok = true;

  // 1) O mês veio mesmo do CONFIG!B1 (e não da reserva/calendário)?
  if (ref.fonte !== 'CONFIG!B1') {
    ok = false;
    itens.push('✗ CONFIG!B1 da PLANILHA PROPRIEDADES não tem um mês legível (usando ' + ref.fonte + ').');
  }

  // 2) É o mês anterior ao de hoje? (horário de Brasília)
  if (comCalendario) {
    const hoje = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM').split('-').map(Number);
    let anoEsp = hoje[0], idxEsp = hoje[1] - 2;          // mês anterior, 0-based
    if (idxEsp < 0) { idxEsp = 11; anoEsp--; }
    if (ref.index !== idxEsp || ref.ano !== anoEsp) {
      ok = false;
      itens.push('✗ CONFIG!B1 está ' + ref.nome + '/' + ref.ano + ', mas o mês a apresentar agora é ' +
                 NOMES[idxEsp] + '/' + anoEsp + '. Troque o B1 (ou, para regerar um mês antigo de ' +
                 'propósito, use gerarApresentacaoMesDoConfig).');
    } else {
      itens.push('✓ Mês: ' + ref.nome + '/' + ref.ano + ' (CONFIG!B1 = mês anterior ao de hoje).');
    }
  } else {
    itens.push('• Mês: ' + ref.nome + '/' + ref.ano + ' (CONFIG!B1, sem comparar com o calendário).');
  }

  // 3) O export da controladoria já trouxe o REALIZADO do mês? Linha 06
  //    (Despesas Operacionais) da aba RITMO, coluna Realizado do mês.
  let realMes = null, erroLeitura = '';
  try {
    const mapa = _dreLerAba_(DRE_PROP_ABA_RITMO);
    const raiz = mapa && (mapa['06'] || mapa['6']);
    realMes = raiz ? raiz[2 * ref.index + 1] : null;
  } catch (e) {
    erroLeitura = e.message;
  }
  if (erroLeitura) {
    ok = false;
    itens.push('✗ Financeiro: não consegui ler a aba ' + DRE_PROP_ABA_RITMO + ' (' + erroLeitura + ').');
  } else if (realMes == null || realMes === 0 || isNaN(realMes)) {
    ok = false;
    itens.push('✗ Financeiro: a aba ' + DRE_PROP_ABA_RITMO + ' não tem o realizado de ' + ref.nome +
               ' (linha 06). Salve o Propriedades-<Mês>-<Ano>.csv na pasta da PLANILHA PROPRIEDADES ' +
               'e rode 📥 Importar export da controladoria (CSV).');
  } else {
    itens.push('✓ Financeiro: realizado de ' + ref.nome + ' na aba ' + DRE_PROP_ABA_RITMO +
               ' (Despesas Operacionais ' + _milhar_(Math.abs(realMes)) + ').');
  }

  return { ok: ok, ref: ref, itens: itens };
}

function _travaMesPropriedades_(comCalendario) {
  const r = _conferirMesPropriedades_(comCalendario);
  r.itens.forEach(t => Logger.log(t));
  if (!r.ok) {
    throw new Error('Deck NÃO gerado (nada foi apagado): ' +
                    r.itens.filter(t => t.indexOf('✗') === 0).map(t => t.slice(2)).join(' | '));
  }
}

function _gerarApresentacaoCompleta_() {
  Logger.log('▶ Apresentação Mensal de Propriedades — portfólio');

  // A ORDEM DO DECK não é a destes passos: é a de _estruturaDeck_()
  // (24_OrdemDeck.gs), aplicada no último passo. Aqui só importa gerar tudo.
  const passos = [
    // Sobras da estrutura antiga (capa e fotos da seção 06; Demora Crônica,
    // Torre e DRE de Manutenção, retirados em 10/11/2026).
    { nome: 'Limpar sobras',                 fn: () => {
        _ordemLimparSobras_();
        const deck = getDeckMensal_();
        [TAG_DEMORA_CRONICA, TAG_TORRE_MANUTENCAO, TAG_DRE_MANUTENCAO].forEach(t => _slideLimpar_(deck, t));
      } },
    { nome: 'Capa',                          fn: gerarSlideCapa },
    { nome: 'Capas de Seção',                fn: gerarCapasSecoes },
    { nome: 'Dashboard Operacional',         fn: gerarSlideIndicadoresGerais },
    { nome: 'DRE de Propriedades',           fn: gerarSlideDREPropriedades },
    { nome: 'Bridge de Manutenção (Tabela)',  fn: gerarSlideBridgeManutencao },
    { nome: 'Bridge de Manutenção (Gráfico)', fn: gerarSlideBridgeManutencaoGrafico },
    { nome: 'Farol de Metas',                fn: gerarSlidesMetas },
    { nome: 'Preventivas',                   fn: gerarSlidePreventivas },
    { nome: 'Corretivas',                    fn: gerarSlideCorretivas },
    { nome: 'Backlog',                       fn: gerarSlideBacklog },
    { nome: 'Backlog Emergencial - Detalhe', fn: gerarSlideBacklogEmergencialDetalhe },
    { nome: 'Chamados Pendentes (Backlog)',  fn: gerarSlideChamadosPendentes },
    { nome: 'Backlog de Clientes',           fn: gerarSlideBacklogClientesProperties },
    { nome: 'Gestão de Contratações',        fn: gerarSlideContratacoes },
    { nome: 'Recebimento de Obras e Análise de Projetos', fn: gerarSlideRecebimentoObras },
    { nome: 'Monitoramento de Pendências',   fn: gerarSlidePendenciasVistorias },
    { nome: 'Fotos (03, 04, 05)',            fn: gerarSlidesFotos },
    { nome: 'Encerramento',                  fn: gerarSlideEncerramento },
    { nome: 'Ordenar o deck',                fn: ordenarDeck }
  ];

  return _rodarPassos_(passos);
}

// Deck fixo + cópia à mão, igual aos Megas (08/12/2026): gera SEMPRE no deck fixo
// ("Propriedades - Apresentação 2026", DECK_PROPRIEDADES_ID) e o Guilherme copia
// para 04 - Apresentação de resultados Megas/2026/PROPRIEDADES/. Saíram as funções
// que geravam direto na cópia do mês (gerarApresentacaoNoDeckDoMes,
// retirarSlidesRetiradosDoDeckDoMes, gerarCapasNoDeckDoMes, ordenarDeckDoMes) e os
// apelidos gerarTodosOsSlides / rodarTodosOsSlides: deixavam o deck fixo com meses
// misturados e poluíam o seletor de funções.

// Roda cada passo isolado: slide que falha registra o erro e não derruba os
// outros — um deck parcial é mais útil que um deck que não abriu.
function _rodarPassos_(passos) {
  if (!passos.length) {
    Logger.log('  Nenhum slide no pipeline.');
    return [];
  }
  const erros = [];
  passos.forEach(p => {
    try {
      const antes = _passoFotoDeck_();
      p.fn();
      _passoGravarDeck_(p.nome);   // grava no Slides ANTES do próximo passo (ver abaixo)
      _passoNoLugar_(antes, p.nome);
      Logger.log('  ✓ ' + p.nome);
    } catch (e) {
      erros.push(p.nome + ': ' + e.message);
      Logger.log('  ✗ ' + p.nome + ' — ' + e.message);
    }
  });
  // O último passo pode ter deixado movimentos pendentes (_passoNoLugar_ reabre o deck).
  try { _passoGravarDeck_('gravação final'); } catch (e) {
    erros.push('gravação final: ' + e.message);
    Logger.log('  ✗ gravação final — ' + e.message);
  }
  if (erros.length) Logger.log('  ' + erros.length + ' slide(s) com erro.');
  return erros;
}

// GRAVAR O DECK A CADA PASSO (16/11/2026). O Apps Script enfileira as alterações
// do Slides e só as envia no fim da execução. O deck de outubro tem ~52 slides
// (só o Backlog de Clientes são 15 páginas): o envio final único estourava com
// "Service unavailable: Slides" e NADA era gravado — o log mostrava todos os
// passos ✓ e o deck ficava igual ao de antes. saveAndClose() envia o que o passo
// montou; o deck é reaberto no próximo getDeckMensal_(), já enxergando os slides
// novos (o mesmo problema da troca no lugar, ver _deckAbertos_ em 01_Config.gs).
// Tenta 3 vezes: "Service unavailable" costuma ser passageiro.
function _passoGravarDeck_(nome) {
  const id = _deckAlvoId_ || DECK_PROPRIEDADES_ID;
  const deck = _deckAbertos_[id];
  if (!deck || typeof deck.saveAndClose !== 'function') return;
  let ultimo = null;
  for (let t = 1; t <= 3; t++) {
    try {
      deck.saveAndClose();
      delete _deckAbertos_[id];
      return;
    } catch (e) {
      ultimo = e;
      Logger.log('    ↻ ' + nome + ': o Slides não gravou (' + e.message + '), tentativa ' + t + '/3.');
      if (typeof Utilities !== 'undefined' && Utilities.sleep) Utilities.sleep(4000 * t);
    }
  }
  throw new Error('o Slides não gravou este passo depois de 3 tentativas (' + ultimo.message +
                  '). Rode de novo só este slide (menu ⚡ Slide Avulso).');
}

// TROCA NO MESMO LUGAR. Cada gerador apaga os slides da rodada anterior pela
// tag e cria os novos com appendSlide — no FIM do deck. No modelo isso não
// importava; na cópia do mês, cuja ordem é montada à mão, jogaria Dashboard,
// Preventivas etc. para depois do encerramento. Aqui, depois de cada passo,
// os slides novos vão para a posição do primeiro que foi apagado.
// Só age no caso "apagou e recriou no fim": quem já se posiciona sozinho
// (capa, capas de seção, DRE/Bridge, Pendências) não fica no fim e é deixado
// como está; slide que não existia antes (1ª geração) fica no fim.
function _passoFotoDeck_() {
  try { return getDeckMensal_().getSlides().map(s => s.getObjectId()); } catch (e) { return null; }
}

function _passoNoLugar_(antes, nome) {
  if (!antes) return;
  try {
    const slides = getDeckMensal_().getSlides();
    const ids = slides.map(s => s.getObjectId());
    const eraAntes = {}, eAgora = {};
    antes.forEach(id => { eraAntes[id] = true; });
    ids.forEach(id => { eAgora[id] = true; });
    let lugar = -1;
    for (let i = 0; i < antes.length && lugar < 0; i++) if (!eAgora[antes[i]]) lugar = i;
    const novos = [];
    ids.forEach((id, i) => { if (!eraAntes[id]) novos.push(i); });
    if (lugar < 0 || !novos.length) return;
    const ultimo = novos[novos.length - 1];
    if (ultimo !== ids.length - 1 || ultimo - novos[0] !== novos.length - 1) return;   // não estão juntos no fim
    if (lugar >= novos[0]) return;                                                     // já estão no lugar
    // Slide.move(i) conta na ordem ANTES de mover; os novos estão todos depois de lugar + k.
    novos.forEach((i, k) => slides[i].move(lugar + k));
    Logger.log('    ↳ ' + nome + ': ' + novos.length + ' slide(s) no lugar dos antigos (a partir do ' + (lugar + 1) + 'º).');
  } catch (e) {
    Logger.log('    ↳ ' + nome + ': ficou no fim do deck (' + e.message + ').');
  }
}


