import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { uploadAudio } from '@/lib/storage';
import { getCurrentUser } from '@/lib/auth';
import type { Score, FocusArea } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'teacher') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const submissionId = formData.get('submissionId') as string;
    const score = parseInt(formData.get('score') as string) as Score;
    const comment = formData.get('comment') as string | null;
    const focusAreasStr = formData.get('focusAreas') as string | null;
    const correctionAudio = formData.get('correctionAudio') as File | null;

    // Validation
    if (!submissionId) {
      return NextResponse.json(
        { error: 'Submission ID required' },
        { status: 400 }
      );
    }

    if (!score || score < 1 || score > 5) {
      return NextResponse.json(
        { error: 'Score must be between 1 and 5' },
        { status: 400 }
      );
    }

    // Check submission exists and is pending
    const submission = await db.submissions.findById(submissionId);
    if (!submission) {
      return NextResponse.json(
        { error: 'Submission not found' },
        { status: 404 }
      );
    }

    if (submission.status === 'reviewed') {
      return NextResponse.json(
        { error: 'Submission already reviewed' },
        { status: 400 }
      );
    }

    // Parse focus areas
    let focusAreas: FocusArea[] | undefined;
    if (focusAreasStr) {
      try {
        focusAreas = JSON.parse(focusAreasStr);
      } catch {
        // Ignore parse errors
      }
    }

    // Upload correction audio if provided
    let correctionAudioRecord;
    if (correctionAudio && score < 5) {
      const uploadResult = await uploadAudio(correctionAudio);
      if (uploadResult.error) {
        return NextResponse.json(
          { error: uploadResult.error.message },
          { status: 400 }
        );
      }

      correctionAudioRecord = await db.audioFiles.create({
        url: uploadResult.data!.url,
        filename: uploadResult.data!.filename,
        mimeType: uploadResult.data!.mimeType,
        sizeBytes: uploadResult.data!.sizeBytes,
      });
    }

    // Create feedback
    const feedback = await db.feedback.create({
      submissionId,
      teacherId: user.id,
      score,
      comment: comment || undefined,
      correctionAudio: correctionAudioRecord,
      focusAreas,
    });

    return NextResponse.json({ data: feedback }, { status: 201 });
  } catch (err) {
    console.error('Failed to create feedback:', err);
    return NextResponse.json(
      { error: 'Failed to create feedback' },
      { status: 500 }
    );
  }
}
