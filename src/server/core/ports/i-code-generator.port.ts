/**
 * Port for short, unguessable codes: the participant link of a study and the
 * code that identifies each response.
 */
export interface ICodeGenerator {
  generate(length: number): string;
}
