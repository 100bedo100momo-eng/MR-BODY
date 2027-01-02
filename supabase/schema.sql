-- ============================================================================
-- MR-BODY — قاعدة بيانات Supabase / PostgreSQL كاملة مع سياسات RLS
-- النسخة: 1.0 | التطبيق: منصة متابعة الطلاب وأولياء الأمور
-- طريقة التثبيت: الصق هذا الملف في Supabase SQL Editor ثم شغّله دفعة واحدة.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. الأنواع المخصصة (Enums)
-- ----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('teacher', 'student', 'parent');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.attendance_status AS ENUM ('present', 'absent', 'late', 'excused');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.homework_status AS ENUM ('pending', 'submitted', 'reviewed', 'late');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.material_category AS ENUM ('booklet', 'poster', 'summary', 'exam');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ----------------------------------------------------------------------------
-- 2. الجداول الأساسية
-- ----------------------------------------------------------------------------

-- الملفات الشخصية: مرتبطة بـ auth.users مباشرة
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role public.user_role NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  grade_level TEXT,                 -- مثل: "الثالث الإعدادي" / "الأول الثانوي"
  external_lms_id TEXT,             -- حقل مرن للربط المستقبلي بمنصة الشرح الأونلاين
  external_exam_id TEXT,            -- حقل مرن للربط المستقبلي بمنصة الامتحانات
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- أكواد الدخول: تُخزّن مشفّرة (SHA-256) ولا تُعرض إلا عند الإنشاء
CREATE TABLE IF NOT EXISTS public.access_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code_hash TEXT NOT NULL UNIQUE,
  code_hint TEXT NOT NULL,          -- آخر 4 خانات فقط للعرض في لوحة المدرس
  role public.user_role NOT NULL,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  permissions JSONB NOT NULL DEFAULT '{}'::jsonb, -- صلاحيات ولي الأمر المخصصة
  is_active BOOLEAN NOT NULL DEFAULT true,
  expires_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- الطلاب (بيانات أكاديمية إضافية)
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  grade_level TEXT NOT NULL DEFAULT 'الثالث الإعدادي',
  class_name TEXT DEFAULT 'مجموعة مستر بودي',
  points INTEGER NOT NULL DEFAULT 0 CHECK (points >= 0),
  external_lms_id TEXT,
  external_exam_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- أولياء الأمور + صلاحيات العرض القابلة للتحكم من قِبل المدرس
CREATE TABLE IF NOT EXISTS public.parents (
  id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  permissions JSONB NOT NULL DEFAULT '{
    "grades": true,
    "attendance": true,
    "behavior": true,
    "homework": true,
    "materials": true,
    "summary_whatsapp": true
  }'::jsonb,
  whatsapp_number TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ربط ولي الأمر بابنه/أبنائه (علاقة many-to-many)
CREATE TABLE IF NOT EXISTS public.parent_students (
  parent_id UUID NOT NULL REFERENCES public.parents(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (parent_id, student_id)
);

-- الحضور والغياب (متوافق مع استيراد CSV/Excel من برنامج "حصصي")
CREATE TABLE IF NOT EXISTS public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  session_date DATE NOT NULL,
  status public.attendance_status NOT NULL DEFAULT 'present',
  notes TEXT,
  source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'csv', 'hossasi')),
  external_session_id TEXT,         -- معرّف الحصة في برنامج حصصي
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, session_date)
);

-- الامتحانات الأسبوعية
CREATE TABLE IF NOT EXISTS public.weekly_exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  exam_date DATE NOT NULL,
  grade_level TEXT NOT NULL,
  week_number INTEGER,
  reminder_day SMALLINT CHECK (reminder_day BETWEEN 0 AND 6), -- 0 = الأحد
  external_exam_id TEXT,            -- للربط مع منصة الامتحانات الأونلاين
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- درجات الامتحانات الأسبوعية
CREATE TABLE IF NOT EXISTS public.exam_grades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES public.weekly_exams(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  score NUMERIC(5,2) NOT NULL CHECK (score >= 0),
  max_score NUMERIC(5,2) NOT NULL DEFAULT 100 CHECK (max_score > 0),
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (exam_id, student_id)
);

-- تقييمات الحصة (المشاركة / التركيز / السلوك)
CREATE TABLE IF NOT EXISTS public.session_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  participation SMALLINT NOT NULL DEFAULT 3 CHECK (participation BETWEEN 1 AND 5),
  focus SMALLINT NOT NULL DEFAULT 3 CHECK (focus BETWEEN 1 AND 5),
  behavior SMALLINT NOT NULL DEFAULT 3 CHECK (behavior BETWEEN 1 AND 5),
  comment TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, session_date)
);

-- ============================================================================
-- الواجبات الذكية (Zero-Bloat Storage):
-- القيد CHECK يضمن أن الواجب المراجع لا يحتفظ بأي صورة في التخزين إطلاقاً.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.homework (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  grade_level TEXT NOT NULL DEFAULT 'الثالث الإعدادي',
  due_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status public.homework_status NOT NULL DEFAULT 'pending',
  image_path TEXT,                  -- مسار الصورة في Storage (WebP فقط)
  image_bytes INTEGER CHECK (image_bytes IS NULL OR image_bytes >= 0),
  original_bytes INTEGER,
  compressed_mime TEXT DEFAULT 'image/webp',
  submitted_at TIMESTAMPTZ,
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  score NUMERIC(5,2),
  feedback TEXT,
  external_lms_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT no_image_after_review CHECK (
    status <> 'reviewed' OR image_path IS NULL
  )
);

-- مكتبة الملازم والبوسترات (PDF)
CREATE TABLE IF NOT EXISTS public.materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  grade_level TEXT NOT NULL DEFAULT 'الثالث الإعدادي',
  week_number INTEGER,
  category public.material_category NOT NULL DEFAULT 'booklet',
  file_path TEXT NOT NULL,
  file_size INTEGER,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- شريط الإعلانات العاجلة
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  is_urgent BOOLEAN NOT NULL DEFAULT false,
  target_role public.user_role,     -- NULL = الجميع
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- سجل النقاط والمكافآت
CREATE TABLE IF NOT EXISTS public.points_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  delta INTEGER NOT NULL,
  reason TEXT NOT NULL,
  reference_type TEXT,
  reference_id UUID,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- إعدادات التذكيرات الأسبوعية
CREATE TABLE IF NOT EXISTS public.reminder_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_weekday SMALLINT NOT NULL DEFAULT 5 CHECK (exam_weekday BETWEEN 0 AND 6), -- الجمعة
  exam_time TIME NOT NULL DEFAULT '17:00:00',
  teacher_reminder_enabled BOOLEAN NOT NULL DEFAULT true,
  student_reminder_enabled BOOLEAN NOT NULL DEFAULT true,
  parent_reminder_enabled BOOLEAN NOT NULL DEFAULT true,
  reminder_minutes_before INTEGER NOT NULL DEFAULT 120,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- سجل مزامنة "حصصي" للتتبع والتدقيق
CREATE TABLE IF NOT EXISTS public.hossasi_sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL DEFAULT 'hossasi',
  rows_received INTEGER NOT NULL DEFAULT 0,
  rows_upserted INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'success',
  payload JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3. الفهارس (Indexes)
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_access_codes_role ON public.access_codes(role) WHERE is_active;
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON public.attendance(student_id, session_date DESC);
CREATE INDEX IF NOT EXISTS idx_homework_student_status ON public.homework(student_id, status, due_date DESC);
CREATE INDEX IF NOT EXISTS idx_grades_student ON public.exam_grades(student_id);
CREATE INDEX IF NOT EXISTS idx_evaluations_student ON public.session_evaluations(student_id, session_date DESC);
CREATE INDEX IF NOT EXISTS idx_materials_grade ON public.materials(grade_level, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_announcements_created ON public.announcements(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_points_student ON public.points_events(student_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. الدوال المساعدة للصلاحيات (تُستخدم داخل RLS)
-- SECURITY DEFINER + search_path ثابت لتجنب تكرار الاستعلام على profiles
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_teacher()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'teacher'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_student()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'student'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_parent()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'parent'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_parent_of(p_student_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.parent_students ps
    WHERE ps.parent_id = auth.uid() AND ps.student_id = p_student_id
  );
$$;

-- التحقق من صلاحية محددة لولي الأمر تجاه ابنه (grades / attendance / behavior / homework)
CREATE OR REPLACE FUNCTION public.parent_can_view(p_student_id UUID, p_permission TEXT)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.parent_students ps
    JOIN public.parents p ON p.id = ps.parent_id
    WHERE ps.parent_id = auth.uid()
      AND ps.student_id = p_student_id
      AND COALESCE((p.permissions ->> p_permission)::boolean, false) = true
  );
$$;

-- تحديث عمود updated_at تلقائياً
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated ON public.profiles;
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_attendance_updated ON public.attendance;
CREATE TRIGGER trg_attendance_updated BEFORE UPDATE ON public.attendance
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_grades_updated ON public.exam_grades;
CREATE TRIGGER trg_grades_updated BEFORE UPDATE ON public.exam_grades
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_homework_updated ON public.homework;
CREATE TRIGGER trg_homework_updated BEFORE UPDATE ON public.homework
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_reminders_updated ON public.reminder_settings;
CREATE TRIGGER trg_reminders_updated BEFORE UPDATE ON public.reminder_settings
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- إنشاء ملف شخصي تلقائي عند تسجيل مستخدم جديد في Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role, phone, grade_level)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'مستخدم MR-BODY'),
    COALESCE((NEW.raw_user_meta_data ->> 'role')::public.user_role, 'student'),
    NEW.raw_user_meta_data ->> 'phone',
    NEW.raw_user_meta_data ->> 'grade_level'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- منع رفع صورة لواجب تمت مراجعته (حماية مزدوجة مع CHECK + Edge Function)
CREATE OR REPLACE FUNCTION public.guard_homework_review()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status = 'reviewed' THEN
    IF NEW.image_path IS NOT NULL THEN
      RAISE EXCEPTION 'لا يمكن الاحتفاظ بصورة واجب بعد المراجعة (Zero-Bloat Storage)';
    END IF;
    IF NEW.reviewed_at IS NULL THEN
      NEW.reviewed_at := now();
    END IF;
    IF NEW.submitted_at IS NULL THEN
      NEW.submitted_at := now();
    END IF;
  END IF;
  IF NEW.status IN ('submitted', 'late') AND NEW.submitted_at IS NULL THEN
    NEW.submitted_at := now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_homework_review ON public.homework;
CREATE TRIGGER trg_guard_homework_review BEFORE INSERT OR UPDATE ON public.homework
  FOR EACH ROW EXECUTE FUNCTION public.guard_homework_review();

-- منح نقاط تحفيزية تلقائية عند مراجعة الواجب (+10) أو الحضور (+2)
CREATE OR REPLACE FUNCTION public.award_points()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_TABLE_NAME = 'homework' AND NEW.status = 'reviewed'
     AND (OLD.status IS DISTINCT FROM 'reviewed') THEN
    INSERT INTO public.points_events (student_id, delta, reason, reference_type, reference_id)
    VALUES (NEW.student_id, 10, 'تسليم ومراجعة الواجب', 'homework', NEW.id);
    UPDATE public.students SET points = points + 10 WHERE id = NEW.student_id;
  END IF;

  IF TG_TABLE_NAME = 'attendance' AND NEW.status = 'present'
     AND (OLD.status IS DISTINCT FROM 'present' OR OLD.id IS NULL) THEN
    INSERT INTO public.points_events (student_id, delta, reason, reference_type, reference_id)
    VALUES (NEW.student_id, 2, 'حضور الحصة', 'attendance', NEW.id);
    UPDATE public.students SET points = points + 2 WHERE id = NEW.student_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_points_homework ON public.homework;
CREATE TRIGGER trg_points_homework AFTER UPDATE ON public.homework
  FOR EACH ROW EXECUTE FUNCTION public.award_points();

DROP TRIGGER IF EXISTS trg_points_attendance ON public.attendance;
CREATE TRIGGER trg_points_attendance AFTER INSERT OR UPDATE ON public.attendance
  FOR EACH ROW EXECUTE FUNCTION public.award_points();

-- ----------------------------------------------------------------------------
-- 5. تفعيل سياسات الحماية (RLS) على كل الجداول
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homework ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.points_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminder_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hossasi_sync_logs ENABLE ROW LEVEL SECURITY;

-- profiles
DROP POLICY IF EXISTS profiles_select ON public.profiles;
CREATE POLICY profiles_select ON public.profiles FOR SELECT TO authenticated
  USING (public.is_teacher() OR id = auth.uid() OR public.is_parent_of(id));

DROP POLICY IF EXISTS profiles_update_teacher ON public.profiles;
CREATE POLICY profiles_update_teacher ON public.profiles FOR UPDATE TO authenticated
  USING (public.is_teacher() OR id = auth.uid());

-- access_codes: المدرس فقط
DROP POLICY IF EXISTS codes_all_teacher ON public.access_codes;
CREATE POLICY codes_all_teacher ON public.access_codes FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- students
DROP POLICY IF EXISTS students_select ON public.students;
CREATE POLICY students_select ON public.students FOR SELECT TO authenticated
  USING (public.is_teacher() OR id = auth.uid() OR public.is_parent_of(id));

DROP POLICY IF EXISTS students_insert_teacher ON public.students;
CREATE POLICY students_insert_teacher ON public.students FOR INSERT TO authenticated
  WITH CHECK (public.is_teacher());

DROP POLICY IF EXISTS students_update_teacher ON public.students;
CREATE POLICY students_update_teacher ON public.students FOR UPDATE TO authenticated
  USING (public.is_teacher());

-- parents
DROP POLICY IF EXISTS parents_select ON public.parents;
CREATE POLICY parents_select ON public.parents FOR SELECT TO authenticated
  USING (public.is_teacher() OR id = auth.uid());

DROP POLICY IF EXISTS parents_update_teacher ON public.parents;
CREATE POLICY parents_update_teacher ON public.parents FOR UPDATE TO authenticated
  USING (public.is_teacher() OR id = auth.uid());

-- parent_students
DROP POLICY IF EXISTS parent_students_select ON public.parent_students;
CREATE POLICY parent_students_select ON public.parent_students FOR SELECT TO authenticated
  USING (public.is_teacher() OR parent_id = auth.uid() OR student_id = auth.uid());

DROP POLICY IF EXISTS parent_students_write_teacher ON public.parent_students;
CREATE POLICY parent_students_write_teacher ON public.parent_students FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- attendance
DROP POLICY IF EXISTS attendance_select ON public.attendance;
CREATE POLICY attendance_select ON public.attendance FOR SELECT TO authenticated
  USING (
    public.is_teacher()
    OR student_id = auth.uid()
    OR public.parent_can_view(student_id, 'attendance')
  );

DROP POLICY IF EXISTS attendance_write_teacher ON public.attendance;
CREATE POLICY attendance_write_teacher ON public.attendance FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- weekly_exams
DROP POLICY IF EXISTS exams_select ON public.weekly_exams;
CREATE POLICY exams_select ON public.weekly_exams FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS exams_write_teacher ON public.weekly_exams;
CREATE POLICY exams_write_teacher ON public.weekly_exams FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- exam_grades
DROP POLICY IF EXISTS grades_select ON public.exam_grades;
CREATE POLICY grades_select ON public.exam_grades FOR SELECT TO authenticated
  USING (
    public.is_teacher()
    OR student_id = auth.uid()
    OR public.parent_can_view(student_id, 'grades')
  );

DROP POLICY IF EXISTS grades_write_teacher ON public.exam_grades;
CREATE POLICY grades_write_teacher ON public.exam_grades FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- session_evaluations
DROP POLICY IF EXISTS evaluations_select ON public.session_evaluations;
CREATE POLICY evaluations_select ON public.session_evaluations FOR SELECT TO authenticated
  USING (
    public.is_teacher()
    OR student_id = auth.uid()
    OR public.parent_can_view(student_id, 'behavior')
  );

DROP POLICY IF EXISTS evaluations_write_teacher ON public.session_evaluations;
CREATE POLICY evaluations_write_teacher ON public.session_evaluations FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- homework
DROP POLICY IF EXISTS homework_select ON public.homework;
CREATE POLICY homework_select ON public.homework FOR SELECT TO authenticated
  USING (
    public.is_teacher()
    OR student_id = auth.uid()
    OR public.parent_can_view(student_id, 'homework')
  );

DROP POLICY IF EXISTS homework_student_insert ON public.homework;
CREATE POLICY homework_student_insert ON public.homework FOR INSERT TO authenticated
  WITH CHECK (public.is_teacher() OR student_id = auth.uid());

DROP POLICY IF EXISTS homework_student_update ON public.homework;
CREATE POLICY homework_student_update ON public.homework FOR UPDATE TO authenticated
  USING (student_id = auth.uid() AND status IN ('pending', 'late'))
  WITH CHECK (student_id = auth.uid() AND status IN ('submitted', 'late'));

DROP POLICY IF EXISTS homework_teacher_update ON public.homework;
CREATE POLICY homework_teacher_update ON public.homework FOR UPDATE TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- materials (القراءة للجميع، الرفع للمدرس فقط)
DROP POLICY IF EXISTS materials_select ON public.materials;
CREATE POLICY materials_select ON public.materials FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS materials_write_teacher ON public.materials;
CREATE POLICY materials_write_teacher ON public.materials FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- announcements
DROP POLICY IF EXISTS announcements_select ON public.announcements;
CREATE POLICY announcements_select ON public.announcements FOR SELECT TO authenticated
  USING (target_role IS NULL OR target_role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS announcements_write_teacher ON public.announcements;
CREATE POLICY announcements_write_teacher ON public.announcements FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- points_events
DROP POLICY IF EXISTS points_select ON public.points_events;
CREATE POLICY points_select ON public.points_events FOR SELECT TO authenticated
  USING (
    public.is_teacher()
    OR student_id = auth.uid()
    OR public.parent_can_view(student_id, 'behavior')
  );

DROP POLICY IF EXISTS points_write_teacher ON public.points_events;
CREATE POLICY points_write_teacher ON public.points_events FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- reminder_settings
DROP POLICY IF EXISTS reminders_select ON public.reminder_settings;
CREATE POLICY reminders_select ON public.reminder_settings FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS reminders_write_teacher ON public.reminder_settings;
CREATE POLICY reminders_write_teacher ON public.reminder_settings FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- hossasi_sync_logs (المدرس فقط)
DROP POLICY IF EXISTS sync_logs_teacher ON public.hossasi_sync_logs;
CREATE POLICY sync_logs_teacher ON public.hossasi_sync_logs FOR ALL TO authenticated
  USING (public.is_teacher()) WITH CHECK (public.is_teacher());

-- ----------------------------------------------------------------------------
-- 6. تخزين الملفات (Supabase Storage Buckets + Policies)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('homework-images', 'homework-images', false, 5242880, ARRAY['image/webp']),
  ('materials-pdfs',  'materials-pdfs',  false, 26214400, ARRAY['application/pdf']),
  ('avatars',         'avatars',         true,  2097152,  ARRAY['image/png','image/jpeg','image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- الواجبات: الطالب يرفع في مجلد اسمه uid فقط، والمدرس يقرأ الكل ويحذف
DROP POLICY IF EXISTS hw_student_upload ON storage.objects;
CREATE POLICY hw_student_upload ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'homework-images'
    AND (public.is_teacher() OR (storage.foldername(name))[1] = auth.uid()::text)
  );

DROP POLICY IF EXISTS hw_read ON storage.objects;
CREATE POLICY hw_read ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'homework-images'
    AND (public.is_teacher() OR (storage.foldername(name))[1] = auth.uid()::text)
  );

DROP POLICY IF EXISTS hw_teacher_delete ON storage.objects;
CREATE POLICY hw_teacher_delete ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'homework-images' AND public.is_teacher());

-- الملازم: قراءة للجميع، رفع وحذف للمدرس
DROP POLICY IF EXISTS materials_read ON storage.objects;
CREATE POLICY materials_read ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'materials-pdfs');

DROP POLICY IF EXISTS materials_teacher_write ON storage.objects;
CREATE POLICY materials_teacher_write ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'materials-pdfs' AND public.is_teacher())
  WITH CHECK (bucket_id = 'materials-pdfs' AND public.is_teacher());

-- الأفاتارات: عامة للقراءة، والمدرس يرفع
DROP POLICY IF EXISTS avatars_read ON storage.objects;
CREATE POLICY avatars_read ON storage.objects FOR SELECT USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS avatars_teacher_write ON storage.objects;
CREATE POLICY avatars_teacher_write ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'avatars' AND public.is_teacher())
  WITH CHECK (bucket_id = 'avatars' AND public.is_teacher());

-- ----------------------------------------------------------------------------
-- 7. الدوال الإجرائية (RPC) لتوليد أكواد الدخول والتحقق منها
-- ----------------------------------------------------------------------------

-- توليد كود جديد: MRB-T / MRB-ST / MRB-P + 6 خانات عشوائية
CREATE OR REPLACE FUNCTION public.generate_access_code(
  p_role public.user_role,
  p_student_id UUID DEFAULT NULL,
  p_permissions JSONB DEFAULT '{}'::jsonb,
  p_expires_at TIMESTAMPTZ DEFAULT NULL
)
RETURNS TABLE (code TEXT, code_id UUID, hint TEXT)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_prefix TEXT;
  v_code TEXT;
  v_id UUID;
BEGIN
  IF NOT public.is_teacher() THEN
    RAISE EXCEPTION 'هذه العملية مخصصة للمدرس فقط';
  END IF;

  v_prefix := CASE p_role
    WHEN 'teacher' THEN 'MRB-T-'
    WHEN 'student' THEN 'MRB-ST-'
    WHEN 'parent'  THEN 'MRB-P-'
  END;

  v_code := v_prefix || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  INSERT INTO public.access_codes (code_hash, code_hint, role, student_id, permissions, expires_at, created_by)
  VALUES (
    encode(digest(v_code, 'sha256'), 'hex'),
    right(v_code, 4),
    p_role,
    p_student_id,
    p_permissions,
    p_expires_at,
    auth.uid()
  )
  RETURNING id INTO v_id;

  RETURN QUERY SELECT v_code, v_id, right(v_code, 4);
END;
$$;

-- التحقق من الكود: تُستدعى من Edge Function بصلاحية service_role
CREATE OR REPLACE FUNCTION public.verify_access_code(p_code TEXT)
RETURNS TABLE (
  code_id UUID,
  role public.user_role,
  student_id UUID,
  permissions JSONB,
  is_active BOOLEAN
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT ac.id, ac.role, ac.student_id, ac.permissions, ac.is_active
  FROM public.access_codes ac
  WHERE ac.code_hash = encode(digest(upper(trim(p_code)), 'sha256'), 'hex')
    AND ac.is_active = true
    AND (ac.expires_at IS NULL OR ac.expires_at > now())
  LIMIT 1;
$$;

-- ملخص أسبوعي لولي الأمر (بطاقة واتساب)
CREATE OR REPLACE FUNCTION public.get_student_summary(p_student_id UUID)
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'student_name', p.full_name,
    'points', s.points,
    'attendance_rate', COALESCE((
      SELECT round(100.0 * count(*) FILTER (WHERE a.status IN ('present','late')) / NULLIF(count(*), 0), 1)
      FROM public.attendance a WHERE a.student_id = p_student_id
    ), 0),
    'sessions_count', (SELECT count(*) FROM public.attendance WHERE student_id = p_student_id),
    'reviewed_homework', (SELECT count(*) FROM public.homework WHERE student_id = p_student_id AND status = 'reviewed'),
    'pending_homework', (SELECT count(*) FROM public.homework WHERE student_id = p_student_id AND status IN ('pending','late')),
    'average_grade', COALESCE((
      SELECT round(avg(g.score / NULLIF(g.max_score,0) * 100), 1)
      FROM public.exam_grades g WHERE g.student_id = p_student_id
    ), 0)
  )
  FROM public.profiles p
  JOIN public.students s ON s.id = p.id
  WHERE p.id = p_student_id;
$$;

-- إعداد تذكير أسبوعي افتراضي
INSERT INTO public.reminder_settings (exam_weekday, exam_time)
SELECT 5, '17:00:00'
WHERE NOT EXISTS (SELECT 1 FROM public.reminder_settings);

-- ----------------------------------------------------------------------------
-- 8. جدولة التذكيرات (pg_cron — يُفعّل إذا كانت الإضافة متاحة في المشروع)
-- ----------------------------------------------------------------------------
-- DO $$
-- BEGIN
--   IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
--     PERFORM cron.schedule(
--       'mrbody-weekly-reminders',
--       '0 9 * * 5',
--       $cron$SELECT net.http_post(
--         url := current_setting('app.settings.site_url', true) || '/api/cron/weekly-reminders',
--         headers := jsonb_build_object('Authorization', 'Bearer ' || current_setting('app.settings.cron_secret', true))
--       )$cron$
--     );
--   END IF;
-- END $$;

-- نهاية الملف
