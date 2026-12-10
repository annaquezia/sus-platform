# Módulo `auth`

## Propósito

Contas de pesquisador e sessões. É o que mantém o painel e as exportações dentro da área do pesquisador (NFR-05).

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| `usecases/` | `RegisterResearcherUseCase`, `LoginUseCase`, `LogoutUseCase`, `ValidateSessionUseCase` |
| `ports/` | `IResearchersRepository`, `ISessionsRepository`, `IPasswordHasher`, `ITokenGenerator` |
| `repositories/` | Implementações Drizzle dos dois repositórios |
| `services/` | `ScryptPasswordHasher`, `Sha256TokenGenerator` |
| `auth.module.ts` | Raiz de composição (`getAuthModule()`) |

## Rotas

| Método | Rota | Caso de uso |
| --- | --- | --- |
| `POST` | `/api/auth/register` | `RegisterResearcherUseCase` |
| `POST` | `/api/auth/login` | `LoginUseCase` |
| `POST` | `/api/auth/logout` | `LogoutUseCase` |
| `GET` | `/api/auth/me` | — (o pesquisador vem do `withAuth`) |

DTOs em `src/app/api/auth/dtos/auth.dto.ts`. O middleware `withAuth` usa `ValidateSessionUseCase` em toda rota da área do pesquisador.

## Login

```mermaid
sequenceDiagram
  participant B as Navegador
  participant R as login/route.ts
  participant U as LoginUseCase
  participant D as PostgreSQL

  B->>R: POST /api/auth/login { email, password }
  R->>U: execute(dto)
  U->>D: pesquisador por e-mail
  U->>U: scrypt.verify(senha, hash)
  U->>D: apaga sessões expiradas do pesquisador
  U->>U: gera token aleatório de 256 bits
  U->>D: INSERT sessions (SHA-256 do token, validade)
  U-->>R: { researcher, token, expiresAt }
  R-->>B: 200 + Set-Cookie session_token (HttpOnly, SameSite=Lax)
```

## Regras

- A senha é guardada com scrypt e sal por conta; os parâmetros viajam dentro do hash.
- O banco guarda só o SHA-256 do token de sessão; o valor do cookie não é recuperável a partir da tabela.
- E-mail desconhecido e senha errada produzem a mesma resposta (`INVALID_CREDENTIALS`). O e-mail desconhecido também passa por uma verificação de hash, para reduzir diferenças de tempo entre os casos.
- O e-mail é único. A verificação e a inserção acontecem em um único comando (`ON CONFLICT DO NOTHING`).
- Sessão expirada é apagada na primeira validação que a encontra e, para o pesquisador que entra, a cada novo login.

## Configuração

| Variável | Padrão | Uso |
| --- | --- | --- |
| `SESSION_TTL_HOURS` | `168` | Validade da sessão, em horas |
