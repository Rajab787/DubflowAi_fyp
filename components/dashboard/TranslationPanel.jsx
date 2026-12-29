'use client';

import { useRef } from 'react';
import {
  Languages,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Pencil,
  ShieldCheck,
} from 'lucide-react';

const MAX_CHARS = 500;

const STATUS_META = {
  authorized: {
    label: 'Authorized',
    className: 'theme-success theme-success-text border-transparent',
    icon: CheckCircle2,
  },
  pending: {
    label: 'Pending Review',
    className: 'theme-accent-soft theme-text-accent theme-accent-border',
    icon: Clock,
  },
  needs_correction: {
    label: 'Needs Correction',
    className: 'bg-[#c2413b]/15 theme-danger-text border-[#c2413b]/30',
    icon: AlertTriangle,
  },
};

export default function TranslationPanel({
  text,
  status = 'pending',
  onChange,
  onStatusChange,
}) {
  const textareaRef = useRef(null);
  const meta = STATUS_META[status] || STATUS_META.pending;
  const StatusIcon = meta.icon;
  const isAuthorized = status === 'authorized';

  const handleEditFocus = () => {
    textareaRef.current?.focus();
    const len = textareaRef.current?.value.length || 0;
    textareaRef.current?.setSelectionRange(len, len);
  };

  return (
    <article className="flex flex-col rounded-2xl border theme-border theme-card p-4 theme-shadow">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Languages size={17} className="theme-text-secondary" />
          <h2 className="text-sm font-semibold theme-text-primary sm:text-[15px]">
            Translation Review
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.className}`}
        >
          <StatusIcon size={12} />
          {meta.label}
        </span>
      </div>

      <div className="relative flex flex-1 flex-col">
        <label htmlFor="urdu-translation" className="sr-only">
          Urdu translation
        </label>
        <textarea
          ref={textareaRef}
          id="urdu-translation"
          dir="rtl"
          lang="ur"
          rows={4}
          maxLength={MAX_CHARS}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder="اردو ترجمہ یہاں لکھیں یا ترمیم کریں..."
          className="w-full flex-1 resize-none rounded-xl border theme-input px-3.5 py-3 pb-7 text-right text-[15px] leading-relaxed theme-focus focus:outline-none"
        />
        <span className="pointer-events-none absolute bottom-2.5 right-3 font-mono text-[10px] tabular-nums theme-text-muted">
          {text.length}/{MAX_CHARS}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={handleEditFocus}
          className="inline-flex items-center gap-1.5 rounded-full border theme-border theme-bg-secondary px-3.5 py-1.5 text-xs font-medium theme-text-primary transition-colors theme-border-hover theme-accent-hover theme-focus"
        >
          <Pencil size={12} />
          Edit Translation
        </button>

        <button
          type="button"
          onClick={() => onStatusChange(isAuthorized ? 'needs_correction' : 'authorized')}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors theme-focus ${
            isAuthorized
              ? 'theme-success theme-success-text border-transparent hover:opacity-90'
              : 'theme-accent-border theme-accent-soft theme-text-accent hover:opacity-90'
          }`}
        >
          <ShieldCheck size={13} />
          {isAuthorized ? 'Authorized' : 'Authorize Translation'}
        </button>
      </div>
    </article>
  );
}
