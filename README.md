# Pronunciation Practice Tool

A production-ready internal web app for BaseLang.com where students upload audio recordings and receive structured pronunciation feedback from teachers.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client (Next.js)                         │
├─────────────────────────────────────────────────────────────────┤
│  Student Flow          │              Teacher Flow               │
│  ├── Dashboard         │              ├── Dashboard              │
│  ├── Freestyle Upload  │              └── Review Queue           │
│  ├── Task Practice     │                  └── Review Form        │
│  └── History           │                                         │
├─────────────────────────────────────────────────────────────────┤
│                      API Routes (Next.js)                        │
│  /api/submissions  /api/tasks  /api/feedback  /api/audio        │
├─────────────────────────────────────────────────────────────────┤
│    Database Layer     │           Storage Layer                  │
│    (In-memory/SQL)    │           (Local/S3/GCS)                │
└─────────────────────────────────────────────────────────────────┘
```

## Data Models

### User
- `id`, `email`, `name`, `role` (student/teacher/admin)

### Task (Predefined Exercises)
- `id`, `title`, `textPrompt`, `difficulty` (A1-C1), `category`

### Submission
- `id`, `studentId`, `mode` (freestyle/task), `taskId?`, `freestyleText?`
- `audioFile`, `status` (pending/reviewed)

### Feedback
- `id`, `submissionId`, `teacherId`, `score` (1-5)
- `comment?`, `correctionAudio?`, `focusAreas?`

### AudioFile
- `id`, `url`, `filename`, `mimeType`, `durationSeconds?`, `sizeBytes`

## Core Screens

### Student Screens

1. **Dashboard** (`/student`)
   - Stats: total submissions, pending, average score, perfect scores
   - Quick actions: Freestyle Practice, Task Practice
   - Recent submissions with scores

2. **Freestyle Practice** (`/student/freestyle`)
   - Optional text field for what they're practicing
   - Record or upload audio
   - Preview before submitting

3. **Task Selection** (`/student/tasks`)
   - Tasks grouped by difficulty (A1-C1)
   - Category badges
   - Preview of text prompt

4. **Task Practice** (`/student/tasks/[id]`)
   - Full task prompt displayed
   - Record or upload audio
   - Submit for review

5. **History** (`/student/history`)
   - All past submissions
   - Scores and status
   - Click to view details

6. **Submission Detail** (`/student/history/[id]`)
   - Audio comparison (student vs teacher)
   - Score and feedback
   - Focus areas highlighted

### Teacher Screens

1. **Dashboard** (`/teacher`)
   - Stats: pending reviews, today's reviews, total reviews
   - Quick action to start reviewing
   - Preview of queue

2. **Review Queue** (`/teacher/queue`)
   - All pending submissions ordered by time
   - Student name, task info, difficulty
   - Click to review

3. **Review Form** (`/teacher/queue/[id]`)
   - Student info and submission context
   - Task prompt (if applicable)
   - Student audio player
   - Score selector (1-5)
   - If score < 5:
     - Correction audio recorder/uploader
     - Focus area selector
   - Comment field
   - Submit feedback

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/submissions` | List submissions (filtered by role) |
| POST | `/api/submissions` | Create new submission |
| GET | `/api/submissions/[id]` | Get submission details |
| GET | `/api/tasks` | List all active tasks |
| POST | `/api/tasks` | Create new task (teacher only) |
| POST | `/api/feedback` | Submit feedback for submission |
| GET | `/api/audio/[filename]` | Serve audio file |
| GET | `/api/users/me` | Get current user + stats |

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
npm start
```

Visit `http://localhost:3000` to use the app. The development mode includes a role switcher to test both student and teacher flows.

## Production TODOs

### Critical (Before Launch)

- [ ] **Authentication**: Integrate with BaseLang auth system
  - Replace `src/lib/auth.ts` stub with real session handling
  - Add proper JWT/cookie validation
  - Implement logout functionality

- [ ] **Database**: Replace in-memory store with production database
  - Set up PostgreSQL or MySQL
  - Use Prisma ORM for type-safe queries
  - Add proper indexes for performance
  - Implement connection pooling

- [ ] **Storage**: Configure cloud storage for audio files
  - Set up S3/GCS/R2 bucket
  - Implement presigned URLs for secure uploads
  - Add CDN for audio delivery
  - Configure CORS properly

- [ ] **File Validation**: Enhanced audio validation
  - Verify audio integrity on upload
  - Extract and store duration metadata
  - Add virus/malware scanning

### Security

- [ ] Rate limiting on API endpoints
- [ ] Input sanitization and validation (Zod schemas)
- [ ] CSRF protection
- [ ] Audit logging for teacher actions
- [ ] Content Security Policy headers

### Performance

- [ ] Add caching layer (Redis) for frequently accessed data
- [ ] Implement pagination with cursor-based navigation
- [ ] Add loading skeletons for better perceived performance
- [ ] Optimize audio file sizes (compression)
- [ ] Consider audio transcoding for consistent playback

### Features (Nice to Have)

- [ ] Push notifications for students when feedback is ready
- [ ] Email notifications option
- [ ] Bulk task import (CSV/spreadsheet)
- [ ] Teacher assignment system (specific teachers for specific students)
- [ ] Analytics dashboard for admins
- [ ] Progress tracking over time (graphs)
- [ ] Comparison with previous attempts
- [ ] Audio bookmarking (mark specific timestamps for feedback)
- [ ] Mobile app (React Native)

### DevOps

- [ ] Set up CI/CD pipeline
- [ ] Add error monitoring (Sentry)
- [ ] Add application metrics (DataDog/NewRelic)
- [ ] Set up staging environment
- [ ] Configure proper logging
- [ ] Add health check endpoints
- [ ] Database backup strategy

### Testing

- [ ] Unit tests for utility functions
- [ ] Integration tests for API routes
- [ ] E2E tests for critical flows (Playwright)
- [ ] Accessibility testing (a11y)

## UX Recommendations

1. **For Teachers**:
   - Add keyboard shortcuts for quick scoring
   - Consider auto-play next submission after submitting feedback
   - Add "quick feedback" templates for common issues

2. **For Students**:
   - Add audio waveform visualization during recording
   - Show real-time recording duration
   - Allow practice attempts before final submission

3. **General**:
   - Add dark mode support
   - Implement proper loading states everywhere
   - Add empty state illustrations
   - Consider adding a "help" or "tutorial" flow for new users

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Audio**: WaveSurfer.js for waveform visualization
- **Database**: Abstracted (in-memory for dev, Prisma for prod)
- **Storage**: Abstracted (local for dev, S3/GCS for prod)

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── student/           # Student pages
│   ├── teacher/           # Teacher pages
│   └── auth/              # Auth pages (stub)
├── components/
│   ├── ui/                # Generic UI components
│   ├── audio/             # Audio-specific components
│   ├── forms/             # Form components
│   └── layout/            # Layout components
├── lib/
│   ├── db.ts              # Database abstraction
│   ├── storage.ts         # Storage abstraction
│   ├── auth.ts            # Auth utilities
│   └── utils.ts           # General utilities
├── hooks/                  # Custom React hooks
└── types/                  # TypeScript types
```

## License

Internal use only - BaseLang.com
