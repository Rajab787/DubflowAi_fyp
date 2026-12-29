'use client';

import { useState } from 'react';
import { Play, CheckCircle2, Loader2, Clock, Film } from 'lucide-react';

export default function SegmentCard({ segment, isSelected, onSelect }) {
  const [imgError, setImgError] = useState(false);

  const isCompleted = segment.status === 'completed';
  const isProcessing = segment.status === 'processing';

  return (
    <button
      type="button"
      onClick={() => onSelect(segment.id)}
      aria-current={isSelected ? 'true' : undefined}
      aria-label={`Segment ${segment.number}: ${segment.title} (${segment.status})`}
      className="group flex w-[148px] shrink-0 flex-col items-center gap-2 focus-visible:outline-none sm:w-[164px]"
    >
      <div
        className={`relative aspect-video w-full overflow-hidden rounded-xl border-2 bg-[#141513] transition-all duration-200 ${
          isSelected
            ? 'border-[#e08b63] shadow-[0_0_0_1px_rgba(224,139,99,0.28),0_10px_24px_rgba(200,117,82,0.18)]'
            : 'border-transparent theme-border-subtle opacity-80 group-hover:opacity-100 group-hover:border-[#c87552]/50'
        }`}
      >
        {!imgError ? (
          <img
            src={segment.thumbnail}
            alt={`Segment ${segment.number} preview`}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#222420] text-[#a29c90]">
            <Film size={20} />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />

        {/* Center Play Indicator for Selected Segment */}
        {isSelected && (
          <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur-sm">
            <Play size={14} className="ml-0.5 fill-current" />
          </span>
        )}

        {/* Status Indicator Badge */}
        <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/65 backdrop-blur-sm">
          {isCompleted ? (
            <CheckCircle2 size={14} className="text-[#58b37b]" />
          ) : isProcessing ? (
            <Loader2 size={12} className="animate-spin text-[#e08b63]" />
          ) : (
            <Clock size={12} className="text-[#c1bbae]" />
          )}
        </span>

        {/* Timestamp Label */}
        <span className="absolute bottom-1 left-1.5 rounded bg-black/65 px-1.5 py-0.5 font-mono text-[9px] tabular-nums text-[#f4f0e8]">
          {segment.startTime}
        </span>
      </div>

      {/* Segment Number Pill */}
      <div className="flex items-center gap-1.5">
        <span
          className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums transition-colors ${
            isSelected
              ? 'bg-[#e08b63] text-[#191a18]'
              : 'theme-text-muted group-hover:theme-text-primary'
          }`}
        >
          {segment.number}
        </span>
        <span className="max-w-[112px] truncate text-[10px] theme-text-muted">
          {segment.title}
        </span>
      </div>
    </button>
  );
}
