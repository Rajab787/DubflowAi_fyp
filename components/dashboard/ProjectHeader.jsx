'use client';

import { useState } from 'react';
import {
  Menu,
  Film,
  Globe,
  Bell,
  ChevronLeft,
  ChevronRight,
  Clock,
} from 'lucide-react';
import ThemeToggle from '@/components/common/ThemeToggle';
import { MOCK_USER } from '@/lib/demo/mockStudioData';

export default function ProjectHeader({
  project,
  currentIndex,
  totalSegments,
  completedCount,
  saveStatusText,
  hasUnsavedChanges,
  isDark,
  onToggleTheme,
  onOpenSidebar,
  onPrevSegment,
  onNextSegment,
}) {
  const [showNotices, setShowNotices] = useState(false);
  const [imgError, setImgError] = useState(false);
  const progressPercent = totalSegments > 0 ? Math.round((completedCount / totalSegments) * 100) : 0;

  return (
    <header className="border-b theme-border-subtle theme-nav px-4 py-3 backdrop-blur-xl sm:px-6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        {/* Left: Mobile menu + Thumbnail + Movie Meta */}
        <div className="flex min-w-0 items-center gap-3.5">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border theme-border theme-card theme-text-primary theme-hover lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu size={18} />
          </button>

          <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border theme-border theme-bg-secondary sm:h-12 sm:w-20">
            {!imgError ? (
              <img
                src={project.thumbnail}
                alt={`${project.title} thumbnail`}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center theme-text-muted">
                <Film size={18} />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-lg font-semibold leading-tight theme-text-primary sm:text-xl">
                {project.title}
              </h1>
              <span className="rounded-full border theme-border-subtle theme-accent-soft px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider theme-text-accent">
                {project.status}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs theme-text-secondary">
              <span className="inline-flex items-center gap-1">
                <Film size={12} className="theme-text-muted" />
                {project.type}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock size={12} className="theme-text-muted" />
                {project.duration}
              </span>
              <span className="hidden theme-text-muted sm:inline">|</span>
              <span className="inline-flex items-center gap-1">
                <Globe size={12} className="theme-text-muted" />
                {project.sourceLanguage} → {project.targetLanguage}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Auto-save status, icons, and Segment Navigator + Progress */}
        <div className="flex flex-wrap items-center justify-between gap-3 xl:flex-col xl:items-end xl:gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className="inline-flex items-center gap-2 rounded-full border theme-border-subtle theme-card px-3 py-1.5 text-[11px] font-medium theme-text-secondary"
              role="status"
              aria-live="polite"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  hasUnsavedChanges ? 'bg-amber-400' : 'bg-[#58b37b]'
                }`}
              />
              <span>{saveStatusText}</span>
            </div>

            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotices((v) => !v)}
                aria-label="Workspace notifications"
                aria-expanded={showNotices}
                className="relative flex h-9 w-9 items-center justify-center rounded-full border theme-border theme-card theme-text-primary transition-colors theme-border-hover theme-accent-hover theme-focus"
              >
                <Bell size={16} />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full theme-button" />
              </button>
              {showNotices && (
                <div className="absolute right-0 z-40 mt-2 w-64 rounded-2xl border theme-border theme-card p-3 theme-shadow-float">
                  <div className="text-xs font-semibold theme-text-primary">Local Demo Mode</div>
                  <p className="mt-1 text-[11px] leading-relaxed theme-text-secondary">
                    Edits update in browser session memory only until the DubFlow AI backend API is connected.
                  </p>
                </div>
              )}
            </div>

            <div
              className="hidden h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#c87552] to-[#8f4c31] text-xs font-semibold text-[#fffaf5] sm:flex"
              title={`${MOCK_USER.name} (Demo profile)`}
            >
              {MOCK_USER.initials}
            </div>
          </div>

          {/* Segment Switcher & Progress Bar */}
          <div className="flex w-full items-center gap-3 sm:w-auto sm:flex-col sm:items-end sm:gap-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border theme-border theme-card px-1.5 py-1">
              <button
                type="button"
                onClick={onPrevSegment}
                disabled={currentIndex <= 0}
                aria-label="Previous segment"
                className="flex h-6 w-6 items-center justify-center rounded-full theme-text-secondary transition-colors theme-hover hover:theme-text-primary disabled:opacity-35 disabled:cursor-not-allowed theme-focus"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="min-w-[104px] text-center text-xs font-medium tabular-nums theme-text-primary">
                Segment {currentIndex + 1} of {totalSegments}
              </span>
              <button
                type="button"
                onClick={onNextSegment}
                disabled={currentIndex >= totalSegments - 1}
                aria-label="Next segment"
                className="flex h-6 w-6 items-center justify-center rounded-full theme-text-secondary transition-colors theme-hover hover:theme-text-primary disabled:opacity-35 disabled:cursor-not-allowed theme-focus"
              >
                <ChevronRight size={14} />
              </button>
            </div>

            <div className="flex w-full min-w-[140px] items-center gap-2 sm:w-52">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full theme-bg-secondary">
                <div
                  className="h-full rounded-full theme-button transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-[11px] font-medium tabular-nums theme-text-secondary">
                {progressPercent}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
