import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/layout/page-header';
import { AudioComparison } from '@/components/audio/audio-comparison';
import { getScoreColor, formatDateTime, getDifficultyColor } from '@/lib/utils';
import { FOCUS_AREA_LABELS, SCORE_LABELS, type Score, type FocusArea } from '@/types';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function SubmissionDetailPage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return null;

  const submission = await db.submissions.findById(id);

  if (!submission || submission.studentId !== user.id) {
    notFound();
  }

  const feedback = submission.feedback;

  return (
    <div>
      <PageHeader
        title={
          submission.mode === 'task'
            ? submission.task?.title || 'Task Submission'
            : 'Freestyle Recording'
        }
        description={`Submitted ${formatDateTime(submission.createdAt)}`}
      />

      <div className="max-w-3xl">
        {/* Task context (if task submission) */}
        {submission.mode === 'task' && submission.task && (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center gap-2">
                <CardTitle>Task</CardTitle>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-medium ${getDifficultyColor(
                    submission.task.difficulty
                  )}`}
                >
                  {submission.task.difficulty}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-900">&ldquo;{submission.task.textPrompt}&rdquo;</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Freestyle context */}
        {submission.mode === 'freestyle' && submission.freestyleText && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>What you were practicing</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-900">{submission.freestyleText}</p>
            </CardContent>
          </Card>
        )}

        {/* Audio comparison */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Audio</CardTitle>
          </CardHeader>
          <CardContent>
            <AudioComparison
              studentAudioUrl={submission.audioFile.url}
              teacherAudioUrl={feedback?.correctionAudio?.url}
            />
          </CardContent>
        </Card>

        {/* Feedback */}
        {feedback ? (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Teacher Feedback</CardTitle>
                <span
                  className={`inline-flex px-4 py-2 rounded-full text-xl font-bold ${getScoreColor(
                    feedback.score
                  )}`}
                >
                  {feedback.score}/5
                </span>
              </div>
            </CardHeader>
            <CardContent>
              {/* Score description */}
              <div className="mb-4">
                <p className="text-lg font-medium text-gray-900">
                  {SCORE_LABELS[feedback.score as Score].label}
                </p>
                <p className="text-sm text-gray-500">
                  {SCORE_LABELS[feedback.score as Score].description}
                </p>
              </div>

              {/* Focus areas */}
              {feedback.focusAreas && feedback.focusAreas.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Areas to focus on:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {feedback.focusAreas.map((area) => (
                      <Badge key={area} variant="info">
                        {FOCUS_AREA_LABELS[area as FocusArea]}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Written feedback */}
              {feedback.comment && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm font-medium text-blue-900 mb-1">
                    Teacher&apos;s Note:
                  </p>
                  <p className="text-blue-800">{feedback.comment}</p>
                </div>
              )}

              {/* Teacher info */}
              {feedback.teacher && (
                <p className="text-sm text-gray-500 mt-4">
                  Reviewed by {feedback.teacher.name}
                </p>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="mb-6">
            <CardContent className="py-8 text-center">
              <Badge variant="warning" className="mb-2">
                Awaiting Review
              </Badge>
              <p className="text-gray-500">
                Your teacher will review this submission soon
              </p>
            </CardContent>
          </Card>
        )}

        {/* Back link */}
        <Link
          href="/student/history"
          className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700"
        >
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to History
        </Link>
      </div>
    </div>
  );
}
