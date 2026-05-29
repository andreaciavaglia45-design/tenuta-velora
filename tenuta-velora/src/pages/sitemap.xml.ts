import siteData from "../data/site.json";
import wines from "../data/wines.json";
import journal from "../data/journal.json";

const staticPages = [
  "/",
  "/la-tenuta/",
  "/i-vini/",
  "/esperienze/",
  "/territorio/",
  "/journal/",
  "/contatti/",
  "/case-study/"
];

export function GET() {
  const urls = [
    ...staticPages,
    ...wines.map((wine) => `/i-vini/${wine.slug}/`),
    ...journal.map((article) => `/journal/${article.slug}/`)
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => `  <url><loc>${new URL(path, siteData.url).toString()}</loc></url>`).join("\n")}
</urlset>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8"
    }
  });
}
