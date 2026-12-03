/**
 * Accept only https URLs for links that can be overridden by environment variables.
 * Anything else falls back to the built-in https URL.
 */
export function httpsUrl(value: string | undefined, fallback: string): string {
  const candidate = (value || "").trim();

  if (!candidate) {
    return fallback;
  }

  try {
    const url = new URL(candidate);

    if (url.protocol !== "https:" || url.username || url.password) {
      return fallback;
    }

    return url.href;
  } catch {
    return fallback;
  }
}
