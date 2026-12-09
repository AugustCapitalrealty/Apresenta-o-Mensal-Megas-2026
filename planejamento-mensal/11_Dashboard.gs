/**
 * ARQUIVO: 11_Dashboard.gs
 * DASHBOARD — resumo das três seções numa tela (mesmos números dos slides de
 * detalhe: sai das mesmas funções de dados).
 */

function slideDashboardPG_(s, ctx) {
  const DS = CR_DESIGN_SYSTEM, m = ctx.mes;
  _pgHeader_(s, 'DASHBOARD · PLANEJAMENTO & GESTÃO', _pgMesTexto_(ctx) + ' · financeiro, metas e projetos da área');
  const mX = DS.marginX, gap = 12, wMeio = (PG_W - 2 * mX - gap) / 2;

  // FINANCEIRO -----------------------------------------------------------
  // 3 colunas (mês · acumulado · projeção): rótulo, realizado grande + selo de
  // variação, barra real × planejado (traço = planejado) e o planejado escrito.
  // Embaixo, a rubrica com maior diferença no acumulado (a mesma das notas do DRE).
  const k = _pgSomas_(ctx.agg.total, m);
  let y0 = _pgCard_(s, mX, 74, wMeio, 136, 'FINANCEIRO (R$ mil, sem pessoal)', DS.brandMed);
  const colF = [
    ['REALIZADO ' + PG_MESES_CURTO[m], k.mesR, k.mesO, 'planejado'],
    ['ACUM. JAN–' + PG_MESES_CURTO[m], k.acumR, k.acumO, 'planejado'],
    ['PROJEÇÃO ' + ctx.ano, k.proj, k.anoO, 'planejado no ano']
  ];
  const wk = (wMeio - 24) / 3;
  colF.forEach((c, i) => {
    const x = mX + 14 + i * wk, wb = wk - 14;
    _pgTxt_(s, c[0], x - 4, y0, wb + 8, 12, { fs: 6.5, negrito: true, fonte: DS.titulos, cor: DS.textMuted });
    _pgTxt_(s, _pgMil_(c[1]), x - 4, y0 + 12, wb + 8, 26, { fs: 20, negrito: true, fonte: DS.titulos });
    const v = _pgVar_(c[1], c[2]);
    const pill = { rotulo: v.txt, fundo: v.cor === DS.pior ? DS.vermelhoClaro : v.cor === DS.melhor ? DS.verdeClaro : DS.cinzaPill, texto: v.cor };
    _pgPill_(s, x + wb - 40, y0 + 19, 40, 13, pill, 7);
    // Barra: escala = maior entre real e planejado
    const esc = Math.max(c[1], c[2], 1);
    _pgRet_(s, x, y0 + 44, wb, 6, DS.cinzaBarra, { forma: SlidesApp.ShapeType.ROUND_RECTANGLE });
    if (c[1] > 0) _pgRet_(s, x, y0 + 44, Math.max(wb * c[1] / esc, 4), 6, c[1] > c[2] ? DS.pior : DS.brandMed, { forma: SlidesApp.ShapeType.ROUND_RECTANGLE });
    const xp = x + wb * Math.max(c[2], 0) / esc;
    _pgLinha_(s, xp, y0 + 41, xp, y0 + 53, DS.brandDark, 1.25);
    _pgTxt_(s, c[3] + ' ' + _pgMil_(c[2]), x - 4, y0 + 54, wb + 8, 12, { fs: 7, cor: DS.textBody });
  });
  // Rubrica com a maior diferença real × planejado no acumulado
  let maior = null;
  ctx.agg.grupos.forEach(g => g.itens.forEach(it => {
    const sm = _pgSomas_(it, m), d = sm.acumR - sm.acumO;
    if (!maior || Math.abs(d) > Math.abs(maior.d)) maior = { nome: it.nome, d: d };
  }));
  if (maior && Math.abs(maior.d) >= 50) {
    _pgLinha_(s, mX + 12, y0 + 72, mX + wMeio - 12, y0 + 72, DS.lines, 0.75);
    _pgTxt_(s, 'Maior diferença no acumulado: ' + maior.nome + ', ' + (maior.d > 0 ? '+' : '') + _pgMil_(maior.d) + ' mil ' +
      (maior.d > 0 ? 'acima' : 'abaixo') + ' do planejado.', mX + 10, y0 + 74, wMeio - 20, 24,
      { fs: 7, cor: maior.d > 0 ? DS.pior : DS.melhor });
  }

  // METAS ----------------------------------------------------------------
  const xM = mX + wMeio + gap;
  y0 = _pgCard_(s, xM, 74, wMeio, 136, 'METAS 2026', DS.verde);
  if (!ctx.metas) {
    _pgTxt_(s, 'Planilha de metas não encontrada (rodar criarPlanilhaPG).', xM + 12, y0 + 10, wMeio - 24, 40, { fs: 9, cor: DS.textMuted });
  } else {
    const M = ctx.metas;
    _pgTxt_(s, String(M.atingidos), xM + 8, y0 + 4, 70, 32, { fs: 26, negrito: true, fonte: DS.titulos });
    _pgTxt_(s, '/ ' + M.total + ' pontos', xM + 62, y0 + 12, 90, 20, { fs: 10, cor: DS.textMuted });
    _pgTxt_(s, 'mín. ' + PG_METAS_PONTOS_ELEGIVEL + ' para elegibilidade', xM + 8, y0 + 36, 160, 14, { fs: 7.5, cor: DS.textBody });
    const cnt = st => M.metas.filter(x => x.statusAno === st).length;
    const semSt = M.metas.filter(x => !x.statusAno).length;
    const lin = [[DS.verde, cnt('verde') + ' atingida(s)'], [DS.amarelo, cnt('amarelo') + ' em andamento'],
                 [DS.vermelho, cnt('vermelho') + ' não atingida(s)']];
    if (semSt) lin.push(['#CBD5E1', semSt + ' sem status']);
    lin.forEach((l, i) => {
      _pgRet_(s, xM + 172, y0 + 8 + i * 17, 8, 8, l[0], { forma: SlidesApp.ShapeType.ELLIPSE });
      _pgTxt_(s, l[1], xM + 182, y0 + 3 + i * 17, wMeio - 190, 17, { fs: 8.5, cor: DS.textMain });
    });
    if (M.situacao) _pgTxt_(s, 'Situação: ' + M.situacao.toLowerCase(), xM + 8, y0 + 82, wMeio - 20, 12, { fs: 7, cor: DS.textMuted, italico: true });
  }

  // PROJETOS -------------------------------------------------------------
  const wT = PG_W - 2 * mX;
  y0 = _pgCard_(s, mX, 220, wT, 162, 'PROJETOS', DS.brandLight);
  if (!ctx.projetos) {
    _pgTxt_(s, 'Planilha de projetos não encontrada (rodar criarPlanilhaPG).', mX + 12, y0 + 10, wT - 24, 40, { fs: 9, cor: DS.textMuted });
  } else {
    // Esquerda: total + barra de situação + legenda. Meio: concluídos (mais
    // recentes primeiro, com data). Direita: em andamento. Cada item com a área cliente.
    const P = ctx.projetos;
    const n = k => P.filter(p => p.situacao === k).length;
    const partes = [['concluido', 'concluído(s)'], ['em andamento', 'em andamento'], ['pausado', 'pausado(s)']]
      .map(q => ({ k: q[0], rot: q[1], n: n(q[0]), cor: PG_SITUACAO_PROJETO[q[0]].cor })).filter(q => q.n);
    const semSit = P.filter(p => !p.situacao).length;
    if (semSit) partes.push({ k: '', rot: 'sem situação', n: semSit, cor: PG_STATUS_VAZIO.cor });

    const xE = mX + 14, wE = 150;
    _pgTxt_(s, String(P.length), xE - 4, y0, 60, 36, { fs: 30, negrito: true, fonte: DS.titulos });
    _pgTxt_(s, 'projetos\nno ano', xE + 46, y0 + 6, 80, 26, { fs: 8, cor: DS.textBody });
    let xb = xE;
    partes.forEach(q => {
      const w = wE * q.n / Math.max(P.length, 1);
      _pgRet_(s, xb, y0 + 42, Math.max(w - 1.5, 1), 8, q.cor);
      xb += w;
    });
    partes.forEach((q, i) => {
      const yy = y0 + 58 + i * 16;
      _pgRet_(s, xE, yy + 4, 8, 8, q.cor, { forma: SlidesApp.ShapeType.ELLIPSE });
      _pgTxt_(s, String(q.n), xE + 10, yy, 24, 16, { fs: 11, negrito: true, fonte: DS.titulos, cor: q.cor });
      _pgTxt_(s, q.rot, xE + 30, yy, wE - 30, 16, { fs: 8, cor: DS.textBody });
    });

    const lista = (titulo, itens, x, w, cor, comData) => {
      _pgTxt_(s, titulo + ' (' + itens.length + ')', x - 4, y0 - 2, w + 8, 14, { fs: 7.5, negrito: true, fonte: DS.titulos, cor: cor });
      const passo = 12.5, cabe = Math.floor((PG_H - 30 - (y0 + 16)) / passo);
      const vis = itens.length > cabe ? itens.slice(0, cabe - 1) : itens;
      // Área: largura do texto mais longo da lista (Open Sans 6,5pt ≈ 3,3pt/caractere).
      // + ~14pt do recuo interno da caixa de texto (lição 1 do README do repositório).
      const wArea = Math.min(84, Math.max(40, Math.max.apply(null, itens.map(p => p.area.length).concat([0])) * 3.4 + 16));
      const wNome = w - wArea - 4;
      // Open Sans 7,5pt ≈ 4pt/caractere; desconta o recuo interno e a data.
      const maxCh = Math.floor((wNome - 10 - (comData ? 28 : 0)) / 4);
      vis.forEach((p, i) => {
        const yy = y0 + 14 + i * passo;
        _pgRet_(s, x, yy + 4.5, 4, 4, cor, { forma: SlidesApp.ShapeType.ELLIPSE });
        const nome = p.projeto.length > maxCh ? p.projeto.slice(0, maxCh - 1).trim() + '…' : p.projeto;
        _pgTxt_(s, (comData && p.concluidoEm ? _pgDataCurta_(p.concluidoEm) + '  ' : '') + nome, x + 4, yy, wNome + 4, passo, { fs: 7.5, cor: DS.textMain });
        _pgTxt_(s, p.area, x + w - wArea - 4, yy, wArea + 8, passo, { fs: 6.5, cor: DS.textMuted, align: 'R' });
      });
      if (vis.length < itens.length) _pgTxt_(s, '+' + (itens.length - vis.length) + ' outros (ver seção 03)', x + 4, y0 + 14 + vis.length * passo, w, passo, { fs: 7, cor: DS.textMuted, italico: true });
      if (!itens.length) _pgTxt_(s, 'Nenhum.', x + 4, y0 + 14, w, passo, { fs: 7.5, cor: DS.textMuted });
    };
    const xL = xE + wE + 22, wL = (mX + wT - 12 - xL - 18) / 2;
    _pgLinha_(s, xL - 11, y0, xL - 11, PG_H - 36, DS.lines, 0.75);
    lista('CONCLUÍDOS', P.filter(p => p.situacao === 'concluido').sort((a, b) => (b.concluidoEm || 0) - (a.concluidoEm || 0)),
      xL, wL, PG_SITUACAO_PROJETO['concluido'].cor, true);
    _pgLinha_(s, xL + wL + 7, y0, xL + wL + 7, PG_H - 36, DS.lines, 0.75);
    lista('EM ANDAMENTO', _pgProjetosOrdenados_(P.filter(p => p.situacao !== 'concluido')),
      xL + wL + 18, wL, PG_SITUACAO_PROJETO['em andamento'].cor, false);
  }
  _pgRodape_(s, 'Financeiro sem despesa de pessoal. Fontes: ' + ctx.fin.arquivo + ' (CC ' + PG_CENTRO_CUSTO.split(' ')[0] + ') · ' + PG_PLANILHA_NOME + ' (abas METAS e PROJETOS).');
}
