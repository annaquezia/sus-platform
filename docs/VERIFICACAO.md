# Verificação da entrega — 09/12/2026

Os ensaios locais abaixo foram realizados em 09/12/2026 sobre o ajuste da Anna no commit `01ca4d6` do PR #4, com os complementos integrados no PR #5. Ambiente: Node.js 24.22.3, Next.js 16.5.1, PostgreSQL 18.7 e Chromium 158, em execução local de produção. Os dados usados foram sintéticos.

## O que foi conferido

| Verificação | Resultado |
| --- | --- |
| Qualidade do código | `npm run check:ci`, `npm run typecheck` e `npm run build` concluídos. |
| Testes automatizados | `npm test`: 133 testes aprovados, sem falhas ou casos ignorados. Incluem cálculo, validação, regras de coleta e dados da demonstração. |
| Encerramento e concorrência | Três cenários com PostgreSQL: encerramento antes da gravação, gravação antes do encerramento e dez reenvios simultâneos. Todos passaram; reenvio preservou o recibo e o conteúdo original. |
| Fluxo pelo navegador | Cadastro, rascunho, publicação, questionário, confirmação, resultado, exportações e encerramento: 23 conferências aprovadas. |
| Interface | 12 cenários e 138 verificações aprovadas, incluindo a contagem sincronizada no painel, no detalhe e na lista. |
| Demonstração pela API | 100 respostas aceitas; reexecução com 0 novas e 100 recibos recuperados, sem duplicação. CSVs e XLSX conferidos. |
| Demonstração no navegador | Após reiniciar aplicação e banco, os 100 registros continuaram disponíveis. Um envio de 55 pontos levou a 101 respostas e média 57,72; o encerramento bloqueou um envio novo. |
| Escala e metodologia | Dez itens e extremos conferidos com a fonte brasileira; fórmula preservada. As ajudas são identificadas como textos da equipe. |
| Volume previsto (NFR-07) | Estudo isolado com 1.000 respostas sintéticas: 20 de 20 consultas ao resumo abaixo de 2 s; maior tempo de 8,234 ms, após aquecimento. |

A medição de volume inclui requisição HTTP e leitura do resumo em ambiente local. Não mede renderização, acesso pela internet ou muitos usuários simultâneos. Nesse ensaio de volume, os registros foram preparados diretamente no banco; as 100 respostas da demonstração são enviadas pela API pública.

As conferências de interface cobrem teclado, confirmação explícita, falha/repetição da atualização, preservação do rascunho e larguras de 320 e 1.280 px, com texto a 100% e 200% e paleta alternativa. O teste automático de acessibilidade não apontou violações nas três telas examinadas; algumas verificações de contraste ficaram inconclusivas. Isso não substitui a revisão humana nem certifica conformidade com WCAG.

## Fechamento da entrega

Os PRs [#5](https://github.com/annaquezia/sus-platform/pull/5), [#6](https://github.com/annaquezia/sus-platform/pull/6) e [#7](https://github.com/annaquezia/sus-platform/pull/7) foram integrados à `main`. A versão de fechamento funcional é o commit `f294720`. A [verificação automática do PR #7](https://github.com/annaquezia/sus-platform/actions/runs/48434309013) aprovou a instalação, a análise de código, os tipos, os 133 testes e o build; a árvore de arquivos conferida é a mesma dessa versão integrada.

A demonstração está publicada em [sus-platform.vercel.app](https://sus-platform.vercel.app/), no Vercel, com PostgreSQL no Neon separado do ambiente local. A equipe conferiu nesse ambiente o cadastro, a publicação de um estudo, o envio de 100 respostas sintéticas e as exportações CSV e Excel. Esses registros complementam os ensaios locais acima; os resultados de concorrência e desempenho da tabela referem-se ao ambiente local descrito.

A equipe também experimentou a navegação com leitor de tela e o recurso de Libras. A experimentação dos recursos não constitui certificação de conformidade com WCAG nem validação de uma versão do instrumento em Libras.

## Como repetir

Na raiz do projeto:

```sh
npm run check:ci
npm run typecheck
npm test
npm run build
```

Para o teste concorrente, configure `SUS_TEST_DATABASE_URL` com um **PostgreSQL de teste já migrado** e execute `npm run test:postgres`. O teste cria e remove seus próprios registros sintéticos. Não use uma base com coletas reais.

Para repetir os 100 envios, as exportações e o ensaio de apresentação, siga [Demonstração](./DEMONSTRACAO.md). Os registros não representam participantes reais.

## Dependências e limites conhecidos

A auditoria de produção registrou **8 entradas: 6 moderadas e 2 altas**, originadas de três avisos transitivos do ExcelJS:

- [unzipper — GHSA-2756-j7rr-9464](https://github.com/advisories/GHSA-2756-j7rr-9464): extração de arquivos ZIP.
- [glob — GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g): exclusão de caminhos na busca de arquivos.
- [uuid — GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq): limites de buffers em v3/v5/v6.

O fluxo examinado gera XLSX em memória, não importa planilhas e usa UUID v4. Os caminhos descritos nos avisos não foram encontrados nesse fluxo. Não há correção compatível com as faixas transitivas atuais; a equipe revisou os apontamentos e decidiu manter o lockfile nesta entrega acadêmica. Isso não equivale a uma auditoria sem avisos ou a ausência de risco.

A entrega técnica está integrada e publicada. O [roteiro de demonstração](./DEMONSTRACAO.md) orienta a apresentação do instrumento, da arquitetura e do fluxo principal. Como o apresentador será sorteado, os três integrantes devem conhecer o percurso completo e as decisões documentadas.
