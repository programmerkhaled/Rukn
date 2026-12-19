import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { collections, getCollection, getCollectionProjects, getNextCollection, formatSAR } from "@/lib/collections";
import {
  collectionStageImages,
  collectionGalleryImages,
  collectionParallaxImage,
  collectionValueImage,
  collectionColor,
  projectCoverImage,
} from "@/lib/media";
import { pageMetadata, breadcrumbLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { CollectionHero } from "@/components/sections/collection/CollectionHero";
import { CollectionIntro } from "@/components/sections/collection/CollectionIntro";
import { CollectionQuote } from "@/components/sections/collection/CollectionQuote";
import { CollectionValues } from "@/components/sections/collection/CollectionValues";
import { ProjectsSlider } from "@/components/sections/collection/ProjectsSlider";
import { CollectionCta } from "@/components/sections/collection/CollectionCta";
import { NextCollection } from "@/components/sections/collection/NextCollection";

// Collection page (AGENTS.md §5.7): hero + scroll stage, intro, quote, parallax, values,
// parallax, projects slider, CTA, next collection.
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
  const t = await getTranslations({ locale, namespace: `Collections.${slug}.intro` });
  return pageMetadata({ locale, path: `/collections/${slug}`, title: collection.title[locale], description: t("body") });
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
  const next = getNextCollection(slug);
  const nextTitle = next.title[locale];
  const price = (value) => `${t("startingFrom")} ${formatSAR(value, locale)}`;
  const projectItems = getCollectionProjects(slug).map((project) => ({
    href: `/projects/${project.slug}`,
    name: project.name[locale],
    city: project.city[locale],
    meta: [
      t("units", { count: project.units }),
      t("area", { area: project.area }),
      t("handover", { date: project.delivery[locale] }),
    ].join(" · "),
    price: price(project.startingFrom),
    image: projectCoverImage(project.slug),
    alt: t("projectAlt", { name: project.name[locale], city: project.city[locale] }),
    color: collectionColor(collection),
  }));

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
      <JsonLd data={breadcrumbLd(locale, [{ name: title, path: `/collections/${slug}` }])} />
      <CollectionHero
        title={title}
        summary={collection.summary[locale]}
        price={price(collection.startingFrom)}
        images={collectionStageImages(collection.slug)}
        imageAlt={t("heroAlt", { name: title })}
        bg={collection.bg}
        scrollLabel={t("scroll")}
      />
      {/* Slides over the pinned hero */}
      <div className="relative z-[1] bg-plaster">
        <CollectionIntro
          slug={slug}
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
          slug={slug}
          label={t("valuesLabel")}
          rows={collection.stats.map((stat, i) => ({
            value: typeof stat.value === "object" ? stat.value[locale] : stat.value,
            title: stat.label[locale],
            body: valueTexts[i],
            image: collectionValueImage(slug, i + 1),
            alt: t("valueAlt", { name: title, label: stat.label[locale] }),
          }))}
        />
        {parallax(2)}
        <ProjectsSlider title={t("projectsLabel")} label={t("sliderLabel", { name: title })} items={projectItems} />
        <CollectionCta slug={slug} title={tc("cta")} action={t("talkToUs")} note={t("ctaNote")} />
        <NextCollection
          slug={slug}
          href={`/collections/${next.slug}`}
          label={t("nextLabel")}
          index={`${String(collections.indexOf(next) + 1).padStart(2, "0")} / ${String(collections.length).padStart(2, "0")}`}
          title={nextTitle}
          summary={next.summary[locale]}
          hint={t("nextHint")}
          color={collectionColor(next)}
        />
      </div>
    </>
  );
}
