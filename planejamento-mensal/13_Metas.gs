/**
 * ARQUIVO: 13_Metas.gs
 * 02 METAS — painel de metas NO MESMO LAYOUT dos Megas e de Propriedades
 * (megas-mensal/13_Slide_Metas.gs · gerarSlideMetas; propriedades-mensal/
 * 20_Slide_Metas.gs · _renderizarSlideMetas_). Guilherme, 09/12/2026: "as metas
 * tem que ser o painel igual dos megas e de propriedades".
 *
 * Uma tabela só: Meta · Pontos · Direcionador · Unidade · Sentido · Meta Mês ·
 * Real Mês · Status · Meta Ac. · Real Ac. · Status, células de status coloridas
 * (verde/amarelo/vermelho), e a barra "PONTUAÇÃO ACUMULADA … / MÍN. 50" com o
 * selo ELEGÍVEL / NÃO ELEGÍVEL. Saíram os slides de detalhe por meta (os Megas
 * não têm): tag 【PG_META_DETALHE】 em PG_TAGS_RETIRADAS.
 *
 * Fonte: aba METAS da planilha de P&G. As metas de P&G são de entrega (SIM/NÃO):
 * sem as colunas Unidade / Sentido / Meta mês / Meta ano na aba, vale
 * SIM/NÃO · = · SIM (o mesmo das metas de projeto de Propriedades).
 * Pontuação = pontos das metas com Status ano Verde (mesma regra dos Megas).
 */

// Pesos das colunas = os dos Megas (cabem numa linha com fonte 7,5pt).
const PG_METAS_PESOS = [114, 54, 76, 62, 46, 68, 66, 44, 68, 66, 44];

// Cores das células de status = _metasCorStatus_ dos Megas.
const PG_METAS_COR_STATUS = { verde: '#A7E8C0', amarelo: '#FCE49A', vermelho: '#F3A9A9' };

function _pgAvisoSituacao_(ctx, situacao) {
  if (!situacao) return '';
  const alvo = _pgNorm_(_pgMesTexto_(ctx));
  return _pgNorm_(situacao) === alvo ? '' : ' ⚠ Situação de ' + situacao.toLowerCase() + ' (planilha não atualizada para ' +
    _pgMesTexto_(ctx).toLowerCase() + ').';
}

// Status sem preenchimento: SIM → verde, NÃO/vazio → amarelo (regra dos Megas).
function _pgStatusMetaCalc_(manual, real) {
  if (manual) return manual;
  return String(real || '').trim().toUpperCase() === 'SIM' ? 'verde' : 'amarelo';
}

function slideFarolPG_(s, ctx) {
  const DS = CR_DESIGN_SYSTEM, M = ctx.metas;
  const mesTxt = (M.situacao || _pgMesTexto_(ctx)).toLowerCase();
  _pgHeader_(s, 'METAS', 'Objetivos e Resultados · Planejamento & Gestão · ' + mesTxt);

  const soma = PG_METAS_PESOS.reduce((a, b) => a + b, 0);
  const totalW = PG_W - 12;
  const larg = PG_METAS_PESOS.map(p => p / soma * totalW);
  const x0 = Math.round((PG_W - totalW) / 2);
  const xs = []; let acc = x0;
  larg.forEach(w => { xs.push(acc); acc += w; });

  let y = 66;

  // Barra de título
  const tituloH = 22;
  _pgRet_(s, x0, y, totalW, tituloH, DS.brandMed);
  _pgTxt_(s, 'METAS ' + ctx.ano + ' · GERÊNCIA DE PLANEJAMENTO E GESTÃO', x0, y, totalW, tituloH,
    { fs: 11, negrito: true, cor: '#FFFFFF', fonte: DS.titulos, align: 'C' });
  y += tituloH;

  // Cabeçalho das colunas
  const cabH = 28;
  ['META', 'Pontos', 'Direcionador', 'Unidade', 'Sentido', 'Meta Mês', 'Real Mês', 'Status', 'Meta Ac.', 'Real Ac.', 'Status']
    .forEach((t, c) => {
      _pgRet_(s, xs[c], y, larg[c], cabH, DS.brandDark, { borda: '#FFFFFF', peso: 1 });
      _pgTxt_(s, t, xs[c] + 1, y, larg[c] - 2, cabH, { fs: 7, negrito: true, cor: '#FFFFFF', fonte: DS.titulos, align: c === 0 ? 'L' : 'C' });
    });
  y += cabH;

  // Barra de pontuação acima do rodapé de fonte (os Megas não têm rodapé).
  const resumoH = 26, resumoY = PG_H - resumoH - 22;
  const n = M.metas.length;
  const rowH = Math.max(20, Math.min(78, Math.floor((resumoY - 6 - y) / Math.max(1, n))));

  M.metas.forEach((mt, i) => {
    const ry = y + i * rowH;
    const fundo = i % 2 === 0 ? DS.card : '#F8FAFC';
    const prazo = mt.prazo ? ' (' + _pgDataCurta_(mt.prazo) + ')' : '';
    const stMes = _pgStatusMetaCalc_(mt.statusMes, mt.realMes);
    const stAno = _pgStatusMetaCalc_(mt.statusAno, mt.realAno);
    const cel = [mt.meta.toUpperCase() + prazo, String(mt.pontos), mt.direcionador || '-', mt.unidade, mt.sentido,
      mt.metaMes, mt.realMes || '-', null, mt.metaAno, mt.realAno || '-', null];
    cel.forEach((v, c) => {
      const ehStatus = c === 7 || c === 10;
      const cor = ehStatus ? (PG_METAS_COR_STATUS[c === 7 ? stMes : stAno] || DS.lines) : fundo;
      _pgRet_(s, xs[c], ry, larg[c], rowH, cor, { borda: DS.lines, peso: 1 });
      if (ehStatus) return;
      const folga = c === 0 ? 0 : 10;
      _pgTxt_(s, v, xs[c] + 3 - folga, ry, larg[c] - 6 + folga * 2, rowH,
        { fs: c === 0 ? 7.5 : (c === 2 && String(v).length > 12 ? 6.5 : 7.5), negrito: c === 0, align: c === 0 ? 'L' : 'C' });
    });
  });

  // Pontuação (metas com Status ano Verde)
  const elegivel = M.atingidos >= PG_METAS_PONTOS_ELEGIVEL;
  _pgRet_(s, x0, resumoY, totalW, resumoH, DS.brandMed);
  const badgeW = 130, badgeH = 18, badgeX = x0 + totalW - badgeW - 10, badgeY = resumoY + (resumoH - badgeH) / 2;
  _pgTxt_(s, 'PONTUAÇÃO ACUMULADA  •  ' + Math.round(M.atingidos) + ' / ' + Math.round(M.total) + ' PONTOS  •  MÍN. ' +
    PG_METAS_PONTOS_ELEGIVEL + ' P/ ELEGIBILIDADE', x0 + 12, resumoY, totalW - badgeW - 36, resumoH,
    { fs: 9, negrito: true, cor: '#FFFFFF', fonte: DS.titulos });
  _pgRet_(s, badgeX, badgeY, badgeW, badgeH, elegivel ? DS.verde : DS.vermelho, { forma: SlidesApp.ShapeType.ROUND_RECTANGLE });
  _pgTxt_(s, elegivel ? '✓ ELEGÍVEL' : '✗ NÃO ELEGÍVEL', badgeX - 6, badgeY, badgeW + 12, badgeH,
    { fs: 8.5, negrito: true, cor: '#FFFFFF', fonte: DS.titulos, align: 'C' });

  _pgRodape_(s, 'Fonte: ' + PG_PLANILHA_NOME + ', aba METAS. Pontua a meta com Status Ac. verde.' + _pgAvisoSituacao_(ctx, M.situacao));
}
