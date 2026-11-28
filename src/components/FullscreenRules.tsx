import React, { useState } from 'react';
import type { RulesMode } from '../types';
import { GENDER_RULES_SHORT, GENDER_RULES_LONG } from '../data/genderWords';
import {
  PLURAL_ALGORITHM_STEPS,
  PLURAL_TRAPS,
  PLURAL_ADJECTIVES_RULE,
  PLURAL_RULES_LONG,
} from '../data/pluralWords';
import {
  VIRILE_ALGORITHM_STEPS,
  VIRILE_TRAPS,
  VIRILE_RULES_LONG,
} from '../data/virileWords';
import { ArrowLeft, AlertCircle } from 'lucide-react';

interface FullscreenRulesProps {
  type: 'gender' | 'plural' | 'virile' | 'biernik' | 'dopelniacz';
  onClose: () => void;
}

export const FullscreenRules: React.FC<FullscreenRulesProps> = ({ type, onClose }) => {
  const [mode, setMode] = useState<RulesMode>('short');

  const title =
    type === 'gender'
      ? 'Род в единственном числе'
      : type === 'plural'
      ? 'Множественное: вещи и женщины'
      : type === 'virile'
      ? 'Множественное: мужчины (oni)'
      : type === 'biernik'
      ? 'Винительный падеж (Biernik — kogo? co?)'
      : 'Родительный падеж (Dopełniacz — kogo? czego?)';

  const subtitle =
    type === 'gender'
      ? 'Определение рода существительных: ten, ta, to.'
      : type === 'plural'
      ? 'Правила окончаний для категории niemęskoosobowy (one / te).'
      : type === 'virile'
      ? 'Окончания и чередования согласных для категории męskoosobowy (oni / ci).'
      : type === 'biernik'
      ? 'Правила прямого объекта и предлогов направления (kogo? co?).'
      : 'Окончания всех родов, прилагательные, местоимения, выбор -a/-u и контексты употребления.';

  return (
    <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-zinc-950 overflow-y-auto flex flex-col animate-fadeIn">
      {/* Sticky Top Bar */}
      <div className="sticky top-0 z-10 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Назад</span>
          </button>

          {/* Segmented Control */}
          <div className="inline-flex items-center p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium">
            <button
              onClick={() => setMode('short')}
              className={`px-3 py-1 rounded-md transition-all ${
                mode === 'short'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-semibold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              Кратко
            </button>
            <button
              onClick={() => setMode('long')}
              className={`px-3 py-1 rounded-md transition-all ${
                mode === 'long'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-semibold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              Подробно
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto w-full px-4 py-8 flex flex-col gap-6">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-medium text-zinc-400 dark:text-zinc-500">
            Справочник правил
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mt-1">
            {title}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {subtitle}
          </p>
        </div>

        {/* ========================================================= */}
        {/* 1. GENDER RULES */}
        {/* ========================================================= */}
        {type === 'gender' && (
          <div className="flex flex-col gap-4">
            {mode === 'short' ? (
              <div className="space-y-4">
                {GENDER_RULES_SHORT.map((item) => (
                  <section
                    key={item.gender}
                    className="p-5 sm:p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3.5 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        {item.gender}
                      </h2>
                      <span className="text-xs font-mono font-medium px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300">
                        {item.badge}
                      </span>
                    </div>

                    <div className="text-sm text-zinc-700 dark:text-zinc-300">
                      <span className="text-zinc-500 dark:text-zinc-400 font-normal">Маркер: </span>
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">{item.ending}</span>
                    </div>

                    {/* Clean Examples (no badge pills) */}
                    <div className="pt-1">
                      <div className="text-xs text-zinc-400 dark:text-zinc-500 mb-1.5 font-medium">
                        Примеры:
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-1.5 gap-x-4 text-xs sm:text-sm">
                        {item.examples.map((ex, i) => (
                          <div key={i} className="flex items-baseline gap-1.5">
                            <span className="font-semibold text-zinc-900 dark:text-zinc-100">{ex.pl}</span>
                            {ex.ru && <span className="text-zinc-400 dark:text-zinc-500 text-xs">({ex.ru})</span>}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Exceptions callout */}
                    {item.exceptions && (
                      <div className="p-3 rounded-r-lg border-l-2 border-amber-500/80 bg-amber-500/5 dark:bg-amber-500/10 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                        <span className="font-semibold text-amber-800 dark:text-amber-400 mr-1.5">
                          Внимание:
                        </span>
                        <span>{item.exceptions}</span>
                      </div>
                    )}
                  </section>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {GENDER_RULES_LONG.map((sec) => (
                  <section
                    key={sec.title}
                    className="p-5 sm:p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3 shadow-xs"
                  >
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      {sec.title}
                    </h2>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-normal">
                      {sec.rule}
                    </p>
                    <ul className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 list-disc list-inside">
                      {sec.points.map((pt, i) => (
                        <li key={i} className="leading-relaxed">{pt}</li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* 2. PLURAL RULES */}
        {/* ========================================================= */}
        {type === 'plural' && (
          <div className="flex flex-col gap-6">
            {mode === 'short' ? (
              <div className="space-y-6">
                {/* 1. Algorithm Flow Card */}
                <section className="p-6 sm:p-7 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-5 shadow-xs">
                  <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3.5">
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      Алгоритм выбора за 5 секунд
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Проверяйте слово сверху вниз:
                    </p>
                  </div>

                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {PLURAL_ALGORITHM_STEPS.map((step) => {
                      const badgeClass =
                        step.ending === '-a'
                          ? 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                          : step.ending === '-i'
                          ? 'border-purple-500/30 bg-purple-500/10 text-purple-800 dark:text-purple-300'
                          : step.ending === '-e'
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                          : 'border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300';

                      return (
                        <div
                          key={step.step}
                          className="py-4 first:pt-1 last:pb-1 space-y-2"
                        >
                          {/* Top Line: Step number + condition on left, ending on right */}
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-5 h-5 rounded flex items-center justify-center font-mono text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 shrink-0">
                                {step.step}
                              </span>
                              <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                {step.condition}
                              </span>
                            </div>

                            <span
                              className={`px-2.5 py-0.5 rounded text-xs font-mono font-bold border shrink-0 ${badgeClass}`}
                            >
                              {step.ending}
                            </span>
                          </div>

                          {/* Bottom Line: Clean examples with breathing room */}
                          <div className="pl-7.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                            {step.examples.map((ex, i) => (
                              <span key={i} className="inline-flex items-baseline">
                                {ex.sg} →{' '}
                                <span className="font-semibold text-zinc-900 dark:text-zinc-100 ml-1">
                                  {ex.pl}
                                </span>
                                {i < step.examples.length - 1 && (
                                  <span className="text-zinc-300 dark:text-zinc-700 ml-4">•</span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* 2. Traps Callout */}
                <div className="p-5 sm:p-6 rounded-r-xl border-l-2 border-amber-500/80 bg-amber-500/5 dark:bg-amber-500/10 space-y-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                    <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    <span>3 главные ловушки</span>
                  </div>

                  <div className="space-y-2.5">
                    {PLURAL_TRAPS.map((trap, i) => (
                      <div key={i} className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100 mr-1.5">
                          {trap.title}:
                        </span>
                        <span className="text-zinc-600 dark:text-zinc-400">{trap.description}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Adjectives */}
                <section className="p-5 sm:p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {PLURAL_ADJECTIVES_RULE.title}
                    </h3>
                    <span className="text-xs font-mono font-medium px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300">
                      -e / -ie
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {PLURAL_ADJECTIVES_RULE.rule}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1.5 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                    {PLURAL_ADJECTIVES_RULE.examples.map((ex, i) => (
                      <div key={i} className="flex items-baseline gap-1">
                        <span>{ex.sg} →</span>
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">{ex.pl}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            ) : (
              <div className="space-y-4">
                {PLURAL_RULES_LONG.map((sec, idx) => (
                  <section
                    key={idx}
                    className="p-5 sm:p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3 shadow-xs"
                  >
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      {sec.title}
                    </h2>
                    <div className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line font-normal">
                      {sec.content}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* 3. VIRILE RULES */}
        {/* ========================================================= */}
        {type === 'virile' && (
          <div className="flex flex-col gap-6">
            {mode === 'short' ? (
              <div className="space-y-6">
                {/* 1. Algorithm Flow Card */}
                <section className="p-6 sm:p-7 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-5 shadow-xs">
                  <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3.5">
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      Алгоритм выбора за 5 секунд
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Проверяйте слово сверху вниз:
                    </p>
                  </div>

                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {VIRILE_ALGORITHM_STEPS.map((step) => {
                      const badgeClass =
                        step.ending === '-owie'
                          ? 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                          : step.ending === '-e'
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                          : step.ending === '-y'
                          ? 'border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300'
                          : 'border-purple-500/30 bg-purple-500/10 text-purple-800 dark:text-purple-300';

                      return (
                        <div
                          key={step.step}
                          className="py-4 first:pt-1 last:pb-1 space-y-2"
                        >
                          {/* Top Line: Step number + condition on left, ending on right */}
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-5 h-5 rounded flex items-center justify-center font-mono text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 shrink-0">
                                {step.step}
                              </span>
                              <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                {step.condition}
                              </span>
                            </div>

                            <span
                              className={`px-2.5 py-0.5 rounded text-xs font-mono font-bold border shrink-0 ${badgeClass}`}
                            >
                              {step.ending}
                            </span>
                          </div>

                          {/* Rule hint / Alternations */}
                          {step.ruleHint && (
                            <div className="pl-7.5 text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                              {step.ruleHint}
                            </div>
                          )}

                          {/* Bottom Line: Clean examples with breathing room */}
                          <div className="pl-7.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                            {step.examples.map((ex, i) => (
                              <span key={i} className="inline-flex items-baseline">
                                {ex.sg} →{' '}
                                <span className="font-semibold text-zinc-900 dark:text-zinc-100 ml-1">
                                  {ex.pl}
                                </span>
                                {i < step.examples.length - 1 && (
                                  <span className="text-zinc-300 dark:text-zinc-700 ml-4">•</span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* 2. Virile Adjectives Rules Card */}
                <section className="p-6 sm:p-7 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-5 shadow-xs">
                  <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3.5">
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      Прилагательные: jacy? (oni)
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Окончание зависит от согласной основы (мутация согласного):
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    {/* Column 1: -k, -g, -r, -c (-y) */}
                    <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80 space-y-2.5">
                      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-700 pb-2">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100 font-sans">
                          Основа на -k, -g, -r, -c
                        </span>
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold border border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300">
                          -y
                        </span>
                      </div>
                      <div className="space-y-1.5 text-zinc-600 dark:text-zinc-400">
                        <div>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">-ki → -cy:</span> polski → polscy, bliski → bliscy
                        </div>
                        <div>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">-gi → -dzy:</span> drogi → drodzy, ubogi → ubodzy
                        </div>
                        <div>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">-ry → -rzy:</span> stary → starzy, dobry → dobrzy
                        </div>
                        <div>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">-cy → -cy:</span> obcy → obcy (без изменений)
                        </div>
                      </div>
                    </div>

                    {/* Column 2: Other consonants (-i) */}
                    <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80 space-y-2.5">
                      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-700 pb-2">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100 font-sans">
                          Остальные согласные
                        </span>
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold border border-purple-500/30 bg-purple-500/10 text-purple-800 dark:text-purple-300">
                          -i
                        </span>
                      </div>
                      <div className="space-y-1.5 text-zinc-600 dark:text-zinc-400">
                        <div>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">-dy → -dzi:</span> młody → młodzi, chudy → chudzi
                        </div>
                        <div>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">-ty → -ci:</span> pracowity → pracowici, otwarty → otwarci
                        </div>
                        <div>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">-ny → -ni / -ony → -eni:</span> inteligentni, zmęczeni
                        </div>
                        <div>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">-ły → -li:</span> miły → mili, szczupły → szczupli
                        </div>
                        <div>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">-wy → -wi / -my → -mi:</span> życzliwi, znajomi
                        </div>
                        <div>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">-szy / -chy → -si:</span> młodsi, starsi, cisi
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 3. Traps & Alternations Callout */}
                <div className="p-5 sm:p-6 rounded-r-xl border-l-2 border-amber-500/80 bg-amber-500/5 dark:bg-amber-500/10 space-y-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                    <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    <span>Главные чередования и исключения</span>
                  </div>

                  <div className="space-y-2.5">
                    {VIRILE_TRAPS.map((trap, i) => (
                      <div key={i} className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100 mr-1.5">
                          {trap.title}:
                        </span>
                        <span className="text-zinc-600 dark:text-zinc-400">{trap.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {VIRILE_RULES_LONG.map((sec, idx) => (
                  <section
                    key={idx}
                    className="p-5 sm:p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3 shadow-xs"
                  >
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      {sec.title}
                    </h2>
                    <div className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line font-normal">
                      {sec.content}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. BIERNIK RULES */}
        {type === 'biernik' && (
          <div className="flex flex-col gap-6">
            <div className="space-y-6">
              {/* Summary Matrix Card */}
              <section className="p-6 sm:p-7 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-5 shadow-xs">
                <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3.5">
                  <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    Сводная таблица окончаний (Biernik — kogo? co?)
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    Прямой объект после переходных глаголов (mam, widzę, lubię, kupuję, czytam):
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">
                        <th className="py-2.5 pr-4 font-semibold">Род</th>
                        <th className="py-2.5 px-4 font-semibold">Существительное</th>
                        <th className="py-2.5 px-4 font-semibold">Прилагательное</th>
                        <th className="py-2.5 pl-4 font-semibold">Пример</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 font-mono">
                      <tr>
                        <td className="py-3 pr-4 font-sans font-semibold text-zinc-900 dark:text-zinc-100">
                          Женский род
                        </td>
                        <td className="py-3 px-4 text-rose-600 dark:text-rose-400 font-bold">-ę</td>
                        <td className="py-3 px-4 text-rose-600 dark:text-rose-400 font-bold">-ą</td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-300">
                          piję <span className="text-zinc-900 dark:text-zinc-100 font-bold">czarną kawę</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-sans font-semibold text-zinc-900 dark:text-zinc-100">
                          Мужской одушевленный
                        </td>
                        <td className="py-3 px-4 text-sky-600 dark:text-sky-400 font-bold">-a</td>
                        <td className="py-3 px-4 text-sky-600 dark:text-sky-400 font-bold">-ego / -iego</td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-300">
                          mam <span className="text-zinc-900 dark:text-zinc-100 font-bold">dobrego psa / brata</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-sans font-semibold text-zinc-900 dark:text-zinc-100">
                          Мужской на -a (kolega)
                        </td>
                        <td className="py-3 px-4 text-rose-600 dark:text-rose-400 font-bold">-ę</td>
                        <td className="py-3 px-4 text-sky-600 dark:text-sky-400 font-bold">-ego / -iego</td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-300">
                          znam <span className="text-zinc-900 dark:text-zinc-100 font-bold">polskiego kolegę</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-sans font-semibold text-zinc-900 dark:text-zinc-100">
                          Мужской неодушевленный
                        </td>
                        <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-bold">= Mianownik (—)</td>
                        <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-bold">= Mianownik (-y/-i)</td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-300">
                          kupuję <span className="text-zinc-900 dark:text-zinc-100 font-bold">nowy telefon / chleb</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-sans font-semibold text-zinc-900 dark:text-zinc-100">
                          Средний род
                        </td>
                        <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-bold">= Mianownik (-o/-e)</td>
                        <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-bold">= Mianownik (-e)</td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-300">
                          otwieram <span className="text-zinc-900 dark:text-zinc-100 font-bold">nowe okno / auto</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Pronouns Card */}
              <section className="p-6 sm:p-7 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-xs">
                <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Личные местоимения в винительном падеже
                  </h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">ja → mnie</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Znasz mnie?</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">ty → cię / ciebie</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Kocham cię</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">on → go / jego / niego</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Widzę go</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">ona → ją / nią</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Lubię ją</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">my → nas</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Słyszysz nas?</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">wy → was</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Pamiętam was</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">oni → ich / nich</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Znam ich</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">one → je / nie</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Lubię je</div>
                  </div>
                </div>
              </section>

              {/* Prepositions Card */}
              <div className="p-5 sm:p-6 rounded-r-xl border-l-2 border-emerald-500/80 bg-emerald-500/5 dark:bg-emerald-500/10 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                  <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span>Предлоги винительного падежа (направление и цель)</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-normal">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">na, przez, o, po:</span> Czekam na autobus, idę na pocztę, przechodzę przez ulicę, pytam o drogę.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 5. DOPELNIACZ RULES */}
        {type === 'dopelniacz' && (
          <div className="flex flex-col gap-6">
            <div className="space-y-6">
              {/* Summary Matrix Card: All Genders */}
              <section className="p-6 sm:p-7 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-5 shadow-xs">
                <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3.5">
                  <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    Окончания существительных и прилагательных (kogo? czego?)
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    Сводная таблица окончаний родительного падежа для всех родов:
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 font-mono">
                        <th className="py-2.5 pr-4 font-medium">Род</th>
                        <th className="py-2.5 px-4 font-medium">Прилагательное</th>
                        <th className="py-2.5 px-4 font-medium">Существительное</th>
                        <th className="py-2.5 pl-4 font-medium">Примеры</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80 font-mono">
                      <tr>
                        <td className="py-3 pr-4 font-sans font-medium text-zinc-900 dark:text-zinc-100">
                          Женский (-a / согл.)
                        </td>
                        <td className="py-3 px-4 text-rose-600 dark:text-rose-400 font-bold">
                          -ej <span className="text-zinc-400 font-normal">(-iej)</span>
                        </td>
                        <td className="py-3 px-4 text-sky-600 dark:text-sky-400 font-bold">
                          -y <span className="text-zinc-400 font-normal">(тв./отверд.)</span> / -i <span className="text-zinc-400 font-normal">(мягк., -k, -g)</span>
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          dobrej kawy, nowej ulicy, białej mąki, miłej babci
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-sans font-medium text-zinc-900 dark:text-zinc-100">
                          Мужской одушевленный
                        </td>
                        <td className="py-3 px-4 text-rose-600 dark:text-rose-400 font-bold">
                          -ego <span className="text-zinc-400 font-normal">(-iego)</span>
                        </td>
                        <td className="py-3 px-4 text-sky-600 dark:text-sky-400 font-bold">
                          -a
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          dobrego psa, młodego studenta, kuzyna
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-sans font-medium text-zinc-900 dark:text-zinc-100">
                          Мужской неодушевленный
                        </td>
                        <td className="py-3 px-4 text-rose-600 dark:text-rose-400 font-bold">
                          -ego <span className="text-zinc-400 font-normal">(-iego)</span>
                        </td>
                        <td className="py-3 px-4 text-sky-600 dark:text-sky-400 font-bold">
                          -a <span className="text-zinc-400 font-normal">(конкр./штучные)</span> / -u <span className="text-zinc-400 font-normal">(вещества/абстр.)</span>
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          nowego telefonu, talerza vs soku, chleba vs ryżu
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-sans font-medium text-zinc-900 dark:text-zinc-100">
                          Средний род (-o, -e, -ę)
                        </td>
                        <td className="py-3 px-4 text-rose-600 dark:text-rose-400 font-bold">
                          -ego <span className="text-zinc-400 font-normal">(-iego)</span>
                        </td>
                        <td className="py-3 px-4 text-sky-600 dark:text-sky-400 font-bold">
                          -a
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          nowego okna, zimnego mleka, słodkiego ciasta
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Dopełniacz Liczby Mnogiej Table (Wszystkie rodzaje) */}
              <section className="p-6 sm:p-7 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-xs">
                <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-rose-600 dark:text-rose-400 font-semibold">
                    Liczba mnoga (kogo? czego?)
                  </span>
                  <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                    Множественное число: Dopełniacz l.mn.
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Распределение окончаний существительных (-ów, -i, -y, ø) и прилагательных (-ych, -ich)
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 uppercase tracking-wider">
                        <th className="py-2.5 pr-4 font-medium">Род / Часть речи</th>
                        <th className="py-2.5 px-4 font-medium">Окончание</th>
                        <th className="py-2.5 px-4 font-medium">Условия основы</th>
                        <th className="py-2.5 pl-4 font-medium">Примеры (с мерами / числами)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                      <tr>
                        <td className="py-3 pr-4 font-sans font-medium text-zinc-900 dark:text-zinc-100" rowSpan={3}>
                          Мужской (męski)
                        </td>
                        <td className="py-3 px-4 text-rose-600 dark:text-rose-400 font-bold">
                          -ów
                        </td>
                        <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                          Твердые основы, основы на -j, -c и мужско-личные на -owie
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          kilka naleśników, garść orzechów, zestaw napojów, koszyk owoców, panów, mistrzów, tramwajów
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-sky-600 dark:text-sky-400 font-bold">
                          -i
                        </td>
                        <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                          Мягкие основы (-dź, -si, -ści, -l)
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          puszka śledzi, kilka łososi, bukiet liści, zestaw koktajli, wielu gości
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-amber-600 dark:text-amber-400 font-bold">
                          -y
                        </td>
                        <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                          Отвердевшие основы (-sz, -cz, -rz, -ż)
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          dziesięć groszy, zestaw noży, komplet talerzy, pięć kluczy, kilka koszy, dużo bagaży
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3 pr-4 font-sans font-medium text-zinc-900 dark:text-zinc-100" rowSpan={3}>
                          Женский (żeński)
                        </td>
                        <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-bold">
                          ø
                        </td>
                        <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                          Большинство слов; при стечении согласных — беглая гласная <strong className="text-zinc-900 dark:text-zinc-100">e</strong>
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          dzbanek malin, zestaw przypraw, pięć kobiet • frytek, bułek, sałatek, truskawek, surówek
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-sky-600 dark:text-sky-400 font-bold">
                          -i
                        </td>
                        <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                          Мягкие основы (-śni, -ści, заимствования на -cja)
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          kilo wiśni, miska czereśni, kilka garści, dużo porcji, restauracji
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-amber-600 dark:text-amber-400 font-bold">
                          -y
                        </td>
                        <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                          Отвердевшие основы (-c, -cz, -ż, -rz)
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          parę nocy, koszyk słodyczy, wiele podróży, kilka twarzy, dużo rzeczy
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3 pr-4 font-sans font-medium text-zinc-900 dark:text-zinc-100" rowSpan={2}>
                          Средний (nijaki)
                        </td>
                        <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-bold">
                          ø
                        </td>
                        <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                          Большинство слов; при стечении согласных — беглая гласная <strong className="text-zinc-900 dark:text-zinc-100">e</strong>
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          kiść winogron, zestaw ciast, kilka miejsc • kilo jabłek, paczka ciastek, dwanaście krzeseł, jajek, okien
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-rose-600 dark:text-rose-400 font-bold">
                          -ów
                        </td>
                        <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                          Заимствования на <strong className="text-zinc-900 dark:text-zinc-100">-um</strong> в ед. числе
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          pięć muzeów, kilka liceów, pięć akwariów, centrów
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3 pr-4 font-sans font-medium text-zinc-900 dark:text-zinc-100" rowSpan={2}>
                          Прилагательные (jakich?)
                        </td>
                        <td className="py-3 px-4 text-violet-600 dark:text-violet-400 font-bold">
                          -ych
                        </td>
                        <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                          После твердых и отвердевших согласных
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          kilogram świeżych warzyw, koszyk dobrych owoców, komplet czarnych noży, zimnych napojów
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-indigo-600 dark:text-indigo-400 font-bold">
                          -ich
                        </td>
                        <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">
                          После мягких согласных и после <strong className="text-zinc-900 dark:text-zinc-100">-k, -g</strong>
                        </td>
                        <td className="py-3 pl-4 text-zinc-600 dark:text-zinc-400">
                          skrzynka polskich jabłek, miska słodkich wiśni, lista drogich restauracji, pięć wielkich muzeów
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80 text-xs text-zinc-600 dark:text-zinc-400 space-y-1.5">
                  <div>• <strong className="text-zinc-900 dark:text-zinc-100">Мужско-личные на -owie</strong>: panowie → panów, uczniowie → uczniów, mistrzowie → mistrzów.</div>
                  <div>• <strong className="text-zinc-900 dark:text-zinc-100">Основы на -j и -c</strong>: napojów, tramwajów, pokojów, owoców (форма на -ów более литературная).</div>
                  <div>• <strong className="text-zinc-900 dark:text-zinc-100">Беглая гласная (e ruchome)</strong>: появляется при нулевом окончании, если на конце слова стечение двух согласных: frytki → fryt<strong className="text-rose-600 dark:text-rose-400">e</strong>k, bułki → buł<strong className="text-rose-600 dark:text-rose-400">e</strong>k, jabłka → jabł<strong className="text-rose-600 dark:text-rose-400">e</strong>k, jajka → jaj<strong className="text-rose-600 dark:text-rose-400">e</strong>k.</div>
                </div>
              </section>

              {/* Usage Triggers: Kiedy używamy Dopełniacza? */}
              <section className="p-6 sm:p-7 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-xs">
                <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3.5">
                  <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    Когда используется родительный падеж (Dopełniacz)?
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80 space-y-1.5">
                    <div className="font-sans font-semibold text-zinc-900 dark:text-zinc-100">1. Отсутствие (Brak):</div>
                    <div className="text-zinc-600 dark:text-zinc-400">
                      Nie ma <span className="text-zinc-900 dark:text-zinc-100 font-semibold">chleba, wody, mleka, czasu</span>.
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80 space-y-1.5">
                    <div className="font-sans font-semibold text-zinc-900 dark:text-zinc-100">2. Отрицание винительного:</div>
                    <div className="text-zinc-600 dark:text-zinc-400">
                      Mam telefon → Nie mam <span className="text-zinc-900 dark:text-zinc-100 font-semibold">telefonu</span>. Piję kawę → Nie piję <span className="text-zinc-900 dark:text-zinc-100 font-semibold">kawy</span>.
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80 space-y-1.5">
                    <div className="font-sans font-semibold text-zinc-900 dark:text-zinc-100">3. Количество и мера:</div>
                    <div className="text-zinc-600 dark:text-zinc-400">
                      Kilo <span className="text-zinc-900 dark:text-zinc-100 font-semibold">cukru</span>, szklanka <span className="text-zinc-900 dark:text-zinc-100 font-semibold">wody</span>, plasterek <span className="text-zinc-900 dark:text-zinc-100 font-semibold">sera</span>, mało <span className="text-zinc-900 dark:text-zinc-100 font-semibold">czasu</span>.
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80 space-y-1.5">
                    <div className="font-sans font-semibold text-zinc-900 dark:text-zinc-100">4. Принадлежность (Чей? Чья?):</div>
                    <div className="text-zinc-600 dark:text-zinc-400">
                      Auto <span className="text-zinc-900 dark:text-zinc-100 font-semibold">ojca</span>, telefon <span className="text-zinc-900 dark:text-zinc-100 font-semibold">Anny</span>, pokój <span className="text-zinc-900 dark:text-zinc-100 font-semibold">brata</span>.
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80 space-y-1.5">
                    <div className="font-sans font-semibold text-zinc-900 dark:text-zinc-100">5. Предлоги родительного падежа:</div>
                    <div className="text-zinc-600 dark:text-zinc-400">
                      <span className="text-zinc-900 dark:text-zinc-100 font-semibold">do, od, dla, z, bez, u, obok, koło, podczas, oprócz</span>: idę do domu, kawa bez cukru.
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80 space-y-1.5">
                    <div className="font-sans font-semibold text-zinc-900 dark:text-zinc-100">6. Глаголы управления:</div>
                    <div className="text-zinc-600 dark:text-zinc-400">
                      <span className="text-zinc-900 dark:text-zinc-100 font-semibold">szukać, bać się, potrzebować, uczyć się, życzyć</span>: szukam pracy, boję się psa.
                    </div>
                  </div>
                </div>
              </section>

              {/* Personal Pronouns Grid */}
              <section className="p-6 sm:p-7 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-xs">
                <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3.5">
                  <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    Личные местоимения в Dopełniacz
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    После предлогов местоимения он/она/оно/они принимают начальную <span className="font-mono font-bold text-rose-600 dark:text-rose-400">n-</span>:
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">ja → mnie</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Nie ma mnie / dla mnie</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">ty → cię / ciebie</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Szukam cię / dla ciebie</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">on → go / jego / niego</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Nie ma go / do niego</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">ona → jej / niej</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Boję się jej / dla niej</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">my → nas</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Nie ma nas / obok nas</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">wy → was</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Szukam was / dla was</div>
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800/80">
                    <div className="text-zinc-400">oni / one → ich / nich</div>
                    <div className="text-zinc-900 dark:text-zinc-100 font-semibold mt-1">Nie ma ich / do nich</div>
                  </div>
                </div>
              </section>

              {/* e ruchome Alert Card */}
              <div className="p-5 sm:p-6 rounded-r-xl border-l-2 border-amber-500/80 bg-amber-500/5 dark:bg-amber-500/10 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                  <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span>Важно: беглая гласная (e ruchome)!</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-normal">
                  Буква <span className="font-mono font-bold text-amber-800 dark:text-amber-300">e</span> выпадает из корня перед добавлением окончания:
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs text-zinc-600 dark:text-zinc-300 pt-1">
                  <span>kubek → <strong className="text-zinc-900 dark:text-zinc-100">kubka</strong></span>
                  <span>•</span>
                  <span>kawałek → <strong className="text-zinc-900 dark:text-zinc-100">kawałka</strong></span>
                  <span>•</span>
                  <span>plasterek → <strong className="text-zinc-900 dark:text-zinc-100">plasterka</strong></span>
                  <span>•</span>
                  <span>garnek → <strong className="text-zinc-900 dark:text-zinc-100">garnka</strong></span>
                  <span>•</span>
                  <span>cukier → <strong className="text-zinc-900 dark:text-zinc-100">cukru</strong></span>
                </div>
              </div>

              {/* 2 Columns: -a vs -u */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Column -a */}
                <section className="p-5 sm:p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                    <div>
                      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        Окончание -a
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Конкретные, исчисляемые и штучные вещи
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded text-xs font-mono font-bold border border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300 whitespace-nowrap shrink-0">
                      -a
                    </span>
                  </div>

                  <div className="space-y-3 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Инструменты и посуда:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">noża, widelca, talerza, garnka, kubka, klucza</div>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Фрукты, овощи, грибы:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">banana, pomidora, ogórka, borowika</div>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Названия месяцев:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">od stycznia do grudnia, maja, października</div>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Бренды и марки:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">fiata, mercedesa, samsunga, forda</div>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Валюты и единицы мер:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">dolara, franka, metra, litra, kilograma</div>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Суффиксы -ik / -nik / -ek:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">stolika, słownika, czajnika, sernika</div>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Танцы и спорт:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">walca, poloneza, tenisa, pokera</div>
                    </div>
                  </div>
                </section>

                {/* Column -u */}
                <section className="p-5 sm:p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                    <div>
                      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        Окончание -u
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Неисчисляемые массы, вещества, абстракции
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded text-xs font-mono font-bold border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 whitespace-nowrap shrink-0">
                      -u
                    </span>
                  </div>

                  <div className="space-y-3 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Вещества, сыпучие и жидкости:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">cukru, ryżu, soku, miodu, makaronu, barszczu</div>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Абстрактные понятия и чувства:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">czasu, strachu, spokoju, stresu, bólu</div>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Дни недели:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">od poniedziałku do piątku, wtorku</div>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Транспорт:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">samochodu, pociągu, autobusu, tramwaju</div>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Здания и пространства:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">domu, hotelu, lasu, sklepu, dworca</div>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Заимствования и термины:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">internetu, biznesu, marketingu, makijażu</div>
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">Отглагольные слова:</div>
                      <div className="text-zinc-500 dark:text-zinc-400 font-mono text-xs mt-0.5">długopisu, przepisu, napisu, zakazu</div>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Back Button */}
        <div className="pt-4 flex justify-center pb-8">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-white text-xs font-medium transition-colors shadow-xs active:scale-98"
          >
            Вернуться назад
          </button>
        </div>
      </div>
    </div>
  );
};
