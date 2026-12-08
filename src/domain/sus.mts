const TOTAL_ITENS = 10;

export class RespostasSusInvalidas extends Error {
  override name = "RespostasSusInvalidas";
}

/** Calcula os pontos SUS de um envio, com as respostas na ordem do instrumento. */
export function calcularEscoreSus(respostas: unknown): number {
  if (!Array.isArray(respostas) || respostas.length !== TOTAL_ITENS) {
    throw new RespostasSusInvalidas("Envie uma lista com exatamente dez respostas.");
  }

  let soma = 0;
  for (let item = 1; item <= TOTAL_ITENS; item++) {
    const resposta: unknown = respostas[item - 1];
    if (typeof resposta !== "number" || !Number.isInteger(resposta) || resposta < 1 || resposta > 5) {
      throw new RespostasSusInvalidas(`O item ${item} exige um número inteiro de 1 a 5.`);
    }
    soma += item % 2 === 1 ? resposta - 1 : 5 - resposta;
  }
  return soma * 2.5;
}
