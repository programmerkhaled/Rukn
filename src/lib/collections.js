// بيانات ديمو. الكلاسات مكتوبة كاملة (bg-seafront) عشان Tailwind يلقطها وقت الـ build.

export const collections = [
  {
    slug: "seafront",
    bg: "bg-seafront",
    image: "/images/collections/seafront.avif",
    title: { ar: "على البحر", en: "Seafront" },
    summary: { ar: "شقق وفلل على الواجهة البحرية", en: "Waterfront apartments & villas" },
    startingFrom: 950000,
    stats: [
      { value: "3", label: { ar: "مشاريع قائمة", en: "Active projects" } },
      { value: "412", label: { ar: "وحدة سكنية", en: "Residences" } },
      { value: "2027", label: { ar: "أول تسليم", en: "First handover" } },
    ],
  },
  {
    slug: "oases",
    bg: "bg-oasis",
    image: "/images/collections/oases.avif",
    title: { ar: "واحات", en: "Oases" },
    summary: { ar: "مجمّعات خضراء وحدائق", en: "Green communities & parks" },
    startingFrom: 1200000,
    stats: [
      { value: "2", label: { ar: "مجمّع سكني", en: "Communities" } },
      { value: "60%", label: { ar: "مساحات خضراء", en: "Green space" } },
      { value: "2028", label: { ar: "أول تسليم", en: "First handover" } },
    ],
  },
  {
    slug: "city-core",
    bg: "bg-city",
    image: "/images/collections/city-core.avif",
    title: { ar: "قلب المدينة", en: "City Core" },
    summary: { ar: "شقق حضرية قريبة من كل شي", en: "Urban living, close to everything" },
    startingFrom: 780000,
    stats: [
      { value: "4", label: { ar: "أبراج سكنية", en: "Towers" } },
      { value: "5 د", label: { ar: "عن المترو", en: "To the metro" } },
      { value: "2027", label: { ar: "أول تسليم", en: "First handover" } },
    ],
  },
  {
    slug: "rare",
    bg: "bg-rare",
    image: "/images/collections/rare.avif",
    title: { ar: "نوادر", en: "Rare" },
    summary: { ar: "مفاهيم فريدة بكمية محدودة", en: "One-of-a-kind, limited editions" },
    startingFrom: 4500000,
    stats: [
      { value: "1", label: { ar: "برج أيقوني", en: "Landmark tower" } },
      { value: "24", label: { ar: "وحدة فقط", en: "Residences only" } },
      { value: "2029", label: { ar: "التسليم", en: "Handover" } },
    ],
  },
];

export const projects = [
  {
    slug: "rukn-shoreline",
    collection: "seafront",
    name: { ar: "ركن الشاطئ", en: "Rukn Shoreline" },
    city: { ar: "جدة", en: "Jeddah" },
    units: 128,
    area: "140 – 420",
    delivery: { ar: "الربع 4 · 2028", en: "Q4 · 2028" },
    startingFrom: 950000,
    paymentPlan: [
      { percent: 10, label: { ar: "حجز", en: "Booking" } },
      { percent: 40, label: { ar: "أثناء البناء", en: "During construction" } },
      { percent: 50, label: { ar: "عند الاستلام", en: "On handover" } },
    ],
  },
];

export const getCollection = (slug) => collections.find((c) => c.slug === slug);
export const getNextCollection = (slug) => {
  const i = collections.findIndex((c) => c.slug === slug);
  return collections[(i + 1) % collections.length];
};

// أرقام لاتينية بالعربي (أوضح بالأسعار)، وعملة الريال
export const formatSAR = (value, locale) =>
  new Intl.NumberFormat(locale === "ar" ? "ar-SA-u-nu-latn" : "en-SA", {
    style: "currency",
    currency: "SAR",
    maximumFractionDigits: 0,
  }).format(value);
