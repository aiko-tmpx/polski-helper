import React, { useState, useMemo, useCallback } from 'react';
import type { PolishCase, CaseSentenceItem } from '../types';
import { MEGA_MODE_SENTENCES } from '../data/caseWords/megaModeSentences';
import { speakPolish, playSuccessSound, playErrorSound } from '../utils/audio';
import {
  DrillShell,
  DrillCard,
  DrillFeedback,
  DrillOptionButton,
  DrillSlot,
  useDrillHotkeys,
} from './drill';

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

  const handleToggleCase = (caseId: PolishCase) => {
    setSelectedCases((prev) => {
      if (prev.includes(caseId)) {
        if (prev.length <= 1) return prev;
        return prev.filter((c) => c !== caseId);
      }
      return [...prev, caseId];
    });
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
  };

  const filteredSentences = useMemo(() => {
    return MEGA_MODE_SENTENCES.filter((item) => selectedCases.includes(item.targetCase));
  }, [selectedCases]);

  const currentItem: CaseSentenceItem = useMemo(() => {
    if (filteredSentences.length === 0) return MEGA_MODE_SENTENCES[0];
    return filteredSentences[currentIndex % filteredSentences.length];
  }, [filteredSentences, currentIndex]);

  const isCorrect = selectedOption === currentItem.correct;

  const solvedSentence = useMemo(() => {
    return currentItem.sentenceTemplate.replace('{slot}', currentItem.correct);
  }, [currentItem]);

  const handleSelectOption = useCallback(
    (option: string) => {
      if (isAnswered) return;
      const correct = option === currentItem.correct;
      setSelectedOption(option);
      setIsAnswered(true);
      if (correct) {
        playSuccessSound();
      } else {
        playErrorSound();
      }
    },
    [isAnswered, currentItem]
  );

  const handleNext = useCallback(() => {
    setSelectedOption(null);
    setIsAnswered(false);
    setCurrentIndex((prev) => (prev + 1) % filteredSentences.length);
  }, [filteredSentences.length]);

  const handleSpeak = useCallback(() => {
    speakPolish(isAnswered ? solvedSentence : currentItem.lemma);
  }, [isAnswered, solvedSentence, currentItem.lemma]);

  useDrillHotkeys({
    isAnswered,
    optionCount: currentItem.options.length,
    onSelectIndex: (idx) => {
      const opt = currentItem.options[idx];
      if (opt) handleSelectOption(opt);
    },
    onNext: handleNext,
    onSpeak: handleSpeak,
  });

  const parts = currentItem.sentenceTemplate.split('{slot}');

  return (
    <DrillShell
      title="Падежи в контексте"
      onBackToMenu={onBackToMenu}
      rightMeta={
        <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500">
          {(currentIndex % filteredSentences.length) + 1} / {filteredSentences.length}
        </span>
      }
      topSlot={
        <div className="flex flex-wrap items-center gap-1.5">
          {AVAILABLE_CASES.map((caseItem) => {
            const isChecked = selectedCases.includes(caseItem.id);
            return (
              <button
                key={caseItem.id}
                type="button"
                onClick={() => handleToggleCase(caseItem.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-300 ${
                  isChecked
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 shadow-xs'
                    : 'border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                }`}
              >
                <span>{caseItem.label}</span>
                <span className="text-[10px] ml-1 opacity-70">({caseItem.russianName})</span>
              </button>
            );
          })}
        </div>
      }
    >
      <DrillCard
        isAnswered={isAnswered}
        isCorrect={isCorrect}
        prompt={
          <span className="text-xl sm:text-2xl leading-relaxed">
            <span>{parts[0]}</span>
            <span className="mx-1">
              <DrillSlot isAnswered={isAnswered} isCorrect={isCorrect}>
                {isAnswered ? currentItem.correct : `[ ${currentItem.lemma} ]`}
              </DrillSlot>
            </span>
            <span>{parts[1]}</span>
          </span>
        }
        translation={currentItem.translation}
        onSpeak={handleSpeak}
        feedback={
          isAnswered ? (
            <DrillFeedback
              isCorrect={isCorrect}
              explanationTitle={currentItem.targetCaseLabel}
              explanationMeta={`Триггер: ${currentItem.triggerWord}`}
              explanation={currentItem.triggerExplanation}
              onNext={handleNext}
            />
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 gap-3">
        {currentItem.options.map((option, index) => {
          const isSelected = selectedOption === option;
          const isRight = currentItem.correct === option;

          return (
            <DrillOptionButton
              key={option}
              label={option}
              hotkey={index + 1}
              disabled={isAnswered}
              isRight={isAnswered && isRight}
              isWrongPicked={isAnswered && isSelected && !isCorrect}
              isDimmed={isAnswered && !isRight && !isSelected}
              onClick={() => handleSelectOption(option)}
            />
          );
        })}
      </div>
    </DrillShell>
  );
};
