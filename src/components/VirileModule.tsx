import React, { useState, useCallback, useEffect } from 'react';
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
  Volume2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  BookOpen,
  ArrowLeft,
  Info,
} from 'lucide-react';

interface VirileModuleProps {
  initialSubMode?: VirileSubMode;
  onBackToMenu: () => void;
  onOpenRules: () => void;
}

const SUBMODES: { id: VirileSubMode; label: string }[] = [
  { id: 'nouns', label: 'Существительные' },
  { id: 'adjectives', label: 'Прилагательные' },
  { id: 'phrases', label: 'Словосочетания' },
];

const NOUN_ENDING_OPTIONS: ('-i' | '-y' | '-e' | '-owie')[] = ['-i', '-y', '-e', '-owie'];

export const VirileModule: React.FC<VirileModuleProps> = ({
  initialSubMode = 'nouns',
  onBackToMenu,
  onOpenRules,
}) => {
  const [subMode, setSubMode] = useState<VirileSubMode>(initialSubMode);

  // --- 1. Nouns Submode State ---
  const getRandomNoun = useCallback((excludeId?: string): VirileNounWord => {
    const pool = VIRILE_NOUNS_DATA.filter((w) => w.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || VIRILE_NOUNS_DATA[0];
  }, []);
  const [currentNoun, setCurrentNoun] = useState<VirileNounWord>(() => getRandomNoun());
  const [selectedNounEnding, setSelectedNounEnding] = useState<string | null>(null);
  const [isNounAnswered, setIsNounAnswered] = useState(false);
  const [isNounCorrect, setIsNounCorrect] = useState(false);

  // --- 2. Adjectives Submode State ---
  const getRandomAdj = useCallback((excludeId?: string): VirileAdjectiveWord => {
    const pool = VIRILE_ADJECTIVES_DATA.filter((a) => a.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || VIRILE_ADJECTIVES_DATA[0];
  }, []);
  const [currentAdj, setCurrentAdj] = useState<VirileAdjectiveWord>(() => getRandomAdj());
  const [selectedAdjOption, setSelectedAdjOption] = useState<string | null>(null);
  const [isAdjAnswered, setIsAdjAnswered] = useState(false);
  const [isAdjCorrect, setIsAdjCorrect] = useState(false);

  // --- 3. Phrases Submode State (Mix Mode) ---
  const getRandomPhrase = useCallback((excludeId?: string): VirilePhraseItem => {
    const pool = VIRILE_PHRASES_DATA.filter((p) => p.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || VIRILE_PHRASES_DATA[0];
  }, []);
  const [currentPhrase, setCurrentPhrase] = useState<VirilePhraseItem>(() => getRandomPhrase());
  const [phraseAdjPick, setPhraseAdjPick] = useState<string | null>(null);
  const [phraseNounPick, setPhraseNounPick] = useState<string | null>(null);
  const [isPhraseAnswered, setIsPhraseAnswered] = useState(false);
  const [isPhraseCorrect, setIsPhraseCorrect] = useState(false);

  // --- Next Handlers ---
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

  // --- Answer Handlers ---
  const handleSelectNounEnding = useCallback(
    (ending: '-i' | '-y' | '-e' | '-owie') => {
      if (isNounAnswered) return;
      const correct = currentNoun.correctEnding === ending;
      setSelectedNounEnding(ending);
      setIsNounAnswered(true);
      setIsNounCorrect(correct);
      if (correct) {
        playSuccessSound();
      } else {
        playErrorSound();
      }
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
      if (correct) {
        playSuccessSound();
      } else {
        playErrorSound();
      }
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

  // --- Keyboard Navigation ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (subMode === 'nouns') {
        if (isNounAnswered) {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
            e.preventDefault();
            handleNextNoun();
          }
          return;
        }
        if (e.key === '1') handleSelectNounEnding('-i');
        if (e.key === '2') handleSelectNounEnding('-y');
        if (e.key === '3') handleSelectNounEnding('-e');
        if (e.key === '4') handleSelectNounEnding('-owie');
      } else if (subMode === 'adjectives') {
        if (isAdjAnswered) {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
            e.preventDefault();
            handleNextAdj();
          }
          return;
        }
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= currentAdj.options.length) {
          handleSelectAdjOption(currentAdj.options[num - 1]);
        }
      } else if (subMode === 'phrases') {
        if (isPhraseAnswered) {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
            e.preventDefault();
            handleNextPhrase();
          }
          return;
        }
        const num = parseInt(e.key, 10);
        if (!phraseAdjPick) {
          if (num >= 1 && num <= currentPhrase.adjOptions.length) {
            handlePhraseAdjClick(currentPhrase.adjOptions[num - 1]);
          }
        } else if (!phraseNounPick) {
          if (e.key === '1') handlePhraseNounClick('-i');
          if (e.key === '2') handlePhraseNounClick('-y');
          if (e.key === '3') handlePhraseNounClick('-e');
          if (e.key === '4') handlePhraseNounClick('-owie');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    subMode,
    isNounAnswered,
    isAdjAnswered,
    isPhraseAnswered,
    phraseAdjPick,
    phraseNounPick,
    handleNextNoun,
    handleNextAdj,
    handleNextPhrase,
    handleSelectNounEnding,
    handleSelectAdjOption,
    handlePhraseAdjClick,
    handlePhraseNounClick,
    currentAdj.options,
    currentPhrase.adjOptions,
  ]);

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

      {/* Submode Switcher Tabs */}
      <div className="grid grid-cols-3 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium">
        {SUBMODES.map((item) => (
          <button
            key={item.id}
            onClick={() => setSubMode(item.id)}
            className={`py-1.5 px-2 rounded-md transition-all text-center ${
              subMode === item.id
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-semibold'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ========================================================= */}
      {/* 1. NOUNS SUBMODE */}
      {/* ========================================================= */}
      {subMode === 'nouns' && (
        <div className="flex flex-col gap-5">
          <div
            className={`bg-white dark:bg-zinc-900/60 border rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center transition-colors ${
              isNounAnswered
                ? isNounCorrect
                  ? 'border-emerald-500/40 dark:border-emerald-500/30'
                  : 'border-rose-500/40 dark:border-rose-500/30'
                : 'border-zinc-200 dark:border-zinc-800'
            }`}
          >
            <span className="text-[11px] uppercase tracking-wider font-medium text-zinc-400 dark:text-zinc-500 mb-2">
              Существительное (oni / ci)
            </span>

            {/* Word + Audio */}
            <div className="flex items-center justify-center gap-2.5 mb-1.5">
              <h1 className="text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
                {currentNoun.singular}
              </h1>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  speakPolish(currentNoun.singular);
                }}
                title="Прослушать произношение"
                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <Volume2 className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* Translation */}
            <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mb-6">
              {currentNoun.translation}
            </p>

            {/* Feedback State */}
            {isNounAnswered && (
              <div className="w-full flex flex-col items-center gap-3 animate-fadeIn">
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border ${
                    isNounCorrect
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {isNounCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.75} />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" strokeWidth={1.75} />
                  )}
                  <span>
                    {currentNoun.singular} →{' '}
                    <span className="font-semibold">{currentNoun.plural}</span>
                  </span>
                  {currentNoun.alternation && (
                    <span className="text-xs font-mono opacity-80 pl-1 border-l border-current">
                      {currentNoun.alternation}
                    </span>
                  )}
                </div>

                {!isNounCorrect && (
                  <div className="w-full text-left p-3.5 rounded-r-lg border-l-2 border-rose-500/70 bg-rose-500/5 dark:bg-rose-500/10 space-y-1.5 mt-1">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                      <Info className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                      <span>Правило</span>
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-normal">
                      {currentNoun.detail}
                    </p>
                    <div className="pt-0.5">
                      <button
                        onClick={onOpenRules}
                        className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 underline transition-colors"
                      >
                        Посмотреть полное правило →
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-3 flex flex-col items-center gap-1">
                  <button
                    onClick={handleNextNoun}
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

          {/* 4 Ending buttons */}
          <div className="grid grid-cols-4 gap-2.5">
            {NOUN_ENDING_OPTIONS.map((ending, index) => {
              const isSelected = selectedNounEnding === ending;
              const isRight = currentNoun.correctEnding === ending;

              let btnState =
                'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-900 dark:text-zinc-100';

              if (isNounAnswered) {
                if (isRight) {
                  btnState =
                    'border-emerald-500/60 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200';
                } else if (isSelected && !isNounCorrect) {
                  btnState =
                    'border-rose-500/60 bg-rose-500/10 text-rose-950 dark:text-rose-200';
                } else {
                  btnState =
                    'border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600 opacity-40';
                }
              }

              return (
                <button
                  key={ending}
                  onClick={() => handleSelectNounEnding(ending)}
                  disabled={isNounAnswered}
                  className={`relative flex flex-col items-center justify-center py-5 sm:py-6 px-2 rounded-xl border transition-all text-center focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 active:scale-[0.98] ${btnState}`}
                >
                  <kbd className="absolute top-2.5 right-2.5 min-w-[20px] h-5 flex items-center justify-center px-1.5 text-xs font-mono font-medium rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 shadow-xs select-none">
                    {index + 1}
                  </kbd>
                  <span className="text-xl sm:text-2xl font-semibold tracking-tight">{ending}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. ADJECTIVES SUBMODE (JACY?) */}
      {/* ========================================================= */}
      {subMode === 'adjectives' && (
        <div className="flex flex-col gap-5">
          <div
            className={`bg-white dark:bg-zinc-900/60 border rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center transition-colors ${
              isAdjAnswered
                ? isAdjCorrect
                  ? 'border-emerald-500/40 dark:border-emerald-500/30'
                  : 'border-rose-500/40 dark:border-rose-500/30'
                : 'border-zinc-200 dark:border-zinc-800'
            }`}
          >
            <span className="text-[11px] uppercase tracking-wider font-medium text-zinc-400 dark:text-zinc-500 mb-2">
              Прилагательное мужсколичностное (Jacy? — oni)
            </span>

            {/* Word + Audio */}
            <div className="flex items-center justify-center gap-2.5 mb-1.5">
              <h1 className="text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
                {currentAdj.singular}
              </h1>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  speakPolish(isAdjAnswered ? currentAdj.plural : currentAdj.singular);
                }}
                title="Прослушать произношение"
                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <Volume2 className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* Translation */}
            <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mb-6">
              {currentAdj.translation}
            </p>

            {/* Feedback State */}
            {isAdjAnswered && (
              <div className="w-full flex flex-col items-center gap-3 animate-fadeIn">
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border ${
                    isAdjCorrect
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {isAdjCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.75} />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" strokeWidth={1.75} />
                  )}
                  <span>
                    {currentAdj.singular} →{' '}
                    <span className="font-semibold">{currentAdj.plural}</span>
                  </span>
                  <span className="text-xs font-mono opacity-80 pl-1 border-l border-current">
                    {currentAdj.alternation}
                  </span>
                </div>

                {!isAdjCorrect && (
                  <div className="w-full text-left p-3.5 rounded-r-lg border-l-2 border-rose-500/70 bg-rose-500/5 dark:bg-rose-500/10 space-y-1.5 mt-1">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                      <Info className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                      <span>Чередование</span>
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-normal">
                      {currentAdj.ruleExplanation}
                    </p>
                  </div>
                )}

                <div className="mt-3 flex flex-col items-center gap-1">
                  <button
                    onClick={handleNextAdj}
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
            {currentAdj.options.map((option, index) => {
              const isSelected = selectedAdjOption === option;
              const isRight = currentAdj.plural === option;

              let btnState =
                'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-900 dark:text-zinc-100';

              if (isAdjAnswered) {
                if (isRight) {
                  btnState =
                    'border-emerald-500/60 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200';
                } else if (isSelected && !isAdjCorrect) {
                  btnState =
                    'border-rose-500/60 bg-rose-500/10 text-rose-950 dark:text-rose-200';
                } else {
                  btnState =
                    'border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600 opacity-40';
                }
              }

              return (
                <button
                  key={option}
                  onClick={() => handleSelectAdjOption(option)}
                  disabled={isAdjAnswered}
                  className={`relative flex items-center justify-between p-4 rounded-xl border transition-all text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 active:scale-[0.98] ${btnState}`}
                >
                  <span className="text-base sm:text-lg font-semibold tracking-tight">{option}</span>
                  <kbd className="min-w-[20px] h-5 flex items-center justify-center px-1.5 text-xs font-mono font-medium rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 shadow-xs select-none">
                    {index + 1}
                  </kbd>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. PHRASES SUBMODE (MIX MODE) */}
      {/* ========================================================= */}
      {subMode === 'phrases' && (
        <div className="flex flex-col gap-5">
          <div
            className={`bg-white dark:bg-zinc-900/60 border rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center transition-colors ${
              isPhraseAnswered
                ? isPhraseCorrect
                  ? 'border-emerald-500/40 dark:border-emerald-500/30'
                  : 'border-rose-500/40 dark:border-rose-500/30'
                : 'border-zinc-200 dark:border-zinc-800'
            }`}
          >
            <span className="text-[11px] uppercase tracking-wider font-medium text-zinc-400 dark:text-zinc-500 mb-2">
              Словосочетание (прилагательное + существительное)
            </span>

            {/* Word + Audio */}
            <div className="flex items-center justify-center gap-2.5 mb-1.5">
              <h1 className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
                {currentPhrase.adjSingular} {currentPhrase.nounSingular}
              </h1>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  speakPolish(
                    isPhraseAnswered
                      ? currentPhrase.fullPlural
                      : `${currentPhrase.adjSingular} ${currentPhrase.nounSingular}`
                  );
                }}
                title="Прослушать произношение"
                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <Volume2 className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* Translation */}
            <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mb-6">
              {currentPhrase.translation}
            </p>

            {/* Feedback State */}
            {isPhraseAnswered && (
              <div className="w-full flex flex-col items-center gap-3 animate-fadeIn">
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border ${
                    isPhraseCorrect
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {isPhraseCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.75} />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" strokeWidth={1.75} />
                  )}
                  <span>{currentPhrase.fullPlural}</span>
                </div>

                {!isPhraseCorrect && (
                  <div className="w-full text-left p-3.5 rounded-r-lg border-l-2 border-rose-500/70 bg-rose-500/5 dark:bg-rose-500/10 space-y-1.5 mt-1 text-xs sm:text-sm">
                    <div>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">Прилагательное: </span>
                      <span className="text-zinc-700 dark:text-zinc-300">{currentPhrase.adjExplanation}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">Существительное: </span>
                      <span className="text-zinc-700 dark:text-zinc-300">{currentPhrase.nounExplanation}</span>
                    </div>
                  </div>
                )}

                <div className="mt-3 flex flex-col items-center gap-1">
                  <button
                    onClick={handleNextPhrase}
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

          {/* Dual Pickers */}
          <div className="space-y-3">
            {/* Pick 1: Adjective */}
            <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5">
              <div className="flex justify-between items-center text-xs text-zinc-500 dark:text-zinc-400 mb-2 font-medium">
                <span>1. Прилагательное ({currentPhrase.adjSingular}):</span>
                {phraseAdjPick && (
                  <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">{phraseAdjPick}</span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {currentPhrase.adjOptions.map((opt, index) => {
                  const isPicked = phraseAdjPick === opt;
                  let style =
                    'bg-zinc-50 dark:bg-zinc-800/60 text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800';

                  if (isPhraseAnswered) {
                    if (opt === currentPhrase.adjPlural) {
                      style = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200';
                    } else if (isPicked) {
                      style = 'border-rose-500/60 bg-rose-500/10 text-rose-950 dark:text-rose-200';
                    } else {
                      style = 'opacity-30 border-zinc-200 dark:border-zinc-800';
                    }
                  } else if (isPicked) {
                    style = 'border-zinc-900 dark:border-zinc-100 bg-zinc-200 dark:bg-zinc-700 font-semibold';
                  }

                  return (
                    <button
                      key={opt}
                      onClick={() => handlePhraseAdjClick(opt)}
                      disabled={isPhraseAnswered}
                      className={`relative flex items-center justify-between py-2.5 px-3 rounded-lg border text-sm transition-all ${style}`}
                    >
                      <span>{opt}</span>
                      {!phraseAdjPick && (
                        <kbd className="min-w-[18px] h-4 flex items-center justify-center px-1 text-[10px] font-mono rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                          {index + 1}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pick 2: Noun Ending */}
            <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5">
              <div className="flex justify-between items-center text-xs text-zinc-500 dark:text-zinc-400 mb-2 font-medium">
                <span>2. Окончание существительного ({currentPhrase.nounSingular}):</span>
                {phraseNounPick && (
                  <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">{phraseNounPick}</span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {NOUN_ENDING_OPTIONS.map((ending, index) => {
                  const isPicked = phraseNounPick === ending;
                  let style =
                    'bg-zinc-50 dark:bg-zinc-800/60 text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800';

                  if (isPhraseAnswered) {
                    if (ending === currentPhrase.nounEnding) {
                      style = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200';
                    } else if (isPicked) {
                      style = 'border-rose-500/60 bg-rose-500/10 text-rose-950 dark:text-rose-200';
                    } else {
                      style = 'opacity-30 border-zinc-200 dark:border-zinc-800';
                    }
                  } else if (isPicked) {
                    style = 'border-zinc-900 dark:border-zinc-100 bg-zinc-200 dark:bg-zinc-700 font-semibold';
                  }

                  return (
                    <button
                      key={ending}
                      onClick={() => handlePhraseNounClick(ending)}
                      disabled={isPhraseAnswered}
                      className={`relative flex items-center justify-center py-2.5 px-2 rounded-lg border text-sm font-medium transition-all ${style}`}
                    >
                      <span>{ending}</span>
                      {phraseAdjPick && !phraseNounPick && (
                        <kbd className="absolute top-1.5 right-1.5 min-w-[16px] h-3.5 flex items-center justify-center px-0.5 text-[9px] font-mono rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                          {index + 1}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
