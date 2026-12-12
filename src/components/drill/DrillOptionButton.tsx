import React from 'react';

interface DrillOptionButtonProps {
  label: React.ReactNode;
  subLabel?: React.ReactNode;
  hotkey?: number | string;
  variant?: 'row' | 'tile';
  disabled?: boolean;
  isPicked?: boolean;
  isRight?: boolean;
  isWrongPicked?: boolean;
  isDimmed?: boolean;
  onClick: () => void;
}

export const DrillOptionButton: React.FC<DrillOptionButtonProps> = ({
  label,
  subLabel,
  hotkey,
  variant = 'row',
  disabled = false,
  isPicked = false,
  isRight = false,
  isWrongPicked = false,
  isDimmed = false,
  onClick,
}) => {
  let stateClass =
    'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 text-zinc-900 dark:text-zinc-100';

  if (isRight) {
    stateClass =
      'border-emerald-500/60 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200';
  } else if (isWrongPicked) {
    stateClass =
      'border-rose-500/60 bg-rose-500/10 text-rose-950 dark:text-rose-200';
  } else if (isDimmed) {
    stateClass =
      'border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600 opacity-40';
  } else if (isPicked) {
    stateClass =
      'border-zinc-900 dark:border-zinc-100 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold';
  }

  const kbdClass =
    'min-w-[20px] h-5 flex items-center justify-center px-1.5 text-xs font-mono font-medium rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 shadow-xs select-none shrink-0';

  if (variant === 'tile') {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`relative flex flex-col items-center justify-center py-5 sm:py-6 px-3 rounded-xl border transition-[border-color,background-color,opacity] text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-300 ${stateClass}`}
      >
        {hotkey !== undefined && (
          <kbd className={`absolute top-2.5 right-2.5 ${kbdClass}`}>{hotkey}</kbd>
        )}
        <span className="text-xl sm:text-2xl font-semibold tracking-tight">{label}</span>
        {subLabel && (
          <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{subLabel}</span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative flex items-center justify-between gap-2 p-4 rounded-xl border transition-[border-color,background-color,opacity] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-300 ${stateClass}`}
    >
      <span className="text-base sm:text-lg font-semibold tracking-tight truncate">{label}</span>
      {hotkey !== undefined && <kbd className={kbdClass}>{hotkey}</kbd>}
    </button>
  );
};
