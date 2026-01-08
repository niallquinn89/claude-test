'use client';

import { AudioPlayer } from './audio-player';

interface AudioComparisonProps {
  studentAudioUrl: string;
  teacherAudioUrl?: string;
  className?: string;
}

export function AudioComparison({
  studentAudioUrl,
  teacherAudioUrl,
  className,
}: AudioComparisonProps) {
  return (
    <div className={className}>
      <div className="space-y-4">
        {/* Student audio */}
        <AudioPlayer
          src={studentAudioUrl}
          label="Your Recording"
          color="#3b82f6"
        />

        {/* Teacher audio (if available) */}
        {teacherAudioUrl && (
          <AudioPlayer
            src={teacherAudioUrl}
            label="Teacher's Example"
            color="#10b981"
          />
        )}
      </div>

      {teacherAudioUrl && (
        <p className="mt-3 text-xs text-gray-500 text-center">
          Compare your pronunciation with the teacher&apos;s example above
        </p>
      )}
    </div>
  );
}
