'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/layout/page-header';
import { AudioPlayer } from '@/components/audio/audio-player';
import { AudioRecorder } from '@/components/audio/audio-recorder';
import { AudioUploader } from '@/components/audio/audio-uploader';
import { ScoreSelector } from '@/components/ui/score-selector';
import { FocusAreaSelector } from '@/components/ui/focus-area-selector';
import { getDifficultyColor, formatDateTime } from '@/lib/utils';
import type { Submission, Score, FocusArea } from '@/types';

type CorrectionInputMethod = 'record' | 'upload';

export default function ReviewSubmissionPage() {
  const router = useRouter();
  const params = useParams();
  const submissionId = params.id as string;

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [score, setScore] = useState<Score | undefined>();
  const [comment, setComment] = useState('');
  const [focusAreas, setFocusAreas] = useState<FocusArea[]>([]);
  const [correctionInputMethod, setCorrectionInputMethod] = useState<CorrectionInputMethod>('record');
  const [correctionBlob, setCorrectionBlob] = useState<Blob | null>(null);
  const [correctionFile, setCorrectionFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSubmission() {
      try {
        const response = await fetch(`/api/submissions/${submissionId}`);
        if (response.ok) {
          const data = await response.json();
          setSubmission(data.data);
        }
      } catch (err) {
        console.error('Failed to fetch submission:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchSubmission();
  }, [submissionId]);

  const correctionAudioUrl = correctionBlob
    ? URL.createObjectURL(correctionBlob)
    : correctionFile
    ? URL.createObjectURL(correctionFile)
    : null;

  const handleCorrectionRecordingComplete = useCallback((blob: Blob) => {
    setCorrectionBlob(blob);
    setCorrectionFile(null);
  }, []);

  const handleCorrectionFileSelect = useCallback((file: File) => {
    setCorrectionFile(file);
    setCorrectionBlob(null);
  }, []);

  const clearCorrectionAudio = useCallback(() => {
    setCorrectionBlob(null);
    setCorrectionFile(null);
  }, []);

  const handleSubmit = async () => {
    if (!score) {
      setError('Please select a score');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('submissionId', submissionId);
      formData.append('score', score.toString());

      if (comment.trim()) {
        formData.append('comment', comment.trim());
      }

      if (focusAreas.length > 0) {
        formData.append('focusAreas', JSON.stringify(focusAreas));
      }

      // Add correction audio if score < 5
      if (score < 5 && (correctionBlob || correctionFile)) {
        const audio = correctionFile || new File([correctionBlob!], 'correction.webm', { type: correctionBlob!.type });
        formData.append('correctionAudio', audio);
      }

      const response = await fetch('/api/feedback', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to submit feedback');
      }

      router.push('/teacher/queue');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit feedback');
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

  if (!submission) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Submission not found</p>
        <Button onClick={() => router.back()} variant="outline" className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  if (submission.status === 'reviewed') {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">This submission has already been reviewed</p>
        <Button onClick={() => router.push('/teacher/queue')} variant="outline" className="mt-4">
          Back to Queue
        </Button>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Review Submission"
        description={`From ${submission.student?.name || 'Student'} - ${formatDateTime(submission.createdAt)}`}
      />

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left column: Submission details */}
        <div className="space-y-6">
          {/* Student info */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600">
                    {submission.student?.name?.charAt(0).toUpperCase() || 'S'}
                  </span>
                </div>
                <div>
                  <CardTitle className="text-base">
                    {submission.student?.name || 'Student'}
                  </CardTitle>
                  <p className="text-sm text-gray-500">
                    {submission.mode === 'task' ? 'Task submission' : 'Freestyle practice'}
                  </p>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Task/Freestyle context */}
          {submission.mode === 'task' && submission.task ? (
            <Card>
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
                  {submission.task.category && (
                    <Badge>{submission.task.category}</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="font-medium text-gray-900 mb-2">
                  {submission.task.title}
                </h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-900">&ldquo;{submission.task.textPrompt}&rdquo;</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Freestyle Practice</CardTitle>
              </CardHeader>
              <CardContent>
                {submission.freestyleText ? (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-500 mb-1">Student said they were practicing:</p>
                    <p className="text-gray-900">{submission.freestyleText}</p>
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No description provided</p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Student audio */}
          <Card>
            <CardHeader>
              <CardTitle>Student Recording</CardTitle>
            </CardHeader>
            <CardContent>
              <AudioPlayer src={submission.audioFile.url} />
            </CardContent>
          </Card>
        </div>

        {/* Right column: Feedback form */}
        <div className="space-y-6">
          {/* Score selection */}
          <Card>
            <CardContent>
              <ScoreSelector value={score} onChange={setScore} />
            </CardContent>
          </Card>

          {/* Correction audio (only if score < 5) */}
          {score && score < 5 && (
            <Card>
              <CardHeader>
                <CardTitle>Correction Audio</CardTitle>
                <p className="text-sm text-gray-500">
                  Record the correct pronunciation for the student
                </p>
              </CardHeader>
              <CardContent>
                {/* Input method toggle */}
                {!correctionAudioUrl && (
                  <div className="flex gap-2 mb-4">
                    <button
                      onClick={() => setCorrectionInputMethod('record')}
                      className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                        correctionInputMethod === 'record'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      Record
                    </button>
                    <button
                      onClick={() => setCorrectionInputMethod('upload')}
                      className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                        correctionInputMethod === 'upload'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      Upload
                    </button>
                  </div>
                )}

                {correctionAudioUrl ? (
                  <div className="space-y-4">
                    <AudioPlayer src={correctionAudioUrl} label="Your Correction" color="#10b981" />
                    <button
                      onClick={clearCorrectionAudio}
                      className="text-sm text-red-600 hover:text-red-700"
                    >
                      Remove and re-record
                    </button>
                  </div>
                ) : correctionInputMethod === 'record' ? (
                  <AudioRecorder onRecordingComplete={handleCorrectionRecordingComplete} />
                ) : (
                  <AudioUploader onFileSelect={handleCorrectionFileSelect} />
                )}
              </CardContent>
            </Card>
          )}

          {/* Focus areas (only if score < 5) */}
          {score && score < 5 && (
            <Card>
              <CardContent>
                <FocusAreaSelector value={focusAreas} onChange={setFocusAreas} />
              </CardContent>
            </Card>
          )}

          {/* Comment */}
          <Card>
            <CardHeader>
              <CardTitle>Feedback Note</CardTitle>
              <p className="text-sm text-gray-500">
                Add a short explanation for the student (optional)
              </p>
            </CardHeader>
            <CardContent>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={
                  score === 5
                    ? "Great job! Any encouraging words?"
                    : "e.g., Focus on the stress in 'com-pu-TA-do-ra', the emphasis should be on the third syllable..."
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={3}
              />
            </CardContent>
          </Card>

          {/* Error message */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Submit buttons */}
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
              disabled={!score || isSubmitting}
              loading={isSubmitting}
              className="flex-1"
            >
              {score === 5 ? 'Submit Perfect Score' : 'Submit Feedback'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
