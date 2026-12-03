/**
 * Google tag ids that are safe to embed in a script tag.
 * GA4 ids look like G-ABC123. Tag manager ids look like GTM-ABC123.
 */
const ANALYTICS_ID_PATTERN = /^(?:G-[A-Z0-9]{4,}|GTM-[A-Z0-9]{4,})$/;

export function sanitizeAnalyticsId(value: string | undefined): string {
  const id = (value || "").trim();

  if (!ANALYTICS_ID_PATTERN.test(id)) {
    return "";
  }

  if (/X{4,}/i.test(id)) {
    return "";
  }

  return id;
}
