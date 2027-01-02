// MR-BODY — مخزن محلي لوضع التشغيل بدون Supabase
//_scope = "demo": بيانات وهمية للتجربة فقط (الأكواد التجريبية)
// scope = "real": قاعدة نظيفة فارغة للحسابات الحقيقية التي ينشئها الإدارة
// يُحفظ في ملف JSON داخل .data/ (مستثنى من Git) أو /tmp على Vercel.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { seedDemoDB, type DemoDB } from "./demo-data";
import { ADMIN_CODE, ADMIN_USER_ID } from "./utils";

// على Vercel المجلد الحالي للقراءة فقط — نستخدم /tmp (مؤقت لكل instance)
const DB_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "mrbody-data")
  : path.join(process.cwd(), ".data");

export type DBScope = "demo" | "real";
export type { DemoDB };

function dbPath(scope: DBScope): string {
  return path.join(DB_DIR, scope === "demo" ? "demo-db.json" : "real-db.json");
}

// بيانات حقيقية نظيفة: لا طلاب وهميين ولا درجات أو حضور وهمي
export function seedRealDB(): DemoDB {
  return {
    users: [{ id: ADMIN_USER_ID, name: "إدارة MR-BODY", role: "admin", phone: "01000000001" }],
    students: [],
    parents: [],
    attendance: [],
    exams: [],
    grades: [],
    evaluations: [],
    homework: [],
    materials: [],
    announcements: [],
    codes: [{ id: "code-admin", code: ADMIN_CODE, hint: "••••", role: "admin", isActive: true, createdAt: new Date(0).toISOString() }],
    externalLinks: [],
    hossasi: { enabled: false },
    reminderSettings: {
      examWeekday: 5,
      examTime: "17:00",
      teacherEnabled: true,
      studentEnabled: true,
      parentEnabled: true,
    },
  };
}

export function loadDB(scope: DBScope = "demo"): DemoDB {
  const filePath = dbPath(scope);
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw) as DemoDB;
      if (parsed && Array.isArray(parsed.students)) {
        if (!Array.isArray(parsed.externalLinks)) parsed.externalLinks = [];
        if (!parsed.hossasi) parsed.hossasi = { enabled: false };
        return parsed;
      }
    }
  } catch {
    // ملف تالف — نعيد التهيئة
  }
  const fresh = scope === "demo" ? seedDemoDB() : seedRealDB();
  saveDB(fresh, scope);
  return fresh;
}

export function saveDB(db: DemoDB, scope: DBScope = "demo"): void {
  try {
    fs.mkdirSync(DB_DIR, { recursive: true });
    fs.writeFileSync(dbPath(scope), JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // بيئة قراءة فقط (مثل Vercel) — البيانات تبقى في الذاكرة لهذا الطلب
  }
}

export function mutateDB<T>(fn: (db: DemoDB) => T, scope: DBScope = "demo"): T {
  const db = loadDB(scope);
  const result = fn(db);
  saveDB(db, scope);
  return result;
}
