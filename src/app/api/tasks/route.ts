import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import type { DifficultyLevel } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const difficulty = searchParams.get('difficulty') as DifficultyLevel | null;

    let tasks;
    if (difficulty) {
      tasks = await db.tasks.findByDifficulty(difficulty);
    } else {
      tasks = await db.tasks.findAll(true);
    }

    return NextResponse.json({ data: tasks });
  } catch (err) {
    console.error('Failed to fetch tasks:', err);
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'teacher') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, textPrompt, difficulty, category } = body;

    if (!title || !textPrompt || !difficulty) {
      return NextResponse.json(
        { error: 'Title, text prompt, and difficulty are required' },
        { status: 400 }
      );
    }

    const task = await db.tasks.create({
      title,
      textPrompt,
      difficulty,
      category: category || undefined,
      isActive: true,
    });

    return NextResponse.json({ data: task }, { status: 201 });
  } catch (err) {
    console.error('Failed to create task:', err);
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    );
  }
}
