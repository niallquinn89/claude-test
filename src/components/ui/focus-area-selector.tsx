'use client';

import { cn } from '@/lib/utils';
import { FOCUS_AREA_LABELS, type FocusArea } from '@/types';

interface FocusAreaSelectorProps {
  value: FocusArea[];
  onChange: (areas: FocusArea[]) => void;
  disabled?: boolean;
}

export function FocusAreaSelector({ value, onChange, disabled }: FocusAreaSelectorProps) {
  const areas = Object.keys(FOCUS_AREA_LABELS) as FocusArea[];

  const toggleArea = (area: FocusArea) => {
    if (value.includes(area)) {
      onChange(value.filter((a) => a !== area));
    } else {
      onChange([...value, area]);
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Areas to Focus On <span className="text-gray-400 font-normal">(optional)</span>
      </label>
      <div className="flex flex-wrap gap-2">
        {areas.map((area) => (
          <button
            key={area}
            type="button"
            onClick={() => toggleArea(area)}
            disabled={disabled}
            className={cn(
              'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
              value.includes(area)
                ? 'bg-blue-100 text-blue-800 border-2 border-blue-300'
                : 'bg-gray-100 text-gray-600 border-2 border-transparent hover:bg-gray-200',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            {FOCUS_AREA_LABELS[area]}
          </button>
        ))}
      </div>
    </div>
  );
}
