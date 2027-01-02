'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Film,
  Clock,
  Globe,
  ArrowRight,
  CheckCircle2,
  Clapperboard,
  Languages,
  SlidersHorizontal,
  History,
  Settings,
  HelpCircle,
  Search,
  Link2,
  FileVideo,
} from 'lucide-react';
import Sidebar from './Sidebar';
import DashboardHeader from './DashboardHeader';
import VideoIntakePanel from './intake/VideoIntakePanel';
import { MOCK_USER } from '@/lib/demo/mockStudioData';
import { useStudioStore } from '@/lib/context/StudioStoreContext';
import { useTheme } from '@/lib/hooks/useTheme';
import { isApiConfigured, API_BASE_URL } from '@/lib/config/env';

const HELP_ITEMS = [
  {
    q: 'How do I start dubbing a new video?',
    a: 'Use the Turn Any Video into Urdu panel to paste a supported HTTPS link (YouTube, youtu.be, Instagram, TikTok, Vimeo, or direct video) or drop an MP4/MOV/MKV/WEBM file.',
  },
  {
    q: 'Does URL validation confirm a video can be downloaded?',
    a: 'No. Frontend validation checks URL format and domain only. Actual media retrieval and Urdu dub availability lookups require the separate backend service.',
  },
  {
    q: 'How do I compare original and dubbed previews?',
    a: 'Click Edit Myself on a completed workspace (or Open Editor on any project card) to launch the synchronized dual-player segment editor.',
  },
  {
    q: 'Are changes saved permanently right now?',
    a: 'No. This frontend runs in demo mode using in-memory session state across dashboard routes until the Express + TypeScript backend API is connected.',
  },
];

function ProjectCard({ project }) {
  const [imgError, setImgError] = useState(false);
  const total = project.segments?.length || 0;
  const completed = (project.segments || []).filter((s) => s.status === 'completed').length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border theme-border theme-card transition-all duration-200 hover:-translate-y-0.5 theme-border-hover theme-shadow">
      <div className="relative aspect-video overflow-hidden bg-[#141513]">
        {!imgError && project.thumbnail ? (
          <img
            src={project.thumbnail}
            alt={`${project.title} cover`}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center theme-text-muted">
            <Film size={28} />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/55 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#f4f0e8] backdrop-blur-sm">
          {project.sourceType === 'upload' ? <FileVideo size={10} /> : <Link2 size={10} />}
          {project.platformLabel || project.type}
        </span>
        <span className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/55 px-2.5 py-0.5 text-[10px] font-medium text-[#e0936d] backdrop-blur-sm">
          {project.status}
        </span>
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 text-xs text-[#e7e1d6]">
          <Clock size={12} /> {project.duration}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="truncate text-lg font-semibold theme-text-primary">{project.title}</h3>
        <div className="mt-1 flex items-center gap-2 text-xs theme-text-secondary">
          <Globe size={13} className="theme-text-muted" />
          <span>
            {project.sourceLanguage} → {project.targetLanguage}
          </span>
          <span className="theme-text-muted">•</span>
          <span>{total} segments</span>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px] theme-text-muted">
            <span>Editor progress (sample)</span>
            <span className="tabular-nums theme-text-secondary">{pct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full theme-bg-secondary">
            <div
              className="h-full rounded-full theme-button transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t theme-border-subtle pt-3">
          <span className="text-[11px] theme-text-muted">Updated {project.updatedAt}</span>
          <div className="flex items-center gap-2">
            <Link
              href={`/dashboard/editor/${project.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border theme-border theme-bg-secondary px-3 py-1.5 text-xs font-medium theme-text-primary transition-colors theme-border-hover theme-accent-hover theme-focus"
            >
              <SlidersHorizontal size={12} />
              Editor
            </Link>
            <Link
              href={`/dashboard/projects/${project.id}`}
              className="inline-flex items-center gap-1.5 rounded-full theme-button px-3.5 py-1.5 text-xs font-semibold transition-all hover:brightness-105 theme-focus"
            >
              Workspace
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

const VIEW_HEADERS = {
  overview: {
    title: 'Dashboard',
    subtitle: 'Paste a video link or upload a file to begin your Urdu dubbing workflow',
  },
  projects: {
    title: 'Projects',
    subtitle: 'Browse existing projects, open workspaces, or launch a new Urdu dub',
  },
  history: {
    title: 'History',
    subtitle: 'Recent session activity, lookups, and authorization events',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Theme, profile preview, and future backend API connection status',
  },
  help: {
    title: 'Help & Support',
    subtitle: 'Quick guide for the DubFlow AI video-first workflow and editor',
  },
};

export default function DashboardOverview({ initialView = 'overview' }) {
  const { projects, history } = useStudioStore();
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeView, setActiveView] = useState(
    VIEW_HEADERS[initialView] ? initialView : 'overview'
  );
  const headerInfo = VIEW_HEADERS[activeView] || VIEW_HEADERS.overview;

  const handleSelectNav = useCallback((id) => {
    setActiveView(id);
    if (typeof window !== 'undefined') {
      const nextUrl = id === 'overview' ? '/dashboard' : `/dashboard?view=${encodeURIComponent(id)}`;
      window.history.replaceState(null, '', nextUrl);
    }
  }, []);

  const totalSegments = projects.reduce((acc, p) => acc + (p.segments?.length || 0), 0);
  const completedSegments = projects.reduce(
    (acc, p) => acc + (p.segments || []).filter((s) => s.status === 'completed').length,
    0
  );
  const authorizedCount = projects.reduce(
    (acc, p) => acc + (p.segments || []).filter((s) => s.translationStatus === 'authorized').length,
    0
  );

  const filteredProjects = searchQuery.trim()
    ? projects.filter((p) =>
        `${p.title} ${p.platformLabel || ''} ${p.status}`
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase())
      )
    : projects;

  return (
    <div className="flex min-h-screen w-full overflow-x-clip theme-bg-main theme-text-primary transition-colors duration-200">
      <Sidebar
        activeId={activeView}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onSelectNav={handleSelectNav}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          title={headerInfo.title}
          subtitle={headerInfo.subtitle}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeView === 'overview' && (
            <div className="space-y-6">
              {/* Primary Video-First Intake */}
              <VideoIntakePanel />

              {/* Compact Studio Stats */}
              <section
                aria-label="Studio metrics"
                className="grid grid-cols-2 gap-3.5 lg:grid-cols-4"
              >
                {[
                  { label: 'Active Projects', value: projects.length, icon: Clapperboard },
                  { label: 'Total Segments', value: totalSegments, icon: Film },
                  { label: 'Completed Segments', value: completedSegments, icon: CheckCircle2 },
                  { label: 'Authorized Lines', value: authorizedCount, icon: Languages },
                ].map(({ label, value, icon: Icon }) => (
                  <div
                    key={label}
                    className="rounded-2xl border theme-border theme-card p-4 theme-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs theme-text-secondary">{label}</span>
                      <Icon size={16} className="theme-text-accent" />
                    </div>
                    <div className="mt-2 font-display text-3xl tabular-nums theme-text-primary">
                      {value}
                    </div>
                  </div>
                ))}
              </section>

              {/* Recent Projects */}
              <section aria-label="Recent localization projects">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold theme-text-primary">Recent Projects</h2>
                    <p className="text-xs theme-text-muted">
                      Open a project workspace to check/run dubbing, or jump straight into the segment editor.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectNav('projects')}
                    className="inline-flex items-center gap-1 text-xs font-semibold theme-text-accent hover:underline"
                  >
                    View all projects <ArrowRight size={13} />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {projects.slice(0, 6).map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeView === 'projects' && (
            <div className="space-y-6">
              <VideoIntakePanel compact />

              <section aria-label="All localization projects" className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-semibold theme-text-primary">
                      Your Projects ({filteredProjects.length})
                    </h2>
                    <p className="text-xs theme-text-muted">
                      Includes demo projects and any session videos you add above.
                    </p>
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 theme-text-muted"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter projects..."
                      aria-label="Filter projects"
                      className="w-full rounded-full border theme-input py-2 pl-9 pr-4 text-xs theme-focus focus:outline-none"
                    />
                  </div>
                </div>

                {filteredProjects.length === 0 ? (
                  <div className="rounded-2xl border theme-border theme-card p-10 text-center">
                    <p className="text-sm font-medium theme-text-primary">
                      No projects match “{searchQuery}”.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="mt-3 text-xs font-semibold theme-text-accent hover:underline"
                    >
                      Clear filter
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredProjects.map((project) => (
                      <ProjectCard key={project.id} project={project} />
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeView === 'history' && (
            <section className="rounded-2xl border theme-border theme-card p-5 theme-shadow">
              <div className="mb-4 flex items-center gap-2">
                <History size={18} className="theme-text-accent" />
                <h2 className="text-base font-semibold theme-text-primary">Recent Studio Activity</h2>
              </div>
              <div className="divide-y theme-border-subtle">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="text-sm font-medium theme-text-primary">{item.action}</div>
                      <div className="text-xs theme-text-muted">
                        {item.projectTitle} • {item.timestamp}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full border theme-border-subtle theme-accent-soft px-2.5 py-0.5 text-[11px] font-medium theme-text-accent">
                        {item.status}
                      </span>
                      <Link
                        href={`/dashboard/projects/${item.projectId}`}
                        className="text-xs font-medium theme-text-secondary theme-accent-hover"
                      >
                        Workspace →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeView === 'settings' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <section className="rounded-2xl border theme-border theme-card p-5 theme-shadow">
                <div className="mb-4 flex items-center gap-2">
                  <Settings size={18} className="theme-text-accent" />
                  <h2 className="text-base font-semibold theme-text-primary">Profile & Appearance</h2>
                </div>
                <div className="space-y-4 text-sm">
                  <div className="rounded-xl border theme-border-subtle theme-bg-secondary p-3.5">
                    <div className="text-xs theme-text-muted">Demo User</div>
                    <div className="mt-1 font-medium theme-text-primary">{MOCK_USER.name}</div>
                    <div className="text-xs theme-text-secondary">{MOCK_USER.email}</div>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border theme-border-subtle theme-bg-secondary p-3.5">
                    <div>
                      <div className="font-medium theme-text-primary">Color Theme</div>
                      <div className="text-xs theme-text-secondary">
                        Synced with the DubFlow AI landing page
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="rounded-full border theme-border theme-card px-4 py-1.5 text-xs font-medium theme-text-primary theme-border-hover theme-accent-hover"
                    >
                      Toggle Theme
                    </button>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border theme-border theme-card p-5 theme-shadow">
                <h2 className="mb-4 text-base font-semibold theme-text-primary">
                  Backend API Integration
                </h2>
                <div className="space-y-3 text-xs leading-relaxed theme-text-secondary">
                  <div className="rounded-xl border theme-border-subtle theme-bg-secondary p-3.5">
                    <div className="theme-text-muted">Status</div>
                    <div className="mt-1 font-medium theme-text-primary">
                      {isApiConfigured() ? 'Configured' : 'Not Connected (Frontend Demo Mode)'}
                    </div>
                  </div>
                  <div className="rounded-xl border theme-border-subtle theme-bg-secondary p-3.5">
                    <div className="theme-text-muted">NEXT_PUBLIC_API_BASE_URL</div>
                    <div className="mt-1 font-mono theme-text-primary">
                      {API_BASE_URL || '(unset — add to .env.local when ready)'}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeView === 'help' && (
            <section className="rounded-2xl border theme-border theme-card p-5 theme-shadow">
              <div className="mb-4 flex items-center gap-2">
                <HelpCircle size={18} className="theme-text-accent" />
                <h2 className="text-base font-semibold theme-text-primary">
                  Workspace Guide & Support
                </h2>
              </div>
              <div className="space-y-3">
                {HELP_ITEMS.map((item) => (
                  <div
                    key={item.q}
                    className="rounded-xl border theme-border-subtle theme-bg-secondary p-4"
                  >
                    <h3 className="text-sm font-semibold theme-text-primary">{item.q}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed theme-text-secondary">{item.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
