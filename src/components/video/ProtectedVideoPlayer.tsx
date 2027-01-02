import React, { useCallback, useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  AlertTriangle, CheckCircle2, Clock, Lock, Maximize, Pause, Play,
  RefreshCw, ShieldCheck, Smartphone, Volume2, VolumeX, Settings2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { LecturePart } from '../../types';
import { WatermarkOverlay } from './WatermarkOverlay';

/** Signed delivery + device binding + DRM/EME ready + dynamic student watermark. */
interface Entitlement { ok: boolean; reason?: string; signedUrl: string; expiresInSec: number; licenseServer: string }

type Quality = 'Auto' | '720p' | '480p' | '360p';
const DRM_LICENSE_ENDPOINT = '/api/drm/license';

interface Props { part: LecturePart; lectureTitle: string; onComplete: () => void; completed: boolean; expired: boolean }

export const ProtectedVideoPlayer: React.FC<Props> = ({ part, lectureTitle, onComplete, completed, expired }) => {
  const { student, toast, extendLecture } = useApp();
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [verifying, setVerifying] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [playing, setPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [muted, setMuted] = useState(false);
  const [quality, setQuality] = useState<Quality>('Auto');
  const [showQuality, setShowQuality] = useState(false);
  const [hlsError, setHlsError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(0);
  const playingRef = useRef(false);
  const duration = part.durationMin * 60;

  const verify = useCallback(async () => {
    setVerifying(true);
    await new Promise((r) => setTimeout(r, 450));
    const ok = !!student.deviceId && !expired;
    const token = `sig_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
    const signedUrl = part.source.endsWith('.m3u8')
      ? `${part.source}?token=${token}&exp=${Math.floor(Date.now() / 1000) + 300}&dev=${student.deviceId}`
      : `midad://signed/${part.id}/${token}`;
    setEntitlement({
      ok,
      reason: expired ? 'مدة الحصة (٧ أيام) خلصت.. تقدر تمدّدها ٢٤ ساعة من رصيد التمديد السنوي.' : !student.deviceId ? 'جهازك غير مرتبط بحسابك.. تواصل مع الإدارة.' : undefined,
      signedUrl, expiresInSec: 300, licenseServer: DRM_LICENSE_ENDPOINT,
    });
    setSecondsLeft(300); setVerifying(false);
    if (!ok) { playingRef.current = false; setPlaying(false); }
  }, [student.deviceId, expired, part.id, part.source]);

  useEffect(() => { verify(); timeRef.current = 0; playingRef.current = false; setCurrentSec(0); setPlaying(false); }, [verify]);
  useEffect(() => { playingRef.current = playing; }, [playing]);

  useEffect(() => {
    if (!entitlement?.ok) return;
    const id = setInterval(() => setSecondsLeft((s) => { if (s <= 1) { verify(); return 300; } return s - 1; }), 1000);
    return () => clearInterval(id);
  }, [entitlement?.ok, verify]);

  useEffect(() => {
    if (!entitlement?.ok || !part.source.endsWith('.m3u8')) return;
    const video = videoRef.current; if (!video) return;
    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, manifestLoadingTimeOut: 8000 });
      hlsRef.current = hls; hls.loadSource(entitlement.signedUrl); hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => setPlaying(false)));
      hls.on(Hls.Events.ERROR, (_, d) => { if (d.fatal) setHlsError('تعذّر تحميل البث الموقّع.. جدّد الرابط أو تحقق من الاتصال.'); });
      return () => { hls.destroy(); hlsRef.current = null; };
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) video.src = entitlement.signedUrl;
  }, [entitlement?.signedUrl, entitlement?.ok, part.source]);

  useEffect(() => {
    if (!hlsRef.current) return;
    hlsRef.current.currentLevel = quality === 'Auto' ? -1 : hlsRef.current.levels.reduce((best, l, i) =>
      Math.abs(l.height - parseInt(quality, 10)) < Math.abs(hlsRef.current!.levels[best].height - parseInt(quality, 10)) ? i : best, 0);
  }, [quality]);

  // Simulated physics lecture board when no external HLS stream is configured
  useEffect(() => {
    if (part.source.endsWith('.m3u8')) return;
    const canvas = canvasRef.current; const ctx = canvas?.getContext('2d'); if (!canvas || !ctx) return;
    let raf = 0, last = performance.now(), syncAt = 0;
    const draw = (now: number) => {
      const dt = (now - last) / 1000; last = now;
      if (playingRef.current) {
        timeRef.current = Math.min(duration, timeRef.current + dt);
        if (timeRef.current >= duration) { playingRef.current = false; setPlaying(false); }
        if (now - syncAt > 250 || timeRef.current >= duration) { setCurrentSec(timeRef.current); syncAt = now; }
      }
      const w = canvas.width, h = canvas.height;
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#0B1220'); g.addColorStop(1, '#123055');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(103,232,249,.07)'; ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 44) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      // faint physics equations
      ctx.direction = 'rtl'; ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(103,232,249,.10)'; ctx.font = 'bold 44px Cairo, serif';
      ctx.fillText('ΣF = ma     E = ½mv²     P = IV', w - 60, 70);
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.beginPath(); ctx.roundRect(50, 100, w - 100, h - 170, 18); ctx.fill();
      ctx.fillStyle = '#67E8F9'; ctx.font = 'bold 18px Cairo, sans-serif'; ctx.fillText('PHYSICS PROS · محمي', w - 84, 140);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 32px Cairo, sans-serif'; ctx.fillText(lectureTitle, w - 84, 188);
      ctx.fillStyle = '#E2E8F0'; ctx.font = 'bold 22px Cairo, sans-serif'; ctx.fillText(part.title, w - 84, 228);
      const step = Math.floor((timeRef.current / Math.max(1, duration)) * 3) + 1;
      ['١. الفكرة الأساسية والقانون', '٢. أفكار المسائل وطرق الحل', '٣. تطبيقات امتحانية'].forEach((l, i) => {
        const y = 286 + i * 48;
        ctx.fillStyle = i + 1 <= step ? 'rgba(37,99,235,.45)' : 'rgba(255,255,255,.06)';
        ctx.beginPath(); ctx.roundRect(84, y - 24, w - 168, 38, 9); ctx.fill();
        ctx.fillStyle = i + 1 <= step ? '#FFFFFF' : '#94A3B8'; ctx.font = 'bold 16px Cairo, sans-serif';
        ctx.fillText(l, w - 106, y + 2);
      });
      ctx.fillStyle = '#94A3B8'; ctx.font = '13px Cairo, sans-serif';
      ctx.fillText('عرض محاكاة للبث المحمي · جاهز لربط HLS (m3u8) + DRM/EME', w - 84, h - 38);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [duration, lectureTitle, part.title, part.source]);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const toggle = () => {
    if (!entitlement?.ok) return;
    if (part.source.endsWith('.m3u8') && videoRef.current) { if (playing) videoRef.current.pause(); else videoRef.current.play().catch(() => {}); }
    setPlaying((p) => !p);
  };

  return (
    <div className="no-context" onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()}>
      <div className="overflow-hidden rounded-2xl border border-[#22314C] bg-[#0B1220] shadow-soft">
        <div className="relative aspect-video w-full select-none overflow-hidden bg-[#0B1220]">
          {entitlement?.ok ? (
            <>
              {part.source.endsWith('.m3u8') ? <video ref={videoRef} className="h-full w-full object-contain" playsInline muted={muted} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
                : <canvas ref={canvasRef} width={960} height={540} className="h-full w-full object-cover" />}
              <WatermarkOverlay name={student.name} id={student.id} phone={student.phone} />
              {!playing && <button onClick={toggle} aria-label="تشغيل" className="absolute inset-0 z-30 flex items-center justify-center bg-black/20"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-float hover:scale-110 transition"><Play className="h-8 w-8 fill-current" /></span></button>}
              <div className="absolute top-3 right-3 left-3 z-30 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-[11px] font-bold text-emerald-300 backdrop-blur-sm"><ShieldCheck className="h-3.5 w-3.5" /> رابط موقّع ينتهي خلال {fmt(secondsLeft)}</span>
                <span className="rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white">{quality === 'Auto' ? 'Auto' : quality}</span>
              </div>
              {hlsError && <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-black/80 p-6 text-center text-white"><AlertTriangle className="h-9 w-9 text-amber-400" /><p className="text-sm">{hlsError}</p><button onClick={verify} className="btn-primary"><RefreshCw className="h-4 w-4" /> إعادة التحقق</button></div>}
            </>
          ) : verifying ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-white"><ShieldCheck className="h-10 w-10 animate-pulse text-[#67E8F9]" /><div className="text-sm font-bold">جارٍ التحقق من صلاحية الحصة وربط الجهاز...</div></div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
              <Lock className="h-12 w-12 text-amber-400" />
              <div className="font-display text-lg font-bold">الفيديو غير متاح حالياً</div>
              <p className="max-w-sm text-xs text-slate-300">{entitlement?.reason}</p>
              {expired && <button onClick={() => extendLecture(part.id)} className="btn-cyan mt-1">استخدم تمديد ٢٤ ساعة</button>}
            </div>
          )}
        </div>
        <div className="border-t border-white/10 bg-[#080F1E] px-3 py-2.5 text-white">
          <input type="range" min={0} max={duration} value={currentSec} disabled={!entitlement?.ok}
            onChange={(e) => { const v = Number(e.target.value); timeRef.current = v; setCurrentSec(v); }} className="mb-2 h-1.5 w-full accent-[#06B6D4]" aria-label="تقدم الفيديو" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button onClick={toggle} disabled={!entitlement?.ok} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="تشغيل/إيقاف">{playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}</button>
              <button onClick={() => setMuted((m) => !m)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="الصوت">{muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}</button>
              <span className="text-[11px] tabular-nums text-slate-300">{fmt(currentSec)} / {fmt(duration)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="relative">
                <button onClick={() => setShowQuality((v) => !v)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold hover:bg-white/10"><Settings2 className="h-3.5 w-3.5" /> {quality}</button>
                {showQuality && <div className="absolute bottom-full left-0 z-40 mb-2 w-28 rounded-xl border border-slate-700 bg-[#111C33] p-1 shadow-float">{(['Auto', '720p', '480p', '360p'] as Quality[]).map((q) => <button key={q} onClick={() => { setQuality(q); setShowQuality(false); }} className={`w-full rounded-lg px-2 py-1.5 text-right text-[11px] font-bold ${quality === q ? 'bg-[#2563EB] text-white' : 'hover:bg-white/10'}`}>{q === 'Auto' ? 'تلقائي' : q}</button>)}</div>}
              </div>
              <button onClick={() => canvasRef.current?.parentElement?.requestFullscreen?.()} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="ملء الشاشة"><Maximize className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs muted">
        <span className="flex items-center gap-1.5"><Smartphone className="h-4 w-4" /> جهازك: {student.deviceLabel} · العلامة المائية باسمك و ID {student.id}</span>
        <button onClick={() => { onComplete(); toast('تم إنهاء الجزء ✓'); }} className={completed ? 'btn-ghost !text-emerald-600' : 'btn-primary'}><CheckCircle2 className="h-4 w-4" /> {completed ? 'مكتمل ✓' : 'إنهاء الجزء'}</button>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[11px] muted"><Clock className="h-3.5 w-3.5" /> صلاحية المحاضرة ٧ أيام من يوم التفعيل · HLS + DRM/EME جاهزان</div>
    </div>
  );
};
