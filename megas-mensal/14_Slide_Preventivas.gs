// ==========================================
// ARQUIVO: Slide02_Preventivas.gs
// SLIDE 02 — PREVENTIVAS (PADRONIZADO)
// Dados: obterDadosPreventivas() em 02_Dados.gs
// ==========================================

function gerarSlidePreventivas() {
  const dados = obterDadosPreventivas();
  
  const deck = getDeckAtivo();
  const slide = deck.appendSlide(SlidesApp.PredefinedLayout.BLANK);
  slide.getBackground().setSolidFill(CORES.bgSlide);
  const PageWidth = deck.getPageWidth(), PageHeight = deck.getPageHeight();

  const ref = obterMesReferencia_();
  criarHeaderPadrao(slide, 'MANUTENÇÃO PREVENTIVA', 'Aderência ao Cronograma e Desvios — ' + ref.ano + ' (' + ref.sigla + ') · ▲/▼ vs mês anterior');

  const marginX = 50;
  // AJUSTE: Alterado para 80px (antes era 90) para alinhar com os outros slides
  const topY = 80; 
  const gap = 30; 
  const cardH = 140; 
  const cardW = (PageWidth - (2 * marginX) - gap) / 2;

  _desenharCardMetrica(slide, marginX, topY, cardW, cardH, dados.mensal, CORES.cardBlue);
  _desenharCardMetrica(slide, marginX + cardW + gap, topY, cardW, cardH, dados.anual, CORES.cardGreen);

  const slaY = topY + cardH + 25, slaH = PageHeight - slaY - 20, slaW = PageWidth - (2 * marginX);
  _desenharListaServicos(slide, marginX, slaY, slaW, slaH, dados);
  
  Logger.log("Slide 02 (Preventivas) gerado com sucesso.");
}

function _desenharCardMetrica(slide, x, y, w, h, dados, corTema) {
  // Painel padrão do design system (01_Config.gs)
  const contentY = criarCardPainel(slide, x, y, w, h, dados.titulo, corTema) + 6;
  const colW = (w - 20) / 3;
  // Tendência vs mês anterior ao lado de CADA indicador (histórico validado):
  // Previstas = neutro; Realizadas e SLA = maior é melhor.
  _itemSimples(slide, x + 10,            contentY, colW, 'PREVISTAS',  dados.previstas,  CORES.textGray, CORES.textDark,                tendenciaTexto_(dados.previstasDelta,  false, true));
  _itemSimples(slide, x + 10 + colW,     contentY, colW, 'REALIZADAS', dados.realizadas, CORES.textGray, CORES.textDark,                tendenciaTexto_(dados.realizadasDelta, false));
  _itemSimples(slide, x + 10 + (colW*2), contentY, colW, 'SLA',        dados.sla,        CORES.textGray, corPorSLA(dados.sla, corTema), tendenciaTexto_(dados.slaDelta,        false));

  // Barra de progresso Realizadas/Previstas (preenche o espaço inferior do card)
  const prev = parseInt(String(dados.previstas).replace(/\D/g, ''), 10);
  const real = parseInt(String(dados.realizadas).replace(/\D/g, ''), 10);
  if (prev > 0 && !isNaN(real)) {
    const pct = Math.max(0, Math.min(1, real / prev));
    const bx = x + 15, bw = w - 105, by = y + h - 24, bh = 8;

    const trilho = slide.insertShape(SlidesApp.ShapeType.ROUND_RECTANGLE, bx, by, bw, bh);
    trilho.getFill().setSolidFill('#EEF2F7'); trilho.getBorder().setTransparent();

    if (pct > 0.02) {
      const fill = slide.insertShape(SlidesApp.ShapeType.ROUND_RECTANGLE, bx, by, Math.max(bw * pct, 10), bh);
      fill.getFill().setSolidFill(corTema); fill.getBorder().setTransparent();
    }

    const lbl = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, bx + bw + 6, by - 4, 80, 16);
    lbl.getText().setText(Math.round(pct * 100) + '% realizado').getTextStyle()
      .setFontSize(7.5).setBold(true).setForegroundColor(corTema).setFontFamily('Montserrat');
  }
}

function _itemSimples(slide, x, y, w, label, valor, colorLabel, colorVal, trend) {
  const DS = CR_DESIGN_SYSTEM;
  const lbl = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, x, y, w, 20);
  lbl.getText().setText(label).getTextStyle().setFontSize(7.5).setBold(true).setForegroundColor(colorLabel).setFontFamily(DS.typography.body);
  lbl.getText().getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.CENTER);

  // Valor com a tendência AO LADO DIREITO, na mesma linha (▲/▼ vs mês ant. —
  // o "vs mês anterior" fica no subtítulo do slide).
  const temTrend = trend && trend.txt;
  const valStr   = String(valor);
  const txt      = temTrend ? valStr + '  ' + trend.txt : valStr;

  const val = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, x, y + 20, w, 40);
  const vt  = val.getText();
  vt.setText(txt).getTextStyle()
    .setFontSize(temTrend ? 20 : 22).setBold(true)
    .setForegroundColor(colorVal).setFontFamily(DS.typography.titles);
  if (temTrend) {
    vt.getRange(valStr.length, txt.length).getTextStyle()
      .setFontSize(11).setBold(true).setForegroundColor(trend.cor);
  }
  vt.getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.CENTER);
  val.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE);
}

function _desenharListaServicos(slide, x, y, w, h, dadosGerais) {
  const counts = dadosGerais.counts;
  // Painel padrão do design system (01_Config.gs) — tema vermelho (desvios de SLA)
  criarCardPainel(slide, x, y, w, h, null, CORES.cardRed);

  // Com a lista de checklists abertos (só a BD-PREVENTIVAS traz), o card se
  // divide em duas metades: SLA à esquerda, não fechados à direita
  // (rascunho aprovado pelo Guilherme em 08/12/2026). Sem ela (reserva da aba
  // digitada), fica o card de SLA inteiro, como antes.
  if (Array.isArray(dadosGerais.naoFechados)) {
    const meio = w / 2;
    _secaoListaPreventiva_(slide, x, y, meio, h,
      'SERVIÇOS QUE NÃO CUMPRIRAM O SLA', counts || {},
      dadosGerais.servicosForaSla || [], 'Nenhum desvio registrado.');
    const div = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, x + meio, y + 10, 1, h - 20);
    div.getFill().setSolidFill('#F1F5F9'); div.getBorder().setTransparent();
    _secaoListaPreventiva_(slide, x + meio, y, meio, h,
      'CHECKLISTS NÃO FECHADOS (' + (dadosGerais.totalNaoFechados || 0) + ')',
      dadosGerais.countsNaoFechados || {},
      dadosGerais.naoFechados, 'Todos os checklists fechados.');
    return;
  }

  const headerH = 30;
  const titleTxt = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, x + 15, y + 5, w - 250, 25);
  titleTxt.getText().setText('RELAÇÃO DE SERVIÇOS QUE NÃO CUMPRIRAM O SLA').getTextStyle()
    .setFontSize(10).setBold(true).setForegroundColor(CORES.cardRed).setFontFamily('Montserrat');

  // Chips de legenda com bolinha colorida (Facilities / Terceiros)
  const chips = [
    { txt: 'Facilities: ' + counts.facilities, cor: CORES.lightBlue },
    { txt: 'Terceiros: ' + counts.terceiros,   cor: CORES.textOrange }
  ];
  let chipX = x + w - 220;
  chips.forEach(c => {
    const dot = slide.insertShape(SlidesApp.ShapeType.ELLIPSE, chipX, y + 11, 8, 8);
    dot.getFill().setSolidFill(c.cor); dot.getBorder().setTransparent();
    const ct = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, chipX + 12, y + 5, 90, 20);
    ct.getText().setText(c.txt).getTextStyle()
      .setFontSize(8.5).setBold(true).setForegroundColor(c.cor).setFontFamily('Montserrat');
    ct.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE);
    chipX += 108;
  });

  const listY = y + headerH + 15, listH = h - headerH - 25;
  const servicos = dadosGerais.servicosForaSla;

  if (servicos.length > 0) {
    if (servicos.length > 4) {
      const splitIndex = Math.ceil(servicos.length / 2);
      _colunaTexto(slide, x + 20, listY, (w/2) - 30, listH, servicos.slice(0, splitIndex));
      _colunaTexto(slide, x + (w/2) + 10, listY, (w/2) - 30, listH, servicos.slice(splitIndex));
      const div = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, x + (w/2), listY, 1, listH - 20); div.getFill().setSolidFill('#F1F5F9'); div.getBorder().setTransparent();
    } else {
      _colunaTexto(slide, x + 20, listY, w - 40, listH, servicos);
    }
  } else {
    const okBox = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, x, listY + 20, w, 30);
    okBox.getText().setText("Nenhum desvio registrado.").getTextStyle().setFontSize(11).setItalic(true).setBold(true).setForegroundColor(CORES.cardGreen).setFontFamily('Montserrat');
    okBox.getText().getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.CENTER);
  }
}

// Uma metade do card inferior: título, chips Facilities/Terceiros e a lista
// em uma coluna. Cada item ocupa UMA linha (cortado com "…" se for longo),
// assim dá para saber quantos cabem; o que sobra vira "+N outros".
function _secaoListaPreventiva_(slide, sx, y, sw, h, titulo, counts, itens, msgVazio) {
  const padX = 15;
  _gUmaLinha_(slide, sx + padX, y + 5, sw - padX * 2, 22, titulo,
    { fs: 10, bold: true, cor: CORES.cardRed, fonte: 'Montserrat', align: 'L', folga: 4 });

  [
    { txt: 'Facilities: ' + (counts.facilities || 0), cor: CORES.lightBlue,  dx: 0 },
    { txt: 'Terceiros: '  + (counts.terceiros  || 0), cor: CORES.textOrange, dx: 108 }
  ].forEach(c => {
    const cx = sx + padX + c.dx;
    const dot = slide.insertShape(SlidesApp.ShapeType.ELLIPSE, cx, y + 33, 7, 7);
    dot.getFill().setSolidFill(c.cor); dot.getBorder().setTransparent();
    _gUmaLinha_(slide, cx + 9, y + 27, 90, 18, c.txt,
      { fs: 8.5, bold: true, cor: c.cor, fonte: 'Montserrat', align: 'L', folga: 4 });
  });

  const listY = y + 50, listH = h - 58, listW = sw - padX * 2;
  if (!itens.length) {
    _gUmaLinha_(slide, sx, listY + listH / 2 - 15, sw, 30, msgVazio,
      { fs: 11, bold: true, italic: true, cor: CORES.cardGreen, fonte: 'Montserrat' });
    return;
  }

  const FS = 9, ESPAC = 130;
  const alturaLinha = FS * 1.2 * ESPAC / 100;
  const maxLinhas = Math.max(1, Math.floor((listH - 4) / alturaLinha));
  let mostrar = itens;
  let resto = 0;
  if (itens.length > maxLinhas) {
    mostrar = itens.slice(0, maxLinhas - 1);
    resto = itens.length - mostrar.length;
  }

  // Corta pela largura medida (bullet incluído), não por nº fixo de letras.
  const util = listW - _G_RECUO_TEXTBOX - 4;
  const caber = t => {
    if (_gLarguraTexto_('• ' + t, FS, 'Montserrat', true) <= util) return t;
    let s = t;
    while (s.length > 1 && _gLarguraTexto_('• ' + s + '…', FS, 'Montserrat', true) > util) s = s.slice(0, -1);
    return s.replace(/\s+$/, '') + '…';
  };

  const linhas = mostrar.map(it => ({ text: caber(it.text), type: it.type }));
  if (resto > 0) linhas.push({ text: '+' + resto + ' outros', type: 'MAIS' });
  _colunaTexto(slide, sx + padX, listY, listW, listH, linhas);
}

function _colunaTexto(slide, x, y, w, h, items) {
  const box = slide.insertShape(SlidesApp.ShapeType.TEXT_BOX, x, y, w, h);
  const textRange = box.getText(); textRange.setText('');
  items.forEach(item => {
    if (item.type === 'MAIS') {   // "+N outros": cinza, sem bullet
      textRange.appendText(item.text + '\n').getTextStyle()
        .setFontSize(8.5).setFontFamily('Montserrat').setBold(true).setItalic(true).setForegroundColor(CORES.textGray);
      return;
    }
    const bullet = textRange.appendText('• ');
    bullet.getTextStyle().setForegroundColor(CORES.textGray).setFontSize(9).setBold(true);
    const textPart = textRange.appendText(item.text + '\n');
    const style = textPart.getTextStyle();
    style.setFontSize(9).setFontFamily('Montserrat').setBold(true);
    if (item.type === 'FACILITIES') style.setForegroundColor(CORES.lightBlue);
    else style.setForegroundColor(CORES.textOrange);
  });
  box.getText().getParagraphStyle().setLineSpacing(130);
  box.setContentAlignment(SlidesApp.ContentAlignment.TOP);
}


// ==========================================
// PONTOS DE ENTRADA AVULSOS (POR EMPREENDIMENTO)
// ==========================================
// Permite gerar apenas o slide de Manutenção Preventiva no deck do
// empreendimento selecionado diretamente pelo menu de funções do editor:
function gerarSoPreventivasCuritiba() { setProjetoAtivo('CURITIBA'); gerarSlidePreventivas(); }
function gerarSoPreventivasItajai()   { setProjetoAtivo('ITAJAI');   gerarSlidePreventivas(); }
function gerarSoPreventivasEsteio()   { setProjetoAtivo('ESTEIO');   gerarSlidePreventivas(); }

function gerarSoPreventivasTodosOsMegas() {
  ['CURITIBA', 'ITAJAI', 'ESTEIO'].forEach(cidade => {
    setProjetoAtivo(cidade);
    gerarSlidePreventivas();
  });
}