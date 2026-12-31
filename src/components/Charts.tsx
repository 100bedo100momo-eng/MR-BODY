"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from "recharts";

// رسم بياني لتطور الدرجات
export function GradesChart({ data }: { data: { name: string; pct: number }[] }) {
  if (!data.length) return <div className="py-8 text-center text-sm text-charcoal/50">لا توجد درجات بعد</div>;
  return (
    <div className="h-56 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="gradeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22C55E" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#22C55E" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1F5134" strokeOpacity={0.08} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#1E2421" }} interval={0} angle={-18} textAnchor="end" height={44} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#1E2421" }} />
          <Tooltip
            contentStyle={{ borderRadius: 14, border: "1px solid #1F5134", fontFamily: "Cairo, sans-serif" }}
            formatter={(v: number) => [`${v}%`, "النسبة"]}
          />
          <Area type="monotone" dataKey="pct" stroke="#22C55E" strokeWidth={3} fill="url(#gradeFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// رسم دائري لنسبة الحضور
export function AttendancePie({ present, absent, late, excused }: { present: number; absent: number; late: number; excused: number }) {
  const data = [
    { name: "حاضر", value: present, color: "#22C55E" },
    { name: "غائب", value: absent, color: "#EF4444" },
    { name: "متأخر", value: late, color: "#F59E0B" },
    { name: "بعذر", value: excused, color: "#94A3B8" },
  ].filter((d) => d.value > 0);
  if (!data.length) return <div className="py-8 text-center text-sm text-charcoal/50">لا توجد بيانات حضور</div>;
  return (
    <div className="h-52 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={3} stroke="#fff" strokeWidth={2}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: 14, border: "1px solid #1F5134", fontFamily: "Cairo, sans-serif" }} />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap justify-center gap-3 text-xs font-bold text-charcoal/70">
        {data.map((d) => (
          <span key={d.name} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
            {d.name}: {d.value}
          </span>
        ))}
      </div>
    </div>
  );
}

// رادار تقييمات الحصة (المشاركة / التركيز / السلوك)
export function EvaluationRadar({ participation, focus, behavior }: { participation: number; focus: number; behavior: number }) {
  const data = [
    { skill: "المشاركة", value: participation },
    { skill: "التركيز", value: focus },
    { skill: "السلوك", value: behavior },
  ];
  return (
    <div className="h-52 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius={72}>
          <PolarGrid stroke="#1F5134" strokeOpacity={0.15} />
          <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12, fill: "#143A24", fontWeight: 700 }} />
          <Radar dataKey="value" stroke="#C9A227" fill="#C9A227" fillOpacity={0.35} strokeWidth={2} />
          <Tooltip contentStyle={{ borderRadius: 14, border: "1px solid #C9A227", fontFamily: "Cairo, sans-serif" }} formatter={(v: number) => [`${v} / 5`, "التقييم"]} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
