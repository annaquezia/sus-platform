# Módulo `responses`

## Propósito

Recebe as respostas ao questionário SUS, calcula o escore no servidor (FR-05, FR-06) e entrega os resultados individuais e agregados (FR-07), também em CSV (FR-08) e Excel.

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| `usecases/` | `SubmitResponseUseCase`, `ListStudyResponsesUseCase`, `GetStudyResultsUseCase` |
| `ports/` | `IResponsesRepository` |
| `repositories/` | `DrizzleResponsesRepository` |
| `responses.module.ts` | Raiz de composição (`getResponsesModule()`) |

O módulo usa o port `IStudiesRepository`, do módulo `studies`, para localizar o estudo e conferir a quem ele pertence.

## Rotas

| Método | Rota | Caso de uso |
| --- | --- | --- |
| `POST` | `/api/public/studies/:slug/responses` | `SubmitResponseUseCase` |
| `GET` | `/api/studies/:studyId/responses` | `ListStudyResponsesUseCase` |
| `GET` | `/api/studies/:studyId/results` | `GetStudyResultsUseCase` |
| `GET` | `/api/studies/:studyId/export/responses` | `ListStudyResponsesUseCase` |
| `GET` | `/api/studies/:studyId/export/summary` | `GetStudyResultsUseCase` |
| `GET` | `/api/studies/:studyId/export/workbook` | `ListStudyResponsesUseCase` e montagem da planilha |

As exportações reutilizam os mesmos casos de uso das telas; por isso o CSV traz os mesmos valores do painel.

## Envio de uma resposta

1. A rota valida o corpo e chama `SubmitResponseUseCase`.
2. O caso de uso localiza o estudo e calcula o escore com o núcleo SUS.
3. O repositório bloqueia o estudo na transação, confere o estado e grava as marcações e o escore juntos. A chave de envio evita duplicatas.
4. A API retorna `201` para uma gravação nova, `200` para o comprovante de uma tentativa já gravada ou `409` quando a coleta já fechou antes da gravação.

## Regras

- **Uma única fonte para a pontuação.** A validação das marcações e o cálculo são do núcleo `src/domain/sus.mts`; o módulo entrega o valor recebido sem converter tipos. `RespostasSusInvalidas` vira `400 INVALID_SUS_ANSWERS`, com a mensagem do núcleo.
- **Idempotência (NFR-06).** `submissionId` é a chave: reenvios e tentativas simultâneas resultam em um registro, e vale o primeiro conteúdo gravado. O reenvio de uma resposta gravada antes do encerramento do estudo ainda recebe o comprovante.
- **Encerramento.** A transação bloqueia a linha do estudo com `FOR UPDATE` e confere seu estado antes do `INSERT`. O encerramento usa a mesma linha: se ele obtiver o bloqueio primeiro, o novo envio é recusado; se a gravação obtiver primeiro, ela termina antes de fechar a coleta. A ordem dos cliques não define a ordem das transações.
- **Gravação atômica (BR-06).** As dez marcações e o escore ficam na mesma linha, em um único `INSERT`.
- **Sem identificadores diretos do participante (NFR-05).** A resposta é identificada pelo `code`, gerado no servidor.
- **Métricas (BR-05).** `summarizeSusScores` (`src/domain/sus-summary.ts`) calcula total, média com duas casas, mínimo e máximo. Sem respostas, as métricas são nulas.
- O participante recebe apenas o comprovante (`code`); o escore fica na área do pesquisador.
