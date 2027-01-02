'use client';

import { useState } from 'react';
import Link from 'next/link';
import { X, Subtitles, SlidersHorizontal, Film, Info } from 'lucide-react';
import ModalWrapper from '@/components/common/ModalWrapper';

export default function VideoPreviewModal({ project, onClose }) {
  const [subLang, setSubLang] = useState('urdu');
  const [imgError, setImgError] = useState(false);
  const sampleSeg = project.segments?.[project.initialSegmentIndex || 0] || project.segments?.[0];

  return (
    <ModalWrapper
      onClose={onClose}
      titleId="watch-preview-title"
      maxWidthClass="max-w-3xl"
    >
      <div className="overflow-hidden rounded-3xl border theme-border theme-card theme-shadow-float">
        <div className="flex items-center justify-between gap-3 border-b theme-border-subtle px-5 py-3.5">
          <div className="min-w-0">
            <h2
              id="watch-preview-title"
              className="truncate text-base font-semibold theme-text-primary"
            >
              {project.title} — Urdu Dub Preview
            </h2>
            <p className="text-[11px] theme-text-muted">
              {project.videoObjectUrl
                ? 'Playing local browser file preview (original audio; Urdu track pending backend)'
                : 'Sample preview frame (no rendered video file available without backend)'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border theme-border theme-bg-secondary theme-text-secondary transition-colors theme-hover hover:theme-text-primary theme-focus"
          >
            <X size={16} />
          </button>
        </div>

        <div className="relative aspect-video bg-[#141513]">
          {project.videoObjectUrl ? (
            <video
              controls
              playsInline
              src={project.videoObjectUrl}
              className="h-full w-full bg-black object-contain"
            />
          ) : !imgError && project.thumbnail ? (
            <>
              <img
                src={project.thumbnail}
                alt={`${project.title} preview`}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
              {subLang !== 'off' && sampleSeg && (
                <div className="pointer-events-none absolute inset-x-6 bottom-5 flex justify-center">
                  <p
                    dir={subLang === 'urdu' ? 'rtl' : 'ltr'}
                    className="max-w-[90%] rounded-xl bg-black/75 px-4 py-2 text-center text-sm font-medium text-[#f8f5ef] backdrop-blur-sm sm:text-base"
                  >
                    {subLang === 'urdu' ? sampleSeg.urduText : sampleSeg.originalText}
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#c1bbae]">
              <Film size={32} />
              <span className="text-xs">Preview unavailable</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Subtitles size={15} className="theme-text-muted" />
            {!project.videoObjectUrl ? (
              <div className="inline-flex rounded-full border theme-border theme-bg-secondary p-0.5 text-xs">
                {[
                  { id: 'urdu', label: 'Urdu' },
                  { id: 'english', label: 'English' },
                  { id: 'off', label: 'Off' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSubLang(opt.id)}
                    className={`rounded-full px-3 py-1 font-medium transition-colors ${
                      subLang === opt.id
                        ? 'theme-button'
                        : 'theme-text-secondary hover:theme-text-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs theme-text-secondary">
                <Info size={13} className="theme-text-accent" />
                Live Urdu audio muxing requires the backend service.
              </span>
            )}
          </div>

          <Link
            href={`/dashboard/editor/${project.id}`}
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-full border theme-border theme-bg-secondary px-4 py-2 text-xs font-semibold theme-text-primary transition-colors theme-border-hover theme-accent-hover theme-focus"
          >
            <SlidersHorizontal size={13} className="theme-text-accent" />
            Open Segment Editor
          </Link>
        </div>
      </div>
    </ModalWrapper>
  );
}
