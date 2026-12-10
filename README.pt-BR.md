# SUS Platform

![Status: desenvolvimento concluído](https://img.shields.io/badge/status-conclu%C3%ADdo-green)
![Next.js](https://img.shields.io/badge/Next.js-black?logo=next.js)
![React](https://img.shields.io/badge/React-20232A?logo=react)
![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-green)

[Acessar a demonstração](https://sus-platform.vercel.app/) · [Read in English](README.md)

## Sobre o projeto

A **SUS Platform** é uma aplicação web para conduzir estudos de usabilidade com a **System Usability Scale (SUS)**. O projeto foi desenvolvido em 2026 para a disciplina de Interação Humano-Computador (IHC) do mestrado da Pontifícia Universidade Católica do Paraná (PUCPR).

O desenvolvimento da entrega acadêmica foi concluído. A plataforma reúne a criação de estudos, a coleta de respostas, o cálculo dos escores e a exportação dos resultados. A demonstração está publicada no Vercel e usa um banco PostgreSQL no Neon, separado do ambiente local. No ambiente publicado, foram conferidos o cadastro, a publicação de um estudo, o envio de 100 respostas fictícias e a exportação em CSV e Excel.

## Funcionalidades

| Área | O que a plataforma oferece |
| --- | --- |
| Gestão de estudos | Criar uma conta de pesquisador, entrar na área restrita, criar e editar rascunhos, filtrar estudos por situação, publicar um link compartilhável e encerrar a coleta. |
| Questionário público | Ler as orientações, confirmar que leu e concorda com elas e responder às dez afirmações da SUS. Cada item inclui cinco opções rotuladas e uma explicação. O formulário indica as pendências e pede confirmação antes de registrar o envio. |
| Privacidade dos participantes | O questionário não solicita nome, e-mail ou documento. A equipe de pesquisa consulta as respostas individuais por código. Após o envio, a pessoa participante recebe uma confirmação e o código do envio. |
| Painel de resultados | Consultar o total de respostas, a média, o menor e o maior escore, a distribuição dos escores e a análise por afirmação. As respostas individuais são numeradas e permitem consultar o código original do envio. |
| Exportação de dados | Baixar CSVs separados para o resumo e as respostas individuais ou uma planilha Excel formatada com as abas **Dashboard**, **Respostas** e **Legenda**. |

Estudos publicados aceitam respostas enquanto a coleta está em aberto. O encerramento bloqueia novos envios e preserva os resultados para consulta pela equipe de pesquisa. Se uma tentativa já registrada for reenviada, a plataforma recupera o código original do envio.

## Como funciona a escala SUS

John Brooke desenvolveu a SUS para medir a **usabilidade percebida**. Depois de usar o sistema avaliado, cada participante responde a dez afirmações em uma escala de cinco pontos. A aplicação converte as marcações em um escore de **0 a 100 pontos SUS**.

Os dez itens seguem a versão brasileira de Lourenço, Carmona e Lopes (2022). Os extremos são **1 — Discordo fortemente** e **5 — Concordo fortemente**. As ajudas opcionais foram escritas pela equipe; a validação publicada da tradução não abrange essas explicações. Veja a [metodologia adotada](docs/METODOLOGIA_SUS.md).

O painel usa **68 pontos como referência histórica de comparação**. A página **Sobre a escala SUS**, dentro da área do pesquisador, apresenta as dez afirmações, o método de cálculo e as faixas de interpretação. Para calcular o escore, subtraia 1 da resposta nos itens ímpares e subtraia a resposta de 5 nos itens pares. Some as dez contribuições e multiplique por 2,5. Por exemplo, marcar 5 em todos os itens resulta em **50 pontos SUS**.

## Acessibilidade

O projeto adota a [WCAG 2.2](https://www.w3.org/TR/WCAG22/) como referência de acessibilidade. A página inicial explica como os recursos abaixo se relacionam com critérios específicos:

- **VLibras** oferece tradução automática de textos para a Língua Brasileira de Sinais, sob demanda.
- **Cores acessíveis** ativa uma paleta alternativa em azul e âmbar. Os estados e as escolhas do questionário também são identificados em texto.
- **Ajuste do tamanho do texto** permite ampliar a leitura de 100% a 200%. O navegador guarda as preferências de tamanho e cor.
- **Navegação por teclado e leitor de tela** conta com o atalho **Ir para o conteúdo**, foco visível, títulos em ordem hierárquica, opções rotuladas e avisos de respostas pendentes.

As verificações de teclado, contraste e ampliação estão registradas em [Verificação da entrega](docs/VERIFICACAO.md). A equipe também experimentou a navegação com leitor de tela e o recurso de Libras.

## Tecnologias

- **Aplicação:** Next.js, React, TypeScript e Tailwind CSS.
- **Dados e validação:** PostgreSQL, Drizzle ORM, Zod e TanStack Query.
- **Exportação em Excel:** ExcelJS.
- **Qualidade do código:** Biome e o executor de testes do Node.js.

## Como executar localmente

Use **Node.js 22.18 ou superior** (24 recomendado) e **Docker com Compose** para o PostgreSQL local. Na raiz do repositório, execute:

```sh
npm ci
cp .env.example .env.local
npm run db:up
npm run db:migrate
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000). Se a porta 5432 estiver ocupada, defina `POSTGRES_PORT` ao iniciar o Docker Compose e ajuste a porta de `DATABASE_URL` em `.env.local`. Se o projeto já estiver configurado, use o arquivo `.env.local` existente.

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento. |
| `npm run build` / `npm start` | Gera e executa a versão de produção. |
| `npm run demo:sus` | Cria um estudo de simulação com 100 respostas pela API local. Veja o [roteiro de demonstração](docs/DEMONSTRACAO.md). |
| `npm test` | Executa os testes automatizados, incluindo os casos de cálculo da SUS. |
| `npm run typecheck` | Verifica os tipos TypeScript. |
| `npm run check:ci` | Verifica a formatação e as regras de lint. |
| `npm run db:up` / `npm run db:down` | Inicia ou encerra o PostgreSQL local. |
| `npm run db:migrate` | Aplica as migrações pendentes do banco de dados. |

## Documentação

| Documento | Conteúdo |
| --- | --- |
| [Requisitos](docs/REQUISITOS.md) | Requisitos funcionais e não funcionais e regras de pontuação. |
| [Arquitetura](docs/ARQUITETURA.md) | Camadas do projeto, estrutura de pastas e modelo de dados. |
| [API](docs/API.md) | Rotas e contratos da API. |
| [Wireframes](docs/WIREFRAMES.md) | Registro da estrutura inicial das telas e do consumo da API. |
| [Cálculo SUS](docs/CALCULO_SUS.md) | Validação das respostas, cálculo do escore e casos de teste. |
| [Metodologia SUS](docs/METODOLOGIA_SUS.md) | Versão, escala, ajudas e limites da interpretação. |
| [Demonstração](docs/DEMONSTRACAO.md) | Preparação dos 100 envios sintéticos e roteiro de apresentação. |
| [Verificação](docs/VERIFICACAO.md) | Resultados dos testes e registro da revisão de dependências. |

## Equipe

- Anna Quézia dos Santos
- Helton Tessari Brandão
- Luiz Fernando Brasão da Fonseca Martins

## Referências

- BROOKE, J. *SUS: A “quick and dirty” usability scale*. In: *Usability Evaluation in Industry*. Taylor & Francis, 1996. p. 189–194.
- LOURENÇO, D. F.; CARMONA, E. V.; LOPES, M. H. B. M. [Tradução e adaptação transcultural da System Usability Scale para o português do Brasil](https://doi.org/10.5294/aqui.2022.22.2.8). *Aquichan*, v. 22, n. 2, e2228, 2022.
- BANGOR, A.; KORTUM, P. T.; MILLER, J. T. [An empirical evaluation of the System Usability Scale](https://doi.org/10.1080/10447310802205776). *International Journal of Human–Computer Interaction*, v. 24, n. 6, p. 574–594, 2008.
- LEWIS, J. R. [The System Usability Scale: Past, present, and future](https://doi.org/10.1080/10447318.2018.1455307). *International Journal of Human–Computer Interaction*, v. 34, n. 7, p. 577–590, 2018.
- LEWIS, J. R.; SAURO, J. [Item benchmarks for the System Usability Scale](https://uxpajournal.org/wp-content/uploads/sites/7/pdf/JUS_Lewis_May2018.pdf). *Journal of Usability Studies*, v. 13, n. 3, p. 158–167, 2018.

## Licença

O projeto está disponível sob a [Licença MIT](LICENSE).
