'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { AudioRecorder } from '@/components/audio/audio-recorder';
import { AudioUploader } from '@/components/audio/audio-uploader';
import { AudioPlayer } from '@/components/audio/audio-player';

type InputMethod = 'record' | 'upload';

export default function FreestylePage() {
  const router = useRouter();
  const [inputMethod, setInputMethod] = useState<InputMethod>('record');
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [freestyleText, setFreestyleText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      formData.append('mode', 'freestyle');
      if (freestyleText.trim()) {
        formData.append('freestyleText', freestyleText.trim());
      }

      // Convert blob to file if needed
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

  return (
    <div>
      <PageHeader
        title="Freestyle Practice"
        description="Record anything you want to practice and get feedback from your teacher"
      />

      <div className="max-w-2xl">
        {/* Optional text field */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>What are you practicing?</CardTitle>
            <CardDescription>
              Optionally describe what you&apos;re trying to say (helps your teacher give better feedback)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <textarea
              value={freestyleText}
              onChange={(e) => setFreestyleText(e.target.value)}
              placeholder="e.g., 'Buenos días, me llamo Maria...'"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={3}
            />
          </CardContent>
        </Card>

        {/* Audio input */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Your Recording</CardTitle>
            <CardDescription>
              Record your pronunciation or upload an existing audio file
            </CardDescription>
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
