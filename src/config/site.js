// Site origin for metadata, sitemap, robots and OG: an explicit NEXT_PUBLIC_SITE_URL (custom
// domain) wins, then the Vercel production domain (set by Vercel at build time), then local dev.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteConfig = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000"),
  name: { ar: "ركن", en: "RUKN" },
  tagline: { ar: "نبني ما يبقى", en: "Built to Remain" },
  founded: 2011, // ديمو
  description: {
    ar: "ركن للتطوير العقاري: شقق وفلل بتصميم معاصر مستوحى من العمارة النجدية على ساحل جدة وفي قلب الرياض.",
    en: "RUKN Developments: contemporary apartments and villas inspired by Najdi architecture on the Jeddah coast and in the heart of Riyadh.",
  },
  // Real contact details of the site author: the demo doubles as a way to reach the author.
  contact: {
    whatsapp: "970599718309", // wa.me format: country code + number, no "+"
    email: "khaled@programmerkhaled.com",
    phone: "+970 59 971 8309",
  },
};
