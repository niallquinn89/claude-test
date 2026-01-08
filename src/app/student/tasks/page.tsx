import Link from 'next/link';
import { db } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { getDifficultyColor } from '@/lib/utils';
import { DIFFICULTY_LABELS, type DifficultyLevel } from '@/types';

export default async function TasksPage() {
  const tasks = await db.tasks.findAll(true);

  // Group tasks by difficulty
  const tasksByDifficulty = tasks.reduce((acc, task) => {
    if (!acc[task.difficulty]) {
      acc[task.difficulty] = [];
    }
    acc[task.difficulty].push(task);
    return acc;
  }, {} as Record<DifficultyLevel, typeof tasks>);

  const difficultyOrder: DifficultyLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

  return (
    <div>
      <PageHeader
        title="Practice Tasks"
        description="Choose an exercise and practice reading it aloud"
      />

      {difficultyOrder.map((difficulty) => {
        const difficultyTasks = tasksByDifficulty[difficulty];
        if (!difficultyTasks || difficultyTasks.length === 0) return null;

        return (
          <div key={difficulty} className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium ${getDifficultyColor(
                  difficulty
                )}`}
              >
                {difficulty}
              </span>
              {DIFFICULTY_LABELS[difficulty].replace(` (${difficulty})`, '')}
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              {difficultyTasks.map((task) => (
                <Link
                  key={task.id}
                  href={`/student/tasks/${task.id}`}
                  className="block group"
                >
                  <Card className="h-full hover:border-blue-300 hover:shadow-md transition-all">
                    <CardContent>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                            {task.title}
                          </h3>
                          {task.category && (
                            <Badge className="mt-2">{task.category}</Badge>
                          )}
                        </div>
                        <svg
                          className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors flex-shrink-0"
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
                      <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                        &ldquo;{task.textPrompt}&rdquo;
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        );
      })}

      {tasks.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">No tasks available yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Check back later for new practice exercises
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
