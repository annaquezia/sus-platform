# SUS Platform

![Status: final verification](https://img.shields.io/badge/status-final%20verification-blue)
![Next.js](https://img.shields.io/badge/Next.js-black?logo=next.js)
![React](https://img.shields.io/badge/React-20232A?logo=react)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

[Leia em português](README.pt-BR.md)

## About the project

**SUS Platform** is a web application for running usability studies with the **System Usability Scale (SUS)**. It was developed for the Human-Computer Interaction (HCI) course in the Master's program at the Pontifical Catholic University of Paraná (PUCPR), Brazil, in 2026.

The main workflow is implemented and undergoing final verification for the presentation. The platform supports the full study workflow, from creating a draft and sharing a questionnaire to collecting responses, calculating scores, and exporting the results.

## Features

| Area | What the platform supports |
| --- | --- |
| Study management | Register and sign in as a researcher, create and edit drafts, filter studies by status, publish a shareable link, and close data collection. |
| Public questionnaire | Read the instructions, confirm agreement, and answer the ten SUS statements. Each item has five labeled options and an explanation. The form identifies unanswered items and asks for confirmation before saving the submission. |
| Participant privacy | The questionnaire asks for no name, email address, or identity document. Researchers can view individual answers by submission code. After submitting, participants receive a confirmation and their submission code. |
| Results dashboard | Review the response count, mean, minimum, maximum, score distribution, and breakdown by statement. Individual responses are numbered and can be matched to their original submission codes. |
| Data export | Download separate CSV files for the summary and individual responses, or a formatted Excel workbook with **Dashboard**, **Respostas** (Responses), and **Legenda** (Legend) sheets. |

Published studies accept responses while data collection is open. Closing a study stops new submissions and keeps its results available to the researcher.

## How the SUS score works

John Brooke developed SUS to measure **perceived usability**. Participants rate ten statements on a five-point scale after using the system under evaluation. The application converts their answers into a score from **0 to 100 SUS points**.

The ten items follow the Brazilian Portuguese version by Lourenço, Carmona, and Lopes (2022). The endpoints are **1 — Discordo fortemente** and **5 — Concordo fortemente**. Optional explanations were written by the team; the published validation of the translation does not cover these explanations. See the [adopted methodology](docs/METODOLOGIA_SUS.md).

The results dashboard uses **68 points as a historical comparison benchmark**. The researcher guide, **Sobre a escala SUS**, describes the ten statements, the scoring method, and how to interpret the ranges in context. A SUS score is expressed in points.

## Accessibility

The interface was designed with [WCAG 2.2](https://www.w3.org/TR/WCAG22/) as a reference. The home page explains how the following features relate to specific criteria:

- **VLibras** offers on-demand automatic translation of text into Brazilian Sign Language (Libras).
- **Accessible colors** offers an alternative blue-and-amber palette. Status labels and questionnaire choices also convey information in text.
- **Text size controls** let users resize text from 100% to 200%. The browser remembers the text size and color preferences.
- **Keyboard and screen reader support** includes a skip-to-content link, visible focus, hierarchical headings, labeled options, and feedback for missing answers.

Keyboard, contrast, and text enlargement checks are recorded in the [verification notes](docs/VERIFICACAO.md). Manual review with a screen reader and of automatic Libras translation remains pending.

## Technology stack

- **Application:** Next.js, React, TypeScript, and Tailwind CSS.
- **Data and validation:** PostgreSQL, Drizzle ORM, Zod, and TanStack Query.
- **Excel export:** ExcelJS.
- **Code quality:** Biome and the Node.js test runner.

## Getting started locally

Use **Node.js 22.18 or later** (24 recommended) and **Docker with Compose** for local PostgreSQL. From the repository root, run:

```sh
npm ci
cp .env.example .env.local
npm run db:up
npm run db:migrate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If port 5432 is occupied, set `POSTGRES_PORT` when starting Docker Compose and update the port in `DATABASE_URL` in `.env.local`. Use your existing `.env.local` if the project is already configured.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` / `npm start` | Build and run the production server. |
| `npm run demo:sus` | Create a simulation study with 100 responses through the local API. See the [demonstration guide](docs/DEMONSTRACAO.md). |
| `npm test` | Run automated tests, including the SUS scoring cases. |
| `npm run typecheck` | Check TypeScript types. |
| `npm run check:ci` | Check formatting and lint rules. |
| `npm run db:up` / `npm run db:down` | Start or stop local PostgreSQL. |
| `npm run db:migrate` | Apply pending database migrations. |

## Documentation

The project documentation is written in Portuguese.

| Document | Contents |
| --- | --- |
| [Requirements](docs/REQUISITOS.md) | Functional and non-functional requirements and scoring rules. |
| [Architecture](docs/ARQUITETURA.md) | Project layers, folder structure, and data model. |
| [API](docs/API.md) | API routes and contracts. |
| [Wireframes](docs/WIREFRAMES.md) | Initial screen structure and API integration notes. |
| [SUS scoring](docs/CALCULO_SUS.md) | Answer validation, scoring, and test cases. |
| [SUS methodology](docs/METODOLOGIA_SUS.md) | Instrument version, labels, explanations, and interpretation limits. |
| [Demonstration](docs/DEMONSTRACAO.md) | Generate 100 synthetic submissions and rehearse the presentation. |
| [Verification](docs/VERIFICACAO.md) | Completed checks and remaining delivery tasks. |

## Team

- Anna Quézia dos Santos
- Helton Tessari Brandão
- Luiz Fernando Brasão da Fonseca Martins

## References

- Brooke, J. (1996). *SUS: A “quick and dirty” usability scale*. In *Usability Evaluation in Industry*, pp. 189–194. Taylor & Francis.
- Lourenço, D. F., Carmona, E. V., & Lopes, M. H. B. M. (2022). [Translation and cross-cultural adaptation of the System Usability Scale to Brazilian Portuguese](https://doi.org/10.5294/aqui.2022.22.2.8). *Aquichan*, 22(2), e2228.
- Bangor, A., Kortum, P. T., & Miller, J. T. (2008). [An empirical evaluation of the System Usability Scale](https://doi.org/10.1080/10447310802205776). *International Journal of Human–Computer Interaction*, 24(6), 574–594.
- Lewis, J. R. (2018). [The System Usability Scale: Past, present, and future](https://doi.org/10.1080/10447318.2018.1455307). *International Journal of Human–Computer Interaction*, 34(7), 577–590.

## License

The project is licensed under the [MIT License](LICENSE).
