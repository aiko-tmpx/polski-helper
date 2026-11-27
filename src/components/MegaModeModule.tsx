import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ArrowLeft,
  Volume2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Info,
  Check,
} from 'lucide-react';
import type { PolishCase, CaseSentenceItem } from '../types';
import { MEGA_MODE_SENTENCES } from '../data/caseWords/megaModeSentences';
import { speakPolish } from '../utils/audio';

interface MegaModeModuleProps {
  onBackToMenu: () => void;
  onOpenRules?: () => void;
}

interface CaseConfig {
  id: PolishCase;
  label: string;
  russianName: string;
}

const AVAILABLE_CASES: CaseConfig[] = [
  { id: 'biernik', label: 'Biernik', russianName: 'Винительный' },
  { id: 'dopelniacz', label: 'Dopełniacz', russianName: 'Родительный' },
  { id: 'narzednik', label: 'Narzędnik', russianName: 'Творительный' },
  { id: 'miejscownik', label: 'Miejscownik', russianName: 'Предложный' },
  { id: 'celownik', label: 'Celownik', russianName: 'Дательный' },
];

export const MegaModeModule: React.FC<MegaModeModuleProps> = ({
  onBackToMenu,
}) => {
  // Enabled cases set (default to Biernik and Dopełniacz)
  const [selectedCases, setSelectedCases] = useState<PolishCase[]>([
    'biernik',
    'dopelniacz',
    'narzednik',
    'miejscownik',
    'celownik',
  ]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // Toggle a case on or off
  const handleToggleCase = (caseId: PolishCase) => {
    setSelectedCases((prev) => {
      if (prev.includes(caseId)) {
        // Prevent disabling all cases: require at least 1 active case
        if (prev.length <= 1) return prev;
        return prev.filter((c) => c !== caseId);
      } else {
        return [...prev, caseId];
      }
    });
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
  };

  // Filter sentences pool according to enabled cases
  const filteredSentences = useMemo(() => {
    return MEGA_MODE_SENTENCES.filter((item) => selectedCases.includes(item.targetCase));
  }, [selectedCases]);

  const currentItem: CaseSentenceItem = useMemo(() => {
    if (filteredSentences.length === 0) return MEGA_MODE_SENTENCES[0];
    return filteredSentences[currentIndex % filteredSentences.length];
  }, [filteredSentences, currentIndex]);

  const isCorrect = selectedOption === currentItem.correct;

  const fullSpokenText = useMemo(() => {
    const textToSpeak = isAnswered ? currentItem.correct : currentItem.lemma;
    return currentItem.sentenceTemplate.replace('{slot}', textToSpeak);
  }, [isAnswered, currentItem]);

  const handleSelectOption = useCallback((option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
    setIsAnswered(true);

    const solvedSentence = currentItem.sentenceTemplate.replace('{slot}', currentItem.correct);
    speakPolish(solvedSentence);
  }, [isAnswered, currentItem]);

  const handleNext = useCallback(() => {
    setSelectedOption(null);
    setIsAnswered(false);
    setCurrentIndex((prev) => (prev + 1) % filteredSentences.length);
  }, [filteredSentences.length]);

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

  // Render sentence template with slot
  const renderSentenceWithSlot = () => {
    const parts = currentItem.sentenceTemplate.split('{slot}');
    return (
      <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight leading-relaxed">
        <span>{parts[0]}</span>
        <span className="text-rose-600 dark:text-rose-400 border-b-2 border-rose-500/50 pb-0.5 mx-1 inline-block">
          {isAnswered ? currentItem.correct : `[ ? (${currentItem.lemma}) ]`}
        </span>
        <span>{parts[1]}</span>
      </h1>
    );
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-6 flex flex-col gap-6 animate-fadeIn">
      {/* Top Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
        <button
          onClick={onBackToMenu}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors active:scale-95"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>В меню</span>
        </button>

        <div className="text-xs font-mono text-zinc-400 dark:text-zinc-500">
          Вопрос {(currentIndex % filteredSentences.length) + 1} из {filteredSentences.length}
        </div>
      </div>

      {/* Case Selector Filter Chips */}
      <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-zinc-500 dark:text-zinc-400">
            Активные падежи для тренировки:
          </span>
          <span className="text-[11px] font-mono text-zinc-400">
            {selectedCases.length} выбрано
          </span>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {AVAILABLE_CASES.map((caseItem) => {
            const isChecked = selectedCases.includes(caseItem.id);
            return (
              <button
                key={caseItem.id}
                onClick={() => handleToggleCase(caseItem.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all active:scale-95 ${
                  isChecked
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-300 font-semibold'
                    : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
                }`}
              >
                <div
                  className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-colors ${
                    isChecked
                      ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500'
                      : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800'
                  }`}
                >
                  {isChecked && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                </div>
                <span>{caseItem.label}</span>
                <span className="text-[10px] opacity-70">({caseItem.russianName})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Flashcard Card */}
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
          <div className="flex items-center justify-between w-full mb-3">
            <span className="text-[11px] uppercase tracking-wider font-medium text-zinc-400 dark:text-zinc-500">
              Zdanie w kontekście (Вставьте верную форму)
            </span>
            <button
              onClick={() => speakPolish(fullSpokenText)}
              title="Прослушать предложение"
              className="p-1 rounded text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Volume2 className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          {/* Sentence Display */}
          <div className="mb-2 mt-1">
            {renderSentenceWithSlot()}
          </div>

          {/* Sentence Translation */}
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mb-6">
            {currentItem.translation}
          </p>

          {/* Feedback & Detailed Post-Answer Trigger Analysis */}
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
                  Правильный ответ: <span className="font-semibold">{currentItem.correct}</span>
                </span>
              </div>

              {/* Grammar Trigger Breakdown Card */}
              <div
                className={`w-full text-left p-4 rounded-xl border-l-2 space-y-2 mt-1 text-xs sm:text-sm ${
                  isCorrect
                    ? 'border-emerald-500/70 bg-emerald-500/5 dark:bg-emerald-500/10'
                    : 'border-rose-500/70 bg-rose-500/5 dark:bg-rose-500/10'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                    {currentItem.targetCaseLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                    Триггер: {currentItem.triggerWord}
                  </span>
                </div>

                <div className="flex items-start gap-1.5 pt-1 text-zinc-700 dark:text-zinc-300">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-zinc-400" strokeWidth={1.75} />
                  <p className="leading-relaxed font-normal">
                    {currentItem.triggerExplanation}
                  </p>
                </div>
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
                  'border-emerald-500/60 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200 font-semibold';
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
