const DEFAULT_SITE_URL = "http://localhost:3000";

/**
 * The public URL is configurable because previews and localhost need different
 * origins. Only http(s) URLs are accepted so it cannot become an open redirect.
 */
export function getSiteUrl(): URL {
  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL;

  try {
    const url = new URL(rawUrl);
    if (url.protocol === "http:" || url.protocol === "https:") return url;
  } catch {
    // Use localhost below when a deployment variable is malformed.
  }

  return new URL(DEFAULT_SITE_URL);
}
