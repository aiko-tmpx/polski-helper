import React, { useState, useCallback } from 'react';
import type { DopelniaczSubMode, DopelniaczItem } from '../types';
import {
  DOPELNIACZ_NOUNS,
  DOPELNIACZ_ADJECTIVES,
  DOPELNIACZ_PHRASES,
  DOPELNIACZ_PRONOUNS,
} from '../data/caseWords/dopelniaczWords';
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

interface DopelniaczModuleProps {
  initialSubMode?: DopelniaczSubMode;
  onBackToMenu: () => void;
  onOpenRules: () => void;
}

const SUBMODES: DrillTab<DopelniaczSubMode>[] = [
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

  const placeholder = `[ ${currentItem.baseText} ]`;
  const hasInlinePlaceholder = currentItem.leadIn.includes(placeholder);

  const solvedPhrase = hasInlinePlaceholder
    ? currentItem.leadIn.replace(placeholder, currentItem.correct)
    : `${currentItem.leadIn} ${currentItem.correct}`;

  const handleSpeak = useCallback(() => {
    speakPolish(isAnswered ? solvedPhrase : currentItem.baseText);
  }, [isAnswered, solvedPhrase, currentItem.baseText]);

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

  const promptNode = hasInlinePlaceholder ? (
    <>
      <span>{currentItem.leadIn.split(placeholder)[0]}</span>
      <span className="mx-1">
        <DrillSlot isAnswered={isAnswered} isCorrect={isCorrect}>
          {isAnswered ? currentItem.correct : placeholder}
        </DrillSlot>
      </span>
      <span>{currentItem.leadIn.split(placeholder)[1]}</span>
    </>
  ) : (
    <>
      <span>{currentItem.leadIn} </span>
      <DrillSlot isAnswered={isAnswered} isCorrect={isCorrect}>
        {isAnswered ? currentItem.correct : placeholder}
      </DrillSlot>
    </>
  );

  return (
    <DrillShell
      title="Родительный падеж (Dopełniacz)"
      onBackToMenu={onBackToMenu}
      onOpenRules={onOpenRules}
      tabs={SUBMODES}
      activeTab={subMode}
      onTabChange={handleSubModeChange}
    >
      <DrillCard
        isAnswered={isAnswered}
        isCorrect={isCorrect}
        prompt={promptNode}
        translation={currentItem.translation}
        onSpeak={handleSpeak}
        feedback={
          isAnswered ? (
            <DrillFeedback
              isCorrect={isCorrect}
              explanationTitle="Dopełniacz (kogo? czego?)"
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
