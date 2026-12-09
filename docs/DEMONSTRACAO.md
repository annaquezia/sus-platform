# Demonstração da Plataforma SUS

O objetivo é mostrar o fluxo completo: criar um estudo, publicar o questionário,
receber respostas, conferir os resultados e encerrar a coleta. O estudo preparado
pelo script tem **100 respostas sintéticas**. São dados construídos para testar a
ferramenta e mostrar o gráfico; não são respostas de pessoas nem evidência de
usabilidade de um produto.

## Preparar antes da apresentação

1. Suba a aplicação e o PostgreSQL seguindo o README. Com a aplicação disponível
   em `http://localhost:3000`, mantenha esse terminal aberto e execute, em outro
   terminal na raiz do projeto:

   ```sh
   npm run demo:sus
   ```

2. O script cadastra uma conta de demonstração, cria um estudo com **[SIMULAÇÃO]**
   no título, publica e envia as cem respostas pela API pública. Não há inserção
   direta no banco. O servidor valida as marcações, calcula o SUS e grava cada
   resposta pelo mesmo caminho usado pelo formulário.

3. Abra `.demo-sus/checkpoint-private.json` localmente para consultar o e-mail e a
   senha gerados. Entre na aplicação com essa conta. O terminal mostra os links
   do questionário e do painel. O arquivo é privado, fica fora do Git e não deve
   entrar nos materiais compartilhados ou nos slides. Se já usa uma conta de
   demonstração, informe `SUS_DEMO_EMAIL` e `SUS_DEMO_PASSWORD` no ambiente antes
   da primeira execução; o script usará essa conta e criará um estudo separado.

4. Rode o mesmo comando novamente. O resultado esperado é **0 novas respostas e
   100 reenvios sem duplicação**, com o painel ainda em 100. O checkpoint preserva
   os identificadores de envio e permite retomar uma execução interrompida. Não
   apague esse arquivo para tentar retomar o mesmo estudo.

5. Confira os arquivos em `.demo-sus/`: `entradas-sinteticas.csv` contém os dados
   de entrada; `valores-esperados.json`, os números de referência;
   `relatorio-demonstracao.json`, os links, recibos e a conferência. Os dois CSVs
   e o XLSX com sufixo `servidor` são baixados da exportação real da aplicação.
   O relatório não contém a senha.

Para somente gerar o CSV e os números esperados, sem acessar servidor ou banco:

```sh
npm run demo:sus -- --generate-only
```

O destino padrão é local. Para outro ambiente, defina explicitamente
`SUS_DEMO_BASE_URL` com a origem da aplicação; destinos externos precisam de
HTTPS. Use `SUS_DEMO_DIR` diferente para cada ambiente ou novo ensaio. A ferramenta
recusa reutilizar o checkpoint em outra origem e não aceita o identificador de um
estudo existente como destino. Não rode contra uma coleta real.

Para preparar outro ensaio no PowerShell, com a aplicação ainda aberta:

```powershell
$env:SUS_DEMO_DIR = ".demo-sus/ensaio-2"
npm run demo:sus
```

## Números que devem aparecer

| Conferência | Resultado do lote |
| --- | ---: |
| Respostas | 100 |
| Soma dos escores | 5.775 |
| Média | 57,75 pontos SUS |
| Mínimo / máximo | 0 / 100 pontos SUS |

| Intervalo de pontos SUS | Registros |
| --- | ---: |
| 0 a menos de 20 | 8 |
| 20 a menos de 40 | 12 |
| 40 a menos de 60 | 25 |
| 60 a menos de 80 | 35 |
| 80 a 100 | 20 |

As faixas organizam os valores para visualização; não são classificações de
aprovação. A distribuição foi escolhida para ocupar todos os intervalos e os
registros foram intercalados, sem representar uma evolução no tempo. Ter cem
registros melhora a demonstração do painel, mas não dá significância estatística
a esta simulação.

## Roteiro de até 13 minutos

| Tempo | O que mostrar e explicar |
| --- | --- |
| 0–2 min | Apresentar a SUS: dez afirmações respondidas após usar o sistema, escala de 1 a 5 e um escore global em pontos. Identificar a versão em português, as âncoras e as ajudas conforme a metodologia do projeto. |
| 2–4 min | Mostrar a arquitetura: interface em React/Next.js, rotas da API, regras de aplicação e persistência em PostgreSQL. Localizar o cálculo em `src/domain/sus.mts` e explicar a inversão dos itens negativos. |
| 4–6 min | Na conta de demonstração, mostrar um rascunho ou criar um estudo breve, publicar e copiar o link. Explicar que o pesquisador precisa de conta e o participante responde pelo link público. |
| 6–8 min | Abrir o link do estudo **[SIMULAÇÃO]** em janela privativa. Mostrar uma tentativa incompleta e a indicação do item pendente. Preencher a sequência abaixo, enviar e mostrar a confirmação. |
| 8–11 min | Voltar ao painel, atualizar e conferir 101 respostas, média 57,72, mínimo 0 e máximo 100. Mostrar gráfico, tabela e exportação. Abrir o CSV ou XLSX e localizar o escore 55 da nova resposta. |
| 11–13 min | Encerrar o estudo e atualizar o link público para mostrar que novas respostas não são aceitas. Fechar com os limites: percepção de usabilidade, escore em pontos e dados sintéticos desta demonstração. |

**Resposta manual de referência, na ordem dos itens:**

```text
q1 q2 q3 q4 q5 q6 q7 q8 q9 q10
 5  4  2  1  2  3  2  4  5   2
```

Os itens ímpares contribuem com `resposta − 1`; os pares, com `5 − resposta`.
A soma é 22 e `22 × 2,5 = 55` pontos. Depois de um único envio dessa sequência,
a nova média é `(5.775 + 55) / 101 = 57,72`, arredondada a duas casas. Se houver
outros envios durante o ensaio, o total e a média mudam; o script informa essas
respostas adicionais sem apagá-las.

O encerramento deve ficar por último. Para repetir toda a apresentação depois
de encerrar, prepare outro estudo com uma nova pasta em `SUS_DEMO_DIR`. Os três
integrantes devem ensaiar o percurso completo e saber localizar o cálculo, a
validação da coleta e a gravação no banco, pois o apresentador será sorteado.
