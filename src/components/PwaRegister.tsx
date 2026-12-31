"use client";

import { useEffect } from "react";

// تسجيل Service Worker ليعمل MR-BODY كتطبيق قابل للتثبيت (PWA)
export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // لا مشكلة — المنصة تعمل بدون PWA أيضاً
      });
    }
  }, []);
  return null;
}
