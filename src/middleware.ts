import { NextResponse, type NextRequest } from "next/server";

const ROLE_HOME: Record<string, string> = {
  admin: "/teacher",
  teacher: "/teacher",
  student: "/student",
  parent: "/parent",
};

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const raw = req.cookies.get("mrbody_session")?.value;

  let role: string | null = null;
  try {
    role = raw ? (JSON.parse(decodeURIComponent(raw)) as { role?: string }).role ?? null : null;
  } catch {
    role = null;
  }

  const protectedRoutes = ["/teacher", "/student", "/parent", "/admin"];
  const isProtected = protectedRoutes.some((r) => pathname === r || pathname.startsWith(`${r}/`));

  if (isProtected) {
    if (!role) return NextResponse.redirect(new URL("/login", req.url));
    const expected = pathname.split("/")[1];
    // لوحة إنشاء الحسابات (/admin) للإدارة السرية فقط
    if (expected === "admin" && role !== "admin") {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    // للإدارة صلاحية الوصول لكل اللوحات
    if (role !== "admin" && role !== expected) {
      return NextResponse.redirect(new URL(ROLE_HOME[role] ?? "/login", req.url));
    }
  }

  if (pathname === "/login" && role && ROLE_HOME[role]) {
    return NextResponse.redirect(new URL(ROLE_HOME[role], req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/teacher/:path*", "/student/:path*", "/parent/:path*", "/admin/:path*", "/login"],
};
