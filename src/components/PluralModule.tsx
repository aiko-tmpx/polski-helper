import React, { useState, useCallback } from 'react';
import type { PluralSubMode, NounWord, AdjectiveWord, PhraseItem } from '../types';
import { NOUNS_DATA, ADJECTIVES_DATA, PHRASES_DATA } from '../data/pluralWords';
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

interface PluralModuleProps {
  initialSubMode?: PluralSubMode;
  onBackToMenu: () => void;
  onOpenRules: () => void;
}

const SUBMODES: DrillTab<PluralSubMode>[] = [
  { id: 'nouns', label: 'Существительные' },
  { id: 'adjectives', label: 'Прилагательные' },
  { id: 'phrases', label: 'Словосочетания' },
];

const NOUN_ENDINGS = ['-y', '-i', '-e', '-a'] as const;
const ADJ_ENDINGS = ['-e', '-ie'] as const;

export const PluralModule: React.FC<PluralModuleProps> = ({
  initialSubMode = 'nouns',
  onBackToMenu,
  onOpenRules,
}) => {
  const [subMode, setSubMode] = useState<PluralSubMode>(initialSubMode);

  // --- Submode 1: Nouns ---
  const getRandomNoun = useCallback((excludeId?: string): NounWord => {
    const pool = NOUNS_DATA.filter((n) => n.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || NOUNS_DATA[0];
  }, []);
  const [currentNoun, setCurrentNoun] = useState<NounWord>(() => getRandomNoun());
  const [selectedNounEnding, setSelectedNounEnding] = useState<string | null>(null);
  const [isNounAnswered, setIsNounAnswered] = useState(false);
  const [isNounCorrect, setIsNounCorrect] = useState(false);

  // --- Submode 2: Adjectives ---
  const getRandomAdj = useCallback((excludeId?: string): AdjectiveWord => {
    const pool = ADJECTIVES_DATA.filter((a) => a.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || ADJECTIVES_DATA[0];
  }, []);
  const [currentAdj, setCurrentAdj] = useState<AdjectiveWord>(() => getRandomAdj());
  const [selectedAdjEnding, setSelectedAdjEnding] = useState<string | null>(null);
  const [isAdjAnswered, setIsAdjAnswered] = useState(false);
  const [isAdjCorrect, setIsAdjCorrect] = useState(false);

  // --- Submode 3: Phrases ---
  const getRandomPhrase = useCallback((excludeId?: string): PhraseItem => {
    const pool = PHRASES_DATA.filter((p) => p.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || PHRASES_DATA[0];
  }, []);
  const [currentPhrase, setCurrentPhrase] = useState<PhraseItem>(() => getRandomPhrase());
  const [phraseAdjPick, setPhraseAdjPick] = useState<'-e' | '-ie' | null>(null);
  const [phraseNounPick, setPhraseNounPick] = useState<string | null>(null);
  const [isPhraseAnswered, setIsPhraseAnswered] = useState(false);
  const [isPhraseCorrect, setIsPhraseCorrect] = useState(false);

  const handleNextNoun = useCallback(() => {
    setIsNounAnswered(false);
    setSelectedNounEnding(null);
    setCurrentNoun(getRandomNoun(currentNoun.id));
  }, [currentNoun.id, getRandomNoun]);

  const handleNextAdj = useCallback(() => {
    setIsAdjAnswered(false);
    setSelectedAdjEnding(null);
    setCurrentAdj(getRandomAdj(currentAdj.id));
  }, [currentAdj.id, getRandomAdj]);

  const handleNextPhrase = useCallback(() => {
    setIsPhraseAnswered(false);
    setPhraseAdjPick(null);
    setPhraseNounPick(null);
    setCurrentPhrase(getRandomPhrase(currentPhrase.id));
  }, [currentPhrase.id, getRandomPhrase]);

  const handleSelectNounEnding = useCallback(
    (ending: '-y' | '-i' | '-e' | '-a') => {
      if (isNounAnswered) return;
      const correct = currentNoun.correctEnding === ending;
      setSelectedNounEnding(ending);
      setIsNounAnswered(true);
      setIsNounCorrect(correct);
      if (correct) playSuccessSound();
      else playErrorSound();
    },
    [isNounAnswered, currentNoun]
  );

  const handleSelectAdjEnding = useCallback(
    (ending: '-e' | '-ie') => {
      if (isAdjAnswered) return;
      const correct = currentAdj.correctEnding === ending;
      setSelectedAdjEnding(ending);
      setIsAdjAnswered(true);
      setIsAdjCorrect(correct);
      if (correct) playSuccessSound();
      else playErrorSound();
    },
    [isAdjAnswered, currentAdj]
  );

  const checkPhraseAnswer = useCallback(
    (adjEnding: '-e' | '-ie', nounEnding: string) => {
      const correct =
        currentPhrase.adjEnding === adjEnding && currentPhrase.nounEnding === nounEnding;
      setIsPhraseAnswered(true);
      setIsPhraseCorrect(correct);
      if (correct) playSuccessSound();
      else playErrorSound();
    },
    [currentPhrase]
  );

  const handlePickPhraseAdj = useCallback(
    (ending: '-e' | '-ie') => {
      if (isPhraseAnswered) return;
      setPhraseAdjPick(ending);
      if (phraseNounPick) {
        checkPhraseAnswer(ending, phraseNounPick);
      }
    },
    [isPhraseAnswered, phraseNounPick, checkPhraseAnswer]
  );

  const handlePickPhraseNoun = useCallback(
    (ending: '-y' | '-i' | '-e' | '-a') => {
      if (isPhraseAnswered) return;
      setPhraseNounPick(ending);
      if (phraseAdjPick) {
        checkPhraseAnswer(phraseAdjPick, ending);
      }
    },
    [isPhraseAnswered, phraseAdjPick, checkPhraseAnswer]
  );

  const activePhraseStep = !phraseAdjPick ? 1 : !phraseNounPick ? 2 : null;

  const isCurrentAnswered =
    subMode === 'nouns'
      ? isNounAnswered
      : subMode === 'adjectives'
      ? isAdjAnswered
      : isPhraseAnswered;

  const currentOptionCount =
    subMode === 'nouns'
      ? NOUN_ENDINGS.length
      : subMode === 'adjectives'
      ? ADJ_ENDINGS.length
      : activePhraseStep === 1
      ? ADJ_ENDINGS.length
      : activePhraseStep === 2
      ? NOUN_ENDINGS.length
      : 0;

  const handleSpeak = useCallback(() => {
    if (subMode === 'nouns') {
      speakPolish(isNounAnswered ? currentNoun.plural : currentNoun.singular);
    } else if (subMode === 'adjectives') {
      speakPolish(isAdjAnswered ? currentAdj.plural : currentAdj.singular);
    } else {
      speakPolish(
        isPhraseAnswered
          ? currentPhrase.fullPlural
          : `${currentPhrase.adjSingular} ${currentPhrase.nounSingular}`
      );
    }
  }, [
    subMode,
    isNounAnswered,
    currentNoun,
    isAdjAnswered,
    currentAdj,
    isPhraseAnswered,
    currentPhrase,
  ]);

  const handleNext = useCallback(() => {
    if (subMode === 'nouns') handleNextNoun();
    else if (subMode === 'adjectives') handleNextAdj();
    else handleNextPhrase();
  }, [subMode, handleNextNoun, handleNextAdj, handleNextPhrase]);

  const handleSelectByIndex = useCallback(
    (idx: number) => {
      if (subMode === 'nouns') {
        const ending = NOUN_ENDINGS[idx];
        if (ending) handleSelectNounEnding(ending);
      } else if (subMode === 'adjectives') {
        const ending = ADJ_ENDINGS[idx];
        if (ending) handleSelectAdjEnding(ending);
      } else if (activePhraseStep === 1) {
        const ending = ADJ_ENDINGS[idx];
        if (ending) handlePickPhraseAdj(ending);
      } else if (activePhraseStep === 2) {
        const ending = NOUN_ENDINGS[idx];
        if (ending) handlePickPhraseNoun(ending);
      }
    },
    [
      subMode,
      activePhraseStep,
      handleSelectNounEnding,
      handleSelectAdjEnding,
      handlePickPhraseAdj,
      handlePickPhraseNoun,
    ]
  );

  useDrillHotkeys({
    isAnswered: isCurrentAnswered,
    optionCount: currentOptionCount,
    onSelectIndex: handleSelectByIndex,
    onNext: handleNext,
    onSpeak: handleSpeak,
  });

  const hotkeyHint =
    subMode === 'adjectives'
      ? '1–2 ответ · R звук · Space далее'
      : subMode === 'phrases'
      ? '1–2 прил. · 1–4 сущ. · R звук · Space далее'
      : '1–4 ответ · R звук · Space далее';

  return (
    <DrillShell
      title="Множественное: вещи и женщины"
      onBackToMenu={onBackToMenu}
      onOpenRules={onOpenRules}
      tabs={SUBMODES}
      activeTab={subMode}
      onTabChange={setSubMode}
      hotkeyHint={hotkeyHint}
    >
      {subMode === 'nouns' && (
        <>
          <DrillCard
            isAnswered={isNounAnswered}
            isCorrect={isNounCorrect}
            prompt={currentNoun.singular}
            translation={currentNoun.translation}
            onSpeak={handleSpeak}
            feedback={
              isNounAnswered ? (
                <DrillFeedback
                  isCorrect={isNounCorrect}
                  resultSummary={
                    <>
                      {currentNoun.singular} →{' '}
                      <span className="font-semibold">{currentNoun.plural}</span>
                    </>
                  }
                  resultMeta={currentNoun.correctEnding}
                  explanation={currentNoun.detail}
                  onOpenRules={onOpenRules}
                  onNext={handleNextNoun}
                />
              ) : undefined
            }
          />

          <div className="grid grid-cols-4 gap-2.5">
            {NOUN_ENDINGS.map((ending, index) => {
              const isSelected = selectedNounEnding === ending;
              const isRight = currentNoun.correctEnding === ending;

              return (
                <DrillOptionButton
                  key={ending}
                  variant="tile"
                  label={ending}
                  hotkey={index + 1}
                  disabled={isNounAnswered}
                  isRight={isNounAnswered && isRight}
                  isWrongPicked={isNounAnswered && isSelected && !isNounCorrect}
                  isDimmed={isNounAnswered && !isRight && !isSelected}
                  onClick={() => handleSelectNounEnding(ending)}
                />
              );
            })}
          </div>
        </>
      )}

      {subMode === 'adjectives' && (
        <>
          <DrillCard
            isAnswered={isAdjAnswered}
            isCorrect={isAdjCorrect}
            prompt={currentAdj.singular}
            translation={currentAdj.translation}
            onSpeak={handleSpeak}
            feedback={
              isAdjAnswered ? (
                <DrillFeedback
                  isCorrect={isAdjCorrect}
                  resultSummary={
                    <>
                      {currentAdj.singular} →{' '}
                      <span className="font-semibold">{currentAdj.plural}</span>
                    </>
                  }
                  resultMeta={currentAdj.correctEnding}
                  explanation={currentAdj.detail}
                  onOpenRules={onOpenRules}
                  onNext={handleNextAdj}
                />
              ) : undefined
            }
          />

          <div className="grid grid-cols-2 gap-3">
            {ADJ_ENDINGS.map((ending, index) => {
              const isSelected = selectedAdjEnding === ending;
              const isRight = currentAdj.correctEnding === ending;

              return (
                <DrillOptionButton
                  key={ending}
                  variant="tile"
                  label={ending}
                  hotkey={index + 1}
                  disabled={isAdjAnswered}
                  isRight={isAdjAnswered && isRight}
                  isWrongPicked={isAdjAnswered && isSelected && !isAdjCorrect}
                  isDimmed={isAdjAnswered && !isRight && !isSelected}
                  onClick={() => handleSelectAdjEnding(ending)}
                />
              );
            })}
          </div>
        </>
      )}

      {subMode === 'phrases' && (
        <>
          <DrillCard
            isAnswered={isPhraseAnswered}
            isCorrect={isPhraseCorrect}
            topSlot={
              <div className="flex items-baseline justify-center gap-2 pb-3.5 border-b border-zinc-100 dark:border-zinc-800/80 text-sm">
                <span className="text-xs text-zinc-400 dark:text-zinc-500">Ед. число:</span>
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  {currentPhrase.adjSingular} {currentPhrase.nounSingular}
                </span>
              </div>
            }
            prompt={
              isPhraseAnswered ? (
                <>
                  <span>one: </span>
                  <DrillSlot isAnswered isCorrect={isPhraseCorrect}>
                    {currentPhrase.fullPlural}
                  </DrillSlot>
                </>
              ) : (
                <>
                  <span>one: </span>
                  <DrillSlot isFilled={Boolean(phraseAdjPick)}>
                    {phraseAdjPick
                      ? `${currentPhrase.adjSingular} (${phraseAdjPick})`
                      : '___'}
                  </DrillSlot>
                  <span> </span>
                  <DrillSlot isFilled={Boolean(phraseNounPick)}>
                    {phraseNounPick
                      ? `${currentPhrase.nounSingular} (${phraseNounPick})`
                      : '___'}
                  </DrillSlot>
                </>
              )
            }
            translation={currentPhrase.translation}
            onSpeak={handleSpeak}
            feedback={
              isPhraseAnswered ? (
                <DrillFeedback
                  isCorrect={isPhraseCorrect}
                  resultSummary={currentPhrase.fullPlural}
                  explanationTitle="Согласование во множественном числе"
                  explanation={
                    <div className="space-y-1">
                      <div>
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                          Прилагательное:{' '}
                        </span>
                        <span>{currentPhrase.adjExplanation}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                          Существительное:{' '}
                        </span>
                        <span>{currentPhrase.nounExplanation}</span>
                      </div>
                    </div>
                  }
                  onOpenRules={onOpenRules}
                  onNext={handleNextPhrase}
                />
              ) : undefined
            }
          />

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-zinc-500 dark:text-zinc-400 font-medium px-0.5">
                <span>1. Прилагательное ({currentPhrase.adjSingular})</span>
                {phraseAdjPick && (
                  <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                    {phraseAdjPick}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {ADJ_ENDINGS.map((ending, index) => {
                  const isPicked = phraseAdjPick === ending;
                  const isRight = currentPhrase.adjEnding === ending;

                  return (
                    <DrillOptionButton
                      key={ending}
                      variant="tile"
                      label={ending}
                      hotkey={activePhraseStep === 1 ? index + 1 : undefined}
                      disabled={isPhraseAnswered}
                      isPicked={!isPhraseAnswered && isPicked}
                      isRight={isPhraseAnswered && isRight}
                      isWrongPicked={isPhraseAnswered && isPicked && !isRight}
                      isDimmed={isPhraseAnswered && !isRight && !isPicked}
                      onClick={() => handlePickPhraseAdj(ending)}
                    />
                  );
                })}
              </div>
            </div>

            <div
              className={`space-y-2 transition-opacity ${
                !phraseAdjPick && !isPhraseAnswered ? 'opacity-50' : 'opacity-100'
              }`}
            >
              <div className="flex justify-between items-center text-xs text-zinc-500 dark:text-zinc-400 font-medium px-0.5">
                <span>2. Существительное ({currentPhrase.nounSingular})</span>
                {phraseNounPick && (
                  <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                    {phraseNounPick}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {NOUN_ENDINGS.map((ending, index) => {
                  const isPicked = phraseNounPick === ending;
                  const isRight = currentPhrase.nounEnding === ending;

                  return (
                    <DrillOptionButton
                      key={ending}
                      variant="tile"
                      label={ending}
                      hotkey={activePhraseStep === 2 ? index + 1 : undefined}
                      disabled={isPhraseAnswered}
                      isPicked={!isPhraseAnswered && isPicked}
                      isRight={isPhraseAnswered && isRight}
                      isWrongPicked={isPhraseAnswered && isPicked && !isRight}
                      isDimmed={isPhraseAnswered && !isRight && !isPicked}
                      onClick={() => handlePickPhraseNoun(ending)}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </DrillShell>
  );
};
