'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { CheckCircle2, Info, ArrowLeft, Film } from 'lucide-react';
import Sidebar from './Sidebar';
import ProjectHeader from './ProjectHeader';
import DashboardHeader from './DashboardHeader';
import VideoComparison from './VideoComparison';
import STTPanel from './STTPanel';
import TranslationPanel from './TranslationPanel';
import TTSPanel from './TTSPanel';
import EditorActions from './EditorActions';
import SegmentTimeline from './SegmentTimeline';
import { useStudioStore } from '@/lib/context/StudioStoreContext';
import { useTheme } from '@/lib/hooks/useTheme';

export default function EditorWorkspace({ projectId }) {
  const { getProject, updateProjectSegments, addHistoryEntry } = useStudioStore();
  const project = getProject(projectId);
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [activeSegmentId, setActiveSegmentId] = useState(
    () => project?.segments?.[project.initialSegmentIndex || 0]?.id || project?.segments?.[0]?.id || null
  );
  const [dirtySegmentIds, setDirtySegmentIds] = useState(() => new Set());
  const [saveStatusText, setSaveStatusText] = useState(
    () => (project ? `Session preview • ${project.updatedAt}` : 'Session preview')
  );
  const [isDubbing, setIsDubbing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [toast, setToast] = useState(null);
  const timersRef = useRef([]);

  const scheduleTimeout = useCallback((fn, delayMs) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const showToast = useCallback(
    (message, type = 'info') => {
      setToast({ message, type });
      scheduleTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3200);
    },
    [scheduleTimeout]
  );

  const segments = useMemo(() => project?.segments ?? [], [project?.segments]);
  const currentIndex = Math.max(
    0,
    segments.findIndex((seg) => seg.id === activeSegmentId)
  );
  const activeSegment = segments[currentIndex] || segments[0] || null;
  const completedCount = segments.filter((seg) => seg.status === 'completed').length;

  const updateActiveSegment = useCallback(
    (updater) => {
      if (!project || !activeSegment) return;
      const targetId = activeSegment.id;
      updateProjectSegments(project.id, (prev) =>
        prev.map((seg) => (seg.id === targetId ? updater(seg) : seg))
      );
      setDirtySegmentIds((prev) => {
        const next = new Set(prev);
        next.add(targetId);
        return next;
      });
      setJustSaved(false);
      setSaveStatusText('Unsaved local changes');
    },
    [project, activeSegment, updateProjectSegments]
  );

  const handleSelectSegment = useCallback((segId) => {
    setActiveSegmentId(segId);
    setJustSaved(false);
  }, []);

  const handlePrevSegment = useCallback(() => {
    if (currentIndex > 0) {
      setActiveSegmentId(segments[currentIndex - 1].id);
      setJustSaved(false);
    }
  }, [currentIndex, segments]);

  const handleNextSegment = useCallback(() => {
    if (currentIndex < segments.length - 1) {
      setActiveSegmentId(segments[currentIndex + 1].id);
      setJustSaved(false);
    }
  }, [currentIndex, segments]);

  const handleRunSttAgain = useCallback(() => {
    if (!project || !activeSegment) return;
    const targetId = activeSegment.id;
    updateProjectSegments(project.id, (prev) =>
      prev.map((seg) => (seg.id === targetId ? { ...seg, sttStatus: 'processing' } : seg))
    );
    showToast('Simulated STT refresh started (no backend connected).');
    scheduleTimeout(() => {
      updateProjectSegments(project.id, (prev) =>
        prev.map((seg) => (seg.id === targetId ? { ...seg, sttStatus: 'completed' } : seg))
      );
    }, 1000);
  }, [project, activeSegment, updateProjectSegments, scheduleTimeout, showToast]);

  const handleTranslationChange = useCallback(
    (value) => {
      updateActiveSegment((seg) => ({
        ...seg,
        urduText: value,
        translationStatus: seg.translationStatus === 'authorized' ? 'pending' : seg.translationStatus,
      }));
    },
    [updateActiveSegment]
  );

  const handleTranslationStatus = useCallback(
    (newStatus) => {
      if (!project || !activeSegment) return;
      updateActiveSegment((seg) => ({
        ...seg,
        translationStatus: newStatus,
        ttsStatus: newStatus === 'authorized' ? 'ready' : 'idle',
      }));
      addHistoryEntry({
        projectId: project.id,
        projectTitle: project.title,
        action: `Segment ${activeSegment.number} translation marked ${
          newStatus === 'authorized' ? 'Authorized' : 'Needs Correction'
        }`,
        status: newStatus === 'authorized' ? 'Authorized' : 'Review',
      });
      showToast(
        newStatus === 'authorized'
          ? 'Translation authorized for this session preview.'
          : 'Translation marked as needs correction.'
      );
    },
    [project, activeSegment, updateActiveSegment, addHistoryEntry, showToast]
  );

  const handleRegenerateAudio = useCallback(() => {
    if (!project || !activeSegment) return;
    const targetId = activeSegment.id;
    updateProjectSegments(project.id, (prev) =>
      prev.map((seg) => (seg.id === targetId ? { ...seg, ttsStatus: 'generating' } : seg))
    );
    showToast('Simulating TTS regeneration preview (no live AI API called).');
    scheduleTimeout(() => {
      updateProjectSegments(project.id, (prev) =>
        prev.map((seg) => (seg.id === targetId ? { ...seg, ttsStatus: 'ready' } : seg))
      );
      showToast('Sample TTS preview state updated.', 'success');
    }, 1200);
  }, [project, activeSegment, updateProjectSegments, scheduleTimeout, showToast]);

  const handleDubAgain = useCallback(() => {
    if (isDubbing || !project || !activeSegment) return;
    const targetId = activeSegment.id;
    setIsDubbing(true);
    updateProjectSegments(project.id, (prev) =>
      prev.map((seg) =>
        seg.id === targetId
          ? { ...seg, status: 'processing', ttsStatus: 'generating' }
          : seg
      )
    );
    showToast('Simulating segment re-dub preview (frontend demo only).');
    scheduleTimeout(() => {
      updateProjectSegments(project.id, (prev) =>
        prev.map((seg) =>
          seg.id === targetId
            ? {
                ...seg,
                status: 'editing',
                ttsStatus: seg.translationStatus === 'authorized' ? 'ready' : 'idle',
              }
            : seg
        )
      );
      setIsDubbing(false);
      showToast('Segment preview refreshed.', 'success');
    }, 1400);
  }, [project, activeSegment, isDubbing, updateProjectSegments, scheduleTimeout, showToast]);

  const handleSaveChanges = useCallback(() => {
    if (isSaving || !project || !activeSegment) return;
    const targetId = activeSegment.id;
    const targetNum = activeSegment.number;
    const canMarkCompleted =
      activeSegment.translationStatus === 'authorized' &&
      activeSegment.sttStatus === 'completed';

    setIsSaving(true);
    scheduleTimeout(() => {
      updateProjectSegments(project.id, (prev) =>
        prev.map((seg) =>
          seg.id === targetId
            ? { ...seg, status: canMarkCompleted ? 'completed' : 'editing' }
            : seg
        )
      );
      setDirtySegmentIds((prev) => {
        const next = new Set(prev);
        next.delete(targetId);
        const remaining = next.size;
        setSaveStatusText(
          remaining > 0
            ? `${remaining} other segment${remaining > 1 ? 's' : ''} unsaved`
            : 'Saved in browser session • just now'
        );
        return next;
      });
      addHistoryEntry({
        projectId: project.id,
        projectTitle: project.title,
        action: canMarkCompleted
          ? `Segment ${targetNum} saved & completed (session)`
          : `Segment ${targetNum} draft saved (authorize translation to complete)`,
        status: canMarkCompleted ? 'Completed' : 'Draft',
      });
      setIsSaving(false);
      setJustSaved(true);
      showToast(
        canMarkCompleted
          ? 'Saved locally for this session (not persisted to a backend database).'
          : 'Draft saved locally. Authorize translation to mark segment completed.',
        'success'
      );
    }, 550);
  }, [project, activeSegment, isSaving, updateProjectSegments, addHistoryEntry, scheduleTimeout, showToast]);

  if (!project || !activeSegment) {
    return (
      <div className="flex min-h-screen w-full overflow-x-clip theme-bg-main theme-text-primary">
        <Sidebar
          activeId="projects"
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardHeader
            title="Editor Project Not Found"
            subtitle="Return to the dashboard to open or create a dubbing project"
            isDark={isDark}
            onToggleTheme={toggleTheme}
            onOpenSidebar={() => setSidebarOpen(true)}
          />
          <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border theme-border theme-card theme-text-accent">
              <Film size={28} />
            </div>
            <h2 className="mt-5 font-display text-3xl theme-text-primary">
              Project not found
            </h2>
            <p className="mt-2 text-sm theme-text-secondary">
              Session-only projects reset on a full page reload. Pick a project from your dashboard to open the editor.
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

  return (
    <div className="flex min-h-screen w-full overflow-x-clip theme-bg-main theme-text-primary transition-colors duration-200">
      <Sidebar
        activeId="projects"
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <ProjectHeader
          project={project}
          currentIndex={currentIndex}
          totalSegments={segments.length}
          completedCount={completedCount}
          saveStatusText={saveStatusText}
          hasUnsavedChanges={dirtySegmentIds.size > 0}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenSidebar={() => setSidebarOpen(true)}
          onPrevSegment={handlePrevSegment}
          onNextSegment={handleNextSegment}
        />

        <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 px-4 py-4 sm:px-6 sm:py-5">
          {/* Compact Workspace Return Link */}
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/dashboard/projects/${project.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border theme-border-subtle theme-card px-3 py-1 text-xs font-medium theme-text-secondary transition-colors theme-border-hover theme-accent-hover theme-focus"
            >
              <ArrowLeft size={13} />
              Back to Video Workspace
            </Link>
            <span className="hidden text-[11px] theme-text-muted sm:inline">
              Session edits sync across Dashboard &amp; Workspace
            </span>
          </div>

          {/* Dual Synchronized Video Players */}
          <VideoComparison key={activeSegment.id} segment={activeSegment} />

          {/* Dialogue Processing Cards */}
          <section
            aria-label="Dialogue processing workspace"
            className="grid grid-cols-1 gap-4 lg:grid-cols-3"
          >
            <STTPanel
              text={activeSegment.originalText}
              status={activeSegment.sttStatus}
              onChange={(value) =>
                updateActiveSegment((seg) => ({ ...seg, originalText: value }))
              }
              onRunAgain={handleRunSttAgain}
            />

            <TranslationPanel
              text={activeSegment.urduText}
              status={activeSegment.translationStatus}
              onChange={handleTranslationChange}
              onStatusChange={handleTranslationStatus}
            />

            <TTSPanel
              key={`${activeSegment.id}-tts-${activeSegment.translationStatus === 'authorized'}`}
              voiceStyle={activeSegment.voiceStyle}
              audioDurationSec={activeSegment.audioDurationSec}
              status={activeSegment.ttsStatus}
              isTranslationAuthorized={activeSegment.translationStatus === 'authorized'}
              onVoiceStyleChange={(value) =>
                updateActiveSegment((seg) => ({ ...seg, voiceStyle: value }))
              }
              onRegenerate={handleRegenerateAudio}
            />
          </section>

          {/* Main Action Buttons */}
          <EditorActions
            isDubbing={isDubbing}
            isSaving={isSaving}
            justSaved={justSaved}
            canGoNext={currentIndex < segments.length - 1}
            onDubAgain={handleDubAgain}
            onSaveChanges={handleSaveChanges}
            onNextSegment={handleNextSegment}
          />

          {/* Bottom Segments Timeline */}
          <div className="mt-auto pt-1">
            <SegmentTimeline
              segments={segments}
              activeSegmentId={activeSegmentId}
              onSelectSegment={handleSelectSegment}
            />
          </div>
        </main>
      </div>

      {/* Lightweight Toast Notice */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-2xl border theme-border theme-card px-4 py-3 text-xs font-medium theme-text-primary theme-shadow-float"
        >
          {toast.type === 'success' ? (
            <CheckCircle2 size={16} className="shrink-0 theme-success-text" />
          ) : (
            <Info size={16} className="shrink-0 theme-text-accent" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
