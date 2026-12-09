# SUS Platform — Documento de requisitos

O **SUS Platform** é uma aplicação web desenvolvida para a disciplina de **Interação Humano-Computador (IHC)** do mestrado da **Pontifícia Universidade Católica do Paraná (PUCPR)**. A plataforma permite conduzir estudos de usabilidade com a **System Usability Scale (SUS)**, desde a publicação do questionário até a análise e a exportação dos resultados.

## 1. Tecnologias obrigatórias

| ID     | Prioridade | Requisito | Critério de aceitação |
|--------| --- | --- | --- |
| NFR-01 | Alta | Desenvolver a aplicação com **Next.js e React**. | O projeto declara as duas dependências, gera uma versão de produção com Next.js e usa componentes React nas interfaces. |
| NFR-02 | Alta | Usar **PostgreSQL** como banco de dados da aplicação. | Estudos e respostas registrados pela aplicação são gravados no PostgreSQL e continuam disponíveis após reiniciar a aplicação. |

## 2. Requisitos funcionais

| ID    | Prioridade | Requisito | Critério de aceitação |
|-------| --- | --- | --- |
| FR-01 | Alta | Criar, listar e editar estudos. | O pesquisador consegue salvar um rascunho com título, sistema avaliado e descrição sobre o que é o estudo. O rascunho aparece na lista e pode ser reaberto para edição. |
| FR-02 | Alta | Publicar e encerrar estudos. | Ao publicar um estudo, o pesquisador pode copiar o link público. O questionário aceita respostas enquanto o estudo estiver aberto. O encerramento impede novos envios e preserva os resultados coletados. |
| FR-03 | Alta | Apresentar o estudo e as orientações antes da primeira pergunta. | A página pública exibe o título e a descrição do estudo, seguidos do texto padrão de participação e tratamento das respostas. As orientações aparecem automaticamente em todos os estudos e não exigem preenchimento pelo pesquisador. |
| FR-04 | Alta | Apresentar o questionário SUS. | O formulário exibe as dez afirmações na ordem da versão adotada, com cinco opções por item, rótulos nos extremos da escala e nenhuma resposta pré-selecionada. |
| FR-05 | Alta | Validar e registrar respostas. | Um envio válido gera um registro e uma confirmação após a gravação. Um envio inválido mostra o erro sem gerar registro. Repetir a mesma tentativa de envio gera um único registro. |
| FR-06 | Alta | Calcular o escore SUS de cada resposta aceita. | O servidor calcula o escore com base nos dez valores enviados. Os quatro exemplos da seção 4 retornam os resultados esperados. |
| FR-07 | Alta | Exibir resultados individuais e agregados por estudo. | A visão individual apresenta o código da resposta, as dez marcações e o escore SUS. A visão agregada apresenta o total de respostas e os escores médio, mínimo e máximo. Com escores 0, 50 e 100, o painel mostra total 3, média 50, mínimo 0 e máximo 100. |
| FR-08 | Alta | Exportar os resultados individuais e agregados em CSV. | O pesquisador pode baixar dois arquivos UTF-8 para o estudo selecionado. O CSV individual contém uma linha por resposta, com código, dez marcações e escore. O CSV agregado contém uma linha com total, média, mínimo e máximo. Os valores correspondem aos exibidos no painel. |

### Versão brasileira do instrumento

A redação das dez afirmações segue a Tabela 1 de [Lourenço, Carmona e Lopes (2022)](https://doi.org/10.5294/aqui.2022.22.2.8), com a ordem e a polaridade usadas no cálculo global da SUS. Os rótulos de 1 e 5 seguem a descrição da escala na página 9 do artigo. Os pontos intermediários também receberam rótulos na interface para facilitar a escolha. A conferência e as decisões estão em [Metodologia SUS](./METODOLOGIA_SUS.md).

A equipe mantém as explicações opcionais por afirmação, abertas pelo botão de ajuda. Elas foram escritas para a plataforma e fazem parte do protocolo de aplicação do projeto. Ao relatar a coleta, informe que essas explicações estavam disponíveis, pois elas podem influenciar a interpretação dos itens. A plataforma não registra quais ajudas cada participante abriu. As evidências de validação publicadas para a tradução não abrangem essas ajudas.

### Texto padrão da página do participante

**Como participar**

1. Leia a descrição do estudo.
2. Use o sistema avaliado conforme as orientações do estudo.
3. Responda às dez afirmações com base na sua experiência com o sistema.
4. Envie o questionário e aguarde a confirmação.

**Como as respostas serão tratadas**

O questionário coleta as dez marcações da escala SUS, sem pedir nome, e-mail ou documento. A plataforma atribui um código a cada envio para que a equipe do estudo possa consultar a resposta individual sem um identificador direto do participante. As respostas são usadas para calcular o escore de cada envio e as métricas do estudo. A equipe pode consultar e exportar esses resultados na área do pesquisador.

## 3. Requisitos não funcionais

| ID     | Prioridade | Requisito | Critério de aceitação |
|--------| --- | --- | --- |
| NFR-03 | Alta | Garantir o uso da página e do questionário com teclado e leitor de tela. | É possível ler as orientações, responder aos dez itens, corrigir erros e enviar o questionário usando apenas o teclado. O foco fica visível e o leitor de tela anuncia as opções, os erros e a confirmação. |
| NFR-04 | Média | Adaptar a interface a telas de diferentes tamanhos. | Em larguras de 320 e 1.280 pixels CSS, as orientações, as perguntas e os controles permanecem legíveis e utilizáveis sem rolagem horizontal. |
| NFR-05 | Alta | Limitar a exposição dos dados da pesquisa. | O link público dá acesso à apresentação e ao questionário. O painel e os arquivos CSV ficam na área do pesquisador. Os registros de resposta e as exportações usam o código do envio e não incluem nomes, e-mails ou documentos. |
| NFR-06 | Alta | Preservar a integridade dos dados em caso de falha ou reenvio. | Uma falha simulada durante a gravação não deixa registros parciais. Tentativas simultâneas com o mesmo identificador de envio produzem um único registro por estudo. |
| NFR-07 | Média | Manter o painel responsivo para o volume previsto na disciplina. | Em ambiente de teste documentado, com 1.000 respostas em um estudo, o resumo é retornado em até dois segundos em pelo menos 19 de 20 consultas após uma consulta inicial. |
| NFR-08 | Média | Permitir reproduzir a configuração e a verificação da pontuação. | Um integrante da equipe consegue seguir as instruções do repositório, iniciar a aplicação e executar os casos de verificação da seção 4. |

## 4. Regras de pontuação e análise SUS

| ID | Regra |
| --- | --- |
| BR-01 | Preservar a ordem e a polaridade das dez afirmações da versão adotada. Cada item usa uma escala de 1 (discordo fortemente) a 5 (concordo fortemente). |
| BR-02 | Aceitar exatamente um valor inteiro de 1 a 5 por item. Rejeitar respostas incompletas, itens extras ou duplicados e valores fora da escala. |
| BR-03 | Para os itens ímpares, calcular a resposta menos 1. Para os itens pares, calcular 5 menos a resposta. Somar as dez contribuições e multiplicar o total por 2,5. |
| BR-04 | Expressar o escore individual de 0 a 100 pontos SUS, em incrementos de 2,5, sem símbolo de porcentagem. |
| BR-05 | Calcular as métricas agregadas a partir de todos os escores aceitos do estudo. Arredondar a média para duas casas decimais na exibição e na exportação. Com zero respostas, mostrar total zero e média, mínimo e máximo indisponíveis. |
| BR-06 | Vincular cada envio a um único estudo e armazenar as dez respostas originais junto com o escore calculado. |

### Casos de verificação

| Respostas na ordem dos itens | Escore esperado |
| --- | --- |
| 1, 5, 1, 5, 1, 5, 1, 5, 1, 5 | 0 |
| 3, 3, 3, 3, 3, 3, 3, 3, 3, 3 | 50 |
| 5, 4, 2, 1, 2, 3, 2, 4, 5, 2 | 55 |
| 5, 1, 5, 1, 5, 1, 5, 1, 5, 1 | 100 |

Referência para o cálculo — [John Brooke, “SUS: A ‘Quick and Dirty’ Usability Scale” (1996)](https://digital.ahrq.gov/sites/default/files/docs/survey/systemusabilityscale%2528sus%2529_comp%255B1%255D.pdf).
