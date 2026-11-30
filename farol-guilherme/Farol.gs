/**
 * FAROL DE METAS — Guilherme August (Planejamento & Gestão) · 2026
 * Deck: "2026 - FAROL DE METAS | GUILHERME AUGUST | PLANEJAMENTO & GESTÃO"
 *
 * atualizarFarolSetembro(): põe o bloco de SETEMBRO/26 no começo do deck. NÃO depende de nenhum slide
 * que já esteja no deck (Guilherme, 16/10: "não quero que dependa disso"): cada slide é DESENHADO aqui.
 * O slide de metas e o cabeçalho seguem o layout dos Megas ("olha como é nos Megas": o mesmo
 * _renderizarSlideMetas_ / criarHeaderPadrao de megas-mensal e propriedades-mensal); os cartões dos
 * slides de cada meta, as medidas e cores do farol de maio (lidas do .pptx exportado em 16/10).
 *
 * Só apaga os slides que ESTE script criou (marca TAG_SETEMBRO na nota, ou os textos da 1ª versão) —
 * rodar de novo refaz o bloco sem duplicar. Nenhum outro slide do deck é tocado.
 * O conteúdo veio do Guilherme em 16/10/2026; pontos e texto das metas, da planilha de metas.
 *
 * gerarProjetosEEntregas() (30/11/2026): tabela dos projetos do ano (aba PROJETOS da planilha de P&G) + entregas
 * da semana, no lugar do antigo "PROJETOS EM ANDAMENTO". Ver a seção no fim do arquivo.
 */
const FAROL_DECK_ID   = '125XfdWiYis2J7nACFLxUVI5f0Tv6Zb85On74Nl2-LZI';
const FAROL_MODELO_ID = '1FmApkSWO_-0ppQ4qewsiarGnEHPmaOIm3aKUX3Y6NAo';   // farol do Wilson (padrão das áreas)
const LOGO_CR_ID      = '1XzLbDtTYUTj0AIMuKUUyALJxC4MxU7z4';              // Capital Realty, positivo

const COR = {
  fundo: '#F6F8FC', verde: '#1E9E62', verdeEsc: '#0B5C34', verdeClaro: '#DEF4E9',
  amarelo: '#E5A417', amareloEsc: '#7A5B00', amareloClaro: '#FDF1D2',
  azul: '#065CA9', azulEsc: '#003D7B', azulClaro: '#E9F0FA', linha: '#E4EAF3',
  texto: '#16213E', corpo: '#46516B', cinza: '#8592AC', cinzaClaro: '#CBD5E4', branco: '#FFFFFF'
};
const TIT = 'Montserrat', CORPO = 'Open Sans';

// Tabela padrão (copiada do Wilson): cores de status das áreas. O verde não aparece no modelo:
// #B6D7A8 é o verde da mesma paleta do #EA9999 ("claro 2" do Google).
const PADRAO_STATUS = { amarelo: '#FFFF00', vermelho: '#EA9999', verde: '#B6D7A8' };
// [nome (prazo), pontos, real mês, status mês, real ano, status ano]
const METAS_SETEMBRO = [
  ['PLATAFORMA DE UTILITIES MEGA CURITIBA\n(NOVEMBRO)', '30', 'NÃO', 'amarelo', 'NÃO', 'amarelo'],
  ['PROGRAMA DE EXCELÊNCIA 2026\n(SETEMBRO)', '25', 'SIM', 'verde', 'SIM', 'verde'],
  ['INTEGRAÇÃO DAS ÁREAS — FACILITIES, FINANCEIRO E JURÍDICO\n(NOVEMBRO)', '25', 'NÃO', 'amarelo', 'NÃO', 'amarelo'],
  ['MELHORIA NA SOLICITAÇÃO E CONTROLE DOS REEMBOLSOS\n(NOVEMBRO)', '20', 'NÃO', 'amarelo', 'NÃO', 'amarelo']
];
const PONTOS_SETEMBRO = '25 PONTOS';   // só a Meta 2 atingida


// Marca na nota dos slides deste bloco: rodar de novo apaga ESTES (e só estes) e refaz.
const TAG_SETEMBRO = '【FAROL_GUILHERME_SET_2026】';
// Textos que só existem nos slides que a 1ª versão do script criou (antes de existir a marca).
const MARCAS_1A_VERSAO = ['FAROL DE METAS - SETEMBRO', '2 visitas recebidas', 'META ATINGIDA', 'PERÍODO DE NÃO APLICABILIDADE',
  'POPs e manuais — pendentes', 'Entrevista com o Financeiro feita', 'Primeiro rascunho feito', 'DEMANDAS DE OUTRAS ÁREAS'];

// Design system dos Megas (= CR_DESIGN_SYSTEM de megas-mensal / propriedades-mensal).
const DS = {
  brandDark: '#151E49', brandMed: '#003D7B', brandLight: '#065CA9', bgSlide: '#F8FAFC', cardBg: '#FFFFFF',
  textMain: '#16213E', textBody: '#46516B', textMuted: '#8592AC', lines: '#E2E8F0',
  accentGreen: '#10B981', accentRed: '#EF4444', logoW: 112, logoH: 32, marginX: 30
};

function atualizarFarolSetembro() {
  const deck = SlidesApp.openById(FAROL_DECK_ID);
  let apagados = 0;
  deck.getSlides().forEach(s => {
    const t = _textoSlide_(s);
    if (_notas_(s).indexOf(TAG_PROJ) >= 0) return;   // de gerarProjetosEEntregas(): não é deste bloco
    if (_notas_(s).indexOf(TAG_SETEMBRO) >= 0 || MARCAS_1A_VERSAO.some(m => t.indexOf(m) >= 0)) { s.remove(); apagados++; }
  });
  if (apagados) Logger.log('Bloco de setembro anterior apagado (' + apagados + ' slides gerados pelo script).');

  let i = 0;
  const novo = () => {
    const s = deck.insertSlide(i++, SlidesApp.PredefinedLayout.BLANK);
    s.getBackground().setSolidFill(DS.bgSlide);
    try { s.getNotesPage().getSpeakerNotesShape().getText().setText(TAG_SETEMBRO); } catch (e) {}
    return s;
  };

  _slideMetas_(novo());
  _meta1_(novo());
  _meta2_(novo());
  _naoAplicabilidade_(novo());
  _meta3_(novo());
  _meta4_(novo());
  // Projetos e entregas saíram deste bloco (30/11/2026): gerarProjetosEEntregas().
  // Demandas de outras áreas também saiu (30/11/2026): vem em gerarProjetosEEntregas(), depois das entregas.
  Logger.log('✓ Bloco de SETEMBRO criado: ' + i + ' slides no começo do deck.');
}

// ==========================================
// SLIDE DE METAS — layout oficial dos Megas
// ==========================================
// Mesmo desenho de _renderizarSlideMetas_ (megas-mensal/13_Slide_Metas e propriedades-mensal/20_Slide_Metas):
// cabeçalho "METAS", faixa com o nome, 11 colunas, status colorido, rodapé com a pontuação e o selo de elegível.
const METAS_PESOS_COL = [114, 54, 76, 62, 46, 68, 66, 44, 68, 66, 44];
const METAS_COR_STATUS = { verde: '#A7E8C0', amarelo: '#FCE49A', vermelho: '#F3A9A9' };
const METAS_PONTOS_ELEGIVEL = 50;

function _slideMetas_(s) {
  _headerMegas_(s, 'METAS', 'Objetivos e Resultados · ANALISTA DE NEGÓCIOS · SETEMBRO 2026');
  const W = 720, H = 405;
  const soma = METAS_PESOS_COL.reduce((a, b) => a + b, 0), totalW = W - 12;
  const larg = METAS_PESOS_COL.map(p => p / soma * totalW), x0 = Math.round((W - totalW) / 2);
  const xs = []; let acc = x0; larg.forEach(w => { xs.push(acc); acc += w; });
  let y = 66;

  _ret_(s, x0, y, totalW, 22, DS.brandMed);
  _t_(s, x0, y, totalW, 22, 'METAS GUILHERME AUGUST PADILHA MARQUES - PLANEJAMENTO & GESTÃO 2026', 11, true, '#FFFFFF', 'C', TIT);
  y += 22;
  ['ANALISTA DE NEGÓCIOS', 'Pontos', 'Direcionador', 'Unidade', 'Sentido', 'Meta Mês', 'Real Mês', 'Status', 'Meta Ac.',
   'Real Ac.', 'Status'].forEach((t, c) => {
    const bg = s.insertShape(SlidesApp.ShapeType.RECTANGLE, xs[c], y, larg[c], 28);
    bg.getFill().setSolidFill(DS.brandDark);
    bg.getBorder().setWeight(1).getLineFill().setSolidFill('#FFFFFF');
    _t_(s, xs[c] + 1, y, larg[c] - 2, 28, t, 7, true, '#FFFFFF', c === 0 ? 'L' : 'C', TIT);
  });
  y += 28;

  const resumoH = 26, resumoY = H - resumoH - 8;
  const n = METAS_SETEMBRO.length;
  const rowH = Math.max(20, Math.min(78, Math.floor((resumoY - 6 - y) / n)));
  let total = 0, acum = 0;
  METAS_SETEMBRO.forEach((m, i) => {
    const ry = y + i * rowH, fundo = i % 2 === 0 ? DS.cardBg : '#F8FAFC';
    const valores = [m[0].replace('\n', ' '), m[1], 'Projetos', 'SIM/NÃO', '=', 'SIM', m[2], null, 'SIM', m[4], null];
    const status = { 7: m[3], 10: m[5] };
    valores.forEach((v, c) => {
      const cell = s.insertShape(SlidesApp.ShapeType.RECTANGLE, xs[c], ry, larg[c], rowH);
      cell.getFill().setSolidFill(status[c] ? METAS_COR_STATUS[status[c]] : fundo);
      cell.getBorder().setWeight(1).getLineFill().setSolidFill(DS.lines);
      if (v == null) return;
      const folga = c === 0 ? 0 : 10;
      _t_(s, xs[c] + 3 - folga, ry, larg[c] - 6 + folga * 2, rowH, v, c === 0 ? 8 : 7.5, c === 0, DS.textMain, c === 0 ? 'L' : 'C');
    });
    total += +m[1];
    if (m[5] === 'verde') acum += +m[1];
  });

  const elegivel = acum >= METAS_PONTOS_ELEGIVEL;
  _ret_(s, x0, resumoY, totalW, resumoH, DS.brandMed);
  const badgeW = 130, badgeH = 18, badgeX = x0 + totalW - badgeW - 10, badgeY = resumoY + (resumoH - badgeH) / 2;
  _t_(s, x0 + 12, resumoY, totalW - badgeW - 36, resumoH, 'PONTUAÇÃO ACUMULADA  •  ' + acum + ' / ' + total +
    ' PONTOS  •  MÍN. ' + METAS_PONTOS_ELEGIVEL + ' P/ ELEGIBILIDADE', 9, true, '#FFFFFF', 'L', TIT);
  _cartao_(s, badgeX, badgeY, badgeW, badgeH, elegivel ? DS.accentGreen : DS.accentRed, false);
  _t_(s, badgeX - 10, badgeY, badgeW + 20, badgeH, elegivel ? '✓ ELEGÍVEL' : '✗ NÃO ELEGÍVEL', 8.5, true, '#FFFFFF', 'C', TIT);
}

// Cabeçalho padrão dos Megas (criarHeaderPadrao): elipse de fundo, barra, título 19 pt, subtítulo, logo e linhas.
function _headerMegas_(s, titulo, subtitulo) {
  const W = 720, mX = DS.marginX;
  const el = s.insertShape(SlidesApp.ShapeType.ELLIPSE, W - 350, -80, 450, 450);
  el.getFill().setSolidFill(DS.brandLight, 0.03); el.getBorder().setTransparent();
  _ret_(s, mX, 13, 5, 36, DS.brandLight);
  _t_(s, mX + 14, 6, W - mX - 200, 30, titulo, 19, true, DS.textMain, 'L', TIT);
  if (subtitulo) _t_(s, mX + 14, 34, W - mX - 200, 18, subtitulo, 9.5, false, DS.textBody, 'L', CORPO);
  try { s.insertImage(DriveApp.getFileById(LOGO_CR_ID).getBlob(), W - mX - DS.logoW, 14, DS.logoW, DS.logoH); }
  catch (e) { Logger.log('Logo indisponível: ' + e.message); }
  _ret_(s, 0, 61.5, W, 1, DS.lines);
  _ret_(s, mX, 60.5, 110, 3, DS.brandLight);
}

function _notas_(s) { try { return s.getNotesPage().getSpeakerNotesShape().getText().asString(); } catch (e) { return ''; } }


// ==========================================
// META 1 · Plataforma de Utilities — Mega Curitiba
// ==========================================
function _meta1_(s) {
  _cabecalho_(s, 'Plataforma de Utilities — Mega Curitiba', ['Meta 1', '30 pontos', 'Direcionador Projetos', 'Prazo 30/11/26']);
  [['EQUIPAMENTOS', 'Entregues', 'Monitorar bombas e quadros elétricos', 'verde'],
   ['CONTRATO', 'Assinado', 'Contrato assinado', 'verde'],
   ['ORÇAMENTOS', '2 de 3', '2 visitas recebidas · falta 1', 'amarelo']].forEach((c, k) => {
    const x = 32 + k * 223.35, verde = c[3] === 'verde';
    _cartao_(s, x, 72, 209.3, 80, verde ? COR.verdeClaro : COR.amareloClaro, false);
    _ret_(s, x, 80, 4, 64, verde ? COR.verde : COR.amarelo);
    _t_(s, x + 16, 82, 187.3, 13, c[0], 7.5, true, COR.cinza);
    _t_(s, x + 16, 97, 187.3, 26, c[1], 17, true, verde ? COR.verdeEsc : COR.amareloEsc, 'L', TIT);
    _t_(s, x + 16, 128, 187.3, 16, c[2], 7.6, false, COR.corpo);
  });
  _cartao_(s, 32, 164, 656, 46, COR.branco, true);
  _ret_(s, 32, 172, 4, 30, COR.azul);
  _t_(s, 52, 170, 616, 34, 'Equipamentos no Mega Curitiba para monitorar as bombas e os quadros elétricos, e contrato ' +
    'assinado. O que falta é fechar os orçamentos de instalação para subir a compra com três propostas:', 10.5, false, COR.corpo);
  [['01', 'Visitas para orçamento', '2 visitas recebidas — aguardando a 3ª.', 'amarelo'],
   ['02', 'Equalização das propostas', 'Com a 3ª proposta, equalizar e subir a compra.', 'amarelo'],
   ['03', 'Contrato assinado', 'Etapa concluída.', 'verde']].forEach((p, k) => {
    const x = 32 + k * 224, verde = p[3] === 'verde';
    _cartao_(s, x, 224, 208, 126, COR.branco, true);
    _ret_(s, x, 232, 4, 110, verde ? COR.verde : COR.amarelo);
    _t_(s, x + 18, 236, 68, 30, p[0], 24, true, verde ? COR.verde : COR.cinzaClaro, 'L', TIT);
    _t_(s, x + 18, 270, 184, 18, p[1], 10.5, true, COR.texto, 'L', TIT);
    _t_(s, x + 18, 292, 174, 46, p[2], 9.6, false, COR.corpo);
    if (k < 2) _t_(s, x + 200, 275, 32, 24, '›', 18, true, COR.cinzaClaro, 'C');
  });
  _proximo_(s, 'Próximo passo: receber o 3º orçamento, equalizar as três propostas e subir a compra da instalação.');
}


// ==========================================
// META 2 · Programa de Excelência 2026 — atingida
// ==========================================
function _meta2_(s) {
  _cabecalho_(s, 'Programa de Excelência 2026', ['Meta 2', '25 pontos', 'Direcionador Projetos', 'Prazo 30/09/26']);
  _cartaoTitulado_(s, 32, 72, 208, 112, 'STATUS GERAL', COR.azulEsc);
  _t_(s, 46, 104, 184, 70, 'Vencedor de 2025 divulgado, book 2026 aprovado, kick off feito e inspeção in loco realizada ' +
    'em setembro. Meta atingida.', 9.2, false, COR.corpo);
  _cartaoTitulado_(s, 256, 72, 208, 112, 'PRÓXIMA FASE', COR.azulEsc);
  _t_(s, 270, 104, 184, 70, 'Período de não aplicabilidade aberto até 30/11/2026.', 9.2, false, COR.corpo);
  _cartaoTitulado_(s, 480, 72, 208, 112, 'PRAZO — SETEMBRO/26', COR.azul);
  ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET'].forEach((m, k) => {
    const x = 494 + (k % 3) * 62, y = 104 + Math.floor(k / 3) * 20, set = m === 'SET';
    _pill_(s, x, y, 56, 15, m, set ? COR.verde : COR.azulClaro, set ? COR.branco : COR.azulEsc, 6.8);
  });
  _ret_(s, 98, 221, 524, 3, COR.verde);
  ['Vencedor 2025 divulgado', 'Book 2026 finalizado', 'Aprovação da Gerência', 'Kick off — envio + impressão', 'Inspeção in loco']
    .forEach((e, k) => {
      const cx = 98 + k * 131;
      _bola_(s, cx - 12, 210, 24, COR.verde);
      _t_(s, cx - 22, 210, 44, 24, '✓', 9.5, true, COR.branco, 'C');
      _t_(s, cx - 61.5, 240, 123, 30, e, 7.6, true, COR.texto, 'C');
    });
  _cartao_(s, 32, 286, 656, 52, COR.verdeClaro, false);
  _ret_(s, 32, 294, 4, 36, COR.verde);
  _t_(s, 52, 294, 624, 18, '✓  META ATINGIDA', 8, true, COR.verdeEsc, 'L', TIT);
  _t_(s, 52, 312, 624, 20, 'Todas as etapas concluídas no prazo — inspeção in loco contabilizada em setembro.', 10, false, COR.verdeEsc);
  _proximo_(s, 'Próximo passo: acompanhar o período de não aplicabilidade, aberto até 30/11/2026.');
}

function _naoAplicabilidade_(s) {
  _cabecalho_(s, 'Excelência 2026 — Não aplicabilidade', ['Meta 2', '25 pontos', 'Aberto até 30/11/26']);
  _cartao_(s, 32, 72, 656, 150, COR.verdeClaro, false);
  _ret_(s, 32, 80, 4, 134, COR.verde);
  _t_(s, 52, 86, 616, 14, 'PERÍODO DE NÃO APLICABILIDADE', 8, true, COR.cinza);
  _t_(s, 52, 104, 616, 44, 'Aberto até 30/11/2026', 30, true, COR.verdeEsc, 'L', TIT);
  _t_(s, 52, 152, 616, 54, 'O período de não aplicabilidade do Programa de Excelência 2026 está aberto até o último dia ' +
    'de novembro.', 11, false, COR.corpo);
  [['SET', COR.verde, 'Inspeção in loco feita'], ['OUT', COR.amarelo, 'Período aberto'], ['NOV', COR.amarelo, 'Até 30/11']]
    .forEach((m, k) => {
      const x = 32 + k * 224;
      _cartao_(s, x, 238, 208, 104, COR.branco, true);
      _pill_(s, x + 16, 254, 56, 18, m[0], m[1], COR.branco, 7);
      _t_(s, x + 16, 284, 180, 40, m[2], 13, true, COR.texto, 'L', TIT);
    });
  _proximo_(s, 'Próximo passo: manter o período aberto até 30/11/2026 e acompanhar os registros.');
}


// ==========================================
// META 3 · Integração das Áreas
// ==========================================
function _meta3_(s) {
  _cabecalho_(s, 'Integração das Áreas', ['Meta 3', '25 pontos', 'Facilities · Financeiro · Jurídico', 'Prazo 30/11/26']);
  _cartaoTitulado_(s, 200, 72, 320, 58, 'FACILITIES · ÁREA INTEGRADORA', COR.azulEsc);
  _t_(s, 214, 102, 292, 22, 'Reúne os dados de Financeiro e Jurídico para consolidar a visão única de gestão.', 8, false, COR.corpo, 'C');
  const bloco = (x, verde, etiqueta, titulo, texto, itens) => {
    _cartao_(s, x, 154, 318, 196, verde ? COR.verdeClaro : COR.amareloClaro, false);
    _pill_(s, x + 20, 170, verde ? 63.6 : 75, 16, etiqueta, verde ? COR.verde : COR.amarelo, COR.branco, 7);
    _t_(s, x + 20, 192, 286, 26, titulo, 17, true, verde ? COR.verdeEsc : COR.amareloEsc, 'L', TIT);
    _t_(s, x + 20, 222, 278, 62, texto, 10, false, verde ? COR.verdeEsc : COR.amareloEsc);
    itens.forEach((it, k) => {
      _bola_(s, x + 20, 302.5 + k * 16, 7, it[1] ? COR.verde : COR.amarelo);
      _t_(s, x + 33, 298 + k * 16, 275, 16, it[0], 8.4, false, COR.texto);
    });
  };
  bloco(32, true, '✓ CONCLUÍDO', 'Financeiro', 'A integração já foi realizada através da plataforma financeira dos Megas.',
    [['Dados de facilities e financeiro já conversam', 1], ['Visão consolidada disponível na plataforma', 1], ['Sem pendências no fluxo', 1]]);
  bloco(370, false, '⏳ EM ANDAMENTO', 'Jurídico', 'Integração com o Jurídico feita. Faltam os POPs (manuais e procedimentos) ' +
    'para concluir a meta.', [['Formato da integração definido', 1], ['Integração com o Jurídico feita', 1], ['POPs e manuais — pendentes', 0]]);
  _proximo_(s, 'Próximo passo: elaborar os POPs e manuais da integração entre Facilities, Financeiro e Jurídico.');
}


// ==========================================
// META 4 · Solicitação e Controle de Reembolsos
// ==========================================
function _meta4_(s) {
  _cabecalho_(s, 'Solicitação e Controle de Reembolsos', ['Meta 4', '20 pontos', 'Direcionador Projetos', 'Prazo 30/11/26']);
  _cartao_(s, 32, 72, 656, 56, COR.branco, true);
  _ret_(s, 32, 80, 4, 40, COR.azul);
  _t_(s, 52, 82, 208, 14, 'ENTREVISTAS REALIZADAS', 7.5, true, COR.cinza);
  _t_(s, 52, 97, 128, 24, '4 de 4', 19, true, COR.azulEsc, 'L', TIT);
  _cartao_(s, 200, 94, 358, 12, COR.verde, false);
  _t_(s, 556, 72, 125, 56, '100% concluído', 9.5, true, COR.verdeEsc, 'C');
  [['W', 'Wilson'], ['C', 'Cadu'], ['J', 'Jonatas'], ['R', 'Ricardo']].forEach((p, k) => {
    const x = 98.6 + k * 133.2;
    _cartao_(s, x, 144, 123.2, 62, COR.branco, true);
    _ret_(s, x, 152, 4, 46, COR.verde);
    _bola_(s, x + 13, 159, 32, COR.azul);
    _t_(s, x + 1, 159, 56, 32, p[0], 13, true, COR.branco, 'C', TIT);
    _t_(s, x + 52, 157, 72.2, 17, p[1], 10.5, true, COR.texto, 'L', TIT);
    _pill_(s, x + 52, 177, 59.2, 15, '✓ ENTREVISTADO', COR.verde, COR.branco, 6.5);
  });
  const coluna = (x, titulo, faixa, bola, linhas) => {
    _cartaoTitulado_(s, x, 228, 208, 122, titulo, faixa);
    linhas.forEach((l, k) => {
      _bola_(s, x + 14, 268 + k * 19, 7, bola);
      _t_(s, x + 27, 262 + k * 19, 177, 19, l, 8.4, false, COR.texto);
    });
  };
  coluna(32, '✓ CONCLUÍDO (4)', COR.verdeEsc, COR.verde, ['Wilson entrevistado', 'Cadu entrevistado', 'Jonatas entrevistado', 'Ricardo entrevistado']);
  coluna(256, '✓ FINANCEIRO', COR.verdeEsc, COR.verde, ['Entrevista com o Financeiro feita', 'Entendido o lado do Financeiro']);
  coluna(480, 'PRÓXIMOS PASSOS', COR.azul, COR.azul, ['Juntar os dois lados', 'Montar a proposta de melhoria', 'Apresentar ainda em outubro']);
  _proximo_(s, 'Próximo passo: juntar a visão das áreas e a do Financeiro e montar a proposta de melhoria ainda em outubro.');
}


// ==========================================
// PROJETOS DO ANO + ENTREGAS DA SEMANA (Guilherme, 30/11/2026)
// ==========================================
// gerarProjetosEEntregas(): troca o antigo "PROJETOS EM ANDAMENTO" (cartões com 2 projetos — "não ficou bom")
// por 2 slides: a TABELA dos projetos do ano, igual à do deck de P&G (planejamento-mensal/14_Projetos.gs),
// e as ENTREGAS DA SEMANA. Os slides vão no lugar do antigo; rodar de novo refaz sem duplicar (TAG_PROJ).
// Fonte da tabela: a MESMA aba PROJETOS do deck de P&G, então os dois decks mostram a mesma lista.
const PG_PLANILHA_ID   = '18Om-OUEsCosMKG49IGqhiBcVHBxeF3spiN6kWHngKjU';   // 03 - APRESENTAÇÃO MENSAL - GERENCIAL/PLANEJAMENTO & GESTÃO
const PG_PLANILHA_NOME = 'PLANILHA PLANEJAMENTO & GESTÃO';
const TAG_PROJ = '【FAROL_GUILHERME_PROJETOS】';
const PROJ_POR_SLIDE = 12;

// Correções por cima da planilha, até ela ser atualizada (Guilherme, 30/11/2026: "o Kronos do Jurídico
// coloque como concluído"). Casa pelo nome do projeto, sem acento. Atualizou a planilha? Apague daqui.
const PROJ_AJUSTES = [
  { contem: 'kronoos', situacao: 'concluido', concluidoEm: '30/10/2026',   // Guilherme, 30/11: "finalizou em 30 de out"
    feito: 'Parecer reputacional gerado no Google Docs a partir do Kronoos (v5 no ar, manual pronto).' },
  { contem: 'inteligencia de mercado', concluidoEm: '22/10/2026' },   // Guilherme, 30/11: "22 de outubro foi concluído"
  { contem: 'garantias mega itajai f4', situacao: 'concluido', concluidoEm: '16/11/2026',   // Guilherme, 30/11: "esse foi finalizado" (data: ENTREGAS.md)
    feito: 'Garantias dos contratos e do manual do locatário cadastradas no Infraspeak, com alerta 3 meses antes. Validado pela Engenharia.' },
  { contem: 'apresentacoes gerenciais mensais', remover: true }      // Guilherme, 30/11: "pode retirar"
];

// Mesmas cores/rótulos de PG_SITUACAO_PROJETO (planejamento-mensal/01_Config.gs).
const SITUACAO_PROJ = {
  'concluido':    { rotulo: 'CONCLUÍDO',    cor: '#10B981', fundo: '#DEF4E9', texto: '#0B5C34', ordem: 0 },
  'em andamento': { rotulo: 'EM ANDAMENTO', cor: '#065CA9', fundo: '#E9F0FA', texto: '#003D7B', ordem: 1 },
  'pausado':      { rotulo: 'PAUSADO',      cor: '#94A3B8', fundo: '#EEF1F5', texto: '#46516B', ordem: 2 }
};
const SITUACAO_VAZIA = { rotulo: 'A PREENCHER', cor: '#CBD5E1', fundo: '#F1F5F9', texto: '#8592AC', ordem: 3 };

// Entregas da semana passada (fontes: 27 - Projetos/ENTREGAS.md e 20 - RH - Organograma/PLANO.md, 27/11/2026).
// Prints das telas: pasta 29 - Template Apresentações/01 - Fotos para slides/FAROL - ENTREGAS. O slide procura
// o arquivo pelo NOME (campo foto); sem o arquivo, desenha um quadro dizendo o que salvar e onde.
const FOTOS_ENTREGAS_PASTA_ID = '1m8OC0vFsYPEOA_sxHS_eHVkmcc2W-X6D';

const ENTREGAS_SEMANA = {
  periodo: '23 a 27/11/2026',
  itens: [
    { area: 'ENGENHARIA', data: '27/11', titulo: 'Apresentação de contratos',
      resumo: 'Painel web em que a Engenharia gera sozinha o deck mensal de contratos de obra de qualquer projeto.',
      pontos: ['Lê a planilha de cada contrato e sugere o mês de corte da apresentação.',
               'Mostra a prévia com as mesmas contas do deck e marca com ⚠ o que revisar.',
               'Gera o deck na pasta do projeto: capa, um slide por contrato, decisões e glossário.',
               'Atualiza sozinho, de hora em hora, quando uma planilha muda.'],
      quem: 'Engenharia · manutenção: Business Analysis',
      proximo: 'Próximo passo: acompanhar o uso do painel pela Engenharia no fechamento de novembro.',
      foto: 'ENG - painel.png', legenda: 'Painel da Engenharia: projeto Adeq. Friozem, prévia de nov/26 antes de gerar o deck.' },
    { area: 'RH', data: '27/11', titulo: 'Organograma Capital Realty',
      resumo: 'Organograma clicável (Web App) da CR Infra e da Deminvest, montado a partir da planilha do RH.',
      pontos: ['Dois organogramas: CR Infra (47 pessoas) e Deminvest (8 pessoas).',
               'Clique na pessoa para ver o cargo e a descrição das atividades.',
               'Busca por nome, zoom e impressão em PDF.',
               'Link liberado para quem tem e-mail da Capital; os dados seguem com o RH.'],
      quem: 'RH (Web App) · manutenção: Business Analysis',
      proximo: 'Próximo passo: fechar com o RH os cadastros que ainda faltam no organograma.',
      foto: 'ORGANOGRAMA - tela.png', legenda: 'Organograma da CR Infra no Web App.' }
  ],
  proximo: 'Próximo passo: acompanhar o uso do painel pela Engenharia no fechamento de novembro e fechar com o RH ' +
           'os cadastros que ainda faltam no organograma.'
};

function gerarProjetosEEntregas() {
  const deck = SlidesApp.openById(FAROL_DECK_ID);
  // Sai: o que esta função criou antes + o "PROJETOS EM ANDAMENTO" antigo (deste script ou do megas-mensal)
  // + o Demandas do bloco de setembro (agora vem daqui, depois das entregas).
  let pos = -1, apagados = 0;
  deck.getSlides().forEach((s, k) => {
    const n = _notas_(s), t = _textoSlide_(s);
    const sai = n.indexOf(TAG_PROJ) >= 0 || n.indexOf('[FAROL-PEG] PROJETOS') >= 0 ||
      (n.indexOf(TAG_SETEMBRO) >= 0 && (t.indexOf('PROJETOS EM ANDAMENTO') >= 0 || t.indexOf('DEMANDAS DE OUTRAS ÁREAS') >= 0));
    if (sai) { if (pos < 0) pos = k - apagados; s.remove(); apagados++; }
  });
  if (pos < 0) pos = 0;

  let i = pos;
  const novo = () => {
    const s = deck.insertSlide(i++, SlidesApp.PredefinedLayout.BLANK);
    s.getBackground().setSolidFill(DS.bgSlide);
    try { s.getNotesPage().getSpeakerNotesShape().getText().setText(TAG_PROJ); } catch (e) {}
    return s;
  };
  _slidesProjetosAno_(novo);
  ENTREGAS_SEMANA.itens.forEach(it => _entrega_(novo(), it));
  _demandas_(novo());
  Logger.log('✓ Projetos + Entregas + Demandas: ' + (i - pos) + ' slides na posição ' + (pos + 1) +
    (apagados ? ' (' + apagados + ' slide(s) antigo(s) substituído(s)).' : '.'));
}

// ---------- leitura da aba PROJETOS ----------
function _norm_(v) {
  return String(v == null ? '' : v).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
}

function _dataPlanilha_(v) {
  if (v instanceof Date && !isNaN(v)) return v;
  const m = String(v == null ? '' : v).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!m) return null;
  return new Date(m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]), Number(m[2]) - 1, Number(m[1]));
}

function _lerProjetosPG_() {
  const ss = SpreadsheetApp.openById(PG_PLANILHA_ID);
  const sh = ss.getSheetByName('PROJETOS');
  if (!sh) throw new Error('aba PROJETOS não encontrada em ' + PG_PLANILHA_NOME);
  let situacaoEm = '';
  try { situacaoEm = String(ss.getSheetByName('CONFIG').getRange('B1').getDisplayValue() || '').trim(); } catch (e) {}
  const v = sh.getDataRange().getValues();
  // Data pelo TEXTO da célula: o script roda em America/New_York e a planilha em São Paulo; o Date de
  // getValues() cai às 23h do dia anterior e o slide mostrava 27/08 no lugar de 28/08 (30/11/2026).
  const dv = sh.getDataRange().getDisplayValues();
  const cab = (v[0] || []).map(_norm_), col = nome => cab.indexOf(nome);
  const lista = v.slice(1).map((r, i) => ({ r: r, d: dv[i + 1] || [] })).filter(o => o.r.some(c => String(c).trim() !== '')).map(o => {
    const r = o.r, cel = nome => (col(nome) >= 0 ? r[col(nome)] : '');
    let k = _norm_(cel('situacao'));
    if (k === 'concluida' || k === 'entregue') k = 'concluido';
    const p = { projeto: String(cel('projeto') || '').trim(), area: String(cel('area cliente') || '').trim(),
      situacao: SITUACAO_PROJ[k] ? k : '', concluidoEm: _dataPlanilha_(col('concluido em') >= 0 ? o.d[col('concluido em')] : ''),
      feito: String(cel('o que foi feito') || '').trim(), ajustado: false };
    PROJ_AJUSTES.forEach(a => {
      if (_norm_(p.projeto).indexOf(a.contem) < 0) return;
      if (a.remover) p.remover = true;
      if (a.situacao) p.situacao = a.situacao;
      if (a.concluidoEm) p.concluidoEm = _dataPlanilha_(a.concluidoEm);
      if (a.feito) p.feito = a.feito;
      if (a.situacao || a.feito) p.ajustado = true;   // só a data não precisa de aviso no rodapé
    });
    return p;
  }).filter(p => p.projeto && !p.remover);
  const sit = p => SITUACAO_PROJ[p.situacao] || SITUACAO_VAZIA;
  lista.sort((a, b) => (sit(a).ordem - sit(b).ordem) || ((a.concluidoEm || 0) - (b.concluidoEm || 0)) ||
    a.projeto.localeCompare(b.projeto));
  return { lista: lista, situacaoEm: situacaoEm };
}

// ---------- slide(s) da tabela ----------
function _slidesProjetosAno_(novo) {
  let dados;
  try { dados = _lerProjetosPG_(); }
  catch (e) {
    const s = novo();
    _headerMegas_(s, 'PROJETOS REALIZADOS EM 2026', 'Planejamento & Gestão');
    _t_(s, 32, 100, 656, 40, '⚠ Não foi possível ler a aba PROJETOS: ' + e.message, 11, true, '#9B1C1C');
    Logger.log('⚠ Projetos: ' + e.message);
    return;
  }
  const L = dados.lista, pags = Math.max(1, Math.ceil(L.length / PROJ_POR_SLIDE));
  for (let p = 0; p < pags; p++) {
    _tabelaProjetos_(novo(), L.slice(p * PROJ_POR_SLIDE, (p + 1) * PROJ_POR_SLIDE), p * PROJ_POR_SLIDE, p + 1, pags, dados);
  }
}

function _tabelaProjetos_(s, itens, offset, pag, pags, dados) {
  const todos = dados.lista;
  const conc = todos.filter(p => p.situacao === 'concluido').length;
  const and = todos.filter(p => p.situacao === 'em andamento').length;
  _headerMegas_(s, 'PROJETOS REALIZADOS EM 2026' + (pags > 1 ? ' (' + pag + '/' + pags + ')' : ''),
    todos.length + ' projetos no ano · ' + conc + ' concluído(s) · ' + and + ' em andamento');

  // Mesmas colunas do deck de P&G (14_Projetos.gs). Caixas com 5 pt de folga para o recuo interno do Slides.
  const x = DS.marginX + 3;
  const cols = [{ w: 24, a: 'C' }, { w: 190, a: 'L' }, { w: 92, a: 'L' }, { w: 82, a: 'C' }, { w: 56, a: 'C' }, { w: 210, a: 'L' }];
  const W = cols.reduce((a, c) => a + c.w, 0);
  _ret_(s, x, 72, W, 16, DS.brandDark);
  let xx = x;
  ['Nº', 'PROJETO', 'ÁREA CLIENTE', 'SITUAÇÃO', 'CONCLUÍDO', 'O QUE FOI FEITO'].forEach((h, j) => {
    _t_(s, xx - 5, 72, cols[j].w + 10, 16, h, 7, true, COR.branco, cols[j].a, TIT); xx += cols[j].w;
  });

  const alt = Math.min(36, Math.floor(296 / Math.max(itens.length, 1)));
  let y = 88;
  itens.forEach((p, i) => {
    const st = SITUACAO_PROJ[p.situacao] || SITUACAO_VAZIA;
    _ret_(s, x, y + alt - 0.25, W, 0.5, DS.lines);
    _ret_(s, x, y + 4, 3, alt - 8, st.cor);
    let c = x;
    _t_(s, c - 5, y, cols[0].w + 10, alt, String(offset + i + 1), 8, true, DS.textMuted, 'C'); c += cols[0].w;
    _t_(s, c - 5, y, cols[1].w + 6, alt, p.projeto, 8.5, true, DS.textMain, 'L'); c += cols[1].w;
    _t_(s, c - 5, y, cols[2].w + 6, alt, p.area || '—', 7.5, false, DS.textBody, 'L'); c += cols[2].w;
    _pill_(s, c + 4, y + alt / 2 - 6, cols[3].w - 8, 12, st.rotulo, st.fundo, st.texto, 6.5); c += cols[3].w;
    _t_(s, c - 5, y, cols[4].w + 10, alt, p.concluidoEm ? _dataCurta_(p.concluidoEm) : '—', 8, false,
      p.concluidoEm ? DS.textMain : DS.textMuted, 'C'); c += cols[4].w;
    _t_(s, c - 5, y, cols[5].w + 8, alt, _truncar_(p.feito || '—', 105), 7, false, DS.textBody, 'L');
    y += alt;
  });
  if (!itens.length) _t_(s, x, 100, 400, 20, 'Nenhum projeto na aba PROJETOS.', 10, false, DS.textMuted);

  const aj = todos.filter(p => p.ajustado).map(p => p.projeto.replace(/\s*\(.*\)\s*/, ' ').trim());
  _t_(s, DS.marginX - 4, 387, 720 - 2 * DS.marginX + 8, 14,
    'Fonte: ' + PG_PLANILHA_NOME + ', aba PROJETOS' + (dados.situacaoEm ? ' (situação de ' + dados.situacaoEm + ')' : '') + '.' +
    (aj.length ? ' Atualizado depois da planilha: ' + aj.join(', ') + ' concluído.' : ''), 7, false, DS.textMuted);
}

function _dataCurta_(d) { return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }

function _truncar_(t, max) {
  t = String(t || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const c = t.slice(0, max), e = c.lastIndexOf(' ');
  return (e > max * 0.6 ? c.slice(0, e) : c) + '…';
}

// ---------- um slide por entrega, com o print da tela ----------
function _entrega_(s, it) {
  const E = ENTREGAS_SEMANA;
  _headerMegas_(s, it.titulo.toUpperCase(), 'Entrega da semana · ' + it.area.charAt(0) + it.area.slice(1).toLowerCase() +
    ' · ' + it.data + '/2026');
  // Coluna do texto (esquerda)
  const x = 32, w = 262, y = 74, h = 276;
  _cartao_(s, x, y, w, h, COR.branco, true);
  _ret_(s, x, y + 8, 4, h - 16, COR.verde);
  _t_(s, x + 18, y + 10, 120, 16, it.area, 8, true, COR.cinza);
  _pill_(s, x + w - 16 - 92, y + 10, 92, 16, '✓ ENTREGUE ' + it.data, COR.verdeClaro, COR.verdeEsc, 7);
  _t_(s, x + 18, y + 30, w - 34, 46, it.resumo, 9.2, false, COR.corpo);
  _ret_(s, x + 18, y + 80, w - 34, 0.75, COR.linha);
  _t_(s, x + 18, y + 84, w - 34, 14, 'O QUE A ENTREGA FAZ', 6.8, true, COR.cinza);
  it.pontos.forEach((p, j) => {
    const yy = y + 100 + j * 34;
    _bola_(s, x + 20, yy + 12, 6, COR.verde);
    _t_(s, x + 32, yy, w - 48, 32, p, 8.4, false, COR.texto);
  });
  _ret_(s, x + 18, y + h - 42, w - 34, 0.75, COR.linha);
  _t_(s, x + 18, y + h - 40, w - 34, 13, 'PARA QUEM', 6.8, true, COR.cinza);
  _t_(s, x + 18, y + h - 27, w - 34, 20, it.quem, 8.2, false, COR.corpo);

  // Print da tela (direita)
  const fx = 306, fy = 74, fw = 382, fh = 254;
  _cartao_(s, fx, fy, fw, fh, COR.branco, true);
  const blob = _fotoEntrega_(it.foto);
  if (blob) {
    const img = s.insertImage(blob);
    const r = img.getWidth() / img.getHeight() || 1.7;
    let iw = fw - 12, ih = iw / r;
    if (ih > fh - 12) { ih = fh - 12; iw = ih * r; }
    img.setWidth(iw).setHeight(ih).setLeft(fx + (fw - iw) / 2).setTop(fy + (fh - ih) / 2);
    try { img.getBorder().getLineFill().setSolidFill(COR.linha); img.getBorder().setWeight(0.75); } catch (e) {}
  } else {
    _cartao_(s, fx + 16, fy + 16, fw - 32, fh - 32, COR.azulClaro, false);
    _t_(s, fx + 30, fy + 70, fw - 60, 40, '📷 Falta o print da tela', 13, true, COR.azulEsc, 'C', TIT);
    _t_(s, fx + 30, fy + 112, fw - 60, 60, 'Salve o print como "' + it.foto + '" na pasta 01 - Fotos para slides/FAROL - ENTREGAS ' +
      'e rode gerarProjetosEEntregas() de novo.', 9, false, COR.corpo, 'C');
    Logger.log('⚠ Sem o print "' + it.foto + '" na pasta FAROL - ENTREGAS: slide com o quadro de aviso.');
  }
  _t_(s, fx, fy + fh + 2, fw, 18, it.legenda || '', 7.5, false, COR.cinza, 'C');
  _proximo_(s, it.proximo || E.proximo);
}

function _fotoEntrega_(nome) {
  try {
    const it = DriveApp.getFolderById(FOTOS_ENTREGAS_PASTA_ID).getFilesByName(nome);
    return it.hasNext() ? it.next().getBlob() : null;
  } catch (e) { Logger.log('⚠ Pasta de fotos: ' + e.message); return null; }
}


// ==========================================
// DEMANDAS DE OUTRAS ÁREAS
// ==========================================
function _demandas_(s) {
  _cabecalho_(s, 'DEMANDAS DE OUTRAS ÁREAS', ['Planejamento & Gestão', 'Guilherme August Padilha Marques', 'Setembro/26']);
  [{ area: 'COMERCIAL', titulo: 'Reunião de Inteligência de Mercado', pill: '✓ ENTREGUE', cor: COR.verde, larg: 70,
     texto: 'O Comercial procurou o Planejamento para montar uma agenda que libera os convites para a reunião de ' +
            'inteligência de mercado deles. Entregue: Web App de inscrições integrado a Planilhas e Google Agenda.' },
   { area: 'MELHOR IDEIA', titulo: 'Geração de escopos', pill: '✓ ENTREGUE', cor: COR.verde, larg: 70,
     texto: 'Ideia para a geração de escopos enviada para o comitê. Entregue.' }].forEach((it, k) => {
    const x = 32 + k * 338;
    _cartao_(s, x, 72, 318, 278, COR.branco, true);
    _ret_(s, x, 80, 4, 262, it.cor);
    _t_(s, x + 20, 86, 180, 14, it.area, 8, true, COR.cinza);
    _pill_(s, x + 318 - 20 - it.larg, 84, it.larg, 16, it.pill, it.cor, COR.branco, 7);
    _t_(s, x + 20, 108, 286, 44, it.titulo, 15, true, COR.texto, 'L', TIT);
    _t_(s, x + 20, 156, 278, 120, it.texto, 10.5, false, COR.corpo);
  });
  _proximo_(s, 'As duas demandas de outras áreas foram entregues pelo Planejamento & Gestão.');
}


// ==========================================
// DESENHO (medidas do farol de maio)
// ==========================================
// Cabeçalho dos slides de detalhe = o dos Megas; os "chips" viram a linha de subtítulo.
function _cabecalho_(s, titulo, chips) {
  _headerMegas_(s, titulo, chips.join(' · '));
}

function _proximo_(s, txt) {
  _cartao_(s, 32, 358, 656, 24, COR.azulClaro, false);
  _ret_(s, 38, 363, 3, 14, COR.azul);
  _t_(s, 50, 358, 632, 24, txt, 8.6, false, COR.azulEsc);
}

function _cartaoTitulado_(s, x, y, w, h, titulo, faixa) {
  _cartao_(s, x, y, w, h, COR.branco, true);
  _ret_(s, x, y, w, 22, faixa);
  _t_(s, x + 12, y, w - 16, 22, titulo, 8, true, COR.branco, 'L', TIT);
}

function _ret_(s, x, y, w, h, cor) {
  const r = s.insertShape(SlidesApp.ShapeType.RECTANGLE, x, y, w, h);
  r.getFill().setSolidFill(cor); r.getBorder().setTransparent();
  return r;
}

function _cartao_(s, x, y, w, h, cor, borda) {
  const r = s.insertShape(SlidesApp.ShapeType.ROUND_RECTANGLE, x, y, w, h);
  r.getFill().setSolidFill(cor);
  if (borda) { r.getBorder().getLineFill().setSolidFill(COR.linha); r.getBorder().setWeight(0.75); }
  else r.getBorder().setTransparent();
  return r;
}

function _bola_(s, x, y, d, cor) {
  const e = s.insertShape(SlidesApp.ShapeType.ELLIPSE, x, y, d, d);
  e.getFill().setSolidFill(cor); e.getBorder().setTransparent();
  return e;
}

function _t_(s, x, y, w, h, txt, fs, bold, cor, alin, fonte) {
  const t = s.insertShape(SlidesApp.ShapeType.TEXT_BOX, x, y, w, h);
  t.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE);
  t.getText().setText(txt).getTextStyle().setFontSize(fs).setBold(!!bold).setForegroundColor(cor).setFontFamily(fonte || CORPO);
  t.getText().getParagraphStyle().setParagraphAlignment(alin === 'C' ? SlidesApp.ParagraphAlignment.CENTER :
    alin === 'R' ? SlidesApp.ParagraphAlignment.END : SlidesApp.ParagraphAlignment.START);
  return t;
}

// Pill com texto centrado (caixa de texto 10 pt mais larga de cada lado, para não quebrar a linha).
function _pill_(s, x, y, w, h, txt, fundo, cor, fs) {
  _cartao_(s, x, y, w, h, fundo, false);
  _t_(s, x - 10, y, w + 20, h, txt, fs || 7, true, cor, 'C', TIT);
}


// ==========================================
// DIAGNÓSTICO DO MODELO (só leitura)
// ==========================================
function diagnosticarModeloPadrao() {
  const deck = SlidesApp.openById(FAROL_MODELO_ID);
  const cands = deck.getSlides().filter(s => /METAS WILSON/.test(_textoSlide_(s) + _textoTabelas_(s)));
  if (!cands.length) { Logger.log('Nenhum slide "METAS WILSON" no modelo.'); return; }
  const s = cands[cands.length - 1];
  s.getPageElements().forEach((e, i) => {
    const t = e.getPageElementType();
    const pos = Math.round(e.getLeft()) + ',' + Math.round(e.getTop()) + ' ' + Math.round(e.getWidth()) + '×' + Math.round(e.getHeight());
    if (t === SlidesApp.PageElementType.TABLE) {
      const tb = e.asTable();
      Logger.log(i + ' TABLE ' + pos + ' · ' + tb.getNumRows() + '×' + tb.getNumColumns());
      for (let r = 0; r < tb.getNumRows(); r++) {
        const cel = [];
        for (let c = 0; c < tb.getNumColumns(); c++) {
          let txt = '', cor = '';
          try { txt = tb.getCell(r, c).getText().asString().replace(/\n/g, ' / ').trim(); } catch (err) { txt = '(mesclada)'; }
          try { const f = tb.getCell(r, c).getFill().getSolidFill(); cor = f ? f.getColor().asRgbColor().asHexString() : ''; } catch (err) {}
          cel.push('[' + c + '] ' + txt.slice(0, 40) + (cor ? ' {' + cor + '}' : ''));
        }
        Logger.log('   linha ' + r + ': ' + cel.join(' | '));
      }
    } else {
      let txt = '';
      try { txt = e.asShape().getText().asString().replace(/\n/g, ' / ').trim(); } catch (err) {}
      Logger.log(i + ' ' + t + ' ' + pos + (txt ? ' "' + txt.slice(0, 60) + '"' : ''));
    }
  });
}


// ==========================================
// HELPERS
// ==========================================
// Todas as formas do slide, INCLUSIVE as de dentro de grupos (getShapes() só devolve as soltas).
function _formas_(s) {
  const out = [];
  const visitar = els => els.forEach(e => {
    try {
      const tipo = e.getPageElementType();
      if (tipo === SlidesApp.PageElementType.SHAPE) out.push(e.asShape());
      else if (tipo === SlidesApp.PageElementType.GROUP) visitar(e.asGroup().getChildren());
    } catch (err) {}
  });
  visitar(s.getPageElements());
  return out;
}

function _textoForma_(f) { try { return f.getText().asString().replace(/\n$/, ''); } catch (e) { return ''; } }
function _textoSlide_(s) { return _formas_(s).map(_textoForma_).join('\n'); }

function _textoTabelas_(s) {
  let t = '';
  s.getPageElements().forEach(e => {
    if (e.getPageElementType() !== SlidesApp.PageElementType.TABLE) return;
    const tb = e.asTable();
    for (let r = 0; r < tb.getNumRows(); r++) for (let c = 0; c < tb.getNumColumns(); c++) {
      try { t += tb.getCell(r, c).getText().asString() + '\n'; } catch (err) {}
    }
  });
  return t;
}

// Troca o texto da célula mantendo a fonte, o tamanho, o negrito, a cor e o alinhamento do 1º caractere.
function _celula_(cell, novo) {
  const tr = cell.getText();
  const velho = tr.asString().replace(/\n$/, '');
  if (velho === novo) return;
  let st = null, alin = null;
  if (velho.length) {
    const e = tr.getRange(0, 1).getTextStyle();
    st = { fam: e.getFontFamily(), tam: e.getFontSize(), neg: e.isBold(), cor: e.getForegroundColor() };
    try { alin = tr.getParagraphs()[0].getRange().getParagraphStyle().getParagraphAlignment(); } catch (err) {}
  }
  tr.setText(novo);
  if (!st) return;
  const n = tr.getTextStyle();
  if (st.fam) n.setFontFamily(st.fam);
  if (st.tam) n.setFontSize(st.tam);
  n.setBold(!!st.neg);
  if (st.cor) { try { n.setForegroundColor(st.cor.asRgbColor().asHexString()); } catch (err) {} }
  if (alin) { try { tr.getParagraphStyle().setParagraphAlignment(alin); } catch (err) {} }
}
