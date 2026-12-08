# SUS Platform

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow)
![Next.js](https://img.shields.io/badge/Next.js-black?logo=next.js)
![React](https://img.shields.io/badge/React-20232A?logo=react)
![License](https://img.shields.io/badge/license-MIT-green)

## Sobre o projeto

O **SUS Platform** é uma aplicação web desenvolvida como trabalho acadêmico da disciplina de **Interação Humano-Computador (IHC)** do mestrado da Pontifícia Universidade Católica do Paraná (PUCPR).

O projeto tem como objetivo desenvolver uma ferramenta para auxiliar pesquisadores na condução de estudos de avaliação de usabilidade, utilizando o instrumento **System Usability Scale (SUS)**.

A plataforma busca centralizar e automatizar todo o processo de avaliação, desde a criação dos estudos e a coleta de respostas até o cálculo dos escores, a análise, a visualização e a exportação dos resultados.

## Objetivos

- Facilitar a criação e o gerenciamento de estudos de usabilidade;
- Digitalizar a aplicação do questionário SUS;
- Automatizar a coleta e o armazenamento das respostas;
- Garantir o cálculo dos escores conforme o protocolo do instrumento;
- Facilitar a análise e a interpretação dos resultados;
- Promover a acessibilidade, a usabilidade e a reprodutibilidade das avaliações.

## System Usability Scale (SUS)

O System Usability Scale é um instrumento desenvolvido por John Brooke para avaliar a usabilidade percebida de sistemas, produtos e serviços.

O instrumento é composto por 10 afirmações, respondidas por meio de uma escala Likert de cinco pontos. As respostas são processadas conforme um protocolo de cálculo que resulta em um escore entre 0 e 100.

O escore obtido representa uma medida padronizada de usabilidade percebida, não devendo ser interpretado como uma porcentagem.

## Funcionalidades previstas

### Gerenciamento de estudos

- [ ] Cadastro de pesquisadores;
- [ ] Criação, edição e gerenciamento de estudos;
- [ ] Geração de links para participação;
- [ ] Controle de abertura e encerramento das coletas.

### Coleta de dados

- [ ] Aplicação digital do questionário SUS;
- [ ] Validação das respostas;
- [ ] Armazenamento dos dados coletados;
- [ ] Acompanhamento da quantidade de participantes.

### Análise de resultados

- [ ] Cálculo automático dos escores SUS;
- [ ] Cálculo de estatísticas descritivas;
- [ ] Dashboard de resultados;
- [ ] Visualização gráfica dos dados;
- [ ] Consulta de respostas individuais;
- [ ] Exportação dos dados em CSV.

## Tecnologias

- **Next.js:** framework para desenvolvimento da aplicação web;
- **React:** biblioteca para construção das interfaces de usuário;
- **TypeScript:** linguagem do projeto, em modo estrito;
- **PostgreSQL** com **Drizzle ORM:** banco de dados e migrações;
- **Zod:** validação dos dados de entrada e formato das respostas da API;
- **TanStack Query:** busca e cache de dados no navegador;
- **Tailwind CSS:** estilos;
- **Biome:** lint e formatação.

## Como executar

Pré-requisitos: **Node.js 22.18 ou superior** (recomendado: 24) e **Docker**, para o PostgreSQL local.

```sh
npm install                  # dependências
cp .env.example .env.local   # variáveis de ambiente
npm run db:up                # PostgreSQL em Docker (porta 5432)
npm run db:migrate           # cria as tabelas
npm run dev                  # http://localhost:3000
```

Se a porta 5432 já estiver em uso, defina outra em `POSTGRES_PORT` ao subir o banco e ajuste `DATABASE_URL` em `.env.local`.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm start` | Versão de produção |
| `npm test` | Testes, incluindo os casos de verificação da pontuação SUS |
| `npm run typecheck` | Verificação de tipos |
| `npm run check` | Lint e formatação (corrige o que for possível) |
| `npm run check:ci` | Lint e formatação, sem alterar arquivos |
| `npm run db:up` / `npm run db:down` | Sobe ou derruba o PostgreSQL local |
| `npm run db:generate` | Gera uma migração a partir de mudanças no schema |
| `npm run db:migrate` | Aplica as migrações pendentes |

## Documentação

| Documento | Conteúdo |
| --- | --- |
| [docs/REQUISITOS.md](docs/REQUISITOS.md) | Requisitos funcionais, não funcionais e regras de pontuação |
| [docs/ARQUITETURA.md](docs/ARQUITETURA.md) | Camadas, estrutura de pastas, modelo de dados e como adicionar uma rota |
| [docs/API.md](docs/API.md) | Contrato de cada rota da API |
| [docs/WIREFRAMES.md](docs/WIREFRAMES.md) | Wireframes das telas e as rotas que cada uma consome |
| [docs/CALCULO_SUS.md](docs/CALCULO_SUS.md) | Núcleo de validação e cálculo do escore SUS |

## Princípios de desenvolvimento

O desenvolvimento da plataforma considera os seguintes princípios de Interação Humano-Computador:

- Design centrado no usuário;
- Usabilidade;
- Acessibilidade digital;
- Consistência de interface;
- Privacidade dos participantes;
- Confiabilidade dos resultados;
- Reprodutibilidade científica.

## Equipe

| Integrante | GitHub                                  |
|---|-----------------------------------------|
| Integrante 1 | Anna Quézia dos Santos                  |
| Integrante 2 | Helton Tessari Brandão                  |
| Integrante 3 | Luiz Fernando Brasão da Fonseca Martins |

## Contexto acadêmico

- **Instituição:** Pontifícia Universidade Católica do Paraná (PUCPR)
- **Nível:** Mestrado
- **Disciplina:** Interação Humano-Computador (IHC)
- **Ano:** 2026
- **Instrumento de avaliação:** System Usability Scale (SUS)

## Referências

BROOKE, J. SUS: A "quick and dirty" usability scale. In: JORDAN, P. W. et al. *Usability Evaluation in Industry*. London: Taylor & Francis, 1996. p. 189–194.

BANGOR, A.; KORTUM, P. T.; MILLER, J. T. An empirical evaluation of the System Usability Scale. *International Journal of Human–Computer Interaction*, v. 24, n. 6, p. 574–594, 2008.

## Licença

Este projeto está licenciado sob a MIT License. Consulte o arquivo LICENSE para mais informações.

---

Projeto desenvolvido para fins acadêmicos na disciplina de Interação Humano-Computador (IHC).
