# Metodologia SUS adotada

## Versão e conferência

Em 09/12/2026, os dez enunciados de `src/lib/config/sus-questionnaire.ts` foram comparados, item a item, com a Tabela 1 (p. 12) de [Lourenço, Carmona e Lopes (2022)](https://doi.org/10.5294/aqui.2022.22.2.8). A redação e a ordem correspondem à versão brasileira publicada. Os extremos da escala foram conferidos na página 9.

| Elemento | Decisão da entrega |
| --- | --- |
| Itens | Dez afirmações, na ordem da versão brasileira, sem alterar a polaridade. |
| Escala | Inteiros de 1 a 5; 1 é “Discordo fortemente” e 5 é “Concordo fortemente”. |
| Pontos intermediários | “Discordo”, “Nem concordo nem discordo” e “Concordo”; rótulos de apresentação da plataforma. |
| Resultado | Escore global SUS. Não calculamos subescalas separadas. |
| Preenchimento | Após usar o sistema avaliado; uma opção por item, sem resposta pré-selecionada. |

Essa conferência documenta a implementação. Não é uma nova validação psicométrica da aplicação. O texto do instrumento é fixo nesta entrega; a plataforma não armazena uma versão diferente do questionário por estudo. Ao registrar uma coleta, guarde também a versão do código utilizada.

## Ajudas e tradução automática

As explicações abertas pelo botão de ajuda foram escritas pela equipe e ficam separadas dos enunciados. Elas podem influenciar a interpretação das afirmações. Ao descrever uma coleta feita aqui, informe que as ajudas estavam disponíveis. A plataforma não registra quais explicações cada pessoa abriu.

A validação publicada da tradução não abrange essas ajudas nem a interface. O VLibras é um recurso de tradução automática; a equipe não validou uma versão do instrumento em Libras. Essa distinção também deve ser mantida na apresentação.

## Cálculo e interpretação

O servidor usa `src/domain/sus.mts`: nos itens ímpares, calcula **resposta − 1**; nos pares, **5 − resposta**. Soma as dez contribuições e multiplica por **2,5**, conforme [Brooke (1996)](https://digital.ahrq.gov/sites/default/files/docs/survey/systemusabilityscale%2528sus%2529_comp%255B1%255D.pdf).

O escore individual varia de 0 a 100 pontos SUS, em passos de 2,5. A média do estudo pode assumir outros intervalos e é apresentada com duas casas decimais. O número 68 é uma referência histórica de comparação, não uma regra universal de aprovação. A distribuição por item ajuda a descrever as respostas, mas não equivale a subescalas validadas.

A fórmula, a validação de entradas e os exemplos de 0, 50, 55 e 100 pontos estão em [Cálculo SUS](./CALCULO_SUS.md). As marcações e o escore são gravados juntos; a área do pesquisador consulta o resultado pelo código do envio.

## Demonstração da disciplina

O estudo de demonstração usa **100 respostas sintéticas**, produzidas pelo comando `npm run demo:sus` e identificadas como simulação. Ele serve para mostrar coleta, cálculo, gráfico e exportações. Seus valores não são resultados de participantes reais nem evidência sobre a usabilidade de um produto.

Veja o [roteiro e os valores esperados](./DEMONSTRACAO.md) e o [registro das verificações](./VERIFICACAO.md).
