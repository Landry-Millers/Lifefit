import crypto from "node:crypto";

export function tokenHash(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}
