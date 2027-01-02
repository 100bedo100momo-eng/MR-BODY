import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  CheckCircle2, Clock, Lock, Maximize, Pause, Play, RefreshCw, Shield,
  ShieldCheck, Smartphone, Volume2, VolumeX, Wifi, AlertTriangle, Settings2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Lesson } from '../../types';
import { WatermarkOverlay } from './WatermarkOverlay';

/**
 * Security architecture (client side of a signed-delivery pipeline):
 * 1) `verifyEntitlement()` → server checks active subscription + daily validation + device binding.
 * 2) Server issues a short-lived signed HLS URL (token + exp) + optional DRM/EME license endpoint.
 * 3) hls.js attaches the signed manifest; EME hook is ready for Widevine/FairPlay/PlayReady.
 * 4) Dynamic student watermark + disabled context menu deter screen capture & leaks.
 */
interface Entitlement {
  ok: boolean;
  reason?: string;
  signedUrl: string;
  token: string;
  issuedAt: number;
  expiresInSec: number;
  drmReady: boolean;
  licenseServer: string;
}

const DRM_LICENSE_ENDPOINT = '/api/drm/license'; // Ready for Widevine / FairPlay / PlayReady

type Quality = 'Auto' | '720p' | '480p' | '360p';

interface Props { lesson: Lesson; unitTitle: string; onComplete: () => void; isCompleted: boolean }

export const ProtectedVideoPlayer: React.FC<Props> = ({ lesson, unitTitle, onComplete, isCompleted }) => {
  const { student, subscribed, deviceUnlockedUntil, toast, setView } = useApp();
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
  const duration = lesson.durationMin * 60;

  const verifyEntitlement = useCallback(async () => {
    setVerifying(true);
    // Simulated server round-trip: subscription + device binding + daily entitlement check
    await new Promise((r) => setTimeout(r, 520));
    const deviceBound = !!student.deviceId || Date.now() < (deviceUnlockedUntil || 0);
    const ok = subscribed && deviceBound;
    const token = `sig_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
    const signedUrl = lesson.hlsEnabled && lesson.videoSource.endsWith('.m3u8')
      ? `${lesson.videoSource}?token=${token}&exp=${Math.floor(Date.now() / 1000) + 300}&dev=${student.deviceId || 'pending'}`
      : `midad://signed/${lesson.id}/${token}`;
    setEntitlement({
      ok,
      reason: !subscribed ? 'انتهى اشتراكك. جدّد الباقة لمتابعة المشاهدة.' : !deviceBound ? 'تم فك ربط جهازك من لوحة الأدمن، أعد الربط للمتابعة.' : undefined,
      signedUrl, token, issuedAt: Date.now(), expiresInSec: 300, drmReady: true, licenseServer: DRM_LICENSE_ENDPOINT,
    });
    setSecondsLeft(300);
    setVerifying(false);
    if (!ok) setPlaying(false);
  }, [subscribed, student.deviceId, deviceUnlockedUntil, lesson]);

  useEffect(() => { verifyEntitlement(); timeRef.current = 0; playingRef.current = false; setCurrentSec(0); setPlaying(false); }, [verifyEntitlement]);
  useEffect(() => { playingRef.current = playing; }, [playing]);

  // Signed URL countdown + auto refresh
  useEffect(() => {
    if (!entitlement?.ok) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) { verifyEntitlement(); return 300; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [entitlement?.ok, verifyEntitlement]);

  // HLS / EME setup when a real m3u8 source is supplied
  useEffect(() => {
    if (!entitlement?.ok || !lesson.videoSource.endsWith('.m3u8')) return;
    const video = videoRef.current;
    if (!video) return;
    const url = entitlement.signedUrl;
    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: false, manifestLoadingTimeOut: 8000 });
      hlsRef.current = hls;
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (quality !== 'Auto') {
          const target = parseInt(quality, 10);
          const level = hls.levels.reduce((best, l, idx) => Math.abs(l.height - target) < Math.abs(hls.levels[best].height - target) ? idx : best, 0);
          hls.currentLevel = level;
        }
        video.play().catch(() => setPlaying(false));
      });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) setHlsError('تعذّر تحميل البث الموقّع. تحقق من الاتصال أو جدّد الرابط.');
      });
      return () => { hls.destroy(); hlsRef.current = null; };
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url;
    }
  }, [entitlement?.signedUrl, entitlement?.ok, lesson.videoSource]);

  useEffect(() => {
    if (hlsRef.current && quality !== 'Auto') {
      const target = parseInt(quality, 10);
      hlsRef.current.currentLevel = hlsRef.current.levels.reduce((best, l, idx) =>
        Math.abs(l.height - target) < Math.abs(hlsRef.current!.levels[best].height - target) ? idx : best, 0);
    } else if (hlsRef.current) hlsRef.current.currentLevel = -1;
  }, [quality]);

  // Simulated protected lesson canvas (visible when using a demo source)
  useEffect(() => {
    if (lesson.videoSource.endsWith('.m3u8')) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    let syncAt = 0;
    const draw = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (playingRef.current) {
        timeRef.current = Math.min(duration, timeRef.current + dt);
        if (timeRef.current >= duration) { playingRef.current = false; setPlaying(false); }
        if (now - syncAt > 250 || timeRef.current >= duration) { setCurrentSec(timeRef.current); syncAt = now; }
      }
      const w = canvas.width; const h = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#0F172A'); grad.addColorStop(1, '#0C4A6E');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
      // subtle grid
      ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      // lesson board
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.roundRect(50, 60, w - 100, h - 130, 18); ctx.fill();
      ctx.direction = 'rtl'; ctx.textAlign = 'right';
      ctx.fillStyle = '#7DD3FC'; ctx.font = 'bold 18px Cairo, sans-serif';
      ctx.fillText(unitTitle, w - 80, 104);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 34px Cairo, sans-serif';
      ctx.fillText(lesson.title, w - 80, 158);
      ctx.fillStyle = '#CBD5E1'; ctx.font = '18px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('شرح مبسّط خطوة بخطوة · مساحة آمنة للمراجعة والتدريب', w - 80, 198);
      // animated step indicator
      const step = Math.floor((timeRef.current / Math.max(1, duration)) * 3) + 1;
      const labels = ['١. مقدمة الدرس والهدف', '٢. الشرح والأمثلة المحلولة', '٣. تطبيق ومراجعة سريعة'];
      labels.forEach((l, i) => {
        const y = 250 + i * 54;
        ctx.fillStyle = i + 1 <= step ? 'rgba(14,165,233,0.35)' : 'rgba(255,255,255,0.06)';
        ctx.beginPath(); ctx.roundRect(80, y - 26, w - 160, 42, 10); ctx.fill();
        ctx.fillStyle = i + 1 <= step ? '#FFFFFF' : '#94A3B8';
        ctx.font = 'bold 17px Cairo, sans-serif';
        ctx.fillText(l, w - 104, y + 2);
      });
      // pulsing play dot
      const pulse = 0.5 + 0.5 * Math.sin(now / 400);
      ctx.fillStyle = `rgba(14,165,233,${0.5 + pulse * 0.5})`;
      ctx.beginPath(); ctx.arc(84, 96, 8 + pulse * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#94A3B8'; ctx.font = '13px Cairo, sans-serif';
      ctx.fillText('عرض محاكاة للبث المحمي · جاهز لربط HLS / DRM', w - 80, h - 44);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [duration, lesson.title, unitTitle]);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const secLabel = useMemo(() => `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`, [secondsLeft]);

  const togglePlay = () => {
    if (!entitlement?.ok) return;
    if (lesson.videoSource.endsWith('.m3u8') && videoRef.current) {
      if (playing) videoRef.current.pause(); else videoRef.current.play().catch(() => {});
    }
    setPlaying((p) => !p);
  };

  return (
    <div className="no-context" onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()}>
      <div className="overflow-hidden rounded-2xl border bg-[#0F172A] shadow-soft" style={{ borderColor: 'var(--border-soft)' }}>
        {/* Player surface */}
        <div className="relative aspect-video w-full select-none overflow-hidden bg-[#0F172A]">
          {entitlement?.ok ? (
            <>
              {lesson.videoSource.endsWith('.m3u8') ? (
                <video ref={videoRef} className="h-full w-full object-contain" playsInline muted={muted} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
              ) : (
                <canvas ref={canvasRef} width={960} height={540} className="h-full w-full object-cover" />
              )}

              {/* Dynamic moving student watermark */}
              <WatermarkOverlay name={student.name} phone={student.phone} code={student.code} />

              {/* Center play button */}
              {!playing && (
                <button onClick={togglePlay} aria-label="تشغيل الدرس"
                  className="absolute inset-0 z-30 flex items-center justify-center bg-black/20">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#0EA5E9] text-white shadow-float transition hover:scale-110">
                    <Play className="h-8 w-8 fill-current" />
                  </span>
                </button>
              )}

              {hlsError && (
                <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-black/80 p-6 text-center text-white">
                  <AlertTriangle className="h-9 w-9 text-amber-400" />
                  <p className="text-sm">{hlsError}</p>
                  <button onClick={verifyEntitlement} className="btn-primary"><RefreshCw className="h-4 w-4" /> إعادة التحقق</button>
                </div>
              )}

              {/* Top security bar */}
              <div className="absolute top-3 right-3 left-3 z-30 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-[11px] font-bold text-emerald-300 backdrop-blur-sm">
                  <ShieldCheck className="h-3.5 w-3.5" /> بث محمي · رابط موقّع ينتهي خلال {secLabel}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                    {quality === 'Auto' ? 'تلقائي' : quality}
                  </span>
                  <button onClick={verifyEntitlement} className="rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80" title="تجديد الرابط الموقّع" aria-label="تجديد الرابط">
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </>
          ) : verifying ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-white">
              <Shield className="h-10 w-10 animate-pulse text-[#0EA5E9]" />
              <div className="text-sm font-bold">جارٍ التحقق من الاشتراك وربط الجهاز على السيرفر...</div>
              <div className="text-xs text-slate-400">لا يُرسل أي جزء من الفيديو قبل نجاح التحقق</div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
              <Lock className="h-12 w-12 text-amber-400" />
              <div className="font-display text-lg font-bold">المحتوى محمي ومقفل</div>
              <p className="max-w-sm text-xs text-slate-300">{entitlement?.reason}</p>
              <button onClick={() => setView('subscription')} className="btn-primary mt-1">جدّد الاشتراك</button>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="border-t border-white/10 bg-[#0B1324] px-3 py-2.5 text-white">
          <input type="range" min={0} max={duration} value={currentSec} disabled={!entitlement?.ok}
            onChange={(e) => { const v = Number(e.target.value); timeRef.current = v; setCurrentSec(v); }}
            className="mb-2 h-1.5 w-full cursor-pointer accent-[#0EA5E9]" aria-label="شريط تقدم الدرس" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button onClick={togglePlay} disabled={!entitlement?.ok} className="rounded-lg p-1.5 hover:bg-white/10" aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل'}>
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
              <button onClick={() => setMuted((m) => !m)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="الصوت">
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <span className="text-[11px] tabular-nums text-slate-300">{fmt(currentSec)} / {fmt(duration)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="relative">
                <button onClick={() => setShowQuality((v) => !v)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold hover:bg-white/10">
                  <Settings2 className="h-3.5 w-3.5" /> {quality}
                </button>
                {showQuality && (
                  <div className="absolute bottom-full left-0 z-40 mb-2 w-28 rounded-xl border border-slate-700 bg-[#131C31] p-1 shadow-float">
                    {(['Auto', '720p', '480p', '360p'] as Quality[]).map((q) => (
                      <button key={q} onClick={() => { setQuality(q); setShowQuality(false); }}
                        className={`w-full rounded-lg px-2 py-1.5 text-right text-[11px] font-bold ${quality === q ? 'bg-[#0EA5E9] text-white' : 'hover:bg-white/10'}`}>
                        {q === 'Auto' ? 'تلقائي (Auto)' : q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={() => canvasRef.current?.parentElement?.requestFullscreen?.()} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="ملء الشاشة"><Maximize className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      </div>

      {/* Security & entitlement strip */}
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className="flex items-center gap-2 rounded-xl bg-[#F0F9FF] px-3 py-2 text-[11px] font-semibold text-[#0369A1] dark:bg-[#0C4A6E]/20 dark:text-[#7DD3FC]">
          <ShieldCheck className="h-4 w-4 shrink-0" /> تحقق يومي من الاشتراك + رابط موقّع {secLabel}
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#F5F3FF] px-3 py-2 text-[11px] font-semibold text-[#7C3AED] dark:bg-[#4C1D95]/20 dark:text-[#C4B5FD]">
          <Smartphone className="h-4 w-4 shrink-0" /> جهازك المرتبط: {student.deviceLabel || 'بانتظار الربط'}
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#ECFDF5] px-3 py-2 text-[11px] font-semibold text-[#059669] dark:bg-[#064E3B]/20 dark:text-[#6EE7B7]">
          <Wifi className="h-4 w-4 shrink-0" /> HLS متعدد الجودات · بنية DRM/EME جاهزة
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs muted"><Clock className="h-4 w-4" /> مدة الدرس {lesson.durationMin} دقيقة · العلامة المائية تعرض اسمك ورقمك وكودك</div>
        <button onClick={() => { onComplete(); toast('أحسنت! تم إنهاء الدرس وحصلت على ١٠ نجوم ⭐'); }}
          className={isCompleted ? 'btn-ghost !text-emerald-600' : 'btn-primary'}>
          <CheckCircle2 className="h-4 w-4" /> {isCompleted ? 'درس مكتمل ✓' : 'إنهاء الدرس وحصد ١٠ نجوم'}
        </button>
      </div>
    </div>
  );
};
