'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Play,
  Download,
  SlidersHorizontal,
  Film,
  Sparkles,
  Clock,
  Globe,
} from 'lucide-react';

export default function DubResultActions({
  project,
  onWatch,
  onDownload,
}) {
  const [origErr, setOrigErr] = useState(false);
  const [dubErr, setDubErr] = useState(false);

  return (
    <section
      aria-live="polite"
      className="overflow-hidden rounded-3xl border border-[#3c7a54]/30 theme-card theme-shadow"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3c7a54]/20 theme-success px-6 py-3.5">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={20} className="theme-success-text" />
          <h2 className="text-base font-semibold theme-success-text sm:text-lg">
            Your Urdu Dub Is Ready!
          </h2>
        </div>
        <span className="rounded-full border border-[#3c7a54]/25 bg-white/40 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider theme-success-text dark:bg-black/20">
          Completed (Demo)
        </span>
      </div>

      <div className="p-6 sm:p-8">
        {/* Original vs Dubbed Preview Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border theme-border bg-[#191a18]">
            <div className="relative aspect-video">
              {!origErr && project.thumbnail ? (
                <img
                  src={project.thumbnail}
                  alt={`${project.title} original`}
                  onError={() => setOrigErr(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[#c1bbae]">
                  <Film size={28} />
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30" />
              <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-[#f4f0e8]">
                Original • {project.sourceLanguage || 'English'}
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border-2 border-[#c87552]/80 bg-[#191a18] shadow-[0_12px_30px_rgba(184,95,61,0.16)]">
            <div className="relative aspect-video">
              {!dubErr && project.thumbnail ? (
                <img
                  src={project.thumbnail}
                  alt={`${project.title} Urdu dubbed`}
                  onError={() => setDubErr(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[#c1bbae]">
                  <Film size={28} />
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#b85f3d] px-2.5 py-1 text-[11px] font-semibold text-[#fffaf5]">
                <Sparkles size={11} />
                Urdu Dubbed • اردو
              </span>
              <button
                type="button"
                onClick={onWatch}
                aria-label="Watch Urdu dub preview"
                className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur-sm transition-transform hover:scale-105 theme-focus"
              >
                <Play size={18} className="ml-0.5 fill-current" />
              </button>
            </div>
          </div>
        </div>

        {/* Metadata Summary */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b theme-border-subtle pb-5">
          <div>
            <h3 className="text-lg font-semibold theme-text-primary">{project.title}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs theme-text-secondary">
              <span className="inline-flex items-center gap-1">
                <Globe size={13} className="theme-text-accent" />
                Language: Urdu
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock size={13} className="theme-text-muted" />
                {project.duration}
              </span>
              <span className="inline-flex items-center gap-1">
                <Film size={13} className="theme-text-muted" />
                {project.segments?.length || 0} editable segments
              </span>
            </div>
          </div>
          <span className="text-[11px] theme-text-muted">
            Demo preview ready — connect backend to export a real dubbed MP4.
          </span>
        </div>

        {/* Three Primary Actions */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={onWatch}
            className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#c87552] to-[#a65335] px-5 py-3 text-sm font-semibold text-[#fffaf5] shadow-[0_10px_24px_rgba(184,95,61,0.25)] transition-all hover:brightness-105 theme-focus"
          >
            <Play size={16} className="fill-current" />
            Watch Now
          </button>

          <button
            type="button"
            onClick={onDownload}
            className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border theme-border theme-bg-secondary px-5 py-3 text-sm font-semibold theme-text-primary transition-colors theme-border-hover theme-accent-hover theme-focus"
          >
            <Download size={16} />
            Download Video
          </button>

          <Link
            href={`/dashboard/editor/${project.id}`}
            className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border-2 border-[#c87552]/75 theme-card px-5 py-3 text-sm font-semibold theme-text-primary transition-colors hover:theme-accent-soft theme-focus"
          >
            <SlidersHorizontal size={16} className="theme-text-accent" />
            Edit Myself
          </Link>
        </div>
      </div>
    </section>
  );
}
