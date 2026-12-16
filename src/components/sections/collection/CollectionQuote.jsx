import { LineReveal } from "@/components/motion/LineReveal";
import { RuknMark } from "@/components/brand/RuknMark";
import { OutroMarquee } from "./OutroMarquee";

// Collection outro + quote (AGENTS.md §5.7-4): name marquee, a large serif quote,
// then the speaker's name and role, all revealed by line.
export function CollectionQuote({ label, title, color, quote, name, role }) {
  return (
    <section aria-label={label} className="overflow-x-clip pb-section text-charcoal">
      <OutroMarquee title={title} color={color} />

      <figure className="page-grid mt-section">
        {/* The RUKN corner stands in for an opening quote mark (it never mirrors). */}
        <RuknMark className="col-span-1 mt-[0.35em] size-[calc(2.4vw*var(--s))] text-clay" />

        <blockquote className="col-span-9 col-start-2 tablet:col-span-7 mobile:col-span-4 mobile:col-start-1 mobile:mt-gutter">
          <LineReveal as="p" className="font-serif text-quote">
            {quote}
          </LineReveal>
        </blockquote>

        <figcaption className="col-span-5 col-start-2 mt-section text-body tablet:col-span-5 mobile:col-span-4 mobile:col-start-1 mobile:mt-gutter">
          <LineReveal as="p" className="font-medium">
            {name}
          </LineReveal>
          <LineReveal as="p" delay={0.09} className="opacity-70">
            {role}
          </LineReveal>
        </figcaption>
      </figure>
    </section>
  );
}
