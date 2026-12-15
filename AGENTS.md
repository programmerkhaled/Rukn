<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

---

# رُكن / RUKN — مرجع المشروع

## 1. نظرة عامة

- **الاسم:** رُكن / RUKN، وهي شركة تطوير عقاري سعودية وهمية للديمو.
- **الشعار:** «نبني ما يبقى» / *Built to Remain*.
- **الهدف:** قطعة بورتفوليو بتثبت للعملاء بالخليج مستواي بالتصميم والأنميشن والـ RTL.
- **المرجع:** realevate.agency للحركة والهيكل وتجربة التنقل.
- **الفرق عن المرجع:** المجموعات هون هي مشاريع الشركة بمدن سعودية، مش دول. وفي إضافات مش موجودة عندهم: صفحة مشروع كاملة، ونموذج تسجيل اهتمام مع واتساب، وSEO ثنائي اللغة.
- **ممنوع منعاً باتاً:** نسخ كود Realevate أو صورهم أو نصوصهم أو شعارهم. بنعيد بناء **السلوك والتوقيت** بكود جديد كلياً.

## 2. الستاك والقيود

- **Next.js آخر إصدار مستقر**، App Router.
- **JavaScript فقط.** ممنوع TypeScript (لا `.ts` ولا `.tsx`).
- **Tailwind CSS v4** (`@theme` بـ `globals.css`، ما في `tailwind.config`).
- **GSAP** بآخر إصدار، مع `@gsap/react` (`useGSAP`). الإضافات المستخدمة: ScrollTrigger وSplitText وFlip وCustomEase، وكلها صارت مجانية ومن نفس الحزمة.
- **Lenis** للسكرول الناعم، ومربوط بـ ScrollTrigger.
- **next-intl**: اللغات `ar` (الافتراضية) و`en`، والمسارات `/ar/...` و`/en/...`.
- **next/font** للخطوط، و**next/image** لكل الصور (AVIF/WebP).
- Server Components هي الأساس، و`"use client"` بس للمكونات اللي فيها حركة أو تفاعل.
- مدير الحزم npm.
- ممنوع تضيف أي مكتبة مش مذكورة هون قبل ما تسألني.

## 3. الهوية البصرية «ركن»

**الملفات الأساسية موجودة** (نسختها من `rukn-foundation`):
`src/app/globals.css`، `src/app/fonts.js`، `src/app/[locale]/layout.jsx`، `src/i18n/routing.js`، `src/components/brand/RuknMark.jsx`، `src/lib/collections.js`، `src/config/site.js`، `public/patterns/najdi.svg`.
اعتمد عليها، وما تعيد كتابتها إلا بموافقتي.

### الألوان

| الاسم | الكود | الاستخدام |
|---|---|---|
| جص `plaster` | `#F2EDE4` | الخلفية الأساسية |
| حجر `stone` | `#D9CFC0` | الخطوط والفواصل |
| زعفران `saffron` | `#C79A5B` | تفاصيل صغيرة **فقط**، ممنوع للنص |
| طين نجدي `clay` | `#8E4A2C` | اللون الرئيسي، وبيقابل الكحلي `#1F2B5E` بالمرجع |
| فحم `charcoal` | `#221A16` | النص والفوتر |
| خلفية قائمة المشاريع `sand-veil` | `#E7E1D6` | بتقابل الرمادي `#E3E5EB` بالمرجع (ضيفها لـ `@theme`) |

**المجموعات:** على البحر `seafront` ‎`#1E3A47`، واحات `oasis` ‎`#3D5A3C`، قلب المدينة `city` ‎`#8E4A2C`، نوادر `rare` ‎`#221A16`.

### الخطوط

- **Display:** Unbounded للإنجليزي والأرقام، وAlexandria للعربي. الـ stack واحد: `font-display`.
- **Body:** Readex Pro للعربي والإنجليزي (`font-sans`).
- **Serif للاقتباسات:** Markazi Text (`font-serif`).

### الرمز والباترن

- **الرمز:** زاوية (L) مع مربع صغير، وبيقابل «‑R» بالمرجع. ما بينعكس بالـ RTL.
- **الباترن:** «شُرفات نجدية» بخط رفيع، والأداة اسمها `pattern-najdi` (mask وبياخد `currentColor`).
- **عنصر الحركة الخاص بركن:** 4 زوايا بتأطّر الصورة المربعة بالهيرو.

## 4. نظام التخطيط (مأخوذ من المرجع)

- **Desktop:** شبكة 12 عمود، padding جانبي `4.5vw`، وفراغ بين الأعمدة `2.6vw`.
- **Tablet (651–1024):** 8 أعمدة، وكل المقاسات مضروبة بـ `1.54`.
- **Mobile (≤650):** المقاسات مضروبة بـ `2.25`.
- **H1 / Marquee:** `16vw`، و line-height `1`، و letter-spacing `-0.02em` (**للإنجليزي فقط**، بالعربي 0).
- **H2:** `5.2vw` / `0.94`. **H3:** `3.65vw`. **النص:** `1.2vw` / `1.35`.
- **المسافة بين الأسطر (line-height) محسوبة لكل لغة لحالها، وبكل الموقع:** قيم الـ line-height فوق للإنجليزي (Unbounded / Readex). العربي حبره أطول (الألف واللام والهمزة لفوق، وذيل الياء والقاف لتحت)، فإله قيمه الخاصة المحسوبة من قياس الخطوط:

  | المستوى | الإنجليزي | العربي |
  |---|---|---|
  | H1 / Marquee | `1` | `1.4` |
  | H2 | `0.94` | `1.4` |
  | H3 | `1.1` | `1.5` |
  | النص | `1.35` | `1.7` |
  | الاقتباس (Serif) | `1.1` | `1.3` |

  القيم بـ `globals.css` كمتغيرات `--lh-*` بتتبدّل تلقائياً حسب `lang` (`:lang(ar)` / `:lang(en)`). استخدم دايماً `text-h1…text-body` أو `leading-h1…leading-quote`. **ممنوع** `leading-none` أو `leading-tight` أو أي line-height ثابت على نص ممكن يكون عربي. ولازم كل نص متعدد الأسطر يتجرّب بالعربي والإنجليزي، وما يكون في أي تداخل بين الأسطر.
- **الصورة المربعة بالهيرو:** `20vw × 20vw`.
- **عرض اللوجو:** `20vw` على الديسكتوب.
- **الـ Overlays الجانبية:** عرض `35vw` وpadding `3.6vw`.
- **الأقسام الداخلية:** padding `14vw`.
- كل هالقيم تنحط كـ tokens بـ `@theme` أو كمتغيرات CSS، **مش أرقام مبعثرة بالكومبوننتس**.

## 5. مواصفات الأنميشن (الأهم)

> هالأرقام مستخرجة من المرجع نفسه، وهي المرجع الملزم. إذا عندك أداة متصفح (Playwright أو Chrome)، افتح realevate.agency وطابق بالمشاهدة كمان.

### 5.0 Easing عامة

سجّلها بـ CustomEase وبمتغيرات CSS بنفس الأسماء:
- `rukn-standard` = `cubic-bezier(.7,.6,0,1)` لكل الـ overlays والقوائم وأزرار الـ CTA. مدة الـ overlay ‏`0.8s`. (عدّل `--ease-rukn` بـ `globals.css` لهالقيمة.)
- `rukn-wipe` = `cubic-bezier(.73,.15,.17,.99)` لمسحة خلفية البري-لودر.
- كمان مستخدمة: `power2.out` و`power3.out` و`power4.out` و`expo.out` و`expo.inOut` و`power2.inOut`.

### 5.1 كشف النصوص (Line Reveal) — بكل الموقع

- SplitText بـ **`type: "lines"` فقط**. ممنوع `chars` أو `words` على العربي لأنه بيكسر اتصال الحروف.
- استخدم `autoSplit: true` مع `onSplit`، عشان يعيد التقسيم لما تتغير المقاسات أو تتحمّل الخطوط.
- **من:** `yPercent: 140`، `skewY: -1`، `clipPath: inset(0% 0% 100% 0%)`.
- **إلى:** `yPercent: 0`، `skewY: 0`، `clipPath: inset(-40% 0% -28% 0%)`.
- **التوقيت:** `duration: 0.8`، `ease: power2.out`، `stagger: 0.09` بين الأسطر.
- **ScrollTrigger:** `start: "top 90%"`، مرة وحدة.
- **عناوين الهيرو:** نفس الشي بس `duration: 1`.

### 5.2 الشريط النصي اللانهائي (Marquee)

- البنية: `.marquee` > `.marquee-scroll` > `.marquee-collection` (والنسخ بتنعمل بالـ JS).
- عدد النسخ = `max(3, ceil(2 × viewportWidth / collectionWidth) + 1)`.
- الحركة: `gsap.to(scroll, { x: ±width, ease: "none", repeat: -1 })` مع `modifiers` بتلف الـ x (wrap)، فما بيصير قفز.
- **السرعة:** `duration = (collectionWidth / viewportWidth) × 15 × f`، يعني تقريباً 15 ثانية لكل عرض شاشة. قيمة `f`: ‏`1` للديسكتوب، `0.5` تحت 991px، `0.25` تحت 479px.
- **RTL:** بالعربي الاتجاه معكوس (الشريط بيمشي لليمين مع اتجاه القراءة).
- إعادة القياس بـ ResizeObserver مع الحفاظ على النسبة الحالية للموقع.
- الشريط بيوقف إذا الصفحة طالعة (transition). ومع `prefers-reduced-motion` بيوقف كلياً.

### 5.3 البري-لودر (أول زيارة فقط بالجلسة)

1. خلفية بلون `clay` بتغطي الشاشة، وبالنص مربع صغير مقاسه نفس مكان صورة الهيرو.
2. **المربع بينفتح من النص:** `clipPath inset(50% 50% 50% 50%) → inset(0%)`، والصورة جوّاته `scale 1.5 → 1`، بمدة `1.5s` و`power4.out`. التأخير الأولي `0.5s`.
3. **صور المجموعات الأربع بتتبدّل جوّا المربع:** كل وحدة بتنكشف من تحت لفوق (`inset(0 0 100% 0) → inset(0)`) مع `scale 1.5 → 1`.
4. **العدّاد بأسفل الوسط:** بيقفز على الخطوات `27 → 42 → 68 → 92 → 99 → 100`. الدخول `0.85s power4.out`، وكل نقلة `0.6s expo.out`، وأقل مدة كلية ~2 ثانية، وحد أقصى للتحميل 12 ثانية.
5. **الخروج:**
   - العدّاد بيطلع بـ `0.95s power3.in`.
   - بعد `1s` الخلفية بتنمسح لفوق: `clipPath inset(0 0 0 0) → inset(0 0 100% 0)` بـ `1.2s` و`rukn-wipe`.
   - بنفس الوقت المربع بيتحوّل (morph) لصورة الهيرو النهائية: تأخير `0.08`، مدة `1.05s`، `power2.inOut`.
6. **لمسة ركن:** الزاوية بترسم حالها (stroke draw) حول المربع خلال العدّ، وبعدين بتنقسم لـ 4 زوايا بتضل مع الصورة بالهيرو.
7. بالزيارات اللي بعدها: ما في بري-لودر، الهيرو بيدخل بانتقال الصفحة العادي.

### 5.4 دخول الهيرو (Home)

- **التخطيط:** فوق: «عن الشركة» (start)، واللوجو بالنص، و«تواصل» (end). بالنص: Marquee بالشعار، وفوقه بالمنتصف الصورة المربعة `20vw` مع الزوايا الأربع. تحت بالنص: سطرين وصف، وتحتهم `tag-box` فيه «تبدأ من 950,000 ر.س». أسفل الـ start: ‏«RUKN® 2027». أسفل الـ end: زر «مشاريعنا ⁘» بإطار، وجنبه زر مربع ممتلئ (≡).
- **الصورة:** `clipPath inset(50%) → inset(0)` و`scale 1.5 → 1`، بـ `1.5s power4.out`.
- **الماركي:** بيطلع كسطر واحد بنظام 5.1 بعد تأخير `0.3`، وبعدين بيبلّش يتحرك.
- **باقي العناصر** (nav والوصف والفوتر): تأخير `1.5s`، و`0.65s power2.inOut`، وفاصل `0.12` بين النص والباقي.
- **زر «مشاريعنا»:** `yPercent 16 → 0` و`scale 0.92 → 1` و`autoAlpha`، بـ `0.7s power3.out`. الأيقونة `scale 0 → 1` بـ `0.75s` وتأخير `0.1`.

### 5.5 قائمة المشاريع (Selection Menu) — قلب التجربة

- **بتنفتح بـ:** زر «مشاريعنا»، **أو** أول سكرول أو سحب لتحت بالهيرو (الصفحة الرئيسية ما بتتسكرل، السكرول بيفتح القائمة). بتتسكّر بالسكرول لفوق، أو Esc، أو زر الإغلاق.
- **الخلفية:** `sand-veil`.
- **الصفحة الحالية (page stage):** بتصغر لكرت بنسبة `16:9` بأسفل الوسط، وبيبيّن بس الجزء العلوي منها والشريط لسا شغال جوّاتها.
- **4 أعمدة بعرض متساوي** بتطلع من تحت: `yPercent 110 → 0` و`opacity 0 → 1`.
- **المدة الكلية `1s`** بـ `rukn-standard`، وفاصل الأعمدة = `0.14` من المدة.
- **العناصر الداخلية لكل عمود:** الرمز `y 12 → 0`، والعنوان `x 20 → 0` (بالـ RTL ‏`x -20`)، والوصف `y 16 → 0`. تتقدّم `0.05` وفاصل `0.035`، ومدد الرمز والنص 70% و75% من مدة الكرت.
- **شكل العمود:** الجزء العلوي ~60% بلون المجموعة، فيه الرمز بالزاوية العلوية، والعنوان عمودي (`vertical-title`) بالأسفل، والوصف القصير بالأسفل بالجهة المقابلة. الجزء السفلي ~40% صورة.
- **الترتيب:** بالـ RTL من اليمين لليسار: على البحر، واحات، قلب المدينة، نوادر.

### 5.6 الانتقال من كرت لصفحة المجموعة

- الضغط على عمود: طبقة بلون المجموعة **بتطلع من تحت وبتكبر لملء الشاشة** (Flip أو clone)، والأعمدة الثانية بتنزل وبتختفي، والصفحة الرئيسية المصغّرة بتنزل لتحت.
- بعد ما يمتلي اللون: `router.push`، والصفحة الجديدة بتبلّش بنفس اللون، فما بيبين أي قطع.
- بعدين هيرو المجموعة بيدخل: الماركي باسم المجموعة، والمربع بينفتح من النص (نفس 5.4).
- **التنفيذ بـ App Router:** `TransitionProvider` بالـ layout، و`TransitionLink` بيشغّل الخروج وبعدين بيعمل navigate، و`template.jsx` للدخول. وانتبه للـ back/forward بالمتصفح.

### 5.7 صفحة المجموعة (بنفس ترتيب المرجع)

1. **الهيرو:** خلفية بلون المجموعة ونص أبيض. Marquee باسم المجموعة، ومربع `20vw` فيه صور المجموعة **بتتبدّل تلقائياً** (كشف من تحت لفوق، كل ~2.5 ثانية). تحت: وصف وtag فيه «تبدأ من...». أسفل الـ start: ‏«(مرّر)».
2. **مرحلة السكرول (scroll stage):** مع السكرول المربع بيكبر تدريجياً (scrub)، وبيضل ماشي لحد ما يصير غلاف بعرض الشاشة وارتفاع ~`110svh`، مع تثبيت قصير (~`5svh`)، وبعدين الأقسام اللي بعده بتطلع فوقه. مقدار التكبير `2` بالديسكتوب و`1.2` بالموبايل البورتريه. طابقها بالمشاهدة على المرجع.
3. **Intro + Gallery:** عنوان H2 بسطور (5.1)، وفقرة، وصور.
4. **Outro + Quote:** Marquee باسم المجموعة، واقتباس Serif كبير، والاسم والمصدر بكشف أسطر.
5. **Parallax:** صورة كاملة العرض، `yPercent -10 → 10` و`scale 1.2 → 1`، و`scrub: 0.3`، من `top bottom` لـ `bottom top`.
6. **Values / Stats:** 3 صفوف، كل واحد فيه رقم وعنوان ووصف وصورة. الصورة parallax ‏`yPercent -8 → 8` و`scrub 0.3`، والنصوص بكشف أسطر.
7. **Parallax ثاني.**
8. **سلايدر المشاريع** (موجود بالمرجع): كروت عرض `52vw` وارتفاع `33.7vw`، وسحب لانهائي (clones) مع snap، والـ easing `cubic-bezier(.31,.04,0,.99)`.
9. **CTA:** «احجز مكانك على البحر» مع رابط «تحدّث معنا» بيفتح نموذج الاهتمام. ولما يظهر هالقسم، أزرار الفوتر الثابتة بتختفي (لأنها بتكرر نفس الـ CTA).
10. **Next:** «التالي» واسم المجموعة الجاية ووصفها، والصورة parallax ‏`yPercent -6 → 6`. الضغط بيعمل نفس انتقال 5.6.

### 5.8 Overlays (نموذج الاهتمام / عن الشركة)

- لوحة جانبية بعرض `35vw` بتطلع من جهة الـ end (بالـ RTL من اليسار)، بـ `0.8s rukn-standard`، وتحتها خلفية معتمة.
- النموذج فيه: الاسم، والجوال (+966)، والميزانية، والمشروع المفضّل، وتبويب «اتصال / واتساب». بعد الإرسال بتطلع نافذة شكر.
- Focus trap، وEsc بيسكّر، والسكرول بيوقف ورا الـ overlay (Lenis stop).

### 5.9 الكيرسر وحالة التحميل

- كيرسر دائري صغير بيتحوّل لـ «تحميل» بدائرة بتتعبّى (progress) خلال انتقال الصفحات.
- لمسة ركن: زاوية صغيرة بتلتف حول كروت المشاريع عند الـ hover.
- على الأجهزة اللمسية ما في كيرسر مخصص.

### 5.10 قواعد عامة للحركة

- كل الأنميشن جوّا `useGSAP` مع `scope`، والتنظيف تلقائي. ممنوع ScrollTrigger يضل عايش بعد ما تتغير الصفحة.
- ربط Lenis: ‏`lenis.on('scroll', ScrollTrigger.update)` و`gsap.ticker.add(t => lenis.raf(t * 1000))` و`gsap.ticker.lagSmoothing(0)`.
- `prefers-reduced-motion`: ما في ماركي ولا parallax ولا بري-لودر طويل، كله fade بسيط.
- حرّك `transform` و`opacity` و`clip-path` بس. ممنوع تحرك width/height/top.
- `ScrollTrigger.refresh()` بعد ما تتحمّل الخطوط والصور.

## 6. قواعد RTL

- `dir` على `<html>` حسب اللغة. استخدم logical properties بـ Tailwind (`ms-*` و`me-*` و`ps-*` و`pe-*` و`start-*` و`end-*`)، **ممنوع** `ml-*` و`mr-*` و`left-*` و`right-*` للتخطيط.
- كل حركة أفقية (x أو الماركي أو اتجاه دخول اللوحات) بتنعكس حسب الاتجاه، من خلال helper واحد: `const dir = isRTL ? -1 : 1`.
- ممنوع letter-spacing على العربي. والـ `uppercase` والـ `tracking` للإنجليزي بس.
- الـ line-height للعربي أعلى من الإنجليزي بكل المستويات (شوف القسم 4). أي نص إنجليزي جوّا صفحة عربية لازم ياخد `lang="en"` عشان ياخد قيم الإنجليزي.
- العناوين العمودية بـ `writing-mode: vertical-rl`، مش `rotate`.
- الأرقام والأسعار أرقام لاتينية بكل اللغتين (`ar-SA-u-nu-latn`).
- الرمز (الزاوية) ما بينعكس. الأسهم والأيقونات الاتجاهية بتنعكس.
- اختبر كل قسم بـ `/ar` و`/en` قبل ما تقلّي خلص.

## 7. المحتوى والصور

- كل النصوص بـ `messages/ar.json` و`messages/en.json`. ممنوع نص ثابت جوّا الكومبوننتس.
- العربي فصيح بسيط يناسب السعودية، والإنجليزي ترجمة احترافية مش حرفية.
- البيانات (المجموعات والمشاريع) بـ `src/lib/collections.js`، وكلها ديمو.
- **الصور:** أنا بوفّرها. إذا صورة مش موجودة، حط placeholder بالمسار النهائي واسمه الواضح (مثلاً `public/images/collections/seafront/hero-01.avif`)، وبنهاية القسم أعطيني **قائمة الصور الناقصة** مع المقاس والنسبة المطلوبة. **ممنوع** تجيب صور من النت.

## 8. هيكل المجلدات

```
src/
  app/
    [locale]/
      layout.jsx            ← html/dir/fonts + Providers + Chrome + Overlays
      template.jsx          ← دخول الصفحات
      page.jsx              ← Home
      collections/[slug]/page.jsx
      projects/[slug]/page.jsx
      about/page.jsx
      contact/page.jsx
    globals.css, fonts.js, sitemap.js, robots.js
  components/
    brand/      ← RuknMark, Logo
    chrome/     ← Header, FooterBar, SelectionButton
    motion/     ← Marquee, LineReveal, ParallaxImage, CornerFrame, Preloader, Cursor
    selection/  ← SelectionMenu, SelectionCard
    transition/ ← TransitionProvider, TransitionLink
    sections/   ← home/, collection/, project/
    overlays/   ← LeadOverlay, AboutOverlay, ThankYouModal
  lib/          ← collections.js, gsap.js (تسجيل الإضافات و CustomEase), lenis.js, rtl.js
  config/site.js
  i18n/
messages/ar.json, en.json
```

## 9. تعريف «خلص» لأي قسم

- شغّال بـ `/ar` و`/en` وعلى ديسكتوب وتابلت وموبايل.
- الحركة مطابقة للمواصفات بالقسم 5، والـ reduced-motion محترم.
- `npm run lint` بدون أخطاء، وما في أخطاء أو تحذيرات بالـ console.
- ما في layout shift واضح، والصور بـ `next/image` مع `sizes` صحيحة.
- Semantic HTML، وأزرار حقيقية، و`aria-label` حيث يلزم، وتباين مقبول.
