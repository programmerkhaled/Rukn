// Image paths by convention (demo media lives in public/images).
// Collection hero / scroll stage photos: landscape 3:2, three per collection.

export const STAGE_RATIO = 3 / 2; // keep in sync with --stage-ratio in globals.css
const STAGE_COUNT = 3;

export const collectionStageImages = (slug) =>
  Array.from({ length: STAGE_COUNT }, (_, i) => `/images/collections/${slug}/stage-${String(i + 1).padStart(2, "0")}.avif`);

// Collection gallery (intro section): one landscape, one portrait.
export const collectionGalleryImages = (slug) => [
  { src: `/images/collections/${slug}/gallery-01.avif`, ratio: "3/2" },
  { src: `/images/collections/${slug}/gallery-02.avif`, ratio: "4/5" },
];

// Collection colour as a CSS value, from its bg-* class (works on server and client).
export const collectionColor = (collection) => `var(--color-${collection.bg.replace(/^bg-/, "")})`;

// Full-width parallax photos (16:9) and one photo per value row (4:5).
export const collectionParallaxImage = (slug, n) => `/images/collections/${slug}/parallax-${String(n).padStart(2, "0")}.avif`;
export const collectionValueImage = (slug, n) => `/images/collections/${slug}/value-${String(n).padStart(2, "0")}.avif`;
