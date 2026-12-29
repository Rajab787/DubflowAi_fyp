'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import Sidebar from './Sidebar';
import ProjectHeader from './ProjectHeader';
import VideoComparison from './VideoComparison';
import STTPanel from './STTPanel';
import TranslationPanel from './TranslationPanel';
import TTSPanel from './TTSPanel';
import EditorActions from './EditorActions';
import SegmentTimeline from './SegmentTimeline';
import { getProjectById } from '@/lib/demo/mockStudioData';
import { useTheme } from '@/lib/hooks/useTheme';

export default function EditorWorkspace({ projectId }) {
  const project = getProjectById(projectId);
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Local editable copy of project segments (mock frontend state only).
  const [segments, setSegments] = useState(() =>
    project.segments.map((seg) => ({ ...seg }))
  );
  const [activeSegmentId, setActiveSegmentId] = useState(
    () => project.segments[project.initialSegmentIndex || 0]?.id || project.segments[0]?.id
  );
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveStatusText, setSaveStatusText] = useState(`Session preview • ${project.updatedAt}`);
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

  const currentIndex = Math.max(
    0,
    segments.findIndex((seg) => seg.id === activeSegmentId)
  );
  const activeSegment = segments[currentIndex] || segments[0];
  const completedCount = segments.filter((seg) => seg.status === 'completed').length;

  const updateActiveSegment = useCallback(
    (updater) => {
      setSegments((prev) =>
        prev.map((seg) => (seg.id === activeSegmentId ? updater(seg) : seg))
      );
      setHasUnsavedChanges(true);
      setJustSaved(false);
      setSaveStatusText('Unsaved local changes');
    },
    [activeSegmentId]
  );

  const handleSelectSegment = useCallback(
    (segId) => {
      setActiveSegmentId(segId);
      setJustSaved(false);
    },
    []
  );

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
    const targetId = activeSegmentId;
    setSegments((prev) =>
      prev.map((seg) => (seg.id === targetId ? { ...seg, sttStatus: 'processing' } : seg))
    );
    showToast('Simulated STT refresh started (no backend connected).');
    scheduleTimeout(() => {
      setSegments((prev) =>
        prev.map((seg) => (seg.id === targetId ? { ...seg, sttStatus: 'completed' } : seg))
      );
    }, 1000);
  }, [activeSegmentId, scheduleTimeout, showToast]);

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
      updateActiveSegment((seg) => ({
        ...seg,
        translationStatus: newStatus,
        ttsStatus: newStatus === 'authorized' ? 'ready' : 'idle',
      }));
      showToast(
        newStatus === 'authorized'
          ? 'Translation authorized for this session preview.'
          : 'Translation marked as needs correction.'
      );
    },
    [updateActiveSegment, showToast]
  );

  const handleRegenerateAudio = useCallback(() => {
    const targetId = activeSegmentId;
    setSegments((prev) =>
      prev.map((seg) => (seg.id === targetId ? { ...seg, ttsStatus: 'generating' } : seg))
    );
    showToast('Simulating TTS regeneration preview (no live AI API called).');
    scheduleTimeout(() => {
      setSegments((prev) =>
        prev.map((seg) => (seg.id === targetId ? { ...seg, ttsStatus: 'ready' } : seg))
      );
      showToast('Sample TTS preview state updated.', 'success');
    }, 1200);
  }, [activeSegmentId, scheduleTimeout, showToast]);

  const handleDubAgain = useCallback(() => {
    if (isDubbing) return;
    const targetId = activeSegmentId;
    setIsDubbing(true);
    setSegments((prev) =>
      prev.map((seg) =>
        seg.id === targetId
          ? { ...seg, status: 'processing', ttsStatus: 'generating' }
          : seg
      )
    );
    showToast('Simulating segment re-dub preview (frontend demo only).');
    scheduleTimeout(() => {
      setSegments((prev) =>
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
  }, [activeSegmentId, isDubbing, scheduleTimeout, showToast]);

  const handleSaveChanges = useCallback(() => {
    if (isSaving) return;
    const targetId = activeSegmentId;
    setIsSaving(true);
    scheduleTimeout(() => {
      setSegments((prev) =>
        prev.map((seg) => (seg.id === targetId ? { ...seg, status: 'completed' } : seg))
      );
      setIsSaving(false);
      setJustSaved(true);
      setHasUnsavedChanges(false);
      setSaveStatusText('Saved in browser session • just now');
      showToast('Saved locally for this session (not persisted to a backend database).', 'success');
    }, 550);
  }, [activeSegmentId, isSaving, scheduleTimeout, showToast]);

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
          hasUnsavedChanges={hasUnsavedChanges}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenSidebar={() => setSidebarOpen(true)}
          onPrevSegment={handlePrevSegment}
          onNextSegment={handleNextSegment}
        />

        <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 px-4 py-4 sm:px-6 sm:py-5">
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
              key={`${activeSegment.id}-tts`}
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
