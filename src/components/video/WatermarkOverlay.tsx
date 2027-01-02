import React, { useEffect, useState } from 'react';

interface Props { name: string; id: string; phone: string; dense?: boolean; dark?: boolean }

export const WatermarkOverlay: React.FC<Props> = ({ name, id, phone, dense = true, dark = false }) => {
  const [seed, setSeed] = useState(0);
  useEffect(() => { const i = setInterval(() => setSeed((s) => s + 1), 8000); return () => clearInterval(i); }, []);
  const text = `Physics Pros • ${name} • ID ${id} • ${phone}`;
  const rows = dense ? 4 : 2, cols = dense ? 3 : 2;
  return (
    <div className="watermark-field no-context" aria-hidden="true" onContextMenu={(e) => e.preventDefault()}>
      {Array.from({ length: rows * cols }).map((_, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        const jx = ((seed * 7 + i * 13) % 9) - 4;
        const jy = ((seed * 11 + i * 5) % 7) - 3;
        return (
          <span key={`${i}-${seed}`} className={`watermark-item tiled ${dark ? '!text-[#0F172A]/10' : ''}`}
            style={{ top: `${12 + r * (76 / Math.max(1, rows - 1)) + jy}%`, right: `${-8 + c * (105 / Math.max(1, cols)) + jx}%`, animationDelay: `${-(i * 1.3)}s`, animationDuration: `${8 + (i % 3) * 2}s` }}>
            {text}
          </span>
        );
      })}
      <span className="watermark-item !bottom-3 !right-3 !top-auto !text-[10px] !text-white/50">بث محمي · مرتبط بحسابك فقط</span>
    </div>
  );
};
