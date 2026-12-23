// Bundle the country flags with the site (no external image service or emoji font required).
export const COUNTRY_FLAG_URLS = import.meta.glob<string>('/node_modules/flag-icons/flags/4x3/*.svg', {
  eager: true, query: '?url&no-inline', import: 'default',
});
