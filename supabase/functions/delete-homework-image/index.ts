// MR-BODY Edge Function: حذف صورة الواجب نهائياً من Supabase Storage بعد المراجعة
// الاستدعاء: POST /functions/v1/delete-homework-image { "homework_id": "uuid" }
// يتطلبCRETKey مستخدم مصادق عليه (JWT) أو مفتاح service_role من الخادم.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  try {
    const { homework_id } = await req.json();
    if (!homework_id) {
      return new Response(JSON.stringify({ error: "homework_id is required" }), { status: 400 });
    }

    // التحقق من أن الطلب قادم من مدرس أو من خادم موثوق
    const authHeader = req.headers.get("Authorization") ?? "";
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const isInternal = authHeader.includes(SERVICE_ROLE);
    if (!isInternal) {
      const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: authHeader } },
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data: { user } } = await userClient.auth.getUser();
      if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
      const { data: profile } = await admin.from("profiles").select("role").eq("id", user.id).single();
      if (profile?.role !== "teacher") {
        return new Response(JSON.stringify({ error: "FORBIDDEN: teacher only" }), { status: 403 });
      }
    }

    const { data: hw, error: fetchErr } = await admin
      .from("homework")
      .select("id, image_path, status")
      .eq("id", homework_id)
      .single();

    if (fetchErr || !hw) {
      return new Response(JSON.stringify({ error: "Homework not found" }), { status: 404 });
    }

    let removed = false;
    if (hw.image_path) {
      const { error: removeErr } = await admin.storage
        .from("homework-images")
        .remove([hw.image_path]);
      if (removeErr) throw removeErr;
      removed = true;
    }

    // تأكيد حالة المراجعة وتفريغ مسار الصورة نهائياً (Zero-Bloat Storage)
    await admin
      .from("homework")
      .update({ status: "reviewed", image_path: null, image_bytes: null, reviewed_at: new Date().toISOString() })
      .eq("id", homework_id);

    return new Response(
      JSON.stringify({ ok: true, homework_id, deleted_image: removed }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
