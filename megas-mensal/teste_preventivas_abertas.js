// Teste do slide de Preventivas com a lista de CHECKLISTS NÃO FECHADOS
// (pedido do Guilherme, 08/12/2026: NOV/26 saiu com SLA 100% e "Nenhum
// desvio", mas 214 previstas x 206 realizadas — 8 abertos que não apareciam).
// Rodar: node megas-mensal/teste_preventivas_abertas.js
const fs = require('fs'), path = require('path'), dir = __dirname;

global.Logger = { log: () => {} };
let src = '';
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.gs')).sort())
  src += fs.readFileSync(path.join(dir, f), 'utf8').replace(/^(const|let) /gm, 'var ') + '\n';

// ---- Dublê do SlidesApp que registra cada forma e o texto final ----
let formas = [];
function textRange(forma) {
  const estilo = new Proxy({}, { get: () => function () { return this; } });
  const tr = {
    setText: (t) => { forma.texto = String(t); return tr; },
    appendText: (t) => { forma.texto = (forma.texto || '') + t; return { getTextStyle: () => estilo }; },
    getTextStyle: () => estilo,
    getParagraphStyle: () => ({ setParagraphAlignment() { return this; }, setLineSpacing(v) { if (v < 100) throw new Error('Invalid argument: spacing'); return this; } }),
    getRange: () => ({ getTextStyle: () => estilo })
  };
  return tr;
}
function novaForma(tipo, x, y, w, h) {
  [x, y, w, h].forEach(v => { if (typeof v !== 'number' || isNaN(v)) throw new Error('geometria inválida ' + tipo); });
  if (w < 0 || h < 0) throw new Error('dimensão negativa ' + tipo);
  const f = { tipo, x, y, w, h, texto: '' };
  formas.push(f);
  const fill = { setSolidFill(c) { if (c === undefined) throw new Error('cor undefined'); return this; }, setTransparent() { return this; } };
  return {
    getText: () => textRange(f), getFill: () => fill,
    getBorder: () => ({ setTransparent() { return this; }, setWeight() { return this; }, getLineFill: () => fill }),
    setContentAlignment() { return this; }, getLineFill: () => fill, setWeight() { return this; }
  };
}
const slide = {
  insertShape: (t, x, y, w, h) => novaForma(t, x, y, w, h),
  insertLine: (t, x1, y1, x2, y2) => novaForma('LINE', x1, y1, Math.abs(x2 - x1), Math.abs(y2 - y1)),
  insertImage: () => ({ setLeft() { return this; }, setTop() { return this; }, setWidth() { return this; }, setHeight() { return this; }, getWidth: () => 10, getHeight: () => 10 }),
  getBackground: () => ({ setSolidFill() {} })
};
global.SlidesApp = {
  ShapeType: new Proxy({}, { get: (_, k) => k }), ParagraphAlignment: {}, ContentAlignment: {},
  PredefinedLayout: { BLANK: 'BLANK' }
};
(0, eval)(src);

let falhas = 0, total = 0;
const ok = (n, c) => { total++; if (!c) falhas++; console.log((c ? 'OK    ' : 'FALHA ') + n); };

// ---- 1) Contagem na base: abertas = previstas − realizadas, por equipe ----
const nov = (d) => new Date(Date.UTC(2026, 10, d));
const it = (desc, estado, sla, quem, d) => ({ rawDesc: desc, descricao: desc, estado, sla, fechadoPor: quem, dtAgendado: nov(d), dtFechado: estado === 'Fechado' ? nov(d) : null });
const itens = [
  it('Limpeza de calhas', 'Fechado', 'Cumprido', 'Facilities', 3),
  it('Inspeção quadro elétrico', 'Aberto', '', '', 4),
  it('Inspeção quadro elétrico', 'Aberto', '', '', 5),
  it('Manutenção portão - Terceiros', 'Em andamento', '', '', 6),
  it('Teste de bombas', 'Fechado', 'Não cumprido', 'Facilities', 7),
  { rawDesc: 'Outubro aberto', descricao: '', estado: 'Aberto', sla: '', fechadoPor: '', dtAgendado: new Date(Date.UTC(2026, 9, 20)), dtFechado: null }
];
const c = _contarPreventivasBD_(itens, 2026, 10);
ok('previstas 5, realizadas 2', c.mPrevistas === 5 && c.mRealizadas === 2);
ok('3 abertas no mês (outubro fica de fora)', c.abertas.length === 3);
ok('abertas = previstas − realizadas', c.abertas.length === c.mPrevistas - c.mRealizadas);
ok('equipe das abertas: 2 Facilities, 1 Terceiros', c.countsAbertas.facilities === 2 && c.countsAbertas.terceiros === 1);
const ag = _agruparServicosPreventiva_(c.abertas);
ok('descrição repetida vira "(2x)"', ag.some(g => /\(2x\)$/.test(g.text)) && ag.length === 2);

// ---- 2) Slide: card dividido ----
const PW = 720, PH = 405;
function desenhar(dados) {
  formas = [];
  _desenharListaServicos(slide, 50, 245, PW - 100, PH - 245 - 20, dados);
  return formas;
}
const txt = (fs_) => fs_.map(f => f.texto).join('\n');
const base = { counts: { facilities: 0, terceiros: 0 }, servicosForaSla: [] };

let f = desenhar(Object.assign({}, base, {
  naoFechados: [{ text: 'Inspeção quadro elétrico (2x)', type: 'FACILITIES' }, { text: 'Manutenção portão', type: 'TERCEIROS' }],
  countsNaoFechados: { facilities: 2, terceiros: 1 }, totalNaoFechados: 3
}));
let t = txt(f);
ok('título da metade direita com o total', t.includes('CHECKLISTS NÃO FECHADOS (3)'));
ok('metade esquerda mantém "Nenhum desvio registrado."', t.includes('Nenhum desvio registrado.'));
ok('chips das abertas', t.includes('Facilities: 2') && t.includes('Terceiros: 1'));
ok('lista dos abertos aparece', t.includes('Inspeção quadro elétrico (2x)') && t.includes('Manutenção portão'));
ok('nenhuma forma sai da página', f.every(s => s.x >= 0 && s.y >= 0 && s.x + s.w <= PW + 1 && s.y + s.h <= PH + 1));

// Mês sem abertos
f = desenhar(Object.assign({}, base, { naoFechados: [], countsNaoFechados: { facilities: 0, terceiros: 0 }, totalNaoFechados: 0 }));
ok('sem abertos: "Todos os checklists fechados."', txt(f).includes('Todos os checklists fechados.'));

// Lista longa nas duas metades: corta e mostra "+N outros"
const muitos = Array.from({ length: 14 }, (_, i) => ({ text: 'Verificação de iluminação de emergência do galpão ' + (i + 1) + ' bloco norte', type: i % 2 ? 'TERCEIROS' : 'FACILITIES' }));
f = desenhar({ counts: { facilities: 7, terceiros: 7 }, servicosForaSla: muitos, naoFechados: muitos, countsNaoFechados: { facilities: 7, terceiros: 7 }, totalNaoFechados: 14 });
const listas = f.filter(s => s.texto.includes('• '));
ok('duas listas (uma por metade)', listas.length === 2);
ok('"+N outros" nas duas', listas.every(s => /\+\d+ outros/.test(s.texto)));
const contaItens = (s) => (s.texto.match(/• /g) || []).length + Number((s.texto.match(/\+(\d+) outros/) || [0, 0])[1]);
ok('itens mostrados + "outros" = 14', listas.every(s => contaItens(s) === 14));
const alturaLinha = 9 * 1.2 * 1.3;
ok('linhas cabem na altura da caixa', listas.every(s => s.texto.split('\n').filter(Boolean).length * alturaLinha <= s.h));
ok('itens longos cortados com "…" e cabem numa linha', listas.every(s => s.texto.split('\n').filter(l => l.startsWith('• ')).every(l =>
  l.endsWith('…') && _gLarguraTexto_(l, 9, 'Montserrat', true) <= s.w - _G_RECUO_TEXTBOX)));
ok('nenhuma forma sai da página (lista longa)', f.every(s => s.x >= 0 && s.y >= 0 && s.x + s.w <= PW + 1 && s.y + s.h <= PH + 1));

// Reserva (aba digitada, sem naoFechados): layout antigo, card inteiro
f = desenhar({ counts: { facilities: 1, terceiros: 0 }, servicosForaSla: [{ text: 'Teste de bombas', type: 'FACILITIES' }] });
t = txt(f);
ok('reserva: título antigo e sem metade de abertos', t.includes('RELAÇÃO DE SERVIÇOS QUE NÃO CUMPRIRAM O SLA') && !t.includes('NÃO FECHADOS'));

console.log('\n' + (total - falhas) + '/' + total + ' OK');
process.exit(falhas ? 1 : 0);
