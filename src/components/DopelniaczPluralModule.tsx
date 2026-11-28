import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Volume2,
  ArrowRight,
  Info,
} from 'lucide-react';
import type { DopelniaczPluralCategory, DopelniaczPluralItem } from '../types';
import { DOPELNIACZ_PLURAL_DATA } from '../data/caseWords/dopelniaczPluralWords';
import { speakPolish, playSuccessSound, playErrorSound } from '../utils/audio';

interface DopelniaczPluralModuleProps {
  onBackToMenu: () => void;
  onOpenRules: () => void;
}

const CATEGORIES: { id: DopelniaczPluralCategory; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'męski', label: 'Мужской (-ów, -i, -y)' },
  { id: 'żeński', label: 'Женский (ø, -i, -y)' },
  { id: 'nijaki', label: 'Средний (ø, -ów)' },
  { id: 'przymiotnik', label: 'Прилагательные (-ych, -ich)' },
];

export const DopelniaczPluralModule: React.FC<DopelniaczPluralModuleProps> = ({
  onBackToMenu,
  onOpenRules,
}) => {
  const [activeCategory, setActiveCategory] = useState<DopelniaczPluralCategory>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // Filter items by selected category
  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return DOPELNIACZ_PLURAL_DATA;
    return DOPELNIACZ_PLURAL_DATA.filter((item) => item.genderCategory === activeCategory);
  }, [activeCategory]);

  const currentItem: DopelniaczPluralItem = useMemo(() => {
    return filteredItems[currentIndex % filteredItems.length];
  }, [filteredItems, currentIndex]);

  const isCorrect = selectedOption === currentItem.correct;

  const handleCategoryChange = (cat: DopelniaczPluralCategory) => {
    setActiveCategory(cat);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
  };

  const handleSelectOption = useCallback(
    (option: string) => {
      if (isAnswered) return;
      setSelectedOption(option);
      setIsAnswered(true);

      const correct = option === currentItem.correct;
      if (correct) {
        playSuccessSound();
      } else {
        playErrorSound();
      }

      const fullPhrase = `${currentItem.triggerPhrase} ${currentItem.correct}`;
      speakPolish(fullPhrase);
    },
    [isAnswered, currentItem]
  );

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
      if (!isNaN(num) && num >= 1 && num <= currentItem.options.length) {
        e.preventDefault();
        handleSelectOption(currentItem.options[num - 1]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAnswered, currentItem, handleSelectOption, handleNext]);

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8 sm:py-10 flex flex-col gap-6 animate-fadeIn">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onBackToMenu}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors shadow-xs active:scale-95"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Меню</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenRules}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors shadow-xs active:scale-95"
          >
            <BookOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Правило</span>
          </button>
        </div>
      </div>

      {/* Screen Title */}
      <div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-rose-600 dark:text-rose-400">
            Dopełniacz liczby mnogiej
          </span>
          <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
            kogo? czego?
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mt-1">
          Множественное число
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          Окончания -ów, -i, -y, ø и беглая гласная e ruchome при счете и количествах
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategoryChange(cat.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeCategory === cat.id
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-semibold'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Primary Card */}
      <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 sm:p-8 flex flex-col gap-6 shadow-xs transition-colors">
        {/* Context Prompt */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              {currentItem.stemType}
            </span>
            <button
              onClick={() => speakPolish(`${currentItem.triggerPhrase} ${currentItem.correct}`)}
              className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors"
              title="Произношение"
            >
              <Volume2 className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            <span>{currentItem.triggerPhrase} </span>
            {isAnswered ? (
              <span
                className={`underline decoration-2 underline-offset-4 ${
                  isCorrect
                    ? 'text-emerald-700 dark:text-emerald-400 decoration-emerald-500'
                    : 'text-rose-700 dark:text-rose-400 decoration-rose-500'
                }`}
              >
                {currentItem.correct}
              </span>
            ) : (
              <span className="text-zinc-400 dark:text-zinc-500 font-medium">
                [ {currentItem.baseWord} ]
              </span>
            )}
          </div>

          <div className="text-sm text-zinc-500 dark:text-zinc-400">
            {currentItem.translation}
          </div>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {currentItem.options.map((option, idx) => {
            const isThisSelected = selectedOption === option;
            const isThisCorrect = currentItem.correct === option;

            let buttonStyle =
              'border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 text-zinc-900 dark:text-zinc-100';

            if (isAnswered) {
              if (isThisCorrect) {
                buttonStyle =
                  'border-emerald-500/60 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200 font-semibold shadow-xs';
              } else if (isThisSelected) {
                buttonStyle =
                  'border-rose-500/60 bg-rose-500/10 text-rose-950 dark:text-rose-200 font-semibold shadow-xs';
              } else {
                buttonStyle =
                  'opacity-40 border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600';
              }
            }

            return (
              <button
                key={option}
                onClick={() => handleSelectOption(option)}
                disabled={isAnswered}
                className={`relative flex items-center justify-between p-4 rounded-xl border text-sm font-medium transition-all text-left shadow-2xs ${buttonStyle} active:scale-98`}
              >
                <span className="font-mono text-sm tracking-tight">{option}</span>
                <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 shrink-0">
                  {idx + 1}
                </kbd>
              </button>
            );
          })}
        </div>

        {/* Rule Breakdown Card (Subtle Callout) */}
        {isAnswered && (
          <div className="pt-2 animate-fadeIn flex flex-col gap-4">
            <div className="p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-900/80 flex items-start gap-3">
              <Info className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" strokeWidth={1.75} />
              <div className="space-y-1">
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {currentItem.stemType}
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {currentItem.ruleExplanation}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-white text-xs font-semibold transition-colors shadow-xs active:scale-98"
              >
                <span>Дальше</span>
                <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 dark:bg-zinc-200 dark:text-zinc-800">
                  Space
                </kbd>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
