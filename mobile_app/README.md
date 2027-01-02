# MR-BODY — تطبيق أندرويد (Flutter / Dart)

تطبيق أندرويد كامل بلغة **Dart** وإطار **Flutter**، مطابق لمنصة الويب (Next.js) في نفس المستودع:
تسجيل دخول موحد بكود، الحضور والغياب، الامتحانات الأسبوعية والدرجات، الواجبات الذكية
(Zero-Bloat)، مكتبة الملازم والبوسترات، الإعلانات العاجلة، لوحة الشرف، وبوابة ولي الأمر
مع ملخص واتساب فوري — بهوية بصرية مستوحاة من أفاتار **مستر بودي** واتجاه RTL عربي.

## التشغيل السريع (وضع العرض — بدون أي إعداد)

يعمل فوراً ببيانات تجريبية واقعية (نفس بيانات الويب) بدون Supabase:

```bash
cd mobile_app
flutter pub get
flutter run
```

ثم سجّل الدخول بأحد الأكواد التجريبية:

| الدور | الكود |
|---|---|
| المدرس | `MRB-T-000001` |
| الطالب | `MRB-ST-000001` |
| ولي الأمر | `MRB-P-000001` |

## بناء APK

```bash
cd mobile_app
flutter pub get
flutter build apk --release   # → build/app/outputs/flutter-apk/app-release.apk
flutter build apk --debug     # نسخة تجريبية سريعة
```

### ⬇️ تحميل APK جاهز (بدون أي إعداد)

النسخة المبنية تلقائياً متاحة هنا:

**https://github.com/100bedo100momo-eng/MR-BODY/releases/download/v1.0.0/mr-body-1.0.0-release.apk**

حمّل الملف على هاتف أندرويد → افتحه → اسمح بـ "تثبيت من مصادر غير معروفة" → ثبّت.
(الحجم ≈ 26 ميجابايت، يعمل على أندرويد 5.0+، موقّع بمفتاح debug صالح للتثبيت والتجربة).

> ملاحظة: ملفات Android مكتوبة يدوياً في `android/`. إن غاب `gradle-wrapper.jar`
> (ملف ثنائي)، شغّل مرة واحدة: `flutter create --platforms=android --project-name mr_body --org com.mrbody .`
> وسيولّد Flutter ملفات Android كاملة متوافقة مع إصدار Flutter لديك.
>
> ملاحظة ثانية: بناء الـ release يعطّل تصغير R8 (`minifyEnabled false` + `shrinkResources false`)
> لأن R8 يتعارض مع إصدارات بعض الإضافات الحديثة (Kotlin metadata). الـ APK الناتج يعمل طبيعياً.

## بناء APK تلقائياً (GitHub Actions)

الـ Workflow في `.github/workflows/build-apk.yml` يبني الـ APK عند كل Push يمسّ `mobile_app/`:

- **Artifact**: `mr-body-apk` (ملفات `mr-body-<version>-release.apk` و`-debug.apk`) من صفحة الـ Actions Run.
- **Release**: عند إنشاء Tag مثل `v1.0.0` يُرفع الـ APK كـ GitHub Release جاهز للتحميل.
- إن فشل بناء `release` لأي سبب، يبني الـ Workflow تلقائياً نسخة `debug` قابلة للتثبيت كبديل.

الـ Workflow يستخدم Flutter **3.27.4** + Java 17 + AGP 8.7.3 + Kotlin 2.0.0 (متوافق مع Android SDK 35).

## وضع الإنتاج (Supabase)

مرّر مفاتيح Supabase عند البناء (نفس مشروع الويب):

```bash
flutter build apk --release \
  --dart-define=SUPABASE_URL=https://your-project-ref.supabase.co \
  --dart-define=SUPABASE_ANON_KEY=your-anon-key
```

عندها يتصل التطبيق بـ Supabase الحقيقية: تسجيل الدخول عبر Edge Function
`auth-by-code` ثم قراءة/كتابة عبر PostgREST مع RLS (نفس جداول `supabase/schema.sql`).

## هيكل المشروع

```
mobile_app/
  lib/
    main.dart                  # نقطة الدخول + تهيئة Supabase (اختياري)
    app.dart                   # جذر التطبيق: RTL + الثيم
    core/
      config.dart              # إعدادات --dart-define
      theme.dart               # الهوية البصرية (ألوان مستر بودي)
    models/models.dart         # النماذج (مطابقة لـ src/lib/types.ts)
    data/
      demo_data.dart           # بيانات تجريبية (مطابقة لـ src/lib/demo-data.ts)
      supabase_service.dart    # طبقة Supabase (وضع الإنتاج)
      session_store.dart       # حفظ الجلسة على الجهاز
    providers/app_provider.dart# إدارة الحالة (Provider) + الحسابات
    screens/
      splash_screen.dart       # شاشة البداية واستعادة الجلسة
      login_screen.dart        # دخول موحد بكود
      home_shell.dart          # تنقل سفلي حسب الدور
      teacher/                 # لوحة المدرس: الطلاب، الواجبات، الدرجات، الملازم، الإعلانات، الأكواد
      student/                 # لوحة الطالب: الرئيسية + واجباتي
      parent/                  # بوابة ولي الأمر + ملخص واتساب
    widgets/common_widgets.dart# بطاقات إحصائيات + رسم أعمدة + تنسيق عربي
  android/                     # مشروع Android (Gradle + Manifest + أيقونة MR-BODY)
```

## المميزات

- **تسجيل دخول موحد بكود** — يُحدَّد الدور تلقائياً من بادئة الكود (`MRB-T` / `MRB-ST` / `MRB-P`)، مع حفظ الجلسة على الجهاز.
- **المدرس**: إحصائيات فورية، لوحة شرف بالنقاط، تفاصيل كل طالب (حضور/درجات/سلوك)، مراجعة الواجبات (تُحذف الصورة نهائياً بعد المراجعة + نقاط تلقائية)، إدخال الدرجات، إدارة الملازم والإعلانات والأكواد.
- **الطالب**: نقاطه ونسبة حضوره ومنحنى درجاته، تسليم الواجب بصورة (تُضغط قبل الرفع)، الملازم والإعلانات.
- **ولي الأمر**: متابعة الأبناء المرتبطين فقط مع صلاحيات العرض، وزر **ملخص واتساب فوري** (`wa.me`).
- **عربي RTL كامل** بأرقام عربية مشرقية (٠١٢٣) وخط Cairo، وهوية ألوان مطابقة للويب.
