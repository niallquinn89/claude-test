import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { getScoreColor, formatRelativeTime } from '@/lib/utils';

export default async function StudentDashboard() {
  const user = await getCurrentUser();
  if (!user) return null;

  const stats = await db.stats.getStudentStats(user.id);
  const recentSubmissions = await db.submissions.findByStudent(user.id, { limit: 5 });

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user.name.split(' ')[0]}!`}
        description="Track your pronunciation progress and practice with new exercises"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent>
            <div className="text-sm text-gray-500">Total Submissions</div>
            <div className="text-3xl font-bold text-gray-900 mt-1">
              {stats.totalSubmissions}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="text-sm text-gray-500">Awaiting Review</div>
            <div className="text-3xl font-bold text-amber-600 mt-1">
              {stats.pendingCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="text-sm text-gray-500">Average Score</div>
            <div className="text-3xl font-bold text-blue-600 mt-1">
              {stats.averageScore > 0 ? stats.averageScore.toFixed(1) : '-'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="text-sm text-gray-500">Perfect Scores</div>
            <div className="text-3xl font-bold text-green-600 mt-1">
              {stats.perfectCount}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Link href="/student/freestyle" className="block group">
          <Card className="h-full hover:border-blue-300 hover:shadow-md transition-all">
            <CardContent>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-blue-200 transition-colors">
                  <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    Freestyle Practice
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Record anything you want and get personalized feedback from your teacher
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/student/tasks" className="block group">
          <Card className="h-full hover:border-green-300 hover:shadow-md transition-all">
            <CardContent>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-green-200 transition-colors">
                  <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-green-600 transition-colors">
                    Practice Tasks
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Work through structured exercises organized by difficulty level
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Submissions */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Recent Submissions</h2>
            <Link
              href="/student/history"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              View all
            </Link>
          </div>
        </div>
        <CardContent padding="none">
          {recentSubmissions.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500">No submissions yet</p>
              <p className="text-sm text-gray-400 mt-1">
                Start practicing to see your progress here
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentSubmissions.map((submission) => (
                <li key={submission.id}>
                  <Link
                    href={`/student/history/${submission.id}`}
                    className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {submission.mode === 'task'
                          ? submission.task?.title || 'Task Submission'
                          : submission.freestyleText || 'Freestyle Recording'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatRelativeTime(submission.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {submission.status === 'reviewed' && submission.feedback ? (
                        <span
                          className={`px-2.5 py-1 rounded-full text-sm font-semibold ${getScoreColor(
                            submission.feedback.score
                          )}`}
                        >
                          {submission.feedback.score}/5
                        </span>
                      ) : (
                        <Badge variant="warning">Pending</Badge>
                      )}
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
