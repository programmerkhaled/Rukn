import { absoluteUrl } from "@/lib/seo";

// robots.txt: everything is public (API routes aside).
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" }, // never block /_next: Google renders with its CSS / JS
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
