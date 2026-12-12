/**
 * The site's canonical origin, used for the sitemap, robots.txt, JSON-LD and
 * Open Graph URLs. Set NEXT_PUBLIC_SITE_URL in production (see .env.example).
 * On Vercel, VERCEL_PROJECT_PRODUCTION_URL (the production domain, without a
 * scheme) is used as a fallback, so a missing variable can't leak localhost
 * URLs into production metadata.
 */
export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}
