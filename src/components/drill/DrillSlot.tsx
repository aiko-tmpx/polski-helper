import React from 'react';

interface DrillSlotProps {
  children: React.ReactNode;
  isAnswered?: boolean;
  isCorrect?: boolean;
  isFilled?: boolean;
}

export const DrillSlot: React.FC<DrillSlotProps> = ({
  children,
  isAnswered = false,
  isCorrect = false,
  isFilled = false,
}) => {
  let colorClass = 'text-rose-600 dark:text-rose-400 border-rose-500/50';

  if (isAnswered) {
    colorClass = isCorrect
      ? 'text-emerald-600 dark:text-emerald-400 border-emerald-500/60'
      : 'text-rose-600 dark:text-rose-400 border-rose-500/60';
  } else if (isFilled) {
    colorClass = 'text-zinc-900 dark:text-zinc-100 border-zinc-400 dark:border-zinc-500';
  }

  return (
    <span className={`inline-block border-b-2 pb-0.5 transition-colors font-semibold ${colorClass}`}>
      {children}
    </span>
  );
};
