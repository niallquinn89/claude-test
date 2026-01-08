// Core types for the Pronunciation Practice Tool

export type UserRole = 'student' | 'teacher' | 'admin';

export type DifficultyLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type SubmissionMode = 'freestyle' | 'task';

export type SubmissionStatus = 'pending' | 'reviewed';

export type Score = 1 | 2 | 3 | 4 | 5;

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  textPrompt: string;
  difficulty: DifficultyLevel;
  category?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AudioFile {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  durationSeconds?: number;
  sizeBytes: number;
  createdAt: Date;
}

export interface Submission {
  id: string;
  studentId: string;
  student?: User;
  mode: SubmissionMode;
  taskId?: string;
  task?: Task;
  freestyleText?: string;
  audioFile: AudioFile;
  status: SubmissionStatus;
  feedback?: Feedback;
  createdAt: Date;
  updatedAt: Date;
}

export interface Feedback {
  id: string;
  submissionId: string;
  teacherId: string;
  teacher?: User;
  score: Score;
  comment?: string;
  correctionAudio?: AudioFile;
  focusAreas?: FocusArea[];
  createdAt: Date;
  updatedAt: Date;
}

export type FocusArea =
  | 'stress'
  | 'vowel'
  | 'consonant'
  | 'rhythm'
  | 'intonation'
  | 'linking'
  | 'other';

export const FOCUS_AREA_LABELS: Record<FocusArea, string> = {
  stress: 'Word Stress',
  vowel: 'Vowel Sound',
  consonant: 'Consonant Sound',
  rhythm: 'Rhythm & Pacing',
  intonation: 'Intonation',
  linking: 'Word Linking',
  other: 'Other',
};

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  A1: 'Beginner (A1)',
  A2: 'Elementary (A2)',
  B1: 'Intermediate (B1)',
  B2: 'Upper Intermediate (B2)',
  C1: 'Advanced (C1)',
};

export const SCORE_LABELS: Record<Score, { label: string; description: string }> = {
  1: { label: 'Needs Work', description: 'Significant pronunciation issues' },
  2: { label: 'Fair', description: 'Multiple areas need improvement' },
  3: { label: 'Good', description: 'Some minor issues to address' },
  4: { label: 'Very Good', description: 'Nearly perfect with small tweaks' },
  5: { label: 'Perfect', description: 'Excellent pronunciation!' },
};

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Form types
export interface CreateSubmissionInput {
  mode: SubmissionMode;
  taskId?: string;
  freestyleText?: string;
  audioFile: File;
}

export interface CreateFeedbackInput {
  submissionId: string;
  score: Score;
  comment?: string;
  correctionAudioFile?: File;
  focusAreas?: FocusArea[];
}

export interface CreateTaskInput {
  title: string;
  textPrompt: string;
  difficulty: DifficultyLevel;
  category?: string;
}
