/**
 * ARQUIVO: 00_Main.gs
 * SEÇÃO:   NÚCLEO — Orquestrador Principal
 * DESCRIÇÃO: Pipeline de geração dos Megas (Curitiba, Itajaí, Esteio),
 *            menu interativo, matriz de integridade e controle de execução.
 */
// ==========================================
// FUNÇÃO INTERATIVA PARA ESCOLHER O EMPREENDIMENTO
// ==========================================
/**
 * Abre um diálogo na planilha ou slide para escolher qual empreendimento gerar.
 * Se executada diretamente pelo editor de scripts, exibe as opções no log e executa a escolha.
 */
function escolherEmpreendimentoEGerar() {
  let ui = null;
  try { ui = SpreadsheetApp.getUi(); } catch (e) {}
  if (!ui) {
    try { ui = SlidesApp.getUi(); } catch (e) {}
  }

  if (ui) {
    const resposta = ui.prompt(
      '📊 Capital Realty — Gerador de Apresentação',
      'Escolha o empreendimento que deseja gerar:\n\n' +
      '1 - Mega Curitiba\n' +
      '2 - Mega Itajaí\n' +
      '3 - Mega Esteio\n' +
      '4 - Todos os Megas (Curitiba, Itajaí e Esteio)\n\n' +
      'Digite o número (1, 2, 3 ou 4):',
      ui.ButtonSet.OK_CANCEL
    );

    if (resposta.getSelectedButton() !== ui.Button.OK) {
      ui.alert('Operação cancelada.');
      return;
    }

    const escolha = resposta.getResponseText().trim();
    if (escolha === '1') {
      gerarCuritiba();
      ui.alert('✓ Apresentação de Mega Curitiba gerada com sucesso!');
    } else if (escolha === '2') {
      gerarItajai();
      ui.alert('✓ Apresentação de Mega Itajaí gerada com sucesso!');
    } else if (escolha === '3') {
      gerarEsteio();
      ui.alert('✓ Apresentação de Mega Esteio gerada com sucesso!');
    } else if (escolha === '4') {
      gerarTodas();
      ui.alert('✓ Apresentações de todos os Megas geradas com sucesso!');
    } else {
      ui.alert('Opção inválida: "' + escolha + '". Digite 1, 2, 3 ou 4.');
    }
  } else {
    Logger.log('====================================================');
    Logger.log('SELEÇÃO DE EMPREENDIMENTO:');
    Logger.log('Para escolher diretamente pelo editor de código, execute:');
    Logger.log('▸ gerarCuritiba()   ou regerarCuritiba()');
    Logger.log('▸ gerarItajai()     ou regerarItajai()');
    Logger.log('▸ gerarEsteio()     ou regerarEsteio()');
    Logger.log('▸ gerarTodas()      ou regerarTodas()');
    Logger.log('====================================================');
    gerarCuritiba();
  }
}

// Menu nativo na barra superior do Google Sheets / Google Slides
function onOpen() {
  let ui = null;
  try { ui = SpreadsheetApp.getUi(); } catch (e) {}
  if (!ui) {
    try { ui = SlidesApp.getUi(); } catch (e) {}
  }
  if (!ui) return;

  ui.createMenu('📊 Capital Realty')
    .addItem('🎯 Escolher Empreendimento e Gerar...', 'escolherEmpreendimentoEGerar')
    .addSeparator()
    .addSubMenu(ui.createMenu('▶ Gerar Apresentação Completa')
      .addItem('Mega Curitiba', 'gerarCuritiba')
      .addItem('Mega Itajaí', 'gerarItajai')
      .addItem('Mega Esteio', 'gerarEsteio')
      .addItem('Todos os Megas', 'gerarTodas'))
    .addSubMenu(ui.createMenu('🔄 Regerar (Limpar e Recriar)')
      .addItem('Mega Curitiba', 'regerarCuritiba')
      .addItem('Mega Itajaí', 'regerarItajai')
      .addItem('Mega Esteio', 'regerarEsteio')
      .addItem('Todos os Megas', 'regerarTodas'))
    .addSeparator()
    .addSubMenu(ui.createMenu('⚡ Slide Avulso — Mega Curitiba')
      .addItem('Dashboard', 'gerarSoDashboardCuritiba')
      .addItem('Preventivas', 'gerarSoPreventivasCuritiba')
      .addItem('Corretivas', 'gerarSoCorretivasCuritiba')
      .addItem('Backlog Facilities', 'gerarSoBacklogFacilitiesCuritiba')
      .addItem('Chamados Pendentes', 'gerarSoBacklogPendentesCuritiba')
      .addItem('Acesso e Segurança', 'gerarSoAcessoSegurancaCuritiba')
      .addItem('Custo M²', 'gerarSoCustoM2Curitiba'))
    .addSubMenu(ui.createMenu('⚡ Slide Avulso — Mega Itajaí')
      .addItem('Dashboard', 'gerarSoDashboardItajai')
      .addItem('Preventivas', 'gerarSoPreventivasItajai')
      .addItem('Corretivas', 'gerarSoCorretivasItajai')
      .addItem('Backlog Facilities', 'gerarSoBacklogFacilitiesItajai')
      .addItem('Chamados Pendentes', 'gerarSoBacklogPendentesItajai')
      .addItem('Acesso e Segurança', 'gerarSoAcessoSegurancaItajai')
      .addItem('Custo M²', 'gerarSoCustoM2Itajai'))
    .addSubMenu(ui.createMenu('⚡ Slide Avulso — Mega Esteio')
      .addItem('Dashboard', 'gerarSoDashboardEsteio')
      .addItem('Preventivas', 'gerarSoPreventivasEsteio')
      .addItem('Corretivas', 'gerarSoCorretivasEsteio')
      .addItem('Backlog Facilities', 'gerarSoBacklogFacilitiesEsteio')
      .addItem('Chamados Pendentes', 'gerarSoBacklogPendentesEsteio')
      .addItem('Acesso e Segurança', 'gerarSoAcessoSegurancaEsteio')
      .addItem('Custo M²', 'gerarSoCustoM2Esteio'))
    .addSeparator()
    .addSubMenu(ui.createMenu('🔍 Diagnósticos & Auditoria')
      .addItem('Conferir 22 arquivos no editor', 'diagnosticarArquivos')
      .addItem('Diagnosticar Backlog (Estoque × Fluxo)', 'diagnosticarBacklog')
      .addItem('Check de Consistência (Slide Descartável)', 'gerarSlideCheckConsistencia'))
    .addToUi();
}


// ==========================================
// PONTOS DE ENTRADA — POR CIDADE
// ==========================================
function gerarCuritiba()     { setProjetoAtivo('CURITIBA'); gerarApresentacaoCompleta_();   }
function gerarItajai()       { setProjetoAtivo('ITAJAI');   gerarApresentacaoCompleta_();   }
function gerarEsteio()       { setProjetoAtivo('ESTEIO');   gerarApresentacaoCompleta_();   }

// Nomes alternativos amigáveis:
function gerarMegaCuritiba() { gerarCuritiba(); }
function gerarMegaItajai()   { gerarItajai(); }
function gerarMegaEsteio()   { gerarEsteio(); }

function regerarCuritiba()     { setProjetoAtivo('CURITIBA'); regerarApresentacaoCompleta_(); }
function regerarItajai()       { setProjetoAtivo('ITAJAI');   regerarApresentacaoCompleta_(); }
function regerarEsteio()       { setProjetoAtivo('ESTEIO');   regerarApresentacaoCompleta_(); }

function regerarMegaCuritiba() { regerarCuritiba(); }
function regerarMegaItajai()   { regerarItajai(); }
function regerarMegaEsteio()   { regerarEsteio(); }

// Mesma apresentação + o slide de CHECK DE CONSISTÊNCIA no final (confere
// se os números que aparecem em mais de um slide batem entre si). O check
// é DESCARTÁVEL: nasce marcado pra ser apagado antes de apresentar, por
// isso não entra em gerarApresentacaoCompleta_ — quem quiser conferir usa
// estas entradas. Ver Slide_CheckConsistencia.gs.
function regerarCuritibaComCheck() { setProjetoAtivo('CURITIBA'); regerarApresentacaoCompleta_(); gerarSlideCheckConsistencia(); }
function regerarItajaiComCheck()   { setProjetoAtivo('ITAJAI');   regerarApresentacaoCompleta_(); gerarSlideCheckConsistencia(); }
function regerarEsteioComCheck()   { setProjetoAtivo('ESTEIO');   regerarApresentacaoCompleta_(); gerarSlideCheckConsistencia(); }


// ==========================================
// PONTOS DE ENTRADA — TODAS AS CIDADES
// ==========================================
function gerarTodas() {
  const barrados = [];
  ['CURITIBA', 'ITAJAI', 'ESTEIO'].forEach(c => {
    setProjetoAtivo(c);
    try { gerarApresentacaoCompleta_(); }
    catch (e) { barrados.push(e.message); }
  });
  if (barrados.length) throw new Error(barrados.length + ' deck(s) não gerado(s): ' + barrados.join(' | '));
}

function gerarTodosOsMegas() {
  gerarTodas();
}

function regerarTodas() {
  // Um Mega barrado pela trava do financeiro não impede os outros; no fim,
  // erro vermelho listando os que ficaram sem gerar.
  const barrados = [];
  ['CURITIBA', 'ITAJAI', 'ESTEIO'].forEach(c => {
    setProjetoAtivo(c);
    try { regerarApresentacaoCompleta_(); }
    catch (e) { barrados.push(e.message); }
  });
  if (barrados.length) throw new Error(barrados.length + ' deck(s) não gerado(s): ' + barrados.join(' | '));
}

// Diagnóstico (rodar no editor, sem gerar nada): para cada Mega, qual planilha
// do financeiro seria usada e se ela tem o Real do mês de referência.
function diagnosticarFinanceiro() {
  ['CURITIBA', 'ITAJAI', 'ESTEIO'].forEach(c => {
    setProjetoAtivo(c);
    const r = conferirFinanceiroDoMes_();
    Logger.log((r.ok ? '✓ ' : '✗ ') + PROJETOS[c].nome + ' (' + obterMesReferencia_().siglaAno + '): ' + r.msg);
  });
}

function regerarTodosOsMegas() {
  regerarTodas();
}



// ==========================================
// FLUXOS INTERNOS (usam o projeto já setado)
// ==========================================

// ==========================================
// MATRIZ DE DEPENDÊNCIAS DO PROJETO (23 ARQUIVOS)
// ==========================================
const _MEGAS_DEPENDENCIAS_ = [
  ['00_Helpers.gs',           ['criarHeaderPadrao', 'criarCardKPI', 'criarCardPainel', 'formatarNumeroBR', 'padronizarRubrica_', 'formatarReaisM2_', 'desenharGraficoHistorico', '_desenharAreaReservada', '_gUmaLinha_', '_gParagrafo_']],
  ['00_Main.gs',              ['gerarCuritiba', 'gerarItajai', 'gerarEsteio', 'gerarTodas', 'regerarCuritiba', 'regerarItajai', 'regerarEsteio', 'regerarTodas', 'gerarApresentacaoCompleta_']],
  ['01_Config.gs',            ['CR_DESIGN_SYSTEM', 'CORES', 'PROJETOS', 'setProjetoAtivo', 'getProjetoAtivo', 'getDeckAtivo', 'ACESSOS_SPREADSHEET_ID']],
  ['02_Dados.gs',             ['obterMesReferencia_', 'obterDadosDashboard', 'obterDadosPreventivas', 'obterDadosCorretivasV6', 'obterDadosTempo', 'obterDadosFinanceiro', 'obterDadosCustoM2', 'obterDadosBacklogClientesFacilities_', 'obterDadosBacklogClientesProperties_']],
  ['04_Diagnosticos.gs',      ['diagnosticarArquivos', 'diagnosticarBacklog', 'listarColunasBdCorretivas', 'gerarSlideCheckConsistencia']],
  ['05_Suporte.gs',           ['marcarFinalCuritiba', 'registrarHistoricoDados_', 'gerarEmailMensalCuritiba']],
  ['10_Slide_Capas.gs',       ['gerarSlideCapa', 'gerarCapaSecao', 'gerarSlideContraCapa', 'gerarSlideAgenda', '_capaFundo_', '_capaScrim_']],
  ['11_Slide_Destaques.gs',   ['gerarSlideDestaques']],
  ['12_Slide_Dashboard.gs',   ['gerarSlideDashboard']],
  ['13_Slide_Metas.gs',       ['gerarSlidesMetas', 'gerarSlidesMetasGuilherme', 'gerarFarolGuilherme']],
  ['14_Slide_Preventivas.gs', ['gerarSlidePreventivas']],
  ['15_Slide_Corretivas.gs',  ['gerarSlideCorretivas']],
  ['16_Slide_BacklogOperacao.gs', ['gerarSlideChamadosPrioridade', 'gerarSlideBacklogPendentes', 'gerarSlideBacklogEmergencialDetalhe', 'gerarSlideBacklogFacilities']],
  ['17_Slide_BacklogClientes.gs', ['gerarSlideChamadosClientes', 'gerarSlideBacklogClientesDetalhes', 'gerarSlideBacklogClientesFacilities', 'gerarSlideBacklogClientesProperties', 'LOGOS_CLIENTES']],
  ['18_Slide_FotosServicos.gs',   ['gerarSlidesServicosContratados_', 'gerarSlidesServicosInternos_', 'gerarSlideRegistroFotos']],
  ['19_Slide_AcessoSeguranca.gs', ['gerarSlideTempo', 'gerarSoAcessoSegurancaCuritiba', 'gerarSoAcessoSegurancaItajai', 'gerarSoAcessoSegurancaEsteio']],
  ['20_Slide_Financeiro.gs',  ['gerarSlideFinanceiro', 'gerarSlideFinanceiroAnual']],
  ['21_Slide_DREBridge.gs',   ['gerarSlideBridge', 'gerarSlideBridgeGrafico', 'gerarSlideDRE', 'gerarSlideDREComRitmo']],
  ['22_Slide_CustoM2.gs',     ['gerarSlideCustoM2', 'gerarSlideCustoM2Quadrimestre', 'gerarSoCustoM2Curitiba', 'gerarSoCustoM2Itajai', 'gerarSoCustoM2Esteio']],
  ['23_Slide_Utilities.gs',   ['gerarSlideEnergiaSolar', 'gerarSlidesUtilities_', 'gerarSlidesMonitoramentoEsteio_']],
  ['24_Slide_MapaChuvas.gs',  ['gerarSlideMapaChuvas', 'obterMapaChuvas_', 'gerarSoMapaChuvasCuritiba', 'gerarSoMapaChuvasItajai', 'gerarSoMapaChuvasEsteio']],
  ['25_Slide_Documentos.gs',  ['gerarSlideDocumentos']],
  ['26_Slide_Encerramento.gs',['gerarSlideEncerramento']]
];

function _megasConferirProjeto_() {
  const faltando = [];
  _MEGAS_DEPENDENCIAS_.forEach(par => {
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
  Logger.log('⚠ ARQUIVOS OU SÍMBOLOS FALTANDO NO EDITOR');
  Logger.log('======================================================');
  faltando.forEach(f => Logger.log('  · ' + f.arquivo + '  → ' + f.nomes.join(', ')));
  Logger.log('');
  Logger.log('Verifique se todos os arquivos foram salvos corretamente.');
  return false;
}


function gerarApresentacaoCompleta_() {
  if (!_megasConferirProjeto_()) return;
  _travaFinanceiro_();
  const projeto = getProjetoAtivo();
  Logger.log('▶ Gerando apresentação de ' + projeto.nome);

  // Ordem oficial da apresentação (espelha o relatório manual):
  // capas de seção e slides de fotos são gerados entre os slides de dados.
  const passos = [
    { nome: 'Capa',                                fn: gerarSlideCapa },
    { nome: 'Destaques do Período',                fn: gerarSlideDestaques },
    { nome: 'Dashboard',                           fn: gerarSlideDashboard },
    { nome: 'Metas',                               fn: gerarSlidesMetas },
    { nome: 'Capa Seção - Manutenção Preventiva',  fn: () => gerarCapaSecao('MANUTENÇÃO', 'PREVENTIVA', 'PREVENTIVA') },
    { nome: 'Preventivas',                         fn: gerarSlidePreventivas },
    { nome: 'Capa Seção - Manutenção Corretiva',   fn: () => gerarCapaSecao('MANUTENÇÃO', 'CORRETIVA', 'CORRETIVA') },
    { nome: 'Corretivas',                          fn: gerarSlideCorretivas },
    { nome: 'Chamados por Prioridade',             fn: gerarSlideChamadosPrioridade },
    { nome: 'Chamados de Clientes',                fn: gerarSlideChamadosClientes },
    { nome: 'Backlog Emergencial — Detalhe',       fn: gerarSlideBacklogEmergencialDetalhe },
    { nome: 'Backlog de Clientes — Detalhe',       fn: gerarSlideBacklogClientesDetalhes },
    { nome: 'Backlog de Clientes — Facilities',    fn: gerarSlideBacklogClientesFacilities },
    { nome: 'Backlog de Clientes — Properties',    fn: gerarSlideBacklogClientesProperties },
    { nome: 'Chamados Pendentes (Backlog)',        fn: gerarSlideBacklogPendentes },
    { nome: 'Backlog Facilities',                  fn: gerarSlideBacklogFacilities },
    { nome: 'Capa Seção - Serviços Contratados',   fn: () => gerarCapaSecao('SERVIÇOS', 'CONTRATADOS', 'CONTRATADOS') },
    { nome: 'Fotos - Serviços Contratados',        fn: gerarSlidesServicosContratados_ },
    { nome: 'Capa Seção - Serviços Internos',      fn: () => gerarCapaSecao('SERVIÇOS', 'INTERNOS', 'INTERNOS') },
    { nome: 'Fotos - Serviços Internos',           fn: gerarSlidesServicosInternos_ },
    { nome: 'Capa Seção - Complementos',           fn: () => gerarCapaSecao('SERVIÇOS', 'COMPLEMENTARES', 'COMPLEMENTOS') },
    { nome: 'Fotos - Complementos',                fn: gerarSlidesComplementos_ },
    { nome: 'Capa Seção - Segurança Patrimonial',  fn: () => gerarCapaSecao('SEGURANÇA', 'PATRIMONIAL', 'PATRIMONIAL') },
    { nome: 'Acesso e Segurança',                  fn: gerarSlideTempo },
    { nome: 'Fotos - Serviços Segurança',          fn: () => gerarSlideRegistroFotos('SERVIÇOS SEGURANÇA') },
    { nome: 'Capa Seção - Resultado Operacional',  fn: () => gerarCapaSecao('RESULTADO', 'OPERACIONAL', 'OPERACIONAL') },
    { nome: 'Financeiro Mensal',                   fn: gerarSlideFinanceiro },
    { nome: 'Bridge Variação',                     fn: gerarSlideBridge },
    { nome: 'Bridge Gráfico',                      fn: gerarSlideBridgeGrafico },
    { nome: 'Financeiro Anual',                    fn: gerarSlideFinanceiroAnual },
    // DRE (aba FINANCEIRO BRIDGE) — Mês + Acumulado sempre pelo Realizado; a
    // projeção anual (3º bloco) pelo Ritmo atual (projeção run-rate). Só essa
    // página entra na apresentação (a versão "Realizado + Orçado" continua
    // disponível via gerarSlideDRE(), avulsa, se precisar).
    { nome: 'DRE — Realizado + Ritmo',             fn: gerarSlideDREComRitmo },
    { nome: 'Custo M²',                            fn: gerarSlideCustoM2 },
    // Mega Curitiba tem projeto de geração própria (Energia Solar), por isso
    // usa a capa "Utilities/Geração e Consumo"; Itajaí e Esteio acompanham
    // consumo/gasto (sem geração própria), então entram com a capa mais
    // genérica de Gestão Sustentável (mesma seção, foto e título diferentes).
    { nome: 'Capa Seção - Utilities/Sustentabilidade', fn: () => {
        if (getProjetoAtivo().nome === 'Mega Curitiba') {
          gerarCapaSecao('UTILITIES', 'GERAÇÃO E CONSUMO', 'UTILITIES');
        } else {
          gerarCapaSecao('GESTÃO', 'SUSTENTÁVEL', 'SUSTENTAVEL');
        }
      } },
    // Curitiba tem projeto de Energia Solar próprio; Itajaí e Esteio usam a
    // aba UTILITIES (consumo/gasto de energia e água) — ver Slide_Utilities.gs.
    { nome: 'Energia Solar / Utilities',           fn: () => {
        if (getProjetoAtivo().nome === 'Mega Curitiba') gerarSlideEnergiaSolar();
        else gerarSlidesUtilities_();
      } },
    // Monitoramento Pluviométrico e Canal de Drenagem — só Mega Esteio (aba
    // de contenção de cheias própria daquele empreendimento).
    { nome: 'Monitoramento Pluviométrico',         fn: () => {
        if (getProjetoAtivo().nome === 'Mega Esteio') gerarSlidesMonitoramentoEsteio_();
      } },
    // Mapa de Chuvas — os três Megas (Open-Meteo). Ver 24_Slide_MapaChuvas.gs.
    { nome: 'Mapa de Chuvas',                      fn: gerarSlideMapaChuvas },
    { nome: 'Capa Seção - Documentação',           fn: () => gerarCapaSecao('DOCUMENTAÇÃO', 'LEGAL', 'DOCUMENTACAO') },
    { nome: 'Documentação Legal',                  fn: gerarSlideDocumentos },
    { nome: 'Encerramento',                        fn: gerarSlideEncerramento }
  ];

  const erros = [];
  passos.forEach(p => {
    try {
      Logger.log('  → ' + p.nome);
      p.fn();
    } catch (e) {
      erros.push(p.nome + ': ' + e.message);
      Logger.log('    ✗ ERRO: ' + e.message);
    }
    // Grava no Drive ao fim de CADA passo (ver _salvarDeck_).
    if (!_salvarDeck_()) erros.push(p.nome + ': falha ao gravar o deck (Service unavailable: Slides)');
  });

  Logger.log('✔ ' + projeto.nome + ' — ' + (erros.length ? erros.length + ' erro(s).' : 'Sem erros.'));
  if (erros.length) Logger.log(erros.join('\n'));

  // Versionamento automático no Drive DESLIGADO a pedido do usuário — sem a
  // Drive API habilitada no editor ele só gerava um log de aviso a cada
  // geração, sem nenhum efeito. A função continua em Suporte_Historico.gs
  // (registrarRevisaoAutomatica_) e as versões SOB DEMANDA (marcarFinalCuritiba
  // / marcarFinalItajai / marcarFinalEsteio) continuam funcionando normalmente
  // — só o registro automático de toda execução foi removido do pipeline.

  // NÃO gravamos mais o histórico numérico automático: os dados podiam sair
  // errados. O histórico agora é mantido manualmente na planilha validada
  // (HISTORICO_VALIDADO_ID, em 01_Config.gs). Ver Suporte_RegistroDados.gs.
}

// Grava as alterações pendentes do Slides (saveAndClose) com até 3 tentativas.
//
// Por quê: o SlidesApp acumula TODAS as alterações da execução e só grava no
// fim. Numa geração completa (~50 slides, centenas de shapes) essa gravação
// final única estourava com "Service unavailable: Slides" e a execução INTEIRA
// se perdia (03/11/2026: log "Sem erros", deck continuou vazio no Drive).
// Gravando ao fim de cada passo, cada lote é pequeno e, se algo falhar, o que
// já foi feito fica salvo. É seguro porque todo slide abre o deck de novo via
// getDeckAtivo() (nenhum código guarda o objeto Presentation entre passos).
function _salvarDeck_() {
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try {
      getDeckAtivo().saveAndClose();
      return true;
    } catch (e) {
      Logger.log('    ⚠ Gravação do deck falhou (tentativa ' + tentativa + '/3): ' + e.message);
      Utilities.sleep(3000 * tentativa);
    }
  }
  return false;
}

// Retorna quantos slides o deck tinha ANTES de limpar (0 = deck vazio).
function limparApresentacao_() {
  const deck = getDeckAtivo();
  const slides = deck.getSlides();
  for (let i = slides.length - 1; i >= 1; i--) slides[i].remove();
  Logger.log('  Apresentação limpa (' + Math.max(slides.length - 1, 0) + ' slides removidos' +
             (slides.length ? '' : ' — deck estava vazio') + ').');
  _salvarDeck_();
  return slides.length;
}

function regerarApresentacaoCompleta_() {
  if (!_megasConferirProjeto_()) return;
  _travaFinanceiro_();   // antes de limpar: se o financeiro do mês faltar, o deck atual fica intacto
  const tinhaCapaAntiga = limparApresentacao_() > 0;
  gerarApresentacaoCompleta_();

  // Deck começou vazio → não existe capa antiga; o slide 1 já é a capa NOVA.
  // (03/11/2026: sem este teste a capa recém-gerada era apagada.)
  if (!tinhaCapaAntiga) {
    Logger.log('  Deck começou vazio — nenhuma capa antiga para remover.');
    return;
  }

  // A capa agora é GERADA (gerarSlideCapa), então o primeiro slide antigo
  // que limparApresentacao_ preservou fica obsoleto — remove se sobrou.
  //
  // Por que isto tem try/catch (e um retry) e nada mais no pipeline tinha
  // até aqui: TODOS os passos de conteúdo (o array `passos` em
  // gerarApresentacaoCompleta_) já rodam dentro do próprio try/catch deles —
  // um erro ali vira uma linha "✗ ERRO" no log e a geração continua. Este
  // remove() é o ÚNICO ponto do pipeline que ficava DESPROTEGIDO: se a API
  // do Slides der um soluço passageiro bem no fim de uma execução longa
  // (comum depois de centenas de chamadas de insertShape/insertImage —
  // "Service unavailable: Slides"), a apresentação já está 100% pronta e
  // correta, mas o erro sobe sem tratamento e aparece pro usuário como se a
  // geração inteira tivesse falhado. Um retry único depois de uma pausa
  // curta resolve a maioria dos casos (é transitório); se persistir, vira
  // um aviso no Logger — pior cenário é sobrar o slide de capa antigo pra
  // apagar à mão, nunca perda de conteúdo.
  try {
    const slides = getDeckAtivo().getSlides();
    if (slides.length > 1) {
      slides[0].remove();
      Logger.log('  Capa antiga (slide 1) removida — capa gerada assumiu o lugar.');
    }
  } catch (e) {
    try {
      Utilities.sleep(3000);
      const slides = getDeckAtivo().getSlides();
      if (slides.length > 1) {
        slides[0].remove();
        Logger.log('  Capa antiga (slide 1) removida — capa gerada assumiu o lugar (2ª tentativa).');
      }
    } catch (e2) {
      Logger.log('  ⚠ Não foi possível remover a capa antiga (instabilidade da API do Slides: ' + e2.message +
                 '). A apresentação foi gerada normalmente — só apague o slide 1 (capa antiga) à mão, se ele ainda estiver lá.');
    }
  }
  _salvarDeck_();
}


// ==========================================
// SÓ OS SLIDES DE FINANCEIRO
// ==========================================
// Gera, no deck da cidade ativa, apenas o bloco financeiro — na MESMA ordem
// e com as MESMAS funções que gerarApresentacaoCompleta_ usa, pra não haver
// risco de o avulso divergir do que sai na apresentação de verdade.
//
// Serve pra conferir os números depois de mexer na planilha (ou no código)
// sem esperar o deck inteiro: são 6 slides em vez de ~30. Igual aos outros
// pontos de entrada avulsos, ANEXA ao deck atual — não apaga nada e não
// substitui a apresentação; apague os slides gerados quando terminar a
// conferência.
//
// A capa de seção ("RESULTADO OPERACIONAL") fica de fora de propósito: numa
// rodada de conferência ela é só um slide a mais pra apagar depois. Quem
// quiser o bloco completo com capa usa a apresentação completa.
//
// Cada slide roda isolado: se um falhar (aba faltando, instabilidade da API),
// os outros continuam e o erro aparece no resumo do Logger — mesmo
// comportamento do pipeline completo.
function gerarSlidesFinanceiro_() {
  const projeto = getProjetoAtivo();
  Logger.log('▶ FINANCEIRO — ' + projeto.nome);

  const passos = [
    { nome: 'Financeiro Mensal',       fn: gerarSlideFinanceiro },
    { nome: 'Bridge Variação',         fn: gerarSlideBridge },
    { nome: 'Bridge Gráfico',          fn: gerarSlideBridgeGrafico },
    { nome: 'Financeiro Anual',        fn: gerarSlideFinanceiroAnual },
    { nome: 'DRE — Realizado + Ritmo', fn: gerarSlideDREComRitmo },
    { nome: 'Custo M²',                fn: gerarSlideCustoM2 }
  ];

  const erros = [];
  passos.forEach(p => {
    try {
      Logger.log('  → ' + p.nome);
      p.fn();
    } catch (e) {
      erros.push(p.nome + ': ' + e.message);
      Logger.log('    ✗ ERRO: ' + e.message);
    }
  });

  _financeiroConferencia_();

  Logger.log('✔ Financeiro ' + projeto.nome + ' — ' + passos.length + ' slide(s), ' +
             (erros.length ? erros.length + ' erro(s).' : 'sem erros.'));
  if (erros.length) Logger.log(erros.join('\n'));
  return erros;
}

// Resumo dos números que amarram TODOS os slides financeiros entre si: a
// área (divisor de todo R$/m² do deck) e o custo/meta do mês de referência.
// Vale a pena logar porque foi exatamente aqui que apareceram os problemas
// já corrigidos — área lida errado da aba e custo saindo negativo por causa
// do formato contábil. Batendo estes três números, os seis slides fecham.
function _financeiroConferencia_() {
  try {
    const area = obterAreaM2_();
    const cm   = obterDadosCustoM2();
    if (!cm) { Logger.log('  Conferência: sem dados de Custo M² pra conferir.'); return; }

    const fmt = v => (v == null || isNaN(v)) ? '—' : Number(v).toFixed(2).replace('.', ',');
    Logger.log('  Conferência (mês ' + cm.referencia.nomeMesExtenso + '/' + cm.referencia.ano + '):');
    Logger.log('    área      = ' + (area ? Math.round(area).toLocaleString('pt-BR') + ' m²' : '—'));
    Logger.log('    custo m²  = R$ ' + fmt(cm.kpis.custo) + '/m²');
    Logger.log('    meta m²   = R$ ' + fmt(cm.kpis.meta) + '/m²');
    if (cm.kpis.custo != null && cm.kpis.custo < 0) {
      Logger.log('    ⚠ custo NEGATIVO — ' +
                 'o mês tem crédito líquido (estorno/empréstimo) ou o sinal da planilha mudou (ver numeroCelula em 02_Dados.gs).');
    }
    if (!area) {
      Logger.log('    ⚠ sem área: o R$/m² dos slides vai sair omitido. Confira a aba ' +
                 'METRO QUADRADO (linha "TOTAL ÁREA..." e o R$/m² logo abaixo).');
    }
  } catch (e) {
    Logger.log('  Conferência não pôde ser feita: ' + e.message);
  }
}

// Pontos de entrada por cidade — é por eles que se roda no editor do Apps
// Script (o menu suspenso lista só funções sem argumento).