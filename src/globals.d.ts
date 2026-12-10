// Tells TypeScript that translations.ts adds a list of Bangla text to the browser's window object.
interface Window {
  TRANSLATIONS_BN?: Record<string, string>;
}
