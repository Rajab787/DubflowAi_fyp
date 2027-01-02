'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import {
  UploadCloud,
  Film,
  X,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import {
  validateVideoFile,
  formatFileSize,
  ACCEPTED_VIDEO_EXTENSIONS,
} from '@/lib/validation/videoSource';
import { formatSeconds } from '@/lib/demo/mockStudioData';

function extractVideoMetadata(objectUrl) {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    let settled = false;

    const finish = (meta) => {
      if (settled) return;
      settled = true;
      video.removeAttribute('src');
      video.load();
      resolve(meta);
    };

    const timeout = setTimeout(() => finish({ durationSec: null, thumbnail: null }), 2200);

    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = objectUrl;

    video.onloadedmetadata = () => {
      const durationSec = Number.isFinite(video.duration) ? video.duration : null;
      try {
        video.currentTime = Math.min(1, durationSec ? durationSec * 0.1 : 0);
      } catch {
        clearTimeout(timeout);
        finish({ durationSec, thumbnail: null });
      }
    };

    video.onseeked = () => {
      clearTimeout(timeout);
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = Math.max(180, Math.round((video.videoHeight / Math.max(1, video.videoWidth)) * 640));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          finish({
            durationSec: Number.isFinite(video.duration) ? video.duration : null,
            thumbnail: canvas.toDataURL('image/jpeg', 0.72),
          });
          return;
        }
      } catch {
        // Fallback when browser cannot draw frame (e.g., unsupported codec such as MKV).
      }
      finish({
        durationSec: Number.isFinite(video.duration) ? video.duration : null,
        thumbnail: null,
      });
    };

    video.onerror = () => {
      clearTimeout(timeout);
      finish({ durationSec: null, thumbnail: null });
    };
  });
}

export default function UploadDropzone({ onContinueWithFile }) {
  const inputRef = useRef(null);
  const previewUrlRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [durationSec, setDurationSec] = useState(null);
  const [isReadingMeta, setIsReadingMeta] = useState(false);
  const [error, setError] = useState(null);
  const handedOffRef = useRef(false);

  const revokeLocalUrl = useCallback(() => {
    if (previewUrlRef.current && !handedOffRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }, []);

  useEffect(() => revokeLocalUrl, [revokeLocalUrl]);

  const handleFilePicked = useCallback(
    async (file) => {
      setError(null);
      const validation = validateVideoFile(file);
      if (!validation.valid) {
        setError(validation.error);
        return;
      }

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
      handedOffRef.current = false;

      const objectUrl = URL.createObjectURL(file);
      previewUrlRef.current = objectUrl;
      setSelectedFile(file);
      setPreviewUrl(objectUrl);
      setThumbnail(null);
      setDurationSec(null);
      setIsReadingMeta(true);

      const meta = await extractVideoMetadata(objectUrl);
      setDurationSec(meta.durationSec);
      setThumbnail(meta.thumbnail);
      setIsReadingMeta(false);
    },
    []
  );

  const handleRemove = () => {
    revokeLocalUrl();
    setSelectedFile(null);
    setPreviewUrl(null);
    setThumbnail(null);
    setDurationSec(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleContinue = () => {
    if (!selectedFile) return;
    handedOffRef.current = true;
    onContinueWithFile({
      file: selectedFile,
      objectUrl: previewUrl,
      thumbnail,
      durationSec,
    });
  };

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept={`${ACCEPTED_VIDEO_EXTENSIONS.join(',')},video/mp4,video/quicktime,video/x-matroska,video/webm`}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFilePicked(file);
        }}
        className="sr-only"
        aria-label="Choose video file"
      />

      {!selectedFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleFilePicked(file);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all duration-200 ${
            isDragging
              ? 'theme-accent-border theme-accent-soft scale-[1.005]'
              : 'theme-border theme-bg-secondary/60 hover:theme-accent-border'
          }`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border theme-border theme-card theme-text-accent theme-shadow">
            <UploadCloud size={26} />
          </div>
          <h3 className="mt-4 text-base font-semibold theme-text-primary">
            Drag &amp; drop your video here
          </h3>
          <p className="mt-1 text-xs theme-text-secondary">
            Accepted formats: MP4, MOV, MKV, WEBM (up to 2 GB demo check)
          </p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#c87552] to-[#a65335] px-5 py-2.5 text-xs font-semibold text-[#fffaf5] shadow-[0_8px_20px_rgba(184,95,61,0.22)] transition-all hover:brightness-105 theme-focus"
          >
            <Film size={14} />
            Browse Files
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border theme-border theme-bg-secondary/55 p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl border theme-border bg-[#191a18] sm:w-44">
              {thumbnail ? (
                <img
                  src={thumbnail}
                  alt={`${selectedFile.name} preview thumbnail`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#c1bbae]">
                  {isReadingMeta ? (
                    <Loader2 size={20} className="animate-spin text-[#e08b63]" />
                  ) : (
                    <Film size={22} />
                  )}
                  <span className="text-[10px]">
                    {isReadingMeta ? 'Reading preview...' : 'Local Video'}
                  </span>
                </div>
              )}
              {durationSec && (
                <span className="absolute bottom-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-[#f4f0e8]">
                  {formatSeconds(durationSec)}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold theme-text-primary">
                    {selectedFile.name}
                  </p>
                  <p className="mt-1 text-xs theme-text-secondary">
                    {formatFileSize(selectedFile.size)}
                    {durationSec ? ` • ${formatSeconds(durationSec)}` : ''}
                    {' • Browser preview only (not uploaded to server)'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRemove}
                  aria-label="Remove selected video"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border theme-border theme-card theme-text-secondary transition-colors hover:theme-danger-text theme-focus"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleContinue}
                  disabled={isReadingMeta}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#c87552] to-[#a65335] px-5 py-2.5 text-xs font-semibold text-[#fffaf5] shadow-[0_8px_20px_rgba(184,95,61,0.22)] transition-all hover:brightness-105 disabled:opacity-60 theme-focus"
                >
                  Upload &amp; Continue
                  <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full border theme-border theme-card px-4 py-2 text-xs font-medium theme-text-primary transition-colors theme-border-hover theme-accent-hover theme-focus"
                >
                  <RefreshCw size={12} />
                  Replace Video
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#c2413b]/35 bg-[#c2413b]/10 px-3.5 py-2.5 text-xs font-medium theme-danger-text"
        >
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
