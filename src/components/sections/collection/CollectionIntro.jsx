import { LineReveal } from "@/components/motion/LineReveal";
import { RevealImage } from "@/components/motion/RevealImage";

// Collection intro + gallery (AGENTS.md §5.7-3): H2 in lines, a paragraph, two photos.
// Desktop: title over 9 columns, paragraph offset to the end half, then a wide photo
// at the start and a tall one at the end, dropped to the bottom.
export function CollectionIntro({ slug, label, title, body, images, alts }) {
  const [wide, tall] = images;

  return (
    <section aria-labelledby={`collection-intro-title-${slug}`} className="page-grid py-stack text-charcoal">
      <p className="col-span-full mb-gutter flex items-center gap-[0.6em] text-nav">
        <span lang="en">(01)</span>
        <span aria-hidden="true" className="h-px w-[3em] bg-stone" />
        <span>{label}</span>
      </p>

      <LineReveal
        as="h2"
        id={`collection-intro-title-${slug}`}
        className="col-span-9 font-display text-h2 tablet:col-span-8 mobile:col-span-4"
      >
        {title}
      </LineReveal>

      <LineReveal
        as="p"
        className="col-span-5 col-start-7 mt-block text-body tablet:col-span-5 tablet:col-start-4 mobile:col-span-4 mobile:col-start-1 mobile:mt-gutter"
      >
        {body}
      </LineReveal>

      <div className="col-span-full mt-block grid grid-cols-subgrid items-end gap-y-gutter">
        <RevealImage
          src={wide.src}
          alt={alts[0]}
          style={{ aspectRatio: wide.ratio }}
          sizes="(max-width: 650px) 92vw, (max-width: 1024px) 70vw, 57vw"
          className="col-span-7 tablet:col-span-6 mobile:col-span-4"
        />
        <RevealImage
          src={tall.src}
          alt={alts[1]}
          style={{ aspectRatio: tall.ratio }}
          delay={0.12}
          sizes="(max-width: 650px) 70vw, (max-width: 1024px) 33vw, 23vw"
          className="col-span-3 col-start-10 tablet:col-span-3 tablet:col-start-6 mobile:col-span-3 mobile:col-start-2"
        />
      </div>
    </section>
  );
}
