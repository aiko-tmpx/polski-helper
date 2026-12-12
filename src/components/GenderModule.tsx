import React, { useState, useCallback } from 'react';
import type { GenderWord, GrammaticalGender } from '../types';
import { GENDER_WORDS } from '../data/genderWords';
import { speakPolish, playSuccessSound, playErrorSound } from '../utils/audio';
import {
  DrillShell,
  DrillCard,
  DrillFeedback,
  DrillOptionButton,
  useDrillHotkeys,
} from './drill';

interface GenderModuleProps {
  onBackToMenu: () => void;
  onOpenRules: () => void;
}

interface GenderOptionConfig {
  id: GrammaticalGender;
  label: string;
  subLabel: string;
  hotkey: string;
}

const GENDER_OPTIONS: GenderOptionConfig[] = [
  { id: 'męski', label: 'Мужской', subLabel: 'ten', hotkey: '1' },
  { id: 'żeński', label: 'Женский', subLabel: 'ta', hotkey: '2' },
  { id: 'nijaki', label: 'Средний', subLabel: 'to', hotkey: '3' },
];

export const GenderModule: React.FC<GenderModuleProps> = ({
  onBackToMenu,
  onOpenRules,
}) => {
  const getRandomWord = useCallback((excludeId?: string): GenderWord => {
    const pool = GENDER_WORDS.filter((w) => w.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || GENDER_WORDS[0];
  }, []);

  const [currentWord, setCurrentWord] = useState<GenderWord>(() => getRandomWord());
  const [selectedGender, setSelectedGender] = useState<GrammaticalGender | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleNextWord = useCallback(() => {
    setIsAnswered(false);
    setSelectedGender(null);
    setCurrentWord(getRandomWord(currentWord.id));
  }, [currentWord.id, getRandomWord]);

  const handleSelectGender = useCallback(
    (gender: GrammaticalGender) => {
      if (isAnswered) return;
      const correct = currentWord.gender === gender;
      setSelectedGender(gender);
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

  const handleSpeak = useCallback(() => {
    speakPolish(currentWord.word);
  }, [currentWord.word]);

  useDrillHotkeys({
    isAnswered,
    optionCount: GENDER_OPTIONS.length,
    onSelectIndex: (idx) => {
      const target = GENDER_OPTIONS[idx];
      if (target) handleSelectGender(target.id);
    },
    onNext: handleNextWord,
    onSpeak: handleSpeak,
  });

  const getGenderLabel = (g: GrammaticalGender) => {
    if (g === 'męski') return 'Мужской род (ten)';
    if (g === 'żeński') return 'Женский род (ta)';
    return 'Средний род (to)';
  };

  return (
    <DrillShell
      title="Род существительных"
      onBackToMenu={onBackToMenu}
      onOpenRules={onOpenRules}
      hotkeyHint="1–3 ответ · R звук · Space далее"
    >
      <DrillCard
        isAnswered={isAnswered}
        isCorrect={isCorrect}
        prompt={currentWord.word}
        translation={currentWord.translation}
        onSpeak={handleSpeak}
        feedback={
          isAnswered ? (
            <DrillFeedback
              isCorrect={isCorrect}
              resultSummary={
                <>
                  {currentWord.word} →{' '}
                  <span className="font-semibold">{getGenderLabel(currentWord.gender)}</span>
                </>
              }
              explanationTitle="Правило рода"
              explanation={currentWord.detail}
              onOpenRules={onOpenRules}
              onNext={handleNextWord}
            />
          ) : undefined
        }
      />

      <div className="grid grid-cols-3 gap-2.5">
        {GENDER_OPTIONS.map(({ id, label, subLabel, hotkey }) => {
          const isSelected = selectedGender === id;
          const isRight = currentWord.gender === id;

          return (
            <DrillOptionButton
              key={id}
              variant="tile"
              label={label}
              subLabel={<span className="font-mono">{subLabel}</span>}
              hotkey={hotkey}
              disabled={isAnswered}
              isRight={isAnswered && isRight}
              isWrongPicked={isAnswered && isSelected && !isCorrect}
              isDimmed={isAnswered && !isRight && !isSelected}
              onClick={() => handleSelectGender(id)}
            />
          );
        })}
      </div>
    </DrillShell>
  );
};
