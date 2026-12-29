'use client';

import { useState, useEffect, useCallback } from 'react';
import VideoPlayer from './VideoPlayer';

/**
 * Pass key={segment.id} from parent so playback state cleanly resets per segment.
 */
export default function VideoComparison({ segment }) {
  const duration = segment.durationSec || 45;
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(Math.min(12, Math.max(0, duration - 1)));
  const [showOriginalSubs, setShowOriginalSubs] = useState(true);
  const [showDubbedSubs, setShowDubbedSubs] = useState(true);
  const [originalAudio, setOriginalAudio] = useState({ volume: 0.8, muted: true });
  const [dubbedAudio, setDubbedAudio] = useState({ volume: 0.9, muted: false });

  // Synchronized preview clock driving both players together (no live video stream).
  useEffect(() => {
    if (!isPlaying) return undefined;

    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 0.1 >= duration) {
          setIsPlaying(false);
          return duration;
        }
        return Number((prev + 0.1).toFixed(1));
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, duration]);

  const handleTogglePlay = useCallback(() => {
    setCurrentTime((prev) => (prev >= duration ? 0 : prev));
    setIsPlaying((prev) => !prev);
  }, [duration]);

  const handleSeek = useCallback(
    (time) => {
      const clamped = Math.max(0, Math.min(duration, time));
      setCurrentTime(clamped);
    },
    [duration]
  );

  return (
    <section aria-label="Video comparison workspace">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <VideoPlayer
          variant="original"
          label="ORIGINAL VIDEO"
          speaker={segment.speaker}
          thumbnail={segment.thumbnail}
          subtitleText={segment.originalText}
          subtitleDir="ltr"
          currentTime={currentTime}
          duration={duration}
          isPlaying={isPlaying}
          volume={originalAudio.volume}
          muted={originalAudio.muted}
          showSubtitles={showOriginalSubs}
          onTogglePlay={handleTogglePlay}
          onSeek={handleSeek}
          onToggleMute={() => setOriginalAudio((prev) => ({ ...prev, muted: !prev.muted }))}
          onVolumeChange={(v) => setOriginalAudio({ volume: v, muted: v === 0 })}
          onToggleSubtitles={() => setShowOriginalSubs((prev) => !prev)}
        />

        <VideoPlayer
          variant="dubbed"
          label="DUBBED VIDEO"
          speaker={`${segment.speaker} • Urdu`}
          thumbnail={segment.thumbnail}
          subtitleText={segment.urduText}
          subtitleDir="rtl"
          currentTime={currentTime}
          duration={duration}
          isPlaying={isPlaying}
          volume={dubbedAudio.volume}
          muted={dubbedAudio.muted}
          showSubtitles={showDubbedSubs}
          onTogglePlay={handleTogglePlay}
          onSeek={handleSeek}
          onToggleMute={() => setDubbedAudio((prev) => ({ ...prev, muted: !prev.muted }))}
          onVolumeChange={(v) => setDubbedAudio({ volume: v, muted: v === 0 })}
          onToggleSubtitles={() => setShowDubbedSubs((prev) => !prev)}
        />
      </div>
    </section>
  );
}
