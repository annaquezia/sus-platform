/**
 * Pure domain entity for a researcher account.
 * No framework imports: it only describes the business concept.
 */
export class Researcher {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: string,
    public readonly passwordHash: string,
    public readonly createdAt: Date,
  ) {}
}
