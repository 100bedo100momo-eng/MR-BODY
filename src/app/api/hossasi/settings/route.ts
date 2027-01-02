import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getHossasiConfig, updateHossasiConfig } from "@/lib/store";
import { isAdmin } from "@/lib/utils";

// إعدادات ربط حصصي — للإدارة فقط، والمفتاح لا يُرسل للمتصفح أبداً
export async function GET() {
  const session = await getSession();
  if (!isAdmin(session?.role)) return NextResponse.json({ error: "للإدارة فقط" }, { status: 403 });
  const cfg = await getHossasiConfig();
  return NextResponse.json({
    enabled: cfg.enabled,
    configured: Boolean(cfg.apiKey),
    lastSyncAt: cfg.lastSyncAt ?? null,
    lastImported: cfg.lastImported ?? 0,
    webhookUrl: "/api/hossasi/sync",
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!isAdmin(session?.role)) return NextResponse.json({ error: "للإدارة فقط" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const patch: { apiKey?: string; enabled?: boolean } = {};
  if (typeof body.apiKey === "string" && body.apiKey.trim()) patch.apiKey = body.apiKey.trim();
  if (typeof body.enabled === "boolean") patch.enabled = body.enabled;
  const cfg = await updateHossasiConfig(patch);
  return NextResponse.json({ ok: true, configured: Boolean(cfg.apiKey), enabled: cfg.enabled });
}
