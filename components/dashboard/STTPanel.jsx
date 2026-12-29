'use client';

import { Mic, CheckCircle2, AlertCircle, Loader2, RefreshCw } from 'lucide-react';

const STATUS_META = {
  completed: {
    label: 'Completed',
    className: 'theme-success theme-success-text border-transparent',
    icon: CheckCircle2,
  },
  processing: {
    label: 'Processing',
    className: 'theme-accent-soft theme-text-accent theme-accent-border',
    icon: Loader2,
  },
  failed: {
    label: 'Failed',
    className: 'bg-[#c2413b]/15 theme-danger-text border-[#c2413b]/30',
    icon: AlertCircle,
  },
};

export default function STTPanel({ text, status = 'completed', onChange, onRunAgain }) {
  const meta = STATUS_META[status] || STATUS_META.completed;
  const StatusIcon = meta.icon;
  const isProcessing = status === 'processing';

  return (
    <article className="flex flex-col rounded-2xl border theme-border theme-card p-4 theme-shadow">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Mic size={17} className="theme-text-secondary" />
          <h2 className="text-sm font-semibold theme-text-primary sm:text-[15px]">
            Speech to Text (STT)
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.className}`}
        >
          <StatusIcon size={12} className={isProcessing ? 'animate-spin' : ''} />
          {meta.label}
        </span>
      </div>

      <label htmlFor="stt-transcript" className="sr-only">
        Extracted original dialogue
      </label>
      <textarea
        id="stt-transcript"
        rows={4}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Extracted original dialogue will appear here..."
        className="w-full flex-1 resize-none rounded-xl border theme-input px-3.5 py-3 text-sm leading-relaxed theme-focus focus:outline-none"
      />

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[11px] tabular-nums theme-text-muted">
          {text.length} chars • Editable
        </span>
        <button
          type="button"
          onClick={onRunAgain}
          disabled={isProcessing}
          className="inline-flex items-center gap-1.5 rounded-full border theme-border theme-bg-secondary px-3 py-1.5 text-xs font-medium theme-text-primary transition-colors theme-border-hover theme-accent-hover disabled:opacity-55 disabled:cursor-not-allowed theme-focus"
        >
          <RefreshCw size={12} className={isProcessing ? 'animate-spin' : ''} />
          {isProcessing ? 'Running...' : 'Run Again'}
        </button>
      </div>
    </article>
  );
}
