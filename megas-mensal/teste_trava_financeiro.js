// Teste da busca do financeiro pela pasta e da TRAVA DO MÊS (08/12/2026).
// Motivo: em 07/12/2026 as planilhas de outubro foram para a lixeira, as de
// novembro foram criadas, o código seguia com os IDs velhos e o openById abriu
// o arquivo da lixeira sem erro — os 3 decks saíram com o financeiro errado.
// Rodar: node megas-mensal/teste_trava_financeiro.js
const fs = require('fs'), path = require('path'), dir = __dirname;

const M = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
// Export no formato da controladoria: 1ª linha vazia, cabeçalho na 2ª,
// "Orç Fev/25" errado de propósito, Real até `ultimoReal`, Ritmo depois.
function planilha(ultimoReal, opts) {
  opts = opts || {};
  const hdr = [''];
  M.forEach((m, i) => hdr.push('Orç ' + m + (i == 1 ? '/25' : '/26'),
    (i <= ultimoReal ? 'Real ' : 'Ritmo ') + m + '/26', 'Variação R$'));
  const lin = (nome) => { const l = [nome]; for (let i = 0; i < 12; i++)
    l.push('(100,00)', (opts.zerarUltimo && i === ultimoReal) ? '0,00' : '(200,00)', '0,00'); return l; };
  const tab = [new Array(hdr.length).fill(''), hdr, lin('Despesa de pessoal'), lin('energia eletrica')];
  return { getDataRange: () => ({ getValues: () => tab, getDisplayValues: () => tab }), getName: () => 'aba1' };
}

let arquivos = [], planilhas = {}, mesB1 = 'NOVEMBRO 2026', log = [], limpou = 0, gerou = [];
const arq = (id, nome, dia, lixo) => ({ getId: () => id, getName: () => nome, isTrashed: () => !!lixo,
  getLastUpdated: () => new Date(2026, 11, dia) });

global.Logger = { log: (s) => log.push(String(s)) };
global.MimeType = { GOOGLE_SHEETS: 'sheets' };
global.DriveApp = {
  getFolderById: () => ({ getFilesByType: () => { let i = 0; return { hasNext: () => i < arquivos.length, next: () => arquivos[i++] }; } }),
  getFileById: (id) => arquivos.find(a => a.getId() === id)
};
const dados = { getRange: () => ({ getValue: () => mesB1, getDisplayValue: () => mesB1 }) };
global.SpreadsheetApp = { openById: (id) => ({
  getSheets: () => [planilhas[id]],
  getSheetByName: (n) => n === 'DADOS' ? dados : (n === 'FINANCEIRO BRIDGE' ? planilhas.LEGADA || null : null) }) };

let src = '';
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.gs')).sort())
  src += fs.readFileSync(path.join(dir, f), 'utf8').replace(/^(const|let) /gm, 'var ') + '\n';
(0, eval)(src);

// Dublês do pipeline (não queremos desenhar slides aqui).
global._megasConferirProjeto_ = () => true;
global.limparApresentacao_ = () => { limpou++; return 0; };
_megasConferirProjeto_ = global._megasConferirProjeto_;
limparApresentacao_ = global.limparApresentacao_;
const gerarReal = gerarApresentacaoCompleta_;
gerarApresentacaoCompleta_ = function () { _travaFinanceiro_(); gerou.push(_projetoAtivoChave); };

let falhas = 0, total = 0;
const ok = (n, c) => { total++; if (!c) falhas++; console.log((c ? 'OK    ' : 'FALHA ') + n); };
function cenario(lista, mapa, b1) {
  arquivos = lista; planilhas = mapa; mesB1 = b1 || 'NOVEMBRO 2026';
  _finArquivoCache = {}; _mesRefCache = {}; log = []; limpou = 0; gerou = [];
}
const erroDe = (fn) => { try { fn(); return null; } catch (e) { return e.message; } };

// 1) O caso de 07/12: outubro na lixeira + novembro novo → pega novembro.
cenario([arq('out', 'mega-curitiba-outubro', 1, true), arq('nov', 'mega-curitiba-novembro', 7)],
        { out: planilha(9), nov: planilha(10) });
setProjetoAtivo('CURITIBA');
ok('ignora o arquivo da lixeira e acha o de novembro', _localizarFinanceiro_().id === 'nov');
ok('trava passa com Real Nov/26', conferirFinanceiroDoMes_().ok === true);

// 2) Só o de outubro (fora da lixeira) e B1 = novembro → trava barra.
cenario([arq('out', 'mega-esteio-outubro', 1)], { out: planilha(9) });
setProjetoAtivo('ESTEIO');
let r = conferirFinanceiroDoMes_();
ok('planilha de outubro com B1 = novembro → barrada', r.ok === false);
ok('mensagem diz que ainda é Ritmo Nov/26: ' + r.msg, /Ritmo NOV\/26/.test(r.msg));

// 3) Planilha de outro ano/mês sem a coluna nem como ritmo.
cenario([arq('x', 'mega-esteio-novembro', 7)], { x: planilha(10) }, 'DEZEMBRO 2027');
setProjetoAtivo('ESTEIO');
r = conferirFinanceiroDoMes_();
ok('sem "Real DEZ/27" → barrada com "É de outro mês?": ' + r.msg, !r.ok && /outro mês/.test(r.msg));

// 4) Coluna Real Nov/26 existe mas está zerada.
cenario([arq('z', 'mega-itajai-novembro', 7)], { z: planilha(10, { zerarUltimo: true }) });
setProjetoAtivo('ITAJAI');
r = conferirFinanceiroDoMes_();
ok('Real Nov/26 todo zero → barrada: ' + r.msg, !r.ok && /zerada/.test(r.msg));

// 5) Duas planilhas válidas → a mais recente, com aviso no log.
cenario([arq('a', 'mega-itajai-novembro', 5), arq('b', 'Mega Itajaí - novembro (v2)', 7)],
        { a: planilha(10), b: planilha(10) });
setProjetoAtivo('ITAJAI');
ok('duas candidatas → pega a mais recente (acento/caixa no nome não atrapalham)', _localizarFinanceiro_().id === 'b');
ok('avisa no log que há 2 planilhas', log.some(l => /2 planilhas/.test(l)));

// 6) Não confunde os Megas na mesma pasta.
cenario([arq('c', 'mega-curitiba-novembro', 7), arq('e', 'mega-esteio-novembro', 8), arq('i', 'mega-itajai-novembro', 6)],
        { c: planilha(10), e: planilha(10), i: planilha(10) });
setProjetoAtivo('CURITIBA'); const idC = _localizarFinanceiro_().id;
setProjetoAtivo('ESTEIO');   const idE = _localizarFinanceiro_().id;
setProjetoAtivo('ITAJAI');   const idI = _localizarFinanceiro_().id;
ok('cada Mega pega o seu arquivo: ' + [idC, idE, idI].join(','), idC === 'c' && idE === 'e' && idI === 'i');

// 7) regerar barrado NÃO apaga o deck atual.
cenario([arq('out', 'mega-esteio-outubro', 1)], { out: planilha(9) });
setProjetoAtivo('ESTEIO');
const e7 = erroDe(() => regerarApresentacaoCompleta_());
ok('regerar barrado lança erro', !!e7 && /Deck NÃO gerado/.test(e7));
ok('regerar barrado não chamou limparApresentacao_ (deck intacto)', limpou === 0);

// 8) regerarTodas: Itajaí barrado, Curitiba e Esteio geram; erro no fim cita Itajaí.
cenario([arq('c', 'mega-curitiba-novembro', 7), arq('i', 'mega-itajai-outubro', 6), arq('e', 'mega-esteio-novembro', 8)],
        { c: planilha(10), i: planilha(9), e: planilha(10) });
const e8 = erroDe(() => regerarTodas());
ok('regerarTodas gera os que passam: ' + gerou.join(','), gerou.join(',') === 'CURITIBA,ESTEIO');
ok('regerarTodas termina com erro citando Itajaí', !!e8 && /ITAJA/.test(e8) && /1 deck/.test(e8));

// 9) Pasta sem planilha do Mega → cai na aba antiga e a trava confere ela.
cenario([], { LEGADA: planilha(10) });
setProjetoAtivo('CURITIBA');
r = conferirFinanceiroDoMes_();
ok('sem arquivo na pasta → usa a aba FINANCEIRO BRIDGE e confere: ' + r.msg, r.ok && /aba antiga/.test(r.msg));
ok('avisa no log que caiu na aba antiga', log.some(l => /usando a aba/.test(l)));

// 10) ID forçado na lixeira é recusado (não repete o erro de 07/12).
cenario([arq('lixo', 'mega-curitiba-outubro', 1, true)], { lixo: planilha(10) });
FINANCEIRO_ID_FORCADO.CURITIBA = 'lixo';
setProjetoAtivo('CURITIBA');
ok('ID forçado na lixeira → erro', /NA LIXEIRA/.test(erroDe(() => _localizarFinanceiro_()) || ''));
delete FINANCEIRO_ID_FORCADO.CURITIBA;

console.log('\n' + (total - falhas) + '/' + total + ' ok' + (falhas ? ' — ' + falhas + ' FALHA(S)' : ''));
process.exitCode = falhas ? 1 : 0;
