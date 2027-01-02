'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Link2, UploadCloud, Sparkles } from 'lucide-react';
import VideoUrlForm from './VideoUrlForm';
import UploadDropzone from './UploadDropzone';
import { useStudioStore } from '@/lib/context/StudioStoreContext';

const TABS = [
  { id: 'url', label: 'Enter Video Link', icon: Link2 },
  { id: 'upload', label: 'Upload Video', icon: UploadCloud },
];

export default function VideoIntakePanel({ compact = false }) {
  const router = useRouter();
  const { createProjectFromUrl, createProjectFromFile } = useStudioStore();
  const [activeTab, setActiveTab] = useState('url');

  const handleValidUrl = (meta) => {
    const projectId = createProjectFromUrl(meta);
    router.push(`/dashboard/projects/${projectId}`);
  };

  const handleFileContinue = (filePayload) => {
    const projectId = createProjectFromFile(filePayload);
    router.push(`/dashboard/projects/${projectId}`);
  };

  return (
    <section
      id="video-intake"
      aria-labelledby="video-intake-heading"
      className={`relative overflow-hidden rounded-3xl border theme-border theme-card theme-shadow ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      }`}
    >
      {/* Subtle warm studio corner glow matching DubFlow AI landing aesthetic */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(184,95,61,0.09),_transparent_42%),radial-gradient(circle_at_bottom_left,_rgba(167,161,143,0.09),_transparent_46%)]" />

      <div className="relative">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border theme-border-subtle theme-accent-soft px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] theme-text-accent">
              <Sparkles size={12} />
              Urdu Dubbing Studio
            </span>
            <h2
              id="video-intake-heading"
              className={`mt-3 font-display tracking-tight theme-text-primary ${
                compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
              }`}
            >
              Turn Any Video into Urdu
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm theme-text-secondary">
              Upload your video or paste a link to start your Urdu dubbing journey.
            </p>
          </div>

          {/* Elegant Tab Switcher */}
          <div
            role="tablist"
            aria-label="Video input method"
            className="inline-flex w-full rounded-full border theme-border theme-bg-secondary p-1 sm:w-auto"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:flex-none sm:px-5 theme-focus ${
                    isActive
                      ? 'text-[#fffaf5]'
                      : 'theme-text-secondary hover:theme-text-primary'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="intake-active-tab"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#c87552] to-[#a65335] shadow-sm"
                    />
                  )}
                  <Icon size={14} className="relative" />
                  <span className="relative">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          {activeTab === 'url' ? (
            <VideoUrlForm onSubmitValidUrl={handleValidUrl} />
          ) : (
            <UploadDropzone onContinueWithFile={handleFileContinue} />
          )}
        </div>
      </div>
    </section>
  );
}
