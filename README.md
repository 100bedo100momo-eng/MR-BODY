# MR-BODY — منصة متابعة الطلاب وأولياء الأمور

منصة ويب (Web App + PWA) باللغة العربية واتجاه RTL لمتابعة الطلاب في السنتر/الحصص:
الحضور والغياب، الامتحانات الأسبوعية، الواجبات الذكية، الملازم والبوسترات،
وبوابة خاصة لأولياء الأمور — بهوية بصرية مستوحاة من أفاتار **مستر بودي**.

## التقنيات

- **Frontend:** Next.js 15 (App Router) + Tailwind CSS + Framer Motion + Recharts
- **Backend & DB:** Supabase (Auth, PostgreSQL, Storage, Edge Functions, pg_cron)
- **Deploy:** GitHub + Vercel

## التشغيل السريع (وضع العرض)

يعمل فوراً ببيانات تجريبية واقعية بدون أي إعداد:

```bash
npm install
npm run dev
```

ثم افتح http://localhost:3000 وسجّل الدخول بأحد أكواد الوضع التجريبي:

| الدور | الكود | يفتح |
|---|---|---|
| المدرس | `MRB-T-000001` | `/teacher` |
| الطالب | `MRB-ST-000001` | `/student` |
| ولي الأمر | `MRB-P-000001` | `/parent` |

> البيانات تُحفظ محلياً في `.data/demo-db.json` (مستثنى من Git) وتُعاد تهيئتها تلقائياً عند حذف الملف.

## التشغيل الإنتاجي (Supabase)

1. أنشئ مشروعاً في [Supabase](https://supabase.com) وافتح **SQL Editor**.
2. الصق محتوى `supabase/schema.sql` وشغّله (الجداول + RLS + Buckets + RPC).
3. انشر Edge Functions:

```bash
supabase functions deploy auth-by-code
supabase functions deploy delete-homework-image
supabase functions deploy weekly-reminders
supabase functions deploy hossasi-sync
```

4. انسخ `.env.example` إلى `.env.local` واملأ القيم:

```env
MRBODY_MODE=supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_JWT_SECRET=...
SESSION_SECRET=...
HOSSASI_API_KEY=...
```

5. `npm run build && npm start` أو انشر على Vercel.

## نظام الصلاحيات (RBAC)

تسجيل دخول موحد بكود — يُحدَّد الدور تلقائياً من بادئة الكود:

- `MRB-T-…` → **المدرس** (تحكم كامل + توليد الأكواد + صلاحيات ولي الأمر)
- `MRB-ST-…` → **الطالب** (رفع الواجب + الدرجات + الملازم)
- `MRB-P-…` → **ولي الأمر** (يرى أبناءه المرتبطين فقط، بصلاحيات يحددها المدرس)

## المميزات الأساسية

### الواجبات الذكية (Zero-Bloat Storage)
- الطالب يرفع صورة الواجب → تُضغط **داخل المتصفح** إلى WebP (جودة 0.72، أقصى بعد 1600px) قبل الرفع.
- عند ضغط المدرس **"تمت المراجعة"** تُحذف الصورة نهائياً من Supabase Storage،
  ويبقى في قاعدة البيانات: الحالة + التاريخ + الدرجة/الملاحظة + اسم الطالب.
- قيد `CHECK` في قاعدة البيانات يمنع الاحتفاظ بصورة لواجب مراجع،
  وEdge Function `delete-homework-image` تنفذ الحذف بصلاحية service_role.

### الحضور والغياب + ربط "حصصي"
- استيراد Excel/CSV من الواجهة (الأعمدة: الاسم/الكود + الحالة).
- نقطة ربط API: `POST /api/hossasi/sync` (أو Edge Function `hossasi-sync`)
  بمفتاح `x-hossasi-api-key` لمزامنة تلقائية بدون إدخال يدوي.

### الامتحانات والتذكيرات
- يوم أسبوعي ثابت يحدده المدرس + Cron أسبوعي (`/api/cron/weekly-reminders`
  أو Edge Function `weekly-reminders`) ينشئ تنبيهات للمدرس والطلاب وأولياء الأمور.

### مكتبة الملازم والبوسترات
- رفع PDF منظم حسب الصف الدراسي والأسبوع، مع معاينة وتحميل سريع.

### إضافات
- **ملخص واتساب فوري** لولي الأمر (بطاقة + زر إرسال wa.me).
- **نقاط ولوحة شرف** أسبوعية (حضور +2، واجب مراجع +10 تلقائياً).
- **شريط إعلانات عاجلة** باستهداف حسب الدور.

## الهوية البصرية

| العنصر | اللون |
|---|---|
| الأساسي (العباءة) | `#1F5134` / `#143A24` |
| التمييز (المحلول) | `#4ADE80` / `#22C55E` |
| الذهبي (حروف AK) | `#C9A227` / `#EAB308` |
| الخلفية | `#F0F7F1` |
| النصوص | `#1E2421` |

الأفاتار الرسمي (`public/mascot.webp`) يتحرك باستمرار (Framer Motion) مع فقاعات
خضراء صاعدة وفقاعة كلام تتغير حسب حالة الطالب.

## هيكل المشروع

```
src/
  app/            # الصفحات + API Routes
  components/     # المكونات (Mascot, Charts, نماذج...)
  lib/            # types, store (demo/supabase), image (WebP), session, utils
supabase/
  schema.sql      # قاعدة البيانات كاملة + RLS + Storage
  functions/      # Edge Functions: auth-by-code, delete-homework-image, weekly-reminders, hossasi-sync
public/           # الأفاتار، الأيقونات، PWA manifest + Service Worker
```

## تطبيق أندرويد (Flutter / Dart)

يوجد تطبيق أندرويد كامل في [`mobile_app/`](mobile_app/README.md) بلغة Dart وإطار Flutter،
مطابق لهذه المنصة: دخول موحد بكود، حضور ودرجات وواجبات وملازم وإعلانات وبوابة ولي أمر.

```bash
cd mobile_app
flutter pub get
flutter run            # وضع العرض — أكواد تجريبية: MRB-T-000001 / MRB-ST-000001 / MRB-P-000001
flutter build apk --release
```

### 📥 تحميل APK جاهز

**https://github.com/100bedo100momo-eng/MR-BODY/releases/download/v1.0.0/mr-body-1.0.0-release.apk**

حمّله على هاتف أندرويد، افتحه، واسمح بالتثبيت من مصادر غير معروفة. (≈ 26 ميجابايت)

يُبنى الـ APK تلقائياً عبر GitHub Actions (`.github/workflows/build-apk.yml`) عند كل Push
يمسّ `mobile_app/`، ويُرفع كـ Artifact، وعند إنشاء Tag (`v*`) يُنشر كـ GitHub Release.

## الربط المستقبلي

حقول مرنة (`external_lms_id`, `external_exam_id`) في جداول `profiles` و`students`
و`homework` و`weekly_exams` لتسهيل الربط مع منصة الشرح ومنصة الامتحانات الأونلاين
دون إعادة بناء النظام.
