import { LineReveal } from "@/components/motion/LineReveal";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { SectionLabel } from "@/components/sections/SectionLabel";

// Project overview: breadcrumb back to the collection, intro H2 + paragraph (line reveal,
// §5.1), then the key facts as a definition list on the grid (3 per row on desktop).
export function ProjectOverview({ slug, breadcrumb, label, title, body, specs }) {
  return (
    <section aria-labelledby={`project-intro-title-${slug}`} className="page-grid py-stack text-charcoal">
      <nav aria-label={breadcrumb.label} className="col-span-full mb-block text-nav">
        <ol className="flex flex-wrap items-center gap-[0.6em]">
          <li>
            <TransitionLink href={breadcrumb.href} className="link-underline focus-corners">
              {breadcrumb.parent}
            </TransitionLink>
          </li>
          <li aria-hidden="true" className="opacity-40">
            /
          </li>
          <li aria-current="page" className="opacity-70">
            {breadcrumb.current}
          </li>
        </ol>
      </nav>

      <SectionLabel index={1} className="col-span-full mb-gutter">
        {label}
      </SectionLabel>

      <LineReveal as="h2" id={`project-intro-title-${slug}`} className="col-span-9 font-display text-h2 tablet:col-span-8 mobile:col-span-4">
        {title}
      </LineReveal>
      <LineReveal
        as="p"
        className="col-span-5 col-start-7 mt-block text-body tablet:col-span-5 tablet:col-start-4 mobile:col-span-4 mobile:col-start-1 mobile:mt-gutter"
      >
        {body}
      </LineReveal>

      <dl className="col-span-full mt-block grid grid-cols-subgrid gap-y-gutter">
        {specs.map(({ label: term, value, latin }) => (
          <div key={term} className="col-span-4 border-t border-stone pt-[1em]">
            <dt className="text-nav opacity-70">{term}</dt>
            <dd>
              <LineReveal as="p" lang={latin ? "en" : undefined} className="mt-[0.4em] text-h3">
                {value}
              </LineReveal>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
