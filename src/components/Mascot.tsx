"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// شخصية MR-BODY المتحركة: طفو مستمر + فقاعات خضراء صاعدة + فقاعة كلام تفاعلية
export function Mascot({
  message,
  size = 180,
  className,
  showBubbles = true,
}: {
  message?: string;
  size?: number;
  className?: string;
  showBubbles?: boolean;
}) {
  const [bubbleKey, setBubbleKey] = useState(0);

  useEffect(() => {
    setBubbleKey((k) => k + 1);
  }, [message]);

  return (
    <div className={cn("relative flex items-end gap-3", className)} dir="rtl">
      {/* فقاعة الكلام */}
      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key={`${message}-${bubbleKey}`}
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="relative mb-6 max-w-[220px] rounded-2xl rounded-bl-sm border border-Chem/40 bg-white px-4 py-3 text-sm font-bold leading-6 text-brand-900 shadow-glow"
          >
            {message}
            <span className="absolute -bottom-2 right-4 h-4 w-4 rotate-45 border-b border-l border-Chem/40 bg-white" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* الأفاتار مع فقاعات صاعدة */}
      <div className="relative shrink-0" style={{ width: size, height: size * 1.35 }}>
        {showBubbles &&
          [0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute right-2 top-0 rounded-full bg-Chem/70 blur-[0.5px]"
              style={{ width: 10 + i * 4, height: 10 + i * 4 }}
              animate={{ y: [0, -size * 0.55], x: [0, i % 2 === 0 ? 10 : -8], opacity: [0, 0.9, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, delay: i * 1.05, ease: "easeOut" }}
            />
          ))}
        <motion.img
          src="/mascot.webp"
          alt="مستر بودي — شخصية MR-BODY"
          width={size}
          height={size * 1.35}
          className="h-full w-full object-contain drop-shadow-[0_18px_24px_rgba(20,58,36,0.25)]"
          animate={{ y: [0, -10, 0], rotate: [0, -1.2, 1.2, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          whileHover={{ scale: 1.04, rotate: -2 }}
          whileTap={{ scale: 0.96 }}
        />
      </div>
    </div>
  );
}

// شعار نصي MR-BODY
export function BrandMark({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "text-lg", md: "text-2xl", lg: "text-4xl" };
  return (
    <span className={cn("font-black tracking-tight text-brand-900", sizes[size], className)} dir="ltr">
      MR<span className="text-Chem-bright">-</span>BODY
    </span>
  );
}
