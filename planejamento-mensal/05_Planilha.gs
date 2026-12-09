/**
 * ARQUIVO: 05_Planilha.gs
 * CRIA A PLANILHA DE P&G (metas e projetos) — rodar UMA vez: criarPlanilhaPG().
 *
 * Carga inicial:
 *  - METAS: as 4 metas do Farol 2026 do Guilherme com a situação de SETEMBRO
 *    (textos de farol-guilherme/Farol.gs, 16/10/2026). Atualizar para o mês do deck.
 *  - PROJETOS: LISTA dos projetos feitos no ano (Guilherme, 12/11/2026: a seção
 *    03 é só essa lista). Carga com o que está registrado (ENTREGAS.md, CLAUDE.md
 *    da pasta 27, Farol); data de conclusão em branco quando não registrada.
 * gerarApresentacaoPG() chama esta função sozinho se a planilha não existir.
 * Se a planilha já existir na pasta, NÃO sobrescreve: só mostra o link.
 */

const PG_CAB_METAS = ['Nº', 'Meta', 'Direcionador', 'Prazo', 'Pontos', 'Real mês', 'Status mês', 'Real ano', 'Status ano',
  'Andamento', 'Próximo passo'];
const PG_CAB_PROJETOS = ['Projeto', 'Área cliente', 'Situação', 'Concluído em', 'O que foi feito'];

function _pgCargaMetas_() {
  const d = (dia, mes) => new Date(2026, mes - 1, dia);
  return [
    [1, 'Plataforma de Utilities Mega Curitiba', 'Projetos', d(30, 11), 30, 'NÃO', 'Amarelo', 'NÃO', 'Amarelo',
      'Equipamentos para monitorar bombas e quadros elétricos entregues e contrato assinado. Orçamentos de instalação: ' +
      '2 visitas recebidas, falta a 3ª.',
      'Receber o 3º orçamento, equalizar as três propostas e subir a compra da instalação.'],
    [2, 'Programa de Excelência 2026', 'Projetos', d(30, 9), 25, 'SIM', 'Verde', 'SIM', 'Verde',
      'Vencedor de 2025 divulgado, book 2026 aprovado, kick off feito e inspeção in loco realizada em setembro. Meta atingida.',
      'Acompanhar o período de não aplicabilidade, aberto até 30/11/2026.'],
    [3, 'Integração das áreas: Facilities, Financeiro e Jurídico', 'Facilities · Financeiro · Jurídico', d(30, 11), 25,
      'NÃO', 'Amarelo', 'NÃO', 'Amarelo',
      'Financeiro: integração feita pela plataforma financeira dos Megas. Jurídico: integração feita; faltam os POPs ' +
      '(manuais e procedimentos).',
      'Elaborar os POPs e manuais da integração entre Facilities, Financeiro e Jurídico.'],
    [4, 'Melhoria na solicitação e controle dos reembolsos', 'Projetos', d(30, 11), 20, 'NÃO', 'Amarelo', 'NÃO', 'Amarelo',
      'Entrevistas com as áreas feitas (Wilson, Cadu, Jonatas e Ricardo) e entrevista com o Financeiro feita.',
      'Juntar a visão das áreas e a do Financeiro e montar a proposta de melhoria.']
  ];
}

function _pgCargaProjetos_() {
  const d = (dia, mes) => new Date(2026, mes - 1, dia);
  // [Projeto, Área cliente, Situação, Concluído em, O que foi feito]
  // Só fatos registrados (ENTREGAS.md, CLAUDE.md da pasta 27, Farol). Data em branco = não registrada.
  return [
    ['Pesquisa de Satisfação Interdepartamental', 'RH', 'Concluído', d(28, 8),
      'Plataforma da pesquisa (formulário e painel do RH) criada e aplicada entre as áreas. Pesquisa encerrada em 28/08.'],
    ['Papo com RH', 'RH', 'Concluído', d(6, 11),
      'Site de inscrição com painel em planilha, lista de espera, convite com sala e Meet, e-mails do RH e relatório mensal em PDF. Manual POP entregue.'],
    ['Agendamento: Apresentação de Inteligência de Mercado', 'Comercial / Marketing', 'Concluído', '',
      'Web App de inscrições integrado a Planilhas e Google Agenda. No ar (versão 7).'],
    ['Reembolsos: processo, manual e procedimento', 'Financeiro', 'Em andamento', '',
      'Entrevistas com as áreas e com o Financeiro; análise e deck do diagnóstico. Meta 2026.'],
    ['Garantias Mega Itajaí F4', 'Engenharia', 'Em andamento', '',
      'Garantias dos contratos e do manual do locatário viram avisos no Infraspeak: 9 de 10 cadastradas.'],
    ['Garantias Mega Curitiba F5B', 'Engenharia', 'Em andamento', '',
      'Manual lido; base para a Engenharia e planilha para o Infraspeak prontas.'],
    ['Revisão dos checklists do Infraspeak', 'Facilities', 'Em andamento', '',
      'Diagnóstico de todos os checklists (sentido, frequência e lacunas) num Web App (v17).'],
    ['Gerador de Parecer Reputacional (Kronoos)', 'Jurídico', 'Em andamento', '',
      'Parecer gerado no Google Docs a partir do Kronoos (v5 no ar, manual pronto). Falta migrar para o Drive do Jurídico.'],
    ['Brigada de Cheias Mega Esteio', 'Facilities', 'Em andamento', '',
      'Certificado, procedimento, cartaz e vídeo da brigada. Certificado aguardando aprovação.'],
    ['Deck mensal de contratos de obra', 'Engenharia', 'Em andamento', '',
      'Gerador do deck mensal de contratos de obra (Mega Curitiba, Fase 7) no Google Slides.'],
    ['Apresentações gerenciais mensais', 'Diretoria', 'Em andamento', '',
      'Geração automática dos decks mensais dos Megas (Curitiba, Esteio, Itajaí), de Propriedades e de P&G.']
  ];
}

function criarPlanilhaPG() {
  const atual = _pgPlanilha_();
  if (atual) {
    Logger.log('A planilha já existe — nada foi alterado: ' + atual.getUrl());
    PropertiesService.getScriptProperties().setProperty(PG_PROP_PLANILHA, atual.getId());
    return;
  }
  const ss = SpreadsheetApp.create(PG_PLANILHA_NOME);
  DriveApp.getFileById(ss.getId()).moveTo(DriveApp.getFolderById(PG_PASTA_ID));

  // CONFIG
  const cfg = ss.getSheets()[0].setName('CONFIG');
  cfg.getRange('A1:B1').setValues([['Situação de metas e projetos em', 'SETEMBRO 2026']]);
  cfg.getRange('A2:B2').setValues([['', 'Mês a que as abas METAS e PROJETOS se referem. Atualizar junto com elas; ' +
    'se for diferente do mês do export, o deck avisa no rodapé.']]);
  cfg.getRange('A1').setFontWeight('bold');
  cfg.setColumnWidth(1, 240); cfg.setColumnWidth(2, 420);

  const montar = (nome, cab, linhas, larguras) => {
    const sh = ss.insertSheet(nome);
    sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold')
      .setBackground(CR_DESIGN_SYSTEM.brandDark).setFontColor('#FFFFFF');
    if (linhas.length) sh.getRange(2, 1, linhas.length, cab.length).setValues(linhas);
    sh.setFrozenRows(1);
    larguras.forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.getRange(2, 1, Math.max(linhas.length, 1) + 40, cab.length).setVerticalAlignment('top').setWrap(true);
    return sh;
  };

  const metas = montar('METAS', PG_CAB_METAS, _pgCargaMetas_(), [40, 260, 160, 90, 60, 70, 90, 70, 90, 360, 300]);
  const regraStatusMeta = SpreadsheetApp.newDataValidation().requireValueInList(['Verde', 'Amarelo', 'Vermelho'], true).build();
  metas.getRange('G2:G60').setDataValidation(regraStatusMeta);
  metas.getRange('I2:I60').setDataValidation(regraStatusMeta);
  metas.getRange('D2:D60').setNumberFormat('dd/mm/yyyy');

  const proj = montar('PROJETOS', PG_CAB_PROJETOS, _pgCargaProjetos_(), [300, 160, 120, 110, 520]);
  proj.getRange('C2:C200').setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(['Concluído', 'Em andamento', 'Pausado'], true).build());
  proj.getRange('D2:D200').setNumberFormat('dd/mm/yyyy');

  PropertiesService.getScriptProperties().setProperty(PG_PROP_PLANILHA, ss.getId());
  Logger.log('✓ Planilha criada: ' + ss.getUrl());
  Logger.log('  Conferir PROJETOS (situação, data de conclusão, o que foi feito) e METAS + CONFIG!B1 (situação do mês do deck).');
}


// ==========================================
// SITUAÇÃO DE NOVEMBRO/2026 NA ABA METAS (usar uma vez)
// ==========================================
// Guilherme, 08/12/2026: as 4 metas de 2026 foram finalizadas até 30/11.
// O conector do Drive não edita célula; esta função grava na aba METAS
// (Real/Status do mês e do ano, Andamento, Próximo passo) e põe o
// CONFIG!B1 = "novembro 2026". Acha a linha pelo Nº da meta e a coluna pelo
// cabeçalho; não mexe em Meta, Prazo nem Pontos. Rodar de novo dá o mesmo
// resultado. Os textos são o mínimo comprovado: complete à mão na planilha
// se quiser mais detalhe no slide.
function registrarMetasNovembro2026() {
  const ss = _pgPlanilha_();
  if (!ss) { Logger.log('✗ ' + PG_PLANILHA_NOME + ' não encontrada.'); return; }
  const sh = ss.getSheetByName('METAS');
  if (!sh) { Logger.log('✗ Aba METAS não existe.'); return; }

  const NOVO = {
    1: { andamento: 'Meta atingida em novembro/2026.',
         proximo:   'Meta atingida.' },
    2: { andamento: 'Vencedor de 2025 divulgado, book 2026 aprovado, kick off feito e inspeção in loco realizada em setembro. Meta atingida.',
         proximo:   'Meta atingida. Período de não aplicabilidade encerrado em 30/11/2026.' },
    3: { andamento: 'Financeiro e Jurídico integrados. POP PRO_02.003 e os 3 manuais do Hub dos Megas entregues em 16/11/2026. Meta atingida.',
         proximo:   'Meta atingida.' },
    4: { andamento: 'Entrevistas com as áreas e com o Financeiro, diagnóstico e possíveis melhorias entregues. Meta atingida.',
         proximo:   'Meta atingida.' }
  };

  const v = sh.getDataRange().getValues();
  const cab = v[0].map(_pgNorm_);
  const col = nome => cab.indexOf(_pgNorm_(nome));
  const c = { n: col('Nº'), rm: col('Real mês'), sm: col('Status mês'), ra: col('Real ano'), sa: col('Status ano'),
              and: col('Andamento'), prox: col('Próximo passo') };
  const faltam = Object.keys(c).filter(k => c[k] < 0);
  if (faltam.length) { Logger.log('✗ Cabeçalho da aba METAS diferente do esperado (faltam: ' + faltam.join(', ') + '). Nada gravado.'); return; }

  let gravadas = 0;
  for (let r = 1; r < v.length; r++) {
    const n = Number(v[r][c.n]);
    const x = NOVO[n];
    if (!x) continue;
    const linha = r + 1;
    const antes = [v[r][c.rm], v[r][c.sm], v[r][c.ra], v[r][c.sa]].join(' / ');
    sh.getRange(linha, c.rm + 1).setValue('SIM');
    sh.getRange(linha, c.sm + 1).setValue('Verde');
    sh.getRange(linha, c.ra + 1).setValue('SIM');
    sh.getRange(linha, c.sa + 1).setValue('Verde');
    sh.getRange(linha, c.and + 1).setValue(x.andamento);
    sh.getRange(linha, c.prox + 1).setValue(x.proximo);
    Logger.log('  Meta ' + n + ' (' + v[r][col('Meta')] + '): ' + antes + ' → SIM / Verde / SIM / Verde');
    gravadas++;
  }
  const cfg = ss.getSheetByName('CONFIG');
  if (cfg) { cfg.getRange(1, 2).setValue('novembro 2026'); Logger.log('  CONFIG!B1 = novembro 2026'); }
  SpreadsheetApp.flush();
  Logger.log((gravadas === 4 ? '✓ ' : '⚠ ') + gravadas + ' de 4 metas gravadas. Confira a aba METAS e rode gerarApresentacaoPG.');
}


// ==========================================
// SITUAÇÃO DE NOVEMBRO/2026 NA ABA PROJETOS (usar uma vez)
// ==========================================
// Conferido com o Guilherme em 09/12/2026 contra ENTREGAS.md, o índice da pasta
// 27 - Projetos e os ajustes do Farol de 30/11 (PROJ_AJUSTES em farol-guilherme/Farol.gs).
// Reembolsos: concluído 30/11 e "Apresentações gerenciais mensais" sai (Guilherme, 09/12).
// Acha a linha pelo nome do projeto (sem acento, "contém") e a coluna pelo cabeçalho.
// Projeto novo: só a Garantias F6 (Guilherme, 09/12). Hub dos Megas, Organograma etc. aguardam decisão dele.
// gerarApresentacaoPG chama esta função uma vez no deck de nov/26 (propriedade
// PG_PROJ_NOV26 marca que já rodou: edição à mão depois disso não é sobrescrita).
// _V3 (09/12, áreas cliente + F6): se uma versão anterior já tiver rodado, roda de novo (mesmo resultado + o novo).
const PG_PROP_PROJ_NOV26 = 'PG_PROJ_NOV26_V3';

function registrarProjetosNovembro2026() {
  const ss = _pgPlanilha_();
  if (!ss) { Logger.log('✗ ' + PG_PLANILHA_NOME + ' não encontrada.'); return; }
  const sh = ss.getSheetByName('PROJETOS');
  if (!sh) { Logger.log('✗ Aba PROJETOS não existe.'); return; }

  const d = (dia, mes) => new Date(2026, mes - 1, dia);
  const NOVO = [
    { contem: 'inteligencia de mercado', concluidoEm: d(22, 10) },
    { contem: 'kronoos', situacao: 'Concluído', concluidoEm: d(30, 10),
      feito: 'Parecer reputacional gerado no Google Docs a partir do Kronoos (v5 no ar, manual pronto).' },
    // Área cliente: Garantias → Facilities, Reembolsos → CR (Guilherme, 09/12/2026).
    { contem: 'garantias mega itajai f4', situacao: 'Concluído', concluidoEm: d(16, 11), area: 'Facilities',
      feito: 'Garantias dos contratos e do manual do locatário cadastradas no Infraspeak, com alerta 3 meses antes. Validado pela Engenharia.' },
    { contem: 'garantias mega curitiba f5b', area: 'Facilities' },
    // Projeto novo na lista (Guilherme, 09/12: "faltou colocar garantias da fase 6"). Dados: ENTREGAS.md, 01/12/2026.
    { contem: 'garantias mega curitiba f6', adicionar: ['Garantias Mega Curitiba F6', 'Facilities', 'Concluído', d(1, 12),
      'Garantias da Fase 6 (Armazém 5) cadastradas no Infraspeak: 16 cadastros de 13 documentos, com alerta 3 meses antes.'] },
    { contem: 'contratos de obra', situacao: 'Concluído', concluidoEm: d(27, 11),
      feito: 'Painel web para a Engenharia gerar o deck mensal de contratos de obra de qualquer projeto, com atualização automática.' },
    { contem: 'reembolsos', situacao: 'Concluído', concluidoEm: d(30, 11), area: 'CR',
      feito: 'Entrevistas com as áreas e com o Financeiro, diagnóstico e possíveis melhorias entregues. Meta 2026 atingida.' },
    { contem: 'revisao dos checklists', feito: 'Diagnóstico de todos os checklists (sentido, frequência e lacunas) num Web App (v29).' },
    { contem: 'apresentacoes gerenciais mensais', remover: true }
  ];

  const v = sh.getDataRange().getValues();
  const cab = v[0].map(_pgNorm_);
  const c = { proj: cab.indexOf('projeto'), area: cab.indexOf('area cliente'), sit: cab.indexOf('situacao'), em: cab.indexOf('concluido em'), feito: cab.indexOf('o que foi feito') };
  const faltam = Object.keys(c).filter(k => c[k] < 0);
  if (faltam.length) { Logger.log('✗ Cabeçalho da aba PROJETOS diferente do esperado (faltam: ' + faltam.join(', ') + '). Nada gravado.'); return; }

  const remover = [];
  let feitos = 0;
  NOVO.forEach(x => {
    const r = v.findIndex((l, i) => i > 0 && _pgNorm_(l[c.proj]).indexOf(x.contem) >= 0);
    if (x.adicionar) {   // projeto novo: só acrescenta se ainda não estiver na aba (rodar de novo não duplica)
      if (r >= 0) { Logger.log('  ' + v[r][c.proj] + ': já está na aba'); feitos++; return; }
      const linha = Array(v[0].length).fill('');
      [c.proj, c.area, c.sit, c.em, c.feito].forEach((col, j) => { linha[col] = x.adicionar[j]; });
      sh.appendRow(linha);
      Logger.log('  ' + x.adicionar[0] + ': acrescentado (' + x.adicionar[2] + ' ' + _pgDataCurta_(x.adicionar[3]) + ')');
      feitos++;
      return;
    }
    if (r < 0) { Logger.log('  ⚠ Projeto não achado: "' + x.contem + '" (nada gravado para ele).'); return; }
    const linha = r + 1;
    if (x.remover) { remover.push(linha); Logger.log('  ' + v[r][c.proj] + ': retirado da lista'); feitos++; return; }
    if (x.area) sh.getRange(linha, c.area + 1).setValue(x.area);
    if (x.situacao) sh.getRange(linha, c.sit + 1).setValue(x.situacao);
    if (x.concluidoEm) sh.getRange(linha, c.em + 1).setValue(x.concluidoEm);
    if (x.feito) sh.getRange(linha, c.feito + 1).setValue(x.feito);
    Logger.log('  ' + v[r][c.proj] + ': ' + [x.area && 'área ' + x.area, x.situacao, x.concluidoEm && _pgDataCurta_(x.concluidoEm)].filter(Boolean).join(' ') + (x.feito ? ' (texto atualizado)' : ''));
    feitos++;
  });
  remover.sort((a, b) => b - a).forEach(l => sh.deleteRow(l));   // de baixo para cima: as linhas não andam
  SpreadsheetApp.flush();
  PropertiesService.getScriptProperties().setProperty(PG_PROP_PROJ_NOV26, new Date().toISOString());
  Logger.log((feitos === NOVO.length ? '✓ ' : '⚠ ') + feitos + ' de ' + NOVO.length + ' ajustes gravados na aba PROJETOS.');
}
