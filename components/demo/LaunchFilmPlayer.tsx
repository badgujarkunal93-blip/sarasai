'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, VolumeX } from 'lucide-react';

const FILM_SRC = '/saras-launch-film.mp4';
const POSTER_SRC = '/saras-launch-film-poster.jpg';

export function LaunchFilmPlayer({ playRequest = 0 }: { playRequest?: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [soundBlocked, setSoundBlocked] = useState(false);

  // Attempt unmuted autoplay immediately on entry; fall back to muted autoplay
  // and unlock audio on the visitor's first gesture when browsers block sound.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let cancelled = false;
    let cleanupGesture: (() => void) | null = null;

    const unlockSound = (e?: Event) => {
      if (!videoRef.current) return;
      if (e?.target instanceof Node && videoRef.current.parentElement?.contains(e.target)) {
        // Click handler on the player itself unmutes without toggling pause.
        if (cleanupGesture) {
          cleanupGesture();
          cleanupGesture = null;
        }
        return;
      }
      videoRef.current.muted = false;
      videoRef.current.play().catch(() => {});
      setSoundBlocked(false);
      if (cleanupGesture) {
        cleanupGesture();
        cleanupGesture = null;
      }
    };

    const attachGestureUnlock = () => {
      window.addEventListener('pointerdown', unlockSound, { capture: true, once: true });
      window.addEventListener('keydown', unlockSound, { capture: true, once: true });
      cleanupGesture = () => {
        window.removeEventListener('pointerdown', unlockSound, { capture: true });
        window.removeEventListener('keydown', unlockSound, { capture: true });
      };
    };

    v.muted = false;
    v.play()
      .then(() => {
        if (!cancelled) {
          setSoundBlocked(false);
          setPlaying(true);
        }
      })
      .catch(() => {
        if (cancelled || !videoRef.current) return;
        videoRef.current.muted = true;
        setSoundBlocked(true);
        videoRef.current.play().catch(() => {
          if (!cancelled) setPlaying(false);
        });
        attachGestureUnlock();
      });

    return () => {
      cancelled = true;
      if (cleanupGesture) cleanupGesture();
    };
  }, []);

  // Triggered by the hero "Watch launch film with sound" button
  useEffect(() => {
    if (!playRequest) return;
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    v.muted = false;
    setSoundBlocked(false);
    v.play().catch(() => {
      v.muted = true;
      setSoundBlocked(true);
      v.play().catch(() => {});
    });
  }, [playRequest]);

  function handleVideoClick() {
    const v = videoRef.current;
    if (!v) return;
    if (v.muted) {
      v.muted = false;
      setSoundBlocked(false);
      v.play().catch(() => {});
      return;
    }
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }

  return (
    <div
      className="s-demo"
      id="demo"
      role="region"
      aria-label="Saras AI launch film"
    >
      <div className="s-film-screen">
        <video
          ref={videoRef}
          src={FILM_SRC}
          poster={POSTER_SRC}
          autoPlay
          playsInline
          loop
          preload="auto"
          onClick={handleVideoClick}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onVolumeChange={(e) => setSoundBlocked(e.currentTarget.muted)}
        />

        {!playing && (
          <button
            type="button"
            className="s-play"
            aria-label="Play launch film with sound"
            onClick={handleVideoClick}
          >
            <Play fill="currentColor" size={26} />
          </button>
        )}

        {playing && soundBlocked && (
          <button
            type="button"
            className="s-film-sound"
            onClick={handleVideoClick}
            aria-label="Enable sound"
          >
            <VolumeX size={14} />
            Tap for sound
          </button>
        )}
      </div>
    </div>
  );
}
