'use client';

import { useState } from 'react';
import { Menu, Bell } from 'lucide-react';
import ThemeToggle from '@/components/common/ThemeToggle';
import { MOCK_USER } from '@/lib/demo/mockStudioData';

const DEMO_NOTIFICATIONS = [
  { id: 'n1', title: 'Inception • Segment 2', text: 'Sample translation marked Authorized.' },
  { id: 'n2', title: 'Interstellar • Segment 1', text: 'STT review ready in sample workspace.' },
];

export default function DashboardHeader({ title, subtitle, isDark, onToggleTheme, onOpenSidebar }) {
  const [showNotices, setShowNotices] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b theme-border-subtle theme-nav backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border theme-border theme-card theme-text-primary theme-hover lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu size={18} />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold theme-text-primary sm:text-xl">
              {title}
            </h1>
            {subtitle && (
              <p className="hidden truncate text-xs theme-text-secondary sm:block">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span className="hidden items-center gap-2 rounded-full border theme-border-subtle theme-card px-3 py-1.5 text-[11px] font-medium theme-text-secondary md:inline-flex">
            <span className="h-2 w-2 rounded-full theme-button" />
            Demo Workspace (Local State)
          </span>

          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotices((v) => !v)}
              aria-label="Notifications"
              aria-expanded={showNotices}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border theme-border theme-card theme-text-primary transition-colors theme-border-hover theme-accent-hover theme-focus"
            >
              <Bell size={17} />
              <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full theme-button" />
            </button>

            {showNotices && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border theme-border theme-card p-3 theme-shadow-float">
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-xs font-semibold theme-text-primary">Studio Updates</span>
                  <span className="text-[10px] uppercase tracking-wider theme-text-muted">Sample</span>
                </div>
                <div className="space-y-2">
                  {DEMO_NOTIFICATIONS.map((item) => (
                    <div key={item.id} className="rounded-xl border theme-border-subtle theme-bg-secondary p-2.5">
                      <div className="text-xs font-medium theme-text-primary">{item.title}</div>
                      <div className="mt-0.5 text-[11px] theme-text-secondary">{item.text}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            className="hidden h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#c87552] to-[#8f4c31] text-xs font-semibold text-[#fffaf5] sm:flex"
            title={`${MOCK_USER.name} (Demo profile)`}
          >
            {MOCK_USER.initials}
          </div>
        </div>
      </div>
    </header>
  );
}
