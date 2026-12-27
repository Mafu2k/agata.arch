export function siteUrl() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = process.env.SITE_URL || (host ? `https://${host}` : 'http://localhost:3000');
  return new URL(url);
}
