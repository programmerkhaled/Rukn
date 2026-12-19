import { LineReveal } from "@/components/motion/LineReveal";
import { RevealImage } from "@/components/motion/RevealImage";
import { RuknMark } from "@/components/brand/RuknMark";
import { SectionLabel } from "@/components/sections/SectionLabel";

// Founder's word: a portrait photo on the start side, the quote large on the end side.
// No marquee (that is the collections' outro).
export function AboutFounder({ index, label, quote, name, role, image, alt }) {
  return (
    <section aria-labelledby="about-founder" className="page-grid items-end bg-sand-veil py-section text-charcoal">
      <SectionLabel index={index} id="about-founder" className="col-span-full mb-block">
        {label}
      </SectionLabel>
      <RevealImage
        src={image}
        alt={alt}
        sizes="(max-width: 650px) 92vw, (max-width: 1024px) 45vw, 30vw"
        className="col-span-4 aspect-[4/5] mobile:col-span-4"
      />
      <figure className="col-span-7 col-start-6 tablet:col-span-4 tablet:col-start-5 mobile:col-span-4 mobile:col-start-1 mobile:mt-block">
        <RuknMark className="mb-gutter size-[calc(2.4vw*var(--s))] text-clay" />
        <blockquote>
          <LineReveal as="p" className="font-serif text-quote">
            {quote}
          </LineReveal>
        </blockquote>
        <figcaption className="mt-block text-body">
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
