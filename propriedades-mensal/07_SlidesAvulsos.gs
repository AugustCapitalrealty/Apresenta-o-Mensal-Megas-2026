/**
 * ARQUIVO: 07_SlidesAvulsos.gs
 * Pontos de entrada de UM slide (ou de um grupo pequeno), para refazer só ele
 * no deck fixo. Saíram do 00_Main.gs em 08/12/2026 para o seletor de funções
 * do editor ficar curto: o seletor só lista as funções do ARQUIVO ABERTO, então
 * no 00_Main.gs aparece só o que se usa todo mês (gerar, conferir o mês).
 * Continuam no menu 🏢 Propriedades 2026 › ⚡ Slide Avulso do Slides.
 *
 * Não passam pela trava do mês (_travaMesPropriedades_): servem para retocar um
 * slide, e o log de cada um já diz o mês (ref MÊS/ANO).
 */

// Só as tabelas, para reprocessar sem mexer no resto do deck. Cada bloco
// substitui apenas os próprios slides (tag na nota), então rodar este ou o
// completo dá no mesmo para essas duas seções.
function gerarTabelasPropriedades() {
  Logger.log('▶ Tabelas de Propriedades (portfólio)');
  return _rodarPassos_([
    { nome: 'Recebimento de Obras', fn: gerarSlideRecebimentoObras },
    { nome: 'Gestão de Contratações', fn: gerarSlideContratacoes }
  ]);
}

// ==========================================
// PONTOS DE ENTRADA — SLIDES AVULSOS
// ==========================================
function gerarSoCapas() {
  return _rodarPassos_([
    { nome: 'Capa',           fn: gerarSlideCapa },
    { nome: 'Capas de Seção', fn: gerarCapasSecoes },
    { nome: 'Encerramento',   fn: gerarSlideEncerramento }
  ]);
}
function gerarSoDashboard()           { return _rodarPassos_([{ nome: 'Dashboard Operacional',          fn: gerarSlideIndicadoresGerais }]); }
function gerarSoPreventivas()         { return _rodarPassos_([{ nome: 'Preventivas',                   fn: gerarSlidePreventivas }]); }
function gerarSoCorretivas()          { return _rodarPassos_([{ nome: 'Corretivas',                    fn: gerarSlideCorretivas }]); }
function gerarSoBacklog()             { return _rodarPassos_([{ nome: 'Backlog',                       fn: gerarSlideBacklog }]); }
function gerarSoBacklogEmergencial()  { return _rodarPassos_([{ nome: 'Backlog Emergencial - Detalhe', fn: gerarSlideBacklogEmergencialDetalhe }]); }
function gerarSoChamadosPendentes()   { return _rodarPassos_([{ nome: 'Chamados Pendentes (Backlog)',  fn: gerarSlideChamadosPendentes }]); }
function gerarSoBacklogClientes()     { return _rodarPassos_([{ nome: 'Backlog de Clientes',           fn: gerarSlideBacklogClientesProperties }]); }
function gerarSoRecebimentoObras()    { return _rodarPassos_([{ nome: 'Recebimento de Obras',          fn: gerarSlideRecebimentoObras }]); }
function gerarSoContratacoes()        { return _rodarPassos_([{ nome: 'Gestão de Contratações',        fn: gerarSlideContratacoes }]); }
function gerarSoTorreManutencao()     { return _rodarPassos_([{ nome: 'Torre de Manutenção',           fn: gerarSlideTorreManutencao }]); }
function gerarSoPendencias()          { return _rodarPassos_([{ nome: 'Monitoramento de Pendências',   fn: gerarSlidePendenciasVistorias }]); }
function gerarSoDREPropriedades()     { return _rodarPassos_([{ nome: 'DRE de Propriedades',            fn: gerarSlideDREPropriedades }]); }
function gerarSoDREManutencao()       { return _rodarPassos_([{ nome: 'DRE de Manutenção',              fn: gerarSlideDREManutencao }]); }
function gerarSoBridgeManutencao()    { return _rodarPassos_([{ nome: 'Bridge de Manutenção (Tabela)',  fn: gerarSlideBridgeManutencao }]); }
function gerarSoBridgeGrafico()       { return _rodarPassos_([{ nome: 'Bridge de Manutenção (Gráfico)', fn: gerarSlideBridgeManutencaoGrafico }]); }
function gerarSoMetas()               { return _rodarPassos_([{ nome: 'Farol de Metas',                 fn: gerarSlidesMetas }]); }
