import React, { useState, useMemo, useCallback } from 'react';
import type { DopelniaczPluralCategory, DopelniaczPluralItem } from '../types';
import { DOPELNIACZ_PLURAL_DATA } from '../data/caseWords/dopelniaczPluralWords';
import { speakPolish, playSuccessSound, playErrorSound } from '../utils/audio';
import {
  DrillShell,
  DrillCard,
  DrillFeedback,
  DrillOptionButton,
  DrillSlot,
  useDrillHotkeys,
  type DrillTab,
} from './drill';

interface DopelniaczPluralModuleProps {
  onBackToMenu: () => void;
  onOpenRules: () => void;
}

const CATEGORIES: DrillTab<DopelniaczPluralCategory>[] = [
  { id: 'all', label: 'Все' },
  { id: 'męski', label: 'Мужской' },
  { id: 'żeński', label: 'Женский' },
  { id: 'nijaki', label: 'Средний' },
  { id: 'przymiotnik', label: 'Прилагательные' },
];

export const DopelniaczPluralModule: React.FC<DopelniaczPluralModuleProps> = ({
  onBackToMenu,
  onOpenRules,
}) => {
  const [activeCategory, setActiveCategory] = useState<DopelniaczPluralCategory>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);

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
    setShowHint(false);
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
    },
    [isAnswered, currentItem]
  );

  const handleNext = useCallback(() => {
    setSelectedOption(null);
    setIsAnswered(false);
    setShowHint(false);
    setCurrentIndex((prev) => (prev + 1) % filteredItems.length);
  }, [filteredItems.length]);

  const handleSpeak = useCallback(() => {
    speakPolish(
      isAnswered
        ? `${currentItem.triggerPhrase} ${currentItem.correct}`
        : currentItem.baseWord
    );
  }, [isAnswered, currentItem]);

  const handleToggleHint = useCallback(() => {
    setShowHint((prev) => !prev);
  }, []);

  useDrillHotkeys({
    isAnswered,
    optionCount: currentItem.options.length,
    onSelectIndex: (idx) => {
      const opt = currentItem.options[idx];
      if (opt) handleSelectOption(opt);
    },
    onNext: handleNext,
    onSpeak: handleSpeak,
    onToggleHint: handleToggleHint,
  });

  const hintSlot = !isAnswered ? (
    <div className="flex items-center justify-center min-h-[24px]">
      {showHint ? (
        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          {currentItem.stemType}
        </span>
      ) : (
        <button
          type="button"
          onClick={handleToggleHint}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 rounded px-1.5 py-0.5"
        >
          <span>Подсказка</span>
          <kbd className="text-[10px] font-mono px-1 py-0.5 rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
            H
          </kbd>
        </button>
      )}
    </div>
  ) : undefined;

  return (
    <DrillShell
      title="Dopełniacz: мн. число"
      onBackToMenu={onBackToMenu}
      onOpenRules={onOpenRules}
      tabs={CATEGORIES}
      activeTab={activeCategory}
      onTabChange={handleCategoryChange}
      hotkeyHint="1–4 ответ · H подсказка · R звук · Space далее"
    >
      <DrillCard
        isAnswered={isAnswered}
        isCorrect={isCorrect}
        topSlot={hintSlot}
        prompt={
          <>
            <span>{currentItem.triggerPhrase} </span>
            <DrillSlot isAnswered={isAnswered} isCorrect={isCorrect}>
              {isAnswered ? currentItem.correct : `[ ${currentItem.baseWord} ]`}
            </DrillSlot>
          </>
        }
        translation={currentItem.translation}
        onSpeak={handleSpeak}
        feedback={
          isAnswered ? (
            <DrillFeedback
              isCorrect={isCorrect}
              resultSummary={
                <>
                  {currentItem.triggerPhrase}{' '}
                  <span className="font-semibold">{currentItem.correct}</span>
                </>
              }
              resultMeta={currentItem.ending}
              explanationTitle={currentItem.stemType}
              explanation={currentItem.ruleExplanation}
              onOpenRules={onOpenRules}
              onNext={handleNext}
            />
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 gap-3">
        {currentItem.options.map((option, idx) => {
          const isSelected = selectedOption === option;
          const isRight = currentItem.correct === option;

          return (
            <DrillOptionButton
              key={option}
              label={option}
              hotkey={idx + 1}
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
