# Módulo `responses`

## Propósito

Recebe as respostas ao questionário SUS, calcula o escore no servidor (FR-05, FR-06) e entrega os resultados individuais e agregados (FR-07), também em CSV (FR-08).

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

As exportações reutilizam os mesmos casos de uso das telas; por isso o CSV traz os mesmos valores do painel.

## Envio de uma resposta

```mermaid
sequenceDiagram
  participant B as Navegador
  participant R as responses/route.ts
  participant U as SubmitResponseUseCase
  participant S as sus.mts
  participant D as PostgreSQL

  B->>R: POST { submissionId, answers }
  R->>U: execute({ publicSlug, submissionId, answers })
  U->>D: estudo pelo slug
  U->>U: publicado? aceitando respostas?
  Note over U,D: estudo encerrado: só devolve o comprovante<br/>de um envio já gravado; senão, 409
  U->>S: calcularEscoreSus(answers)
  S-->>U: escore (ou RespostasSusInvalidas)
  U->>D: INSERT ... ON CONFLICT (study_id, submission_id) DO NOTHING
  alt gravou agora
    U-->>R: created = true
    R-->>B: 201 { code, createdAt }
  else já existia
    U->>D: SELECT o registro existente
    U-->>R: created = false
    R-->>B: 200 { code, createdAt }
  end
```

## Regras

- **Uma única fonte para a pontuação.** A validação das marcações e o cálculo são do núcleo `src/domain/sus.mts`; o módulo entrega o valor recebido sem converter tipos. `RespostasSusInvalidas` vira `400 INVALID_SUS_ANSWERS`, com a mensagem do núcleo.
- **Idempotência (NFR-06).** `submissionId` é a chave: reenvios e tentativas simultâneas resultam em um registro, e vale o primeiro conteúdo gravado. O reenvio de uma resposta gravada antes do encerramento do estudo ainda recebe o comprovante.
- **Gravação atômica (BR-06).** As dez marcações e o escore ficam na mesma linha, em um único `INSERT`.
- **Sem dado pessoal (NFR-05).** A resposta é identificada pelo `code`, gerado no servidor.
- **Métricas (BR-05).** `summarizeSusScores` (`src/domain/sus-summary.ts`) calcula total, média com duas casas, mínimo e máximo. Sem respostas, as métricas são nulas.
- O participante recebe apenas o comprovante (`code`); o escore fica na área do pesquisador.
