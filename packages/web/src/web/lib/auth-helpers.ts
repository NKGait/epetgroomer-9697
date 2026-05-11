/**
 * Dev-mode auto-password: deterministic password from email.
 * This lets us offer email-only auth (no password field) by generating
 * a consistent password behind the scenes. Same email always = same password.
 */
export function derivePassword(email: string): string {
  return `ePG!2026_${email.toLowerCase().trim()}_secure`;
}
