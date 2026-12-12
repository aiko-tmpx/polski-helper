import { useEffect } from 'react';

interface UseDrillHotkeysOptions {
  isAnswered: boolean;
  optionCount: number;
  onSelectIndex: (index: number) => void;
  onNext: () => void;
  onSpeak?: () => void;
  onToggleHint?: () => void;
  disabled?: boolean;
}

/**
 * Shared keyboard handler for grammar drills:
 * - 1..N selects an answer option before answering
 * - Space / Enter / ArrowRight advances after answering
 * - R (or Cyrillic 'к') triggers pronunciation
 * - H (or Cyrillic 'р') toggles optional hint before answering
 */
export function useDrillHotkeys({
  isAnswered,
  optionCount,
  onSelectIndex,
  onNext,
  onSpeak,
  onToggleHint,
  disabled = false,
}: UseDrillHotkeysOptions): void {
  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (onSpeak && (e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К')) {
        e.preventDefault();
        onSpeak();
        return;
      }

      if (
        onToggleHint &&
        !isAnswered &&
        (e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р')
      ) {
        e.preventDefault();
        onToggleHint();
        return;
      }

      if (isAnswered) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
          e.preventDefault();
          onNext();
        }
        return;
      }

      const num = parseInt(e.key, 10);
      if (!isNaN(num) && num >= 1 && num <= optionCount) {
        e.preventDefault();
        onSelectIndex(num - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, isAnswered, optionCount, onSelectIndex, onNext, onSpeak, onToggleHint]);
}
