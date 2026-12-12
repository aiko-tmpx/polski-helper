import React, { useState, useCallback } from 'react';
import type {
  VirileSubMode,
  VirileNounWord,
  VirileAdjectiveWord,
  VirilePhraseItem,
} from '../types';
import {
  VIRILE_NOUNS_DATA,
  VIRILE_ADJECTIVES_DATA,
  VIRILE_PHRASES_DATA,
} from '../data/virileWords';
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

interface VirileModuleProps {
  initialSubMode?: VirileSubMode;
  onBackToMenu: () => void;
  onOpenRules: () => void;
}

const SUBMODES: DrillTab<VirileSubMode>[] = [
  { id: 'nouns', label: 'Существительные' },
  { id: 'adjectives', label: 'Прилагательные' },
  { id: 'phrases', label: 'Словосочетания' },
];

const NOUN_ENDING_OPTIONS = ['-i', '-y', '-e', '-owie'] as const;

export const VirileModule: React.FC<VirileModuleProps> = ({
  initialSubMode = 'nouns',
  onBackToMenu,
  onOpenRules,
}) => {
  const [subMode, setSubMode] = useState<VirileSubMode>(initialSubMode);

  // --- 1. Nouns ---
  const getRandomNoun = useCallback((excludeId?: string): VirileNounWord => {
    const pool = VIRILE_NOUNS_DATA.filter((w) => w.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || VIRILE_NOUNS_DATA[0];
  }, []);
  const [currentNoun, setCurrentNoun] = useState<VirileNounWord>(() => getRandomNoun());
  const [selectedNounEnding, setSelectedNounEnding] = useState<string | null>(null);
  const [isNounAnswered, setIsNounAnswered] = useState(false);
  const [isNounCorrect, setIsNounCorrect] = useState(false);

  // --- 2. Adjectives ---
  const getRandomAdj = useCallback((excludeId?: string): VirileAdjectiveWord => {
    const pool = VIRILE_ADJECTIVES_DATA.filter((a) => a.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || VIRILE_ADJECTIVES_DATA[0];
  }, []);
  const [currentAdj, setCurrentAdj] = useState<VirileAdjectiveWord>(() => getRandomAdj());
  const [selectedAdjOption, setSelectedAdjOption] = useState<string | null>(null);
  const [isAdjAnswered, setIsAdjAnswered] = useState(false);
  const [isAdjCorrect, setIsAdjCorrect] = useState(false);

  // --- 3. Phrases ---
  const getRandomPhrase = useCallback((excludeId?: string): VirilePhraseItem => {
    const pool = VIRILE_PHRASES_DATA.filter((p) => p.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || VIRILE_PHRASES_DATA[0];
  }, []);
  const [currentPhrase, setCurrentPhrase] = useState<VirilePhraseItem>(() => getRandomPhrase());
  const [phraseAdjPick, setPhraseAdjPick] = useState<string | null>(null);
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
    setSelectedAdjOption(null);
    setCurrentAdj(getRandomAdj(currentAdj.id));
  }, [currentAdj.id, getRandomAdj]);

  const handleNextPhrase = useCallback(() => {
    setIsPhraseAnswered(false);
    setPhraseAdjPick(null);
    setPhraseNounPick(null);
    setCurrentPhrase(getRandomPhrase(currentPhrase.id));
  }, [currentPhrase.id, getRandomPhrase]);

  const handleSelectNounEnding = useCallback(
    (ending: '-i' | '-y' | '-e' | '-owie') => {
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

  const handleSelectAdjOption = useCallback(
    (option: string) => {
      if (isAdjAnswered) return;
      const correct = currentAdj.plural === option;
      setSelectedAdjOption(option);
      setIsAdjAnswered(true);
      setIsAdjCorrect(correct);
      if (correct) playSuccessSound();
      else playErrorSound();
    },
    [isAdjAnswered, currentAdj]
  );

  const handlePhraseAdjClick = useCallback(
    (pick: string) => {
      if (isPhraseAnswered) return;
      setPhraseAdjPick(pick);

      if (phraseNounPick) {
        const correct =
          pick === currentPhrase.adjPlural && phraseNounPick === currentPhrase.nounEnding;
        setIsPhraseAnswered(true);
        setIsPhraseCorrect(correct);
        if (correct) playSuccessSound();
        else playErrorSound();
      }
    },
    [isPhraseAnswered, phraseNounPick, currentPhrase]
  );

  const handlePhraseNounClick = useCallback(
    (pick: '-i' | '-y' | '-e' | '-owie') => {
      if (isPhraseAnswered) return;
      setPhraseNounPick(pick);

      if (phraseAdjPick) {
        const correct =
          phraseAdjPick === currentPhrase.adjPlural && pick === currentPhrase.nounEnding;
        setIsPhraseAnswered(true);
        setIsPhraseCorrect(correct);
        if (correct) playSuccessSound();
        else playErrorSound();
      }
    },
    [isPhraseAnswered, phraseAdjPick, currentPhrase]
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
      ? NOUN_ENDING_OPTIONS.length
      : subMode === 'adjectives'
      ? currentAdj.options.length
      : activePhraseStep === 1
      ? currentPhrase.adjOptions.length
      : activePhraseStep === 2
      ? NOUN_ENDING_OPTIONS.length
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
        const ending = NOUN_ENDING_OPTIONS[idx];
        if (ending) handleSelectNounEnding(ending);
      } else if (subMode === 'adjectives') {
        const opt = currentAdj.options[idx];
        if (opt) handleSelectAdjOption(opt);
      } else if (activePhraseStep === 1) {
        const opt = currentPhrase.adjOptions[idx];
        if (opt) handlePhraseAdjClick(opt);
      } else if (activePhraseStep === 2) {
        const ending = NOUN_ENDING_OPTIONS[idx];
        if (ending) handlePhraseNounClick(ending);
      }
    },
    [
      subMode,
      activePhraseStep,
      currentAdj.options,
      currentPhrase.adjOptions,
      handleSelectNounEnding,
      handleSelectAdjOption,
      handlePhraseAdjClick,
      handlePhraseNounClick,
    ]
  );

  useDrillHotkeys({
    isAnswered: isCurrentAnswered,
    optionCount: currentOptionCount,
    onSelectIndex: handleSelectByIndex,
    onNext: handleNext,
    onSpeak: handleSpeak,
  });

  return (
    <DrillShell
      title="Множественное: мужчины (oni)"
      onBackToMenu={onBackToMenu}
      onOpenRules={onOpenRules}
      tabs={SUBMODES}
      activeTab={subMode}
      onTabChange={setSubMode}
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
                  resultMeta={currentNoun.alternation || currentNoun.correctEnding}
                  explanation={currentNoun.detail}
                  onOpenRules={onOpenRules}
                  onNext={handleNextNoun}
                />
              ) : undefined
            }
          />

          <div className="grid grid-cols-4 gap-2.5">
            {NOUN_ENDING_OPTIONS.map((ending, index) => {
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
                  resultMeta={currentAdj.alternation}
                  explanationTitle="Чередование"
                  explanation={currentAdj.ruleExplanation}
                  onOpenRules={onOpenRules}
                  onNext={handleNextAdj}
                />
              ) : undefined
            }
          />

          <div className="grid grid-cols-2 gap-3">
            {currentAdj.options.map((option, index) => {
              const isSelected = selectedAdjOption === option;
              const isRight = currentAdj.plural === option;

              return (
                <DrillOptionButton
                  key={option}
                  label={option}
                  hotkey={index + 1}
                  disabled={isAdjAnswered}
                  isRight={isAdjAnswered && isRight}
                  isWrongPicked={isAdjAnswered && isSelected && !isAdjCorrect}
                  isDimmed={isAdjAnswered && !isRight && !isSelected}
                  onClick={() => handleSelectAdjOption(option)}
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
                  <span>oni: </span>
                  <DrillSlot isAnswered isCorrect={isPhraseCorrect}>
                    {currentPhrase.fullPlural}
                  </DrillSlot>
                </>
              ) : (
                <>
                  <span>oni: </span>
                  <DrillSlot isFilled={Boolean(phraseAdjPick)}>
                    {phraseAdjPick ?? '___'}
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
                  explanationTitle="Мужсколичностная форма (oni)"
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
                {currentPhrase.adjOptions.map((opt, index) => {
                  const isPicked = phraseAdjPick === opt;
                  const isRight = opt === currentPhrase.adjPlural;

                  return (
                    <DrillOptionButton
                      key={opt}
                      label={opt}
                      hotkey={activePhraseStep === 1 ? index + 1 : undefined}
                      disabled={isPhraseAnswered}
                      isPicked={!isPhraseAnswered && isPicked}
                      isRight={isPhraseAnswered && isRight}
                      isWrongPicked={isPhraseAnswered && isPicked && !isRight}
                      isDimmed={isPhraseAnswered && !isRight && !isPicked}
                      onClick={() => handlePhraseAdjClick(opt)}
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
                <span>2. Окончание существительного ({currentPhrase.nounSingular})</span>
                {phraseNounPick && (
                  <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                    {phraseNounPick}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {NOUN_ENDING_OPTIONS.map((ending, index) => {
                  const isPicked = phraseNounPick === ending;
                  const isRight = ending === currentPhrase.nounEnding;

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
                      onClick={() => handlePhraseNounClick(ending)}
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
