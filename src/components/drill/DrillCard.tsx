import React from 'react';
import { Volume2 } from 'lucide-react';

interface DrillCardProps {
  isAnswered: boolean;
  isCorrect: boolean;
  topSlot?: React.ReactNode;
  prompt: React.ReactNode;
  translation: React.ReactNode;
  onSpeak?: () => void;
  speakLabel?: string;
  feedback?: React.ReactNode;
}

export const DrillCard: React.FC<DrillCardProps> = ({
  isAnswered,
  isCorrect,
  topSlot,
  prompt,
  translation,
  onSpeak,
  speakLabel = 'Прослушать произношение',
  feedback,
}) => {
  return (
    <div
      className={`bg-white dark:bg-zinc-900/60 border rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center transition-colors shadow-xs ${
        isAnswered
          ? isCorrect
            ? 'border-emerald-500/40 dark:border-emerald-500/30'
            : 'border-rose-500/40 dark:border-rose-500/30'
          : 'border-zinc-200 dark:border-zinc-800'
      }`}
    >
      {topSlot && <div className="w-full mb-4">{topSlot}</div>}

      <div className="flex items-center justify-center gap-2.5 mb-1.5">
        <div className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight leading-snug">
          {prompt}
        </div>
        {onSpeak && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSpeak();
            }}
            aria-label={speakLabel}
            title={`${speakLabel} (R)`}
            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-300 shrink-0"
          >
            <Volume2 className="w-4 h-4" strokeWidth={1.75} />
          </button>
        )}
      </div>

      <p className="text-sm text-zinc-500 dark:text-zinc-400">{translation}</p>

      {feedback && (
        <div className="w-full flex flex-col items-center gap-3 mt-5 animate-fadeIn">
          {feedback}
        </div>
      )}
    </div>
  );
};
