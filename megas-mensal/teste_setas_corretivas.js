// Teste das setas "vs mês anterior" de Corretivas (erro de out e nov/26: comparava
// com junho) e da rotina 06_Ajustes_Nov26. Rodar: node megas-mensal/teste_setas_corretivas.js
const fs = require('fs'), path = require('path'), dir = __dirname;
let log = []; global.Logger = { log: m => log.push(String(m)) };
let src = '';
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.gs')).sort())
  src += fs.readFileSync(path.join(dir, f), 'utf8').replace(/^(const|let) /gm, 'var ') + '\n';
global.SlidesApp = { ShapeType: {}, ParagraphAlignment: {}, ContentAlignment: {}, PredefinedLayout: {},
  PageElementType: { GROUP: 'G', SHAPE: 'S', TABLE: 'T' }, CellMergeState: { MERGED: 'M' } };
global.SpreadsheetApp = { openById() { throw new Error('sem planilha no teste'); } };
(0, eval)(src);
let falhas = 0, total = 0;
const ok = (n, c) => { total++; if (!c) falhas++; console.log((c ? 'OK    ' : 'FALHA ') + n); };

// ---- 1) Gerador ----
let ref = { ano: 2026, index: 10, siglaAno: 'NOV/26' }, itens = [], hist = {};
obterMesReferencia_ = () => ref; _lerBdCorretivasCru_ = () => itens; lerHistoricoValidado = i => hist[i] || [];
setProjetoAtivo('CURITIBA');
const cham = (cri, fec) => ({ dtReporte: cri, dtFechado: fec || null, estado: fec ? 'Fechado' : 'Aberto' });
const D = (a, m, d) => new Date(Date.UTC(a, m - 1, d));
const kpi = (d, t) => d.mensal.kpis.find(k => k.l.includes(t));
itens = [cham(D(2026,10,1), D(2026,10,3)), cham(D(2026,10,1), D(2026,10,5)), cham(D(2026,10,9), D(2026,10,10)),
         cham(D(2026,11,2), D(2026,11,3)), cham(D(2026,11,4)), cham(D(2026,11,5)), cham(D(2026,11,30)), cham(D(2026,6,1), D(2026,6,2))];
hist = { 'Chamados criados': [{ ord: 202606, valor: 17 }], 'Chamados fechados': [{ ord: 202606, valor: 7 }],
         'Índice de disponibilidade': [{ ord: 202610, valor: 92.45, bruto: '92,45' }, { ord: 202611, valor: 92.41, bruto: '92,41' }] };
let d = obterDadosCorretivasV6();
ok('criados: 4 em nov − 3 em out = +1 (não contra junho)', kpi(d, 'criados').v === '4' && kpi(d, 'criados').delta === 1);
ok('fechados: 1 − 3 = −2', kpi(d, 'fechados').v === '1' && kpi(d, 'fechados').delta === -2);
ok('tempo: 24h − média(48,96,24)=56h = −32', kpi(d, 'Tempo').delta === -32);
ok('disponibilidade segue no histórico: −0,04', kpi(d, 'disponibilidade').delta === -0.04);
hist['Índice de disponibilidade'] = [{ ord: 202606, valor: 90 }, { ord: 202611, valor: 92.41, bruto: '92,41' }];
ok('histórico sem o mês anterior = sem seta', kpi(obterDadosCorretivasV6(), 'disponibilidade').delta === null);
ref = { ano: 2027, index: 0, siglaAno: 'JAN/27' };
itens = [cham(D(2026,12,1), D(2026,12,2)), cham(D(2027,1,5)), cham(D(2027,1,6))];
d = obterDadosCorretivasV6();
ok('janeiro compara com dezembro do ano anterior', kpi(d, 'criados').delta === 1 && kpi(d, 'fechados').delta === -1);
ok('nenhum fechado no mês = sem seta de tempo', kpi(d, 'Tempo').delta === null);
ok('acumulado de janeiro não puxa dezembro', d.anual.kpis[0].v === '2');

// ---- 2) Ajustes nos decks (dublê do Slides) ----
const mkTr = b => ({ asString: () => b.t + '\n',
  replaceAllText(a, c) { b.t = b.t.split(a).join(c); return 1; },
  getRange: (i, f) => ({ getTextStyle: () => ({ setForegroundColor(c) { b.cor = b.t.slice(i, f) + '|' + c; } }) }) });
const el = b => b.grupo ? { getPageElementType: () => 'G', asGroup: () => ({ getChildren: () => b.grupo.map(el) }) }
  : { getPageElementType: () => 'S', asShape: () => ({ getText: () => mkTr(b) }) };
let decks = {}, salvos = 0;
SlidesApp.openById = id => ({ saveAndClose() { salvos++; }, getSlides: () => decks[id].map(s => ({ getPageElements: () => s.map(el) })) });
const montar = () => { decks = {}; _AJUSTES_NOV26_.forEach(a => {
  const porSlide = {}; const extra = [];
  a.regras.forEach(r => { for (let i = 0; i < (r.n || 1); i++) {
    const b = { t: r.caixa != null ? r.caixa : 'antes ' + r.trocas[0][0] + ' depois' };
    if (r.slide) (porSlide[r.slide] = porSlide[r.slide] || [{ t: r.slide }]).push(b); else extra.push([{ grupo: [b] }]); } });
  decks[a.id] = Object.values(porSlide).concat(extra, [[{ t: '148' }, { t: '▬ 0' }, { t: '61' }]]);   // iguais, em outro slide
}); };
const nRegras = _AJUSTES_NOV26_.reduce((s, a) => s + a.regras.length, 0);
montar(); const foto = JSON.stringify(decks);
let r = conferirAjustesNov26();
ok('conferir: todas as ' + nRegras + ' regras a trocar e nada gravado', r.pendente === nRegras && JSON.stringify(decks) === foto && salvos === 0);
r = aplicarAjustesNov26();
ok('aplicar: todas trocadas, nenhuma pulada', r.feito === nRegras && r.pulado === 0 && r.pendente === 0);
const tudo = JSON.stringify(decks);
ok('Curitiba: 18   ▼ −15 em vermelho', tudo.includes('"18   ▼ −15","cor":"▼ −15|' + CORES.cardRed));
ok('Itajaí: 93,5   ▲ +1 em verde e tempo sem seta', tudo.includes('"93,5   ▲ +1","cor":"▲ +1|' + CORES.cardGreen) && tudo.includes('"1.946h"'));
ok('caixas iguais em outros slides ficam intactas', Object.values(decks).every(s => s[s.length - 1].map(b => b.t).join() === '148,▬ 0,61'));
const s1 = salvos; r = aplicarAjustesNov26();
ok('rodar de novo não muda nada', r.ja === nRegras && salvos === s1 && JSON.stringify(decks) === tudo);
montar(); decks[_AJUSTES_NOV26_[0].id][0].push({ t: '18   ▲ +11' });
r = aplicarAjustesNov26();
ok('caixa duplicada: pula só essa regra', r.pulado === 1 && r.feito === nRegras - 1);
console.log('\n' + (total - falhas) + '/' + total + ' OK');
process.exit(falhas ? 1 : 0);
