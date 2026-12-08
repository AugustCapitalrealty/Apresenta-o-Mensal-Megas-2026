// node teste_trava_mes.js — trava do mês de Propriedades (08/12/2026).
// Motivo: o deck foi gerado com CONFIG!B1 = OUTUBRO em dezembro, e nada avisou.
const fs = require('fs'), path = require('path'), DIR = __dirname;

let falhas = 0, total = 0;
function checa(cond, nome) { total++; if (cond) console.log('  ✓ ' + nome); else { falhas++; console.log('  ✗ ' + nome); } }

global.Logger = { log: () => {} };
global.SlidesApp = { PredefinedLayout: { BLANK: 'BLANK' } };
global.PropertiesService = { getScriptProperties: () => ({ getProperty: () => null }) };
let hoje = '2026-12';
global.Utilities = { formatDate: () => hoje };

const ARQ = fs.readdirSync(DIR).filter(f => /\.gs$/.test(f)).sort();
(0, eval)(ARQ.map(f => fs.readFileSync(path.join(DIR, f), 'utf8')).join('\n').replace(/^(const|let) /gm, 'var '));

// Dublês: mês do CONFIG e a aba RITMO (linha 06, pares Ritmo|Realizado por mês).
let ref, ritmo;
obterMesReferencia_ = () => ref;
_dreLerAba_ = () => ritmo;
let gerou = 0;
_gerarApresentacaoCompleta_ = () => { gerou++; return []; };
_propConferirProjeto_ = () => true;
const mes = (index, ano, fonte) => ({ index, ano, nome: ['JANEIRO','FEVEREIRO','MARÇO','ABRIL','MAIO','JUNHO','JULHO','AGOSTO','SETEMBRO','OUTUBRO','NOVEMBRO','DEZEMBRO'][index], fonte: fonte || 'CONFIG!B1' });
const linha06 = (ultimoReal) => { const a = new Array(26).fill(0); for (let m = 0; m <= ultimoReal; m++) { a[2 * m] = -100; a[2 * m + 1] = -90; } return { '06': a }; };
const erro = fn => { try { fn(); return null; } catch (e) { return e.message; } };

console.log('\n== O caso de 08/12/2026: B1 = OUTUBRO em dezembro ==');
ref = mes(9, 2026); ritmo = linha06(9); gerou = 0;
let e = erro(() => gerarApresentacaoPropriedades());
checa(e && /OUTUBRO\/2026/.test(e) && /NOVEMBRO\/2026/.test(e), 'barra e diz OUTUBRO × NOVEMBRO');
checa(gerou === 0, 'não gerou nada');

console.log('\n== B1 = NOVEMBRO, mas sem o CSV de novembro importado ==');
ref = mes(10, 2026); ritmo = linha06(9); gerou = 0;
e = erro(() => gerarApresentacaoPropriedades());
checa(e && /realizado de NOVEMBRO/.test(e) && /Importar export/.test(e), 'barra pelo financeiro e diz o que fazer');
checa(gerou === 0, 'não gerou nada');

console.log('\n== Tudo certo ==');
ref = mes(10, 2026); ritmo = linha06(10); gerou = 0;
checa(erro(() => gerarApresentacaoPropriedades()) === null && gerou === 1, 'gera');
checa(conferirMesPropriedades() === true, 'conferirMesPropriedades devolve ok');

console.log('\n== Janeiro: o mês a apresentar é DEZEMBRO do ano anterior ==');
hoje = '2027-01'; ref = mes(11, 2026); ritmo = linha06(11); gerou = 0;
checa(erro(() => gerarApresentacaoPropriedades()) === null && gerou === 1, 'DEZEMBRO/2026 em jan/2027 passa');
hoje = '2026-12';

console.log('\n== Regerar mês antigo de propósito ==');
ref = mes(9, 2026); ritmo = linha06(10); gerou = 0;
checa(erro(() => gerarApresentacaoMesDoConfig()) === null && gerou === 1, 'gerarApresentacaoMesDoConfig ignora o calendário');
ref = mes(11, 2026); ritmo = linha06(10); gerou = 0;
checa(erro(() => gerarApresentacaoMesDoConfig()) !== null && gerou === 0, '…mas continua exigindo o realizado do mês');

console.log('\n== CONFIG!B1 ilegível (mês veio da reserva) ==');
ref = mes(10, 2026, 'calendário'); ritmo = linha06(10); gerou = 0;
e = erro(() => gerarApresentacaoPropriedades());
checa(e && /CONFIG!B1/.test(e) && gerou === 0, 'barra');

console.log('\n== Aba RITMO não abre ==');
ref = mes(10, 2026); _dreLerAba_ = () => { throw new Error('sem acesso'); }; gerou = 0;
e = erro(() => gerarApresentacaoPropriedades());
checa(e && /sem acesso/.test(e) && gerou === 0, 'barra com o motivo');

console.log('\n== Seletor do 00_Main.gs só com o que se usa todo mês ==');
const pub = (fs.readFileSync(path.join(DIR, '00_Main.gs'), 'utf8').match(/^function [A-Za-z0-9]+(?=\s*\()/gm) || [])
  .map(s => s.slice(9)).filter(n => !/_$/.test(n) && !/^_/.test(n));
checa(JSON.stringify(pub.sort()) === JSON.stringify(['conferirMesPropriedades', 'diagnosticarArquivos', 'gerarApresentacaoMesDoConfig', 'gerarApresentacaoPropriedades', 'onOpen']),
      'públicas no 00_Main: ' + pub.join(', '));
checa(typeof gerarSoDashboard === 'function' && typeof gerarTabelasPropriedades === 'function', 'slides avulsos continuam existindo (07_SlidesAvulsos.gs)');

console.log('\n' + (falhas ? '✗ ' + falhas + ' falha(s), ' : '✓ ') + (total - falhas) + '/' + total + ' passaram');
process.exit(falhas ? 1 : 0);
