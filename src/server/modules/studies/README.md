# Módulo `studies`

## Propósito

Ciclo de vida dos estudos: criar e editar rascunhos (FR-01), publicar e encerrar (FR-02) e apresentar o estudo na página pública (FR-03).

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| `usecases/` | `CreateStudyUseCase`, `ListStudiesUseCase`, `GetStudyUseCase`, `UpdateStudyUseCase`, `PublishStudyUseCase`, `CloseStudyUseCase`, `GetPublicStudyUseCase` |
| `ports/` | `IStudiesRepository` |
| `repositories/` | `DrizzleStudiesRepository` |
| `study-access.ts` | `findOwnedStudyOrThrow`: carrega um estudo em nome de um pesquisador |
| `studies.module.ts` | Raiz de composição (`getStudiesModule()`) |

## Rotas

| Método | Rota | Caso de uso |
| --- | --- | --- |
| `GET` | `/api/studies` | `ListStudiesUseCase` |
| `POST` | `/api/studies` | `CreateStudyUseCase` |
| `GET` | `/api/studies/:studyId` | `GetStudyUseCase` |
| `PATCH` | `/api/studies/:studyId` | `UpdateStudyUseCase` |
| `POST` | `/api/studies/:studyId/publish` | `PublishStudyUseCase` |
| `POST` | `/api/studies/:studyId/close` | `CloseStudyUseCase` |
| `GET` | `/api/public/studies/:slug` | `GetPublicStudyUseCase` |

DTOs em `src/app/api/studies/dtos/study.dto.ts` e `src/app/api/public/studies/[slug]/dtos/public-study.dto.ts`.

## Estados

```mermaid
stateDiagram-v2
  [*] --> DRAFT: criar
  DRAFT --> DRAFT: editar
  DRAFT --> OPEN: publicar
  OPEN --> CLOSED: encerrar
  CLOSED --> [*]
```

| Estado | Editar | Publicar | Encerrar | Aceita respostas | Página pública |
| --- | --- | --- | --- | --- | --- |
| `DRAFT` | sim | sim | não | não | não existe |
| `OPEN` | não | não | sim | sim | questionário |
| `CLOSED` | não | não | não | não | aviso de encerramento |

## Regras

- As regras de transição estão na entidade `Study` (`src/domain/entities/study.entity.ts`).
- O repositório aplica cada transição com `WHERE status = <estado de origem>`. Se o estado mudou nesse meio-tempo, o caso de uso responde `409`.
- Um estudo de outro pesquisador é tratado como inexistente (`404`), para que identificadores não possam ser sondados.
- Ao publicar, o estudo recebe um `publicSlug` aleatório de 10 caracteres; o link do participante é `/s/<publicSlug>`.
- `responseCount` é calculado pelo repositório em cada leitura.
