/**
 * Shared email checks used by the waitlist form and the server route.
 * The server re-validates every submission. The client check is only for feedback.
 */

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export const MAX_EMAIL_LENGTH = 254;

export function isValidEmail(value: string): boolean {
  const email = value.trim();

  if (email.length === 0 || email.length > MAX_EMAIL_LENGTH) {
    return false;
  }

  if (email.includes("..")) {
    return false;
  }

  return EMAIL_PATTERN.test(email);
}
