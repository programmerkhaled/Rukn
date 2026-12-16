import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { collections, getCollection, formatSAR } from "@/lib/collections";
import {
  collectionStageImages,
  collectionGalleryImages,
  collectionParallaxImage,
  collectionValueImage,
  collectionColor,
} from "@/lib/media";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { CollectionHero } from "@/components/sections/collection/CollectionHero";
import { CollectionIntro } from "@/components/sections/collection/CollectionIntro";
import { CollectionQuote } from "@/components/sections/collection/CollectionQuote";
import { CollectionValues } from "@/components/sections/collection/CollectionValues";

// Collection page (AGENTS.md §5.7). Sections 9–10 add the projects slider, CTA and next.
// Navigations here run under the colour transition layer (§5.6), so they may block
// on the route data instead of streaming a placeholder.
export const instant = false;

export function generateStaticParams() {
  return collections.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const collection = getCollection(slug);
  if (!collection) return {};
  return {
    title: collection.title[locale],
    description: collection.summary[locale],
  };
}

export default async function CollectionPage({ params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const collection = getCollection(slug);
  if (!collection) notFound();

  const t = await getTranslations("Collection");
  const tc = await getTranslations(`Collections.${slug}`);
  const title = collection.title[locale];
  const valueTexts = tc.raw("values");

  // Full-width parallax (§5.7-5/7): yPercent -10 → 10, scale 1.2 → 1, scrub 0.3
  const parallax = (n) => (
    <ParallaxImage
      src={collectionParallaxImage(slug, n)}
      alt={t("parallaxAlt", { name: title, n })}
      amount={10}
      zoom={1.2}
      overscan={15}
      sizes="100vw"
      className="aspect-video w-full mobile:aspect-[4/5]"
    />
  );

  return (
    <>
      <CollectionHero
        title={title}
        summary={collection.summary[locale]}
        price={`${t("startingFrom")} ${formatSAR(collection.startingFrom, locale)}`}
        images={collectionStageImages(collection.slug)}
        imageAlt={t("heroAlt", { name: title })}
        bg={collection.bg}
        scrollLabel={t("scroll")}
      />
      {/* Slides over the pinned hero */}
      <div className="relative z-[1] bg-plaster">
        <CollectionIntro
          label={t("overview")}
          title={tc("intro.title")}
          body={tc("intro.body")}
          images={collectionGalleryImages(slug)}
          alts={[1, 2].map((n) => t("galleryAlt", { name: title, n }))}
        />
        <CollectionQuote
          label={t("quoteLabel")}
          title={title}
          color={collectionColor(collection)}
          quote={tc("quote.text")}
          name={tc("quote.name")}
          role={tc("quote.role")}
        />
        {parallax(1)}
        <CollectionValues
          label={t("valuesLabel")}
          rows={collection.stats.map((stat, i) => ({
            value: stat.value,
            title: stat.label[locale],
            body: valueTexts[i],
            image: collectionValueImage(slug, i + 1),
            alt: t("valueAlt", { name: title, label: stat.label[locale] }),
          }))}
        />
        {parallax(2)}
      </div>
    </>
  );
}
