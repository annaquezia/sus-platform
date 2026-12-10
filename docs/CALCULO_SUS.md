# Cálculo SUS no servidor

`calcularEscoreSus(respostas: unknown): number` recebe um array com as dez
marcações na ordem do questionário. Cada marcação deve ser um número inteiro
de 1 a 5. A função retorna de 0 a 100 pontos SUS, em passos de 2,5.
Uma entrada inválida lança `RespostasSusInvalidas`. Se o problema estiver em
uma marcação, a mensagem identifica o item de 1 a 10.

O exemplo usa um caminho de importação relativo à raiz do repositório.

```js
import { calcularEscoreSus } from "./src/domain/sus.mts";

calcularEscoreSus([5, 4, 2, 1, 2, 3, 2, 4, 5, 2]);   // 55 pontos SUS
calcularEscoreSus([5, 4, 2, 1, 2, 3, 2, 4, 5, "2"]); // lança RespostasSusInvalidas no item 10
```

## Executar os testes

Na raiz do clone, use o Node.js com suporte nativo a TypeScript e a
`node:test`. A versão utilizada foi a 24.22.3. O comando dispensa instalação
de pacotes e configuração de banco.

```sh
node --test tests/sus.test.mjs
```

Os quatro resultados de referência são 0, 50, 55 e 100 pontos SUS.
[Regras e exemplos de pontuação, seção 4](./REQUISITOS.md#4-regras-de-pontuação-e-análise-sus)

## Integração no servidor

1. A operação de coleta usa a função de `src/domain/sus.mts`, por meio do
   adaptador `src/domain/sus-answers.ts`, e passa o array recebido em ordem de
   q1 a q10, preservando os tipos originais.
2. `RespostasSusInvalidas` é tratado como erro de entrada e interrompe o envio
   antes da gravação. Após o cálculo válido e a verificação do estado do estudo,
   as dez marcações e o escore são persistidos na mesma transação.
3. Os testes do núcleo fazem parte de `npm test`, executado também na
   verificação automática dos pull requests.
