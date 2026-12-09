# Apresentação Mensal — Planejamento & Gestão

Gerador (Google Apps Script) do deck mensal da Gerência de Planejamento e
Gestão (P&G), o 5º deck do ciclo mensal ao lado dos 3 Megas e de
Propriedades. Mesmo design system (`CR_DESIGN_SYSTEM`) e mesma lógica de
"ordem fixa do deck" do `propriedades-mensal`, que é o molde.

- **Projeto Apps Script:** `1COtn7RbupNLoBZZnGzMMSvYjLyhjCziPsAZY-KUGxq-W2ngj9R5P5Jg_`
  (https://script.google.com/home/projects/1COtn7RbupNLoBZZnGzMMSvYjLyhjCziPsAZY-KUGxq-W2ngj9R5P5Jg_/edit),
  na pasta do Drive `29 - Template Apresentações/03 - APRESENTAÇÃO MENSAL - GERENCIAL/PLANEJAMENTO & GESTÃO/`
  (`1LEc7_dZzkX9HueP0T2_5Oi8NAF34ERZj`). Criado pelo Guilherme em 12/11/2026.
- **Publicação:** `clasp push` de dentro desta pasta (o `.claspignore` só
  sobe `*.gs` e `appsscript.json`; testes `.js` ficam fora). Antes do push,
  `clasp clone` numa pasta temporária e comparar (o editor pode ter mudanças).
  Toda mudança termina com `git commit` + `git push`.

## Estrutura do deck (estado em 12/11/2026, 15 slides)

Capa · Destaques (manual) · Dashboard · **01 Financeiro** (DRE, Bridge
cascata) · **02 Metas** (Farol 2026, 1 slide por meta) · **03 Projetos**
(lista dos projetos do ano) · Encerramento. A ordem mora só em
`_pgEstrutura_()` (`04_Deck.gs`). Capas e divisórias no padrão dos Megas
(foto + véu + degradê PNG; fotos em `PG_FOTOS`, `10_Capas.gs`).
Prévias em `PLANEJAMENTO & GESTÃO/RASCUNHO/`.

## Fontes

| Seção | Fonte (na pasta de P&G) |
|---|---|
| Financeiro — realizado e ritmo | Export do mês da controladoria, CC **1.01.01.008 GERÊNCIA DE PLANEJAMENTO E GESTÃO** (empresas 11 e 61): `Planejamento-<Mês>-<Ano>.csv`. **O mês do deck sai deste nome.** |
| Financeiro — planejado | Orçamento do ano, mesmo formato: `Planejado-<Ano>.csv` (a coluna "Planejado" dele é o orçamento fixo) |
| Metas e Projetos | `PLANILHA PLANEJAMENTO & GESTÃO` (abas CONFIG, METAS, PROJETOS), criada pelo próprio gerador se faltar |

## Regras do financeiro (decisões do Guilherme, 12/11/2026)

- **"Planejado" no deck = orçamento do ano** (`Planejado-2026.csv`). A coluna
  "Planejado" do export do mês é o **ritmo** e só serve para projetar os
  meses que faltam. Projeção do ano = realizado até o mês + ritmo dos meses
  seguintes. Sem `Planejado-<Ano>.csv`, o deck compara com o ritmo e avisa no
  rodapé. No código: série `O` = planejado do ano, `P` = ritmo, `R` = realizado.
- **Pessoal fora do financeiro (Guilherme, 08/12/2026: "tire a parte de despesa com pessoal do DRE").** As contas `06.01` não entram em nenhum total (DRE, cascata, Dashboard, notas), como a depreciação; o valor de pessoal não aparece no deck, e os rodapés dizem "sem despesa de pessoal". Constante `PG_PREFIXO_PESSOAL` (`01_Config.gs`), filtro em `_pgEhPessoal_` (`02_Dados.gs`). Antes (12/11 a 08/12): pessoal numa linha só, sem abrir.
- Rubricas próprias de P&G (`PG_RUBRICAS`, `01_Config.gs`); depreciação (08)
  fora do total 06.
- Out/26 (R$ mil, despesas 06): mês real 15,9 × planejado 42,1; acum. jan–out
  196,9 × 401,6; ano: projeção 216,8 × planejado 484,5. Quase toda a diferença
  é pessoal (planejado 468,7 no ano; salários caíram de ~19 mil para ~4 mil/mês
  a partir de maio). Viagens: planejado 9,8 mil no ano, realizado 8,8 mil até out.

## Como usar (código publicado em 12/11/2026)

Projeto standalone: escolher a função no seletor do editor e clicar em
**Executar**; o resultado e o link do deck saem no log. Na 1ª execução o
Google pede autorização (Drive, Slides, Planilhas).

| Função | O que faz |
|---|---|
| `criarPlanilhaPG()` | (O `gerarApresentacaoPG` já chama sozinho se faltar.) Cria `PLANILHA PLANEJAMENTO & GESTÃO` na pasta de P&G (abas CONFIG, METAS, PROJETOS) com a carga inicial. Se já existir, só mostra o link |
| `gerarApresentacaoPG()` | Gera/atualiza o deck do mês inteiro (19 slides com 4 metas e até 11 projetos) |
| `gerarSoFinanceiroPG()` / `gerarSoMetasPG()` / `gerarSoProjetosPG()` | Só a seção (e o Dashboard) |
| `diagnosticarPG()` | Mostra no log mês, totais, metas, projetos e o link da planilha, sem mexer em nada |

**Mês do deck = mês do nome do export mais recente** na pasta
(`Planejamento-<Mês>-<Ano>.csv`). Não é detectado pelo dado: o export de out/26
já traz R$ 11,53 realizado em novembro.

**Deck:** `PLANEJAMENTO & GESTÃO - RESULTADOS MM/AAAA`, criado na pasta de P&G
na 1ª execução do mês. Rodar de novo troca cada slide gerado **no mesmo
lugar** (tag na nota + `slide-id`); slides feitos à mão ficam e andam colados
no slide anterior. **Destaques do período** é criado como modelo vazio só se
não existir; depois é manual e nunca é regerado.

### Rotina mensal
1. Salvar o export da controladoria (CC 1.01.01.008, empresas 11 e 61) como
   `Planejamento-<Mês>-<Ano>.csv` na pasta de P&G.
2. Atualizar na planilha: METAS (real e status), PROJETOS (avanço, status,
   prazo, entregue em, próximo passo) e `CONFIG!B1` (mês da situação). Se
   `CONFIG!B1` for diferente do mês do export, os slides de metas e projetos
   avisam no rodapé.
3. Rodar `gerarApresentacaoPG()` e escrever os Destaques à mão.

### Estrutura do código
`00_Main` entradas · `01_Config` IDs, cores, **mapa conta → rubrica**
(`PG_RUBRICAS`; conta 06 fora do mapa vai para "Outras (fora do mapa)" e para a
nota do DRE) · `02_Dados` leitura do CSV e da planilha · `03_Desenho`
primitivas, cabeçalho, card, tabela em formas · `04_Deck` deck do mês, troca
no lugar, **ordem fixa** (`_pgEstrutura_`) · `05_Planilha` cria a planilha ·
`10`–`14` slides (capas, dashboard, financeiro, metas, projetos).

### Teste local
`node teste_pg.js "<caminho do Planejamento-Outubro-2026.csv>"` dubla
Slides/Drive/Planilhas, gera o deck duas vezes (a 2ª tem que trocar no lugar)
e confere ordem, Destaques único, NaN/undefined, formas dentro da página e
o TOTAL do DRE contra o export (9,9/15,9 · 220,8/196,9 · 240,7/216,8).
`PREVIA=<pasta>` grava `formas.json` para `../ferramentas/previa_slides.js`
(PNG por slide); `CHEIO=1` usa uma planilha toda preenchida de **exemplo**
(não é dado real) para ver portfólio e cronograma cheios.

### Mudança de 09/12/2026 (deck de nov/26)
- **Metas = painel igual aos Megas e a Propriedades** (Guilherme: "as metas tem que ser o painel igual dos megas e de
  propriedades"): uma tabela (Meta · Pontos · Direcionador · Unidade · Sentido · Meta/Real/Status mês e acumulado),
  barra "PONTUAÇÃO ACUMULADA" e selo ELEGÍVEL. Sem colunas Unidade/Sentido/Meta mês/Meta ano na aba METAS, vale
  SIM/NÃO · = · SIM. Os 4 slides de detalhe por meta saíram (`【PG_META_DETALHE】` em `PG_TAGS_RETIRADAS`). Deck = 11 slides.
- **Dashboard novo**: financeiro com selo de variação, barra real × planejado e a rubrica de maior diferença no
  acumulado; projetos com barra de situação e listas de concluídos e em andamento (com área cliente).
- **Situação de nov/26 gravada pelo próprio gerador** (o PDF de 09/12 saiu com setembro porque ninguém tinha rodado):
  `registrarMetasNovembro2026()` se `CONFIG!B1` não for novembro (as 4 metas finalizadas até 30/11) e
  `registrarProjetosNovembro2026()` uma vez só (propriedade `PG_PROJ_NOV26`). Projetos conferidos com o Guilherme:
  Intelig. de Mercado 22/10, Kronoos 30/10, Garantias F4 16/11, deck de contratos da ENG 27/11, Reembolsos 30/11
  concluídos; "Apresentações gerenciais mensais" retirado. Ficam 10 projetos (7 concluídos). **⚠ Pendente decisão:**
  incluir Hub dos Megas (16/11), Garantias F6 (01/12), Organograma e outros da pasta 27.

### Mudança de 12/11/2026 (depois do 1º deck gerado)
- O 1º deck saiu **sem Metas e sem Projetos** porque a planilha não existia
  (o `criarPlanilhaPG` não tinha sido rodado). Agora o `gerarApresentacaoPG`
  **cria a planilha sozinho** quando ela falta.
- **Seção 03 = só a lista dos projetos feitos no ano** (pedido do Guilherme):
  saíram portfólio com prazo/avanço, cronograma e entregas/próximos marcos.
  Aba PROJETOS: `Projeto · Área cliente · Situação (Concluído/Em andamento/Pausado)
  · Concluído em · O que foi feito`. Até 12 por slide (pagina sozinho).
  Carga com 11 projetos (3 concluídos: Pesquisa de Satisfação 28/08, Papo com RH
  06/11, Agendamento Inteligência de Mercado sem data registrada). Aba no formato
  antigo também é lida. Slides antigos com tag PORTFOLIO/CRONOGRAMA/ENTREGAS são
  removidos na regeração. Deck = 16 slides.
- **Pessoal nunca abre** (Guilherme, 12/11/2026: "o DRE não entra em detalhes do
  custo com pessoal"): `detalhar: false` no grupo PESSOAL de `PG_RUBRICAS` → uma
  linha só no DRE, no mês a mês, na cascata e nas notas (variações e créditos
  saem como "Pessoal", nunca bônus/provisão/INSS). **Viagens não abre no mês a
  mês** ("mês a mês de viagens não precisa"): `mesAMes: false`; no DRE abre.
  O teste reprova se qualquer slide citar salário, bônus, encargos, provisão,
  benefício etc.
- **Rótulo "Planejado"** (Guilherme, 12/11/2026, no print do DRE: "outubro
  deveria ser planejado"): o deck chama a coluna "Planejado" do export de
  **Planejado** (antes "Ritmo") no DRE, Dashboard, Bridge e notas. Projeção do
  ano = realizado até o mês + planejado dos meses seguintes.
- **Saiu o slide "Análise de variação · mês a mês"** (pedido do Guilherme).
  Tag `【PG_BRIDGE_TABELA】` em `PG_TAGS_RETIRADAS`: some do deck na regeração.
  Deck = 15 slides. (A função `slideBridgeTabelaPG_` ficou no código, sem uso.)
- **Pendente:** o Guilherme vai mandar o **planejado do ano** (orçamento fixo de
  2026 do CC). Quando chegar: decidir com ele se o DRE compara real × esse
  planejado fixo e o "Planejado" do export volta a se chamar ritmo/projeção.
