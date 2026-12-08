/** Pure domain entity for a researcher session. */
export class Session {
  constructor(
    public readonly id: string,
    public readonly researcherId: string,
    public readonly tokenHash: string,
    public readonly expiresAt: Date,
    public readonly createdAt: Date,
  ) {}

  isExpired(now: Date = new Date()): boolean {
    return this.expiresAt.getTime() <= now.getTime();
  }
}
