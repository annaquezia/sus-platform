# SUS Platform — Arquitetura

Este documento descreve como o projeto está organizado e como estender o backend. O contrato de cada rota está em [API.md](./API.md); as telas e as rotas que cada uma consome estão em [WIREFRAMES.md](./WIREFRAMES.md).

## 1. Visão geral

A plataforma é **uma única aplicação Next.js** (App Router). As páginas e o backend convivem no mesmo projeto: o backend são os Route Handlers em `src/app/api`, que persistem em PostgreSQL.

```mermaid
flowchart LR
  subgraph browser["Navegador"]
    UI["Telas<br/>components + hooks"]
  end
  subgraph next["Next.js"]
    PX["proxy.ts<br/>redireciona por cookie"]
    PG["Páginas<br/>(public) e (researcher)"]
    API["Route Handlers<br/>app/api"]
    UC["Casos de uso<br/>server/modules"]
    DOM["Domínio<br/>domain"]
  end
  DB[("PostgreSQL")]

  UI -- "navegação" --> PX --> PG
  UI -- "fetch /api/*" --> API --> UC --> DOM
  UC -- "ports" --> DB
```

| Tecnologia | Papel |
| --- | --- |
| Next.js 16 (App Router, Cache Components) + React 19 | Páginas e Route Handlers |
| TypeScript (modo estrito) | Linguagem |
| PostgreSQL + Drizzle ORM | Persistência e migrações (NFR-02) |
| Zod | DTOs: validação da entrada e formato da saída |
| TanStack Query | Dados no cliente (cache, carregamento, erros) |
| Tailwind CSS | Estilo da interface |
| Biome | Lint e formatação |
| `node:test` + `tsx` | Testes |

## 2. Camadas

O backend segue Clean Architecture. **As dependências apontam sempre para dentro**: uma camada só conhece as que estão abaixo dela nesta tabela.

| Camada | Onde | Contém | Não pode |
| --- | --- | --- | --- |
| Interface (HTTP) | `src/app/api/**` | Route Handlers finos e DTOs | Regra de negócio, acesso ao banco |
| Infraestrutura | `src/server/modules/*/repositories`, `*/services`, `src/server/core/database` | Implementações dos ports: Drizzle, scrypt, geradores | Ser importada por casos de uso |
| Aplicação | `src/server/modules/*/usecases`, `*/ports` | Um caso de uso por ação; interfaces (ports) do que ele precisa | Conhecer HTTP, Next.js ou Drizzle |
| Domínio | `src/domain` | Entidades, enums e o núcleo SUS (`sus.mts`) | Importar qualquer coisa de fora de `src/domain` |

O `*.module.ts` de cada módulo é a **raiz de composição**: o único lugar que sabe qual implementação concreta atende cada port.

## 3. Estrutura de pastas

```
src/
├── app/
│   ├── (public)/                 # /, /login, /register, /s/[slug]
│   ├── (researcher)/             # /studies/** (área do pesquisador)
│   ├── api/                      # BACKEND — um diretório por rota
│   │   ├── dtos/                 #   peças comuns a todos os DTOs
│   │   ├── auth/
│   │   │   ├── dtos/auth.dto.ts
│   │   │   ├── register/route.ts
│   │   │   ├── login/route.ts
│   │   │   ├── logout/route.ts
│   │   │   └── me/route.ts
│   │   ├── studies/
│   │   │   ├── dtos/study.dto.ts
│   │   │   ├── route.ts                      # GET lista, POST cria
│   │   │   └── [studyId]/
│   │   │       ├── route.ts                  # GET, PATCH
│   │   │       ├── publish/route.ts
│   │   │       ├── close/route.ts
│   │   │       ├── responses/{dtos/,route.ts}
│   │   │       ├── results/{dtos/,route.ts}
│   │   │       └── export/{dtos/,responses/route.ts,summary/route.ts,workbook/route.ts}
│   │   ├── public/studies/[slug]/
│   │   │   ├── dtos/public-study.dto.ts
│   │   │   ├── route.ts
│   │   │   └── responses/{dtos/,route.ts}
│   │   └── health/route.ts
│   ├── layout.tsx
│   └── globals.css
├── proxy.ts                      # "middleware" do Next.js 16
├── domain/                       # regras puras
│   ├── sus.mts                   #   núcleo SUS (cálculo e validação)
│   ├── sus-answers.ts            #   adaptador tipado do núcleo
│   ├── sus-summary.ts            #   métricas agregadas (BR-05)
│   ├── entities/                 #   Researcher, Session, Study, SusResponse
│   └── enums/
├── server/                       # nunca importado pelo cliente
│   ├── core/
│   │   ├── config/env.ts         #   leitura e validação do ambiente
│   │   ├── database/             #   client, schema, migrations/
│   │   ├── errors/               #   AppError e códigos
│   │   ├── http/                 #   routes, validation, responses, cookies
│   │   ├── middlewares/          #   withAuth, withErrorHandler, withSameOrigin, ...
│   │   ├── ports/  security/  utils/
│   └── modules/
│       ├── auth/                 #   cada módulo: ports/ repositories/
│       ├── studies/              #   usecases/ (+ services/) e <módulo>.module.ts
│       └── responses/
├── services/api/                 # cliente HTTP do navegador
├── hooks/{queries,mutations}/    # TanStack Query
├── components/                   # telas por funcionalidade
├── lib/                          # query-keys, config, utils
└── types/                        # tipos do front, espelhados dos DTOs
tests/                            # node:test; fakes em tests/support
```

### Regra dos DTOs

**Cada DTO fica na pasta `dtos/` da rota que é dona do contrato.** Rotas filhas reutilizam os DTOs do ancestral mais próximo (por exemplo, `publish/route.ts` usa `studies/dtos/study.dto.ts`). Um arquivo `*.dto.ts` exporta:

- o **schema de entrada** (`z.strictObject`), que rejeita propriedades desconhecidas, com as mensagens de validação em português;
- o **schema de saída** (`z.object`), que funciona como lista de permissão: só o que está declarado sai do servidor;
- os **tipos** inferidos de cada um.

Pastas dentro de `app/` só viram rota quando têm `route.ts` ou `page.tsx`, então `dtos/` não é acessível por URL.

Os DTOs de entrada e saída JSON dependem apenas de `zod` e de `src/domain`. Por isso o front importa os tipos deles (via `src/types`) sem arrastar código de servidor, e pode reutilizar os schemas em formulários. A exceção é `export/dtos/export.dto.ts`, que não tem schema: ele descreve o layout dos dois CSV (colunas e formatação) e só é usado no servidor.

## 4. Caminho de uma requisição

Exemplo: o pesquisador publica um estudo.

```mermaid
sequenceDiagram
  autonumber
  participant B as Navegador
  participant R as publish/route.ts
  participant M as Middlewares de rota
  participant U as PublishStudyUseCase
  participant P as IStudiesRepository
  participant D as PostgreSQL

  B->>R: POST /api/studies/:studyId/publish (cookie de sessão)
  R->>M: researcherRoute(handler)
  M->>M: withRequestLogger → withErrorHandler → withSameOrigin → withAuth
  M->>D: sessão válida? (hash do token)
  M->>R: handler(request, { params, researcher })
  R->>R: parseParams(studyParamsDto)
  R->>U: execute({ studyId, researcherId })
  U->>P: findById(studyId)
  P->>D: SELECT
  U->>U: study.isOwnedBy? study.canBePublished?
  U->>P: publish(id, slug, agora)
  P->>D: UPDATE ... WHERE status = 'DRAFT'
  U-->>R: Study
  R-->>B: 200 entityToDto(study, studyDto)
```

Um Route Handler tem sempre o mesmo formato: validar, chamar **um** caso de uso, converter a entidade em DTO.

```ts
export const POST = researcherRoute<
  RouteContext<"/api/studies/[studyId]/publish">
>(async (_request, { params, researcher }) => {
  const { studyId } = parseParams(await params, studyParamsDto);
  const study = await getStudiesModule().publishStudy.execute({
    studyId,
    researcherId: researcher.id,
  });

  return ok(entityToDto(study, studyDto));
});
```

## 5. Middlewares

O projeto usa "middleware" em dois níveis, com papéis diferentes.

### 5.1 `src/proxy.ts`

No Next.js 16 o arquivo `middleware.ts` passou a se chamar **`proxy.ts`** (mesma função, novo nome). Ele roda antes de a página ser renderizada e decide **apenas pela presença do cookie de sessão**:

- visitante sem cookie em `/studies/**` → redirecionado para `/login?redirect=…`;
- pesquisador com cookie em `/login` ou `/register` → redirecionado para `/studies`.

É uma conveniência de navegação. **Não é a barreira de segurança.**

### 5.2 Middlewares de rota

São funções que embrulham um Route Handler (`src/server/core/middlewares`). Dois atalhos em `src/server/core/http/routes.ts` montam a cadeia:

| Atalho | Cadeia (de fora para dentro) | Uso |
| --- | --- | --- |
| `publicRoute(handler)` | `withRequestLogger` → `withErrorHandler` → `withSameOrigin` | Rotas abertas: cadastro, login, participante |
| `researcherRoute(handler)` | `withRequestLogger` → `withErrorHandler` → `withSameOrigin` → `withAuth` | Área do pesquisador |

| Middleware | O que faz |
| --- | --- |
| `withRequestLogger` | Registra método, caminho, status e duração. Nunca registra corpo, cookie ou token. |
| `withErrorHandler` | Converte qualquer erro lançado no [corpo de erro padronizado](./API.md#3-erros). Erros inesperados viram 500 genérico e vão para o log, sem os parâmetros das consultas ao banco. |
| `withSameOrigin` | Recusa com 403 os `POST` e `PATCH` disparados por páginas de outros sites (CSRF), pelo cabeçalho `Sec-Fetch-Site`. |
| `withAuth` | **Valida a sessão no banco** a cada requisição e entrega o `researcher` ao handler. Sessão inválida: 401, e o cookie rejeitado é expirado. |

A validação da entrada fica em `src/server/core/http/validation.ts`: `parseBody` só aceita `application/json`, lê no máximo 64 KB e valida contra o DTO; `parseParams` valida os segmentos dinâmicos; `parsePublicParams` faz o mesmo para links públicos, respondendo 404 a um link malformado.

Com Cache Components, o Next.js tentaria pré-renderizar handlers `GET` no build. Os atalhos chamam `connection()` antes de tudo, o que garante que toda rota de API só execute diante de uma requisição real.

## 6. Modelo de dados

```mermaid
erDiagram
  researchers ||--o{ sessions : "abre"
  researchers ||--o{ studies : "cria"
  studies ||--o{ responses : "recebe"

  researchers {
    uuid id PK
    varchar name
    varchar email UK
    text password_hash
    timestamptz created_at
  }
  sessions {
    uuid id PK
    uuid researcher_id FK
    varchar token_hash UK "SHA-256 do cookie"
    timestamptz expires_at
    timestamptz created_at
  }
  studies {
    uuid id PK
    uuid researcher_id FK
    varchar title
    varchar system_name
    text description
    study_status status "DRAFT, OPEN, CLOSED"
    varchar public_slug UK "nulo no rascunho"
    timestamptz published_at
    timestamptz closed_at
    timestamptz created_at
    timestamptz updated_at
  }
  responses {
    uuid id PK
    uuid study_id FK
    varchar code "codigo do envio"
    uuid submission_id "chave de idempotencia"
    smallint_array answers "10 marcacoes, 1 a 5"
    numeric score "0 a 100, passos de 2,5"
    timestamptz created_at
  }
```

Garantias que ficam no banco, além das validações da aplicação:

- `UNIQUE (study_id, submission_id)`: tentativas repetidas ou simultâneas do mesmo envio viram um único registro (FR-05, NFR-06);
- `CHECK` em `responses`: exatamente dez marcações, nenhuma nula, todas de 1 a 5, e escore de 0 a 100 (BR-02, BR-04);
- marcações e escore gravados na mesma linha, em um único `INSERT` (BR-06): não existe gravação parcial;
- a tabela `responses` não tem nenhuma coluna que identifique o participante (NFR-05).

### Ciclo de vida do estudo

```mermaid
stateDiagram-v2
  [*] --> DRAFT: POST /api/studies
  DRAFT --> DRAFT: PATCH (editar)
  DRAFT --> OPEN: POST .../publish<br/>gera o link público
  OPEN --> CLOSED: POST .../close<br/>bloqueia novos envios
  CLOSED --> [*]
```

As regras estão na entidade `Study` (`canBeEdited`, `canBePublished`, `canBeClosed`, `isAcceptingResponses`). O repositório aplica cada transição com `WHERE status = <estado de origem>`, então duas requisições simultâneas não aplicam a mesma transição duas vezes.

## 7. Autenticação

- O login cria uma sessão no banco e devolve um **cookie `session_token`** `HttpOnly`, `SameSite=Lax`, com validade de 7 dias (`SESSION_TTL_HOURS`). O JavaScript da página nunca enxerga o token.
- O banco guarda só o **SHA-256** do token; a senha é guardada com **scrypt** e sal por conta.
- Login com e-mail desconhecido ou senha errada devolve a mesma resposta. O e-mail desconhecido também passa por uma verificação de hash, para reduzir diferenças de tempo entre os casos.
- Sessões expiradas do pesquisador são apagadas a cada novo login.
- Um estudo de outro pesquisador responde `404`, igual a um estudo inexistente.
- O cookie recebe `Secure` quando a requisição chega por HTTPS. Atrás de um proxy reverso, isso depende de o proxy encaminhar `X-Forwarded-Proto: https`.

## 8. Front-end

A interface implementa o fluxo do pesquisador e do participante, com identidade visual e recursos de acessibilidade. Os [wireframes](./WIREFRAMES.md) registram a estrutura inicial. O consumo da API segue a cadeia abaixo.

```
página (shell de servidor)  →  componente *Content ("use client")
                                   ↓
                         hooks/queries · hooks/mutations
                                   ↓
                            services/api (apiRequest)
                                   ↓
                              fetch /api/*
```

- **Páginas** (`page.tsx`) são shells leves de servidor: não buscam dados.
- **Componentes** nunca chamam `fetch`: usam os hooks.
- **Hooks** usam as chaves de `src/lib/query-keys.ts` e as funções de `src/services/api`.
- **`src/types`** reexporta os tipos dos DTOs: o contrato tem uma única fonte.
- Erros chegam como `ApiRequestError`: `errorMessage(erro)` dá a mensagem pronta, `erro.code` permite decidir e `fieldError(erro, "campo")` atende os formulários.

Duas regras vêm do Cache Components:

1. componente cliente que usa `useQuery` na primeira renderização fica atrás de um `<Suspense>` (na área do pesquisador, o `loading.tsx` já faz isso);
2. parâmetro de rota (`params`) é lido dentro do `<Suspense>`: `params.then(({ id }) => <Conteudo id={id} />)`.

## 9. Como adicionar uma rota

1. **Domínio.** A regra é nova? Coloque na entidade ou em uma função pura de `src/domain`, com teste.
2. **Port.** Declare em `ports/` o que o caso de uso precisa do banco, em termos de entidades.
3. **Caso de uso.** Crie `usecases/<Acao><Entidade>UseCase.ts` com um método `execute`. Lance `NotFoundError`, `ConflictError`, `ValidationError` ou `UnauthorizedError` com mensagem em português.
4. **Repositório.** Implemente o port em `repositories/drizzle-*.repository.ts`. Se mudou `schema.ts`, rode `npm run db:generate` e inclua o SQL gerado no commit.
5. **Módulo.** Registre o caso de uso em `<módulo>.module.ts`.
6. **DTO.** Crie ou amplie `src/app/api/<rota>/dtos/*.dto.ts`.
7. **Rota.** Crie `route.ts` com `publicRoute` ou `researcherRoute`.
8. **Testes.** Teste o caso de uso com os repositórios em memória de `tests/support`.
9. **Front.** Reexporte o tipo em `src/types`, adicione a função em `src/services/api`, a chave em `query-keys.ts` e o hook.
10. **Documente** a rota em [API.md](./API.md).

## 10. Convenções

- Identificadores e comentários em inglês; mensagens ao usuário, documentação e commits em português. O núcleo `src/domain/sus.mts` mantém os nomes originais.
- Arquivos e pastas em kebab-case; casos de uso em `PascalCase` (`CreateStudyUseCase.ts`).
- Sem `any` e sem conversão de tipo (`as Tipo`): use DTOs, *type guards* e estreitamento de tipos. `as const` é permitido.
- No código da aplicação, variáveis de ambiente são lidas somente em `src/server/core/config/env.ts`. O `drizzle.config.ts` lê `DATABASE_URL` por conta própria, porque o drizzle-kit roda fora do Next.js.
- Antes de abrir um PR: `npm run check:ci`, `npm run typecheck`, `npm test` e `npm run build`.

## 11. Decisões e fechamento da entrega

Decisões adotadas na entrega:

| Decisão | Motivo |
| --- | --- |
| Drizzle ORM + SQL de migração versionado | Schema tipado, migrações legíveis e sem etapa de geração de cliente |
| Zod para os DTOs | Um schema dá a validação e o tipo; o front pode reutilizá-lo |
| Sessão no banco com cookie `HttpOnly` | Simples, revogável no logout e sem token exposto ao JavaScript |
| Média calculada no domínio a partir dos escores | A regra de arredondamento (BR-05) fica testável e fora do SQL |
| CSV com vírgula e ponto decimal (RFC 4180) | Formato lido por R, Python e planilhas |
| Estudo publicado não pode ser editado | Todos os participantes respondem sobre a mesma apresentação |
| Vale o primeiro conteúdo gravado de um `submissionId` | Reenvios nunca duplicam nem alteram uma resposta já registrada |
| Gravação e encerramento bloqueiam a mesma linha do estudo | A resposta só é inserida se o estudo estiver aberto dentro da transação; o encerramento aguarda uma gravação que já tenha obtido o bloqueio |

A [metodologia](./METODOLOGIA_SUS.md) registra a versão brasileira e a escala adotadas. As [verificações](./VERIFICACAO.md) registram os testes e seus limites.

O fluxo principal está publicado no Vercel, com PostgreSQL no Neon. A equipe conferiu cadastro, publicação de estudo, 100 respostas sintéticas e exportações no ambiente publicado, além de experimentar a navegação com leitor de tela e o VLibras. O alcance dessas verificações e os ensaios locais estão em [Verificação da entrega](./VERIFICACAO.md).

Pontos para continuidade além da entrega acadêmica:

- Revisão das dependências transitivas do ExcelJS antes de ampliar o uso público.
- Limite de requisições nas rotas públicas e no login, e paginação caso o volume aumente.
