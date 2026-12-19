// بيانات ديمو. الكلاسات مكتوبة كاملة (bg-seafront) عشان Tailwind يلقطها وقت الـ build.
// قيمة الرقم (stats.value) نص واحد للغتين، أو { ar, en } لما فيها كلمة.

export const collections = [
  {
    slug: "seafront",
    bg: "bg-seafront",
    image: "/images/collections/seafront.webp",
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
    image: "/images/collections/oases.webp",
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
    image: "/images/collections/city-core.webp",
    title: { ar: "قلب المدينة", en: "City Core" },
    summary: { ar: "شقق حضرية قريبة من كل شيء", en: "Urban living, close to everything" },
    startingFrom: 780000,
    stats: [
      { value: "4", label: { ar: "أبراج سكنية", en: "Towers" } },
      { value: { ar: "5 د", en: "5 min" }, label: { ar: "عن المترو", en: "To the metro" } },
      { value: "2027", label: { ar: "أول تسليم", en: "First handover" } },
    ],
  },
  {
    slug: "rare",
    bg: "bg-rare",
    image: "/images/collections/rare.webp",
    title: { ar: "نوادر", en: "Rare" },
    summary: { ar: "بيوت فريدة بعدد محدود", en: "One-of-a-kind, in limited number" },
    startingFrom: 4500000,
    stats: [
      { value: "1", label: { ar: "برج أيقوني", en: "Landmark tower" } },
      { value: "24", label: { ar: "وحدة فقط", en: "Residences only" } },
      { value: "2029", label: { ar: "التسليم", en: "Handover" } },
    ],
  },
];

// خطة الدفع نفسها لكل المشاريع (10 / 40 / 50)
const PAYMENT_PLAN = [
  { percent: 10, label: { ar: "حجز", en: "Booking" } },
  { percent: 40, label: { ar: "أثناء البناء", en: "During construction" } },
  { percent: 50, label: { ar: "عند الاستلام", en: "On handover" } },
];

// مراحل الإنشاء (at = نسبة الإنجاز اللي بتخلص عندها المرحلة)، وتاريخ آخر تحديث للتقدّم
export const MILESTONES = [
  { at: 15, label: { ar: "الحفر والأساسات", en: "Excavation & foundations" } },
  { at: 50, label: { ar: "الهيكل الخرساني", en: "Concrete structure" } },
  { at: 70, label: { ar: "الواجهات", en: "Façades" } },
  { at: 95, label: { ar: "التشطيبات والأنظمة", en: "Finishes & systems" } },
  { at: 100, label: { ar: "التسليم", en: "Handover" } },
];
export const PROGRESS_UPDATED = { ar: "نوفمبر 2026", en: "November 2026" };

// الأرقام متوافقة مع stats كل مجموعة (عدد المشاريع والوحدات وسنة أول تسليم)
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
    paymentPlan: PAYMENT_PLAN,
    district: { ar: "الكورنيش الشمالي", en: "North Corniche" },
    kind: { ar: "شقق وبنتهاوس", en: "Apartments & penthouses" },
    progress: 42, // % of construction, see MILESTONES
    unitTypes: [
      { name: { ar: "شقة غرفتين", en: "2-bed apartment" }, beds: 2, baths: 2, area: 140, startingFrom: 950000 },
      { name: { ar: "شقة 3 غرف", en: "3-bed apartment" }, beds: 3, baths: 3, area: 210, startingFrom: 1400000 },
      { name: { ar: "بنتهاوس", en: "Penthouse" }, beds: 4, baths: 5, area: 420, startingFrom: 3200000 },
    ],
  },
  {
    slug: "rukn-marina",
    collection: "seafront",
    name: { ar: "ركن المرسى", en: "Rukn Marina" },
    city: { ar: "جدة", en: "Jeddah" },
    units: 172,
    area: "180 – 520",
    delivery: { ar: "الربع 2 · 2028", en: "Q2 · 2028" },
    startingFrom: 1350000,
    paymentPlan: PAYMENT_PLAN,
    district: { ar: "أبحر الجنوبية", en: "South Obhur" },
    kind: { ar: "شقق وفلل", en: "Apartments & villas" },
    progress: 55, // % of construction, see MILESTONES
    unitTypes: [
      { name: { ar: "شقة 3 غرف", en: "3-bed apartment" }, beds: 3, baths: 3, area: 180, startingFrom: 1350000 },
      { name: { ar: "تاون هاوس", en: "Townhouse" }, beds: 4, baths: 4, area: 300, startingFrom: 2200000 },
      { name: { ar: "فيلا", en: "Villa" }, beds: 5, baths: 6, area: 520, startingFrom: 3900000 },
    ],
  },
  {
    slug: "rukn-obhur",
    collection: "seafront",
    name: { ar: "ركن أبحر", en: "Rukn Obhur" },
    city: { ar: "جدة", en: "Jeddah" },
    units: 112,
    area: "320 – 760",
    delivery: { ar: "الربع 4 · 2027", en: "Q4 · 2027" },
    startingFrom: 2900000,
    paymentPlan: PAYMENT_PLAN,
    district: { ar: "أبحر الشمالية", en: "North Obhur" },
    kind: { ar: "فلل", en: "Villas" },
    progress: 78, // % of construction, see MILESTONES
    unitTypes: [
      { name: { ar: "فيلا", en: "Villa" }, beds: 4, baths: 5, area: 320, startingFrom: 2900000 },
      { name: { ar: "فيلا مع مسبح", en: "Pool villa" }, beds: 5, baths: 6, area: 480, startingFrom: 4100000 },
      { name: { ar: "فيلا شاطئية", en: "Beach villa" }, beds: 6, baths: 7, area: 760, startingFrom: 6800000 },
    ],
  },
  {
    slug: "rukn-wadi",
    collection: "oases",
    name: { ar: "ركن الوادي", en: "Rukn Wadi" },
    city: { ar: "الرياض", en: "Riyadh" },
    units: 220,
    area: "160 – 380",
    delivery: { ar: "الربع 1 · 2028", en: "Q1 · 2028" },
    startingFrom: 1200000,
    paymentPlan: PAYMENT_PLAN,
    district: { ar: "وادي حنيفة", en: "Wadi Hanifa" },
    kind: { ar: "تاون هاوس وفلل", en: "Townhouses & villas" },
    progress: 48, // % of construction, see MILESTONES
    unitTypes: [
      { name: { ar: "تاون هاوس", en: "Townhouse" }, beds: 3, baths: 3, area: 160, startingFrom: 1200000 },
      { name: { ar: "فيلا", en: "Villa" }, beds: 4, baths: 5, area: 260, startingFrom: 1850000 },
      { name: { ar: "فيلا بحديقة", en: "Garden villa" }, beds: 5, baths: 6, area: 380, startingFrom: 2600000 },
    ],
  },
  {
    slug: "rukn-nakheel",
    collection: "oases",
    name: { ar: "ركن النخيل", en: "Rukn Nakheel" },
    city: { ar: "الرياض", en: "Riyadh" },
    units: 180,
    area: "210 – 450",
    delivery: { ar: "الربع 3 · 2028", en: "Q3 · 2028" },
    startingFrom: 1450000,
    paymentPlan: PAYMENT_PLAN,
    district: { ar: "حي النخيل", en: "Al Nakheel" },
    kind: { ar: "تاون هاوس وفلل", en: "Townhouses & villas" },
    progress: 30, // % of construction, see MILESTONES
    unitTypes: [
      { name: { ar: "تاون هاوس", en: "Townhouse" }, beds: 3, baths: 4, area: 210, startingFrom: 1450000 },
      { name: { ar: "فيلا", en: "Villa" }, beds: 4, baths: 5, area: 320, startingFrom: 2100000 },
      { name: { ar: "فيلا كبيرة", en: "Grand villa" }, beds: 5, baths: 6, area: 450, startingFrom: 2950000 },
    ],
  },
  {
    slug: "rukn-olaya",
    collection: "city-core",
    name: { ar: "ركن العليا", en: "Rukn Olaya" },
    city: { ar: "الرياض", en: "Riyadh" },
    units: 260,
    area: "85 – 190",
    delivery: { ar: "الربع 2 · 2027", en: "Q2 · 2027" },
    startingFrom: 780000,
    paymentPlan: PAYMENT_PLAN,
    district: { ar: "العليا", en: "Al Olaya" },
    kind: { ar: "شقق", en: "Apartments" },
    progress: 86, // % of construction, see MILESTONES
    unitTypes: [
      { name: { ar: "شقة غرفة", en: "1-bed apartment" }, beds: 1, baths: 1, area: 85, startingFrom: 780000 },
      { name: { ar: "شقة غرفتين", en: "2-bed apartment" }, beds: 2, baths: 2, area: 125, startingFrom: 1100000 },
      { name: { ar: "شقة 3 غرف", en: "3-bed apartment" }, beds: 3, baths: 3, area: 190, startingFrom: 1600000 },
    ],
  },
  {
    slug: "rukn-sulaimania",
    collection: "city-core",
    name: { ar: "ركن السليمانية", en: "Rukn Sulaimania" },
    city: { ar: "الرياض", en: "Riyadh" },
    units: 140,
    area: "95 – 210",
    delivery: { ar: "الربع 4 · 2027", en: "Q4 · 2027" },
    startingFrom: 890000,
    paymentPlan: PAYMENT_PLAN,
    district: { ar: "السليمانية", en: "Al Sulaimania" },
    kind: { ar: "شقق", en: "Apartments" },
    progress: 70, // % of construction, see MILESTONES
    unitTypes: [
      { name: { ar: "شقة غرفة", en: "1-bed apartment" }, beds: 1, baths: 2, area: 95, startingFrom: 890000 },
      { name: { ar: "شقة غرفتين", en: "2-bed apartment" }, beds: 2, baths: 2, area: 140, startingFrom: 1250000 },
      { name: { ar: "شقة 3 غرف", en: "3-bed apartment" }, beds: 3, baths: 3, area: 210, startingFrom: 1750000 },
    ],
  },
  {
    slug: "rukn-murabba",
    collection: "city-core",
    name: { ar: "ركن المربع", en: "Rukn Murabba" },
    city: { ar: "الرياض", en: "Riyadh" },
    units: 120,
    area: "110 – 240",
    delivery: { ar: "الربع 3 · 2028", en: "Q3 · 2028" },
    startingFrom: 990000,
    paymentPlan: PAYMENT_PLAN,
    district: { ar: "المربع", en: "Al Murabba" },
    kind: { ar: "شقق ودوبلكس", en: "Apartments & duplexes" },
    progress: 22, // % of construction, see MILESTONES
    unitTypes: [
      { name: { ar: "شقة غرفة", en: "1-bed apartment" }, beds: 1, baths: 2, area: 110, startingFrom: 990000 },
      { name: { ar: "شقة غرفتين", en: "2-bed apartment" }, beds: 2, baths: 3, area: 160, startingFrom: 1400000 },
      { name: { ar: "دوبلكس", en: "Duplex" }, beds: 3, baths: 4, area: 240, startingFrom: 2100000 },
    ],
  },
  {
    slug: "rukn-horizon",
    collection: "rare",
    name: { ar: "ركن الأفق", en: "Rukn Horizon" },
    city: { ar: "الرياض", en: "Riyadh" },
    units: 24,
    area: "420 – 1,100",
    delivery: { ar: "الربع 4 · 2029", en: "Q4 · 2029" },
    startingFrom: 4500000,
    paymentPlan: PAYMENT_PLAN,
    district: { ar: "المركز المالي", en: "Financial District" },
    kind: { ar: "رزدنسات وبنتهاوس", en: "Residences & penthouses" },
    progress: 12, // % of construction, see MILESTONES
    unitTypes: [
      { name: { ar: "رزدنس", en: "Residence" }, beds: 3, baths: 4, area: 420, startingFrom: 4500000 },
      { name: { ar: "سكاي فيلا", en: "Sky villa" }, beds: 4, baths: 5, area: 700, startingFrom: 7200000 },
      { name: { ar: "بنتهاوس", en: "Penthouse" }, beds: 5, baths: 7, area: 1100, startingFrom: 12500000 },
    ],
  },
];

export const getCollectionProjects = (slug) => projects.filter((p) => p.collection === slug);
export const getProject = (slug) => projects.find((p) => p.slug === slug);
export const getNextProject = (slug) => projects[(projects.findIndex((p) => p.slug === slug) + 1) % projects.length];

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
