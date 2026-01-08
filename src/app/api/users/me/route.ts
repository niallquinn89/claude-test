import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user stats based on role
    let stats;
    if (user.role === 'student') {
      stats = await db.stats.getStudentStats(user.id);
    } else if (user.role === 'teacher') {
      stats = await db.stats.getTeacherStats(user.id);
    }

    return NextResponse.json({
      data: {
        user,
        stats,
      },
    });
  } catch (err) {
    console.error('Failed to fetch user:', err);
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}
