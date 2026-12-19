// Image paths by convention (demo media lives in public/images).
// Collection hero / scroll stage photos: landscape 3:2, three per collection.

export const STAGE_RATIO = 3 / 2; // keep in sync with --stage-ratio in globals.css
const STAGE_COUNT = 3;

export const collectionStageImages = (slug) =>
  Array.from({ length: STAGE_COUNT }, (_, i) => `/images/collections/${slug}/stage-${String(i + 1).padStart(2, "0")}.webp`);

// Collection gallery (intro section): one landscape, one portrait.
export const collectionGalleryImages = (slug) => [
  { src: `/images/collections/${slug}/gallery-01.webp`, ratio: "3/2" },
  { src: `/images/collections/${slug}/gallery-02.webp`, ratio: "4/5" },
];

// Collection colour as a CSS value, from its bg-* class (works on server and client).
export const collectionColor = (collection) => `var(--color-${collection.bg.replace(/^bg-/, "")})`;

// Full-width parallax photos (16:9) and one photo per value row (4:5).
export const collectionParallaxImage = (slug, n) => `/images/collections/${slug}/parallax-${String(n).padStart(2, "0")}.webp`;
export const collectionValueImage = (slug, n) => `/images/collections/${slug}/value-${String(n).padStart(2, "0")}.webp`;

// Project cover (slider card, project hero): ≈ 52:33.7 landscape.
export const projectCoverImage = (slug) => `/images/projects/${slug}/cover.webp`;

// Project page: hero / scroll stage photos (3:2, three), one floor plan per unit type (4:3),
// gallery of four (3:2, 4:5, 4:5, 3:2).
export const projectStageImages = (slug) =>
  Array.from({ length: STAGE_COUNT }, (_, i) => `/images/projects/${slug}/stage-${String(i + 1).padStart(2, "0")}.webp`);
export const projectPlanImage = (slug, n) => `/images/projects/${slug}/plan-${String(n).padStart(2, "0")}.webp`;
export const projectGalleryImages = (slug) =>
  ["3/2", "4/5", "4/5", "3/2"].map((ratio, i) => ({ src: `/images/projects/${slug}/gallery-${String(i + 1).padStart(2, "0")}.webp`, ratio }));

// About page: scroll-stage photos (3:2, three), story gallery (3:2 + 4:5), one parallax (16:9).
export const aboutStageImages = () => Array.from({ length: STAGE_COUNT }, (_, i) => `/images/about/stage-${String(i + 1).padStart(2, "0")}.webp`);
export const aboutGalleryImages = () => [
  { src: "/images/about/gallery-01.webp", ratio: "3/2" },
  { src: "/images/about/gallery-02.webp", ratio: "4/5" },
];
export const aboutParallaxImage = () => "/images/about/parallax-01.webp";
