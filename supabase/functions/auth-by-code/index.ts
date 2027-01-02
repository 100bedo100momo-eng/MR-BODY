// MR-BODY Edge Function: تسجيل الدخول الموحد بكود الدخول
// POST /functions/v1/auth-by-code { "code": "MRB-ST-XXXXXX" }
// يتحقق من الكود المشفّر عبر RPC verify_access_code ثم ينشئ/يسترجع حساب Supabase Auth
// ويعيد جلسة صالحة تُستخدم لاحقاً مع RLS.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: cors });
  }

  try {
    const { code } = await req.json();
    if (!code || String(code).trim().length < 6) {
      return new Response(JSON.stringify({ error: "كود الدخول غير صالح" }), { status: 400, headers: cors });
    }

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: rows, error: rpcErr } = await admin.rpc("verify_access_code", { p_code: String(code) });
    if (rpcErr || !rows || rows.length === 0) {
      return new Response(JSON.stringify({ error: "الكود غير صحيح أو منتهي الصلاحية" }), { status: 401, headers: cors });
    }
    const match = rows[0];

    // معرّف مستقر لكل كود (بلا بريد إلكتروني حقيقي)
    const email = `code-${match.code_id}@mrbody.local`;
    const password = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(`${match.code_id}:${Deno.env.get("SUPABASE_JWT_SECRET")}`)
    );
    const passwordHex = Array.from(new Uint8Array(password))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    // البحث عن المستخدم أو إنشاؤه
    const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    let user = list?.users.find((u) => u.email === email);

    if (!user) {
      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email,
        password: passwordHex,
        email_confirm: true,
        user_metadata: { role: match.role, login_code_id: match.code_id },
      });
      if (createErr) throw createErr;
      user = created.user;
    } else {
      await admin.auth.admin.updateUserById(user.id, { password: passwordHex });
    }

    // مزامنة الملف الشخصي وربط ولي الأمر بابنه
    const { data: profile } = await admin.from("profiles").select("id").eq("id", user.id).single();
    if (!profile) {
      await admin.from("profiles").insert({
        id: user.id,
        full_name: match.role === "teacher" ? "مستر بودي" : match.role === "parent" ? "ولي أمر" : "طالب MR-BODY",
        role: match.role,
      });
    }
    if (match.role === "student" && match.code_id) {
      await admin.from("students").upsert({ id: user.id }, { onConflict: "id" });
    }
    if (match.role === "parent" && match.student_id) {
      await admin.from("parents").upsert(
        { id: user.id, permissions: match.permissions ?? {} },
        { onConflict: "id" }
      );
      await admin.from("parent_students").upsert(
        { parent_id: user.id, student_id: match.student_id },
        { onConflict: "parent_id,student_id" }
      );
    }

    // تسجيل الدخول الفعلي للحصول على access_token و refresh_token
    const client = createClient(SUPABASE_URL, ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: session, error: signInErr } = await client.auth.signInWithPassword({
      email,
      password: passwordHex,
    });
    if (signInErr) throw signInErr;

    return new Response(
      JSON.stringify({
        role: match.role,
        student_id: match.student_id ?? (match.role === "student" ? user.id : null),
        permissions: match.permissions ?? {},
        access_token: session.session?.access_token,
        refresh_token: session.session?.refresh_token,
      }),
      { headers: { ...cors, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: cors });
  }
});
