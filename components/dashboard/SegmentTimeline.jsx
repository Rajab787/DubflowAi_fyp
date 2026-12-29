'use client';

import { useRef } from 'react';
import { Clapperboard, ChevronLeft, ChevronRight } from 'lucide-react';
import SegmentCard from './SegmentCard';

export default function SegmentTimeline({
  segments,
  activeSegmentId,
  onSelectSegment,
}) {
  const scrollRef = useRef(null);
  const completedCount = segments.filter((s) => s.status === 'completed').length;
  const activeIdx = Math.max(
    0,
    segments.findIndex((s) => s.id === activeSegmentId)
  );
  const progressPct =
    segments.length > 0 ? Math.round(((completedCount || 0) / segments.length) * 100) : 0;

  const scrollTimeline = (direction) => {
    scrollRef.current?.scrollBy({
      left: direction * 340,
      behavior: 'smooth',
    });
  };

  return (
    <section
      aria-label="Movie segments timeline"
      className="rounded-2xl border theme-border theme-card px-4 py-3.5 theme-shadow"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clapperboard size={16} className="theme-text-secondary" />
          <h2 className="text-sm font-semibold theme-text-primary">Movie Segments</h2>
          <span className="rounded-full border theme-border-subtle theme-bg-secondary px-2 py-0.5 text-[10px] font-medium tabular-nums theme-text-secondary">
            {completedCount} / {segments.length} completed
          </span>
        </div>

        <div className="flex items-center gap-3 text-[10px] theme-text-muted">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#58b37b]" /> Completed
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#e08b63]" /> Editing / Processing
          </span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <span className="h-2 w-2 rounded-full theme-border border bg-transparent" /> Pending
          </span>
        </div>
      </div>

      <div className="relative flex items-center gap-2">
        <button
          type="button"
          onClick={() => scrollTimeline(-1)}
          aria-label="Scroll timeline left"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border theme-border theme-bg-secondary theme-text-secondary transition-colors theme-border-hover hover:theme-text-primary theme-focus"
        >
          <ChevronLeft size={16} />
        </button>

        <div
          ref={scrollRef}
          className="flex flex-1 gap-3 overflow-x-auto pb-1.5 scroll-smooth"
        >
          {segments.map((segment) => (
            <SegmentCard
              key={segment.id}
              segment={segment}
              isSelected={segment.id === activeSegmentId}
              onSelect={onSelectSegment}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollTimeline(1)}
          aria-label="Scroll timeline right"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border theme-border theme-bg-secondary theme-text-secondary transition-colors theme-border-hover hover:theme-text-primary theme-focus"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Subtle Progress Track */}
      <div className="mt-2.5 flex items-center gap-2">
        <div className="h-1 flex-1 overflow-hidden rounded-full theme-bg-secondary">
          <div
            className="h-full rounded-full bg-[#e08b63] transition-all duration-300"
            style={{
              width: `${Math.max(progressPct, Math.round(((activeIdx + 1) / Math.max(1, segments.length)) * 100) * 0.25)}%`,
            }}
          />
        </div>
        <span className="font-mono text-[10px] tabular-nums theme-text-muted">
          {progressPct}%
        </span>
      </div>
    </section>
  );
}
