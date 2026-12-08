# Apresentação Mensal — Propriedades

Automação em **Google Apps Script** que gera a apresentação mensal da área de
**Propriedades** (August Capital Realty) para todo o portfólio (Megas e Demais
Imóveis). Os dados são lidos das bases brutas (`BD-CORRETIVAS`, `BD - PREVENTIVAS`)
e da planilha de Propriedades, e os slides são gerados diretamente na
apresentação Google Slides correspondente.

## Como usar

No Google Slides ou no editor do Apps Script, use o menu **🏢 Propriedades 2026**
ou execute uma das funções de `00_Main.gs`:

| Função | O que faz |
|---|---|
| `gerarApresentacaoPropriedades()` | **Todo mês.** Gera a apresentação completa no deck fixo, **com a trava do mês** (abaixo) |
| `conferirMesPropriedades()` | Roda a trava sem gerar nada: mostra o mês do CONFIG!B1 e se o financeiro do mês já foi importado |
| `gerarApresentacaoMesDoConfig()` | Só para regerar um mês ANTIGO de propósito: usa o CONFIG!B1 sem comparar com o calendário (o realizado do mês continua exigido) |
| `gerarSoDashboard()` | Gera/atualiza apenas o **Dashboard Operacional** (4 quadrantes) |
| `gerarTabelasPropriedades()` | Gera/atualiza apenas as tabelas (**Recebimento de Obras** e **Gestão de Contratações**) |
| `gerarSoPreventivas()` / `gerarSoCorretivas()` | Gera apenas o slide correspondente |
| `gerarSoBacklog()` / `gerarSoBacklogEmergencial()` | Gera o gráfico de backlog ou a tabela detalhada |
| `gerarSoChamadosPendentes()` / `gerarSoBacklogClientes()` | Gera os slides de motivos de pausa ou chamados de clientes |
| `gerarSoTorreManutencao()` | Gera os slides da **Torre de Manutenção** (Capital Realty & Demercado) |
| `diagnosticarPropriedades()` | Valida acesso a planilhas, bases brutas e deck de destino |
| `gerarSoCapas()` | Capa, capas de seção e encerramento (`21_Slide_Capas.gs`) |
| `gerarSoPendencias()` | **Monitoramento de Pendências** do VistoriaPro (`22_Slide_Pendencias.gs`) |
| `diagnosticarVistorias()` | Confere o token do VistoriaPro e mostra os indicadores do mês |

**Mês do deck** = célula B1 da aba CONFIG da PLANILHA PROPRIEDADES (não o calendário).

**Trava do mês (08/12/2026).** O deck de nov/26 saiu com OUTUBRO porque o B1 não foi
trocado e nada avisou. Agora `gerarApresentacaoPropriedades()`, antes de apagar qualquer
slide, exige: (1) CONFIG!B1 com um mês legível; (2) esse mês = o mês anterior ao de hoje
(horário de Brasília); (3) a aba `RITMO 2026 - PROPRIEDADES`, linha `06`, com o realizado do
mês (= o CSV da controladoria já importado). Falhou = erro vermelho "Deck NÃO gerado (nada
foi apagado)" com o motivo e o que fazer. Teste: `teste_trava_mes.js`.

**Seletor de funções enxuto (08/12/2026).** O seletor do editor lista só as funções do
arquivo aberto. No `00_Main.gs` ficam só `gerarApresentacaoPropriedades`,
`conferirMesPropriedades`, `gerarApresentacaoMesDoConfig`, `diagnosticarArquivos` (e o
`onOpen`, obrigatório). Os `gerarSo…` e `gerarTabelasPropriedades` foram para
`07_SlidesAvulsos.gs` (abrir esse arquivo para vê-los; continuam no menu ⚡ Slide Avulso).
Eles não passam pela trava.

**Deck fixo + cópia à mão, igual aos Megas (16/11/2026; organizado em 08/12/2026).**
Tudo é gerado sempre no deck fixo **`Propriedades - Apresentação 2026`**
(`DECK_PROPRIEDADES_ID`, em `29 - Template Apresentações/03 - APRESENTAÇÃO MENSAL - GERENCIAL/PROPRIEDADES/`),
pelo menu **▶ Gerar Apresentação Completa** ou `gerarApresentacaoPropriedades()`. Depois o
Guilherme copia para `04 - Apresentação de resultados Megas/2026/PROPRIEDADES/` como
`PROPRIEDADES - RESULTADOS MM AAAA` (o do mês anterior vai para `NN - MÊS/`), e é a cópia que
é trabalhada e enviada. As funções que geravam direto na cópia (`gerarApresentacaoNoDeckDoMes`,
`gerarCapasNoDeckDoMes`, `ordenarDeckDoMes`, `retirarSlidesRetiradosDoDeckDoMes`) e os apelidos
`gerarTodosOsSlides`/`rodarTodosOsSlides` foram retiradas em 08/12/2026: deixavam o deck fixo
com meses misturados.

**16/10/2026:**
- **Realizado do mês ainda zerado na PLANILHA PROPRIEDADES** → `_dreCompletarComReal_` (05_DadosSlides.gs) completa
  com os lançamentos das planilhas REAL-* (`DRE_REAL_FONTES`, 01_Config.gs). Centro de custo com lançamento fora de
  `DRE_EMPRESAS` vai para o aviso do slide, não é somado. Ferramentas de conferência em `ferramentas/` (`real_mes.js`,
  `orc_mes.js`, `gerar_fixture_real.js`).
- **Capas em imagem** (`21_Slide_Capas.gs`, sem trilha): a capa (C verde), as 6 capas de seção que o time já tem no
  deck (trocadas no mesmo lugar) e o encerramento. As imagens saem de `ferramentas/capas_mensal.py` (Pillow) para a pasta
  IMAGENS - SLIDES; sem elas, tudo sai em formas.

## Indicadores do VistoriaPro (desde 20/10/2026)

O **VistoriaPro** é o app de vistorias e não conformidades (repo
`AugustCapitalrealty/vistoriascr-f5eedf86`, Lovable + Supabase). A função
`indicators-export` do app devolve os indicadores do **mês da apresentação**
(CONFIG B1) na **posição do último dia do mês** — regerar um deck antigo dá os
mesmos números. A conta é toda no banco do app (SQL `public.indicadores_mes`);
aqui só se lê e desenha.

| Onde aparece | O quê |
|---|---|
| Dashboard Operacional, grupo **VISTORIAS** | vistorias periódicas concluídas, visitas mensais feitas de programadas, NCs abertas e resolvidas no mês |
| **Monitoramento de Pendências** (`22_Slide_Pendencias.gs`), logo depois da capa da seção 5 | NCs em aberto, vencidas, resolvidas, tempo de resolução e visitas, com ▲/▼ contra o mês anterior; imóveis com mais pendências (índice de saúde do app); disciplinas; idade das pendências |

As linhas antigas do grupo VISTORIAS (entrada/saída de clientes, recebimento
de obras, documentação) saíram: o app não tem esses tipos de vistoria e a linha
ficava em "—" para sempre. Decisão do usuário.

**"Vencida"** = passou do prazo da NC ou, sem prazo próprio, do SLA do app
(dias a partir da constatação, nunca antes da data de corte do histórico do
app). É a mesma regra do painel do app.

### Como ligar

1. No SQL Editor do app, gere o token (aparece **uma vez**; o banco guarda só
   o hash, em `integration_tokens`):
   ```sql
   WITH t AS (SELECT replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '') AS token),
   ins AS (INSERT INTO public.integration_tokens (name, token_hash)
           SELECT 'Apresentação Mensal de Propriedades', encode(sha256(convert_to(token, 'UTF8')), 'hex') FROM t RETURNING id)
   SELECT t.token AS copie_este_token FROM t, ins;
   ```
2. No editor do Apps Script: Configurações do projeto › Propriedades do script ›
   `VISTORIAS_API_TOKEN` = o token. **Nunca no código nem no git.**
3. Rode `diagnosticarVistorias()`: confere o token, chama o app e mostra os
   números do mês. A primeira vez pede autorização nova (o projeto passa a
   acessar a internet — `UrlFetchApp`).

Revogar: `UPDATE integration_tokens SET revoked_at = now() WHERE name = '…'`.

### Quando o app não responde

O Dashboard mostra "—" no grupo VISTORIAS e o slide de Pendências sai com o
aviso do motivo (sem token, HTTP de erro, mês errado, rede) — nunca com zeros
(lição 3). `obterIndicadoresVistorias_` faz **uma** chamada por execução; o
Dashboard e o slide usam a mesma resposta.

## Gerenciamento por Tags

Todos os slides automáticos possuem tags na nota do apresentador (ex:
`【PROP_DASHBOARD_AUTO】`, `【PROP_PREV_AUTO】`, `【RECEBIMENTO_AUTO】`). Ao regerar
um slide individual ou o deck completo, apenas os slides daquela tag são
substituídos, preservando os demais slides e anotações manuais.

**`descobrirPortfolio()`** (02_Dados.gs) varre a base e lista, separando Megas
dos demais: cada Centro de Custos, o volume de chamados, quantos seguem
abertos e o período coberto. Não serve para cadastrar nada — serve para
conferir se o corte Megas × demais está classificando todo mundo do lado
certo. Numa amostra já aparecem, além de MEGA CURITIBA e MEGA ESTEIO: AR 3000,
BRADO CUBATÃO, GAROTO, POSTO CURITIBA e POSTO ESTEIO.

### Não há cadastro de imóveis

Houve, e foi erro: copiei de `megas-mensal/` um registro com um
`presentationId` por empreendimento. Lá faz sentido — são **três decks**, um
por cidade. Aqui é **um deck do portfólio inteiro**, e o registro só
conseguia uma coisa: barrar a geração com *"nenhuma propriedade cadastrada"*.

A lista de imóveis não é digitada, é descoberta na coluna Centro de Custos. O
único recorte de que a apresentação precisa sai do prefixo, em `_propEhMega_`.

## O que falta decidir

1. **Indicadores gerais** — o que entra na seção 1 além de chamados?
   Vistorias, contratos, ocupação, inadimplência, garantias de obra?
2. **Fontes desses indicadores** — quais planilhas alimentam o que a
   seção 1 for acompanhar.

O SLA das preventivas, a execução, a atribuição por equipe, a planilha de
Propriedades e o deck de destino já estão resolvidos — ver as seções abaixo.

## Deck de destino

A apresentação mensal é **uma só, do portfólio inteiro** (o corte "Megas ×
demais" acontece dentro dela). `DECK_PROPRIEDADES_ID` em `01_Config.gs`:

```
1hU2a_7dms3fQV6bLBcVWIrNgmoE_ePg2aq-oUf9MNLY
```

Não confundir com o deck **semanal** (`1Te_E9Su…`), que é outra apresentação
e segue sendo alimentada por `../tabelas/propriedades-semanal/`.

Se o ID for apagado, as funções param com mensagem em vez de gerar — escrever
no deck errado é pior que não gerar.

## SLA de preventivas — regra confirmada e implementada

```
SLA % = cumpridos ÷ (cumpridos + não cumpridos) × 100
```

A base é a aba **`BD - PREVENTIVAS`** (repare no espaço em volta do hífen),
na mesma planilha das corretivas. A coluna `SLA` tem exatamente três valores:
`SLA Cumprido`, `Não cumprido` e `Sem SLA`. As "Sem SLA" saem da conta
inteira — de cima e de baixo da fração.

Três pontos foram **verificados contra a planilha de controle** do time
(blocos FACILITIES por Mega), confrontando 12 casos — Curitiba, Itajaí e
Esteio, de janeiro a abril/2026:

| | Resultado |
|---|---|
| Janela do mês | **data de agendamento**, não a de fechamento |
| Canceladas | **entram** na conta |
| Filtro por tipo/descrição | **nenhum** |

Bateu 12 de 12. Excluir canceladas erra em 5 dos 12 (Curitiba jan: oficial
197/28, sem canceladas 197/15). Pela data de fechamento também não bate.

### Três armadilhas que o código trata

- **"Não cumprido" contém "cumprido".** Um `indexOf('cumprido')` classifica
  toda não-conformidade como cumprida e infla o indicador em silêncio. A
  classificação usa correspondência **exata** — e por isso um valor novo na
  planilha vira `DESCONHECIDO` e é reportado, em vez de ser adivinhado.
- **Preventiva diz "Fechada", corretiva diz "Fechado".** Testar só a forma
  masculina faria a base inteira de preventivas parecer aberta.
- **Sem base não é 0%.** Se nenhuma preventiva do mês tiver SLA, o resultado
  é `null`, não zero: "nenhuma cumprida" é uma afirmação diferente de
  "nenhuma tinha prazo".

### Sobre o 94,74% do e-mail modelo

Não vem desta conta. Nos dados, Curitiba em junho/26 dá 96,03% pela regra
oficial. O e-mail também cita "189 realizadas de 190 previstas", enquanto a
base tem ~254 preventivas/mês em Curitiba. São de outra fonte ou de outro
recorte — não tentei reproduzir o número por engenharia reversa, porque
acertá-lo por coincidência seria pior do que não acertá-lo.

## Execução: realizadas ÷ previstas

Indicador diferente do SLA, com denominador diferente:

```
PREVISTAS  = registros com data de agendamento no mês (mesma janela do SLA)
REALIZADAS = dessas, as que estão com Estado "Fechada"
Execução % = realizadas ÷ previstas × 100
```

| | Pergunta | Denominador |
|---|---|---|
| **Execução** | o serviço aconteceu? | tudo que foi agendado |
| **SLA** | aconteceu no prazo? | só quem tinha prazo |

A diferença é concreta na base: Curitiba/jan tem 225 previstas e 225 com SLA
classificado (197+28), mas Esteio/jan tem 246 previstas e só 202 com SLA
(197+5) — 44 registros entram na execução e ficam fora do SLA. Trocar um
denominador pelo outro muda os dois números.

Os dois saem da mesma lista filtrada (`preventivasDoMes_`), então não podem
divergir por recortar populações diferentes.

### O mês corrente é provisório, não ruim

O dado chega assim: uma preventiva agendada para o mês pode ser executada até
o último dia, e o "Sem SLA" só se resolve quando ela fecha. Enquanto o mês
não termina, execução e SLA estão **incompletos** — a conta ainda não acabou.

Sem tratar isso, o mês corrente apareceria com execução baixa ao lado de
meses fechados e a comparação seria falsa: o slide mostraria uma queda que
não existe. Agosto/26 é o exemplo — 70,33% em Curitiba porque o mês estava
correndo, não porque o desempenho caiu.

Por isso `indicadoresPorImovel_`, `indicadoresPortfolio_` e
`indicadoresAcumulado_` devolvem `parcial: true` quando o mês ainda não
fechou, e `calcularExecucao_` conta separado o `emAberto` — o que nem fechou
nem foi cancelado, ou seja, o que ainda pode virar realizada. É o teto até
onde a execução daquele mês ainda pode subir.

`conferirPreventivas()` avisa em destaque quando o mês está aberto. **Mês
parcial não vai para o slide.**

### Números de 2026 (Megas, janela de agendamento)

| | previstas | realizadas | execução |
|---|---|---|---|
| Curitiba | 1.765 | 1.702 | 96,43% |
| Itajaí | 1.459 | 1.447 | 99,18% |
| Esteio | 1.854 | 1.816 | 97,95% |

Inclui agosto, que estava aberto na extração — o acumulado sobe quando ele
fechar.

### Como usar

- `conferirPreventivas(2026, 6)` — execução e SLA lado a lado, por imóvel,
  com Megas × demais e o acumulado do ano
- `conferirSLA(2026, 6)` — só o SLA, com o vocabulário real da coluna
- `conferirSLA(2026, 6, BD_ABA_CORRETIVAS)` — a mesma regra nas corretivas
- `indicadoresPortfolio_(aba, ano, mesIndex)` — o consolidado, para os slides
- `indicadoresAcumulado_(aba, ano, mesIndexAte)` — o acumulado do ano

## Os arquivos

O nome de cada arquivo diz **quando ele roda**. `00`–`05` são a infraestrutura
(lida a planilha, faz conta, desenha primitivo); `10`–`20` são os slides, na
ordem exata do pipeline de `gerarApresentacaoPropriedades()`. Quem abre a
pasta lê a apresentação de cima para baixo.

| Arquivo | Linhas | O que tem dentro |
|---|---|---|
| `00_Helpers.gs` | 551 | número, texto, cache de planilha, logo, abertura de slide, aviso de falha, escala de gráfico |
| `00_Main.gs` | 225 | menu, pipeline, conferência de arquivos no editor |
| `01_Config.gs` | 691 | IDs, tags, constantes de layout, `METAS_PROPRIEDADES`, `DRE_EMPRESAS` |
| `02_Dados.gs` | 995 | leitura das bases brutas, normalização, SLA, execução, mês de referência |
| `03_Tabelas.gs` | 441 | motor de tabela: cabeçalho, zebra, badges, paginação, rodapé |
| `04_Diagnosticos.gs` | 632 | nove diagnósticos, incluindo as 28 dependências do Backlog de Clientes |
| `05_DadosSlides.gs` | 1.068 | agregação por slide + DRE/Bridge + Farol de Metas |
| `10_Slide_Capa.gs` | 73 | capa |
| `11_Slide_IndicadoresGerais.gs` | 258 | Dashboard Operacional, 4 quadrantes |
| `12_Slide_Preventivas.gs` | 164 | preventivas: cards, SLA, fora de SLA |
| `13_Slide_Corretivas.gs` | 138 | corretivas: KPIs e gráfico de emergenciais |
| `14_Slide_Backlog.gs` | 254 | **três slides**: backlog por CC, detalhe dos emergenciais, motivos de pausa |
| `15_Slide_BacklogClientes.gs` | 468 | backlog de clientes Properties, com logo e paginação |
| `16_Slide_RecebimentoObras.gs` | 116 | as três fichas de recebimento + cálculo de prazo |
| `17_Slide_Contratacoes.gs` | 358 | leitura e desenho da tabela densa de contratações |
| `18_Slide_TorreManutencao.gs` | 223 | Torre CR e Torre Demercado |
| `19_Slide_DREBridge.gs` | 538 | **três slides**: DRE, Bridge tabela, Bridge cascata |
| `20_Slide_Metas.gs` | 660 | Farol de Metas (método oficial dos Megas — aba METAS da TV, um slide por analista) |
| `21_Slide_Capas.gs` | 235 | capas em imagem: capa, capas de seção, encerramento |
| `22_Slide_Pendencias.gs` | 242 | Monitoramento de Pendências (VistoriaPro) + `diagnosticarVistorias()` |

### Por que alguns arquivos têm mais de um slide

Junta-se quando os slides **saem da mesma leitura** ou **mudam pelo mesmo
motivo** — separá-los nesse caso é cerimônia: você abre os dois toda vez.

- `14_Slide_Backlog.gs` — os três são o MESMO estoque visto por onde, por quem
  e por quê. Mexer na definição de "em aberto" mexe nos três de uma vez.
- `19_Slide_DREBridge.gs` — DRE e Bridge (tabela e cascata) saem de `obterDREPropriedades_()`
  (total: gerência + manutenção dos imóveis; a manutenção vem de `obterDREManutencao_()`).
  O Bridge é o DRE aberto por mês (`meses`), igual aos Megas, desde 24/11/2026; antes era só a
  Manutenção e o orçado não batia com o do DRE. O card financeiro do Dashboard também lê daqui.
  Mudar o recorte de um sem o outro é o jeito de a apresentação sair com dois números para a mesma coisa.

O que **não** se junta: `02_Dados.gs` com `05_DadosSlides.gs`. Seriam 1.600
linhas, e os dois mudam por motivos diferentes — a base muda quando a operação
muda de regra, a agregação muda quando alguém pede outra coluna no slide.

## Estrutura da apresentação

| # | Seção | Arquivo |
|---|---|---|
| 1 | Capa | `10_Slide_Capa.gs` |
| 2 | Indicadores gerais (Dashboard) | `11_Slide_IndicadoresGerais.gs` |
| 3 | Preventivas | `12_Slide_Preventivas.gs` |
| 4 | Corretivas | `13_Slide_Corretivas.gs` |
| 5 | Backlog por Centro de Custos | `14_Slide_Backlog.gs` |
| 6 | Backlog Emergencial — detalhe | `14_Slide_Backlog.gs` |
| 7 | Chamados pendentes por motivo | `14_Slide_Backlog.gs` |
| 8 | Backlog de Clientes — Properties | `15_Slide_BacklogClientes.gs` |
| 9 | Recebimento de Obras | `16_Slide_RecebimentoObras.gs` |
| 10 | Gestão de Contratações | `17_Slide_Contratacoes.gs` |
| 11 | Torre de Manutenção | `18_Slide_TorreManutencao.gs` |
| 12 | DRE de Manutenção | `19_Slide_DREBridge.gs` |
| 13 | Bridge de Manutenção | `19_Slide_DREBridge.gs` |
| 14 | Bridge — gráfico em cascata | `19_Slide_DREBridge.gs` |
| 15 | Farol de Metas (um por analista) | `20_Slide_Metas.gs` |

Todas com o corte **Megas × demais imóveis**. As preventivas têm também o
corte **Propriedades × Facilities**.

Ainda no rascunho do deck, sem gerador: CAPEX, Vistorias de Entrada,
Monitoramento de Pendências, Monitoramento de Documentos e Status de Projetos
Aprovados.

## Testes

Seis suítes, `node <arquivo>` (contadas em 20/10/2026):

| Arquivo | Asserções | O que trava |
|---|---|---|
| `teste_dre_manutencao.js` | 63 | o recorte realizado × ritmo e o splice da projeção anual |
| `teste_dashboard.js` | 46 | as definições de "% conclusão" e "tempo médio de aprovação" |
| `teste_slides.js` | 70 | todo slide desenha, nada fora da página, DRE e Farol na grade de Facilities |
| `teste_metas.js` | 25 | o status do farol e as linhas digitadas à mão |
| `teste_capas.js` | 24 | as capas em imagem e a posição do DRE depois da capa 01 |
| `teste_vistorias.js` | 37 | VistoriaPro: leitura (sem token, erro, mês errado, uma chamada só), Dashboard, slide de Pendências, aviso, posição, texto medido |

`teste_slides.js` é o que cobre a reorganização: carrega os 20 `.gs`, dubla
`SlidesApp`/`SpreadsheetApp` e roda os 16 slides. Ele falha se um arquivo
sumir, se um nome for declarado duas vezes ou se um shape sair dos 720×405.

## Tabelas: Recebimento de Obras e Gestão de Contratações

Vieram da apresentação **semanal** (`../tabelas/propriedades-semanal/`), que
já gerava esses dois relatórios. Fonte: a planilha da área
(`PROPRIEDADES_SPREADSHEET_ID`), abas `Recebimento de Obras - Esteio`,
`Recebimento de Obras - Ctba`, `Análise de Projetos` e
`GESTÃO DE CONTRATAÇÕES`.

| Arquivo | O que faz |
|---|---|
| `03_Tabelas.gs` | Motor: cabeçalho, zebra, badges de status, paginação, rodapé com KPIs |
| `16_Slide_RecebimentoObras.gs` | As três fichas de recebimento + o cálculo de prazo |
| `17_Slide_Contratacoes.gs` | Leitura e desenho da tabela densa de contratações |

Já estão no pipeline de **`gerarApresentacaoPropriedades()`**. Para
reprocessar só elas sem tocar no resto do deck: `gerarTabelasPropriedades()`.

### Três decisões que o port carrega

- **Prefixo `_tab` / `TAB_` em todo o motor.** No projeto semanal os nomes são
  genéricos (`_desenharTabela`, `CORES`, `FONTE`) porque lá só existe isso.
  Aqui os slides de Preventivas/Corretivas/Backlog ainda vão ser escritos e vão
  querer esses nomes — no namespace único do Apps Script, quem chega primeiro
  não pode ocupar o nome genérico.
- **A paleta ganhou os acentos, não perdeu os antigos.** As tabelas usam
  `accentGreen #10B981` (verde de status); os slides de indicadores usam
  `verde #00B050` (institucional). Os dois convivem em `CR_DESIGN_SYSTEM` —
  trocar um pelo outro mudaria decks já aprovados.
- **Cada bloco tem tag própria na nota do slide.** Principal e histórico usam
  tags diferentes (`【RECEBIMENTO_AUTO】` / `【RECEBIMENTO_HIST_AUTO】`), senão
  regerar um apagaria o outro.

### É cópia, não import

O código vive em dois lugares: aqui e em `../tabelas/propriedades-semanal/`.
Apps Script não tem import — as duas cópias divergem se alguém mexer só numa.
**Ao corrigir um bug de desenho aqui, verifique lá, e vice-versa.**

### Pendências e histórico saem separados

Cada relatório vira dois blocos: o principal só com o que está em aberto, e um
histórico com o concluído. Misturar faz a reunião discutir linha já resolvida.

Os KPIs mudam junto: no bloco principal só a contagem em aberto — um
"% concluído" ao lado de uma lista de pendências confunde, porque o número
fala do total e a lista não. O total geral e o % ficam no histórico.

## Equipe: Propriedades × Facilities

A lógica é quase a mesma das corretivas, com uma diferença na coluna:

| | Coluna que define a equipe |
|---|---|
| Corretivas | `Responsáveis` (quem está atribuído) |
| **Preventivas** | **`Fechado por`** (quem executou) |

Regra do time: *"se foi fechado por propriedades é de propriedades, e foi
fechado por facilities é de facilities"*.

O mapa nome→equipe é cópia do `_RESPONSAVEL_EQUIPE_` de `megas-mensal`. Apps
Script não tem import — ao acrescentar alguém lá, acrescente aqui também.

### A ronda é terceiro — categoria própria

Em 2026, das 5.462 preventivas agendadas:

| Quem fechou | Registros | |
|---|---|---|
| `Ronda e Portaria (CTBA/ESTEIO/ITAJAÍ)` | **3.265** | 60% |
| Nomes de Facilities | 1.719 | 31% |
| Nomes de Operação | 184 | 3% |
| Nomes de Propriedades | 142 | 3% |

Regra do time: *"Ronda e Portaria (CTBA/ESTEIO/ITAJAÍ) são os terceiros de
cada empreendimento"*. Não é uma pessoa do mapa nem equipe própria da Capital
Realty — é execução contratada.

Por isso `_propEquipePreventiva_` devolve **`TERCEIROS`**, uma terceira
categoria ao lado de PROPRIEDADES e FACILITIES, e não o fallback "sem
responsável reconhecido conta como FACILITIES" que as corretivas usam. Jogá-la
em Facilities quadruplicaria a equipe interna no slide — de 1.719 para 4.984 —
atribuindo a ela um volume que é de contratado.

O vocabulário já existe no time: `CHECKLIST - TERCEIROS` aparece na coluna
Descrição da própria base.

`conferirEquipes()` mostra as três lado a lado, com o volume de terceiros
destacado.

## Estrutura planejada

Espelha `megas-mensal/`, porque é o formato que o time já conhece e é onde as
lições do repositório estão:

```
00_Main.gs      pontos de entrada e pipeline
01_Config.gs    design system, empreendimentos, IDs de planilha e deck
02_Dados.gs     leitura das planilhas (a criar)
Slide_*.gs      um arquivo por slide (a criar)
```

## Lembretes que já custaram retrabalho nos Megas

Estão detalhados no [`CLAUDE.md`](../CLAUDE.md) da raiz, mas os dois que mais
pesam ao começar um deck novo:

- **Meça o texto antes de desenhar.** Caixa estreita do Slides quebra linha
  sozinha por causa do recuo interno. Use o padrão de
  `../megas-mensal/Farol_Guilherme.gs` (`_gUmaLinha_` / `_gParagrafo_`).
- **Estoque e fluxo saem da mesma fonte.** Se um slide mostrar backlog e
  outro mostrar entradas/saídas, os dois precisam ser contados na mesma base,
  senão o mês não fecha. Foi o que aconteceu nos Megas.
