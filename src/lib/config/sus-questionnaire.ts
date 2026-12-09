/**
 * The SUS instrument as shown to participants (FR-04).
 *
 * The order and polarity of the ten statements must not change (BR-01): odd
 * items are positive, even items are negative, and the scoring in
 * `src/domain/sus.mts` depends on it.
 *
 * Items follow Table 1 and endpoint labels follow page 9 of Lourenço,
 * Carmona and Lopes (2022).
 * https://doi.org/10.5294/aqui.2022.22.2.8
 * Optional item explanations are part of SUS Platform, as documented in
 * docs/REQUISITOS.md, and are separate from the statements below.
 */
export const SUS_STATEMENTS = [
  "Eu acho que gostaria de usar esse sistema frequentemente.",
  "Eu achei esse sistema desnecessariamente complexo.",
  "Eu achei esse sistema fácil de usar.",
  "Eu achei que precisaria de ajuda de uma pessoa técnica para ser capaz de usar esse sistema.",
  "Eu achei que as várias funções desse sistema foram bem integradas.",
  "Eu acho que o sistema apresenta muita inconsistência.",
  "Eu imagino que a maioria das pessoas pode aprender a usar esse sistema rapidamente.",
  "Eu achei esse sistema muito pesado para usar.",
  "Eu me senti muito seguro usando o sistema.",
  "Eu precisei aprender muitas coisas antes que pudesse utilizar esse sistema.",
] as const;

/** The five points of the scale. Render each label beside its option. */
export const SUS_SCALE = [
  { value: 1, label: "Discordo fortemente" },
  { value: 2, label: "Discordo" },
  { value: 3, label: "Nem concordo nem discordo" },
  { value: 4, label: "Concordo" },
  { value: 5, label: "Concordo fortemente" },
] as const;
