'use client';

import { useState, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  RefreshCw,
  AudioWaveform,
  ChevronDown,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { VOICE_STYLES, formatSeconds } from '@/lib/demo/mockStudioData';

const BAR_HEIGHTS = [
  10, 18, 24, 14, 28, 20, 32, 16, 26, 30, 18, 22, 14, 28, 24, 16, 20, 12, 26, 18, 12,
];

const STATUS_META = {
  ready: {
    label: 'Ready',
    className: 'bg-[#5c65b8]/20 text-[#b7befa] border-[#7e87df]/30',
  },
  generating: {
    label: 'Generating',
    className: 'theme-accent-soft theme-text-accent theme-accent-border',
  },
  idle: {
    label: 'Needs Auth',
    className: 'theme-bg-secondary theme-text-secondary theme-border',
  },
};

export default function TTSPanel({
  voiceStyle,
  audioDurationSec = 4,
  status = 'ready',
  isTranslationAuthorized,
  onVoiceStyleChange,
  onRegenerate,
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const isGenerating = status === 'generating';
  const effectiveStatus = isGenerating ? 'generating' : isTranslationAuthorized ? status : 'idle';
  const meta = STATUS_META[effectiveStatus] || STATUS_META.idle;

  // Demo waveform playback timer (no real audio synthesis).
  useEffect(() => {
    if (!isPlaying) return undefined;

    const timer = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 0.1 >= audioDurationSec) {
          setIsPlaying(false);
          return 0;
        }
        return Number((prev + 0.1).toFixed(1));
      });
    }, 100);

    return () => clearInterval(timer);
  }, [isPlaying, audioDurationSec]);

  const handleTogglePlay = () => {
    if (isGenerating || !isTranslationAuthorized) return;
    if (elapsed >= audioDurationSec) setElapsed(0);
    setIsPlaying((prev) => !prev);
  };

  return (
    <article className="flex flex-col rounded-2xl border theme-border theme-card p-4 theme-shadow">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Volume2 size={17} className="theme-text-secondary" />
          <h2 className="text-sm font-semibold theme-text-primary sm:text-[15px]">
            Text to Speech (TTS)
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.className}`}
        >
          {isGenerating ? (
            <Loader2 size={11} className="animate-spin" />
          ) : (
            <Sparkles size={11} />
          )}
          {meta.label}
        </span>
      </div>

      {/* Audio Preview Row */}
      <div className="flex items-center gap-3 py-2">
        <button
          type="button"
          onClick={handleTogglePlay}
          disabled={isGenerating || !isTranslationAuthorized}
          aria-label={isPlaying ? 'Pause TTS preview' : 'Play TTS preview'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border theme-border bg-[#191a18] text-[#f4f0e8] transition-all hover:scale-105 hover:border-[#c87552] disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:scale-100 theme-focus"
        >
          {isPlaying ? <Pause size={17} className="fill-current" /> : <Play size={17} className="ml-0.5 fill-current" />}
        </button>

        <div className="flex flex-1 items-center gap-[3px] overflow-hidden" aria-hidden="true">
          {BAR_HEIGHTS.map((height, idx) => {
            const barProgress = idx / BAR_HEIGHTS.length;
            const currentProgress = audioDurationSec > 0 ? elapsed / audioDurationSec : 0;
            const isLit = isPlaying ? barProgress <= currentProgress : idx < 11;
            return (
              <span
                key={idx}
                className={`block w-[3px] shrink-0 rounded-full transition-all duration-150 ${
                  isLit ? 'bg-[#e08b63]' : 'bg-[var(--border-color)]'
                }`}
                style={{
                  height: `${height}px`,
                  animation: isPlaying ? `waveform ${0.7 + (idx % 4) * 0.14}s ease-in-out infinite` : 'none',
                  animationDelay: `${idx * 0.03}s`,
                }}
              />
            );
          })}
        </div>

        <span className="shrink-0 font-mono text-[11px] tabular-nums theme-text-secondary">
          {formatSeconds(elapsed)} / {formatSeconds(audioDurationSec)}
        </span>

        <button
          type="button"
          onClick={() => setMuted((v) => !v)}
          aria-label={muted ? 'Unmute TTS preview' : 'Mute TTS preview'}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full theme-text-secondary transition-colors theme-hover hover:theme-text-primary theme-focus"
        >
          {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
      </div>

      {/* Voice Style Selector */}
      <div className="mt-3 flex items-center gap-3">
        <label htmlFor="tts-voice-style" className="shrink-0 text-xs font-medium theme-text-secondary">
          Voice Style:
        </label>
        <div className="relative flex-1">
          <AudioWaveform
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 theme-text-muted"
          />
          <select
            id="tts-voice-style"
            value={voiceStyle}
            onChange={(e) => onVoiceStyleChange(e.target.value)}
            className="w-full appearance-none rounded-xl border theme-input py-2 pl-9 pr-9 text-xs font-medium theme-focus focus:outline-none"
          >
            {VOICE_STYLES.map((style) => (
              <option key={style.id} value={style.id}>
                {style.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 theme-text-muted"
          />
        </div>
      </div>

      {/* Regenerate Audio Action */}
      <div className="mt-auto flex flex-col items-center pt-3">
        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            setElapsed(0);
            onRegenerate();
          }}
          disabled={isGenerating || !isTranslationAuthorized}
          className="inline-flex items-center gap-1.5 rounded-full border theme-border theme-bg-secondary px-4 py-1.5 text-xs font-medium theme-text-primary transition-colors theme-border-hover theme-accent-hover disabled:opacity-45 disabled:cursor-not-allowed theme-focus"
        >
          <RefreshCw size={12} className={isGenerating ? 'animate-spin' : ''} />
          {isGenerating ? 'Generating...' : 'Regenerate Audio'}
        </button>
        {!isTranslationAuthorized && (
          <p className="mt-1.5 text-[10px] theme-text-muted">
            Authorize translation first to enable audio preview
          </p>
        )}
      </div>
    </article>
  );
}
