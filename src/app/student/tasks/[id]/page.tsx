'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/layout/page-header';
import { AudioRecorder } from '@/components/audio/audio-recorder';
import { AudioUploader } from '@/components/audio/audio-uploader';
import { AudioPlayer } from '@/components/audio/audio-player';
import { getDifficultyColor } from '@/lib/utils';
import type { Task } from '@/types';

type InputMethod = 'record' | 'upload';

export default function TaskSubmissionPage() {
  const router = useRouter();
  const params = useParams();
  const taskId = params.id as string;

  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [inputMethod, setInputMethod] = useState<InputMethod>('record');
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTask() {
      try {
        const response = await fetch(`/api/tasks`);
        if (response.ok) {
          const data = await response.json();
          const foundTask = data.data.find((t: Task) => t.id === taskId);
          setTask(foundTask || null);
        }
      } catch (err) {
        console.error('Failed to fetch task:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchTask();
  }, [taskId]);

  const audioUrl = audioBlob
    ? URL.createObjectURL(audioBlob)
    : audioFile
    ? URL.createObjectURL(audioFile)
    : null;

  const handleRecordingComplete = useCallback((blob: Blob) => {
    setAudioBlob(blob);
    setAudioFile(null);
  }, []);

  const handleFileSelect = useCallback((file: File) => {
    setAudioFile(file);
    setAudioBlob(null);
  }, []);

  const clearAudio = useCallback(() => {
    setAudioBlob(null);
    setAudioFile(null);
  }, []);

  const handleSubmit = async () => {
    if (!audioBlob && !audioFile) {
      setError('Please record or upload audio first');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('mode', 'task');
      formData.append('taskId', taskId);

      const audio = audioFile || new File([audioBlob!], 'recording.webm', { type: audioBlob!.type });
      formData.append('audio', audio);

      const response = await fetch('/api/submissions', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to submit');
      }

      router.push('/student/history');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Task not found</p>
        <Button onClick={() => router.back()} variant="outline" className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={task.title}
        description="Read the text below and record your pronunciation"
      />

      <div className="max-w-2xl">
        {/* Task details */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium ${getDifficultyColor(
                  task.difficulty
                )}`}
              >
                {task.difficulty}
              </span>
              {task.category && <Badge>{task.category}</Badge>}
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 rounded-lg p-6">
              <p className="text-lg text-gray-900 leading-relaxed">
                &ldquo;{task.textPrompt}&rdquo;
              </p>
            </div>
            <p className="text-sm text-gray-500 mt-3">
              Read this text aloud as clearly as you can
            </p>
          </CardContent>
        </Card>

        {/* Audio input */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Your Recording</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Input method toggle */}
            {!audioUrl && (
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setInputMethod('record')}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                    inputMethod === 'record'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Record
                </button>
                <button
                  onClick={() => setInputMethod('upload')}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                    inputMethod === 'upload'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Upload File
                </button>
              </div>
            )}

            {/* Audio input or preview */}
            {audioUrl ? (
              <div className="space-y-4">
                <AudioPlayer src={audioUrl} label="Preview" />
                <button
                  onClick={clearAudio}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Remove and try again
                </button>
              </div>
            ) : inputMethod === 'record' ? (
              <AudioRecorder onRecordingComplete={handleRecordingComplete} />
            ) : (
              <AudioUploader onFileSelect={handleFileSelect} />
            )}
          </CardContent>
        </Card>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Submit button */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => router.back()}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!audioUrl || isSubmitting}
            loading={isSubmitting}
          >
            Submit for Review
          </Button>
        </div>
      </div>
    </div>
  );
}
