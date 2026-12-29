'use client';

import { useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Subtitles,
  Sparkles,
  Film,
} from 'lucide-react';
import { formatSeconds } from '@/lib/demo/mockStudioData';

export default function VideoPlayer({
  variant = 'original',
  label,
  thumbnail,
  subtitleText,
  subtitleDir = 'ltr',
  currentTime,
  duration,
  isPlaying,
  volume,
  muted,
  showSubtitles,
  onTogglePlay,
  onSeek,
  onToggleMute,
  onVolumeChange,
  onToggleSubtitles,
  speaker,
}) {
  const containerRef = useRef(null);
  const [imgError, setImgError] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const isDubbed = variant === 'dubbed';
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement === el) {
      document.exitFullscreen?.().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div
      ref={containerRef}
      className={`group relative overflow-hidden rounded-2xl border bg-[#141513] transition-all duration-200 ${
        isDubbed
          ? 'border-[#c87552]/85 shadow-[0_0_0_1px_rgba(200,117,82,0.22),0_18px_40px_rgba(200,117,82,0.12)]'
          : 'theme-border theme-shadow'
      }`}
    >
      {/* 16:9 Preview Area */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#141513]">
        {!imgError ? (
          <img
            src={thumbnail}
            alt={`${label} preview frame`}
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover transition-transform duration-500 ${
              isPlaying ? 'scale-[1.03]' : 'scale-100'
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#232420] to-[#141513] text-[#a29c90]">
            <Film size={32} />
            <span className="text-xs uppercase tracking-widest">{label}</span>
          </div>
        )}

        {/* Cinematic Gradient Vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/45" />

        {/* Subtle Playing Pulse Overlay */}
        {isPlaying && (
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(200,117,82,0.08),_transparent_62%)]" />
        )}

        {/* Top Bar Inside Frame */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs font-medium text-[#f6f2eb] backdrop-blur-md">
            {isDubbed ? (
              <Sparkles size={13} className="text-[#e0936d]" />
            ) : (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#191a18]">
                <Play size={8} className="ml-0.5 fill-current" />
              </span>
            )}
            <span className="tracking-wide">{label}</span>
          </div>

          <div className="flex items-center gap-1.5">
            {speaker && (
              <span className="hidden rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-[#d8d1c7] backdrop-blur-md sm:inline-flex">
                {speaker}
              </span>
            )}
            <button
              type="button"
              onClick={onToggleSubtitles}
              aria-label={showSubtitles ? `Hide ${label} subtitles` : `Show ${label} subtitles`}
              aria-pressed={showSubtitles}
              title={showSubtitles ? 'Hide subtitles' : 'Show subtitles'}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors backdrop-blur-md theme-focus ${
                showSubtitles
                  ? 'border-[#c87552]/70 bg-[#c87552]/25 text-[#fffaf5]'
                  : 'border-white/20 bg-black/50 text-[#d8d1c7] hover:bg-black/70'
              }`}
            >
              <Subtitles size={15} />
            </button>
          </div>
        </div>

        {/* Click-to-play Center Hit Area */}
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? `Pause ${label}` : `Play ${label}`}
          className="absolute inset-0 flex items-center justify-center bg-transparent focus-visible:outline-none"
        >
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition-all duration-200 ${
              isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-90 hover:scale-105'
            }`}
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5 fill-current" />}
          </span>
        </button>

        {/* Subtitles Overlay */}
        {showSubtitles && subtitleText && (
          <div className="pointer-events-none absolute inset-x-4 bottom-3 flex justify-center">
            <p
              dir={subtitleDir}
              className={`max-w-[92%] rounded-lg bg-black/70 px-3.5 py-1.5 text-center text-sm font-medium leading-snug text-[#f8f5ef] backdrop-blur-sm sm:text-[15px] ${
                subtitleDir === 'rtl' ? 'leading-relaxed' : ''
              }`}
            >
              {subtitleText}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Synchronized Controls */}
      <div className="flex items-center gap-3 border-t border-white/10 bg-[#171815] px-3.5 py-2.5 text-[#f4f0e8]">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? `Pause ${label}` : `Play ${label}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#f4f0e8] transition-colors hover:bg-white/10 theme-focus"
        >
          {isPlaying ? <Pause size={15} className="fill-current" /> : <Play size={15} className="ml-0.5 fill-current" />}
        </button>

        <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#c1bbae]">
          {formatSeconds(currentTime)} / {formatSeconds(duration)}
        </span>

        {/* Custom Scrub Bar */}
        <div className="relative flex flex-1 items-center">
          <div className="pointer-events-none absolute inset-x-0 h-1 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-[#e08b63]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(1, duration)}
            step={0.1}
            value={currentTime}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label={`Seek ${label} timeline`}
            className="relative z-10 h-4 w-full cursor-pointer appearance-none bg-transparent accent-[#e08b63]"
          />
        </div>

        {/* Volume Control */}
        <div
          className="relative flex items-center"
          onMouseEnter={() => setShowVolumeSlider(true)}
          onMouseLeave={() => setShowVolumeSlider(false)}
        >
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted || volume === 0 ? `Unmute ${label}` : `Mute ${label}`}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#c1bbae] transition-colors hover:bg-white/10 hover:text-white theme-focus"
          >
            {muted || volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>

          {showVolumeSlider && (
            <div className="absolute bottom-full right-0 mb-2 hidden rounded-xl border border-white/15 bg-[#222420] px-3 py-2 shadow-xl sm:flex sm:items-center">
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                aria-label={`${label} volume`}
                className="h-1.5 w-20 cursor-pointer accent-[#e08b63]"
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleFullscreen}
          aria-label={`Fullscreen ${label}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#c1bbae] transition-colors hover:bg-white/10 hover:text-white theme-focus"
        >
          <Maximize2 size={14} />
        </button>
      </div>
    </div>
  );
}
