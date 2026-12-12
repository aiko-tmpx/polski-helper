import React, { useState, useCallback } from 'react';
import type { DopełniaczNounBlitzItem } from '../types';
import { DOPELNIACZ_BLITZ_WORDS } from '../data/caseWords/dopelniaczBlitzWords';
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

interface DopelniaczBlitzModuleProps {
  onBackToMenu: () => void;
  onOpenRules: () => void;
}

type BlitzTab = 'learning' | 'blitz';

const MODE_TABS: DrillTab<BlitzTab>[] = [
  { id: 'learning', label: 'С контекстом' },
  { id: 'blitz', label: 'Блиц (-a / -u)' },
];

export const DopelniaczBlitzModule: React.FC<DopelniaczBlitzModuleProps> = ({
  onBackToMenu,
  onOpenRules,
}) => {
  const [drillMode, setDrillMode] = useState<BlitzTab>('learning');
  const [showHint, setShowHint] = useState(false);

  const getRandomWord = useCallback((excludeId?: string): DopełniaczNounBlitzItem => {
    const pool = DOPELNIACZ_BLITZ_WORDS.filter((item) => item.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || DOPELNIACZ_BLITZ_WORDS[0];
  }, []);

  const [currentWord, setCurrentWord] = useState<DopełniaczNounBlitzItem>(() => getRandomWord());
  const [selectedEnding, setSelectedEnding] = useState<'-a' | '-u' | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const [buttonOrder, setButtonOrder] = useState<('-a' | '-u')[]>(() =>
    Math.random() > 0.5 ? ['-a', '-u'] : ['-u', '-a']
  );

  const handleNext = useCallback(() => {
    setIsAnswered(false);
    setSelectedEnding(null);
    setShowHint(false);
    setButtonOrder(Math.random() > 0.5 ? ['-a', '-u'] : ['-u', '-a']);
    setCurrentWord(getRandomWord(currentWord.id));
  }, [currentWord.id, getRandomWord]);

  const handleModeChange = useCallback((nextMode: BlitzTab) => {
    setDrillMode(nextMode);
    setIsAnswered(false);
    setSelectedEnding(null);
    setShowHint(false);
  }, []);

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

  const spokenText = isAnswered
    ? currentWord.containerPhrase
      ? currentWord.containerPhrase.fullPhrase
      : currentWord.correctForm
    : currentWord.word;

  const handleSpeak = useCallback(() => {
    speakPolish(spokenText);
  }, [spokenText]);

  const handleToggleHint = useCallback(() => {
    setShowHint((prev) => !prev);
  }, []);

  useDrillHotkeys({
    isAnswered,
    optionCount: buttonOrder.length,
    onSelectIndex: (idx) => {
      const ending = buttonOrder[idx];
      if (ending) handleSelect(ending);
    },
    onNext: handleNext,
    onSpeak: handleSpeak,
    onToggleHint: handleToggleHint,
  });

  const promptNode =
    drillMode === 'learning' && currentWord.containerPhrase ? (
      <>
        <span>{currentWord.containerPhrase.container} </span>
        <DrillSlot isAnswered={isAnswered} isCorrect={isCorrect}>
          {isAnswered ? currentWord.correctForm : `[ ${currentWord.word} ]`}
        </DrillSlot>
      </>
    ) : isAnswered ? (
      <DrillSlot isAnswered={isAnswered} isCorrect={isCorrect}>
        {currentWord.correctForm}
      </DrillSlot>
    ) : (
      currentWord.word
    );

  const hintSlot = !isAnswered ? (
    <div className="flex items-center justify-center min-h-[24px]">
      {showHint ? (
        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Категория: {currentWord.category}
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
      title="Dopełniacz: -a czy -u"
      onBackToMenu={onBackToMenu}
      onOpenRules={onOpenRules}
      tabs={MODE_TABS}
      activeTab={drillMode}
      onTabChange={handleModeChange}
      hotkeyHint="1–2 ответ · H подсказка · R звук · Space далее"
    >
      <DrillCard
        isAnswered={isAnswered}
        isCorrect={isCorrect}
        topSlot={hintSlot}
        prompt={promptNode}
        translation={
          drillMode === 'learning' && currentWord.containerPhrase
            ? currentWord.containerPhrase.translation
            : currentWord.translation
        }
        onSpeak={handleSpeak}
        feedback={
          isAnswered ? (
            <DrillFeedback
              isCorrect={isCorrect}
              resultSummary={
                <>
                  {currentWord.containerPhrase ? `${currentWord.containerPhrase.container} ` : ''}
                  <span className="font-semibold">{currentWord.correctForm}</span>
                </>
              }
              resultMeta={currentWord.correctEnding}
              alert={currentWord.hasFleetingE ? currentWord.eRuchomeHint : undefined}
              explanationTitle={`Категория: ${currentWord.category}`}
              explanation={currentWord.ruleExplanation}
              onOpenRules={onOpenRules}
              onNext={handleNext}
            />
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 gap-3">
        {buttonOrder.map((ending, index) => {
          const isSelected = selectedEnding === ending;
          const isRight = currentWord.correctEnding === ending;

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
            <DrillOptionButton
              key={ending}
              variant={drillMode === 'blitz' ? 'tile' : 'row'}
              label={buttonLabel}
              hotkey={index + 1}
              disabled={isAnswered}
              isRight={isAnswered && isRight}
              isWrongPicked={isAnswered && isSelected && !isCorrect}
              isDimmed={isAnswered && !isRight && !isSelected}
              onClick={() => handleSelect(ending)}
            />
          );
        })}
      </div>
    </DrillShell>
  );
};
