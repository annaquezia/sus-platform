# SUS Platform

![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Next.js](https://img.shields.io/badge/Next.js-black?logo=next.js)
![React](https://img.shields.io/badge/React-20232A?logo=react)
![License](https://img.shields.io/badge/license-MIT-green)

## About the Project

**SUS Platform** is a web application developed as an academic project for the **Human-Computer Interaction (HCI)** course within the Master's program at the Pontifical Catholic University of Paraná (PUCPR), Brazil.

The project aims to provide researchers with a tool to conduct usability evaluation studies using the **System Usability Scale (SUS)**.

The platform seeks to centralize and automate the entire evaluation process, from study creation and response collection to score calculation, data analysis, visualization, and export.

## Objectives

- Facilitate the creation and management of usability studies;
- Digitize the administration of the SUS questionnaire;
- Automate response collection and storage;
- Ensure accurate score calculation according to the instrument's protocol;
- Support the analysis and interpretation of results;
- Promote accessibility, usability, and reproducibility in usability evaluations.

## System Usability Scale (SUS)

The System Usability Scale is an instrument developed by John Brooke to assess the perceived usability of systems, products, and services.

The instrument consists of 10 statements rated on a five-point Likert scale. Responses are processed according to a standardized scoring protocol, resulting in a score ranging from 0 to 100.

The resulting score represents a standardized measure of perceived usability and should not be interpreted as a percentage.

## Planned Features

### Study Management

- [ ] Researcher registration
- [ ] Study creation, editing, and management;
- [ ] Generation of shareable participation links;
- [ ] Opening and closing of data collection.

### Data Collection

- [ ] Digital administration of the SUS questionnaire;
- [ ] Response validation;
- [ ] Storage of collected data;
- [ ] Monitoring of participant response counts.

### Results and Analysis

- [ ] Automatic SUS score calculation;
- [ ] Descriptive statistics;
- [ ] Results dashboard;
- [ ] Interactive data visualizations;
- [ ] Individual response analysis;
- [ ] Data export in CSV format.

## Technologies

- **Next.js:** Framework for web application development;
- **React:** Library for building user interfaces;
- **TypeScript:** Project language, in strict mode;
- **PostgreSQL** with **Drizzle ORM:** Database and migrations;
- **Zod:** Validation of input data and shape of API responses;
- **TanStack Query:** Data fetching and caching in the browser;
- **Tailwind CSS:** Styling;
- **Biome:** Linting and formatting.

## Getting Started

Prerequisites: **Node.js 22.18 or later** (24 recommended) and **Docker**, for the local PostgreSQL.

```sh
npm install                  # dependencies
cp .env.example .env.local   # environment variables
npm run db:up                # PostgreSQL in Docker (port 5432)
npm run db:migrate           # creates the tables
npm run dev                  # http://localhost:3000
```

If port 5432 is already in use, set another one in `POSTGRES_PORT` when starting the database and adjust `DATABASE_URL` in `.env.local`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build |
| `npm test` | Tests, including the SUS scoring verification cases |
| `npm run typecheck` | Type checking |
| `npm run check` | Lint and format (fixes what it can) |
| `npm run check:ci` | Lint and format, without changing files |
| `npm run db:up` / `npm run db:down` | Starts or stops the local PostgreSQL |
| `npm run db:generate` | Generates a migration from schema changes |
| `npm run db:migrate` | Applies pending migrations |

## Documentation

The project documentation is written in Portuguese.

| Document | Contents |
| --- | --- |
| [docs/REQUISITOS.md](docs/REQUISITOS.md) | Functional and non-functional requirements and scoring rules |
| [docs/ARQUITETURA.md](docs/ARQUITETURA.md) | Layers, folder structure, data model and how to add a route |
| [docs/API.md](docs/API.md) | Contract of every API route |
| [docs/WIREFRAMES.md](docs/WIREFRAMES.md) | Screen wireframes and the routes each one consumes |
| [docs/CALCULO_SUS.md](docs/CALCULO_SUS.md) | Core that validates answers and computes the SUS score |

## Development Principles

The platform is designed according to the following Human-Computer Interaction principles:

- User-centered design;
- Usability;
- Digital accessibility;
- Interface consistency;
- Participant privacy;
- Reliability of results;
- Scientific reproducibility.

## Team

| Team Member | GitHub |
|---|---|
| Member 1 | Anna Quézia dos Santos |
| Member 2 | Helton Tessari Brandão |
| Member 3 | Luiz Fernando Brasão da Fonseca Martins |

## Academic Context

- **Institution:** Pontifical Catholic University of Paraná (PUCPR)
- **Academic Level:** Master's
- **Course:** Human-Computer Interaction (HCI)
- **Year:** 2026
- **Evaluation Instrument:** System Usability Scale (SUS)

## References

BROOKE, J. SUS: A "quick and dirty" usability scale. In: JORDAN, P. W. et al. *Usability Evaluation in Industry*. London: Taylor & Francis, 1996. pp. 189–194.

BANGOR, A.; KORTUM, P. T.; MILLER, J. T. An empirical evaluation of the System Usability Scale. *International Journal of Human–Computer Interaction*, vol. 24, no. 6, pp. 574–594, 2008.

## License

This project is licensed under the MIT License. See the LICENSE file for more details.

---

Developed for academic purposes as part of the Human-Computer Interaction (HCI) course at PUCPR.
