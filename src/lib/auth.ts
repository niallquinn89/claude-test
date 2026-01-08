/**
 * Authentication Stub
 *
 * This provides mock authentication for development.
 * In production, integrate with BaseLang's existing auth system.
 *
 * Typical integration points:
 * - NextAuth.js with custom provider
 * - Cookie-based session from existing auth
 * - JWT validation middleware
 */

import { cookies } from 'next/headers';
import { db } from './db';
import type { User } from '@/types';

// Mock user IDs for development
const MOCK_USERS = {
  student: 'student-1',
  teacher: 'teacher-1',
};

/**
 * Get current authenticated user from session
 *
 * In production, this would:
 * 1. Read session cookie/JWT
 * 2. Validate against auth service
 * 3. Return user or null
 */
export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const roleOverride = cookieStore.get('dev-role')?.value as 'student' | 'teacher' | undefined;

  // Default to student in development
  const userId = MOCK_USERS[roleOverride || 'student'];

  return db.users.findById(userId);
}

/**
 * Get current user or throw (for protected routes)
 */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}

/**
 * Check if current user has required role
 */
export async function requireRole(role: User['role']): Promise<User> {
  const user = await requireUser();
  if (user.role !== role && user.role !== 'admin') {
    throw new Error('Forbidden');
  }
  return user;
}

/**
 * Check if current user is a teacher
 */
export async function requireTeacher(): Promise<User> {
  return requireRole('teacher');
}

/**
 * Check if current user is a student
 */
export async function requireStudent(): Promise<User> {
  return requireRole('student');
}

/**
 * Production auth integration example:
 *
 * import { getServerSession } from 'next-auth';
 * import { authOptions } from '@/app/api/auth/[...nextauth]/options';
 *
 * export async function getCurrentUser(): Promise<User | null> {
 *   const session = await getServerSession(authOptions);
 *   if (!session?.user?.email) return null;
 *
 *   return db.users.findByEmail(session.user.email);
 * }
 *
 * Or for cookie-based auth:
 *
 * export async function getCurrentUser(): Promise<User | null> {
 *   const cookieStore = cookies();
 *   const sessionToken = cookieStore.get('baselang_session')?.value;
 *   if (!sessionToken) return null;
 *
 *   // Validate with BaseLang auth service
 *   const response = await fetch(`${AUTH_URL}/validate`, {
 *     headers: { Authorization: `Bearer ${sessionToken}` }
 *   });
 *
 *   if (!response.ok) return null;
 *   const { userId } = await response.json();
 *
 *   return db.users.findById(userId);
 * }
 */
