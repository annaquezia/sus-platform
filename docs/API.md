# SUS Platform — API

Contrato das rotas em `src/app/api`. Todas respondem JSON (exceto as exportações em CSV e Excel) e ficam sob o prefixo `/api`. Os DTOs citados estão na pasta `dtos/` de cada rota; para a arquitetura, veja [ARQUITETURA.md](./ARQUITETURA.md).

## 1. Resumo

| Método | Rota | Acesso | O que faz | Requisito |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | público | Cria a conta do pesquisador | — |
| `POST` | `/api/auth/login` | público | Abre a sessão (cookie) | — |
| `POST` | `/api/auth/logout` | público | Encerra a sessão | — |
| `GET` | `/api/auth/me` | pesquisador | Pesquisador autenticado | — |
| `GET` | `/api/studies` | pesquisador | Lista os estudos | FR-01 |
| `POST` | `/api/studies` | pesquisador | Cria um rascunho | FR-01 |
| `GET` | `/api/studies/:studyId` | pesquisador | Detalha um estudo | FR-01 |
| `PATCH` | `/api/studies/:studyId` | pesquisador | Edita um rascunho | FR-01 |
| `POST` | `/api/studies/:studyId/publish` | pesquisador | Publica e gera o link | FR-02 |
| `POST` | `/api/studies/:studyId/close` | pesquisador | Encerra a coleta | FR-02 |
| `GET` | `/api/studies/:studyId/results` | pesquisador | Resultados agregados | FR-07 |
| `GET` | `/api/studies/:studyId/responses` | pesquisador | Resultados individuais | FR-07 |
| `GET` | `/api/studies/:studyId/export/summary` | pesquisador | CSV agregado | FR-08 |
| `GET` | `/api/studies/:studyId/export/responses` | pesquisador | CSV individual | FR-08 |
| `GET` | `/api/studies/:studyId/export/workbook` | pesquisador | Planilha Excel com resumo, respostas e legenda | Complemento ao FR-08 |
| `GET` | `/api/public/studies/:slug` | público | Apresentação do estudo | FR-03 |
| `POST` | `/api/public/studies/:slug/responses` | público | Envia o questionário | FR-05, FR-06 |
| `GET` | `/api/health` | público | Verificação de disponibilidade | — |

## 2. Autenticação

O login devolve o cookie `session_token` (`HttpOnly`, `SameSite=Lax`, validade de 7 dias). O navegador o envia sozinho nas chamadas seguintes; não há cabeçalho `Authorization` nem token acessível ao JavaScript.

Rotas com acesso **pesquisador** respondem `401` sem uma sessão válida; se a requisição trouxe um cookie rejeitado, a resposta o expira. Um estudo que pertence a outro pesquisador responde `404`, como se não existisse.

Com `curl`, guarde e reenvie o cookie com `-c` e `-b`:

```sh
curl -c cookies.txt -H 'Content-Type: application/json' \
  -d '{"email":"ana@example.com","password":"senha-segura-1"}' \
  http://localhost:3000/api/auth/login

curl -b cookies.txt http://localhost:3000/api/studies
```

## 3. Erros

Toda falha tem o mesmo corpo:

```json
{
  "statusCode": 400,
  "error": "ValidationError",
  "message": "Os dados enviados são inválidos.",
  "code": "VALIDATION_ERROR",
  "details": [
    { "path": "title", "message": "O título deve ter ao menos 3 caracteres." }
  ],
  "path": "/api/studies",
  "method": "POST",
  "timestamp": "2026-12-08T16:47:58.004Z"
}
```

- `message` está em português e pode ser exibida ao usuário.
- `code` é estável: decida o comportamento da tela por ele, não pelo texto.
- `details` só aparece em erros de validação, com um item por problema encontrado; um mesmo campo pode aparecer mais de uma vez. `path` vazio indica um problema do corpo inteiro (por exemplo, uma propriedade desconhecida).

| Status | `code` | Quando |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Corpo ou parâmetro de rota fora do DTO |
| 400 | `INVALID_JSON` | O corpo não é um JSON válido |
| 400 | `INVALID_SUS_ANSWERS` | As marcações não são dez inteiros de 1 a 5 |
| 401 | `UNAUTHORIZED` | Sessão ausente, inválida ou expirada |
| 401 | `INVALID_CREDENTIALS` | E-mail ou senha incorretos |
| 403 | `CROSS_SITE_REQUEST` | Requisição que altera dados, disparada por uma página de outro site |
| 404 | `NOT_FOUND` | Recurso inexistente ou de outro pesquisador |
| 409 | `EMAIL_ALREADY_REGISTERED` | E-mail já cadastrado |
| 409 | `STUDY_NOT_EDITABLE` | Edição de estudo que não é rascunho |
| 409 | `INVALID_STUDY_TRANSITION` | Publicar o que não é rascunho; encerrar o que não está aberto |
| 409 | `STUDY_NOT_ACCEPTING_RESPONSES` | Envio para estudo encerrado |
| 413 | `PAYLOAD_TOO_LARGE` | Corpo maior que 64 KB |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | Corpo enviado sem `Content-Type: application/json` |
| 500 | `INTERNAL_ERROR` | Falha inesperada (detalhes só no log do servidor) |

No navegador, `src/services/api` acrescenta um código que não vem do servidor: `NETWORK_ERROR`, quando a API não pôde ser alcançada.

### Regras válidas para toda requisição

- **Corpo em JSON.** Rotas que recebem corpo exigem `Content-Type: application/json` e aceitam até 64 KB.
- **Propriedades desconhecidas são recusadas.** Enviar um campo que o DTO não declara é um erro de validação.
- **Mesma origem.** `POST` e `PATCH` disparados por páginas de outros sites são recusados com `403` (o servidor confere o cabeçalho `Sec-Fetch-Site`, que o navegador envia sozinho). Chamadas feitas pelo próprio front, por `curl` ou por outro servidor não são afetadas.
- **Sem cache.** Todas as respostas levam `Cache-Control: no-store`.

## 4. Autenticação e conta

DTOs: [`src/app/api/auth/dtos/auth.dto.ts`](../src/app/api/auth/dtos/auth.dto.ts)

### `POST /api/auth/register`

| Campo | Tipo | Regras |
| --- | --- | --- |
| `name` | texto | 2 a 120 caracteres |
| `email` | texto | e-mail válido; gravado em minúsculas |
| `password` | texto | 8 a 128 caracteres |

Resposta `201`: o pesquisador criado. **Não abre sessão**: chame o login em seguida.

```json
{
  "id": "285f2bd7-f47c-4bc2-8194-0e11c3fd46e3",
  "name": "Luiz Teste",
  "email": "luiz@example.com",
  "createdAt": "2026-12-08T16:47:36.062Z"
}
```

Erros: `400 VALIDATION_ERROR`, `409 EMAIL_ALREADY_REGISTERED`.

### `POST /api/auth/login`

Corpo: `{ "email": "...", "password": "..." }`.

Resposta `200`: o mesmo formato do cadastro, com o cabeçalho `Set-Cookie: session_token=…`.

Erros: `400 VALIDATION_ERROR`, `401 INVALID_CREDENTIALS` (a mesma resposta para e-mail desconhecido e senha errada).

### `POST /api/auth/logout`

Sem corpo. Resposta `204` e o cookie é expirado. Funciona mesmo sem sessão.

### `GET /api/auth/me`

Resposta `200`: o pesquisador autenticado. Erro: `401 UNAUTHORIZED`.

## 5. Estudos

DTOs: [`src/app/api/studies/dtos/study.dto.ts`](../src/app/api/studies/dtos/study.dto.ts)

O objeto **estudo** devolvido por todas as rotas desta seção:

```json
{
  "id": "f5327f20-d9ec-40bf-89f6-b73a48ad600b",
  "title": "Avaliação do Portal do Aluno",
  "systemName": "Portal do Aluno PUCPR",
  "description": "Estudo de usabilidade do portal acadêmico com alunos de pós-graduação.",
  "status": "OPEN",
  "publicSlug": "y5g5h4wtxv",
  "responseCount": 3,
  "publishedAt": "2026-12-08T16:47:58.263Z",
  "closedAt": null,
  "createdAt": "2026-12-08T16:47:58.020Z",
  "updatedAt": "2026-12-08T16:47:58.263Z"
}
```

| Campo | Observação |
| --- | --- |
| `status` | `DRAFT` (rascunho), `OPEN` (aberto) ou `CLOSED` (encerrado) |
| `publicSlug` | `null` no rascunho. O link do participante é `/s/<publicSlug>` |
| `responseCount` | Quantidade de respostas aceitas |
| datas | ISO 8601 em UTC; `publishedAt` e `closedAt` são `null` até acontecerem |

### `GET /api/studies`

Resposta `200`: `{ "data": [estudo, …], "total": 1 }`, do mais recente para o mais antigo.

### `POST /api/studies`

| Campo | Tipo | Regras |
| --- | --- | --- |
| `title` | texto | 3 a 160 caracteres |
| `systemName` | texto | 2 a 160 caracteres |
| `description` | texto | 10 a 2000 caracteres |

Resposta `201`: o estudo, com `status: "DRAFT"`. Erro: `400 VALIDATION_ERROR`.

### `GET /api/studies/:studyId`

Resposta `200`: o estudo. Erros: `400 VALIDATION_ERROR` (o identificador não é um UUID), `404 NOT_FOUND`.

### `PATCH /api/studies/:studyId`

Corpo: qualquer subconjunto de `title`, `systemName` e `description`, com ao menos um campo.

Resposta `200`: o estudo atualizado. Erros: `400 VALIDATION_ERROR`, `404 NOT_FOUND`, `409 STUDY_NOT_EDITABLE`.

### `POST /api/studies/:studyId/publish`

Sem corpo. Passa o estudo de `DRAFT` para `OPEN`, define `publicSlug` e `publishedAt`.

Resposta `200`: o estudo. Erros: `400 VALIDATION_ERROR` (o identificador não é um UUID), `404 NOT_FOUND`, `409 INVALID_STUDY_TRANSITION`.

### `POST /api/studies/:studyId/close`

Sem corpo. Passa o estudo de `OPEN` para `CLOSED` e define `closedAt`. As respostas coletadas são preservadas e novos envios passam a ser recusados.

Resposta `200`: o estudo. Erros: `400 VALIDATION_ERROR` (o identificador não é um UUID), `404 NOT_FOUND`, `409 INVALID_STUDY_TRANSITION`.

## 6. Resultados

Erros das rotas desta seção: `400 VALIDATION_ERROR` (o identificador não é um UUID) e `404 NOT_FOUND`.

### `GET /api/studies/:studyId/results`

DTO: [`results/dtos/results.dto.ts`](../src/app/api/studies/%5BstudyId%5D/results/dtos/results.dto.ts)

Resposta `200`:

```json
{ "total": 3, "mean": 50, "min": 0, "max": 100 }
```

- Os escores são **pontos SUS de 0 a 100**, em passos de 2,5. Não são porcentagem.
- `mean` já vem arredondada para duas casas decimais. Exiba sempre com duas casas (`50,00`).
- Sem respostas: `{ "total": 0, "mean": null, "min": null, "max": null }`. Mostre as três métricas como indisponíveis.

### `GET /api/studies/:studyId/responses`

DTO: [`responses/dtos/response.dto.ts`](../src/app/api/studies/%5BstudyId%5D/responses/dtos/response.dto.ts)

Resposta `200`, da mais antiga para a mais recente:

```json
{
  "data": [
    {
      "code": "CJ3507WF",
      "answers": [1, 5, 1, 5, 1, 5, 1, 5, 1, 5],
      "score": 0,
      "createdAt": "2026-12-08T16:47:58.381Z"
    }
  ],
  "total": 1
}
```

`answers` traz as dez marcações na ordem do questionário (`answers[0]` é a afirmação 1). Não são pedidos identificadores pessoais do participante; a resposta é identificada por `code`.

### Exportação em CSV

| Rota | Arquivo | Conteúdo |
| --- | --- | --- |
| `GET /api/studies/:studyId/export/responses` | `sus-<publicSlug>-respostas.csv` | Uma linha por resposta |
| `GET /api/studies/:studyId/export/summary` | `sus-<publicSlug>-resumo.csv` | Uma linha com as métricas |

Em um rascunho, que ainda não tem link, o nome do arquivo usa o identificador do estudo no lugar de `publicSlug`.

Resposta `200` com `Content-Type: text/csv; charset=utf-8` e `Content-Disposition: attachment`. Separador vírgula, ponto como separador decimal, quebras de linha CRLF.

```csv
codigo,q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,escore
CJ3507WF,1,5,1,5,1,5,1,5,1,5,0
V7NRDF7D,3,3,3,3,3,3,3,3,3,3,50
VYMMCPAW,5,1,5,1,5,1,5,1,5,1,100
```

```csv
total,media,minimo,maximo
3,50.00,0,100
```

Sem respostas, o arquivo agregado traz `0,,,`. No front, use as URLs como `href` de um `<a download>`: o navegador envia o cookie e salva o arquivo.

### Exportação em Excel

`GET /api/studies/:studyId/export/workbook` gera `sus-<publicSlug>-resultados.xlsx` (usa o identificador se o estudo ainda for rascunho). Requer a mesma sessão e autorização das outras exportações.

A planilha contém as abas **Dashboard**, **Respostas** e **Legenda**. A aba de respostas traz número, código, dez marcações e escore; os percentuais do Dashboard representam a frequência de respostas por faixa. Os escores continuam em pontos SUS.

Resposta `200` com `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` e `Content-Disposition: attachment`. O arquivo é gerado em memória, sem receber planilhas do participante.

## 7. Participante

Estas rotas não exigem sessão. Elas expõem só a apresentação do estudo e o recebimento da resposta.

### `GET /api/public/studies/:slug`

DTO: [`dtos/public-study.dto.ts`](../src/app/api/public/studies/%5Bslug%5D/dtos/public-study.dto.ts)

Resposta `200`:

```json
{
  "title": "Avaliação do Portal do Aluno",
  "systemName": "Portal do Aluno PUCPR",
  "description": "Estudo de usabilidade do portal acadêmico com alunos de pós-graduação.",
  "status": "OPEN"
}
```

`status` é `OPEN` ou `CLOSED`. Rascunhos, links desconhecidos e links malformados respondem `404 NOT_FOUND`.

### `POST /api/public/studies/:slug/responses`

DTO: [`responses/dtos/submit-response.dto.ts`](../src/app/api/public/studies/%5Bslug%5D/responses/dtos/submit-response.dto.ts)

| Campo | Tipo | Regras |
| --- | --- | --- |
| `submissionId` | UUID | O cliente da aplicação gera um UUID versão 4 **uma vez por tentativa**, com `createUuid()` de `src/lib/utils/uuid.ts` |
| `answers` | lista | Exatamente dez inteiros de 1 a 5, na ordem das afirmações |

```json
{
  "submissionId": "11111111-1111-4111-8111-111111111111",
  "answers": [5, 4, 2, 1, 2, 3, 2, 4, 5, 2]
}
```

| Status | Significado |
| --- | --- |
| `201` | Resposta gravada |
| `200` | Esse `submissionId` já tinha sido gravado: devolve o mesmo comprovante, mesmo que o estudo tenha sido encerrado depois |

```json
{ "code": "ZN7GFCJE", "createdAt": "2026-12-08T16:48:17.181Z" }
```

O escore é calculado no servidor e **não é devolvido ao participante**; ele aparece apenas na área do pesquisador.

**Reenvio seguro.** Se a rede falhar, repita a chamada com o mesmo `submissionId`. Tentativas repetidas ou simultâneas produzem um único registro, e vale o primeiro conteúdo gravado: um reenvio com outras marcações devolve o comprovante do registro original e não o altera.

**Encerramento simultâneo.** A gravação bloqueia a linha do estudo e confere novamente se ele está aberto dentro da mesma transação. Se a gravação obtiver o bloqueio primeiro, ela termina antes do encerramento. Se o encerramento obtiver primeiro, a tentativa nova recebe `409`. Essa ordem é definida pelo banco, não pelo instante do clique. Reenvios já gravados continuam devolvendo o recibo original.

**Fora de HTTPS.** `crypto.randomUUID()` só existe em contexto seguro (HTTPS ou `localhost`). `createUuid()` cobre o caso de um participante que abre o link por HTTP simples, como um celular apontado para a máquina de desenvolvimento.

**Validação das marcações.** O conteúdo de `answers` é validado pelo núcleo SUS (`src/domain/sus.mts`) sem conversão de tipos: `"3"` no lugar de `3` é recusado, e a mensagem aponta o item (`O item 10 exige um número inteiro de 1 a 5.`).

Erros: `400 VALIDATION_ERROR`, `400 INVALID_SUS_ANSWERS`, `404 NOT_FOUND`, `409 STUDY_NOT_ACCEPTING_RESPONSES`.

## 8. Verificação de disponibilidade

### `GET /api/health`

Resposta `200`: `{ "status": "ok", "timestamp": "2026-12-08T16:47:25.840Z" }`.

## 9. Casos de verificação

Os quatro casos da seção 4 de [REQUISITOS.md](./REQUISITOS.md), enviados para um estudo aberto:

| `answers` | Escore gravado |
| --- | --- |
| `[1, 5, 1, 5, 1, 5, 1, 5, 1, 5]` | 0 |
| `[3, 3, 3, 3, 3, 3, 3, 3, 3, 3]` | 50 |
| `[5, 4, 2, 1, 2, 3, 2, 4, 5, 2]` | 55 |
| `[5, 1, 5, 1, 5, 1, 5, 1, 5, 1]` | 100 |

Com os escores 0, 50 e 100, `GET …/results` devolve `{ "total": 3, "mean": 50, "min": 0, "max": 100 }`.
