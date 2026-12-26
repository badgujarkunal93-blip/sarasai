'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LessonChoice } from '@/components/notebook/LessonChoice';
import {
  Play,
  NotebookPen,
  Check,
  Menu,
  X,
  ShieldCheck,
  Brain,
  Lightbulb,
  ChevronRight,
  Scissors,
} from 'lucide-react';
import { Brand, Theme } from '@/components/workspace/Tools';
import { LaunchFilmPlayer } from '@/components/demo/LaunchFilmPlayer';
import { WorkflowDiagrams } from '@/components/workflow/WorkflowDiagrams';
import { LetterGlitchBackdrop } from '@/components/bits/LetterGlitchBackdrop';
import { FeatureTour } from './FeatureTour';

export default function Home() {
  const [demo, start] = useState(0);
  const [menu, setMenu] = useState(false);
  return (
    <div className="s-home relative">
      <LetterGlitchBackdrop />
      <header className="relative z-10">
        <div className="s-wrap relative z-10">
          <Brand />
          <nav className={menu ? 'open' : ''} onClick={() => setMenu(false)}>
            <a href="#features">Features</a>
            <a href="#workflow">Workflow &amp; Content</a>
            <a href="#how">How it works</a>
            <Link href="/notebook">Explore lessons</Link>
            <Link className="s-menu" href="/auth">
              Sign in
            </Link>
          </nav>
          <div className="s-actions">
            <Theme />
            <Link href="/auth">Sign in</Link>
            <Link className="s-btn lime" href="/dashboard">
              Open workspace
            </Link>
            <button
              type="button"
              className="s-menu"
              aria-label="Navigation"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <div className="s-wrap relative z-10">
        <div className="s-hero">
          <div>
            <div className="s-kicker">
              <span /> Interactive video lessons
            </div>
            <h1>
              Turn any video
              <br />
              into <em>a lesson.</em>
            </h1>
            <p>
              Start a notebook and add your video. Watch for 2–3 minutes, then pass a quiz to keep going. Ask Saras for help or make a mind map along the way.
            </p>
            <LessonChoice/>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  className="s-try"
                  onClick={() => {
                    document.getElementById('demo')?.scrollIntoView({ block: 'center' });
                    start((n) => n + 1);
                  }}
                >
                  <Play size={14} fill="currentColor" /> Watch launch film with sound{' '}
                  <ChevronRight size={15} />
                </button>
                <Link href="/notebook?kind=video" className="s-try">
                  <Scissors size={14} /> Create a video notebook <ChevronRight size={15} />
                </Link>
              </div>
          </div>
          <div className="s-stage">
            <LaunchFilmPlayer playRequest={demo} />
          </div>
        </div>

        <FeatureTour />

        <section id="workflow" className="s-section">
          <div className="mb-6">
            <span className="s-label">Follow a sample lesson</span>
            <h2 className="mt-2 mb-2">
              How Saras turns <span>sources into study tools.</span>
            </h2>
          </div>
          <WorkflowDiagrams />
        </section>

        <section id="how" className="s-section space-y-6">
          <h2>How it works</h2>
          <div className="s-bento">
            {[
              [
                Lightbulb,
                '01 · Add a lecture',
                'Create a notebook and paste a YouTube link. If captions are unavailable, add a timestamped transcript.',
              ],
              [
                Brain,
                '02 · Watch and recall',
                'The original video pauses for a quiz after each chapter. Retry or replay the chapter before moving on.',
              ],
              [
                Check,
                '03 · Study your doubts',
                'Ask about a chapter, build a mind map or practise with flashcards from your notebook.',
              ],
            ].map(([Icon, title, desc]) => (
              <div key={String(title)}>
                <Icon />
                <h3>{String(title)}</h3>
                <p>{String(desc)}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#111218] bg-[var(--surface)] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="s-label flex items-center gap-1.5">
                <NotebookPen size={16}/> Notebook Studio
              </div>
              <p>Keep each lecture, its checkpoints and your notes in one place.</p>
            </div>
            <Link href="/notebook" className="s-btn lime shrink-0">Create a notebook
            </Link>
          </div>
        </section>

        <footer>
          <ShieldCheck />
          <p>
            Study without a camera. Use ⌘ or Ctrl + K to navigate, and choose a theme in the header. AI
            answers can be inaccurate. Check the sources.
          </p>
          <Link href="/info/about">About &amp; help</Link>
          <Link href="/flow-diagram">Technical overview ↗</Link>
        </footer>
      </div>
    </div>
  );
}
