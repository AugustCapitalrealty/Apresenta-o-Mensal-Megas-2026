/**
 * ARQUIVO: 06_Ajustes_Nov26.gs
 * SEÇÃO:   SUPORTE — correções pontuais nos 4 decks de NOVEMBRO/2026
 * DESCRIÇÃO: troca só o trecho errado dentro da caixa de texto que já existe.
 *            Não regera, não apaga e não move nada, para preservar o que os
 *            supervisores editaram. Pode apagar este arquivo depois do envio.
 *
 *   conferirAjustesNov26()  só lê e lista no log o que seria trocado
 *   aplicarAjustesNov26()   troca, reabre o deck e confere
 *
 * Trava: cada regra diz quantas caixas espera achar (n). Se achar outro
 * número, não mexe naquela regra e avisa. Rodar duas vezes não estraga.
 */
const _AJ_BOM_ = 'bom', _AJ_RUIM_ = 'ruim';   // verde / vermelho, como no gerador
const _AJ_COR_ = 'INDICADORES DE CORRETIVAS';
const _AJ_DASH_ = 'Chamados facilities (Qtd)';
const _AJ_METAS_ = 'Objetivos e Resultados · SUPERVISOR';

// slide: texto que identifica o slide (sem ele = deck inteiro)
// caixa: texto INTEIRO da caixa (sem ele = caixa que contém o 1º "de")
// trocas: [de, para, cor da seta]
const _AJUSTES_NOV26_ = [
  { nome: 'Mega Curitiba', id: '1HyGNSIB9EFFI_fZncuQAiQuHavBsqz6TxUt60EdJNSk', regras: [
    { slide: _AJ_COR_, caixa: '15   ▼ −2',         trocas: [['▼ −2', '▲ +5', _AJ_RUIM_]] },
    { slide: _AJ_COR_, caixa: '18   ▲ +11',        trocas: [['▲ +11', '▼ −15', _AJ_RUIM_]] },
    { slide: _AJ_COR_, caixa: '1.620h   ▲ +1.609', trocas: [['▲ +1.609', '▼ −4.496', _AJ_BOM_]] },
    { slide: _AJ_DASH_, caixa: '148', trocas: [['148', '147']] },
    { slide: _AJ_DASH_, caixa: '151', trocas: [['151', '150']] },
    { trocas: [['78 .857', '78.857']] },
    { trocas: [['Nenhuma ocorrências', 'Nenhuma ocorrência']] }
  ] },
  { nome: 'Mega Itajaí', id: '1HuRSl8nGiQKb_S827VLM7ar3dyF7YP20G3biHo63iaA', regras: [
    { slide: _AJ_COR_, caixa: '24   ▲ +5',         trocas: [['▲ +5', '▲ +2', _AJ_RUIM_]] },
    { slide: _AJ_COR_, caixa: '27   ▼ −1',         trocas: [['▼ −1', '▲ +5', _AJ_BOM_]] },
    { slide: _AJ_COR_, caixa: '1.946h   ▲ +1.935', trocas: [['   ▲ +1.935', '']] },
    { slide: _AJ_COR_, caixa: '92,5   ▬ 0',        trocas: [['92,5', '93,5'], ['▬ 0', '▲ +1', _AJ_BOM_]] },
    { slide: _AJ_COR_, caixa: '92,8   ▬ 0',        trocas: [['92,8', '92,86'], ['▬ 0', '▲ +0,06', _AJ_BOM_]] },
    { slide: _AJ_METAS_, caixa: '92,5%',   trocas: [['92,5%', '93,5%']] },
    { slide: _AJ_METAS_, caixa: '▬ 0',     trocas: [['▬ 0', '▲ +1', _AJ_BOM_]] },
    { slide: _AJ_METAS_, caixa: '92,8%',   trocas: [['92,8%', '92,86%']] },
    { slide: _AJ_METAS_, caixa: '▼ −0,03', trocas: [['▼ −0,03', '▲ +0,06', _AJ_BOM_]] },
    { slide: _AJ_METAS_, caixa: '99,44%',  trocas: [['99,44%', '99,43%']] },
    { slide: _AJ_METAS_, caixa: '▲ +0,45', trocas: [['▲ +0,45', '▲ +0,44', _AJ_BOM_]] },
    { trocas: [['equipamentos paras cancelas', 'equipamentos para as cancelas']] },
    { trocas: [['HOUSEKEEPIG', 'HOUSEKEEPING']], n: 2 }
  ] },
  { nome: 'Mega Esteio', id: '1mTWnUWUyHi_m6-fIBmIS9GePyfhJXlmxN_9k0-oYg1g', regras: [
    { slide: _AJ_COR_, caixa: '32   ▼ −11',        trocas: [['▼ −11', '▲ +10', _AJ_RUIM_]] },
    { slide: _AJ_COR_, caixa: '41   ▬ 0',          trocas: [['▬ 0', '▲ +4', _AJ_BOM_]] },
    { slide: _AJ_COR_, caixa: '1.766h   ▲ +1.761', trocas: [['   ▲ +1.761', '']] },
    { slide: _AJ_DASH_, caixa: '61', trocas: [['61', '58']] },
    { trocas: [['devido a vida dos', 'devido à vinda dos']] },
    { trocas: [['TRATOR 03 ANDA ESTE ANO', 'TRATOR 03 AINDA ESTE ANO']] },
    { trocas: [['12/31/2030', '31/12/2030']] }
  ] },
  { nome: 'Propriedades', id: '1zyqxZmmRCAVScQwAfQ0CE94pwBf-n1dyWr-zUhcVWaQ', regras: [
    { trocas: [['OUTUBRO 2026', 'NOVEMBRO 2026']], n: 4 },
    { trocas: [['PENDÊNCIAS EM ABERTO (44)', 'PENDÊNCIAS EM ABERTO (43)']], n: 6 },
    { trocas: [['1ª semestre', '1º semestre']] }
  ] }
];

function conferirAjustesNov26() { return _ajRodar_(false); }
function aplicarAjustesNov26()  { return _ajRodar_(true);  }

function _ajRodar_(gravar) {
  const inicio = Date.now(), linhas = [], tot = { feito: 0, pendente: 0, ja: 0, pulado: 0 };
  let faltouTempo = false;
  _AJUSTES_NOV26_.forEach(alvo => {
    if (Date.now() - inicio > 240000) {      // limite do Apps Script: 6 min
      faltouTempo = true;
      linhas.push('⚠ ' + alvo.nome + ': não deu tempo. Rode a mesma função de novo.');
      return;
    }
    linhas.push('── ' + alvo.nome);
    try {
      let deck = SlidesApp.openById(alvo.id);
      const antes = _ajAvaliar_(deck, alvo.regras);
      if (gravar && antes.some(r => r.estado === 'pendente')) {
        antes.filter(r => r.estado === 'pendente').forEach(r => r.caixas.forEach(c => _ajTrocar_(c.ler, r.regra)));
        deck.saveAndClose();
        deck = SlidesApp.openById(alvo.id);
      }
      const depois = gravar ? _ajAvaliar_(deck, alvo.regras) : antes;
      depois.forEach((r, i) => {
        const estava = antes[i];
        let marca;
        if (gravar && estava.estado === 'pendente' && r.estado === 'ja') { marca = '✓ trocado'; tot.feito++; }
        else if (r.estado === 'ja')       { marca = '✓ já estava certo'; tot.ja++; }
        else if (r.estado === 'pendente') { marca = gravar ? '✗ NÃO GRAVOU' : '→ a trocar'; tot.pendente++; }
        else { marca = '⚠ PULADO (esperava ' + (r.regra.n || 1) + ' caixa(s), achou ' + r.achou + ')'; tot.pulado++; }
        const onde = (estava.caixas.length ? estava.caixas : r.caixas).map(c => c.slide).join(', ');
        linhas.push('  ' + marca + (onde ? ' · slide ' + onde : '') + ' · ' +
          r.regra.trocas.map(t => '"' + t[0].trim() + '" → "' + (t[1] || 'sem seta') + '"').join(' e '));
      });
    } catch (e) {
      tot.pulado += alvo.regras.length;
      linhas.push('  ⚠ ERRO: ' + e.message);
    }
  });
  linhas.push('');
  linhas.push(gravar
    ? 'FIM: ' + tot.feito + ' trocado(s), ' + tot.ja + ' já certo(s), ' + tot.pulado + ' pulado(s), ' + tot.pendente + ' não gravado(s).'
    : 'SÓ CONFERÊNCIA, nada foi alterado: ' + tot.pendente + ' a trocar, ' + tot.ja + ' já certo(s), ' + tot.pulado + ' pulado(s).');
  if (faltouTempo) linhas.push('FALTOU TEMPO: rode de novo para completar.');
  Logger.log(linhas.join('\n'));
  return tot;
}

// Estado de cada regra no deck: pendente (achou o errado), ja (achou o certo)
// ou pulado (nem um nem outro na quantidade esperada).
function _ajAvaliar_(deck, regras) {
  const caixas = [], textoSlide = {};
  deck.getSlides().forEach((s, i) => {
    const doSlide = [];
    s.getPageElements().forEach(el => _ajColher_(el, doSlide));
    doSlide.forEach(c => { c.slide = i + 1; caixas.push(c); });
    textoSlide[i + 1] = doSlide.map(c => c.txt).join('\n');
  });
  return regras.map(regra => {
    const n = regra.n || 1;
    const noSlide = c => !regra.slide || textoSlide[c.slide].indexOf(regra.slide) >= 0;
    const alvoDepois = regra.caixa == null ? null
      : regra.trocas.reduce((t, par) => t.replace(par[0], () => par[1]), regra.caixa);
    const errado = caixas.filter(c => noSlide(c) &&
      (regra.caixa != null ? c.txt === regra.caixa : c.txt.indexOf(regra.trocas[0][0]) >= 0));
    if (errado.length === n) return { regra: regra, estado: 'pendente', caixas: errado, achou: n };
    const certo = caixas.filter(c => noSlide(c) &&
      (regra.caixa != null ? c.txt === alvoDepois : c.txt.indexOf(regra.trocas[0][1]) >= 0));
    if (!errado.length && certo.length >= n) return { regra: regra, estado: 'ja', caixas: certo, achou: 0 };
    return { regra: regra, estado: 'pulado', caixas: [], achou: errado.length };
  });
}

// Junta todas as caixas de texto, inclusive dentro de grupo e de tabela.
function _ajColher_(el, saida) {
  const T = SlidesApp.PageElementType, tipo = el.getPageElementType();
  const add = ler => {
    const txt = ler().asString().replace(/\n+$/, '');
    if (txt) saida.push({ ler: ler, txt: txt });
  };
  if (tipo === T.GROUP) el.asGroup().getChildren().forEach(f => _ajColher_(f, saida));
  else if (tipo === T.SHAPE) add(() => el.asShape().getText());
  else if (tipo === T.TABLE) {
    const tb = el.asTable();
    for (let r = 0; r < tb.getNumRows(); r++) {
      for (let c = 0; c < tb.getNumColumns(); c++) {
        const cel = tb.getCell(r, c);
        if (cel.getMergeState() !== SlidesApp.CellMergeState.MERGED) add(() => cel.getText());
      }
    }
  }
}

function _ajTrocar_(ler, regra) {
  regra.trocas.forEach(par => {
    ler().replaceAllText(par[0], par[1], true);
    if (!par[2]) return;
    const tr = ler(), ini = tr.asString().indexOf(par[1]);
    if (ini >= 0) tr.getRange(ini, ini + par[1].length).getTextStyle()
      .setForegroundColor(par[2] === _AJ_BOM_ ? CORES.cardGreen : CORES.cardRed);
  });
}

// Confere o conserto do gerador com a base real, sem tocar em deck nenhum:
// lista as setas que o slide de Corretivas teria hoje. Só lê.
function conferirSetasCorretivas() {
  ['CURITIBA', 'ITAJAI', 'ESTEIO'].forEach(cid => {
    setProjetoAtivo(cid);
    const d = obterDadosCorretivasV6(), a = obterFluxoCorretivasBD_(-1) || {};
    Logger.log(getProjetoAtivo().nome + ' · ' + obterMesReferencia_().siglaAno + '\n' +
      d.mensal.kpis.map(k => '  ' + k.l + ': ' + k.v + '  ' + tendenciaTexto_(k.delta, k.menor).txt).join('\n') +
      '\n  mês anterior na BD: criados ' + a.mCriados + ', fechados ' + a.mFechados +
      ', tempo ' + (a.mTempoH == null ? '—' : Math.round(a.mTempoH) + 'h'));
  });
}
