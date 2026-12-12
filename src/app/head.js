/** A page's <head> in both languages: its title, description, address, language pair and preview. */
export function pageHead(route, lang, { title, description }) {
  const clean = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'),
    at = (name) => `https://dibslyapp.com/${name}`,
    uk = route.includes('-uk.') ? route : route.replace('.html', '-uk.html'),
    image = at(`assets/brand/og-${lang}-2026-12.jpg`);
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${clean(title)}</title>
<meta name="description" content="${clean(description)}">
<link rel="canonical" href="${at(route)}">
<link rel="alternate" hreflang="uk" href="${at(uk)}">
<link rel="alternate" hreflang="en" href="${at(uk.replace('-uk.html', '.html'))}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Dibsly">
<meta property="og:title" content="${clean(title)}">
<meta property="og:description" content="${clean(description)}">
<meta property="og:url" content="${at(route)}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${image}">
<link rel="icon" type="image/png" href="assets/brand/favicon.png">
<link rel="apple-touch-icon" href="assets/brand/apple-touch-icon.png">`;
}
