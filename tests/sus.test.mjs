import assert from "node:assert/strict";
import { test } from "node:test";
import { calcularEscoreSus, RespostasSusInvalidas } from "../src/domain/sus.mts";

// Os quatro primeiros casos reproduzem a seção 4 de docs/REQUISITOS.md.
const casosValidos = [
  ["mínimo", [1, 5, 1, 5, 1, 5, 1, 5, 1, 5], 0],
  ["respostas neutras", [3, 3, 3, 3, 3, 3, 3, 3, 3, 3], 50],
  ["respostas mistas", [5, 4, 2, 1, 2, 3, 2, 4, 5, 2], 55],
  ["máximo", [5, 1, 5, 1, 5, 1, 5, 1, 5, 1], 100],
  ["primeiro incremento", [2, 5, 1, 5, 1, 5, 1, 5, 1, 5], 2.5],
  ["dez respostas 1", Array(10).fill(1), 50],
  ["dez respostas 5", Array(10).fill(5), 50],
];

for (const [descricao, respostas, esperado] of casosValidos) {
  test(`${descricao} resulta em ${esperado} pontos SUS`, () => {
    assert.equal(calcularEscoreSus(Object.freeze(respostas)), esperado);
  });
}

const entradasInvalidas = [
  ["nove respostas", Array(9).fill(3)],
  ["onze respostas", Array(11).fill(3)],
  ["null no lugar da lista", null],
  ["texto com dez caracteres", "3333333333"],
  ["objeto no lugar da lista", { length: 10 }],
  ["lista com uma posição vazia", Array(10).fill(3, 0, 9)],
];

for (const [descricao, entrada] of entradasInvalidas) {
  test(`rejeita ${descricao}`, () => {
    assert.throws(() => calcularEscoreSus(entrada), RespostasSusInvalidas);
  });
}

for (const valor of [0, 6, 2.5, null, true, false, "3", undefined, NaN, Infinity]) {
  test(`rejeita ${typeof valor} (${String(valor)}) no décimo item`, () => {
    const respostas = [...Array(9).fill(3), valor];
    assert.throws(() => calcularEscoreSus(respostas), {
      name: "RespostasSusInvalidas",
      message: /item 10\b/,
    });
  });
}
