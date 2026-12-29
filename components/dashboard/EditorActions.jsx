'use client';

import { RefreshCw, Save, ArrowRight, Loader2, Check } from 'lucide-react';

export default function EditorActions({
  isDubbing,
  isSaving,
  justSaved,
  canGoNext,
  onDubAgain,
  onSaveChanges,
  onNextSegment,
}) {
  return (
    <section
      aria-label="Segment actions"
      className="flex flex-col gap-3 sm:flex-row sm:items-stretch sm:justify-end"
    >
      {/* Secondary: Dub Again */}
      <button
        type="button"
        onClick={onDubAgain}
        disabled={isDubbing || isSaving}
        className="flex min-h-[54px] flex-1 flex-col items-center justify-center rounded-2xl border theme-border theme-card px-5 py-2.5 text-center transition-all duration-200 theme-border-hover theme-hover disabled:opacity-55 disabled:cursor-not-allowed sm:flex-none sm:min-w-[205px] theme-focus"
      >
        <span className="inline-flex items-center gap-2 text-sm font-semibold theme-text-primary">
          {isDubbing ? (
            <Loader2 size={16} className="animate-spin theme-text-accent" />
          ) : (
            <RefreshCw size={16} className="theme-text-primary" />
          )}
          {isDubbing ? 'Regenerating...' : 'Dub Again'}
        </span>
        <span className="text-[11px] theme-text-muted">
          If not correct dubbing
        </span>
      </button>

      {/* Primary: Save Changes */}
      <button
        type="button"
        onClick={onSaveChanges}
        disabled={isDubbing || isSaving}
        className="flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#df8f68] to-[#b85f3d] px-6 py-3 text-sm font-semibold text-[#191a18] shadow-[0_12px_28px_rgba(184,95,61,0.28)] transition-all duration-200 hover:brightness-105 disabled:opacity-60 disabled:cursor-not-allowed sm:flex-none sm:min-w-[205px] theme-focus"
      >
        {isSaving ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Saving...
          </>
        ) : justSaved ? (
          <>
            <Check size={17} />
            Saved (Session)
          </>
        ) : (
          <>
            <Save size={16} />
            Save Changes
          </>
        )}
      </button>

      {/* Outlined Accent: Go to Next Segment */}
      <button
        type="button"
        onClick={onNextSegment}
        disabled={!canGoNext || isDubbing}
        className="flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-2xl border border-[#c87552]/70 theme-card px-5 py-3 text-sm font-semibold theme-text-primary transition-all duration-200 hover:theme-accent-soft hover:theme-accent-border disabled:opacity-45 disabled:cursor-not-allowed sm:flex-none sm:min-w-[215px] theme-focus"
      >
        <span>Go to Next Segment</span>
        <ArrowRight size={16} className="theme-text-accent" />
      </button>
    </section>
  );
}
