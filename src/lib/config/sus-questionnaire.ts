/**
 * The SUS instrument as shown to participants (FR-04).
 *
 * The order and polarity of the ten statements must not change (BR-01): odd
 * items are positive, even items are negative, and the scoring in
 * `src/domain/sus.mts` depends on it.
 *
 * TODO(team): this is the Brazilian Portuguese wording commonly used in the
 * literature. Confirm it against the version the study adopts before
 * collecting real data.
 */
export const SUS_STATEMENTS = [
  "Eu acho que gostaria de usar esse sistema com frequência.",
  "Eu acho o sistema desnecessariamente complexo.",
  "Eu achei o sistema fácil de usar.",
  "Eu acho que precisaria de ajuda de uma pessoa com conhecimentos técnicos para usar o sistema.",
  "Eu acho que as várias funções do sistema estão muito bem integradas.",
  "Eu acho que o sistema apresenta muita inconsistência.",
  "Eu imagino que as pessoas aprenderão como usar esse sistema rapidamente.",
  "Eu achei o sistema atrapalhado de usar.",
  "Eu me senti confiante ao usar o sistema.",
  "Eu precisei aprender várias coisas novas antes de conseguir usar o sistema.",
] as const;

/** The five points of the scale. Render each label beside its option. */
export const SUS_SCALE = [
  { value: 1, label: "Discordo totalmente" },
  { value: 2, label: "Discordo" },
  { value: 3, label: "Nem concordo nem discordo" },
  { value: 4, label: "Concordo" },
  { value: 5, label: "Concordo totalmente" },
] as const;
