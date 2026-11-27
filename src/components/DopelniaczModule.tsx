import React, { useState, useCallback, useEffect } from 'react';
import type { DopelniaczSubMode, DopelniaczItem } from '../types';
import {
  DOPELNIACZ_NOUNS,
  DOPELNIACZ_ADJECTIVES,
  DOPELNIACZ_PHRASES,
  DOPELNIACZ_PRONOUNS,
} from '../data/caseWords/dopelniaczWords';
import { speakPolish, playSuccessSound, playErrorSound } from '../utils/audio';
import {
  Volume2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  BookOpen,
  ArrowLeft,
  Info,
} from 'lucide-react';

interface DopelniaczModuleProps {
  initialSubMode?: DopelniaczSubMode;
  onBackToMenu: () => void;
  onOpenRules: () => void;
}

const SUBMODES: { id: DopelniaczSubMode; label: string }[] = [
  { id: 'nouns', label: 'Существительные' },
  { id: 'adjectives', label: 'Прилагательные' },
  { id: 'phrases', label: 'Фразы и контекст' },
  { id: 'pronouns', label: 'Местоимения' },
];

export const DopelniaczModule: React.FC<DopelniaczModuleProps> = ({
  initialSubMode = 'nouns',
  onBackToMenu,
  onOpenRules,
}) => {
  const [subMode, setSubMode] = useState<DopelniaczSubMode>(initialSubMode);

  const getDataset = useCallback((mode: DopelniaczSubMode): DopelniaczItem[] => {
    switch (mode) {
      case 'nouns':
        return DOPELNIACZ_NOUNS;
      case 'adjectives':
        return DOPELNIACZ_ADJECTIVES;
      case 'phrases':
        return DOPELNIACZ_PHRASES;
      case 'pronouns':
        return DOPELNIACZ_PRONOUNS;
    }
  }, []);

  const getRandomItem = useCallback(
    (mode: DopelniaczSubMode, excludeId?: string): DopelniaczItem => {
      const data = getDataset(mode);
      const pool = data.filter((item) => item.id !== excludeId);
      return pool[Math.floor(Math.random() * pool.length)] || data[0];
    },
    [getDataset]
  );

  const [currentItem, setCurrentItem] = useState<DopelniaczItem>(() =>
    getRandomItem(initialSubMode)
  );
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleNext = useCallback(() => {
    setIsAnswered(false);
    setSelectedOption(null);
    setCurrentItem(getRandomItem(subMode, currentItem.id));
  }, [subMode, currentItem.id, getRandomItem]);

  const handleSubModeChange = useCallback(
    (newMode: DopelniaczSubMode) => {
      setSubMode(newMode);
      setIsAnswered(false);
      setSelectedOption(null);
      setCurrentItem(getRandomItem(newMode));
    },
    [getRandomItem]
  );

  const handleSelectOption = useCallback(
    (option: string) => {
      if (isAnswered) return;
      const correct = currentItem.correct === option;
      setSelectedOption(option);
      setIsAnswered(true);
      setIsCorrect(correct);
      if (correct) {
        playSuccessSound();
      } else {
        playErrorSound();
      }
    },
    [isAnswered, currentItem]
  );

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAnswered) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
          e.preventDefault();
          handleNext();
        }
        return;
      }

      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= currentItem.options.length) {
        handleSelectOption(currentItem.options[num - 1]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAnswered, currentItem.options, handleNext, handleSelectOption]);

  const placeholder = `[ ${currentItem.baseText} ]`;
  const hasInlinePlaceholder = currentItem.leadIn.includes(placeholder);

  const fullSpokenText = hasInlinePlaceholder
    ? currentItem.leadIn.replace(placeholder, isAnswered ? currentItem.correct : currentItem.baseText)
    : `${currentItem.leadIn} ${isAnswered ? currentItem.correct : currentItem.baseText}`;

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-6 flex flex-col gap-6 animate-fadeIn">
      {/* Top Navigation */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
        <button
          onClick={onBackToMenu}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors active:scale-95"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>В меню</span>
        </button>

        <button
          onClick={onOpenRules}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors active:scale-95"
        >
          <BookOpen className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
          <span>Правило</span>
        </button>
      </div>

      {/* Submode Switcher Tabs */}
      <div className="grid grid-cols-4 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium">
        {SUBMODES.map((item) => (
          <button
            key={item.id}
            onClick={() => handleSubModeChange(item.id)}
            className={`py-1.5 px-1 rounded-md transition-all text-center truncate ${
              subMode === item.id
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-semibold'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Flashcard Card */}
      <div className="flex flex-col gap-5">
        <div
          className={`bg-white dark:bg-zinc-900/60 border rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center transition-colors ${
            isAnswered
              ? isCorrect
                ? 'border-emerald-500/40 dark:border-emerald-500/30'
                : 'border-rose-500/40 dark:border-rose-500/30'
              : 'border-zinc-200 dark:border-zinc-800'
          }`}
        >
          <span className="text-[11px] uppercase tracking-wider font-medium text-zinc-400 dark:text-zinc-500 mb-2">
            Родительный падеж (Dopełniacz: kogo? czego?)
          </span>

          {/* Prompt + Audio */}
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <h1 className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
              {hasInlinePlaceholder ? (
                <>
                  <span>{currentItem.leadIn.split(placeholder)[0]}</span>
                  <span className="text-rose-600 dark:text-rose-400 border-b-2 border-rose-500/50 pb-0.5 mx-1">
                    {isAnswered ? currentItem.correct : placeholder}
                  </span>
                  <span>{currentItem.leadIn.split(placeholder)[1]}</span>
                </>
              ) : (
                <>
                  <span>{currentItem.leadIn} </span>
                  <span className="text-rose-600 dark:text-rose-400 border-b-2 border-rose-500/50 pb-0.5">
                    {isAnswered ? currentItem.correct : placeholder}
                  </span>
                </>
              )}
            </h1>
            <button
              onClick={(e) => {
                e.stopPropagation();
                speakPolish(fullSpokenText);
              }}
              title="Прослушать произношение"
              className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Volume2 className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          {/* Translation */}
          <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mb-6">
            {currentItem.translation}
          </p>

          {/* Feedback State */}
          {isAnswered && (
            <div className="w-full flex flex-col items-center gap-3 animate-fadeIn">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border ${
                  isCorrect
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300'
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.75} />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" strokeWidth={1.75} />
                )}
                <span>
                  {hasInlinePlaceholder ? (
                    currentItem.leadIn.split(placeholder).map((part, idx, arr) => (
                      <span key={idx}>
                        {part}
                        {idx < arr.length - 1 && <span className="font-semibold">{currentItem.correct}</span>}
                      </span>
                    ))
                  ) : (
                    <>
                      {currentItem.leadIn} <span className="font-semibold">{currentItem.correct}</span>
                    </>
                  )}
                </span>
              </div>

              {/* Grammar Explanation Box (on both correct and incorrect) */}
              <div
                className={`w-full text-left p-3.5 rounded-r-lg border-l-2 space-y-1 mt-1 text-xs sm:text-sm ${
                  isCorrect
                    ? 'border-emerald-500/70 bg-emerald-500/5 dark:bg-emerald-500/10'
                    : 'border-rose-500/70 bg-rose-500/5 dark:bg-rose-500/10'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 font-medium ${
                    isCorrect ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'
                  }`}
                >
                  <Info className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  <span>Правило родительного падежа:</span>
                </div>
                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed font-normal">
                  {currentItem.ruleExplanation}
                </p>
              </div>

              <div className="mt-3 flex flex-col items-center gap-1">
                <button
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-white text-sm font-medium transition-colors shadow-xs active:scale-98"
                >
                  <span>Дальше</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <span className="text-[11px] text-zinc-400 dark:text-zinc-500 font-mono">
                  Пробел или Enter
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 4 Options Grid */}
        <div className="grid grid-cols-2 gap-3">
          {currentItem.options.map((option, index) => {
            const isSelected = selectedOption === option;
            const isRight = currentItem.correct === option;

            let btnState =
              'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-900 dark:text-zinc-100';

            if (isAnswered) {
              if (isRight) {
                btnState =
                  'border-emerald-500/60 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200';
              } else if (isSelected && !isCorrect) {
                btnState =
                  'border-rose-500/60 bg-rose-500/10 text-rose-950 dark:text-rose-200';
              } else {
                btnState =
                  'border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600 opacity-40';
              }
            }

            return (
              <button
                key={option}
                onClick={() => handleSelectOption(option)}
                disabled={isAnswered}
                className={`relative flex items-center justify-between p-4 rounded-xl border transition-all text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 active:scale-[0.98] ${btnState}`}
              >
                <span className="text-base sm:text-lg font-semibold tracking-tight">{option}</span>
                <kbd className="min-w-[20px] h-5 flex items-center justify-center px-1.5 text-xs font-mono font-medium rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 shadow-xs select-none">
                  {index + 1}
                </kbd>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
