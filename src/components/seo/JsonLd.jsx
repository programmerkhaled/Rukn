import { jsonLd } from "@/lib/seo";

// Structured data as a plain <script> (not next/script: it is data, not code).
export function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(data)} />;
}
