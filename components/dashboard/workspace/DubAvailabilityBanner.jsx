'use client';

import {
  Search,
  CheckCircle2,
  Sparkles,
  Play,
  Download,
  Film,
  Loader2,
  AlertCircle,
  ArrowRight,
  Globe,
} from 'lucide-react';
import { useState } from 'react';

export default function DubAvailabilityBanner({
  state,
  project,
  onWatch,
  onDownload,
  onDubMyself,
  onToggleDemoMatch,
}) {
  const [thumbError, setThumbError] = useState(false);

  if (state === 'searching') {
    return (
      <section
        aria-live="polite"
        className="rounded-3xl border theme-border theme-card p-6 sm:p-8 theme-shadow"
      >
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border theme-accent-border theme-accent-soft theme-text-accent">
            <Search size={24} />
            <Loader2
              size={58}
              className="absolute animate-spin text-[#c87552]/40"
              strokeWidth={1.5}
            />
          </div>
          <h2 className="mt-5 text-xl font-semibold theme-text-primary">
            Searching for an existing Urdu dubbed version...
          </h2>
          <p className="mt-1.5 max-w-md text-sm theme-text-secondary">
            Checking the DubFlow AI catalog for an already-localized Urdu track for this video.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border theme-border-subtle theme-bg-secondary px-3 py-1 text-[11px] font-medium theme-text-muted">
            Simulated lookup • No live internet search performed
          </span>
        </div>
      </section>
    );
  }

  if (state === 'found') {
    return (
      <section
        aria-live="polite"
        className="overflow-hidden rounded-3xl border border-[#3c7a54]/35 theme-card theme-shadow"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3c7a54]/20 theme-success px-6 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold theme-success-text">
            <CheckCircle2 size={18} />
            <span>Great! An Urdu dubbed version already exists.</span>
          </div>
          <span className="rounded-full border border-[#3c7a54]/25 bg-white/40 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider theme-success-text dark:bg-black/20">
            Simulated Result
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-[260px_1fr] md:items-center">
          <div className="relative aspect-video overflow-hidden rounded-2xl border theme-border bg-[#191a18]">
            {!thumbError && project.thumbnail ? (
              <img
                src={project.thumbnail}
                alt={`${project.title} Urdu dub preview`}
                onError={() => setThumbError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#c1bbae]">
                <Film size={28} />
              </div>
            )}
            <span className="absolute left-2.5 top-2.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#f4f0e8] backdrop-blur-sm">
              Urdu • اردو
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-semibold theme-text-primary">{project.title}</h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs theme-text-secondary">
                <span className="inline-flex items-center gap-1 rounded-full border theme-border-subtle theme-accent-soft px-2.5 py-0.5 font-medium theme-text-accent">
                  <Globe size={12} /> Urdu Dubbed
                </span>
                <span>Source: {project.platformLabel || 'Video Link'}</span>
                {project.duration && <span>• {project.duration}</span>}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onWatch}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#c87552] to-[#a65335] px-6 py-2.5 text-sm font-semibold text-[#fffaf5] shadow-[0_10px_24px_rgba(184,95,61,0.25)] transition-all hover:brightness-105 theme-focus"
              >
                <Play size={15} className="fill-current" />
                Watch Now
              </button>

              <button
                type="button"
                onClick={onDownload}
                className="inline-flex items-center justify-center gap-2 rounded-full border theme-border theme-bg-secondary px-5 py-2.5 text-sm font-semibold theme-text-primary transition-colors theme-border-hover theme-accent-hover theme-focus"
              >
                <Download size={15} />
                Download
              </button>

              <button
                type="button"
                onClick={onDubMyself}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-transparent px-3 py-2 text-xs font-medium theme-text-secondary transition-colors theme-accent-hover theme-focus"
              >
                <Sparkles size={13} />
                Create my own dub instead
              </button>
            </div>

            {onToggleDemoMatch && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onToggleDemoMatch}
                  className="text-[11px] underline theme-text-muted transition-colors theme-accent-hover"
                >
                  Demo: Preview “Not Found” state instead
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // State 3: Not Found
  return (
    <section
      aria-live="polite"
      className="rounded-3xl border theme-border theme-card p-6 sm:p-8 theme-shadow"
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border theme-border theme-accent-soft theme-text-accent">
            <AlertCircle size={22} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold theme-text-primary">
                No existing Urdu dubbed version found.
              </h2>
              <span className="rounded-full border theme-border-subtle theme-bg-secondary px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider theme-text-muted">
                Simulated Result
              </span>
            </div>
            <p className="mt-1.5 max-w-xl text-sm theme-text-secondary">
              You can start a fresh Urdu localization workflow for <strong className="theme-text-primary">{project.title}</strong> ({project.platformLabel || 'Video Source'}) and fine-tune every dialogue line in the studio editor afterward.
            </p>
            {onToggleDemoMatch && (
              <button
                type="button"
                onClick={onToggleDemoMatch}
                className="mt-3 text-[11px] underline theme-text-muted transition-colors theme-accent-hover"
              >
                Demo: Preview “Already Dubbed” state instead
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onDubMyself}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#c87552] to-[#a65335] px-7 py-3.5 text-sm font-semibold text-[#fffaf5] shadow-[0_12px_28px_rgba(184,95,61,0.28)] transition-all hover:brightness-105 theme-focus"
        >
          <Sparkles size={16} />
          Dubb Myself
          <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
}
