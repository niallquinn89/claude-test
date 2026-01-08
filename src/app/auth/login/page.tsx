'use client';

import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

/**
 * Development Login Page
 *
 * This is a stub for development. In production, this would be replaced
 * with BaseLang's actual authentication flow.
 */
export default function LoginPage() {
  const router = useRouter();

  const loginAsStudent = () => {
    document.cookie = 'dev-role=student; path=/';
    router.push('/student');
  };

  const loginAsTeacher = () => {
    document.cookie = 'dev-role=teacher; path=/';
    router.push('/teacher');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
              <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
            </svg>
          </div>
          <CardTitle className="text-2xl">Pronunciation Practice</CardTitle>
          <CardDescription>
            Development Mode - Choose a role to continue
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={loginAsStudent}
            className="w-full"
            size="lg"
          >
            Continue as Student
          </Button>
          <Button
            onClick={loginAsTeacher}
            variant="outline"
            className="w-full"
            size="lg"
          >
            Continue as Teacher
          </Button>

          <p className="text-xs text-gray-400 text-center pt-4">
            This login page is for development only.
            <br />
            In production, integrate with BaseLang auth.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
