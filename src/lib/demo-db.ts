// MR-BODY — مخزن بيانات محلي لوضع العرض (Demo Mode)
// يُحفظ في ملف JSON داخل .data/ (مستثنى من Git) حتى تعمل المنصة كاملة
// بدون Supabase، مع استمرارية التعديلات بين الطلبات.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { seedDemoDB, type DemoDB } from "./demo-data";

// على Vercel المجلد الحالي للقراءة فقط — نستخدم /tmp (مؤقت لكل instance)
const DB_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "mrbody-data")
  : path.join(process.cwd(), ".data");
const DB_PATH = path.join(DB_DIR, "demo-db.json");

export type { DemoDB };

export function loadDB(): DemoDB {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, "utf-8");
      const parsed = JSON.parse(raw) as DemoDB;
      if (parsed && Array.isArray(parsed.students)) return parsed;
    }
  } catch {
    // ملف تالف — نعيد التهيئة
  }
  const fresh = seedDemoDB();
  saveDB(fresh);
  return fresh;
}

export function saveDB(db: DemoDB): void {
  try {
    fs.mkdirSync(DB_DIR, { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // بيئة قراءة فقط (مثل Vercel) — البيانات تبقى في الذاكرة لهذا الطلب
  }
}

export function mutateDB<T>(fn: (db: DemoDB) => T): T {
  const db = loadDB();
  const result = fn(db);
  saveDB(db);
  return result;
}
