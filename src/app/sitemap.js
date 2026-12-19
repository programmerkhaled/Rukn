import { routing } from "@/i18n/routing";
import { collections, projects } from "@/lib/collections";
import { absoluteUrl, languageAlternates, localePath } from "@/lib/seo";

// sitemap.xml: every page in every locale, each with its hreflang alternates.
// ---- Tweakable values ----
const LAST_MODIFIED = "2026-12-01"; // demo content date (fixed: keeps the route static)

const PAGES = [
  { path: "", priority: 1, changeFrequency: "monthly" },
  { path: "/about", priority: 0.6, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.6, changeFrequency: "yearly" },
  ...collections.map((c) => ({ path: `/collections/${c.slug}`, priority: 0.9, changeFrequency: "monthly" })),
  ...projects.map((p) => ({ path: `/projects/${p.slug}`, priority: 0.8, changeFrequency: "weekly" })), // progress updates
];

export default function sitemap() {
  return PAGES.flatMap(({ path, priority, changeFrequency }) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(localePath(locale, path)),
      lastModified: LAST_MODIFIED,
      changeFrequency,
      priority,
      alternates: { languages: languageAlternates(path, absoluteUrl) },
    })),
  );
}
