'use client';

import { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play, Volume2, VolumeX } from 'lucide-react';

const FILM_SRC = '/saras-launch-film.mp4';
const POSTER_SRC = '/saras-launch-film-poster.jpg';

function fmtTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function LaunchFilmPlayer({ playRequest = 0 }: { playRequest?: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(38.5);
  const [startedByUser, setStartedByUser] = useState(false);

  // Respect prefers-reduced-motion: autoplay muted only when motion is allowed
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    v.muted = true;
    const p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => setPlaying(false));
    }
  }, []);

  // Triggered by the hero "Watch launch film with sound" button
  useEffect(() => {
    if (!playRequest) return;
    const v = videoRef.current;
    if (!v) return;
    setStartedByUser(true);
    v.currentTime = 0;
    v.muted = false;
    setMuted(false);
    const p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        v.muted = true;
        setMuted(true);
        v.play().catch(() => {});
      });
    }
  }, [playRequest]);

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    setStartedByUser(true);
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }

  function enableSoundAndRestart() {
    const v = videoRef.current;
    if (!v) return;
    setStartedByUser(true);
    v.currentTime = 0;
    v.muted = false;
    setMuted(false);
    v.play().catch(() => {});
  }

  function toggleMute() {
    const v = videoRef.current;
    if (!v) return;
    const next = !v.muted;
    v.muted = next;
    setMuted(next);
    if (!next && v.paused) {
      v.play().catch(() => {});
    }
  }

  function onSeek(val: number) {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = val;
    setTime(val);
  }

  function toggleFullscreen() {
    const el = frameRef.current ?? videoRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  }

  return (
    <div
      className="s-demo"
      id="demo"
      ref={frameRef}
      role="region"
      aria-label="Saras AI launch film"
    >
      <div className="s-bar">
        <span className="s-lights">
          <i />
          <i />
          <i />
        </span>
        <span className="truncate">Saras AI &middot; Launch film</span>
        <span className="s-sample">0:38</span>
      </div>

      <div className="s-film-screen">
        <video
          ref={videoRef}
          src={FILM_SRC}
          poster={POSTER_SRC}
          playsInline
          loop
          muted={muted}
          preload="metadata"
          onClick={togglePlay}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
              setDuration(e.currentTarget.duration);
            }
          }}
        />

        {!playing && (
          <button
            type="button"
            className="s-play"
            aria-label="Play launch film"
            onClick={togglePlay}
          >
            <Play fill="currentColor" size={26} />
          </button>
        )}

        {playing && muted && !startedByUser && (
          <button
            type="button"
            className="s-film-sound"
            onClick={enableSoundAndRestart}
            aria-label="Watch launch film from start with sound"
          >
            <VolumeX size={14} />
            Watch with sound
          </button>
        )}
      </div>

      <div className="s-film-bar">
        <button
          type="button"
          className="s-film-btn"
          aria-label={playing ? 'Pause film' : 'Play film'}
          onClick={togglePlay}
        >
          {playing ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
        </button>

        <input
          aria-label="Seek launch film"
          type="range"
          min={0}
          max={duration}
          step={0.1}
          value={Math.min(time, duration)}
          onChange={(e) => onSeek(Number(e.target.value))}
        />

        <span className="s-film-time">
          {fmtTime(time)} / {fmtTime(duration)}
        </span>

        <button
          type="button"
          className={'s-film-btn ' + (muted ? 'lime' : '')}
          aria-label={muted ? 'Unmute film' : 'Mute film'}
          onClick={toggleMute}
        >
          {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>

        <button
          type="button"
          className="s-film-btn"
          aria-label="Fullscreen"
          onClick={toggleFullscreen}
        >
          <Maximize2 size={14} />
        </button>
      </div>

      <div className="s-film-credit">
        Music: &ldquo;Inspired&rdquo; Kevin MacLeod (incompetech.com) &middot;{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
          CC BY 4.0
        </a>
      </div>
    </div>
  );
}
