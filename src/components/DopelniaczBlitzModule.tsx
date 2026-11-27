import React, { useState, useCallback, useEffect } from 'react';
import type { DopełniaczNounBlitzItem } from '../types';
import { DOPELNIACZ_BLITZ_WORDS } from '../data/caseWords/dopelniaczBlitzWords';
import { speakPolish, playSuccessSound, playErrorSound } from '../utils/audio';
import {
  Volume2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  BookOpen,
  ArrowLeft,
  Info,
  Sparkles,
} from 'lucide-react';

interface DopelniaczBlitzModuleProps {
  onBackToMenu: () => void;
  onOpenRules: () => void;
}

export const DopelniaczBlitzModule: React.FC<DopelniaczBlitzModuleProps> = ({
  onBackToMenu,
  onOpenRules,
}) => {
  const [drillMode, setDrillMode] = useState<'learning' | 'blitz'>('learning');

  const getRandomWord = useCallback((excludeId?: string): DopełniaczNounBlitzItem => {
    const pool = DOPELNIACZ_BLITZ_WORDS.filter((item) => item.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || DOPELNIACZ_BLITZ_WORDS[0];
  }, []);

  const [currentWord, setCurrentWord] = useState<DopełniaczNounBlitzItem>(() => getRandomWord());
  const [selectedEnding, setSelectedEnding] = useState<'-a' | '-u' | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  // Randomize button order per item
  const [buttonOrder, setButtonOrder] = useState<('-a' | '-u')[]>(() =>
    Math.random() > 0.5 ? ['-a', '-u'] : ['-u', '-a']
  );

  const handleNext = useCallback(() => {
    setIsAnswered(false);
    setSelectedEnding(null);
    setButtonOrder(Math.random() > 0.5 ? ['-a', '-u'] : ['-u', '-a']);
    setCurrentWord(getRandomWord(currentWord.id));
  }, [currentWord.id, getRandomWord]);

  const handleSelect = useCallback(
    (ending: '-a' | '-u') => {
      if (isAnswered) return;
      const correct = currentWord.correctEnding === ending;
      setSelectedEnding(ending);
      setIsAnswered(true);
      setIsCorrect(correct);
      if (correct) {
        playSuccessSound();
      } else {
        playErrorSound();
      }
    },
    [isAnswered, currentWord]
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

      if (e.key === '1') handleSelect(buttonOrder[0]);
      if (e.key === '2') handleSelect(buttonOrder[1]);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAnswered, buttonOrder, handleNext, handleSelect]);

  const spokenText = isAnswered
    ? currentWord.containerPhrase
      ? currentWord.containerPhrase.fullPhrase
      : currentWord.correctForm
    : currentWord.word;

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

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium">
        <button
          onClick={() => {
            setDrillMode('learning');
            setIsAnswered(false);
            setSelectedEnding(null);
          }}
          className={`py-1.5 px-2 rounded-md transition-all text-center ${
            drillMode === 'learning'
              ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-semibold'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`}
        >
          Обучение (с контекстом меры)
        </button>
        <button
          onClick={() => {
            setDrillMode('blitz');
            setIsAnswered(false);
            setSelectedEnding(null);
          }}
          className={`py-1.5 px-2 rounded-md transition-all text-center ${
            drillMode === 'blitz'
              ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-semibold'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`}
        >
          Блиц-спринт (-a чи -u)
        </button>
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
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] uppercase tracking-wider font-medium text-zinc-400 dark:text-zinc-500">
              Dopełniacz: -a czy -u?
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
              {currentWord.category}
            </span>
          </div>

          {/* Prompt + Audio */}
          <div className="flex items-center justify-center gap-2.5 mb-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
              {drillMode === 'learning' && currentWord.containerPhrase ? (
                <>
                  <span>{currentWord.containerPhrase.container} </span>
                  <span className="text-rose-600 dark:text-rose-400 border-b-2 border-rose-500/50 pb-0.5">
                    {isAnswered ? currentWord.correctForm : `[ ${currentWord.word} ]`}
                  </span>
                </>
              ) : (
                <span>
                  {isAnswered ? (
                    <span className="text-rose-600 dark:text-rose-400">{currentWord.correctForm}</span>
                  ) : (
                    currentWord.word
                  )}
                </span>
              )}
            </h1>
            <button
              onClick={(e) => {
                e.stopPropagation();
                speakPolish(spokenText);
              }}
              title="Прослушать произношение"
              className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Volume2 className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          {/* Translation */}
          <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mb-6">
            {drillMode === 'learning' && currentWord.containerPhrase
              ? currentWord.containerPhrase.translation
              : currentWord.translation}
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
                  {currentWord.containerPhrase ? (
                    `${currentWord.containerPhrase.container} `
                  ) : null}
                  <span className="font-semibold">{currentWord.correctForm}</span>
                  {' '}(окончание <span className="font-mono font-bold">{currentWord.correctEnding}</span>)
                </span>
              </div>

              {/* Fleeting e Alert */}
              {currentWord.hasFleetingE && (
                <div className="w-full p-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200 text-xs font-medium flex items-center gap-2 text-left">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" strokeWidth={1.75} />
                  <span>{currentWord.eRuchomeHint}</span>
                </div>
              )}

              {/* Rule Explanation */}
              <div className="w-full text-left p-3.5 rounded-r-lg border-l-2 border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/40 space-y-1 text-xs sm:text-sm">
                <div className="flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300">
                  <Info className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  <span>Правило категории ({currentWord.category}):</span>
                </div>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
                  {currentWord.ruleExplanation}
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

        {/* 2 Options Grid */}
        <div className="grid grid-cols-2 gap-3">
          {buttonOrder.map((ending, index) => {
            const isSelected = selectedEnding === ending;
            const isRight = currentWord.correctEnding === ending;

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

            const buttonLabel =
              drillMode === 'learning'
                ? ending === currentWord.correctEnding
                  ? currentWord.containerPhrase
                    ? `${currentWord.containerPhrase.container} ${currentWord.correctForm}`
                    : currentWord.correctForm
                  : currentWord.containerPhrase
                  ? `${currentWord.containerPhrase.container} ${currentWord.incorrectForm}`
                  : currentWord.incorrectForm
                : ending;

            return (
              <button
                key={ending}
                onClick={() => handleSelect(ending)}
                disabled={isAnswered}
                className={`relative flex items-center justify-between p-4 sm:p-5 rounded-xl border transition-all text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 active:scale-[0.98] ${btnState}`}
              >
                <span className="text-base sm:text-lg font-semibold tracking-tight truncate pr-2">
                  {buttonLabel}
                </span>
                <kbd className="min-w-[20px] h-5 flex items-center justify-center px-1.5 text-xs font-mono font-medium rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 shadow-xs select-none shrink-0">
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
