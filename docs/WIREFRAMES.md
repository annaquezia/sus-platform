# SUS Platform — Wireframes e consumo da API

Este documento registra a estrutura inicial das telas e mostra **quais rotas da API são consumidas e por qual hook**. Os desenhos ajudam a entender o fluxo; a aparência atual pode ser consultada na aplicação.

A interface já foi implementada sobre essa estrutura. Foram mantidos os hooks e acrescentados o painel visual, a exportação em Excel e os recursos de acessibilidade.

- Contrato completo de cada rota: [API.md](./API.md)
- Organização do código: [ARQUITETURA.md](./ARQUITETURA.md)
- Requisitos citados (FR, NFR, BR): [REQUISITOS.md](./REQUISITOS.md)

Nos wireframes, cada círculo numerado marca o ponto da tela que dispara uma chamada. A tabela logo abaixo da imagem traz a rota e o hook correspondentes.

## 1. Mapa das telas

```mermaid
flowchart LR
  home["/ <br/>Página inicial"]
  login["/login<br/>Entrar"]
  register["/register<br/>Criar conta"]
  studies["/studies<br/>Lista de estudos"]
  novo["/studies/new<br/>Novo estudo"]
  detail["/studies/:studyId<br/>Estudo"]
  results["/studies/:studyId/results<br/>Resultados"]
  participant["/s/:slug<br/>Questionário"]

  home --> login
  home --> register
  register -- "conta criada" --> studies
  login -- "sessão aberta" --> studies
  studies --> novo
  novo -- "rascunho salvo" --> detail
  studies --> detail
  detail --> results
  results --> detail
  detail -. "link público" .-> participant
```

| Área | Telas | Quem acessa |
| --- | --- | --- |
| Pública | `/`, `/login`, `/register` | Qualquer visitante |
| Participante | `/s/:slug` | Quem recebe o link do estudo, sem conta |
| Pesquisador | `/studies/**` | Somente com sessão; sem ela, o `proxy.ts` leva ao login |

## 2. Como uma tela consome a API

Toda tela segue a mesma cadeia. Componentes nunca chamam `fetch`.

```
componente  →  hook (src/hooks)  →  serviço (src/services/api)  →  /api/*
```

**Leitura**, com os estados que toda tela precisa tratar:

```tsx
"use client";

import { useStudies } from "@/hooks/queries";
import { errorMessage } from "@/services/api";

export function StudiesContent() {
  const studies = useStudies(); // GET /api/studies

  // Sem dados ainda: carregando ou erro.
  if (!studies.data) {
    return studies.isError ? (
      <p role="alert">{errorMessage(studies.error)}</p>
    ) : (
      <p>Carregando…</p>
    );
  }

  return (
    <ul>
      {studies.data.data.map((study) => (
        <li key={study.id}>{study.title}</li>
      ))}
    </ul>
  );
}
```

**Escrita**, com erro geral e erro por campo:

```tsx
const createStudy = useCreateStudy(); // POST /api/studies

createStudy.mutate(values, {
  onSuccess: (study) => router.push(`/studies/${study.id}`),
});

// createStudy.isPending                  → desabilitar o botão
// errorMessage(createStudy.error)        → mensagem pronta, em português
// fieldError(createStudy.error, "title") → mensagem daquele campo, se houver
```

O que já vem pronto:

| Precisa de | Use | Onde |
| --- | --- | --- |
| Tipos dos dados (`Study`, `StudyResults`, …) | `import type { Study } from "@/types/studies"` | `src/types` |
| Buscar dados | hooks `use…` de `@/hooks/queries` | `src/hooks/queries` |
| Enviar dados | hooks `use…` de `@/hooks/mutations` | `src/hooks/mutations` |
| Mensagem de erro | `errorMessage(erro)` e `fieldError(erro, "campo")` | `src/services/api` |
| Decidir pela causa do erro | `erro instanceof ApiRequestError && erro.code` (lista em [API.md](./API.md#3-erros), mais `NETWORK_ERROR` quando a API não responde) | `src/services/api` |
| Formatar escore, média e data | `formatScore`, `formatMean`, `formatDateTime` | `src/lib/utils/format.ts` |
| Texto das dez afirmações e da escala | `SUS_STATEMENTS`, `SUS_SCALE` | `src/lib/config/sus-questionnaire.ts` |

Depois de uma escrita, os hooks já atualizam o cache: a lista e o detalhe do estudo refletem a mudança sem recarregar a página.

## 3. Telas

### 3.1 Página inicial — `/`

![Wireframe da página inicial](./wireframes/01-home.svg)

- **Arquivos:** `src/app/(public)/page.tsx` → `src/components/home/home-content.tsx`
- **API:** nenhuma. Tela estática, com os dois caminhos de entrada.

### 3.2 Entrar — `/login`

![Wireframe da tela de login](./wireframes/02-login.svg)

- **Arquivos:** `src/app/(public)/login/page.tsx` → `src/components/auth/login-form.tsx`

| # | Quando | Rota | Hook |
| --- | --- | --- | --- |
| 1 | Envio do formulário | `POST /api/auth/login` | `useLogin()` |

- **Sucesso:** a API grava o cookie de sessão e a tela navega para `/studies`, ou para o endereço em `?redirect=` quando ele aponta para a área do pesquisador.
- **Erro:** `INVALID_CREDENTIALS` → exibir a mensagem acima do formulário. A resposta é a mesma para e-mail desconhecido e senha errada: não indique qual dos dois falhou.
- **Erros por campo:** `email` e `password`, quando o formulário é enviado incompleto.
- Com `?registered=1` na URL, a tela mostra “Conta criada. Entre com seu e-mail e sua senha.” (veja o cadastro).
- Um pesquisador já autenticado que abre esta tela é levado direto a `/studies`.

### 3.3 Criar conta — `/register`

![Wireframe da tela de cadastro](./wireframes/03-register.svg)

- **Arquivos:** `src/app/(public)/register/page.tsx` → `src/components/auth/register-form.tsx`

| # | Quando | Rota | Hook |
| --- | --- | --- | --- |
| 1 | Envio do formulário | `POST /api/auth/register` | `useRegister()` |
| 2 | Logo após o cadastro dar certo | `POST /api/auth/login` | `useLogin()` |

- O cadastro não abre sessão sozinho; por isso a tela chama o login em seguida, com os mesmos dados.
- Se a conta for criada e esse login automático falhar, a tela leva a `/login?registered=1`: tentar o cadastro de novo acusaria e-mail já cadastrado.
- **Erros por campo:** `name`, `email`, `password` (`fieldError(erro, "email")`).
- **Erro geral:** `EMAIL_ALREADY_REGISTERED`.

### 3.4 Lista de estudos — `/studies`

![Wireframe da lista de estudos](./wireframes/04-studies.svg)

- **Arquivos:** `src/app/(researcher)/studies/page.tsx` → `src/components/studies/studies-content.tsx`
- **Barra superior** (todas as telas do pesquisador): `src/components/layout/researcher-shell.tsx` e `researcher-menu.tsx`

| # | Quando | Rota | Hook |
| --- | --- | --- | --- |
| 1 | Ao abrir a tela | `GET /api/studies` | `useStudies()` |
| 2 | Clique em “Novo estudo” | navegação para `/studies/new` | — |
| 3 | Ao abrir qualquer tela do pesquisador | `GET /api/auth/me` | `useMe()` |
| 4 | Clique em “Sair” | `POST /api/auth/logout` | `useLogout()` |

- **Cada item** mostra título (link para o estudo), sistema avaliado, situação e quantidade de respostas (`responseCount`).
- **Situação:** `DRAFT` → Rascunho, `OPEN` → Aberto, `CLOSED` → Encerrado. Sempre por extenso, nunca só por cor.
- **Estados:** carregando; lista vazia com convite para criar o primeiro estudo; erro.
- **Sair:** depois do logout, navegue com `window.location.assign("/")` para descartar os dados da sessão.

### 3.5 Novo estudo — `/studies/new`

![Wireframe da criação de estudo](./wireframes/05-study-new.svg)

- **Arquivos:** `src/app/(researcher)/studies/new/page.tsx` → `src/components/studies/new-study-content.tsx` e `study-form.tsx`

| # | Quando | Rota | Hook |
| --- | --- | --- | --- |
| 1 | Envio do formulário | `POST /api/studies` | `useCreateStudy()` |

- **Campos (FR-01):** título, sistema avaliado e descrição. A descrição é o texto que o participante lê antes de responder.
- **Sucesso:** o estudo nasce como rascunho e a tela navega para `/studies/:studyId`.
- **Erros por campo:** `title`, `systemName`, `description`.

### 3.6 Estudo — `/studies/:studyId`

A mesma rota mostra duas composições, conforme a situação do estudo.

- **Arquivos:** `src/app/(researcher)/studies/[studyId]/page.tsx` → `src/components/studies/study-detail-content.tsx`

#### Rascunho

![Wireframe do estudo em rascunho](./wireframes/06a-study-draft.svg)

| # | Quando | Rota | Hook |
| --- | --- | --- | --- |
| 1 | Ao abrir a tela | `GET /api/studies/:studyId` | `useStudy(studyId)` |
| 2 | “Salvar alterações” | `PATCH /api/studies/:studyId` | `useUpdateStudy(studyId)` |
| 3 | “Publicar estudo” | `POST /api/studies/:studyId/publish` | `usePublishStudy(studyId)` |

- O formulário é o mesmo da criação, preenchido com os dados atuais.
- Avise que publicar é definitivo: depois disso o estudo não pode mais ser editado (`STUDY_NOT_EDITABLE`).
- **Alterações não salvas bloqueiam a publicação.** Publicar envia o que está gravado, não o que está digitado. Enquanto houver edição pendente, o botão fica desabilitado e a tela explica: “Há alterações não salvas. Salve o rascunho antes de publicar.”

#### Publicado (aberto ou encerrado)

![Wireframe do estudo publicado](./wireframes/06b-study-published.svg)

| # | Quando | Rota | Hook |
| --- | --- | --- | --- |
| 1 | Ao abrir a tela | `GET /api/studies/:studyId` | `useStudy(studyId)` |
| 2 | “Encerrar coleta”, após confirmação | `POST /api/studies/:studyId/close` | `useCloseStudy(studyId)` |

- **Link público (FR-02):** montado no front a partir de `publicSlug`: `<origem>/s/<publicSlug>`. “Copiar link” usa a área de transferência e confirma com uma mensagem; não chama a API. Se o navegador negar a cópia (fora de HTTPS, por exemplo), a tela mostra o endereço completo para cópia manual.
- **Encerrar** pede confirmação: bloqueia novos envios e preserva os resultados.
- **Encerrado:** some o botão de encerrar e aparece o aviso de coleta encerrada; o link continua visível.
- “Ver resultados” leva a `/studies/:studyId/results` e mostra a contagem de respostas.

### 3.7 Resultados — `/studies/:studyId/results`

![Wireframe dos resultados do estudo](./wireframes/07-results.svg)

- **Arquivos:** `src/app/(researcher)/studies/[studyId]/results/page.tsx` → `src/components/results/study-results-content.tsx`, `results-summary.tsx` e `responses-table.tsx`

| # | Quando | Rota | Hook |
| --- | --- | --- | --- |
| 1 | Ao abrir a tela | `GET /api/studies/:studyId` | `useStudy(studyId)` |
| 2 | Ao abrir a tela | `GET /api/studies/:studyId/results` | `useStudyResults(studyId)` |
| 3 | Ao abrir a tela | `GET /api/studies/:studyId/responses` | `useStudyResponses(studyId)` |
| 4 | “Baixar resumo (CSV)” | `GET /api/studies/:studyId/export/summary` | link `exportUrls.summary(studyId)` |
| 5 | “Baixar respostas (CSV)” | `GET /api/studies/:studyId/export/responses` | link `exportUrls.responses(studyId)` |

- **Resumo (FR-07):** total de respostas, escore médio, mínimo e máximo.
- **Média sempre com duas casas decimais** (`formatMean`): `50,00` (BR-05).
- **Escores são pontos SUS de 0 a 100, não porcentagem** (BR-04): não use o símbolo `%`.
- **Sem respostas:** total `0` e as três métricas como “Indisponível”; a tabela dá lugar a um aviso.
- **Tabela (FR-07):** código do envio, as dez marcações (Q1 a Q10) e o escore. Em telas estreitas, a tabela rola dentro da própria caixa.
- **CSV (FR-08):** os dois botões são links comuns (`<a href download>`); o navegador envia a sessão e salva o arquivo. O arquivo é gerado no momento do clique, pelos mesmos cálculos do painel.
- **Atualização:** resumo e tabela são recarregados quando o pesquisador volta à aba. Se uma atualização falhar, a tela mantém os dados que já tinha e avisa que eles podem estar desatualizados.

### 3.8 Página do participante — `/s/:slug`

![Wireframe da página do participante com o questionário](./wireframes/08a-participant.svg)

- **Arquivos:** `src/app/(public)/s/[slug]/page.tsx` → `src/components/participant/participant-content.tsx`, `participation-instructions.tsx`, `sus-questionnaire.tsx` e `submission-receipt.tsx`

| # | Quando | Rota | Hook |
| --- | --- | --- | --- |
| 1 | Ao abrir a tela | `GET /api/public/studies/:slug` | `usePublicStudy(slug)` |
| 2 | “Enviar respostas” | `POST /api/public/studies/:slug/responses` | `useSubmitResponse(slug)` |

- **Sem login.** O participante não tem conta e a tela não pede nome, e-mail ou documento (NFR-05).
- **Apresentação (FR-03):** título, sistema avaliado e descrição do estudo, seguidos do texto padrão de participação. O texto padrão é fixo e igual para todos os estudos.
- **Questionário (FR-04):** as dez afirmações na ordem do instrumento, cinco opções por item, rótulos nos extremos (“Discordo fortemente” e “Concordo fortemente”) e **nenhuma opção pré-selecionada**.
- **Envio (FR-05):** o corpo leva `submissionId` e `answers` (dez números, na ordem das afirmações).
  - `submissionId` é gerado uma vez por tentativa com `createUuid()` (`src/lib/utils/uuid.ts`) e **reutilizado em cada reenvio**. Assim, repetir o envio depois de uma falha de rede não duplica a resposta. Para o servidor, vale o primeiro conteúdo gravado com aquele identificador.
- **Validação na tela:** se faltar resposta, mostre o resumo de erros, marque as afirmações pendentes e leve o foco ao resumo. Cada item do resumo é um link para a primeira opção da afirmação.
- **Falha ao recarregar o estudo** não desmonta o questionário: as respostas já marcadas ficam na tela.
- **Erros da API:** `INVALID_SUS_ANSWERS` (a mensagem aponta o item), `STUDY_NOT_ACCEPTING_RESPONSES` (o estudo foi encerrado durante o preenchimento) e `NOT_FOUND` (link inválido).

#### Depois do envio e estudo encerrado

![Wireframe dos estados finais da página do participante](./wireframes/08b-participant-states.svg)

- **Confirmação (FR-05):** aparece no lugar das orientações e do questionário, com o código do envio (`code`); só a apresentação do estudo continua visível. O escore **não** é mostrado ao participante.
- **Estudo encerrado:** quando `status` é `CLOSED`, a apresentação continua visível e o questionário dá lugar ao aviso.
- **Link inválido:** mensagem “Estudo não encontrado. Confira o link que você recebeu.”

**Acessibilidade (NFR-03).** Os wireframes já seguem estes pontos; preserve-os no visual final:

- cada afirmação é um `fieldset` com `legend`, e as opções são botões de rádio nativos (setas do teclado mudam a opção, `Tab` vai para a próxima afirmação);
- o foco é sempre visível;
- o resumo de erros usa `role="alert"` e recebe o foco; ele registra o que faltava no momento do envio e não muda a cada resposta, para não ser anunciado repetidamente;
- cada afirmação pendente fica ligada à sua mensagem, que some assim que ela é respondida;
- a confirmação recebe o foco e é anunciada pelo leitor de tela.

**Telas pequenas (NFR-04).** Nenhuma tela gera rolagem horizontal em 320 px nem em 1.280 px de largura. Botões, campos e opções do questionário têm ao menos 44 px de altura; os links de texto ainda não.

## 4. Referência rápida: rota → hook → tela

| Rota | Hook ou função | Tela |
| --- | --- | --- |
| `POST /api/auth/register` | `useRegister()` | Criar conta |
| `POST /api/auth/login` | `useLogin()` | Entrar, Criar conta |
| `POST /api/auth/logout` | `useLogout()` | Barra do pesquisador |
| `GET /api/auth/me` | `useMe()` | Barra do pesquisador |
| `GET /api/studies` | `useStudies()` | Lista de estudos |
| `POST /api/studies` | `useCreateStudy()` | Novo estudo |
| `GET /api/studies/:studyId` | `useStudy(studyId)` | Estudo, Resultados |
| `PATCH /api/studies/:studyId` | `useUpdateStudy(studyId)` | Estudo (rascunho) |
| `POST /api/studies/:studyId/publish` | `usePublishStudy(studyId)` | Estudo (rascunho) |
| `POST /api/studies/:studyId/close` | `useCloseStudy(studyId)` | Estudo (aberto) |
| `GET /api/studies/:studyId/results` | `useStudyResults(studyId)` | Resultados |
| `GET /api/studies/:studyId/responses` | `useStudyResponses(studyId)` | Resultados |
| `GET /api/studies/:studyId/export/summary` | `exportUrls.summary(studyId)` | Resultados |
| `GET /api/studies/:studyId/export/responses` | `exportUrls.responses(studyId)` | Resultados |
| `GET /api/public/studies/:slug` | `usePublicStudy(slug)` | Página do participante |
| `POST /api/public/studies/:slug/responses` | `useSubmitResponse(slug)` | Página do participante |

## 5. Ao redesenhar uma tela

1. Mantenha o arquivo `page.tsx` como está: ele só monta o componente da tela.
2. Troque o JSX e as classes do componente da tela à vontade (`*-content.tsx`; em login e cadastro, `login-form.tsx` e `register-form.tsx`); preserve as chamadas aos hooks.
3. Trate sempre os estados de uma leitura: carregando, erro e vazio. Decida pelos dados (`!consulta.data`), não por `isError`: uma atualização que falha em segundo plano não pode tirar da tela o que o usuário está preenchendo.
4. Mostre `errorMessage(erro)` em erros gerais e `fieldError(erro, "campo")` junto de cada campo.
5. Preserve as mensagens de carregamento, erro, confirmação e encerramento ao alterar o visual.
6. Tokens de cor e tipografia entram em `src/app/globals.css`, com `@theme`.

## 6. Estado atual

- As afirmações e a escala estão centralizadas em `src/lib/config/sus-questionnaire.ts`; a fonte e as ajudas estão descritas na [metodologia](./METODOLOGIA_SUS.md).
- A identidade visual está implementada, incluindo a paleta alternativa e o ajuste de texto.
- O painel exporta CSV e Excel e permite atualizar os resultados. A API completa está em [API.md](./API.md).
- As conferências e as pendências da entrega estão em [Verificação](./VERIFICACAO.md).
