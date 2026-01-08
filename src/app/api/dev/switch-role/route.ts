import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

/**
 * Development endpoint to switch between student/teacher roles
 * This should be disabled in production
 */
export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 });
  }

  const { role } = await request.json();

  if (!['student', 'teacher'].includes(role)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
  }

  const cookieStore = await cookies();
  cookieStore.set('dev-role', role, { path: '/' });

  return NextResponse.json({ success: true, role });
}
