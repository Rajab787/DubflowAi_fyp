'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Film,
  Globe,
  Clock,
  ExternalLink,
  SlidersHorizontal,
  Info,
  FileVideo,
  Link2,
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import Sidebar from '@/components/dashboard/Sidebar';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import DubAvailabilityBanner from './DubAvailabilityBanner';
import DubbingPipelineProgress from './DubbingPipelineProgress';
import DubResultActions from './DubResultActions';
import VideoPreviewModal from './VideoPreviewModal';
import { useStudioStore } from '@/lib/context/StudioStoreContext';
import { useTheme } from '@/lib/hooks/useTheme';

const STATUS_LABELS = {
  searching: 'Searching Catalog',
  found: 'Urdu Dub Found',
  not_found: 'Ready to Dub',
  processing: 'Dubbing in Progress',
  failed: 'Processing Failed',
  completed: 'Dub Ready',
};

export default function VideoWorkspaceView({ projectId }) {
  const { getProject, updateProject, addHistoryEntry } = useStudioStore();
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showWatchModal, setShowWatchModal] = useState(false);
  const [notice, setNotice] = useState(null);
  const [thumbError, setThumbError] = useState(false);
  const searchTimerRef = useRef(null);
  const noticeTimerRef = useRef(null);

  const project = getProject(projectId);
  const workflowState = project?.dubWorkflowState || 'not_found';

  const showNotice = useCallback((text) => {
    setNotice(text);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNotice(null), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  // Automatically resolve simulated "searching" state when a new project enters the workspace.
  useEffect(() => {
    if (!project || project.dubWorkflowState !== 'searching') return undefined;

    searchTimerRef.current = setTimeout(() => {
      const nextState = project.hasExistingDub ? 'found' : 'not_found';
      updateProject(project.id, {
        dubWorkflowState: nextState,
        status: project.hasExistingDub ? 'Urdu Dub Found' : 'Ready to Dub',
      });
      addHistoryEntry({
        projectId: project.id,
        projectTitle: project.title,
        action: project.hasExistingDub
          ? 'Simulated catalog lookup found existing Urdu dub'
          : 'Simulated lookup found no existing Urdu dub',
        status: project.hasExistingDub ? 'Found' : 'Not Found',
      });
    }, 1500);

    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, [project, updateProject, addHistoryEntry]);

  if (!project) {
    return (
      <div className="flex min-h-screen w-full overflow-x-clip theme-bg-main theme-text-primary">
        <Sidebar
          activeId="projects"
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardHeader
            title="Project Not Found"
            subtitle="This demo workspace project does not exist in your current session"
            isDark={isDark}
            onToggleTheme={toggleTheme}
            onOpenSidebar={() => setSidebarOpen(true)}
          />
          <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border theme-border theme-card theme-text-accent">
              <Film size={28} />
            </div>
            <h2 className="mt-5 font-display text-3xl theme-text-primary">
              Workspace not found
            </h2>
            <p className="mt-2 text-sm theme-text-secondary">
              Uploaded and link-based demo projects are stored in browser session memory and reset on a full page reload.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex items-center gap-2 rounded-full theme-button px-6 py-2.5 text-sm font-semibold theme-focus"
            >
              <ArrowLeft size={15} />
              Back to Dashboard
            </Link>
          </main>
        </div>
      </div>
    );
  }

  const handleStartDubbing = () => {
    updateProject(project.id, {
      dubWorkflowState: 'processing',
      dubProgress: 0,
      status: 'Dubbing (Demo)',
    });
    addHistoryEntry({
      projectId: project.id,
      projectTitle: project.title,
      action: 'Started simulated Urdu dubbing pipeline',
      status: 'Processing',
    });
  };

  const handleProgressUpdate = (pct) => {
    if (pct !== project.dubProgress) {
      updateProject(project.id, { dubProgress: pct });
    }
  };

  const handlePipelineComplete = () => {
    updateProject(project.id, {
      dubWorkflowState: 'completed',
      dubProgress: 100,
      status: 'Dub Ready',
    });
    addHistoryEntry({
      projectId: project.id,
      projectTitle: project.title,
      action: 'Simulated Urdu dubbing pipeline completed',
      status: 'Completed',
    });
  };

  const handlePipelineFail = () => {
    updateProject(project.id, {
      dubWorkflowState: 'failed',
      status: 'Failed (Demo)',
    });
  };

  const handleCancelPipeline = () => {
    updateProject(project.id, {
      dubWorkflowState: 'not_found',
      dubProgress: 0,
      status: 'Ready to Dub',
    });
  };

  const handleDownloadDemo = () => {
    showNotice(
      'Demo mode only: no rendered MP4 export file exists yet. Connect the DubFlow AI backend to enable real downloads.'
    );
  };

  const handleToggleDemoMatch = () => {
    const nextFound = workflowState !== 'found';
    updateProject(project.id, {
      hasExistingDub: nextFound,
      dubWorkflowState: nextFound ? 'found' : 'not_found',
      status: nextFound ? 'Urdu Dub Found' : 'Ready to Dub',
    });
  };

  return (
    <div className="flex min-h-screen w-full overflow-x-clip theme-bg-main theme-text-primary transition-colors duration-200">
      <Sidebar
        activeId="projects"
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          title={project.title}
          subtitle={`${project.platformLabel || 'Video'} • ${project.sourceLanguage} → ${project.targetLanguage}`}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* Top Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border theme-border theme-card px-4 py-2 text-xs font-medium theme-text-secondary transition-colors theme-border-hover theme-accent-hover theme-focus"
            >
              <ArrowLeft size={14} />
              Back to Dashboard
            </Link>

            <Link
              href={`/dashboard/editor/${project.id}`}
              className="inline-flex items-center gap-2 rounded-full border theme-border theme-card px-4 py-2 text-xs font-semibold theme-text-primary transition-colors theme-border-hover theme-accent-hover theme-focus"
            >
              <SlidersHorizontal size={13} className="theme-text-accent" />
              Open Segment Editor
            </Link>
          </div>

          {/* Cinematic Video Metadata Hero Card */}
          <section className="overflow-hidden rounded-3xl border theme-border theme-card theme-shadow">
            <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr]">
              <div className="relative aspect-video bg-[#141513] lg:aspect-auto lg:min-h-[240px]">
                {project.videoObjectUrl ? (
                  <video
                    controls
                    playsInline
                    src={project.videoObjectUrl}
                    className="h-full w-full bg-black object-cover"
                  />
                ) : !thumbError && project.thumbnail ? (
                  <img
                    src={project.thumbnail}
                    alt={`${project.title} video preview`}
                    onError={() => setThumbError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#c1bbae]">
                    <Film size={36} />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[11px] font-medium text-[#f4f0e8] backdrop-blur-sm">
                  {project.sourceType === 'upload' ? (
                    <FileVideo size={12} />
                  ) : (
                    <Link2 size={12} />
                  )}
                  {project.platformLabel || 'Video'}
                </span>
              </div>

              <div className="flex flex-col justify-between gap-5 p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-full border theme-accent-border theme-accent-soft px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider theme-text-accent">
                      {STATUS_LABELS[workflowState] || project.status}
                    </span>
                    <span className="rounded-full border theme-border-subtle theme-bg-secondary px-2.5 py-0.5 text-[11px] font-medium theme-text-secondary">
                      Target: Urdu (اردو)
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-3xl leading-tight theme-text-primary sm:text-[2.2rem]">
                    {project.title}
                  </h2>

                  <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                    <div className="rounded-xl border theme-border-subtle theme-bg-secondary/70 p-3">
                      <dt className="flex items-center gap-1 theme-text-muted">
                        <Globe size={12} /> Languages
                      </dt>
                      <dd className="mt-1 font-semibold theme-text-primary">
                        {project.sourceLanguage || 'Auto'} → {project.targetLanguage}
                      </dd>
                    </div>
                    <div className="rounded-xl border theme-border-subtle theme-bg-secondary/70 p-3">
                      <dt className="flex items-center gap-1 theme-text-muted">
                        <Clock size={12} /> Duration
                      </dt>
                      <dd className="mt-1 font-semibold theme-text-primary">
                        {project.duration || 'Unknown'}
                      </dd>
                    </div>
                    <div className="col-span-2 rounded-xl border theme-border-subtle theme-bg-secondary/70 p-3 sm:col-span-1">
                      <dt className="flex items-center gap-1 theme-text-muted">
                        <Film size={12} /> Source
                      </dt>
                      <dd className="mt-1 truncate font-semibold theme-text-primary">
                        {project.sourceType === 'upload'
                          ? project.fileName || 'Local video'
                          : project.platformLabel || 'Video URL'}
                      </dd>
                    </div>
                  </dl>
                </div>

                {project.sourceUrl && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border theme-border-subtle theme-bg-secondary/50 px-3.5 py-2.5 text-xs">
                    <span className="truncate font-mono theme-text-secondary">
                      {project.sourceUrl}
                    </span>
                    <a
                      href={project.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 font-medium theme-text-accent hover:underline"
                    >
                      Source <ExternalLink size={12} />
                    </a>
                  </div>
                )}

                {project.fileName && project.fileSizeLabel && (
                  <div className="rounded-xl border theme-border-subtle theme-bg-secondary/50 px-3.5 py-2.5 text-xs theme-text-secondary">
                    Local file: <strong className="theme-text-primary">{project.fileName}</strong> ({project.fileSizeLabel}) — temporary browser preview only.
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Honest Download / Action Notice */}
          {notice && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-2.5 rounded-2xl border theme-accent-border theme-accent-soft px-4 py-3 text-xs font-medium theme-text-primary"
            >
              <Info size={16} className="mt-0.5 shrink-0 theme-text-accent" />
              <span>{notice}</span>
            </div>
          )}

          {/* Main Workflow Area */}
          {(workflowState === 'searching' ||
            workflowState === 'found' ||
            workflowState === 'not_found') && (
            <DubAvailabilityBanner
              state={workflowState}
              project={project}
              onWatch={() => setShowWatchModal(true)}
              onDownload={handleDownloadDemo}
              onDubMyself={handleStartDubbing}
              onToggleDemoMatch={handleToggleDemoMatch}
            />
          )}

          {(workflowState === 'processing' || workflowState === 'failed') && (
            <DubbingPipelineProgress
              projectTitle={project.title}
              status={workflowState}
              onProgressUpdate={handleProgressUpdate}
              onComplete={handlePipelineComplete}
              onFail={handlePipelineFail}
              onCancel={handleCancelPipeline}
              onRetry={handleStartDubbing}
            />
          )}

          {workflowState === 'completed' && (
            <DubResultActions
              project={project}
              onWatch={() => setShowWatchModal(true)}
              onDownload={handleDownloadDemo}
            />
          )}
        </main>
      </div>

      <AnimatePresence>
        {showWatchModal && (
          <VideoPreviewModal
            key="watch-preview-modal"
            project={project}
            onClose={() => setShowWatchModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
