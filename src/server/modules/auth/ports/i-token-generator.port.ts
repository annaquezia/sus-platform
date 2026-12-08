export interface GeneratedToken {
  /** Value handed to the browser in the session cookie. */
  plain: string;
  /** Value stored in the database. */
  hash: string;
}

export interface ITokenGenerator {
  generate(): GeneratedToken;
  hash(plain: string): string;
}
