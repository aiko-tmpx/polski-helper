import React from 'react';
import { CheckCircle2, XCircle, Info, ArrowRight } from 'lucide-react';

interface DrillFeedbackProps {
  isCorrect: boolean;
  resultSummary?: React.ReactNode;
  resultMeta?: React.ReactNode;
  alert?: React.ReactNode;
  explanationTitle?: string;
  explanationMeta?: React.ReactNode;
  explanation: React.ReactNode;
  onOpenRules?: () => void;
  onNext: () => void;
}

export const DrillFeedback: React.FC<DrillFeedbackProps> = ({
  isCorrect,
  resultSummary,
  resultMeta,
  alert,
  explanationTitle = 'Правило',
  explanationMeta,
  explanation,
  onOpenRules,
  onNext,
}) => {
  return (
    <>
      {resultSummary && (
        <div
          className={`inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border ${
            isCorrect
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300'
          }`}
        >
          {isCorrect ? (
            <CheckCircle2
              className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
              strokeWidth={1.75}
            />
          ) : (
            <XCircle
              className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0"
              strokeWidth={1.75}
            />
          )}
          <span>{resultSummary}</span>
          {resultMeta && (
            <span className="text-xs font-mono opacity-80 pl-1.5 border-l border-current">
              {resultMeta}
            </span>
          )}
        </div>
      )}

      {alert && (
        <div className="w-full p-3 rounded-r-lg border-l-2 border-amber-500/70 bg-amber-500/10 text-amber-900 dark:text-amber-200 text-xs font-medium flex items-center gap-2 text-left">
          <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" strokeWidth={1.75} />
          <span>{alert}</span>
        </div>
      )}

      <div
        className={`w-full text-left p-3.5 rounded-r-lg border-l-2 space-y-1.5 text-xs sm:text-sm ${
          isCorrect
            ? 'border-emerald-500/70 bg-emerald-500/5 dark:bg-emerald-500/10'
            : 'border-rose-500/70 bg-rose-500/5 dark:bg-rose-500/10'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className={`flex items-center gap-1.5 text-xs font-medium ${
              isCorrect ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'
            }`}
          >
            <Info className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            <span>{explanationTitle}</span>
          </div>
          {explanationMeta && (
            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
              {explanationMeta}
            </span>
          )}
        </div>

        <div className="text-zinc-700 dark:text-zinc-300 leading-relaxed font-normal">
          {explanation}
        </div>

        {!isCorrect && onOpenRules && (
          <div className="pt-0.5">
            <button
              type="button"
              onClick={onOpenRules}
              className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 underline transition-colors"
            >
              Посмотреть полное правило →
            </button>
          </div>
        )}
      </div>

      <div className="pt-2">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-white text-sm font-medium transition-colors shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-300"
        >
          <span>Дальше</span>
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 dark:bg-zinc-200 dark:text-zinc-800">
            Space
          </kbd>
          <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>
    </>
  );
};
