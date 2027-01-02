'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import {
  MOCK_PROJECTS,
  MOCK_HISTORY,
  DEFAULT_FALLBACK_THUMBNAILS,
  createSampleSegments,
  formatSeconds,
} from '@/lib/demo/mockStudioData';
import { formatFileSize } from '@/lib/validation/videoSource';

const StudioStoreContext = createContext(null);

function makeSlug(prefix) {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

function nowLabel() {
  return 'Just now';
}

// Deterministic mock lookup so demo URLs behave consistently during presentations.
function determineMockExistingDub(normalizedUrl, platform) {
  const lower = (normalizedUrl || '').toLowerCase();
  if (lower.includes('zswdzvtxt7e') || lower.includes('interstellar') || lower.includes('dubbed')) {
    return true;
  }
  if (platform === 'instagram' || platform === 'tiktok' || platform === 'vimeo') {
    return false;
  }
  return false;
}

export function StudioStoreProvider({ children }) {
  const [projects, setProjects] = useState(() =>
    MOCK_PROJECTS.map((project) => ({
      ...project,
      segments: project.segments.map((seg) => ({ ...seg })),
    }))
  );
  const [history, setHistory] = useState(() => MOCK_HISTORY.map((item) => ({ ...item })));
  const objectUrlsRef = useRef(new Set());

  // Clean up any temporary browser Object URLs when the dashboard unmounts.
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const addHistoryEntry = useCallback(({ projectId, projectTitle, action, status }) => {
    const entry = {
      id: makeSlug('hist'),
      projectId,
      projectTitle,
      action,
      status,
      timestamp: `Today, ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 30));
  }, []);

  const getProject = useCallback(
    (projectId) => projects.find((project) => project.id === projectId) || null,
    [projects]
  );

  const createProjectFromUrl = useCallback(
    ({ url, platform, platformLabel, title }) => {
      const id = makeSlug('url');
      const thumbIndex = Math.abs(url.length) % DEFAULT_FALLBACK_THUMBNAILS.length;
      const thumbnail = DEFAULT_FALLBACK_THUMBNAILS[thumbIndex];
      const hasExistingDub = determineMockExistingDub(url, platform);

      const newProject = {
        id,
        title: title || `${platformLabel} Video`,
        type: platform === 'instagram' || platform === 'tiktok' ? 'Short Video' : 'Online Video',
        sourceType: 'url',
        sourceUrl: url,
        platform,
        platformLabel,
        duration: '02:10 (sample)',
        durationSec: 130,
        sourceLanguage: 'English',
        targetLanguage: 'Urdu',
        status: 'Checking',
        hasExistingDub,
        dubWorkflowState: 'searching',
        dubProgress: 0,
        thumbnail,
        videoObjectUrl: null,
        updatedAt: nowLabel(),
        initialSegmentIndex: 1,
        segments: createSampleSegments(title || `${platformLabel} Video`, thumbnail),
      };

      setProjects((prev) => [newProject, ...prev]);
      addHistoryEntry({
        projectId: id,
        projectTitle: newProject.title,
        action: `Added ${platformLabel} link for simulated Urdu dub check`,
        status: 'Searching',
      });
      return id;
    },
    [addHistoryEntry]
  );

  const createProjectFromFile = useCallback(
    ({ file, durationSec, thumbnail, objectUrl }) => {
      const id = makeSlug('upload');
      if (objectUrl) {
        objectUrlsRef.current.add(objectUrl);
      }
      const cleanTitle = (file.name || 'Uploaded Video')
        .replace(/\.(mp4|mov|mkv|webm)$/i, '')
        .replace(/[-_]+/g, ' ')
        .trim();
      const safeTitle = cleanTitle || 'Uploaded Video';
      const fallbackThumb = DEFAULT_FALLBACK_THUMBNAILS[0];
      const resolvedThumb = thumbnail || fallbackThumb;
      const formattedDuration =
        durationSec && Number.isFinite(durationSec) && durationSec > 0
          ? formatSeconds(durationSec)
          : 'Unknown';

      const newProject = {
        id,
        title: safeTitle,
        type: 'Uploaded Video',
        sourceType: 'upload',
        sourceUrl: null,
        fileName: file.name,
        fileSizeLabel: formatFileSize(file.size),
        fileMimeType: file.type || 'video/mp4',
        platform: 'upload',
        platformLabel: 'Uploaded File',
        duration: formattedDuration,
        durationSec: durationSec && durationSec > 0 ? Math.round(durationSec) : 45,
        sourceLanguage: 'English',
        targetLanguage: 'Urdu',
        status: 'Checking',
        hasExistingDub: false,
        dubWorkflowState: 'searching',
        dubProgress: 0,
        thumbnail: resolvedThumb,
        videoObjectUrl: objectUrl || null,
        updatedAt: nowLabel(),
        initialSegmentIndex: 0,
        segments: createSampleSegments(safeTitle, resolvedThumb),
      };

      setProjects((prev) => [newProject, ...prev]);
      addHistoryEntry({
        projectId: id,
        projectTitle: newProject.title,
        action: `Selected local file (${file.name}) for browser preview`,
        status: 'Searching',
      });
      return id;
    },
    [addHistoryEntry]
  );

  const updateProject = useCallback((projectId, patchOrUpdater) => {
    setProjects((prev) =>
      prev.map((project) => {
        if (project.id !== projectId) return project;
        const next =
          typeof patchOrUpdater === 'function' ? patchOrUpdater(project) : { ...project, ...patchOrUpdater };
        return { ...next, updatedAt: nowLabel() };
      })
    );
  }, []);

  const updateProjectSegments = useCallback((projectId, updaterOrSegments) => {
    setProjects((prev) =>
      prev.map((project) => {
        if (project.id !== projectId) return project;
        const nextSegments =
          typeof updaterOrSegments === 'function'
            ? updaterOrSegments(project.segments)
            : updaterOrSegments;
        const completed = nextSegments.filter((s) => s.status === 'completed').length;
        const nextStatus =
          nextSegments.length > 0 && completed === nextSegments.length
            ? 'Completed Preview'
            : completed > 0
              ? 'In Progress'
              : project.status;
        return {
          ...project,
          segments: nextSegments,
          status: nextStatus,
          updatedAt: nowLabel(),
        };
      })
    );
  }, []);

  const value = {
    projects,
    history,
    getProject,
    createProjectFromUrl,
    createProjectFromFile,
    updateProject,
    updateProjectSegments,
    addHistoryEntry,
  };

  return (
    <StudioStoreContext.Provider value={value}>
      {children}
    </StudioStoreContext.Provider>
  );
}

export function useStudioStore() {
  const ctx = useContext(StudioStoreContext);
  if (!ctx) {
    throw new Error('useStudioStore must be used inside StudioStoreProvider');
  }
  return ctx;
}
