/**
 * Database Abstraction Layer
 *
 * This is an in-memory database for development.
 * In production, replace with PostgreSQL, MySQL, or your preferred database.
 *
 * The interface is designed to be easily swappable with a real ORM like Prisma.
 */

import { v4 as uuid } from 'uuid';
import type {
  User,
  Task,
  Submission,
  Feedback,
  AudioFile,
  DifficultyLevel,
} from '@/types';

// In-memory storage (replace with real database in production)
const users: Map<string, User> = new Map();
const tasks: Map<string, Task> = new Map();
const submissions: Map<string, Submission> = new Map();
const feedbacks: Map<string, Feedback> = new Map();
const audioFiles: Map<string, AudioFile> = new Map();

// Seed some initial data
function seedData() {
  // Demo users
  const teacher: User = {
    id: 'teacher-1',
    email: 'maria@baselang.com',
    name: 'Maria Garcia',
    role: 'teacher',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const student: User = {
    id: 'student-1',
    email: 'john@example.com',
    name: 'John Smith',
    role: 'student',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  users.set(teacher.id, teacher);
  users.set(student.id, student);

  // Demo tasks
  const sampleTasks: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[] = [
    {
      title: 'Greetings and Introductions',
      textPrompt: 'Hola, me llamo Juan. Mucho gusto en conocerte.',
      difficulty: 'A1',
      category: 'Basics',
      isActive: true,
    },
    {
      title: 'Ordering at a Restaurant',
      textPrompt: 'Me gustaría pedir una ensalada y un vaso de agua, por favor.',
      difficulty: 'A2',
      category: 'Daily Life',
      isActive: true,
    },
    {
      title: 'Describing Your Day',
      textPrompt: 'Hoy me desperté temprano, desayuné con mi familia y fui al trabajo en autobús.',
      difficulty: 'B1',
      category: 'Daily Life',
      isActive: true,
    },
    {
      title: 'Giving Directions',
      textPrompt: 'Para llegar al museo, sigue recto dos cuadras, luego gira a la izquierda en la esquina.',
      difficulty: 'B1',
      category: 'Travel',
      isActive: true,
    },
    {
      title: 'Expressing Opinions',
      textPrompt: 'En mi opinión, es importante que los jóvenes aprendan más de un idioma para tener mejores oportunidades.',
      difficulty: 'B2',
      category: 'Opinion',
      isActive: true,
    },
    {
      title: 'Subjunctive Practice',
      textPrompt: 'Espero que hayas tenido un buen viaje y que te hayas divertido mucho durante tus vacaciones.',
      difficulty: 'C1',
      category: 'Grammar',
      isActive: true,
    },
  ];

  sampleTasks.forEach((t) => {
    const task: Task = {
      ...t,
      id: uuid(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    tasks.set(task.id, task);
  });
}

// Initialize with seed data
seedData();

// User operations
export const db = {
  users: {
    findById: async (id: string): Promise<User | null> => {
      return users.get(id) || null;
    },
    findByEmail: async (email: string): Promise<User | null> => {
      return Array.from(users.values()).find((u) => u.email === email) || null;
    },
    findAll: async (): Promise<User[]> => {
      return Array.from(users.values());
    },
    findByRole: async (role: User['role']): Promise<User[]> => {
      return Array.from(users.values()).filter((u) => u.role === role);
    },
    create: async (data: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> => {
      const user: User = {
        ...data,
        id: uuid(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      users.set(user.id, user);
      return user;
    },
  },

  tasks: {
    findById: async (id: string): Promise<Task | null> => {
      return tasks.get(id) || null;
    },
    findAll: async (activeOnly = true): Promise<Task[]> => {
      const all = Array.from(tasks.values());
      return activeOnly ? all.filter((t) => t.isActive) : all;
    },
    findByDifficulty: async (difficulty: DifficultyLevel): Promise<Task[]> => {
      return Array.from(tasks.values()).filter(
        (t) => t.difficulty === difficulty && t.isActive
      );
    },
    create: async (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> => {
      const task: Task = {
        ...data,
        id: uuid(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      tasks.set(task.id, task);
      return task;
    },
    update: async (id: string, data: Partial<Task>): Promise<Task | null> => {
      const task = tasks.get(id);
      if (!task) return null;
      const updated = { ...task, ...data, updatedAt: new Date() };
      tasks.set(id, updated);
      return updated;
    },
  },

  submissions: {
    findById: async (id: string): Promise<Submission | null> => {
      const submission = submissions.get(id);
      if (!submission) return null;

      // Populate relations
      const student = users.get(submission.studentId);
      const task = submission.taskId ? tasks.get(submission.taskId) : undefined;
      const feedback = Array.from(feedbacks.values()).find(
        (f) => f.submissionId === id
      );

      return {
        ...submission,
        student: student || undefined,
        task,
        feedback,
      };
    },
    findByStudent: async (
      studentId: string,
      options?: { status?: Submission['status']; limit?: number }
    ): Promise<Submission[]> => {
      let result = Array.from(submissions.values())
        .filter((s) => s.studentId === studentId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      if (options?.status) {
        result = result.filter((s) => s.status === options.status);
      }

      if (options?.limit) {
        result = result.slice(0, options.limit);
      }

      // Populate relations
      return result.map((s) => ({
        ...s,
        student: users.get(s.studentId),
        task: s.taskId ? tasks.get(s.taskId) : undefined,
        feedback: Array.from(feedbacks.values()).find(
          (f) => f.submissionId === s.id
        ),
      }));
    },
    findPending: async (limit = 20): Promise<Submission[]> => {
      const pending = Array.from(submissions.values())
        .filter((s) => s.status === 'pending')
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
        .slice(0, limit);

      return pending.map((s) => ({
        ...s,
        student: users.get(s.studentId),
        task: s.taskId ? tasks.get(s.taskId) : undefined,
      }));
    },
    create: async (
      data: Omit<Submission, 'id' | 'createdAt' | 'updatedAt' | 'status'>
    ): Promise<Submission> => {
      const submission: Submission = {
        ...data,
        id: uuid(),
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      submissions.set(submission.id, submission);
      return submission;
    },
    update: async (id: string, data: Partial<Submission>): Promise<Submission | null> => {
      const submission = submissions.get(id);
      if (!submission) return null;
      const updated = { ...submission, ...data, updatedAt: new Date() };
      submissions.set(id, updated);
      return updated;
    },
    count: async (options?: { studentId?: string; status?: Submission['status'] }): Promise<number> => {
      let count = 0;
      for (const s of submissions.values()) {
        if (options?.studentId && s.studentId !== options.studentId) continue;
        if (options?.status && s.status !== options.status) continue;
        count++;
      }
      return count;
    },
  },

  feedback: {
    findById: async (id: string): Promise<Feedback | null> => {
      const feedback = feedbacks.get(id);
      if (!feedback) return null;
      return {
        ...feedback,
        teacher: users.get(feedback.teacherId),
      };
    },
    findBySubmission: async (submissionId: string): Promise<Feedback | null> => {
      const feedback = Array.from(feedbacks.values()).find(
        (f) => f.submissionId === submissionId
      );
      if (!feedback) return null;
      return {
        ...feedback,
        teacher: users.get(feedback.teacherId),
      };
    },
    findByTeacher: async (teacherId: string, limit = 20): Promise<Feedback[]> => {
      return Array.from(feedbacks.values())
        .filter((f) => f.teacherId === teacherId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, limit)
        .map((f) => ({
          ...f,
          teacher: users.get(f.teacherId),
        }));
    },
    create: async (
      data: Omit<Feedback, 'id' | 'createdAt' | 'updatedAt'>
    ): Promise<Feedback> => {
      const feedback: Feedback = {
        ...data,
        id: uuid(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      feedbacks.set(feedback.id, feedback);

      // Update submission status
      const submission = submissions.get(data.submissionId);
      if (submission) {
        submissions.set(submission.id, {
          ...submission,
          status: 'reviewed',
          updatedAt: new Date(),
        });
      }

      return feedback;
    },
  },

  audioFiles: {
    findById: async (id: string): Promise<AudioFile | null> => {
      return audioFiles.get(id) || null;
    },
    create: async (data: Omit<AudioFile, 'id' | 'createdAt'>): Promise<AudioFile> => {
      const audioFile: AudioFile = {
        ...data,
        id: uuid(),
        createdAt: new Date(),
      };
      audioFiles.set(audioFile.id, audioFile);
      return audioFile;
    },
  },

  // Stats for dashboards
  stats: {
    getStudentStats: async (studentId: string) => {
      const studentSubmissions = Array.from(submissions.values()).filter(
        (s) => s.studentId === studentId
      );
      const reviewed = studentSubmissions.filter((s) => s.status === 'reviewed');
      const studentFeedback = reviewed
        .map((s) => Array.from(feedbacks.values()).find((f) => f.submissionId === s.id))
        .filter(Boolean) as Feedback[];

      const avgScore =
        studentFeedback.length > 0
          ? studentFeedback.reduce((sum, f) => sum + f.score, 0) / studentFeedback.length
          : 0;

      const perfectCount = studentFeedback.filter((f) => f.score === 5).length;

      return {
        totalSubmissions: studentSubmissions.length,
        reviewedCount: reviewed.length,
        pendingCount: studentSubmissions.length - reviewed.length,
        averageScore: Math.round(avgScore * 10) / 10,
        perfectCount,
      };
    },
    getTeacherStats: async (teacherId: string) => {
      const teacherFeedback = Array.from(feedbacks.values()).filter(
        (f) => f.teacherId === teacherId
      );
      const pendingCount = await db.submissions.count({ status: 'pending' });

      return {
        reviewedCount: teacherFeedback.length,
        pendingInQueue: pendingCount,
        todayReviewed: teacherFeedback.filter(
          (f) =>
            f.createdAt.toDateString() === new Date().toDateString()
        ).length,
      };
    },
  },
};
