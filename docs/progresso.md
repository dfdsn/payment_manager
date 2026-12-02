# Progresso de implementação — account_Manager

Versão 1.0 • Atualizado em 02/12/2026.

**Integração da T36 com a H09.1:** conflitos de documentação e dependências reconciliados; a decisão de PWA foi renumerada para T37. Na árvore integrada foram executados `npm ci` (sem vulnerabilidades reportadas), 162 testes de componentes, build de produção, 19 testes smoke, 6 testes PWA e 8 testes Java de segurança/sessão; todos passaram. O build emitiu avisos de orçamento e de template. Os testes de navegador inicialmente não iniciaram por falta do Chromium do Playwright e passaram após sua instalação. A instalação em Android real e o envio real de WhatsApp continuam pendentes.

**Estado atual: E09 em andamento (H09.1 e H09.2 em validação, faltam instalação e câmera nos celulares reais); E08 em andamento (H08.1, H08.2 e H08.3 concluídas; H08.4 e H08.5 em validação, sem envio real).** E07 concluído (H07.1–H07.3). H07.1 (fechar mês com retrato imutável), H07.2 (sinalizar alterações posteriores, calculada a cada consulta) e H07.3 (gerar e consultar versões) estão concluídas com matrizes conferidas em PostgreSQL 17.6, gates, smoke e E2E full-stack. E01, E02, E04, E05, E06 e E07 estão concluídos; H03.3 mantém validação independente.

## Resumo

| Item | Estado |
|---|---|
| PRD v2.0 e backlog | Documentados anteriormente; acompanhar esta entrega em `docs/`. |
| Especificação, decisões e AGENTS | Preservados e atualizados com a baseline efetiva e seus limites de validação. |
| Histórias | 30 de 46 concluídas (H08.4, H08.5, H09.1 e H09.2 em validação); E01, E02, E04, E05, E06 e E07 concluídos; E03 depende da validação final de H03.3. |
| Critérios do PRD | CA-01 aprovado. CA-02 comprova uso, quitação individual/em lote, correção, reversão e cancelamento pelos dois papéis, mantendo WhatsApp para E08; CA-03 segue parcialmente validado; CA-04 tem cadastro, quitação, correção, reversão/cancelamento, lote atômico, histórico e conflitos aprovados, restando reflexos de dashboard/fechamento para E06/E07. CA-06 está aprovado no escopo existente; totais e alertas serão revalidados quando E06/E08 existirem. |
| Provedores e infraestrutura | P00 e P04 encerradas. Gmail real validado para confirmação, recuperação e convite. P01–P03 e P05–P09 mantêm seus estados em `decisoes-pendentes.md`. |
| Próxima ação | Revisão do PR da H09.2 (câmera/galeria) por Diego; instalar a H09.1 e testar a câmera da H09.2 nos dois celulares Android (roteiros no README). Depois, H09.3 (desconexão). Em paralelo, concluir os itens da P03 e obter autorização para o primeiro envio real antes de concluir H08.4/H08.5 e o E08. |

## Estados permitidos

- **Não iniciado:** sem implementação registrada.
- **Em andamento:** trabalho iniciado; identificar responsável e escopo.
- **Bloqueado:** indicar causa real, dependência, responsável e condição de desbloqueio.
- **Em validação:** implementação aguardando verificações ou aceite identificados.
- **Concluído:** critérios atendidos, testes aplicáveis aprovados e evidências registradas.

Uma dependência prevista não significa tentativa fracassada. Não marcar todos os itens como bloqueados só porque suas predecessoras ainda não começaram. Uma integração com mock pode ficar em validação, mas não ser concluída como integração real.

## Preparação habilitadora

Não representa novo épico funcional. Pode ser dividida em PRs pequenos sem iniciar funcionalidades antes de sua base necessária.

| ID | Entrega | Estado | Evidência necessária |
|---|---|---|---|
| PREP-01 | Provar compatibilidade e fixar versões | Concluído | CI `36038781176` em Java 21/Node 24.18 e repetições locais aprovaram Testcontainers/PostgreSQL 17.6, unitários, ArchUnit, JaCoCo, PIT, frontend, build, audit e smoke. P00 encerrada. |
| PREP-02 | Estruturar repositório e execução local | Concluído | Wrappers/lockfile, camadas, Flyway, Compose PostgreSQL/Mailpit e comandos validados; E2E full-stack aplicou V1–V3 e exercitou UI/backend/banco/email local. |
| PREP-03 | Configurar CI e gates | Concluído | Workflows e limites implementados; CI real do commit `737f46a` aprovada. Proteção de branch continua uma configuração do repositório a conferir, sem impedir a base técnica. |
| PREP-04 | Preparar operação e documentação inicial | Concluído | Duas imagens, Compose image-only, migration explícita, README, scripts e guia P01–P09 preparados. Publicação, VPS, backup e restauração continuam corretamente não executados e dependentes de P01/P02/P06/P07. |

## Histórias do MVP

Títulos e IDs preservados do backlog. Consulte cada história para critérios completos e dependências. E11 começa cedo, mas só conclui com validação integrada; responsividade, segurança e testes começam na primeira história.

| História | Entrega | Estado | Evidências |
|---|---|---|---|
| H01.1 | Configurar administrador e espaço | Concluído | Concorrência/reinício em PostgreSQL, CI Java 21 e E2E full-stack pela interface aprovados. Evidência: `docs/evidencias/H01.1.md`. |
| H01.2 | Entrar, confirmar email e recuperar acesso | Concluído | 41 unitários, 4 ITs PostgreSQL, JaCoCo, PIT 90%, 11 frontend, E2E full-stack e entrega Gmail real de confirmação/recuperação aprovados. Evidência: `docs/evidencias/H01.2.md`. |
| H01.3 | Convidar e aceitar o segundo membro | Concluído | 52 unitários, 7 ITs PostgreSQL, JaCoCo, PIT 78%, 17 frontend, E2E Mailpit e entrega/aceite Gmail real aprovados. Evidência: `docs/evidencias/H01.3.md`. |
| H01.4 | Aplicar papéis e gerenciar saída | Concluído | 65 testes Java, 10 ITs PostgreSQL, JaCoCo 94,93%/80,52%, PIT 80%, 20 frontend, build e E2E aprovados. Evidência: `docs/evidencias/H01.4.md`. |
| H02.1 | Cadastrar e listar uma despesa avulsa | Concluído | 77 testes Java, 14 ITs PostgreSQL, JaCoCo 95,38%/84,26%, PIT 80%, 27 frontend, build e E2E aprovados. Evidência: `docs/evidencias/H02.1.md`. |
| H02.2 | Quitar e identificar quem pagou | Concluído | 81 testes Java, 19 ITs PostgreSQL, JaCoCo 95,58%/85,29%, PIT 80%, 30 frontend, build e E2E aprovados. Evidência: `docs/evidencias/H02.2.md`. |
| H02.3 | Corrigir com proteção contra conflito | Concluído | 85 testes Java, 23 ITs PostgreSQL, JaCoCo 95,77%/84,87%, PIT 81%, 33 frontend, build e E2E de conflito em duas páginas aprovados. Evidência: `docs/evidencias/H02.3.md`. |
| H02.4 | Desfazer quitação e cancelar | Concluído | 91 Java, 28 ITs PostgreSQL (18 de despesas), JaCoCo 95,57%/85,55%, PIT 82%, 37 frontend, build e E2E aprovados. P10 encerrada com correção prévia do vencimento. Evidência: `docs/evidencias/H02.4.md`. |
| H02.5 | Quitar vários lançamentos | Concluído | 97 Java, 34 ITs PostgreSQL (24 de despesas), JaCoCo 95,73%/85,64%, PIT 83%, 40 frontend, build e E2E atômico aprovados. Evidência: `docs/evidencias/H02.5.md`. |
| H03.1 | Gerenciar categorias | Concluído | 100 Java, 36 ITs PostgreSQL (26 de despesas), JaCoCo 95,55%/85,86%, PIT 81%, 42 frontend, build e E2E aprovados. Evidência: `docs/evidencias/H03.1.md`. |
| H03.2 | Atribuir responsável e consultar histórico | Concluído | 101 Java, 32 ITs PostgreSQL, JaCoCo 95,38%/85,02%, PIT 75%, 44 frontend, build e E2E aprovados. Evidência: `docs/evidencias/H03.2.md`. |
| H03.3 | Anexar e acessar documentos | Em validação | Fluxo implementado; 101 Java, 31 ITs selecionados PostgreSQL e 44 frontend aprovados. Faltam gates finais/E2E específico. Evidência: `docs/evidencias/H03.3.md`. |
| H03.4 | Buscar e filtrar lançamentos | Concluído | Busca/filtros/paginação autorizados e V14 aprovados em PostgreSQL, gates e E2E. Evidência: `docs/evidencias/H03.4.md`. |
| H04.1 | Cadastrar recorrência e calcular calendário | Concluído | Cinco frequências, modalidade fixa/estimada, dia-base sem deslocamento, idempotência, autorização, V15, PostgreSQL e E2E aprovados. Evidência: `docs/evidencias/H04.1.md`. |
| H04.2 | Gerar ocorrências sem duplicação | Concluído | Job PostgreSQL com lease/fencing, unicidade por recorrência/data, rollback e retomada; V16, 38 ITs selecionados e E2E aprovados. Evidência: `docs/evidencias/H04.2.md`. |
| H04.3 | Visualizar e antecipar previsões | Concluído | Horizonte de 13 meses somente leitura, reconciliação por identidade estável e antecipação idempotente aprovados em PostgreSQL, gates e E2E. Evidência: `docs/evidencias/H04.3.md`. |
| H04.4 | Confirmar valores variáveis | Concluído | Confirmação auditada, propagação somente para estimativas posteriores, quitação com confirmação atômica e interface implementadas; 124 Java, JaCoCo, PIT 76%, 58 ITs em PostgreSQL 16 local e em Testcontainers 17.6 na CI, 59 frontend, build e 2 smoke E2E aprovados. E2E full-stack aprovado em 28/09/2026 após corrigir o envio do formulário de confirmação na previsão. Evidência: `docs/evidencias/H04.4.md`. |
| H04.5 | Alterar e encerrar recorrência | Concluído | “Este e os próximos” e encerramento com prévia de impacto, revalidação ao salvar, preservação de pagos/cancelados/confirmados/corrigidos, revisão sinalizada, auditoria e interface; V19. 146 Java, JaCoCo 91,88%/82,75%, PIT 81%, 68 ITs em PostgreSQL 16 local, 66 frontend, build e 3 smoke E2E aprovados. CI `36470203451` aprovou os 68 ITs em Testcontainers 17.6. E2E full-stack aprovado em 28/09/2026. Evidência: `docs/evidencias/H04.5.md`. |
| H05.1 | Criar compra e parcelas | Concluído | Compra com total, 2–360 parcelas e primeiro vencimento; prévia do servidor com centavos na última parcela; criação atômica e idempotente das N despesas `INSTALLMENT` n/N; cabeçalho fora dos totais; interface `/compras-parceladas`; V20. 178 Java, JaCoCo 92,38%/83,51%, PIT 83%, 76 ITs em PostgreSQL 16 local, 74 frontend, build e 4 smoke E2E aprovados. CI `36478112853` aprovou os 76 ITs em Testcontainers 17.6. E2E full-stack aprovado em 28/09/2026. Evidência: `docs/evidencias/H05.1.md`. |
| H05.2 | Consultar e quitar parcelas | Concluído | Lista e detalhe de compras com progresso por situação (sem saldo bancário), quitação das selecionadas pelo lote atômico de E02 e aviso contra fatura duplicada; sem migração. 186 Java, JaCoCo 92,61%/83,81%, PIT 83%, 80 ITs em PostgreSQL 16 local, 82 frontend, build, 5 smoke e E2E full-stack local aprovados. CI `36491947112` (commit `f5d9a74`) aprovou os 80 ITs em Testcontainers 17.6. Evidência: `docs/evidencias/H05.2.md`. |
| H05.3 | Ajustar e cancelar parcelas pendentes | Concluído | Alteração de descrição, categoria, responsável e vencimento “só esta” ou “esta e as próximas pendentes” com recálculo mensal; cancelamento das pendentes selecionadas com motivo e nova compra opcional com o restante, na mesma transação; impacto revisado protegido por token; pagas preservadas; V21. 215 Java, JaCoCo 93,43%/85,36%, PIT 85%, 88 ITs em PostgreSQL 16 local, 88 frontend, build, 6 smoke e E2E full-stack local aprovados. CI `36494395974` (commit `7483e3c`) aprovou os 88 ITs em Testcontainers 17.6. Evidência: `docs/evidencias/H05.3.md`. |
| H06.1 | Consultar dashboard por vencimento | Concluído | Painel `/painel` e `GET /reports/due-dashboard`: previsto, pago, pendente, atrasado, ajustes e pendências anteriores somados no PostgreSQL com o mesmo predicado da lista; sem migração. 236 Java, JaCoCo 93,99%/86,76%, PIT 87%, 95 ITs em Testcontainers 17.6 (7 da matriz), 96 frontend, smoke 7/7 e E2E full-stack aprovados. Evidência: `docs/evidencias/H06.1.md`. |
| H06.2 | Consultar pagamentos e ajustes | Concluído | `/pagamentos` e `GET /reports/payments`: quitações ativas pela data efetiva, totais pela mesma porta do painel, pagador, autor, lote e última correção da quitação ativa; reversão retira e nova quitação conta uma vez; sem migração. 245 Java, JaCoCo 94,24%/86,98%, PIT 87%, 100 ITs em Testcontainers 17.6 (12 de relatórios), 101 frontend, smoke 8/8 e E2E full-stack aprovados; regressão H06.1 aprovada. Evidência: `docs/evidencias/H06.2.md`. |
| H06.3 | Consultar planejamento futuro integrado | Concluído | `/planejamento` e `GET /reports/planning`: mês atual + 12, lançamentos ativos (avulsas, parcelas, recorrências) e previsões ainda não lançadas reconciliadas pela identidade da ocorrência, estimado × confirmado, já pago e em aberto, por mês e origem; filtros em tudo; nada é gravado; sem migração. 261 Java, JaCoCo 97,79%/91,17%, PIT 88%, 106 ITs em Testcontainers 17.6 (6 da matriz M1–M14), 107 frontend, smoke 9/9 e E2E full-stack aprovados; regressão H06.1/H06.2 aprovada. Evidência: `docs/evidencias/H06.3.md`. |
| H06.4 | Exportar CSV filtrado | Concluído | **Exportar CSV** em Despesas (`GET /reports/expenses/export`: população e ordem da lista, todas as linhas, cancelados só quando pedidos) e **Exportar previsões (CSV)** em Planejamento (`GET /reports/planning/export`); UTF-8 com BOM, `;`, `dd/mm/aaaa`, vírgula decimal, proteção contra fórmula; limite de 10.000 linhas com `422` antes de escrever; retrato único `REPEATABLE READ`; sem migração. 280 Java, JaCoCo 97,89%/91,83%, PIT 88%, 114 ITs em Testcontainers 17.6 (8 da matriz C1–C13; 10.000 linhas em 153 ms), 113 frontend, smoke 10/10 e E2E full-stack com download real aprovados; regressão H06.3 aprovada. Abertura no Excel instalado não executada (sem Excel no container). Evidência: `docs/evidencias/H06.4.md`. |
| H07.1 | Fechar mês com resumo | Concluído | Tela **Fechamento** e `GET/POST /reports/closings/{month}`: retrato imutável do mês por vencimento (totais H06.1, categorias, estimativas, pendências com aviso confirmado, autor e instante), sem efeito sobre despesas; único por espaço e mês, idempotente, atômico com evento `MONTH_CLOSED`, serializado com as escritas pelo bloqueio do espaço (V22, T28). 299 Java, JaCoCo 97,90%/92,14%, PIT 88%, 128 ITs em Testcontainers 17.6 (14 da matriz C1–C14), 119 frontend, smoke 11/11 e E2E full-stack aprovados. Evidência: `docs/evidencias/H07.1.md`. |
| H07.2 | Sinalizar alterações posteriores | Concluído | Situação do fechamento (`NOT_CLOSED`, `UP_TO_DATE`, `OUTDATED`) e diferenças por lançamento calculadas no backend a cada consulta, comparando o retrato salvo com os dados atuais pela mesma leitura e chave de conteúdo (sem marcador gravado); mudanças entre meses nos dois meses; lista anual `GET /reports/closings?year=`; tela com retrato salvo e dados atuais lado a lado (T29). 306 Java, JaCoCo 98,01%/92,54%, PIT 89%, 145 ITs em Testcontainers 17.6 (17 da matriz D1–D17), 121 frontend, smoke 12/12 e E2E full-stack aprovados. Evidência: `docs/evidencias/H07.2.md`. |
| H07.3 | Gerar e consultar versões | Concluído | **Gerar nova versão…** e `POST/GET /reports/closings/{month}/versions`, `GET .../versions/{n}`: nova versão dos dados atuais pelos dois papéis, sem motivo e mesmo sem diferenças, com `expectedVersion`, idempotência, bloqueio do cabeçalho e do espaço, troca atômica da vigente e evento `VERSION_GENERATED` (V23, T30); versões anteriores imutáveis e consultáveis. 311 Java, JaCoCo 98,06%/92,61%, PIT 89%, 157 ITs em Testcontainers 17.6 (12 da matriz V1–V13 e regressões H07.1/H07.2), 123 frontend, smoke 13/13 e E2E full-stack aprovados. Evidência: `docs/evidencias/H07.3.md`. |
| H08.1 | Configurar canal, consentimento e horários | Concluído | Tela **Lembretes e WhatsApp** e `/notifications/settings`: horários 09:00/18:00 no fuso do espaço, número E.164 brasileiro, consentimento explícito com versão do texto e instante UTC, ativação só com consentimento do administrador atual, canal separado da disponibilidade do provedor (`PROVIDER_UNAVAILABLE` até a H08.4), revogação na troca de número e na transferência de administração (mesma transação), versão, idempotência e auditoria sem número completo (V24, T31). 380 Java, JaCoCo 95,83%/90,57%, PIT 90%, 171 ITs em Testcontainers 17.6 (14 da matriz C1–C16), 130 frontend, smoke 14/14 e E2E full-stack aprovados. Evidência: `docs/evidencias/H08.1.md`. |
| H08.2 | Calcular elegibilidade e resumo | Concluído | Job de horários no fuso do espaço: primeiro horário com atrasadas e vencimentos até cinco dias, segundo com hoje e amanhã; janela de uma hora com `MISSED`/`EMPTY`; resumo único por espaço/data/horário com quantidade e total de todas as elegíveis, até cinco detalhes (atrasadas primeiro), excedente, estimativas e link autenticado; avulsas, parcelas e recorrências com materialização antecipada pela fila da H04.2; canais `IN_APP`/`WHATSAPP` planejados ou ignorados sem envio; prévia e página do resumo (V25, T32). 418 Java, JaCoCo 96,22%/91,29%, PIT 91%, 187 ITs em Testcontainers 17.6 (16 da matriz E1–E16), 135 frontend, smoke 15/15 e E2E full-stack aprovados. Evidência: `docs/evidencias/H08.2.md`. |
| H08.3 | Disponibilizar notificações internas | Concluído | Tela **Avisos** e `/notifications/inbox`: um aviso por resumo para cada membro ativo (convidado só no app), falha de WhatsApp só para o administrador atual com catálogo fixo, ler/dispensar individuais e idempotentes sem quitar nem interromper lembretes, paginação, situação atual separada do resumo histórico e link protegido para a conta (V26, T33). 431 Java, JaCoCo 98,33%/93,70%, PIT 91%, 199 ITs em Testcontainers 17.6 (12 da matriz N1–N14), 143 frontend, smoke 16/16 e E2E full-stack com o job real aprovados. Evidência: `docs/evidencias/H08.3.md`. |
| H08.4 | Enviar e acompanhar WhatsApp real | Em validação | Desde a T36 (27/11/2026) o provedor é a Evolution API (texto livre, consulta de estado da instância antes do envio, webhook com segredo em cabeçalho). Originalmente: envio pela Meta Cloud API ao administrador com consentimento, revalidado imediatamente antes da chamada (fora de transação), aceite distinto de entrega, incerteza sem reenvio, webhook assinado e deduplicado sem regressão, mensagem de teste e acompanhamento na página do resumo (V27, T34). Desligado por padrão. 455 Java, JaCoCo 98,38%/94,06%, PIT 91%, 216 ITs em Testcontainers 17.6 (17 da matriz W1–W21 com servidor Meta **simulado**), 147 frontend, smoke 17/17 e E2E full-stack aprovados. **Sem envio real:** depende da P03 e da autorização do Diego. Evidência: `docs/evidencias/H08.4.md`. |
| H08.5 | Revalidar e tratar falhas sem acúmulo | Em validação | Revalidação antes de cada tentativa (conteúdo recomposto, vazio não sai), novas tentativas só após recusa certa com esperas 1/5/15/30 min (máx. 5) dentro da janela não extensível, `RETRY_WAITING` na mesma entrega, expiração `NOT_SENT_IN_WINDOW`, incerto nunca reenviado (reconciliado pelo webhook só com a Meta; com a Evolution API, desde a T36, fica incerto), suspensão do canal em falha permanente mantendo número e consentimento, retomada segura após reinício e visibilidade ao administrador (V28, T35). 477 Java, JaCoCo 98,44%/94,15%, PIT 91%, 229 ITs em Testcontainers 17.6 (30 de `WhatsAppDeliveryPostgresIT`, matriz R1–R21 com Meta **simulada**), 149 frontend e smoke 18/18 aprovados; E2E full-stack não executado nesta sessão (restrição de horário do teste). **Sem envio real:** depende da P03 e da autorização do Diego. Evidência: `docs/evidencias/H08.5.md`. |
| H09.1 | Instalar e navegar pelo celular | Em validação | PWA instalável (manifesto, ícones, service worker do Angular só com o app shell, sem cache de `/api`), menu responsivo acessível, **Adicionar despesa** em toda tela e atalho no ícone, `/entrar` reconhece sessão, aviso de nova versão; `no-store` também no `401` de sessão expirada; cabeçalhos do nginx (T37). Dependências do frontend atualizadas por alertas do `npm audit`. 480 Java, 229 ITs em Testcontainers 17.6, JaCoCo 98,46%/94,15%, PIT 91%, 162 frontend, smoke 19/19, `e2e:pwa` 6/6 (instalabilidade sem erros no Chromium) e E2E full-stack com nginx aprovados. **Falta instalar nos dois Android reais.** Evidência: `docs/evidencias/H09.1.md`. |
| H09.2 | Capturar ou selecionar imagem | Em validação | **Tirar foto** (câmera do navegador, `capture`) e **Escolher da galeria** no cartão de anexos, prévia com confirmação explícita, nada pedido ao abrir, câmera negada não impede a galeria; componente reutilizável no E10, sem IA. nginx passou a aceitar 11 MB em `/api` (antes `413` acima de 1 MB). `npm audit`: `cross-spawn` 7.1.2 e override `tar@8.0.4`. 486 Java, 229 ITs, JaCoCo 98,51%/94,12%, 182 frontend, smoke 20/20, `e2e:pwa` 6/6 e E2E full-stack com nginx (foto de vários MB conferida por SHA-256) aprovados; rotas de anexo, que respondiam `404` na aplicação rodando desde a H03.3 (`@ConditionalOnBean` no controller), corrigidas. **Falta usar a câmera nos dois Android reais.** Evidência: `docs/evidencias/H09.2.md`. |
| H09.3 | Tratar desconexão de forma clara | Não iniciado | — |
| H10.1 | Solicitar análise e revisar sugestões | Não iniciado | — |
| H10.2 | Criar avulsa ou vincular a existente | Não iniciado | — |
| H10.3 | Criar recorrência ou sugerir quitação | Não iniciado | — |
| H10.4 | Controlar cota compartilhada | Não iniciado | — |
| H10.5 | Controlar retenção e anexação | Não iniciado | — |
| H11.1 | Preparar execução e implantação | Não iniciado | — |
| H11.2 | Fazer backup diário externo | Não iniciado | — |
| H11.3 | Restaurar e retomar serviços | Não iniciado | — |
| H11.4 | Validar capacidade e operação | Não iniciado | — |
| H11.5 | Executar aceite integrado do MVP | Não iniciado | — |

## Aceite integrado

| Verificação | Estado inicial | Evidência ao executar |
|---|---|---|
| CA-01 — configuração, login e convite | Aprovado | E2E full-stack H01.1–H01.4, ITs PostgreSQL e entregas Gmail reais cobrem fechamento do setup, identidade destinatária, expiração, revogação e reenvio. |
| CA-02 — uso pelos dois perfis | Em validação transversal | Matriz/bloqueio administrativo, cadastro/listagem e quitação da mesma despesa pelos dois papéis aprovados; ausência de WhatsApp será executada em E08. |
| CA-03 — saída/remoção e transferência | Em validação transversal | Revogação, histórico de associação, vaga e transferência aprovados; responsabilidades/anexos/novo consentimento serão revalidados em E03/E04/E08. |
| CA-04 — avulsa pendente/paga | Em validação transversal | Cadastro pendente/já pago, atraso, quitação posterior, valor efetivo e identificação de pagador/autor aprovados; reflexos no dashboard e histórico mensal dependem de E06/E07. |
| CA-16 — fechamento e correção | Aprovado no ambiente local | E2E full-stack (fechar com pendência, incluir depois, ver a sinalização, gerar versão 2 e consultar a versão 1 com os valores originais) e matrizes C1–C14, D1–D17 e V1–V13 em PostgreSQL 17.6 (`docs/evidencias/H07.1.md` a `H07.3.md`). Revalidar no aceite integrado (H11.5). |
| CA-05 a CA-32 do PRD (exceto CA-16) | Não executados | Registrar resultado individual, cenário, ambiente e evidência; não inferir aprovação a partir de cobertura. |
| Email real | Não executado | Confirmação, convite, reset, expiração/reenvio; sem expor tokens. |
| WhatsApp real | Não executado | Entrega ao administrador, ausência para convidado, agrupamento, quitação/falha/retomada. |
| Groq real | Não executado | Extração por imagem, revisão, cota concorrente, retenção e fallback manual. |
| Android nos dois aparelhos | Não executado | Instalação PWA, câmera/galeria, sessão, conexão interrompida; modelos/versões sem identificadores pessoais. |
| Windows Chrome/Edge | Não executado | Fluxos críticos e responsividade. |
| Release e VPS | Não executado | Par de digests, migração explícita, HTTPS, saúde e smoke pós-deploy. |
| Backup e restauração | Não executados | Cópia externa íntegra, restauração limpa, anexos acessíveis, tempos medidos e data da última cópia válida. |
| Exportação completa/exclusão | Não executadas | Procedimento definido em P09 e ensaio com dados fictícios. |

## Registro por história: modelo para preencher

Copiar este bloco ao iniciar cada história; não substituir o histórico por uma lista sem evidências.

```text
História / objetivo:
Estado / responsável / data:
Requisitos e critérios de aceite relacionados:
Decisões e pendências aplicáveis:
Branch / commit / PR:
Arquivos e comportamento alterados:
Migrações e impacto sobre dados:
Testes executados (comando, ambiente e resultado):
Cobertura e mutação aplicáveis (valores e relatório):
Validação manual / integração real:
Limitações e cenários não executados:
Documentação atualizada:
Condição de conclusão ou desbloqueio:
Próximo passo:
```

Não incluir credenciais, números pessoais ou dados financeiros reais nas evidências. Para um teste falho, registrar também a correção e nova execução, sem apagar o fato de que a primeira tentativa falhou.

## Registro H01.1

```text
História / objetivo: H01.1 — Configurar administrador e espaço.
Estado / responsável / data: Concluído / desenvolvimento / 24/09/2026.
Requisitos e critérios de aceite relacionados: RF-ACC-01; D11; setup único, atômico e persistente; defaults BRL/pt-BR/America/Sao_Paulo; responsividade, validação e proteção CSRF.
Decisões e pendências aplicáveis: T04 registrada. P00 encerrada; nenhuma conta externa é necessária.
Branch / commit / PR: base `737f46a` em `main`; CI `36038781176`; trabalho posterior na branch local `h01-2-auth-access`.
Arquivos e comportamento alterados: módulo identity em domínio/aplicação/infraestrutura/API; configuração de segurança; UI Angular; Compose/entrypoint; README e guias.
Migrações e impacto sobre dados: V2 cria identity_users, family_spaces, space_memberships, installation_state e tabelas Spring Session. V1/V2 aplicadas em bancos PostgreSQL 17.6 efêmeros do Testcontainers; nenhum dado compartilhado alterado.
Testes executados: 25 JUnit/Mockito/Spring/ArchUnit e 2 ITs originais aprovados; CI Java 21/Node 24.18 verde; E2E full-stack posterior repetiu setup desde banco vazio pela interface. A suíte atual, já com H01.2, mantém H01.1 verde em 41 unitários e 4 ITs.
Cobertura e mutação aplicáveis: JaCoCo 100% linhas e 94,23% branches; PIT 90,32% (28/31), todos acima dos gates.
Validação manual / integração real: persistência/concorrência/reinício executados em PostgreSQL 17.6 real; E2E full-stack executado com V1–V3, frontend, backend e Mailpit. CI confirmou JDK 21.
Limitações e cenários não executados: nenhuma limitação material restante para os critérios da H01.1. O processo webServer do smoke interceptado ainda não encerra sozinho no Windows, sem invalidar a asserção nem o E2E full-stack.
Documentação atualizada: README.md, docs/openapi.yaml, docs/guias/operacao.md, docs/decisoes-pendentes.md, docs/evidencias/H01.1.md e este arquivo.
Condição de conclusão ou desbloqueio: satisfeita em 24/09/2026.
Próximo passo: H01.2 — entrar, confirmar email e recuperar acesso.
```

## Registro H01.2

```text
História / objetivo: H01.2 — Entrar, confirmar email e recuperar acesso.
Estado / responsável / data: Concluído / desenvolvimento + Diego na validação Gmail / 24/09/2026.
Requisitos e critérios de aceite relacionados: RF-ACC-02 a RF-ACC-04; D09, D10 e D12; sessão JDBC; confirmação; recuperação de uso único; expiração; revogação; entrega real de email.
Decisões e pendências aplicáveis: T05 registrada. A parte de confirmação/recuperação de P04 foi validada; P04 segue aberta para o convite de H01.3. P08 continua aberta para parâmetros de rate limiting e não recebeu default silencioso.
Branch / commit / PR: branch local h01-2-auth-access, base 737f46a; sem commit/PR novo nesta execução.
Arquivos e comportamento alterados: identity nas camadas domínio/aplicação/infra/API; segurança e sessão; V3; SMTP/entrypoint/Compose; telas Angular e E2E; OpenAPI, README e evidência H01.2.
Migrações e impacto sobre dados: V3 cria tokens de acesso com finalidade, hash, expiração, consumo e revogação. V1–V3 aplicadas em bancos efêmeros PostgreSQL 17.6 e no Compose descartável; nenhum banco compartilhado foi alterado.
Testes executados: 41 unitários/HTTP/ArchUnit (0/0/0); 4 ITs Failsafe (0 ignorados/falhas/erros); 11 Vitest; build Angular; 1 E2E full-stack aprovado; smoke interceptado com asserção verde e processo interrompido depois; Compose full-local saudável.
Cobertura e mutação aplicáveis: JaCoCo 99,48% linhas (192/193) e 89,02% branches (73/82) em domínio/aplicação; PIT 90% (56/62), linhas mutadas 99% (153/154).
Validação manual / integração real: PostgreSQL 17.6, Spring Session JDBC e SMTP Mailpit reais locais. O E2E confirmou setup, confirmação, login inválido/válido, reset, revogação, token reutilizado e logout global. Gmail real confirmou entrega e consumo dos links de confirmação e recuperação; o reset terminou com 0 sessões residuais.
Limitações e cenários não executados: convite Gmail pertence à H01.3. npm global do host continua quebrado; CLIs locais do lockfile executaram testes/build/E2E. A rede local usa inspeção TLS Avast; sua CA pública foi adicionada somente à imagem descartável do ensaio, sem desativar validação.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H01.1.md, docs/evidencias/H01.2.md e este arquivo.
Condição de conclusão ou desbloqueio: satisfeita em 24/09/2026 com gates locais e entrega Gmail real de confirmação/recuperação.
Próximo passo: H01.3 — convidar e aceitar o segundo membro, incluindo a validação do convite Gmail restante em P04.
```

## Registro H01.3

```text
História / objetivo: H01.3 — Convidar e aceitar o segundo membro.
Estado / responsável / data: Concluído / desenvolvimento + Diego na validação Gmail / 24/09/2026.
Requisitos e critérios de aceite relacionados: RF-ACC-05 a RF-ACC-07 e RF-ACC-11; D10/D12; administrador autorizado; email destinatário; sete dias; uso único; reenvio/revogação; máximo de dois membros; acesso GUEST ao mesmo espaço.
Decisões e pendências aplicáveis: T06 registrada. P04 encerrada após entrega e aceite Gmail real; Mailpit continua tratado apenas como captura local.
Branch / commit / PR: branch local `h01-3-invite-member`, base no commit local H01.2 `985cfd5`; sem publicação, deploy ou PR nesta execução.
Arquivos e comportamento alterados: identity em aplicação/portas/infra/API; segurança; SMTP; V4; telas Angular de gestão/aceite; serviço frontend; E2E; OpenAPI, README, decisões e evidência H01.3.
Migrações e impacto sobre dados: V4 cria space_invitations com FKs, hash único e um convite ativo por espaço. V1–V4 foram aplicadas somente em PostgreSQL 17.6 efêmero/Testcontainers e Compose descartável; nenhum banco compartilhado foi alterado.
Testes executados: 52 unitários/HTTP/ArchUnit aprovados, 0 ignorados/falhas/erros; 7 ITs Failsafe aprovados, 0 ignorados/falhas/erros (3 específicos de convite); 17 Vitest; build Angular; 1 E2E full-stack aprovado. PostgreSQL `postgres:17.6-alpine`, Flyway V1–V4 e BUILD SUCCESS.
Cobertura e mutação aplicáveis: JaCoCo 326/348 linhas (93,68%) e 112/140 branches (80%) em domínio/aplicação; PIT 78% (102/130), 91% de cobertura das linhas mutadas e força 87%; gates mantidos.
Validação manual / integração real: Docker Desktop no contexto desktop-linux; fluxo local entre Chrome, Nginx, backend, PostgreSQL e Mailpit confirmou reenvio, link antigo recusado, aceite, mesmo espaço, papel GUEST e bloqueio de gestão. Em composição descartável separada, Gmail SMTP/STARTTLS entregou o convite e o destinatário o aceitou; PostgreSQL confirmou 1 convite consumido, 2 membros ativos, 1 GUEST confirmado e 1 espaço.
Limitações e cenários não executados: nenhuma limitação material restante para H01.3. O npm global do host continua inconsistente; o CLI local do lockfile executou testes/build/E2E. A credencial, a CA exportada, contêineres e volumes descartáveis foram removidos após o ensaio Gmail.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H01.3.md e este arquivo.
Condição de conclusão ou desbloqueio: satisfeita em 24/09/2026 com gates locais, PostgreSQL/Mailpit e entrega/aceite Gmail real.
Próximo passo: H01.4 — aplicar papéis e gerenciar saída.
```

## Registro H01.4

```text
História / objetivo: H01.4 — Aplicar papéis e gerenciar saída.
Estado / responsável / data: Concluído / desenvolvimento / 25/09/2026.
Requisitos e critérios de aceite relacionados: RF-ACC-08 a RF-ACC-11; matriz de permissões; CA-02/CA-03; autorização no backend, remoção/saída, transferência, histórico, vaga e sessões.
Decisões e pendências aplicáveis: T07 registrada. P09 permanece aberta para encerramento/exclusão definitiva. E03/E04/E08 revalidarão responsabilidades, anexos e consentimento WhatsApp quando seus módulos existirem.
Branch / commit / PR: branch `h01-4-membership-lifecycle`, base `02310b8`; entrega registrada no Git ao final da execução, sem publicação de imagens, deploy ou PR.
Arquivos e comportamento alterados: identity em aplicação/portas/infra/API; V5; tela Angular de membros; serviço frontend; E2E; OpenAPI, README, decisões e evidência H01.4.
Migrações e impacto sobre dados: V5 adiciona encerramento auditável à associação e eventos de ciclo de membro. V1–V5 aplicadas em PostgreSQL 17.6 efêmero/Testcontainers e Compose descartável; nenhuma migração anterior foi editada e nenhum banco compartilhado foi alterado.
Testes executados: 65 unitários/HTTP/ArchUnit; 10 ITs Failsafe (3 específicos H01.4); 20 Vitest; build Angular; 1 E2E full-stack. Todos finais aprovados, sem ignorados/falhas/erros. PostgreSQL `postgres:17.6-alpine`, Flyway V1–V5 e BUILD SUCCESS.
Cobertura e mutação aplicáveis: JaCoCo 393/414 linhas (94,93%) e 124/154 branches (80,52%); PIT 80% (126/157), 93% das linhas mutadas cobertas e força 88%; gates mantidos.
Validação manual / integração real: E2E Chromium em Nginx/backend/PostgreSQL/Mailpit comprovou transferência nos dois sentidos, atualização de permissões, saída, sessão revogada e vaga para novo convite. Mailpit foi apenas captura local; H01.4 não exigiu novo envio externo.
Limitações e cenários não executados: despesas/responsabilidades/anexos/WhatsApp ainda não existem; somente identidade histórica e contrato de eventos foram concluídos. CA-02/CA-03 continuam parcialmente em validação nesses efeitos transversais. Encerramento do espaço/exclusão não foi implementado.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H01.4.md e este arquivo.
Condição de conclusão ou desbloqueio: H01.4 e a demonstração própria do E01 satisfeitas em 25/09/2026; integrações futuras explicitamente diferidas conforme backlog.
Próximo passo: H02.1 — cadastrar e listar uma despesa avulsa.
```

## Registro H02.1

```text
História / objetivo: H02.1 — Cadastrar e listar uma despesa avulsa.
Estado / responsável / data: Concluído / desenvolvimento / 25/09/2026.
Requisitos e critérios de aceite relacionados: RF-DES-01, parcela inicial de RF-DES-10, RF-WEB-04 a RF-WEB-06, D16–D18 e CA-02/CA-04; cadastro pendente/pago, autorização, isolamento, paginação, ordenação e idempotência.
Decisões e pendências aplicáveis: T08 registrada. P08 permanece aberta somente para retenção/limpeza operacional da idempotência; a proteção durável atual está ativa. Categoria/responsável seguem para E03 e quitação posterior para H02.2.
Branch / commit / PR: branch `h02-1-single-expense`, base `b2c8497`; entrega registrada no Git ao final da execução, sem publicação de imagens, deploy ou PR.
Arquivos e comportamento alterados: novo módulo expenses nas quatro camadas; V6; rota/tela Angular `/despesas`; integração na navegação e E2E; OpenAPI, README, decisões e evidência H02.1.
Migrações e impacto sobre dados: V6 cria despesas avulsas e reservas/resultados de idempotência, com NUMERIC, versão, auditoria e constraints. V1–V6 aplicadas em PostgreSQL 17.6 efêmero/Testcontainers e Compose descartável; nenhuma migração anterior foi editada e nenhum banco compartilhado foi alterado.
Testes executados: 77 unitários/HTTP/ArchUnit; 14 ITs Failsafe (4 específicos H02.1); 27 Vitest; build Angular; 1 E2E full-stack. Todos finais aprovados, sem ignorados/falhas/erros. PostgreSQL `postgres:17.6-alpine`, Flyway V1–V6 e BUILD SUCCESS.
Cobertura e mutação aplicáveis: JaCoCo 516/541 linhas (95,38%) e 182/216 branches (84,26%); PIT 80% (163/203), 94% das linhas mutadas cobertas e força 87%; gates mantidos.
Validação manual / integração real: E2E Chromium em Nginx/backend/PostgreSQL/Mailpit comprovou administrador criando pendente vencida, convidado lendo-a e criando lançamento pago. Mailpit foi apenas captura local; H02.1 não introduziu entrega externa.
Limitações e cenários não executados: quitação posterior, correção/histórico, cancelamento, lote, categorias e responsáveis seguem nas histórias definidas. Android/Edge reais continuam no aceite transversal. Retenção de idempotência permanece em P08.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H02.1.md e este arquivo.
Condição de conclusão ou desbloqueio: critérios executáveis da H02.1 satisfeitos em 25/09/2026, sem antecipar H02.2.
Próximo passo: H02.2 — quitar e identificar quem pagou.
```

## Registro H02.2

```text
História / objetivo: H02.2 — Quitar e identificar quem pagou.
Estado / responsável / data: Concluído / desenvolvimento / 25/09/2026.
Requisitos e critérios de aceite relacionados: RF-DES-02, RF-DES-10, D16–D18 e CA-02/CA-04; quitação integral, valor/data efetivos, pagador, autor, autorização, idempotência, conflito e atomicidade.
Decisões e pendências aplicáveis: T09 registrada. P08 permanece aberta somente para retenção operacional da idempotência. Dashboard, fechamento mensal e notificações continuam E06/E07/E08; estorno/cancelamento/lote continuam H02.4/H02.5.
Branch / commit / PR: branch `h02-2-settle-expense`, base `488e48e`; entrega registrada no Git ao final da execução, sem publicação de imagens, deploy ou PR.
Arquivos e comportamento alterados: módulo expenses nas quatro camadas; contrato público de membros ativos; V7; quitação e criação paga na tela `/despesas`; E2E; OpenAPI, README, decisões e evidência H02.2.
Migrações e impacto sobre dados: V7 adiciona valor/data/pagador/autor/observação de pagamento e `expense_payment_events`, incluindo backfill auditável dos lançamentos pagos preexistentes. V1–V7 aplicadas em PostgreSQL 17.6 efêmero/Testcontainers e Compose descartável; nenhuma migração anterior foi editada e nenhum banco compartilhado foi alterado.
Testes executados: 81 unitários/HTTP/ArchUnit; 19 ITs Failsafe (9 específicos de despesas); 30 Vitest; build Angular; 1 E2E full-stack. Todos finais aprovados, sem ignorados/falhas/erros. PostgreSQL `postgres:17.6-alpine`, Flyway V1–V7 e BUILD SUCCESS.
Cobertura e mutação aplicáveis: JaCoCo 562/588 linhas (95,58%) e 232/272 branches (85,29%); PIT 80% (183/229), 94% das linhas mutadas cobertas e força 86%; gates mantidos.
Validação manual / integração real: E2E Chromium em Nginx/backend/PostgreSQL/Mailpit comprovou convidado quitando despesa criada pelo administrador, com valor efetivo diferente, administrador como pagador e convidado como autor; também criou despesa já paga pelas mesmas regras e regrediu E01/H02.1. Mailpit permaneceu apenas captura local e H02.2 não introduziu envio de email.
Limitações e cenários não executados: dashboard/relatórios, fechamento mensal, notificações e responsabilidades futuras não existem e serão validados em seus épicos. Estorno, cancelamento, lote, juros/descontos estruturados, pagamento parcial e múltiplos pagadores não foram antecipados. Android/Edge reais continuam no aceite transversal.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H02.2.md e este arquivo.
Condição de conclusão ou desbloqueio: critérios executáveis da H02.2 satisfeitos em 25/09/2026, sem antecipar H02.3.
Próximo passo: H02.3 — corrigir com proteção contra conflito.
```

## Registro H02.3

```text
História / objetivo: H02.3 — Corrigir com proteção contra conflito.
Estado / responsável / data: Concluído / desenvolvimento / 25/09/2026.
Requisitos e critérios de aceite relacionados: RF-DES-03, D16–D18 e CA-02/CA-04; correção por estado, autorização, versão otimista, idempotência, auditoria antes/depois, atomicidade e conflito revisável.
Decisões e pendências aplicáveis: T10 registrada. P08 permanece aberta somente para retenção operacional da idempotência. Relatórios, fechamento e notificações serão validados em E06–E08; reversão/cancelamento continuam H02.4.
Branch / commit / PR: branch `h02-3-correct-expense`, base H02.2 `b992ec5`; entrega ainda não publicada, implantada ou aberta em PR.
Arquivos e comportamento alterados: módulo expenses nas quatro camadas; V8; GET/PUT de despesa; formulário de correção pendente/paga e revisão explícita de conflito; E2E; OpenAPI, README, decisões e evidência H02.3.
Migrações e impacto sobre dados: V8 cria somente o histórico `expense_correction_events`; nenhuma migração aplicada foi editada. V1–V8 foram aplicadas em PostgreSQL 17.6 efêmero/Testcontainers e no Compose descartável, sem alterar banco compartilhado.
Testes executados: 85 unitários/HTTP/ArchUnit; suíte completa com 23 ITs Failsafe (13 específicos de despesas) e repetição final selecionada com 14 ITs (despesas + Flyway); 33 Vitest; build Angular; 1 E2E full-stack. Todos aprovados, sem ignorados/falhas/erros. PostgreSQL `postgres:17.6-alpine`, Flyway V1–V8 e BUILD SUCCESS.
Cobertura e mutação aplicáveis: JaCoCo 589/615 linhas (95,77%) e 258/304 branches (84,87%); PIT 81% (203/251), 94% das linhas mutadas cobertas e força 86%; gates mantidos.
Validação manual / integração real: E2E Chrome em Nginx/backend/PostgreSQL/Mailpit abriu a mesma despesa em duas páginas, aplicou a primeira correção, recusou a versão antiga, preservou o texto e só reaplicou após revisão explícita. Mailpit permaneceu apenas captura local; H02.3 não envia email.
Limitações e cenários não executados: reflexos futuros em dashboard, fechamento e notificações ainda não existem; H02.4 implementará reversão/cancelamento e seus motivos. Android/Edge reais continuam no aceite transversal. A primeira execução PIT ficou sem progresso no executor e foi interrompida; a repetição isolada com timeout explícito concluiu com sucesso e gerou o relatório usado como evidência.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H02.3.md e este arquivo.
Condição de conclusão ou desbloqueio: critérios executáveis da H02.3 satisfeitos em 25/09/2026, sem antecipar H02.4.
Próximo passo: H02.4 — desfazer quitação e cancelar.
```

## Registro H02.4

```text
História / objetivo: H02.4 — Desfazer quitação e cancelar.
Estado / responsável / data: Concluído / desenvolvimento / 25/09/2026.
Requisitos e critérios de aceite relacionados: RF-DES-07 a RF-DES-12, RF-CON-03/04, CA-06/07; motivo, autor, histórico, estado, autorização, versão, idempotência, concorrência e atomicidade.
Decisões e pendências aplicáveis: P10 encerrada: paga sem vencimento exige correção prévia para informar o vencimento antes da reversão, sem derivar a data do pagamento. Relatórios, fechamentos e alertas seguem para E06–E08; anexos para E03.
Branch / commit / PR: branch `h02-4-reverse-cancel-expense`, base H02.3 `fd2f7c3`; sem publicação, deploy ou PR.
Arquivos e comportamento alterados: expenses nas quatro camadas; V9; endpoints de reversão/cancelamento e histórico; confirmações Angular; E2E; OpenAPI, README, decisões e evidência.
Migrações e impacto sobre dados: V9 adiciona estado CANCELLED, metadados/eventos de cancelamento e eventos PAYMENT_REVERSED. V1–V9 aplicadas em PostgreSQL 17.6 efêmero; migrações anteriores não foram alteradas.
Testes executados: 91 unitários/HTTP/ArchUnit; 28 ITs completos (18 de despesas); 37 Vitest; build Angular; 1 E2E full-stack. Finais aprovados sem ignorados/falhas/erros. O E2E final partiu de banco vazio e incluiu bloqueio da reversão sem vencimento, correção e continuidade do fluxo.
Cobertura e mutação aplicáveis: JaCoCo 626/655 linhas (95,57%) e 296/346 branches (85,55%); PIT 228/278 (82%), 94% das linhas mutadas e força 87%; gates mantidos.
Validação manual / integração real: PostgreSQL 17.6/Flyway V1–V9 e E2E Chrome em Nginx/backend/PostgreSQL/Mailpit comprovaram bloquear reversão sem vencimento, corrigir a data, quitar, reverter, quitar novamente, reverter, cancelar, ocultar da lista e consultar todo o histórico.
Limitações e cenários não executados: reflexos futuros em anexos/relatórios/fechamentos/alertas não existem ainda e serão validados em E03/E06–E08. Não há restauração de cancelado, reembolso ou operação em lote nesta história.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H02.4.md e este arquivo.
Condição de conclusão ou desbloqueio: critérios executáveis satisfeitos e P10 encerrada em 25/09/2026; H02.4 concluída.
Próximo passo: H02.5 — quitar vários lançamentos, sem iniciá-la nesta execução.
```

## Registro H02.5

```text
História / objetivo: H02.5 — Quitar vários lançamentos.
Estado / responsável / data: Concluído / desenvolvimento / 25/09/2026.
Requisitos e critérios de aceite relacionados: RF-DES-06, RF-DES-10, D16–D19 e CA-02/CA-04; seleção, confirmação, data/pagador comuns, valor integral por item, autorização, atomicidade, versão, idempotência, concorrência e auditoria correlacionada.
Decisões e pendências aplicáveis: T12 registrada. P08 permanece aberta somente para retenção operacional dos registros idempotentes. Relatórios, fechamentos e notificações serão revalidados em E06–E08; pagamento parcial, rateio e múltiplos pagadores não foram introduzidos.
Branch / commit / PR: branch `h02-5-batch-settlement`, base H02.4 `fa6be85`; entrega não publicada, implantada ou aberta em PR.
Arquivos e comportamento alterados: lote no módulo expenses nas quatro camadas; V10; POST `/expenses/batch-payment`; seleção/resumo/confirmação Angular; correlação no histórico; E2E; OpenAPI, README, decisões e evidência H02.5.
Migrações e impacto sobre dados: V10 cria operação/itens de lote e adiciona correlação opcional ao evento individual de pagamento; V1–V10 aplicadas em PostgreSQL 17.6 efêmero. Nenhuma migração anterior foi editada e nenhum banco compartilhado foi alterado.
Testes executados: 97 unitários/HTTP/ArchUnit; 34 ITs Failsafe (24 específicos de despesas); 40 Vitest; build Angular; 1 E2E full-stack. Todos aprovados, sem ignorados/falhas/erros. PostgreSQL `postgres:17.6-alpine`, Flyway V1–V10 e BUILD SUCCESS.
Cobertura e mutação aplicáveis: JaCoCo 672/702 linhas (95,73%) e 322/376 branches (85,64%); PIT 83% (247/298), 94% das linhas mutadas cobertas e força 87%; gates mantidos. A recusa de cobrança não confirmada foi validada no domínio; o cenário persistido depende da futura H04.4 porque a V6 exige confirmação em despesas avulsas.
Validação manual / integração real: Testcontainers comprovou lote integral, estados/versões/espaço, replay/conflito de chave, locks concorrentes, disputas com quitação/correção/cancelamento e rollback forçado. E2E Chrome em Nginx/backend/PostgreSQL/Mailpit rejeitou integralmente uma seleção desatualizada, preservou o formulário e depois quitou os dois itens em uma única chamada.
Limitações e cenários futuros: reflexos de dashboard, fechamento e notificação ainda não existem e serão verificados em E06–E08. Mailpit foi apenas captura local; H02.5 não envia email. Android/Edge reais continuam no aceite transversal. Não há limite numérico aprovado além do lote não vazio; nenhum teto arbitrário foi criado.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H02.5.md e este arquivo.
Condição de conclusão ou desbloqueio: critérios executáveis da H02.5 e o escopo próprio do E02 satisfeitos em 25/09/2026; integrações futuras explicitamente diferidas conforme backlog.
Próximo passo: H03.1 — gerenciar categorias.
```

## Registro H03.1

```text
História / objetivo: H03.1 — Gerenciar categorias.
Estado / responsável / data: Concluído / desenvolvimento / 25/09/2026.
Requisitos e critérios de aceite relacionados: RF-ORG-01, D16–D18, CA-02/CA-04; categorias iniciais, nome/duplicidade, ambos os papéis, associação opcional, arquivamento sem perda, versão, isolamento, auditoria e concorrência.
Decisões e pendências aplicáveis: T13 registrada. Comparação usa trim + minúsculas e preserva acentos. Recorrências, relatórios, fechamentos e IA serão integrados em E04/E06/E07/E10, sem antecipação.
Branch / commit / PR: branch `h03-1-manage-categories`, base H02.5 `2197873`; entrega não publicada, implantada ou aberta em PR.
Arquivos e comportamento alterados: módulo expenses nas quatro camadas; V11; `/categories`; categoria opcional no cadastro/correção/leitura; tela `/categorias`; seletores e histórico de correção; E2E; OpenAPI, README, decisões e evidência H03.1.
Migrações e impacto sobre dados: V11 cria categorias/eventos, semeia sete categorias para espaços existentes e futuros, adiciona FK opcional à despesa e campos históricos à correção. Despesas existentes permanecem sem categoria; V1–V10 não foram editadas.
Testes executados: 100 unitários/HTTP/ArchUnit; 36 ITs Failsafe completos (26 de despesas) e repetição final selecionada de 27; 42 Vitest; build Angular; 1 E2E full-stack. Todos aprovados, sem ignorados/falhas/erros. PostgreSQL `postgres:17.6-alpine`, Flyway V1–V11 e BUILD SUCCESS.
Cobertura e mutação aplicáveis: JaCoCo 708/741 linhas (95,55%) e 340/396 branches (85,86%); PIT 260/322 (81%), 93% das linhas mutadas e força 86%; gates mantidos.
Validação manual / integração real: Testcontainers comprovou seeds, ambos os papéis, isolamento, duplicidade concorrente, versão e preservação após arquivo. E2E Chrome em Nginx/backend/PostgreSQL/Mailpit criou Pets, associou a Energia, renomeou para Casa por convidado, arquivou e confirmou que a despesa preservou Casa enquanto novas associações foram bloqueadas.
Limitações e cenários futuros: categoria arquivada em recorrência ativa será tratada em E04. Relatórios/fechamentos/IA serão validados em E06/E07/E10. Mailpit foi somente captura local; H03.1 não envia email. Android/Edge reais continuam no aceite transversal.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H03.1.md e este arquivo.
Condição de conclusão ou desbloqueio: critérios executáveis da H03.1 satisfeitos em 25/09/2026; integrações futuras explicitamente diferidas conforme backlog.
Próximo passo: H03.2 — atribuir responsável e consultar histórico.
```

## Registro H03.2

```text
História / objetivo: H03.2 — Atribuir responsável e consultar histórico.
Estado / responsável / data: Concluído / desenvolvimento / 25/09/2026.
Requisitos e critérios de aceite relacionados: RF-ACC-09, RF-CON-04, RF-ALT-01, CA-02/CA-03/CA-04; responsabilidade opcional, elegibilidade, distinção de pagador/autor, saída, histórico autorizado/paginado e fuso.
Decisões e pendências aplicáveis: T14 registrada. O aviso ao administrador após liberação da responsabilidade depende do módulo de notificações de E08; a evidência durável foi preparada sem simular entrega. Recorrências, parcelas, filtros, CSV e alertas serão integrados em E04–E06/E08.
Branch / commit / PR: branch `h03-2-responsible-history`, base H03.1 `cbda94a`; entrega não publicada, implantada ou aberta em PR.
Arquivos e comportamento alterados: módulo expenses nas quatro camadas; contrato público de saída no identity; V12; responsável opcional no cadastro/correção/leitura; GET paginado `/expenses/{id}/history`; limpeza transacional na saída; interface, E2E, OpenAPI, README, decisões e evidência H03.2.
Migrações e impacto sobre dados: V12 adiciona FK anulável e campos históricos anterior/posterior. Despesas existentes permanecem sem responsável; V1–V11 não foram editadas. Nenhum autor/evento retroativo foi inventado.
Testes executados: regressão final com 101 unitários/HTTP/ArchUnit; 32 ITs selecionados (28 despesas, 3 associação, 1 Flyway); 44 Vitest; build Angular; 1 E2E full-stack. Finais aprovados sem ignorados/falhas/erros. PostgreSQL `postgres:17.6-alpine`, Flyway V1–V12 e BUILD SUCCESS.
Cobertura e mutação aplicáveis: JaCoCo 743/779 linhas (95,38%) e 352/414 branches (85,02%); PIT 262/348 (75%), 91% das linhas mutadas cobertas e força 85%; gates mantidos.
Validação manual / integração real: Testcontainers comprovou atribuição/troca/remoção, membro inelegível ou alheio, isolamento, paginação, eventos de todo o ciclo e limpeza na saída preservando histórico. E2E Chrome em stack limpa atribuiu ao convidado, exibiu a mudança no histórico e manteve a regressão completa.
Falhas de validação encontradas e corrigidas: a primeira execução PostgreSQL tentou bloquear o lado anulável de um LEFT JOIN e terminou com 27 testes de despesas e Flyway aprovados, porém 1 falha e 2 erros de associação. O lock passou a `FOR UPDATE OF e`. O novo teste concorrente também revelou que sua simulação direta de saída omitia os campos obrigatórios do contrato H01.4; o arranjo foi corrigido. A execução final gerou relatórios novos e aprovou 32/32. Execuções falhas não foram tratadas como aprovação.
Limitações e cenários futuros: o aviso interno/WhatsApp ao administrador ainda não existe e será validado em E08; associação em recorrências/parcelas, filtros/CSV e alertas pertencem a E04–E06/E08. Mailpit foi apenas infraestrutura local; H03.2 não envia email. Android/Edge reais continuam no aceite transversal.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H03.2.md e este arquivo.

## H03.3 — Anexar e acessar documentos (em validação)

Implementação iniciada em 26/09/2026: migração V13, volume privado, staging/promoção/compensação, validação efetiva de PDF/JPG/PNG, limite de cinco/10 MB, idempotência, autorização por espaço, download seguro, remoção lógica auditada e interface integrada ao detalhe. A primeira regressão revelou dependência ausente apenas nos slices HTTP e mocks antigos do frontend; os ajustes foram aplicados e a repetição dos testes permanece obrigatória antes de concluir a história.

## H03.4 — Buscar e filtrar lançamentos (concluída)

Implementação iniciada em 27/09/2026: busca na descrição; período inclusivo por vencimento/referência ou pagamento; filtros de categoria, responsável, pagador e situação; mês atual e cancelados ocultos por padrão; atraso no fuso do espaço; paginação/contagem autorizadas no PostgreSQL; ordenação permitida e determinística; índices V14; interface com limpeza, estado vazio contextual, proteção contra respostas fora de ordem e seleção de lote preservada. Categorias arquivadas e pessoas históricas permanecem filtráveis sem restaurar associação.

Validações finais: 102 testes Java/HTTP/ArchUnit, 46 testes frontend, build Angular e 32 ITs selecionados (31 despesas e 1 Flyway) em PostgreSQL 17.6 com V1–V14, todos sem ignorados, falhas ou erros. JaCoCo domínio/aplicação: 771/810 linhas (95,19%) e 373/442 branches (84,39%). PIT: 270/365 mutações eliminadas (74%), força 85%. O E2E full-stack em Chrome passou 1/1 desde banco vazio, incluindo pesquisa sem resultado e limpeza. A stack descartável foi removida depois do teste.

Falhas encontradas e corrigidas, sem contabilizá-las como aprovação: escape SQL inválido; fixture de saída sem o motivo persistido `ADMIN_REMOVAL`; seletores E2E ambíguos após a inclusão dos filtros; lançamentos de regressão fora do mês padrão; e volume privado sem propriedade para o UID não-root no Compose. O Dockerfile prepara o mountpoint e o passo de migração recebe o mesmo volume privado.

Próximo passo: concluir a validação específica de H03.3. H03.4 está concluída, mas E03 ainda não, pois upload/download/remoção de anexo não foi exercitado no E2E próprio e a evidência H03.3 permanece em validação.
Condição de conclusão ou desbloqueio: critérios executáveis da H03.2 satisfeitos em 25/09/2026; integrações futuras explicitamente diferidas conforme backlog.
Próximo passo: H03.3 — anexar e acessar documentos.
```

## Registro H04.4

```text
História / objetivo: H04.4 — Confirmar valores variáveis.
Estado / responsável / data: Concluído / desenvolvimento / 28/09/2026.
Requisitos e critérios de aceite relacionados: RF-REC-10, RF-REC-12, RF-REC-13, RF-REC-15, RF-DES-04, RF-DES-06, D20 e CA-04; distinção entre estimativa, valor confirmado e pagamento; auditoria; versão, idempotência e atomicidade; proteção contra geração e previsões; quitação individual e em lote.
Decisões e pendências aplicáveis: T19 registrada. Nenhuma decisão de produto nova foi inventada: a referência segue o exemplo do PRD (última confirmação anterior por data prevista) e a correção de confirmados segue D20. Reflexos em relatórios, fechamentos e notificações ficam para E06–E08.
Branch / commit / PR: branch `claude/h04-4-confirmar-valores-variaveis-usnyyj` sobre `main` `6a3b78f` (H04.3); PR draft para `main`. Nada foi publicado ou implantado.
Arquivos e comportamento alterados: V18; domínio `ChargeConfirmationEligibility` e `VariableEstimateReference`; caso de uso, repositório JDBC e endpoint `POST /expenses/{id}/charge-confirmation`; `confirmedChargeAmount` na quitação; materialização usando a referência; `POST /recurrences/{id}/occurrences/{data}/charge-confirmation`; previsões com a referência; histórico `CHARGE_CONFIRMED`/`ESTIMATE_UPDATED`; telas de despesas e recorrências; OpenAPI, README, decisões e evidência.
Migrações e impacto sobre dados: V18 adiciona colunas nulas de auditoria em `expense_entries` e a tabela `expense_charge_events`, com constraints e índice único de confirmação. Nenhum dado existente é reescrito; nenhuma migração anterior foi editada.
Testes executados: 124 unitários/HTTP/ArchUnit; 58 ITs Failsafe em PostgreSQL 16.13 local (8 específicos de H04.4); JaCoCo e PIT; 59 Vitest; build Angular; 2 E2E smoke. Todos aprovados. Os ITs de identidade esperavam 12 migrações e estavam vermelhos no `main`; foram atualizados para 18.
Cobertura e mutação aplicáveis: JaCoCo (execução unitária) 917/1035 linhas (88,60%) e 452/582 branches (77,66%); PIT 358/469 (76%), força 87%; limites mantidos.
Validação manual / integração real: sem Docker neste ambiente, os ITs rodaram contra PostgreSQL 16.13 local com as mesmas classes; a CI `36455395731` (commit `34ffc3a`) executou os mesmos 58 ITs em Testcontainers `postgres:17.6-alpine`, todos aprovados. O E2E full-stack foi estendido, mas não executado.
Limitações e cenários futuros: despesas legadas pagas sem confirmação permanecem como estão; a confirmação a partir da previsão só confirma a versão 0 da ocorrência materializada; dashboard, fechamento e notificações validarão `chargeConfirmed`/`chargeConfirmation` em E06–E08.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H04.4.md e este arquivo.
Condição de conclusão ou desbloqueio: CI verde no PR (atendida: CI `36455395731` (commit `34ffc3a`)) e `npm run e2e:full-stack` aprovado (atendida em 28/09/2026 numa stack equivalente, sem Docker; ver docs/evidencias/H05.1.md).
Próximo passo: concluída; H04.5 foi a história seguinte.
```

## Registro H04.5

```text
História / objetivo: H04.5 — Alterar e encerrar recorrência.
Estado / responsável / data: Concluído / desenvolvimento / 28/09/2026.
Requisitos e critérios de aceite relacionados: RF-REC-14 a RF-REC-17, D19, D20, CA-04; alcance visível antes de confirmar; preservação de pagos, cancelados e confirmados; retirada de estimados posteriores com histórico; categoria arquivada e responsável que saiu nas gerações futuras; versão, idempotência, atomicidade, concorrência e auditoria.
Decisões e pendências aplicáveis: T20 registrada. O bloqueio localizado “edição de metadados confirmados” foi resolvido pela instrução de Diego (28/09/2026): metadados alcançam pendentes, inclusive confirmados; valores variáveis confirmados e vencimentos confirmados exigem correção individual. Interpretações adotadas estão em T20 e em docs/evidencias/H04.5.md. Reativação, pausa e exclusão física não foram implementadas por não estarem aprovadas.
Branch / commit / PR: branch `claude/h04-4-confirmar-valores-variaveis-usnyyj` reiniciada sobre `main` `0f6e995` (H04.4 mesclada); PR draft para `main`. Nada foi publicado ou implantado.
Arquivos e comportamento alterados: V19; domínio `RecurrenceSchedule`, `RecurrenceSegment`, `RecurrenceConfiguration`, `RecurrenceChangeField`, `RecurrenceChangePlanner`; serviço com prévia/aplicação de alteração e encerramento; repositório de segmentos, eventos, pedidos idempotentes e sinais de revisão; porta `RecurringOccurrenceAdjuster` do módulo de despesas; job revalidando a definição (`SKIPPED`); materialização por segmento; endpoints `POST /recurrences/{id}/changes[/preview]` e `/closure[/preview]`; histórico de despesas com `RECURRENCE_CHANGE_APPLIED`/`RECURRENCE_OCCURRENCE_REMOVED`; componente `app-recurrence-edit`, programação por período, histórico de alterações e sinal de revisão nas previsões; OpenAPI, README, decisões e evidência.
Migrações e impacto sobre dados: V19 cria `recurrence_segments` (preenchida a partir das definições existentes), `recurrence_change_events` e `recurrence_change_requests`; adiciona colunas de encerramento à definição, `scheduled_month` gerado com índice único e sinal de revisão às ocorrências, estado `SKIPPED` aos jobs e `recurrence_change_id` aos eventos de correção e cancelamento. Nenhum dado existente é reescrito; nenhuma migração anterior foi editada.
Testes executados: 146 unitários/HTTP/ArchUnit; 68 ITs Failsafe em PostgreSQL 16.13 local (10 de `RecurrenceChangePostgresIT`, repetido 4 vezes sem falha); JaCoCo e PIT; 66 Vitest; build Angular; 3 E2E smoke. Todos aprovados.
Cobertura e mutação aplicáveis: JaCoCo (execução unitária) 1381/1503 linhas (91,88%) e 758/916 branches (82,75%); PIT 570/701 (81%), força 89%; limites mantidos.
Validação manual / integração real: sem Docker neste ambiente, os ITs rodaram contra PostgreSQL 16.13 local com as mesmas classes; a CI `36470203451` (commit `59f7988`) aprovou os 68 ITs em Testcontainers `postgres:17.6-alpine` (V1–V19, `RecurrenceChangePostgresIT` 10/10), além de 146 unitários, JaCoCo e PIT 81%, e o job frontend. O E2E full-stack foi estendido, mas não executado.
Limitações e cenários futuros: o sinal de revisão é informativo (resolver = correção, reversão ou cancelamento individual); a prévia mostra no máximo o horizonte de 13 meses; dashboard, fechamento e notificações consumirão `recurrence_change_events`, `reviewReason` e os novos eventos em E06–E08.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H04.5.md e este arquivo.
Condição de conclusão ou desbloqueio: CI verde no PR (atendida: CI `36470203451`, commit `59f7988`) e `npm run e2e:full-stack` aprovado (atendida em 28/09/2026 numa stack equivalente, sem Docker; ver docs/evidencias/H05.1.md).
Próximo passo: concluída; E04 concluído.
```

## Registro H05.1

```text
História / objetivo: H05.1 — Criar compra e parcelas.
Estado / responsável / data: Concluído / desenvolvimento / 28/09/2026.
Requisitos e critérios de aceite relacionados: RF-PAR-01 a RF-PAR-04 e RF-PAR-07; H05.1 do backlog; instrução de Diego de 28/09/2026 (limites, divisão de centavos, calendário, atomicidade, idempotência, interface com prévia).
Decisões e pendências aplicáveis: T21 registrada. A pendência “Limites de parcela” do backlog foi resolvida pela instrução de Diego (2–360 parcelas, R$ 0,01 por parcela). Não existe “data da compra” na documentação; foi usado só o primeiro vencimento (ponto a confirmar com Diego, sem bloqueio). Nenhuma pendência da H04.5 bloqueou esta história.
Branch / commit / PR: branch `claude/h04-4-confirmar-valores-variaveis-usnyyj` reiniciada sobre `main` `345cbb5` (H04.5 mesclada); PR para `main`. Nada foi publicado ou implantado.
Arquivos e comportamento alterados: V20; módulo `installments` (domínio `InstallmentPlan`/`Installment`, serviço de prévia e criação, repositório JDBC, API `POST /installment-purchases[/preview]`); porta pública `InstallmentExpenses` no módulo de despesas, que cria as parcelas reutilizando as regras de despesa; `ExpenseView.installment` e bloqueio do valor na correção individual; frontend `/compras-parceladas`, rótulo “Parcela n/N” e valor somente leitura em Despesas; OpenAPI, README, decisões e evidência.
Migrações e impacto sobre dados: V20 cria `installment_purchases`, `installment_purchase_requests` e `installment_purchase_events`; adiciona a origem `INSTALLMENT` e as colunas anuláveis `installment_purchase_id`, `installment_number` e `installment_count` a `expense_entries`, com constraints de numeração e vínculo. Nenhum dado existente é reescrito; nenhuma migração anterior foi editada.
Testes executados: 178 unitários/HTTP/ArchUnit; 76 ITs Failsafe em PostgreSQL 16 local (8 de `InstallmentPurchasePostgresIT`); JaCoCo e PIT; 74 Vitest; build Angular; 4 E2E smoke. Todos aprovados.
Cobertura e mutação aplicáveis: JaCoCo (execução unitária) 1503/1627 linhas (92,38%) e 800/958 branches (83,51%); PIT 626/756 (83%), força 90%, módulo de parcelas 55/55; limites mantidos.
Validação manual / integração real: sem Docker neste ambiente, os ITs rodaram contra PostgreSQL 16 local com as mesmas classes; a CI `36478112853` (commit `25a2fc5`) aprovou os 76 ITs em Testcontainers `postgres:17.6-alpine` (V1–V20, `InstallmentPurchasePostgresIT` 8/8), além de 178 unitários, JaCoCo, PIT 83% e o job frontend. O E2E full-stack foi estendido, mas não executado.
Limitações e cenários futuros: consulta por compra e quitação em grupo (H05.2), ajustes e cancelamento (H05.3) e reflexos em dashboard/fechamento/alertas (E06–E08) não implementados.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H05.1.md e este arquivo.
Condição de conclusão ou desbloqueio: CI verde no PR (atendida: CI `36478112853`, commit `25a2fc5`) e `npm run e2e:full-stack` aprovado (atendida em 28/09/2026 numa stack equivalente, sem Docker; ver docs/evidencias/H05.1.md).
Próximo passo: H05.2 (consultar e quitar parcelas), não iniciada.
```

## Registro H05.2

```text
História / objetivo: H05.2 — Consultar e quitar parcelas.
Estado / responsável / data: Concluído / desenvolvimento / 28/09/2026.
Requisitos e critérios de aceite relacionados: H05.2 do backlog; RF-PAR-04 e RF-PAR-06; D19/T12; instrução de Diego de 28/09/2026 (seguir para H05.3 se H05.2 fechar sem depender dele).
Decisões e pendências aplicáveis: T22 registrada. Nenhuma decisão de Diego foi necessária; a pergunta sobre “data da compra” (T21) não afeta esta história; em 29/09/2026 Diego confirmou que o campo não é necessário.
Branch / commit / PR: branch `claude/h04-4-confirmar-valores-variaveis-usnyyj` reiniciada sobre `main` `7828ef8`; PR para `main` junto com H05.3, em commits separados. Nada foi publicado ou implantado.
Arquivos e comportamento alterados: `GET /installment-purchases[/{id}]`, `InstallmentProgress`, `InstallmentPurchaseSummary/Page`, `InstallmentView` ampliada, leitura somente leitura em `REPEATABLE READ`; porta `InstallmentExpenses.findByPurchases`; componente Angular **Compras cadastradas**; README, OpenAPI, decisões e evidência.
Migrações e impacto sobre dados: nenhuma.
Testes executados: 186 unitários/HTTP/ArchUnit; 80 ITs Failsafe em PostgreSQL 16 local (4 de `InstallmentProgressPostgresIT`); JaCoCo e PIT; 82 Vitest; build Angular; 5 smoke E2E; E2E full-stack local. Todos aprovados.
Cobertura e mutação aplicáveis: JaCoCo 92,61% linhas e 83,81% branches (domínio/aplicação); PIT 650/780 (83%), força 91%; limites mantidos.
Validação manual / integração real: sem Docker; ITs em PostgreSQL local com as mesmas classes. A CI `36491947112` (commit `f5d9a74`) aprovou os 80 ITs em Testcontainers `postgres:17.6-alpine`, os unitários, JaCoCo, PIT e o job frontend.
Limitações e cenários futuros: ajustes em grupo e cancelamento pela compra (H05.3); dashboard, fechamento e alertas (E06–E08).
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H05.2.md e este arquivo.
Condição de conclusão ou desbloqueio: CI verde no PR (atendida: CI `36491947112`, commit `f5d9a74`).
Próximo passo: H05.3 (ajustar e cancelar parcelas pendentes).
```

## Registro H05.3

```text
História / objetivo: H05.3 — Ajustar e cancelar parcelas pendentes.
Estado / responsável / data: Concluído / desenvolvimento / 28/09/2026.
Requisitos e critérios de aceite relacionados: H05.3 do backlog (demonstração do E05); RF-PAR-05 a RF-PAR-08; D19; instrução de Diego de 28/09/2026 (fazer H05.3 se H05.2 fechasse sem depender dele).
Decisões e pendências aplicáveis: T23 registrada. Nenhuma decisão de Diego foi necessária; a pergunta sobre “data da compra” (T21) não afeta esta história; em 29/09/2026 Diego confirmou que o campo não é necessário.
Branch / commit / PR: branch `claude/h04-4-confirmar-valores-variaveis-usnyyj`; commit separado do da H05.2 (`f5d9a74`) no mesmo PR #8 para `main`. Nada foi publicado ou implantado.
Arquivos e comportamento alterados: V21; módulo `installments` (domínio `InstallmentChange`/`InstallmentCancellation`, `InstallmentAdjustmentService`, repositório JDBC de alterações, 4 rotas `POST /installment-purchases/{id}/changes[/preview]` e `/cancellation[/preview]`, `replacesPurchaseId`); porta pública `InstallmentAdjuster` e `JdbcInstallmentAdjuster` no módulo de despesas; histórico de Despesas com `INSTALLMENT_CHANGE_APPLIED`/`INSTALLMENT_CANCELLED`; componente Angular de ajustes no detalhe da compra; README, OpenAPI, decisões e evidência.
Migrações e impacto sobre dados: V21 cria `installment_purchase_changes` e `installment_change_requests`, adiciona `installment_purchases.replaces_purchase_id` e `installment_change_id` aos eventos de correção e cancelamento de despesas, com checks de origem única. Nenhum dado existente é reescrito; nenhuma migração anterior foi editada. Pagas e canceladas nunca são alteradas; `charge_amount` nunca muda.
Testes executados: 215 unitários/HTTP/ArchUnit; 88 ITs Failsafe em PostgreSQL 16 local (8 de `InstallmentAdjustmentPostgresIT`); JaCoCo e PIT; 88 Vitest; build Angular; 6 smoke E2E; E2E full-stack local (32 s). Todos aprovados. A primeira execução full-stack revelou que o backend empacotado não subia (dois beans do tipo `InstallmentPurchaseUseCase`); corrigido, com `InstallmentsConfigurationTest` contra regressão.
Cobertura e mutação aplicáveis: JaCoCo 1821/1949 linhas (93,43%) e 968/1134 branches (85,36%); PIT 755/885 (85%), força 92%, sem sobreviventes no módulo de parcelas; limites mantidos.
Validação manual / integração real: sem Docker; ITs em PostgreSQL local com as mesmas classes. A CI `36494395974` (commit `7483e3c`) aprovou os 88 ITs em Testcontainers `postgres:17.6-alpine` (`InstallmentAdjustmentPostgresIT` 8/8), 215 unitários, JaCoCo, PIT 85% e o job frontend.
Limitações e cenários futuros: não há reembolso nem estorno automático (por regra); valor/quantidade só mudam por cancelamento com nova compra; dashboard, fechamento e alertas (E06–E08).
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H05.3.md e este arquivo.
Condição de conclusão ou desbloqueio: CI verde no PR (atendida: CI `36494395974` (commit `7483e3c`)).
Próximo passo: E06 — H06.1 (consultar dashboard por vencimento).
```

## Registro H06.1

```text
História / objetivo: H06.1 — Consultar dashboard por vencimento.
Estado / responsável / data: Concluído / desenvolvimento / 29/09/2026.
Requisitos e critérios de aceite relacionados: H06.1 do backlog; RF-REL-01 a RF-REL-03 e indicadores da seção 11.1 do PRD; CA-05; pedido de Diego de 29/09/2026 (H06.1 e, com checkpoint, H06.2).
Decisões e pendências aplicáveis: T24 registrada. Nenhuma decisão de Diego foi necessária.
Branch / commit / PR: branch `claude/project-thread-yz6lth` a partir de `main` com E05 (V21); PR para `main` junto com H06.2, em commits separados. Nada foi publicado ou implantado.
Arquivos e comportamento alterados: módulo novo `reporting` (domínio, aplicação, infraestrutura e API `GET /reports/due-dashboard`); no módulo de despesas, `ExpenseSelection`, `ExpenseSelectionPredicate` (lista e totais), porta pública `ExpenseReportQueries`/`JdbcExpenseReportQueries`; frontend `/painel`; README, OpenAPI, decisões e evidência.
Migrações e impacto sobre dados: nenhuma.
Testes executados: 236 unitários/HTTP/ArchUnit; 95 ITs Failsafe em Testcontainers `postgres:17.6-alpine` (7 de `DueDashboardPostgresIT`); JaCoCo e PIT; 96 Vitest; build Angular; 7 smoke E2E; E2E full-stack local (29 s). Todos aprovados.
Cobertura e mutação aplicáveis: JaCoCo 1940/2064 linhas (93,99%) e 1022/1178 branches (86,76%); PIT 796/919 (87%), força 92%, sem sobreviventes em `reporting`; limites mantidos.
Validação manual / integração real: não depende de provedor externo. Docker disponível neste ambiente: ITs em Testcontainers, sem cópias locais.
Limitações e cenários futuros: visão por pagamento (H06.2), planejamento futuro com previsões (H06.3), CSV (H06.4) e fechamento (E07).
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H06.1.md e este arquivo.
Condição de conclusão ou desbloqueio: checkpoint das sete condições atendido (evidência); CI do PR.
Próximo passo: H06.2 (consultar pagamentos e ajustes).
```

## Registro H06.2

```text
História / objetivo: H06.2 — Consultar pagamentos e ajustes.
Estado / responsável / data: Concluído / desenvolvimento / 29/09/2026.
Requisitos e critérios de aceite relacionados: H06.2 do backlog; RF-REL-02 e seção 11.1 do PRD; CA-05; pedido de Diego de 29/09/2026 (seguir para H06.2 se o checkpoint da H06.1 fechasse).
Decisões e pendências aplicáveis: T25 registrada. Nenhuma decisão de Diego foi necessária.
Branch / commit / PR: branch `claude/project-thread-yz6lth`; commit separado do da H06.1 no mesmo PR #9 para `main`. Nada foi publicado ou implantado.
Arquivos e comportamento alterados: `ExpenseReportQueries.payments`, `PaymentRecord`, `PaymentRecordPage`, `PaymentSort` e implementação JDBC; `PaymentIndicators`, `ReportingService.payments`, `GET /reports/payments`; frontend `/pagamentos`; `DueDashboardPostgresIT` renomeado para `ReportingPostgresIT`; README, OpenAPI, decisões e evidência.
Migrações e impacto sobre dados: nenhuma.
Testes executados: 245 unitários/HTTP/ArchUnit; 100 ITs Failsafe em Testcontainers `postgres:17.6-alpine` (12 de `ReportingPostgresIT`, 5 novos); JaCoCo e PIT; 101 Vitest; build Angular; 8 smoke E2E; E2E full-stack local (33 s). Todos aprovados, incluindo a regressão da H06.1.
Cobertura e mutação aplicáveis: JaCoCo 2012/2135 linhas (94,24%) e 1042/1198 branches (86,98%); PIT 819/942 (87%), força 93%, sem sobreviventes em `reporting`; limites mantidos.
Validação manual / integração real: não depende de provedor externo.
Limitações e cenários futuros: planejamento futuro (H06.3), CSV (H06.4) e fechamento (E07).
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H06.2.md e este arquivo.
Condição de conclusão ou desbloqueio: CI verde no PR.
Próximo passo: H06.3 (consultar planejamento futuro integrado), quando Diego pedir.
```

## Registro H08.1

```text
História / objetivo: H08.1 — Configurar canal, consentimento e horários.
Estado / responsável / data: Concluído / desenvolvimento / 29/09/2026. E08 continua em andamento.
Requisitos e critérios de aceite relacionados: H08.1 do backlog; RF-ALT-01 a RF-ALT-05, RF-ALT-20, RF-ACC-10, CA-02 e CA-03 do PRD; pedido de Diego de 29/09/2026 (H08.1 e H08.2 em sequência com checkpoint).
Decisões e pendências aplicáveis: T31 registrada; D13 e T07 aplicadas. P03 (Meta) continua aberta e bloqueia apenas o envio real (H08.4). Nenhuma decisão de Diego foi necessária.
Branch / commit / PR: branch `claude/h08-1-h08-2-lembretes-84n4dp`; commit próprio da H08.1, antes do da H08.2, no mesmo PR para `main`. Nada foi publicado, implantado ou enviado.
Arquivos e comportamento alterados: módulo `notifications` (domínio, aplicação, JDBC, API), contrato `identity.application.AdministrationTransferHandler` chamado pela transferência; frontend `/lembretes`; README, OpenAPI, especificação 6.2.2, decisões e evidência.
Migrações e impacto sobre dados: V24 cria quatro tabelas novas; nenhuma tabela existente é alterada. Sem linha de configuração valem 09:00/18:00 e canal desativado.
Testes executados: 380 unitários/HTTP/ArchUnit; 171 ITs Failsafe em Testcontainers `postgres:17.6-alpine` (14 de `ReminderSettingsPostgresIT`); JaCoCo e PIT; 130 Vitest; build Angular; 14 smoke E2E; E2E full-stack local (1,1 min). Todos aprovados.
Cobertura e mutação aplicáveis: JaCoCo 2963/3092 linhas (95,83%) e 1585/1750 branches (90,57%); PIT 1290/1435 (90%), força 94%; limites mantidos.
Validação manual / integração real: sem envio real (proibido nesta tarefa e dependente de P03/H08.4); o provedor é declarado indisponível.
Limitações e cenários futuros: envio e mensagem de teste pela Meta (H08.4); só celulares brasileiros.
Documentação atualizada: README.md, docs/openapi.yaml, docs/especificacao-tecnica.md, docs/decisoes-pendentes.md, docs/evidencias/H08.1.md e este arquivo.
Condição de conclusão ou desbloqueio: checkpoint das sete condições aprovado (evidência H08.1).
Próximo passo: H08.2 (calcular elegibilidade e resumo), na mesma execução.
```

## Registro H08.2

```text
História / objetivo: H08.2 — Calcular elegibilidade e resumo.
Estado / responsável / data: Concluído / desenvolvimento / 29/09/2026. E08 continua em andamento (H08.3–H08.5 não iniciadas).
Requisitos e critérios de aceite relacionados: H08.2 do backlog; PRD 10.2, RF-ALT-06 a RF-ALT-11, RF-ALT-13 a RF-ALT-15, RF-ALT-18, RF-ALT-20, RF-REC-07 e CA-09; pedido de Diego de 29/09/2026.
Decisões e pendências aplicáveis: T32 registrada; T17, T18 e T31 aplicadas. P03 (Meta) continua aberta e bloqueia só o envio real. Nenhuma decisão de Diego foi necessária.
Branch / commit / PR: branch `claude/h08-1-h08-2-lembretes-84n4dp`; commit próprio da H08.2 em PR novo para `main` (o PR #12, só com a H08.1, foi integrado por Diego em 29/09/2026). Nada foi publicado, implantado ou enviado.
Arquivos e comportamento alterados: módulo `notifications` (domínio do calendário/resumo, serviço, job, JDBC, API); contratos `expenses.application.ExpenseReminderQueries` e `recurrences.application.UpcomingOccurrenceGeneration`; frontend `/lembretes/previa` e `/lembretes/resumos/:id`; README, OpenAPI, especificação 6.2.2, decisões e evidência.
Migrações e impacto sobre dados: V25 cria quatro tabelas novas; nenhuma tabela existente é alterada. A geração periódica de recorrências (T17) não muda.
Testes executados: 418 unitários/HTTP/ArchUnit; 187 ITs Failsafe em Testcontainers `postgres:17.6-alpine` (16 de `ReminderSummaryPostgresIT`, regressões da H08.1 e de E04 incluídas); JaCoCo e PIT; 135 Vitest; build Angular; 15 smoke E2E; E2E full-stack local com o job real ativo. Todos aprovados. Primeira execução do IT teve 1 falha de asserção do teste (contagem entre espaços), corrigida sem mudar o resultado esperado.
Cobertura e mutação aplicáveis: JaCoCo 3179/3304 linhas (96,22%) e 1729/1894 branches (91,29%); PIT 1399/1545 (91%), força 94%; limites mantidos.
Validação manual / integração real: datas controladas por relógio de teste e pela prévia; sem envio real (proibido nesta tarefa e dependente de P03/H08.4).
Limitações e cenários futuros: entrega interna (H08.3), envio WhatsApp (H08.4), confirmação, falhas e retomada (H08.5).
Documentação atualizada: README.md, docs/openapi.yaml, docs/especificacao-tecnica.md, docs/decisoes-pendentes.md, docs/evidencias/H08.2.md e este arquivo.
Condição de conclusão ou desbloqueio: critérios de aceite e matriz E1–E17 conferidos (evidência H08.2).
Próximo passo: revisão do PR por Diego; depois H08.3.
```

## Registro H08.4

```text
História / objetivo: H08.4 — Enviar e acompanhar WhatsApp real.
Estado / responsável / data: Em validação / desenvolvimento / 29/09/2026. Falta o envio real (P03 + autorização do Diego). E08 continua em andamento; H08.5 não iniciada.
Requisitos e critérios de aceite relacionados: H08.4 do backlog; PRD RF-ALT-01 a RF-ALT-04, RF-ALT-08, RF-ALT-11 a RF-ALT-20, CA-18/CA-20; especificação 5 e 9.2; pedido de Diego de 29/09/2026.
Decisões e pendências aplicáveis: T34 registrada; T31–T33 e D13 aplicadas. P03 aberta, com a lista do que falta.
Branch / commit / PR: branch `claude/h08-3-h08-4-notificacoes-uq5lep`; commit próprio da H08.4 depois do da H08.3, no PR #14 para `main` (base `main` com H08.1/H08.2 integradas). Nada foi publicado, implantado ou enviado.
Arquivos e comportamento alterados: módulo `notifications` (domínio de estados, assinatura e template; serviço de envio/webhook; adapter Meta; job; JDBC; API); `SecurityConfiguration` (exceção de CSRF só no `POST` do webhook); `docker-entrypoint.sh`, `compose.prod.yml`, `.env.example`; frontend do resumo e de Lembretes; README, OpenAPI, especificação, decisões, guia de operação e evidência.
Migrações e impacto sobre dados: V27 cria três tabelas novas; nenhuma tabela existente é alterada.
Testes executados: 455 unitários/HTTP/ArchUnit; 216 ITs Failsafe em Testcontainers `postgres:17.6-alpine` (17 de `WhatsAppDeliveryPostgresIT` com servidor Meta simulado); JaCoCo e PIT; 147 Vitest; build Angular; 17 smoke E2E; E2E full-stack local com o job real; webhook conferido na aplicação empacotada. Todos aprovados.
Cobertura e mutação aplicáveis: JaCoCo 3654/3714 linhas (98,38%) e 2043/2172 branches (94,06%); PIT 1613/1766 (91%), força 95%; limites mantidos.
Validação manual / integração real: nenhuma mensagem real enviada nem evento real recebido; a Meta foi simulada nos testes.
Limitações e cenários futuros: formato de template/eventos/códigos a conferir na P03; reconciliação, novas tentativas e horário perdido na H08.5.
Documentação atualizada: README.md, docs/openapi.yaml, docs/especificacao-tecnica.md, docs/decisoes-pendentes.md, docs/guias/operacao.md, docs/evidencias/H08.4.md e este arquivo.
Condição de conclusão ou desbloqueio: P03 concluída e envio real autorizado, entregue ao administrador e confirmado pelo webhook (W23).
Próximo passo: revisão do PR #14 por Diego; itens da P03; H08.5.
```

## Registro H08.5

```text
História / objetivo: H08.5 — Revalidar e tratar falhas sem acúmulo.
Estado / responsável / data: Em validação / desenvolvimento / 29/09/2026. Falta a demonstração real (resumo real ao administrador e nada ao convidado), que depende da P03 e da autorização do Diego, como a H08.4. E08 continua em andamento.
Requisitos e critérios de aceite relacionados: H08.5 do backlog; PRD RF-ALT-13 a RF-ALT-20, CA-18/CA-20; especificação 5 e 9.2; pedido de Diego de 29/09/2026.
Decisões e pendências aplicáveis: T35 registrada; T31–T34 e D13 aplicadas. P03 aberta. Parâmetros de nova tentativa escolhidos de forma conservadora (a documentação não os define).
Branch / commit / PR: branch `claude/h08-5-revalidacao-falhas-4cy098` a partir de `main` em `51251e0` (PR #14 integrado); PR para `main`. Nada foi publicado, implantado ou enviado.
Arquivos e comportamento alterados: módulo `notifications` (política de nova tentativa, janela, suspensão, revalidação compartilhada, reconciliação, job, adapter Meta, webhook, JDBC); frontend de Lembretes e do resumo; README, OpenAPI, especificação, decisões, guia de operação e evidência.
Migrações e impacto sobre dados: V28 amplia `whatsapp_deliveries.status`, adiciona `next_attempt_at`/`reconciled_at`, suspensão em `reminder_settings` e o evento `CHANNEL_SUSPENDED` sem autor. Nenhuma migração aplicada foi editada.
Testes executados: 477 unitários/HTTP/ArchUnit; 229 ITs Failsafe em Testcontainers `postgres:17.6-alpine` (30 de `WhatsAppDeliveryPostgresIT`, com a Meta simulada); JaCoCo e PIT; 149 Vitest; build Angular; 18 smoke E2E. Todos aprovados.
Cobertura e mutação aplicáveis: JaCoCo 3789/3849 linhas (98,44%) e 2141/2274 branches (94,15%); PIT 1702/1863 (91%), força 95%; limites mantidos, sem exclusões novas.
Validação manual / integração real: nenhuma mensagem real; todas as falhas da Meta foram simuladas. E2E full-stack não executado: o teste usa o segundo horário de hoje e só roda antes das 17:55 de São Paulo; a execução com relógio deslocado (libfaketime) deixou a JVM lenta demais e foi descartada. Comando para executar: README, seção de testes E2E.
Limitações e cenários futuros: comportamento real da Meta (Retry-After, códigos) só no envio real; incerto sem webhook fica incerto; intervalos ajustáveis por decisão do Diego.
Documentação atualizada: README.md, docs/openapi.yaml, docs/especificacao-tecnica.md, docs/decisoes-pendentes.md, docs/guias/operacao.md, docs/evidencias/H08.5.md e este arquivo.
Condição de conclusão ou desbloqueio: P03 concluída e envio real autorizado; resumo real entregue ao administrador, nada ao convidado (R22), junto com W23 da H08.4.
Próximo passo: revisão do PR da H08.5 por Diego; itens da P03. Não iniciar a H09.1 sem autorização.
```

## Registro T36

```text
História / objetivo: T36 — trocar o provedor do WhatsApp (P03) pela Evolution API hospedada por Diego, mantendo H08.1–H08.5.
Estado / responsável / data: Em validação / desenvolvimento / 27/11/2026. H08.4 e H08.5 continuam em validação até o primeiro envio real autorizado. E08 continua em andamento.
Requisitos e critérios de aceite relacionados: H08.4 e H08.5 do backlog; PRD RF-ALT-01 a RF-ALT-20, CA-18/CA-20; especificação 9.2; pedido de Diego de 27/11/2026.
Decisões e pendências aplicáveis: T36 registrada; D13 e P03 atualizadas; T34 e T35 mantidas no que não depende do provedor.
Branch / commit / PR: branch `claude/project-thread-vgfzcd` a partir de `main` em `13edda6` (PR #15 integrado); PR para `main`. Nada foi publicado, implantado ou enviado.
Arquivos e comportamento alterados: portas `WhatsAppSender` (texto pronto) e `WhatsAppProviderStatus` (sem template de teste), `WhatsAppWebhookUseCase` (só POST); domínio `WhatsAppSummaryMessage` e `WebhookToken`; adapters `EvolutionWhatsAppProperties`, `EvolutionWhatsAppProvider`, `EvolutionWhatsAppWebhook` no lugar dos da Meta; controller e segurança do webhook (só POST); `application.yml`, `docker-entrypoint.sh`, `deploy/compose.prod.yml`, `deploy/.env.example`; textos do frontend; README, OpenAPI, especificação, decisões, guia de operação e evidências.
Migrações e impacto sobre dados: nenhuma. Códigos novos cabem em `provider_error_code` (16).
Testes executados: 480 unitários/HTTP/ArchUnit; 229 ITs Failsafe em Testcontainers `postgres:17.6-alpine` (30 de `WhatsAppDeliveryPostgresIT`, com a Evolution API simulada); JaCoCo 98,51%/94,12%; PIT 1689/1849 (91%), força 95%; 149 Vitest; build Angular; smoke E2E 18/18 (H07.1 e H07.3 dependiam da data de execução e passaram a fixar o relógio do navegador); `npm audit` sem vulnerabilidades após atualizar o Angular dentro da 21.2; testes HTTP com `csrf()` isolados por `@DirtiesContext`.
Validação manual / integração real: nenhuma mensagem real; a Evolution API foi simulada (`FakeEvolutionServer`). E2E full-stack não executado (horário da sessão depois das 17:55 de São Paulo).
Limitações e cenários futuros: API não oficial no modo Baileys (risco de bloqueio do número); sem reconciliação de incertos; `ERROR` do webhook não suspende; formatos a conferir na versão instalada.
Documentação atualizada: README.md, docs/openapi.yaml, docs/especificacao-tecnica.md, docs/decisoes-pendentes.md, docs/guias/operacao.md, docs/evidencias/T36-evolution.md, notas em H08.4.md e H08.5.md e este arquivo.
Condição de conclusão ou desbloqueio: P03 (T36) concluída e envio real autorizado; resumo real entregue ao administrador, nada ao convidado.
Próximo passo: revisão do PR por Diego; subir a Evolution API e conectar a instância.
```

## Registro de release: modelo

```text
Versão / tag / commit de main / data:
Workflow e gates:
Backend: referência e digest:
Frontend: referência e digest:
Migrações incluídas e compatibilidade de rollback:
Backup anterior: ID, data, integridade e localização lógica:
Migração executada: resultado:
Deploy autorizado e executado: ambiente e resultado:
Smoke e validação de integrações:
Pendências conhecidas:
Procedimento de retorno e evidência:
```

Publicação de uma imagem isolada não fecha a release. Uma restauração deve registrar a cópia efetivamente utilizada e o intervalo de dados perdido; PC desligado pode ampliar o RPO além de 24 horas.

## Histórico desta entrega

| Data | Registro |
|---|---|
| 23/09/2026 | Quatro documentos técnicos preparados. Conferência documental de IDs e inventário do backlog; nenhuma execução de código do produto. |
| 23/09/2026 | PREP-01 iniciado. Leitura integral de `AGENTS.md`, PRD, backlog, especificação, decisões e progresso; inventário confirmou apenas documentação e ausência de `.git`. Ambiente: Java/Javac 23.0.1, Maven 3.9.9, Node 24.18.0, Docker CLI 28.5.1 e Compose 2.40.3; `npm --version` falhou por instalação global inconsistente e Docker Engine não estava acessível. |
| 23/09/2026 | PREP-01: Maven compilou para Java 21 no JDK 23; 8 testes/ArchUnit e JaCoCo passaram. PIT inicialmente reprovou cobertura de 71%, o desenho/teste foi corrigido e o gate passou com 4/4 mutações eliminadas e 100% de cobertura do código mutado. Flyway/Testcontainers não executou sem Docker. |
| 23/09/2026 | PREP-01 frontend: dependências atualizadas até `npm audit` informar 0 vulnerabilidades; 2 testes de componente e build passaram. A asserção E2E passou (1 teste); no Windows, `ng serve` não encerrou automaticamente e precisou ser interrompido. |
| 23/09/2026 | PREP-02 a PREP-04 preparadas: estrutura modular, wrappers/lockfile, Compose local/produção, Dockerfiles, CI/release, README, scripts e guia operacional. Nenhuma imagem foi publicada e nenhum deploy, backup ou restauração foi executado. Próxima história recomendada: H01.1, após fechar P00 em JDK 21/Docker/CI. |
| 23/09/2026 | Verificações finais: Maven Wrapper 3.9.16 validou seu SHA-256; três arquivos Compose passaram em `config --quiet`; scripts Bash/PowerShell passaram na análise sintática; busca no código versionável não encontrou credenciais reais. |
| 23/09/2026 | `mvnw verify` completo descobriu `FlywayPostgresIT`, mas reprovou antes de iniciar PostgreSQL: havia entradas Python malformadas no `PATH` e Testcontainers não encontrou Docker a partir do sandbox. A configuração global não foi alterada; em 24/09 confirmou-se que o Docker Desktop estava disponível fora do isolamento. |
| 23/09/2026 | H01.1 iniciada após revisão da preparação e dos contratos. PREP permanece em validação apenas por dependências ambientais independentes; nenhuma pendência externa de provedor é necessária para criar administrador/espaço. Diretório continua sem `.git`. |
| 23/09/2026 | H01.1 implementada nas quatro camadas e na interface: segredo temporário no header, CSRF, validações, BCrypt, V2, criação transacional e bloqueio singleton persistente. Compose de produção usa Docker secret; login continua corretamente reservado a H01.2. |
| 23/09/2026 | H01.1: 22 testes Java, 5 testes frontend, build, smoke Playwright, ArchUnit, JaCoCo 97,27% linhas/94,23% branches e PIT 90% aprovados. Os três Compose passaram em `config --quiet`. O smoke usa interceptação explícita e o servidor foi interrompido após o teste verde porque não encerrou sozinho no Windows. |
| 23/09/2026 | `mvn verify` alcançou `InitialSetupPostgresIT` e `FlywayPostgresIT`; após isolar o PATH corrompido, o sandbox ainda não ofereceu um ambiente Docker válido. Nenhum teste foi declarado aprovado; ambos foram executados com sucesso fora do sandbox em 24/09. |
| 24/09/2026 | Revisão de H01.1 adicionou `/api/v1/identity/me`, consulta da associação ativa por email normalizado e autorização obrigatória, sem antecipar login/sessão de H01.2. A consulta também foi adicionada ao teste PostgreSQL pendente. |
| 24/09/2026 | Gates reexecutados após a revisão: 25 testes Java, JaCoCo 100% linhas/94,23% branches e PIT 90,32% (28/31) aprovados. O `verify` dentro do sandbox alcançou os ITs, mas não pôde acessar o named pipe; diagnóstico posterior confirmou o daemon disponível em `desktop-linux`. |
| 24/09/2026 | Maven Wrapper corrigido para Windows quando `~/.m2` é um diretório normal (`Target` nulo). `mvnw.cmd -version`, `mvnw.cmd test` e `mvnw.cmd verify -DskipITs` passaram; os comandos do README voltaram a ser reproduzíveis. |
| 24/09/2026 | Contrato OpenAPI 3.1 criado para os endpoints efetivamente implementados em H01.1, incluindo segredo de setup, CSRF, sessão, schemas e erros aplicáveis. Nenhum endpoint futuro foi inventado. |
| 24/09/2026 | Diagnóstico fora do sandbox confirmou Docker Desktop 4.50.0/Engine 28.5.1, cliente Windows no contexto `desktop-linux` e servidor Linux/amd64 sobre WSL2. Dentro do sandbox, `.docker/config.json` e o named pipe retornam `Access is denied`; a indisponibilidade anterior era do isolamento. |
| 24/09/2026 | Novo `backend/scripts/run-integration-tests.ps1` validado: no sandbox preservou o erro Docker e saiu 1 antes do Maven; pela execução oficial autorizada gerou relatórios novos e aprovou 25 unitários e 2 ITs (0 ignorados/falhas/erros), PostgreSQL 17.6 `postgres:17.6-alpine`, V1/V2 e `BUILD SUCCESS`. |
| 24/09/2026 | GitHub Actions `36038781176` do commit `737f46a` aprovou backend/Testcontainers/JaCoCo/PIT em Temurin 21 e frontend/audit/build/smoke em Node 24.18.0. O E2E full-stack local repetido desde banco vazio encerrou H01.1 e P00. |
| 24/09/2026 | H01.2 implementou confirmação, login, sessão JDBC, logout, recuperação, tokens de uso único, expiração e revogação. O E2E revelou a modularização do Boot 4: `flyway-core`/`spring-session-jdbc` sem seus starters não ativavam auto-configuração; os starters oficiais foram adotados e a execução limpa passou. |
| 24/09/2026 | Gates finais H01.2: 41 unitários sem skip/falha/erro; 4 ITs Failsafe sem skip/falha/erro em PostgreSQL 17.6 e V1–V3; JaCoCo aprovado; PIT 90%; 11 testes frontend e build aprovados; E2E full-stack 1/1 aprovado com Mailpit. H01.2 permanece em validação exclusivamente por P04/Gmail real. |
| 24/09/2026 | Revisão final da H01.2 passou a exigir `operationId` também nos 401 testados e atualizou o guia operacional para V1–V3 e SMTP Gmail via Docker secret. O primeiro recheck foi bloqueado no sandbox por PKIX; na execução autorizada, uma expectativa nova usou o código incorreto, foi corrigida para `AUTHENTICATION_REQUIRED` e o `verify -DskipITs` repetido terminou com 41 testes, 0 ignorados/falhas/erros, JaCoCo/ArchUnit aprovados e `BUILD SUCCESS`. |
| 24/09/2026 | Validação Gmail real da H01.2 concluída: SMTP AUTH/STARTTLS saudável após confiar, somente na imagem descartável, a CA pública de inspeção Avast já confiada no Windows. Confirmação e recuperação chegaram à caixa externa e foram consumidas; banco confirmou email, tokens consumidos/não revogados e 0 sessões residuais. Segredo não foi versionado nem registrado. H01.2 concluída; convite real segue para H01.3/P04. |
| 24/09/2026 | H01.3 iniciada após leitura integral dos contratos. H01.2 foi preservada no commit local `985cfd5` e a branch `h01-3-invite-member` foi criada. Regras derivadas: aceite cria/confirmar conta nova pelo token entregue ao email; conta confirmada preexistente precisa autenticar com a mesma identidade; vínculo ativo prévio, terceiro membro e substituição implícita de convite são recusados. |
| 24/09/2026 | H01.3 implementada nas quatro camadas e UI com V4, token hash/uso único/sete dias, autorização administrativa, papel GUEST, limite/lock concorrente, reenvio/revogação e recuperação após falha SMTP. Regressão: 52 unitários, 7 ITs PostgreSQL 17.6, JaCoCo 93,68%/80%, PIT 78%, 17 frontend, build e E2E full-stack Mailpit aprovados. História permanece em validação externa somente por P04/Gmail real. |
| 24/09/2026 | Convite Gmail real entregue e aceito com SMTP AUTH/STARTTLS e validação TLS ativa. PostgreSQL descartável confirmou 1 convite consumido, 2 membros ativos, 1 GUEST confirmado e 1 espaço. Credencial, CA exportada, contêineres e volumes foram removidos. P04 e H01.3 concluídas; próximo passo H01.4. |
| 25/09/2026 | H01.4 implementou matriz de papéis, remoção/saída, transferência atômica, revogação JDBC, associação histórica e eventos V5. Regressão final: 65 Java, 10 ITs PostgreSQL, JaCoCo 94,93%/80,52%, PIT 80%, 20 frontend, build e E2E aprovados. H01.4 e o escopo próprio do E01 concluídos; parcelas transversais de CA-02/CA-03 seguem para E02/E03/E04/E08. |
| 25/09/2026 | H02.1 implementou cadastro/listagem avulsa nas quatro camadas e UI, V6, autorização por associação, dinheiro decimal, datas, paginação, isolamento e idempotência concorrente. Regressão final: 77 Java, 14 ITs PostgreSQL, JaCoCo 95,38%/84,26%, PIT 80%, 27 frontend, build e E2E aprovados. H02.1 concluída; próximo passo H02.2. |
| 25/09/2026 | H02.2 implementou quitação integral nas quatro camadas e UI, V7, pagador distinto do autor, valor efetivo, auditoria/rollback, versão e idempotência concorrente. Regressão final: 81 Java, 19 ITs PostgreSQL, JaCoCo 95,58%/85,29%, PIT 80%, 30 frontend, build e E2E aprovados. H02.2 concluída; próximo passo H02.3. |
| 25/09/2026 | H02.3 implementou correções pendentes/pagas nas quatro camadas e UI, V8, histórico antes/depois, versão, idempotência, concorrência/rollback e revisão manual do conflito. Regressão final: 85 Java, 23 ITs PostgreSQL, JaCoCo 95,77%/84,87%, PIT 81%, 33 frontend, build e E2E aprovados. H02.3 concluída; próximo passo H02.4. |
| 25/09/2026 | H02.4 implementou reversão e cancelamento lógico com motivo, versão, idempotência, histórico imutável, concorrência e rollback. P10 foi encerrada exigindo correção prévia do vencimento para paga sem data. Regressão final: 91 Java, 28 ITs PostgreSQL, JaCoCo 95,57%/85,55%, PIT 82%, 37 frontend, build e E2E aprovados. H02.4 concluída; próximo passo H02.5. |
| 25/09/2026 | H03.1 implementou categorias iniciais/opcionais, criação, renomeação e arquivamento pelos dois papéis, integração com despesas, isolamento, versão, concorrência e auditoria. Regressão final: 100 Java, 36 ITs PostgreSQL, JaCoCo 95,55%/85,86%, PIT 81%, 42 frontend, build e E2E aprovados. H03.1 concluída; próximo passo H03.2. |
| 27/09/2026 | H03.4 implementou busca por descrição, período/base de data, categoria, responsável, pagador e situação, com mês atual, atraso no fuso, cancelados ocultos, paginação/contagem autorizadas, ordenação determinística, opções históricas, V14 e proteção de respostas concorrentes. Regressão final: 102 Java, 32 ITs PostgreSQL selecionados, JaCoCo 95,19%/84,39%, PIT 74%/força 85%, 46 frontend, build e 1 E2E full-stack aprovados. H03.4 concluída; E03 aguarda a validação específica de H03.3. |
| 27/09/2026 | H04.1 implementou cadastro/listagem de definições fixa ou estimada, cinco frequências e prévia reutilizável por dia-base, com autorização, categoria/responsável elegíveis, idempotência, auditoria e V15, sem gerar despesas. Regressão final: 110 Java, 3 ITs PostgreSQL selecionados, JaCoCo 95,24%/83,67%, PIT 75%/força 85%, 49 frontend, build e 1 E2E full-stack aprovados. H04.1 concluída; próxima história H04.2. |
| 28/09/2026 | H04.2 implementou geração mensal idempotente com fila PostgreSQL, `SKIP LOCKED`, lease/fencing, retomada após falha, rollback atômico, origem recorrente e distinção fixa/estimada. Regressão final: 111 Java, 38 ITs PostgreSQL 17.6 selecionados, JaCoCo aprovado, PIT 75%/força 86%, 49 frontend, build e 1 E2E full-stack aprovado. H04.2 concluída; próxima história H04.3. |
| 28/09/2026 | H04.3 implementou horizonte somente leitura do mês atual + 12, reconciliação por identidade estável e antecipação confirmada/idempotente usando a materialização da H04.2. Regressão: 111 Java, 9 ITs selecionados e repetição específica de 5 ITs com concorrência em PostgreSQL 17.6/V17, JaCoCo aprovado, PIT 71%/força 86%, 51 frontend, build e 1 E2E full-stack aprovado. H04.3 concluída; próxima história H04.4. |
| 28/09/2026 | H04.4 implementou confirmação de valores variáveis com auditoria, propagação somente para estimativas posteriores, quitação com confirmação atômica e interface. Regressão: 124 Java, 58 ITs em PostgreSQL 16 local, JaCoCo 88,60%/77,66% (unitário), PIT 76%/força 87%, 59 frontend, build e 2 smoke E2E aprovados. A CI `36455395731` (commit `34ffc3a`) aprovou 58 ITs em Testcontainers 17.6. Em validação até o E2E full-stack; H04.5 não iniciada. |
| 28/09/2026 | H04.5 implementou alteração “este e os próximos” e encerramento de recorrências com prévia de impacto revalidada ao salvar, preservação de pagos/cancelados/confirmados/corrigidos, revisão sinalizada, auditoria e interface (V19). Regressão: 146 Java, 68 ITs em PostgreSQL 16 local, JaCoCo 91,88%/82,75%, PIT 81%/força 89%, 66 frontend, build e 3 smoke E2E aprovados. A CI `36470203451` aprovou os 68 ITs em Testcontainers 17.6. Em validação até o E2E full-stack; E04 não concluído e E05 não iniciado. |
| 28/09/2026 | H05.1 implementou compra parcelada com prévia do servidor, centavos na última parcela, calendário mensal das recorrências, criação atômica e idempotente das parcelas n/N como despesas e interface (V20). Regressão: 178 Java, 76 ITs em PostgreSQL 16 local, JaCoCo 92,38%/83,51%, PIT 83%/força 90%, 74 frontend, build e 4 smoke E2E aprovados. A CI `36478112853` aprovou os 76 ITs em Testcontainers 17.6. Em validação até o E2E full-stack; H05.2 não iniciada. |
| 28/09/2026 | E2E full-stack aprovado em 28/09/2026 (duas execuções seguidas, 32 s e 30 s) numa stack equivalente à `compose.full-local.yml`, sem Docker: PostgreSQL 16 com banco vazio e Flyway V1–V20 aplicado pelo modo `APP_MODE=migrate`, backend empacotado (`java -jar`) em modo runtime, Mailpit 1.27.8, frontend de produção (`ng build`) servido com proxy `/api` equivalente ao `nginx.conf`, Chromium do Playwright. A execução encontrou e corrigiu um defeito real da H04.4 (o formulário “Confirmar valor” em Recorrências recarregava a página em vez de enviar a confirmação) e duas asserções do próprio E2E. H04.4, H04.5 e H05.1 concluídas; E04 concluído. Próxima história: H05.2. |
| 28/09/2026 | H05.2 implementou consulta de compras parceladas com progresso por situação e quitação das parcelas selecionadas pelo lote atômico de E02, sem migração. Regressão: 186 Java, 80 ITs em PostgreSQL 16 local, JaCoCo 92,61%/83,81%, PIT 83%/força 91%, 82 frontend, build, 5 smoke E2E e E2E full-stack local aprovados. CI `36491947112` aprovada; H05.2 concluída. |
| 28/09/2026 | H05.3 implementou alteração e cancelamento de parcelas pendentes com revisão do impacto protegida por token, recálculo mensal de vencimentos, nova compra opcional com o restante na mesma transação e auditoria por parcela (V21). Regressão: 215 Java, 88 ITs em PostgreSQL 16 local, JaCoCo 93,43%/85,36%, PIT 85%/força 92%, 88 frontend, build, 6 smoke E2E e E2E full-stack local aprovados. CI `36494395974` (commit `7483e3c`) aprovada; H05.3 e E05 concluídos. |
| 29/09/2026 | H06.1 concluída: painel por vencimento com matriz conferida em PostgreSQL 17.6, gates (JaCoCo 93,99%/86,76%, PIT 87%), frontend, smoke e E2E full-stack. Checkpoint atendido; H06.2 iniciada. |
| 29/09/2026 | H06.2 concluída: visão de pagamentos pela data efetiva com matriz conferida em PostgreSQL 17.6, gates (JaCoCo 94,24%/86,98%, PIT 87%), frontend, smoke 8/8, E2E full-stack e regressão da H06.1. |
| 29/09/2026 | H06.3 concluída: planejamento integrado com matriz M1–M14 conferida em PostgreSQL 17.6, gates (JaCoCo 97,79%/91,17%, PIT 88%), 107 frontend, smoke 9/9 (corrigida rolagem horizontal a 390 px), E2E full-stack e regressão H06.1/H06.2. Checkpoint atendido; H06.4 iniciada. |
| 29/09/2026 | H06.4 concluída: CSV da seleção de Despesas e CSV separado de previsões com matriz C1–C13 conferida em PostgreSQL 17.6 (10.000 linhas em 153 ms; concorrência), gates (JaCoCo 97,89%/91,83%, PIT 88%), 113 frontend, smoke 10/10, E2E full-stack com download real e regressão H06.3. E06 concluído. |
| 29/09/2026 | H07.1 concluída: fechamento do mês com retrato imutável, matriz C1–C14 conferida em PostgreSQL 17.6 (concorrência, rollback, alteração simultânea), gates (JaCoCo 97,90%/92,14%, PIT 88%), 119 frontend, smoke 11/11, E2E full-stack e regressão E06. Checkpoint atendido; H07.2 iniciada. |
| 29/09/2026 | H07.2 concluída: sinalização derivada de alterações posteriores com matriz D1–D17 conferida em PostgreSQL 17.6 (concorrência, entre meses), gates (JaCoCo 98,01%/92,54%, PIT 89%), 121 frontend, smoke 12/12, E2E full-stack e regressão H07.1. Checkpoint atendido; H07.3 iniciada. |
| 29/09/2026 | H07.3 concluída: versões do fechamento com matriz V1–V13 conferida em PostgreSQL 17.6 (concorrência, repetição, falha), gates (JaCoCo 98,06%/92,61%, PIT 89%), 123 frontend, smoke 13/13, E2E full-stack e regressões H07.1/H07.2. E07 concluído. |
| 29/09/2026 | H08.1 concluída: horários, número, consentimento explícito e ativação do WhatsApp do administrador, separados da disponibilidade do provedor, com revogação na transferência; matriz C1–C17 conferida em PostgreSQL 17.6, gates (JaCoCo 95,83%/90,57%, PIT 90%), 130 frontend, smoke 14/14 e E2E full-stack. Checkpoint atendido; H08.2 iniciada. |
| 29/09/2026 | H08.2 concluída: calendário de elegibilidade por horário, resumo único por espaço/data/horário com totais, detalhes, estimativas e link autenticado, materialização antecipada de recorrências e canais planejados sem envio; matriz E1–E17 conferida em PostgreSQL 17.6, gates (JaCoCo 96,22%/91,29%, PIT 91%), 135 frontend, smoke 15/15 e E2E full-stack. E08 continua em andamento. |
| 29/09/2026 | H08.3 concluída: avisos internos por membro na transação do resumo, falhas de WhatsApp só para o administrador atual, ler/dispensar idempotentes e situação atual separada do resumo; matriz N1–N14 conferida em PostgreSQL 17.6, gates (JaCoCo 98,33%/93,70%, PIT 91%), 143 frontend, smoke 16/16 e E2E full-stack com o job real. Checkpoint atendido; H08.4 iniciada.
| 29/09/2026 | H08.4 em validação: envio pela Meta Cloud API com revalidação antes da chamada, aceite distinto de entrega, incerteza sem reenvio, webhook assinado e mensagem de teste; matriz W1–W22 conferida com servidor Meta simulado em PostgreSQL 17.6, gates (JaCoCo 98,38%/94,06%, PIT 91%), 147 frontend, smoke 17/17 e E2E full-stack. Sem envio real: depende da P03 e da autorização do Diego.
| 29/09/2026 | H08.5 em validação: revalidação antes de cada tentativa, novas tentativas só após recusa certa dentro da janela não extensível, incerto nunca reenviado e reconciliado pelo webhook, suspensão do canal em falha permanente e retomada segura após reinício; matriz R1–R21 com Meta simulada em PostgreSQL 17.6, gates (JaCoCo 98,44%/94,15%, PIT 91%), 149 frontend e smoke 18/18. Sem envio real (P03); E08 não concluído. |
| 02/12/2026 | H09.2 em validação: câmera e galeria com prévia e confirmação no cartão de anexos, sem pedido de permissão ao abrir e sem IA; limite de 11 MB no nginx; rotas de anexo (404 na aplicação rodando) corrigidas; 182 frontend, smoke 20/20, PWA 6/6 e E2E full-stack. Câmera nos celulares reais pendente. |
| 27/11/2026 | T36: WhatsApp passa a usar a Evolution API hospedada por Diego (URL, chave, instância e segredo do webhook por variável de ambiente); testado com a Evolution API simulada; H08.4 e H08.5 seguem em validação (P03). |

## Registro H09.1

```text
História / objetivo: H09.1 — Instalar e navegar pelo celular.
Estado / responsável / data: Em validação / desenvolvimento / 08/11/2026. Falta instalar e usar nos dois celulares Android reais (RNF-UX-04, D24).
Requisitos e critérios de aceite relacionados: H09.1 do backlog; PRD RF-WEB-01, RF-WEB-02, RF-WEB-04, RNF-UX-02 a RNF-UX-04, CA-22; especificação (PWA e arquivos privados).
Decisões e pendências aplicáveis: T37 registrada (renumerada na integração); D24 aplicada. P02 (HTTPS) necessária para instalar em produção. Diego autorizou seguir com o backlog deixando H08.4/H08.5 em validação (08/11/2026).
Branch / commit / PR: branch `claude/proxima-historia-c82qdo` a partir de `main` em `13edda6` (PR #15 integrado); PR para `main`. Nada foi publicado ou implantado.
Arquivos e comportamento alterados: frontend (service worker, manifesto, ícones, casca com menu e "Adicionar despesa", estado de sessão, /entrar com sessão, ?nova=1 em Despesas, nginx.conf, E2E da PWA); backend (`SessionLifetimeFilter` com no-store no 401); CI (passo e2e:pwa); dependências do frontend atualizadas por alertas do npm audit.
Migrações e impacto sobre dados: nenhuma.
Testes executados: 480 unitários/HTTP/ArchUnit; 229 ITs Failsafe em Testcontainers `postgres:17.6-alpine`; JaCoCo e PIT; 162 Vitest; build Angular; 19 smoke; 6 e2e:pwa no build de produção; E2E full-stack 1/1 com nginx real e backend com relógio deslocado para 29/09/2026. Todos aprovados.
Cobertura e mutação aplicáveis: JaCoCo 3765/3824 linhas (98,46%) e 2141/2274 branches (94,15%); PIT 1702/1863 (91%), força 95%; limites mantidos.
Validação manual / integração real: instalação nos celulares reais não executada (sem aparelho no ambiente). Instalabilidade conferida pelo Chromium (sem erros).
Limitações e cenários futuros: Chrome Android real; desconexão clara é a H09.3; câmera/galeria é a H09.2.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/evidencias/H09.1.md e este arquivo.
Condição de conclusão ou desbloqueio: instalar, abrir pela tela inicial, navegar e cadastrar nos dois Android (I18), registrando modelo e versões.
Próximo passo: revisão do PR por Diego e teste nos celulares; depois H09.2.
```

## Registro H09.2

```text
História / objetivo: H09.2 — Capturar ou selecionar imagem.
Estado / responsável / data: Em validação / desenvolvimento / 02/12/2026. Falta usar a câmera nos dois celulares Android reais (RNF-UX-04, CA-22).
Requisitos e critérios de aceite relacionados: H09.2 do backlog; PRD RF-WEB-03, RNF-UX-04, CA-22; especificação (câmera negada oferece upload/manual; anexos privados).
Decisões e pendências aplicáveis: T38 registrada; D24 aplicada. P02 (HTTPS) precisa aceitar 11 MB. Diego pediu para seguir com a próxima história (02/12/2026).
Branch / commit / PR: branch `claude/project-thread-v8d99v` a partir de `main` em `3fef2f3` (PR #18 integrado); PR para `main`. Nada foi publicado ou implantado.
Arquivos e comportamento alterados: backend (`AttachmentController` com `@ConditionalOnProperty` em vez de `@ConditionalOnBean`; todas as rotas de anexo respondiam 404 na aplicação rodando; `AttachmentControllerRegistrationTest`); frontend (novo `capture/image-capture.component`, cartão de anexos em Despesas, mensagens de envio, nginx.conf com client_max_body_size 11m, smoke e full-stack H09.2); dependências (`cross-spawn` 7.1.2, override `tar@8.0.4`).
Migrações e impacto sobre dados: nenhuma.
Testes executados: 486 unitários/HTTP/ArchUnit e 229 ITs em Testcontainers `postgres:17.6-alpine` (`mvnw verify`); 182 Vitest; build Angular; 20 smoke; 6 e2e:pwa; E2E full-stack 1/1 com nginx e backend com relógio deslocado para 29/09/2026; nginx 1.29.1 com 2,5 MB (antes 413, depois encaminhado); npm audit sem vulnerabilidades. PIT não repetido (nenhuma classe de domínio/aplicação mudou).
Cobertura e mutação aplicáveis: JaCoCo 3778/3835 linhas (98,51%) e 2127/2260 branches (94,12%); limites mantidos.
Validação manual / integração real: câmera nos celulares reais não executada (sem aparelho no ambiente).
Limitações e cenários futuros: Chrome Android real; ng add/ng update indisponíveis enquanto houver o override de tar; E10 reutiliza o componente; desconexão clara é a H09.3.
Documentação atualizada: README.md, docs/openapi.yaml, docs/decisoes-pendentes.md, docs/guias/operacao.md, docs/evidencias/H09.2.md e este arquivo.
Condição de conclusão ou desbloqueio: fotografar, ver a prévia, anexar, negar a câmera e usar a galeria nos dois Android (C15), registrando modelo e versões.
Próximo passo: revisão do PR por Diego e teste nos celulares; depois H09.3.
```
