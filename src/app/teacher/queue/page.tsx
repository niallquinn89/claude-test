import Link from 'next/link';
import { db } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { formatRelativeTime, getDifficultyColor } from '@/lib/utils';

export default async function TeacherQueuePage() {
  const pendingSubmissions = await db.submissions.findPending(50);

  return (
    <div>
      <PageHeader
        title="Review Queue"
        description={`${pendingSubmissions.length} submission${pendingSubmissions.length !== 1 ? 's' : ''} waiting for review`}
      />

      {pendingSubmissions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-green-600"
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
            <h3 className="text-lg font-medium text-gray-900">All caught up!</h3>
            <p className="text-gray-500 mt-1">
              No pending submissions to review right now
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {pendingSubmissions.map((submission, index) => (
            <Link
              key={submission.id}
              href={`/teacher/queue/${submission.id}`}
              className="block group"
            >
              <Card className="hover:border-blue-300 hover:shadow-md transition-all">
                <CardContent>
                  <div className="flex items-center gap-4">
                    {/* Queue number */}
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors">
                      <span className="text-sm font-semibold text-gray-600 group-hover:text-blue-600">
                        {index + 1}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                          {submission.student?.name || 'Student'}
                        </h3>
                        <Badge>
                          {submission.mode === 'task' ? 'Task' : 'Freestyle'}
                        </Badge>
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
                      <p className="text-sm text-gray-600 mt-1">
                        {submission.mode === 'task'
                          ? submission.task?.title
                          : submission.freestyleText || 'No description provided'}
                      </p>
                      {submission.mode === 'task' && submission.task && (
                        <p className="text-sm text-gray-500 mt-2 line-clamp-1">
                          &ldquo;{submission.task.textPrompt}&rdquo;
                        </p>
                      )}
                    </div>

                    {/* Time and arrow */}
                    <div className="flex items-center gap-4 flex-shrink-0">
                      <span className="text-sm text-gray-500">
                        {formatRelativeTime(submission.createdAt)}
                      </span>
                      <svg
                        className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors"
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
