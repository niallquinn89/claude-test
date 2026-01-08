import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { uploadAudio } from '@/lib/storage';
import { getCurrentUser } from '@/lib/auth';
import type { SubmissionMode } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as 'pending' | 'reviewed' | null;
    const limit = parseInt(searchParams.get('limit') || '20');

    let submissions;

    if (user.role === 'teacher') {
      // Teachers see pending submissions queue
      submissions = status === 'pending'
        ? await db.submissions.findPending(limit)
        : await db.submissions.findPending(limit);
    } else {
      // Students see their own submissions
      submissions = await db.submissions.findByStudent(user.id, {
        status: status || undefined,
        limit,
      });
    }

    return NextResponse.json({ data: submissions });
  } catch (err) {
    console.error('Failed to fetch submissions:', err);
    return NextResponse.json(
      { error: 'Failed to fetch submissions' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const mode = formData.get('mode') as SubmissionMode;
    const taskId = formData.get('taskId') as string | null;
    const freestyleText = formData.get('freestyleText') as string | null;
    const audioFile = formData.get('audio') as File | null;

    // Validation
    if (!mode || !['freestyle', 'task'].includes(mode)) {
      return NextResponse.json(
        { error: 'Invalid submission mode' },
        { status: 400 }
      );
    }

    if (mode === 'task' && !taskId) {
      return NextResponse.json(
        { error: 'Task ID required for task mode' },
        { status: 400 }
      );
    }

    if (!audioFile) {
      return NextResponse.json(
        { error: 'Audio file required' },
        { status: 400 }
      );
    }

    // Verify task exists if provided
    if (taskId) {
      const task = await db.tasks.findById(taskId);
      if (!task) {
        return NextResponse.json({ error: 'Task not found' }, { status: 404 });
      }
    }

    // Upload audio file
    const uploadResult = await uploadAudio(audioFile);
    if (uploadResult.error) {
      return NextResponse.json(
        { error: uploadResult.error.message },
        { status: 400 }
      );
    }

    // Create audio file record
    const audioRecord = await db.audioFiles.create({
      url: uploadResult.data!.url,
      filename: uploadResult.data!.filename,
      mimeType: uploadResult.data!.mimeType,
      sizeBytes: uploadResult.data!.sizeBytes,
    });

    // Create submission
    const submission = await db.submissions.create({
      studentId: user.id,
      mode,
      taskId: taskId || undefined,
      freestyleText: freestyleText || undefined,
      audioFile: audioRecord,
    });

    return NextResponse.json({ data: submission }, { status: 201 });
  } catch (err) {
    console.error('Failed to create submission:', err);
    return NextResponse.json(
      { error: 'Failed to create submission' },
      { status: 500 }
    );
  }
}
