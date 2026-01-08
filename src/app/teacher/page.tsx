import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { formatRelativeTime, getDifficultyColor } from '@/lib/utils';

export default async function TeacherDashboard() {
  const user = await getCurrentUser();
  if (!user) return null;

  const stats = await db.stats.getTeacherStats(user.id);
  const pendingSubmissions = await db.submissions.findPending(5);

  return (
    <div>
      <PageHeader
        title={`Hello, ${user.name.split(' ')[0]}!`}
        description="Review student submissions and provide pronunciation feedback"
      />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent>
            <div className="text-sm text-gray-500">Pending Reviews</div>
            <div className="text-3xl font-bold text-amber-600 mt-1">
              {stats.pendingInQueue}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="text-sm text-gray-500">Reviewed Today</div>
            <div className="text-3xl font-bold text-green-600 mt-1">
              {stats.todayReviewed}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="text-sm text-gray-500">Total Reviews</div>
            <div className="text-3xl font-bold text-blue-600 mt-1">
              {stats.reviewedCount}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick action */}
      {stats.pendingInQueue > 0 && (
        <Link href="/teacher/queue" className="block mb-8">
          <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 transition-all">
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Start Reviewing</h3>
                  <p className="text-blue-100 text-sm mt-1">
                    {stats.pendingInQueue} submission{stats.pendingInQueue !== 1 ? 's' : ''} waiting for your feedback
                  </p>
                </div>
                <svg
                  className="w-8 h-8 text-blue-200"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </div>
            </CardContent>
          </Card>
        </Link>
      )}

      {/* Pending submissions preview */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Review Queue</h2>
            <Link
              href="/teacher/queue"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              View all
            </Link>
          </div>
        </div>
        <CardContent padding="none">
          {pendingSubmissions.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-6 h-6 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <p className="text-gray-500">All caught up!</p>
              <p className="text-sm text-gray-400 mt-1">
                No pending submissions to review
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {pendingSubmissions.map((submission) => (
                <li key={submission.id}>
                  <Link
                    href={`/teacher/queue/${submission.id}`}
                    className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {submission.student?.name || 'Student'}
                        </p>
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
                      <p className="text-sm text-gray-500 mt-1 truncate">
                        {submission.mode === 'task'
                          ? submission.task?.title
                          : submission.freestyleText || 'Freestyle recording'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="warning">
                        {formatRelativeTime(submission.createdAt)}
                      </Badge>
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
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
