'use client';

import { cn } from '@/lib/utils';
import { SCORE_LABELS, type Score } from '@/types';

interface ScoreSelectorProps {
  value?: Score;
  onChange: (score: Score) => void;
  disabled?: boolean;
}

export function ScoreSelector({ value, onChange, disabled }: ScoreSelectorProps) {
  const scores: Score[] = [1, 2, 3, 4, 5];

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Pronunciation Score
      </label>
      <div className="flex gap-2">
        {scores.map((score) => (
          <button
            key={score}
            type="button"
            onClick={() => onChange(score)}
            disabled={disabled}
            className={cn(
              'flex-1 py-3 px-2 rounded-lg border-2 transition-all',
              'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
              value === score
                ? score === 5
                  ? 'border-green-500 bg-green-50 text-green-700'
                  : 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 hover:border-gray-300 text-gray-600',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <div className="text-2xl font-bold">{score}</div>
            <div className="text-xs mt-1 leading-tight">
              {SCORE_LABELS[score].label}
            </div>
          </button>
        ))}
      </div>
      {value && (
        <p className="text-sm text-gray-500">
          {SCORE_LABELS[value].description}
        </p>
      )}
    </div>
  );
}
