import React from 'react';
import { ArrowLeft, BookOpen } from 'lucide-react';

export interface DrillTab<T extends string = string> {
  id: T;
  label: string;
}

interface DrillShellProps<T extends string = string> {
  title: string;
  onBackToMenu: () => void;
  onOpenRules?: () => void;
  rightMeta?: React.ReactNode;
  tabs?: DrillTab<T>[];
  activeTab?: T;
  onTabChange?: (tab: T) => void;
  topSlot?: React.ReactNode;
  hotkeyHint?: string;
  children: React.ReactNode;
}

export function DrillShell<T extends string = string>({
  title,
  onBackToMenu,
  onOpenRules,
  rightMeta,
  tabs,
  activeTab,
  onTabChange,
  topSlot,
  hotkeyHint = '1–4 ответ · R звук · Space далее',
  children,
}: DrillShellProps<T>) {
  return (
    <div className="w-full max-w-xl mx-auto px-4 py-6 flex flex-col gap-5 animate-fadeIn">
      {/* Unified Drill Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-zinc-800">
        <button
          onClick={onBackToMenu}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-300 shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>В меню</span>
        </button>

        <span className="text-xs sm:text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 truncate px-1">
          {title}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          {rightMeta}
          {onOpenRules && (
            <button
              onClick={onOpenRules}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-300"
            >
              <BookOpen className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
              <span>Правило</span>
            </button>
          )}
        </div>
      </div>

      {/* Unified Segmented Tabs */}
      {tabs && tabs.length > 0 && onTabChange && (
        <div
          className={`flex items-center gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-medium overflow-x-auto ${
            tabs.length <= 4 ? 'sm:grid' : ''
          }`}
          style={
            tabs.length <= 4
              ? { gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }
              : undefined
          }
        >
          {tabs.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex-1 py-1.5 px-2.5 rounded-md transition-colors text-center whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-300 ${
                  isActive
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-semibold'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {topSlot}

      <div className="flex flex-col gap-4">{children}</div>

      {hotkeyHint && (
        <p className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 text-center pt-1 select-none">
          {hotkeyHint}
        </p>
      )}
    </div>
  );
}
