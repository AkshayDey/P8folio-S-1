// Tells TypeScript about the extra values this site stores on the browser's window object.
interface SiteConfig {
  supabaseUrl: string;
  supabaseKey: string;
}

interface Window {
  TRANSLATIONS_BN?: Record<string, string>;
  SITE_CONFIG?: SiteConfig;
}
