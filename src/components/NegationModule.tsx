import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Volume2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Info,
  ArrowDown,
} from 'lucide-react';
import type { NegationCategory, NegationTransformationItem } from '../types';
import { NEGATION_TRANSFORMATION_DATA } from '../data/caseWords/negationWords';
import { speakPolish } from '../utils/audio';

interface NegationModuleProps {
  onBackToMenu: () => void;
  onOpenRules: () => void;
}

const CATEGORIES: { id: NegationCategory; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'żeński', label: 'Женский' },
  { id: 'męski', label: 'Мужской' },
  { id: 'nijaki', label: 'Средний' },
  { id: 'mnoga', label: 'Множественное' },
];

export const NegationModule: React.FC<NegationModuleProps> = ({
  onBackToMenu,
  onOpenRules,
}) => {
  const [activeCategory, setActiveCategory] = useState<NegationCategory>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // Filter items by selected category
  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return NEGATION_TRANSFORMATION_DATA;
    return NEGATION_TRANSFORMATION_DATA.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const currentItem: NegationTransformationItem = useMemo(() => {
    return filteredItems[currentIndex % filteredItems.length];
  }, [filteredItems, currentIndex]);

  const isCorrect = selectedOption === currentItem.negativeCorrect;

  const handleCategoryChange = (cat: NegationCategory) => {
    setActiveCategory(cat);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
  };

  const handleSelectOption = useCallback((option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
    setIsAnswered(true);

    const fullNegativeSentence = `${currentItem.negativeLeadIn} ${currentItem.negativeCorrect}`;
    speakPolish(fullNegativeSentence);
  }, [isAnswered, currentItem]);

  const handleNext = useCallback(() => {
    setSelectedOption(null);
    setIsAnswered(false);
    setCurrentIndex((prev) => (prev + 1) % filteredItems.length);
  }, [filteredItems.length]);

  // Keyboard navigation: 1-4 for options, Space/Enter for Next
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

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-6 flex flex-col gap-6 animate-fadeIn">
      {/* Top Navigation Bar */}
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

      {/* Category Tabs */}
      <div className="grid grid-cols-5 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategoryChange(cat.id)}
            className={`py-1.5 px-1 rounded-md transition-all text-center truncate ${
              activeCategory === cat.id
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-semibold'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Transformation Card */}
      <div className="flex flex-col gap-4">
        <div
          className={`bg-white dark:bg-zinc-900/60 border rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center transition-colors shadow-xs ${
            isAnswered
              ? isCorrect
                ? 'border-emerald-500/40 dark:border-emerald-500/30'
                : 'border-rose-500/40 dark:border-rose-500/30'
              : 'border-zinc-200 dark:border-zinc-800'
          }`}
        >
          {/* Step 1: Affirmative sentence (Biernik) */}
          <div className="w-full flex flex-col items-center pb-4 border-b border-zinc-100 dark:border-zinc-800/80">
            <span className="text-[11px] uppercase tracking-wider font-medium text-zinc-400 dark:text-zinc-500 mb-1.5">
              Утверждение (Biernik — Винительный)
            </span>
            <div className="flex items-center justify-center gap-2">
              <span className="text-lg sm:text-xl font-medium text-zinc-700 dark:text-zinc-300">
                {currentItem.affirmativeSentence}
              </span>
              <button
                onClick={() => speakPolish(currentItem.affirmativeSentence)}
                title="Прослушать утверждение"
                className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Transformation connector */}
          <div className="py-2.5 flex items-center justify-center gap-1.5 text-xs font-mono text-zinc-400 dark:text-zinc-500">
            <ArrowDown className="w-3.5 h-3.5 text-rose-500/80" strokeWidth={2} />
            <span className="uppercase tracking-wider font-semibold text-rose-600 dark:text-rose-400 text-[11px]">
              Отрицание (Biernik ➔ Dopełniacz)
            </span>
          </div>

          {/* Step 2: Negative prompt (Dopełniacz) */}
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <h1 className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
              <span>{currentItem.negativeLeadIn} </span>
              <span className="text-rose-600 dark:text-rose-400 border-b-2 border-rose-500/50 pb-0.5">
                {isAnswered ? currentItem.negativeCorrect : '[ ? ]'}
              </span>
            </h1>
            {isAnswered && (
              <button
                onClick={() => speakPolish(`${currentItem.negativeLeadIn} ${currentItem.negativeCorrect}`)}
                title="Прослушать отрицание"
                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <Volume2 className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}
          </div>

          {/* Translation */}
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mb-5">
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
                  {currentItem.negativeLeadIn} <span className="font-semibold">{currentItem.negativeCorrect}</span>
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
                  <span>Правило трансформации:</span>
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
            const isRight = currentItem.negativeCorrect === option;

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
                  'opacity-40 bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800 text-zinc-400';
              }
            }

            return (
              <button
                key={option}
                onClick={() => handleSelectOption(option)}
                disabled={isAnswered}
                className={`p-3.5 sm:p-4 rounded-xl border text-sm sm:text-base font-medium flex items-center justify-between gap-2 text-left transition-all shadow-xs active:scale-98 ${btnState}`}
              >
                <span className="truncate">{option}</span>
                <kbd className="font-mono text-xs px-1.5 py-0.5 rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 shrink-0">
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
