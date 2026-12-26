# Saras AI

[Open Saras AI](https://sarasai.vercel.app) · [Notebook Studio](https://sarasai.vercel.app/notebook) · [Study dashboard](https://sarasai.vercel.app/dashboard) · [Alternate deployment](https://saras-ai-tan.vercel.app)

Turn a YouTube lesson into chapters, quizzes and review material. Start at `/` to watch the launch film, or open `/dashboard` to resume studying. Press Ctrl/⌘ + K to search for lessons, notebooks, cards and tools.

| Route | What you can do |
| --- | --- |
| /dashboard | Review your study plan, open the tutor and run a camera-free timer |
| /notebook | Add source text, PDFs or video captions, ask questions and export Markdown |
| /mistakes | Review missed checkpoints and schedule another attempt |
| /roadmap | Choose a concept, skill level, target date and daily study time |
| /lab | Run JavaScript exercises locally with Monaco and QuickJS |
| /exam | Import a text syllabus and plan revision |
| /fy | Open the previous campus dashboard |

See the [changelog and limitations](CHANGELOG.md) and [setup and deployment guide](docs/DEPLOYMENT.md). Guest data is tied to a seven-day browser session. Use an account for repeat access across devices.

## Try the study workspace

1. From the dashboard, open **Notebook Studio**. Enter a title and paste a YouTube URL or try the sample neural networks lecture. Confirm the lesson. If captions are unavailable, paste timestamped transcript lines.
2. Play the original video. The chapter slider stays within the active interval. Pass every question to continue. Use **Ask about this part** or **Map this part** for help grounded in that chapter.
3. On **Roadmap**, open the JavaScript demo path to try three working examples. Run tests in the lab to compare actual and expected values. Pin an idea on either page to see it on both. Pins are scoped to the learner in this browser tab. Closing the tab clears them.
4. Run the optional live browser check with `LIVE_YOUTUBE=https://youtu.be/aircAruvnKk npx playwright test tests/youtube-live.spec.ts`. It needs working YouTube access and captions. Set `WATCH_FULL_CHAPTER=1` to watch without seeking. For a short playback and grading check, use `LIVE_YOUTUBE=https://youtu.be/jNQXAC9IVRw` with the included timestamped notes. Set `CHECK_YOUTUBE_FALLBACK=1` only when reproducing an embed error after playback starts. This checks the external link and quiz recovery, and fails if the embed plays normally.

### Optional local tutor

Run Ollama on the same machine as Next.js. Download the models once with `ollama pull gemma4:e2b` and `ollama pull llama3.2:1b`. Add these lines to your local `.env.local` and restart the dev server.

```dotenv
SARAS_OLLAMA_MODEL=gemma4:e2b
SARAS_OLLAMA_CHAT_MODEL=llama3.2:1b
```

The first model handles notebook chat, summaries, practice questions and maps. The optional second model handles the general tutor. With local chat selected, a failed request does not forward chat evidence to a cloud model. Notebook search remains available. Video imports still contact YouTube and other features keep their existing provider settings. Leave these variables unset on Vercel. Checkpoint timing and grading run independently of Ollama.

## ⚡ Core Features

- 🏛️ **Admin & Mentor Control Center (`/admin`)**:
  - **7-Tab Unified Command Center**:
    - **Live Proctor & Flag Audit**: Real-time stream of webcam flags (`NO_FACE`, `TAB_SWITCH`, `SPEED_TAMPER`), review status toggles, and student integrity scores.
    - **People & RBAC Manager**: Searchable roster table, invite modal, role assignment (`admin` | `mentor` | `student`), and account status toggles (`active` | `suspended`).
    - **Rooms & Cohorts**: Auto-generated 6-char codes (`VTX-XXXX`), copy-code button, and member roster management.
    - **Universal Content & File Asset Explorer**: Registry for videos, PDFs, and assignments with drag-and-drop upload, size/mime verification, and public URL copying.
    - **AI Curriculum Splitter**: Powered by the official Google Gen AI SDK (`@google/genai`) with Groq fallback. Automatically splits timelines into ~3-minute logical segments and synthesizes grounded 4-option checkpoint MCQs with an editable preview UI before publishing.
    - **Security & Action Audit Trail**: Database-backed event log of administrative operations (`CREATE_ROOM`, `UPDATE_ROLE`, `RESOLVE_DOUBT`, `UPLOAD_FILE`).

- 💬 **Discord-Inspired Digital Campus & Community (`CampusShell`)**:
  - **Persistent 4-Column Navigation**: Workspace Icon Rail $\rightarrow$ Channel/Room Sidebar $\rightarrow$ Main Viewport $\rightarrow$ Collapsible Contextual Right Inspector.
  - **Realtime Text Channels (`#announcements`, `#general-chat`, `#showcase-and-projects`)**: Rich message composer with file attachment uploads (`/api/upload`), role badges (`[Admin]`, `[Mentor]`, `[Student]`), emoji reactions, and message pinning.
  - **Dedicated Doubt Desk (`/room/[code]/doubts`)**: Timestamped video questions (`@mm:ss`), automated Gemini AI pedagogical explanations, community discussion, and mentor resolution stamps.
  - **Global ⌘K Search & Notifications**: Modal search across rooms, channels, modules, doubts, and resources, with a live notification bell dropdown.

- 🧠 **NotebookLM-Inspired AI Study Spaces (`/room/[code]/study`)**:
  - **Multi-Source Ingestion**: Upload text files or add notes. Use /notebook for PDFs and YouTube captions.
  - **Source questions** use ranked passages and check excerpts against the original source. Verify generated explanations.
  - **Citation Verification Modal**: Inspect exact excerpt quotes and section references directly in the chat.
  - **Study Notes Studio**: Capture formulas, derivations, and study guides with quick prompt synthesizers.

- 🎓 **Student Proctored Learning Workspace (`/learn/[moduleId]`)**:
  - **70/30 Split Layout**:
    - **70% Locked Video Player**: Native controls stripped. Seeking forward beyond verified watch progress is intercepted and snapped back (`SEEK_ATTEMPT`). Playback rate is hard-locked to `1.0x` (`SPEED_TAMPER`). Non-interactive segment markers on the timeline.
    - **30% MediaPipe Webcam Proctoring**: Runs `@mediapipe/tasks-vision` `FaceDetector` at 500ms intervals. Pauses playback immediately if no face is detected for >1.5s (`NO_FACE`) and alerts on multiple faces (`MULTIPLE_FACES`).
  - **Anti-Cheat & No-AI Lockdown**: Monitors `visibilitychange`, window `blur`, `copy`, and `paste` events. AI helper drawer is hard-disabled during checkpoint quizzes.
  - **30-Second Checkpoint Quizzes**: Automatic pause at segment boundaries with a 30s countdown MCQ evaluated server-side.
  - **Micro-Rewind Penalty**: Wrong answers or expired timers rewind video to segment `start_sec`, requiring students to re-watch before retrying.
  - **Hands-On Assignment Gate**: Unlocks upon completing all video segments and quizzes. Records server timestamps and calculates late status.

- 🏆 **Completionist Leaderboard (`/leaderboard` & `/room/[code]/leaderboard`)**:
  - Ranked primarily by **completed modules + assignments (`completed_count DESC`)**.
  - **Earliest completion timestamp (`latest_completion_at ASC`)** acts as the primary tiebreaker so fastest completers rank top.
  - **Integrity Gate**: Students exceeding 3 violation flags are marked `"Under Review"` and lose speed-rank priority until reviewed by a mentor.
  - Quiz points serve as secondary tiebreaker.

- 📚 **Resource Library & Doubt Forum (`/resources`, `/community`)**:
  - Filterable library of starter repositories, PyTorch templates, and documentation.
  - Timestamped doubt discussions (e.g. `@03:45`) with mentor resolution toggles.

---

## Design system

The landing page and student workspace use lime, cream and ink with Space Grotesk, Inter and JetBrains Mono. Shared styles live in app/workspace.css. The campus modules retain their earlier yellow and brown styling.

## 🛠️ Tech Stack & Packages

- **Framework**: Next.js 14 (App Router, TypeScript)
- **Styling**: Tailwind CSS + High-Contrast Neo-Brutalism Design Tokens
- **Icons**: Lucide React
- **Database & Persistence**:
  - Zero-config local development: SQLite with [Prisma ORM](https://www.prisma.io/)
  - PostgreSQL builds use the generated Prisma schema described in docs/DEPLOYMENT.md.
- **Client-Side Computer Vision**: `@mediapipe/tasks-vision` (BlazeFace Short-Range model running at 500ms)
- **AI Intelligence & Quiz Engine**: `@google/genai` (Official Google Gen AI SDK) with Groq Cloud fallback
- **Authentication & Security**: HMAC-signed HTTP-only cookie sessions with server-authoritative role verification

---

## 🚀 Quick Start Guide

For a fresh checkout, run `npm ci` and copy .env.example to .env. Set PROCTOR_SECRET and ADMIN_PASSWORD to distinct random secrets. Leave DATABASE_URL set to `file:./dev.db` for SQLite. See [deployment instructions](docs/DEPLOYMENT.md) for existing databases or PostgreSQL.

```bash
npx prisma db push
npm run dev
```

Open [the landing page](http://localhost:3000/). Demo seeding is optional.

## 🌐 Routes Map

| Route | Role | Description |
|---|---|---|
| `/room/[code]` | Student / Mentor | Discord-inspired digital campus overview & syllabus |
| `/room/[code]/chat` | Student / Mentor | Text channels (`#announcements`, `#general-chat`) |
| `/room/[code]/doubts` | Student / Mentor | Structured Doubt Desk with AI tutoring & mentor resolutions |
| `/room/[code]/study` | Student / Mentor | NotebookLM AI Study Spaces with grounded source citations |
| `/room/[code]/modules` | Student / Mentor | Proctored video modules with progress checkpoints |
| `/room/[code]/assignments` | Student / Mentor | Practical assignment tasks, deadlines, and GitHub URL submissions |
| `/learn/[moduleId]` | Student | 70/30 split proctored video player & MediaPipe webcam |
| `/leaderboard` | Public/Student | Completionist leaderboard with integrity gate |
| `/resources` | Student | Repositories, documentation, and starter assets |
| `/admin/login` | Admin | Mentor sign-in |
| `/admin` | Admin | Unified Control Center (Monitor, People, Rooms, Content, AI, Logs) |

---

## 📜 Technical Documentation
- [Testing & Verification Report](docs/TESTING_REPORT.md)
- [Architecture Audit](docs/ARCHITECTURE_AUDIT.md)
- [Technical Architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [AI Video Pipeline](docs/AI_VIDEO_PIPELINE.md)
- [Security & Anti-Cheat Specifications](docs/SECURITY.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
