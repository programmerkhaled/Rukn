import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { projects, getProject, getNextProject, getCollection, formatSAR, MILESTONES, PROGRESS_UPDATED } from "@/lib/collections";
import { collectionColor, projectCoverImage, projectStageImages, projectPlanImage, projectGalleryImages } from "@/lib/media";
import { pageMetadata, breadcrumbLd, listingLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { CollectionHero } from "@/components/sections/collection/CollectionHero";
import { CollectionCta } from "@/components/sections/collection/CollectionCta";
import { NextCollection } from "@/components/sections/collection/NextCollection";
import { ProjectOverview } from "@/components/sections/project/ProjectOverview";
import { UnitPlans } from "@/components/sections/project/UnitPlans";
import { PaymentPlan } from "@/components/sections/project/PaymentPlan";
import { ConstructionProgress } from "@/components/sections/project/ConstructionProgress";
import { ProjectGallery } from "@/components/sections/project/ProjectGallery";

// Project page (RUKN addition, CLAUDE.md section 12), in the collection page's motion language:
// hero + scroll stage on the collection colour, overview + key facts, floor plans,
// payment plan 10/40/50, construction progress, gallery, register interest, next project.
// Navigations here run under the colour transition layer (§5.6), like collection pages.
export const instant = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const t = await getTranslations({ locale, namespace: `Projects.${slug}` });
  return pageMetadata({ locale, path: `/projects/${slug}`, title: project.name[locale], description: t("body") });
}

// Milestone status from the overall progress: done once progress reaches its end point.
const milestoneStatus = (milestones, progress) => {
  const current = milestones.findIndex((m) => progress < m.at);
  return milestones.map((m, i) => (i < current || current === -1 ? "done" : i === current ? "current" : "upcoming"));
};

export default async function ProjectPage({ params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const project = getProject(slug);
  if (!project) notFound();

  const t = await getTranslations("Project");
  const tc = await getTranslations("Collection");
  const tp = await getTranslations(`Projects.${slug}`);
  const collection = getCollection(project.collection);
  const name = project.name[locale];
  const sar = (value) => formatSAR(value, locale);
  const statuses = milestoneStatus(MILESTONES, project.progress);
  const lead = `p:${slug}`;
  const place = [project.district[locale], project.city[locale]].join(locale === "ar" ? "، " : ", ");

  const next = getNextProject(slug);
  const nextName = next.name[locale];
  const nextCollection = getCollection(next.collection);

  return (
    <>
      <JsonLd data={listingLd({ locale, project, description: tp("body"), images: [projectCoverImage(slug), ...projectStageImages(slug)] })} />
      <JsonLd
        data={breadcrumbLd(locale, [
          { name: collection.title[locale], path: `/collections/${collection.slug}` },
          { name, path: `/projects/${slug}` },
        ])}
      />
      <CollectionHero
        title={name}
        summary={`${project.kind[locale]} · ${place}`}
        price={`${tc("startingFrom")} ${sar(project.startingFrom)}`}
        images={projectStageImages(slug)}
        imageAlt={t("heroAlt", { name })}
        bg={collection.bg}
        scrollLabel={tc("scroll")}
      />
      {/* Slides over the pinned hero */}
      <div className="relative z-[1] bg-plaster">
        <ProjectOverview
          slug={slug}
          breadcrumb={{
            label: t("breadcrumb"),
            href: `/collections/${collection.slug}`,
            parent: collection.title[locale],
            current: name,
          }}
          label={t("overview")}
          title={tp("intro")}
          body={tp("body")}
          specs={[
            { label: t("specs.location"), value: place },
            { label: t("specs.kind"), value: project.kind[locale] },
            { label: t("specs.units"), value: t("unitsValue", { count: project.units }) },
            { label: t("specs.area"), value: t("areaValue", { area: project.area }) },
            { label: t("specs.handover"), value: project.delivery[locale] },
            { label: t("specs.from"), value: sar(project.startingFrom) },
          ]}
        />
        <UnitPlans
          slug={slug}
          label={t("plansLabel")}
          title={t("plansTitle")}
          tabsLabel={t("plansTabs")}
          lead={lead}
          labels={{ beds: t("beds"), baths: t("baths"), area: t("area"), from: t("from"), ask: t("askUnit") }}
          units={project.unitTypes.map((unit, i) => ({
            name: unit.name[locale],
            beds: unit.beds,
            baths: unit.baths,
            area: t("areaValue", { area: unit.area }),
            price: sar(unit.startingFrom),
            image: projectPlanImage(slug, i + 1),
            alt: t("planAlt", { unit: unit.name[locale], name }),
          }))}
        />
        <PaymentPlan
          slug={slug}
          label={t("paymentLabel")}
          title={t("paymentTitle")}
          note={t("paymentNote")}
          steps={project.paymentPlan.map((step, i) => ({
            percent: step.percent,
            label: step.label[locale],
            body: t.raw("paymentSteps")[i],
          }))}
        />
        <ConstructionProgress
          slug={slug}
          label={t("progressLabel")}
          title={t("progressTitle")}
          progress={project.progress}
          updated={t("updated", { date: PROGRESS_UPDATED[locale] })}
          statusLabels={t.raw("status")}
          milestones={MILESTONES.map((m, i) => ({ at: m.at, label: m.label[locale], status: statuses[i] }))}
        />
        <ProjectGallery
          slug={slug}
          label={t("galleryLabel")}
          images={projectGalleryImages(slug)}
          alts={[1, 2, 3, 4].map((n) => t("galleryAlt", { name, n }))}
        />
        <CollectionCta slug={slug} lead={lead} title={t("ctaTitle", { name })} action={tc("talkToUs")} note={tc("ctaNote")} />
        <NextCollection
          slug={slug}
          href={`/projects/${next.slug}`}
          label={t("nextLabel")}
          index={`${String(projects.indexOf(next) + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`}
          title={nextName}
          summary={`${nextCollection.title[locale]} · ${next.city[locale]}`}
          hint={tc("nextHint")}
          color={collectionColor(nextCollection)}
        />
      </div>
    </>
  );
}
