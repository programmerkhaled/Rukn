import { LineReveal } from "@/components/motion/LineReveal";
import { ParallaxImage } from "@/components/motion/ParallaxImage";

// Collection values / stats (AGENTS.md §5.7-6): three rows, each with a number, a title,
// a description and a photo. Photos drift (yPercent ±8, scrub 0.3); texts reveal by line.
// Desktop row: (index) · number + title · description · photo, on the 12-column grid.
const ROW_PARALLAX = { amount: 8, overscan: 10 };

export function CollectionValues({ label, rows }) {
  return (
    <section aria-labelledby="collection-values-title" className="py-section text-charcoal">
      <div className="page-grid mb-section">
        <h2 id="collection-values-title" className="col-span-full flex items-center gap-[0.6em] text-nav">
          <span lang="en">(02)</span>
          <span aria-hidden="true" className="h-px w-[3em] bg-stone" />
          <span>{label}</span>
        </h2>
      </div>

      <ol className="px-page">
        {rows.map((row, i) => (
          <li key={row.title} className="page-cols border-t border-stone pt-gutter pb-section last:pb-0">
            <span lang="en" className="col-span-1 text-nav tablet:col-span-8 mobile:col-span-4">
              ({String(i + 1).padStart(2, "0")})
            </span>

            <div className="col-span-5 tablet:col-span-5 tablet:row-start-2 mobile:col-span-4">
              <LineReveal as="p" lang="en" className="font-display text-stat">
                {row.value}
              </LineReveal>
              <LineReveal as="h3" className="mt-[0.4em] text-h3">
                {row.title}
              </LineReveal>
            </div>

            <LineReveal
              as="p"
              className="col-span-3 self-end text-body tablet:col-span-5 tablet:row-start-3 tablet:mt-gutter mobile:col-span-4"
            >
              {row.body}
            </LineReveal>

            <ParallaxImage
              src={row.image}
              alt={row.alt}
              {...ROW_PARALLAX}
              style={{ aspectRatio: "4/5" }}
              sizes="(max-width: 650px) 70vw, (max-width: 1024px) 33vw, 23vw"
              className="col-span-3 tablet:col-span-3 tablet:col-start-6 tablet:row-span-2 tablet:row-start-2 mobile:col-span-3 mobile:col-start-2 mobile:row-span-1 mobile:row-start-4 mobile:mt-gutter"
            />
          </li>
        ))}
      </ol>
    </section>
  );
}
