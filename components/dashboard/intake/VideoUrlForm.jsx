'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Link2,
  Search,
  AlertCircle,
  Loader2,
  PlaySquare,
  Camera,
  Film,
  Video,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { validateVideoUrl } from '@/lib/validation/videoSource';
import { SAMPLE_DEMO_URLS } from '@/lib/demo/mockStudioData';

const PLATFORM_CHIPS = [
  { label: 'YouTube', icon: PlaySquare },
  { label: 'youtu.be', icon: Link2 },
  { label: 'Instagram', icon: Camera },
  { label: 'TikTok', icon: Video },
  { label: 'Vimeo', icon: Film },
  { label: 'Direct Video', icon: Globe },
];

export default function VideoUrlForm({ onSubmitValidUrl }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [validatedMeta, setValidatedMeta] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    setValidatedMeta(null);

    const result = validateVideoUrl(url);
    if (!result.valid) {
      setError(result.error);
      return;
    }

    setValidatedMeta(result);
    setIsValidating(true);

    // Brief frontend-only validation transition before opening the workspace.
    timerRef.current = setTimeout(() => {
      setIsValidating(false);
      onSubmitValidUrl({
        url: result.normalizedUrl,
        platform: result.platform,
        platformLabel: result.platformLabel,
        title: result.suggestedTitle,
      });
    }, 450);
  };

  const handleQuickFill = (sampleUrl) => {
    setUrl(sampleUrl);
    setError(null);
    setValidatedMeta(null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Link2
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 theme-text-muted"
          />
          <input
            id="video-url-input"
            type="url"
            inputMode="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError(null);
              if (validatedMeta) setValidatedMeta(null);
            }}
            placeholder="Paste YouTube, Instagram, TikTok or any video link..."
            aria-label="Video URL"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'video-url-error' : 'video-url-note'}
            disabled={isValidating}
            className={`h-13 w-full rounded-2xl border py-3 pl-11 pr-4 text-sm theme-input theme-focus focus:outline-none disabled:opacity-65 ${
              error ? 'theme-input-error' : 'theme-border'
            }`}
          />
        </div>

        <button
          type="submit"
          disabled={isValidating}
          className="inline-flex h-13 shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#c87552] to-[#a65335] px-7 text-sm font-semibold text-[#fffaf5] shadow-[0_10px_24px_rgba(184,95,61,0.24)] transition-all hover:brightness-105 disabled:opacity-65 disabled:cursor-not-allowed theme-focus"
        >
          {isValidating ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Validating...
            </>
          ) : (
            <>
              <Search size={16} />
              Search
            </>
          )}
        </button>
      </div>

      {/* Inline Validation Error */}
      {error && (
        <div
          id="video-url-error"
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#c2413b]/35 bg-[#c2413b]/10 px-3.5 py-2.5 text-xs font-medium theme-danger-text"
        >
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Brief Validated Confirmation */}
      {validatedMeta && !error && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-transparent theme-success px-3.5 py-2 text-xs font-medium theme-success-text"
        >
          <ShieldCheck size={15} className="shrink-0" />
          <span>
            Valid {validatedMeta.platformLabel} HTTPS link format detected. Opening demo workspace...
          </span>
        </div>
      )}

      {/* Supported Platforms */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-[11px] font-medium uppercase tracking-wider theme-text-muted">
          Supported:
        </span>
        {PLATFORM_CHIPS.map(({ label, icon: Icon }) => (
          <span
            key={label}
            className="inline-flex items-center gap-1.5 rounded-full border theme-border-subtle theme-bg-secondary px-2.5 py-1 text-[11px] font-medium theme-text-secondary"
          >
            <Icon size={12} className="theme-text-accent" />
            {label}
          </span>
        ))}
      </div>

      {/* Honest Frontend Validation Note + Demo Quick-Fill */}
      <div className="flex flex-col gap-3 rounded-2xl border theme-border-subtle theme-bg-secondary/60 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <p id="video-url-note" className="text-[11px] leading-relaxed theme-text-muted">
          URL validation checks link format and domain only. It does not confirm whether a third-party platform permits extraction or download.
        </p>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {SAMPLE_DEMO_URLS.map((sample) => (
            <button
              key={sample.url}
              type="button"
              onClick={() => handleQuickFill(sample.url)}
              title={sample.hint}
              className="rounded-full border theme-border theme-card px-2.5 py-1 text-[11px] font-medium theme-text-secondary transition-colors theme-border-hover theme-accent-hover theme-focus"
            >
              {sample.label.split(' ')[0]} Demo
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
