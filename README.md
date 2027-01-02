# مِداد — منصة التعليم المصري المتكاملة (All-in-One EdTech & LMS)

منصة تعليمية عربية `RTL`، متجاوبة (`Mobile-First`)، وقابلة للتثبيت كتطبيق ويب تقدّمي (`PWA`).
مبنية بـ **React + TypeScript + Vite + Tailwind CSS** مع معمارية معيارية وبيانات تجريبية مصرية واقعية.

## التشغيل

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # إنتاج مع تقسيم تلقائي للـ chunks
npm run preview
```

## الهيكل

```
src/
├── types/index.ts                     أنواع النطاق (Roles, Courses, IEP, Payments...)
├── data/mockData.ts                   بيانات تجريبية مصرية + روابط واتساب
├── context/AppContext.tsx             حالة التطبيق، الصلاحيات، التفضيلات، الاشتراكات
├── components/
│   ├── common/UI.tsx                  أيقونات الباستيل، التبويبات، البطاقات، النوافذ
│   ├── layout/AppShell.tsx            الهيدر، القوائم المنسدلة، الشريط الجانبي، تنقل الموبايل
│   ├── accessibility/                 لوحة سهولة الاستخدام + TTS + مسطرة القراءة
│   ├── help/                          المساعد الذكي + دليل تثبيت PWA
│   └── video/                         مشغّل HLS المحمي، العلامة المائية، عارض PDF المحمي
└── pages/
    ├── LandingPage.tsx                بوابات «من أنت؟» + تبويبات خفيفة
    ├── student/                       لوحة الطالب، المشغّل، الامتحانات، الأنشطة، الواجبات، QR
    ├── parent/                        التقرير الموحّد لولي الأمر
    ├── specialist/                    إدارة الكورسات، IEP، بنك الأسئلة والذكاء الاصطناعي
    ├── institution/                   باقات المؤسسة، الفريق، الشراكة
    ├── assistant/                     الإيصالات، تصحيح الواجبات، مسح الحضور
    ├── support/                       صندوق الدعم المجتمعي السري
    ├── admin/                         الأجهزة، سجل الدخول، سياسات الأمان، الأكواد
    └── services/                      الدليل، التدريب والشهادات، التقييم، الاستشارات، الاشتراك
```

## نقاط الربط بالـ Backend

| الميزة | الملف | نقطة التكامل |
| --- | --- | --- |
| بث HLS موقّع + DRM/EME | `src/components/video/ProtectedVideoPlayer.tsx` | `verifyEntitlement()` → `GET /api/entitlement` يُرجع رابط `m3u8` موقّعاً بصلاحية ٥ دقائق + `licenseServer: /api/drm/license` (Widevine / FairPlay / PlayReady) |
| العلامة المائية | `src/components/video/WatermarkOverlay.tsx` | تُحقن ببيانات الطالب من الجلسة الموثّقة، وتتحرك عشوائياً فوق الفيديو و PDF |
| ربط الأجهزة | `src/context/AppContext.tsx` + `pages/admin` | `deviceId`، التحقق اليومي، سجل المحاولات، وفك الربط من لوحة الأدمن |
| الدفع المصري | `pages/services/SubscriptionPage.tsx` | تحويل يدوي + رفع إيصال، وجاهزية بوابات Fawry / Paymob / InstaPay |
| الذكاء الاصطناعي | `pages/specialist/SpecialistDashboard.tsx` | توليد الأسئلة وتفريغ PDF إلى بنك الأسئلة |
| كارنيه QR والحضور | `pages/student/StudentQrCard.tsx` + `pages/assistant` | `getUserMedia` + `BarcodeDetector` لمسح كود الطالب |

## إعدادات الواجهة

- **الخطوط:** `Cairo` للعناوين، `IBM Plex Sans Arabic` للنصوص والامتحانات.
- **الألوان:** `#F8FAFC` خلفية، `#FFFFFF` بطاقات، `#3B3A5A` نص، `#0F172A` كحلي، `#0EA5E9` تعليمي، مع وضع ليلي كامل.
- **سهولة الوصول:** تُحفظ في `localStorage` تحت المفتاح `midad-a11y-prefs` (حجم الخط، خط أوضح، تباعد الأسطر، إبراز الروابط، تباين عالي، إيقاف الحركة، مؤشر كبير، قراءة صوتية، مسطرة قراءة).
- **PWA:** `public/manifest.webmanifest` + `public/sw.js` + أيقونات PNG 192/512.

## أكواد تجريبية للتفعيل الفوري

- `MIDAD-2DAYS-7482` — تجربة مجانية يومين
- `GIFT-NOUR-1122` — باقة ٣ شهور (هدية)
