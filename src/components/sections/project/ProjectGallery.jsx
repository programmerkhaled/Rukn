import { RevealImage } from "@/components/motion/RevealImage";
import { SectionLabel } from "@/components/sections/SectionLabel";

// Project gallery: four photos on the grid in two staggered rows (wide + tall, tall + wide),
// each opening from the bottom as it enters (RevealImage).
const LAYOUT = [
  { className: "col-span-7 tablet:col-span-5 mobile:col-span-4", sizes: "(max-width: 650px) 92vw, (max-width: 1024px) 57vw, 57vw" },
  { className: "col-span-4 col-start-9 tablet:col-span-3 tablet:col-start-6 mobile:col-span-3 mobile:col-start-2", sizes: "(max-width: 650px) 70vw, (max-width: 1024px) 33vw, 31vw", delay: 0.12 },
  { className: "col-span-4 col-start-2 tablet:col-span-3 tablet:col-start-1 mobile:col-span-3 mobile:col-start-1", sizes: "(max-width: 650px) 70vw, (max-width: 1024px) 33vw, 31vw" },
  { className: "col-span-6 col-start-7 tablet:col-span-5 tablet:col-start-4 mobile:col-span-4", sizes: "(max-width: 650px) 92vw, (max-width: 1024px) 57vw, 48vw", delay: 0.12 },
];

export function ProjectGallery({ slug, label, images, alts }) {
  return (
    <section aria-labelledby={`gallery-title-${slug}`} className="page-grid py-stack text-charcoal">
      <SectionLabel index={5} as="h2" id={`gallery-title-${slug}`} className="col-span-full mb-block">
        {label}
      </SectionLabel>
      <div className="col-span-full grid grid-cols-subgrid items-end gap-y-block mobile:gap-y-gutter">
        {images.map((image, i) => (
          <RevealImage
            key={image.src}
            src={image.src}
            alt={alts[i]}
            style={{ aspectRatio: image.ratio }}
            delay={LAYOUT[i].delay}
            sizes={LAYOUT[i].sizes}
            className={LAYOUT[i].className}
          />
        ))}
      </div>
    </section>
  );
}
