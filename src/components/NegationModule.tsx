import React, { useState, useMemo, useCallback } from 'react';
import type { NegationCategory, NegationTransformationItem } from '../types';
import { NEGATION_TRANSFORMATION_DATA } from '../data/caseWords/negationWords';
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

interface NegationModuleProps {
  onBackToMenu: () => void;
  onOpenRules: () => void;
}

const CATEGORIES: DrillTab<NegationCategory>[] = [
  { id: 'all', label: 'Все' },
  { id: 'żeński', label: 'Женский' },
  { id: 'męski', label: 'Мужской' },
  { id: 'nijaki', label: 'Средний' },
  { id: 'mnoga', label: 'Мн. число' },
];

export const NegationModule: React.FC<NegationModuleProps> = ({
  onBackToMenu,
  onOpenRules,
}) => {
  const [activeCategory, setActiveCategory] = useState<NegationCategory>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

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

  const handleSelectOption = useCallback(
    (option: string) => {
      if (isAnswered) return;
      const correct = option === currentItem.negativeCorrect;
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
    setCurrentIndex((prev) => (prev + 1) % filteredItems.length);
  }, [filteredItems.length]);

  const handleSpeak = useCallback(() => {
    speakPolish(
      isAnswered
        ? `${currentItem.negativeLeadIn} ${currentItem.negativeCorrect}`
        : currentItem.affirmativeSentence
    );
  }, [isAnswered, currentItem]);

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

  const renderAffirmativeReference = () => {
    const obj = currentItem.affirmativeObject;
    const sentence = currentItem.affirmativeSentence;
    const idx = sentence.indexOf(obj);
    if (idx === -1) {
      return <span>{sentence}</span>;
    }

    return (
      <>
        <span>{sentence.slice(0, idx)}</span>
        <span className="font-semibold text-zinc-900 dark:text-zinc-100 underline decoration-zinc-300 dark:decoration-zinc-700 underline-offset-4">
          {obj}
        </span>
        <span>{sentence.slice(idx + obj.length)}</span>
      </>
    );
  };

  return (
    <DrillShell
      title="Отрицание (Biernik → Dopełniacz)"
      onBackToMenu={onBackToMenu}
      onOpenRules={onOpenRules}
      tabs={CATEGORIES}
      activeTab={activeCategory}
      onTabChange={handleCategoryChange}
    >
      <DrillCard
        isAnswered={isAnswered}
        isCorrect={isCorrect}
        topSlot={
          <div className="flex items-baseline justify-center gap-2 pb-3.5 border-b border-zinc-100 dark:border-zinc-800/80 text-sm">
            <span className="text-xs text-zinc-400 dark:text-zinc-500 shrink-0">
              Утверждение:
            </span>
            <span className="text-zinc-700 dark:text-zinc-300">
              {renderAffirmativeReference()}
            </span>
          </div>
        }
        prompt={
          <>
            <span>{currentItem.negativeLeadIn} </span>
            <DrillSlot isAnswered={isAnswered} isCorrect={isCorrect}>
              {isAnswered ? currentItem.negativeCorrect : '[ ___ ]'}
            </DrillSlot>
          </>
        }
        translation={currentItem.translation}
        onSpeak={handleSpeak}
        speakLabel={isAnswered ? 'Прослушать отрицание' : 'Прослушать утверждение'}
        feedback={
          isAnswered ? (
            <DrillFeedback
              isCorrect={isCorrect}
              explanationTitle="Трансформация Biernik → Dopełniacz"
              explanation={currentItem.ruleExplanation}
              onOpenRules={onOpenRules}
              onNext={handleNext}
            />
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 gap-3">
        {currentItem.options.map((option, index) => {
          const isSelected = selectedOption === option;
          const isRight = currentItem.negativeCorrect === option;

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
