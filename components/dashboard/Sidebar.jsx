'use client';

import Link from 'next/link';
import {
  Home,
  LayoutDashboard,
  History,
  Settings,
  HelpCircle,
  LogOut,
  ChevronRight,
  Play,
  X,
} from 'lucide-react';
import Logo from '@/components/common/Logo';
import { MOCK_USER } from '@/lib/demo/mockStudioData';

const NAV_ITEMS = [
  { id: 'projects', label: 'Projects', href: '/dashboard', icon: Home },
  { id: 'overview', label: 'Dashboard', href: '/dashboard?view=overview', icon: LayoutDashboard },
  { id: 'history', label: 'History', href: '/dashboard?view=history', icon: History },
  { id: 'settings', label: 'Settings', href: '/dashboard?view=settings', icon: Settings },
  { id: 'help', label: 'Help & Support', href: '/dashboard?view=help', icon: HelpCircle },
];

export default function Sidebar({ activeId = 'projects', isOpen, onClose, onSelectNav }) {
  const handleNavClick = (item, e) => {
    if (onSelectNav) {
      e.preventDefault();
      onSelectNav(item.id);
    }
    if (onClose) onClose();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r theme-border theme-bg-secondary">
      {/* Brand Header */}
      <div className="flex h-20 items-center justify-between px-5">
        <Link
          href="/"
          className="inline-flex items-center rounded-lg theme-focus focus-visible:outline-none"
          aria-label="Return to DubFlow AI landing page"
        >
          <Logo size="md" />
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-lg border theme-border theme-text-secondary theme-hover lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={16} />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3.5 py-2" aria-label="Dashboard navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={(e) => handleNavClick(item, e)}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex items-center gap-3.5 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200 theme-focus ${
                isActive
                  ? 'bg-gradient-to-r from-[#c87552] via-[#a65c3e] to-[#4a2f24] text-[#fffaf5] shadow-[0_10px_24px_rgba(184,95,61,0.28)]'
                  : 'theme-text-secondary hover:theme-text-primary theme-hover'
              }`}
            >
              <Icon
                size={18}
                className={isActive ? 'text-[#fffaf5]' : 'theme-text-muted group-hover:theme-text-accent transition-colors'}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Compact Studio Feature Card */}
      <div className="px-3.5 pb-3">
        <div className="relative overflow-hidden rounded-2xl border theme-border bg-[#191a18] p-4 text-[#f4f0e8]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(200,117,82,0.34),_transparent_58%),linear-gradient(160deg,_rgba(25,26,24,0.92)_0%,_rgba(41,43,38,0.88)_60%,_rgba(120,66,44,0.52)_100%)]" />
          <div className="relative">
            <p className="text-[13px] font-semibold leading-snug text-[#f4f0e8]">
              Turn Any Movie into Urdu with AI
            </p>
            <p className="mt-1 text-[11px] text-[#c1bbae]">
              Dub. Enjoy. In Your Language.
            </p>
            <Link
              href="/dashboard/editor/inception"
              onClick={onClose}
              aria-label="Open Inception sample editor"
              className="mt-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#f4f0e8] backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-white/20 theme-focus"
            >
              <Play size={14} className="ml-0.5 fill-current" />
            </Link>
          </div>
        </div>
      </div>

      {/* User Profile + Logout */}
      <div className="border-t theme-border-subtle px-3.5 py-3">
        <div className="flex items-center gap-3 rounded-2xl border theme-border-subtle theme-card p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#c87552] to-[#8f4c31] text-xs font-semibold text-[#fffaf5]">
            {MOCK_USER.initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold theme-text-primary">
              {MOCK_USER.name}
            </div>
            <div className="truncate text-[11px] theme-text-muted">
              {MOCK_USER.email}
            </div>
          </div>
          <ChevronRight size={14} className="shrink-0 theme-text-muted" />
        </div>

        <Link
          href="/"
          onClick={onClose}
          className="mt-1.5 flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium theme-text-secondary transition-colors theme-hover theme-accent-hover theme-focus"
        >
          <span className="inline-flex items-center gap-2.5">
            <LogOut size={15} />
            Logout
          </span>
          <ChevronRight size={13} className="theme-text-muted" />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden h-screen w-64 shrink-0 lg:sticky lg:top-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-over Sidebar */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-10 w-64 max-w-[82vw] theme-shadow-float">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
