import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { getScoreColor, formatDateTime, getDifficultyColor } from '@/lib/utils';

export default async function HistoryPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const submissions = await db.submissions.findByStudent(user.id, { limit: 50 });

  return (
    <div>
      <PageHeader
        title="Submission History"
        description="View all your past submissions and feedback"
      />

      {submissions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">No submissions yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Start practicing to see your history here
            </p>
            <div className="flex justify-center gap-3 mt-6">
              <Link
                href="/student/freestyle"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Freestyle Practice
              </Link>
              <Link
                href="/student/tasks"
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
              >
                View Tasks
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {submissions.map((submission) => (
            <Link
              key={submission.id}
              href={`/student/history/${submission.id}`}
              className="block"
            >
              <Card className="hover:border-blue-300 hover:shadow-md transition-all">
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-gray-900 truncate">
                          {submission.mode === 'task'
                            ? submission.task?.title || 'Task Submission'
                            : submission.freestyleText || 'Freestyle Recording'}
                        </h3>
                        {submission.mode === 'task' && submission.task && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(
                              submission.task.difficulty
                            )}`}
                          >
                            {submission.task.difficulty}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {formatDateTime(submission.createdAt)}
                      </p>
                      {submission.mode === 'task' && submission.task && (
                        <p className="text-sm text-gray-600 mt-2 line-clamp-1">
                          &ldquo;{submission.task.textPrompt}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 ml-4">
                      {submission.status === 'reviewed' && submission.feedback ? (
                        <div className="text-right">
                          <span
                            className={`inline-flex px-3 py-1.5 rounded-full text-lg font-bold ${getScoreColor(
                              submission.feedback.score
                            )}`}
                          >
                            {submission.feedback.score}/5
                          </span>
                          {submission.feedback.score === 5 && (
                            <p className="text-xs text-green-600 mt-1">Perfect!</p>
                          )}
                        </div>
                      ) : (
                        <Badge variant="warning">Awaiting Review</Badge>
                      )}
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
