'use client';

import { useEffect, useState, useRef } from 'react';
import {
  CheckCircle2,
  Loader2,
  XCircle,
  RotateCcw,
  ArrowLeft,
  AlertTriangle,
} from 'lucide-react';

export const PIPELINE_STAGES = [
  { id: 'prepare', label: 'Preparing Video', durationMs: 800 },
  { id: 'extract', label: 'Extracting Audio', durationMs: 900 },
  { id: 'stt', label: 'Speech to Text', durationMs: 1000 },
  { id: 'translate', label: 'Translating into Urdu', durationMs: 1100 },
  { id: 'tts', label: 'Generating Urdu Voice', durationMs: 1100 },
  { id: 'sync', label: 'Synchronizing Audio', durationMs: 900 },
  { id: 'finalize', label: 'Finalizing Video', durationMs: 800 },
];

export default function DubbingPipelineProgress({
  projectTitle,
  status = 'processing', // 'processing' | 'failed'
  simulateFailure = false,
  onProgressUpdate,
  onComplete,
  onFail,
  onCancel,
  onRetry,
}) {
  const [progress, setProgress] = useState(0);
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const timersRef = useRef([]);
  const onProgressRef = useRef(onProgressUpdate);
  const onCompleteRef = useRef(onComplete);
  const onFailRef = useRef(onFail);

  useEffect(() => {
    onProgressRef.current = onProgressUpdate;
    onCompleteRef.current = onComplete;
    onFailRef.current = onFail;
  }, [onProgressUpdate, onComplete, onFail]);

  useEffect(() => {
    if (status !== 'processing') return undefined;

    const clearAll = () => {
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    };

    const failStageIndex = simulateFailure ? 3 : -1;
    let elapsed = 0;

    PIPELINE_STAGES.forEach((stage, index) => {
      const startTimer = setTimeout(() => {
        setActiveStageIndex(index);
        const startPct = Math.round((index / PIPELINE_STAGES.length) * 100);
        setProgress(startPct);
        onProgressRef.current?.(startPct);
      }, elapsed);
      timersRef.current.push(startTimer);

      elapsed += stage.durationMs;

      if (index === failStageIndex) {
        const failTimer = setTimeout(() => {
          onFailRef.current?.();
        }, elapsed - 200);
        timersRef.current.push(failTimer);
        return;
      }

      if (failStageIndex !== -1 && index > failStageIndex) return;

      const doneTimer = setTimeout(() => {
        const donePct = Math.round(((index + 1) / PIPELINE_STAGES.length) * 100);
        setProgress(donePct);
        onProgressRef.current?.(donePct);
      }, elapsed - 100);
      timersRef.current.push(doneTimer);
    });

    if (failStageIndex === -1) {
      const completeTimer = setTimeout(() => {
        setActiveStageIndex(PIPELINE_STAGES.length);
        setProgress(100);
        onCompleteRef.current?.();
      }, elapsed + 220);
      timersRef.current.push(completeTimer);
    }

    return clearAll;
  }, [status, simulateFailure]);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  if (status === 'failed') {
    return (
      <section
        aria-live="assertive"
        className="rounded-3xl border border-[#c2413b]/35 theme-card p-6 sm:p-8 theme-shadow"
      >
        <div className="flex flex-col items-center py-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#c2413b]/15 theme-danger-text">
            <XCircle size={30} />
          </div>
          <h2 className="mt-4 text-xl font-semibold theme-text-primary">
            Simulated dubbing failed
          </h2>
          <p className="mt-1.5 max-w-md text-sm theme-text-secondary">
            Demo processing stopped during <strong className="theme-text-primary">Translating into Urdu</strong>. No real AI job was executed.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#c87552] to-[#a65335] px-6 py-2.5 text-sm font-semibold text-[#fffaf5] transition-all hover:brightness-105 theme-focus"
            >
              <RotateCcw size={15} />
              Retry Demo Dubbing
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-2 rounded-full border theme-border theme-bg-secondary px-5 py-2.5 text-sm font-medium theme-text-primary transition-colors theme-border-hover theme-focus"
            >
              <ArrowLeft size={15} />
              Back
            </button>
          </div>
        </div>
      </section>
    );
  }

  const currentStage = PIPELINE_STAGES[Math.min(activeStageIndex, PIPELINE_STAGES.length - 1)];

  return (
    <section
      aria-live="polite"
      className="rounded-3xl border theme-border theme-card p-6 sm:p-8 theme-shadow"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr] lg:items-center">
        {/* Circular Percentage Indicator */}
        <div className="flex flex-col items-center justify-center text-center">
          <div className="relative h-36 w-36">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 132 132" aria-hidden="true">
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="10"
              />
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke="var(--primary-accent)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl tabular-nums theme-text-primary">
                {progress}%
              </span>
              <span className="text-[10px] uppercase tracking-widest theme-text-muted">
                Demo
              </span>
            </div>
          </div>

          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border theme-border-subtle theme-bg-secondary px-3 py-1 text-[10px] font-medium theme-text-muted">
            Simulated processing
          </span>
        </div>

        {/* Pipeline Stages */}
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-semibold theme-text-primary sm:text-2xl">
              Your video is being dubbed into Urdu. Please wait...
            </h2>
            <p className="mt-1 text-sm theme-text-secondary">
              {projectTitle} • Currently at <strong className="theme-text-accent">{currentStage.label}</strong>
            </p>
          </div>

          {/* Linear Progress Bar */}
          <div className="h-2.5 w-full overflow-hidden rounded-full theme-bg-secondary">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#c87552] to-[#a65335] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* 7-Stage Stepper Grid */}
          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {PIPELINE_STAGES.map((stage, index) => {
              const isDone = index < activeStageIndex;
              const isActive = index === activeStageIndex;
              return (
                <li
                  key={stage.id}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                    isDone
                      ? 'border-transparent theme-success theme-success-text'
                      : isActive
                        ? 'theme-accent-border theme-accent-soft theme-text-accent'
                        : 'theme-border-subtle theme-bg-secondary/50 theme-text-muted'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 size={15} className="shrink-0" />
                  ) : isActive ? (
                    <Loader2 size={15} className="shrink-0 animate-spin" />
                  ) : (
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border theme-border text-[9px] tabular-nums">
                      {index + 1}
                    </span>
                  )}
                  <span className="truncate">{stage.label}</span>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] theme-text-muted">
              <AlertTriangle size={12} className="theme-text-accent" />
              Frontend demo sequence — no live AI dubbing API is running.
            </p>
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 rounded-full border theme-border theme-bg-secondary px-4 py-1.5 text-xs font-medium theme-text-primary transition-colors theme-border-hover theme-accent-hover theme-focus"
            >
              <ArrowLeft size={13} />
              Cancel
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
