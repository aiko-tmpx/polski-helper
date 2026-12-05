import React, { useState, useEffect, Suspense, lazy, useCallback } from 'react';
import type { ScreenState } from './types';
import type { User } from '@supabase/supabase-js';
import { supabase } from './utils/supabase';
import { Header } from './components/Header';
import { MainMenuView } from './components/MainMenuView';
import { type Theme, getInitialTheme, applyTheme } from './utils/theme';

const AuthScreen = lazy(() => import('./components/AuthScreen').then((m) => ({ default: m.AuthScreen })));
const DictionaryScreen = lazy(() => import('./components/DictionaryScreen').then((m) => ({ default: m.DictionaryScreen })));
const SRSTrainer = lazy(() => import('./components/SRSTrainer').then((m) => ({ default: m.SRSTrainer })));
const GenderModule = lazy(() => import('./components/GenderModule').then((m) => ({ default: m.GenderModule })));
const PluralModule = lazy(() => import('./components/PluralModule').then((m) => ({ default: m.PluralModule })));
const VirileModule = lazy(() => import('./components/VirileModule').then((m) => ({ default: m.VirileModule })));
const BiernikModule = lazy(() => import('./components/BiernikModule').then((m) => ({ default: m.BiernikModule })));
const DopelniaczBlitzModule = lazy(() => import('./components/DopelniaczBlitzModule').then((m) => ({ default: m.DopelniaczBlitzModule })));
const DopelniaczModule = lazy(() => import('./components/DopelniaczModule').then((m) => ({ default: m.DopelniaczModule })));
const DopelniaczPluralModule = lazy(() => import('./components/DopelniaczPluralModule').then((m) => ({ default: m.DopelniaczPluralModule })));
const NegationModule = lazy(() => import('./components/NegationModule').then((m) => ({ default: m.NegationModule })));
const MegaModeModule = lazy(() => import('./components/MegaModeModule').then((m) => ({ default: m.MegaModeModule })));
const FullscreenRules = lazy(() => import('./components/FullscreenRules').then((m) => ({ default: m.FullscreenRules })));

const VALID_SCREENS = new Set<ScreenState>([
  'menu',
  'dictionary',
  'srs-trainer',
  'auth',
  'train-gender',
  'train-plural-nouns',
  'train-plural-adj',
  'train-plural-phrases',
  'train-virile-nouns',
  'train-virile-adj',
  'train-virile-phrases',
  'train-biernik',
  'train-biernik-nouns',
  'train-biernik-adj',
  'train-biernik-phrases',
  'train-biernik-pronouns',
  'train-dopelniacz-blitz',
  'train-dopelniacz',
  'train-dopelniacz-nouns',
  'train-dopelniacz-adj',
  'train-dopelniacz-phrases',
  'train-dopelniacz-pronouns',
  'train-dopelniacz-plural',
  'train-negation',
  'train-mega-mode',
  'rules-gender',
  'rules-plural',
  'rules-virile',
  'rules-biernik',
  'rules-dopelniacz',
  'rules-negation',
]);

function getScreenFromHash(): ScreenState {
  if (typeof window === 'undefined') return 'menu';
  const raw = window.location.hash.replace(/^#/, '') as ScreenState;
  return VALID_SCREENS.has(raw) ? raw : 'menu';
}

export const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<ScreenState>(() => getScreenFromHash());
  const [previousScreen, setPreviousScreen] = useState<ScreenState>('menu');
  const [theme, setTheme] = useState<Theme>(() => getInitialTheme());
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.title = 'Polski Helper — Польская грамматика';
  }, []);

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      const next = (e.state?.screen as ScreenState) || getScreenFromHash();
      const validNext = VALID_SCREENS.has(next) ? next : 'menu';
      setCurrentScreen(validNext);
      if (e.state?.previousScreen && VALID_SCREENS.has(e.state.previousScreen)) {
        setPreviousScreen(e.state.previousScreen);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Listen for Supabase auth state changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const navigateTo = useCallback(
    (screen: ScreenState) => {
      if (screen === currentScreen) return;
      const prev = currentScreen;
      setPreviousScreen(prev);
      setCurrentScreen(screen);
      const nextUrl = screen === 'menu' ? window.location.pathname + window.location.search : `#${screen}`;
      window.history.pushState({ screen, previousScreen: prev }, '', nextUrl);
    },
    [currentScreen]
  );

  const handleCloseRules = () => {
    navigateTo(previousScreen.startsWith('rules-') ? 'menu' : previousScreen);
  };

  const handleLogoClick = () => {
    navigateTo('menu');
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-150 selection:bg-rose-500/20 selection:text-rose-900 dark:selection:text-rose-200">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogoClick={handleLogoClick}
        user={user}
        onOpenAuth={() => navigateTo('auth')}
        onSignOut={handleSignOut}
        isAuthScreen={currentScreen === 'auth'}
        activeTab={currentScreen === 'dictionary' ? 'dictionary' : 'practice'}
        onNavigateTab={(tab) => navigateTo(tab === 'dictionary' ? 'dictionary' : 'menu')}
      />

      <main className="flex-1 flex flex-col">
        <Suspense
          fallback={
            <div className="w-full max-w-2xl mx-auto px-4 py-16 text-center text-xs text-zinc-400">
              Загрузка...
            </div>
          }
        >
        {/* 0. Dedicated Auth Screen */}
        {currentScreen === 'auth' && (
          <AuthScreen
            onBackToMenu={() => navigateTo('menu')}
            onSuccess={() => navigateTo('menu')}
          />
        )}

        {/* 1. Main Menu Hub (Practice) */}
        {currentScreen === 'menu' && (
          <MainMenuView onNavigate={navigateTo} user={user} />
        )}

        {/* 1.1 Dictionary & Vocabulary Library */}
        {currentScreen === 'dictionary' && (
          <DictionaryScreen
            user={user}
            onNavigateToAuth={() => navigateTo('auth')}
            onBackToMenu={() => navigateTo('menu')}
          />
        )}

        {/* 1.2 Spaced Repetition Flashcards Trainer */}
        {currentScreen === 'srs-trainer' && (
          <SRSTrainer
            user={user}
            onBackToMenu={() => navigateTo('menu')}
            onNavigateToAuth={() => navigateTo('auth')}
          />
        )}

        {/* 2. Gender Training */}
        {currentScreen === 'train-gender' && (
          <GenderModule
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-gender')}
          />
        )}

        {/* 3. Plural Training: Nouns */}
        {currentScreen === 'train-plural-nouns' && (
          <PluralModule
            key="nouns"
            initialSubMode="nouns"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-plural')}
          />
        )}

        {/* 4. Plural Training: Adjectives */}
        {currentScreen === 'train-plural-adj' && (
          <PluralModule
            key="adjectives"
            initialSubMode="adjectives"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-plural')}
          />
        )}

        {/* 5. Plural Training: Phrases */}
        {currentScreen === 'train-plural-phrases' && (
          <PluralModule
            key="phrases"
            initialSubMode="phrases"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-plural')}
          />
        )}

        {/* 6. Virile Training: Nouns */}
        {currentScreen === 'train-virile-nouns' && (
          <VirileModule
            key="virile-nouns"
            initialSubMode="nouns"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-virile')}
          />
        )}

        {/* 6.1 Virile Training: Adjectives */}
        {currentScreen === 'train-virile-adj' && (
          <VirileModule
            key="virile-adjectives"
            initialSubMode="adjectives"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-virile')}
          />
        )}

        {/* 6.2 Virile Training: Phrases */}
        {currentScreen === 'train-virile-phrases' && (
          <VirileModule
            key="virile-phrases"
            initialSubMode="phrases"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-virile')}
          />
        )}

        {/* 6.3 Biernik Training */}
        {(currentScreen === 'train-biernik' || currentScreen === 'train-biernik-nouns') && (
          <BiernikModule
            key="biernik-nouns"
            initialSubMode="nouns"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-biernik')}
          />
        )}

        {currentScreen === 'train-biernik-adj' && (
          <BiernikModule
            key="biernik-adj"
            initialSubMode="adjectives"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-biernik')}
          />
        )}

        {currentScreen === 'train-biernik-phrases' && (
          <BiernikModule
            key="biernik-phrases"
            initialSubMode="phrases"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-biernik')}
          />
        )}

        {currentScreen === 'train-biernik-pronouns' && (
          <BiernikModule
            key="biernik-pronouns"
            initialSubMode="pronouns"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-biernik')}
          />
        )}

        {/* 6.4 Dopełniacz Blitz Training */}
        {currentScreen === 'train-dopelniacz-blitz' && (
          <DopelniaczBlitzModule
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {/* 6.5 Dopełniacz Full Context Training */}
        {(currentScreen === 'train-dopelniacz' || currentScreen === 'train-dopelniacz-nouns') && (
          <DopelniaczModule
            key="dop-nouns"
            initialSubMode="nouns"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {currentScreen === 'train-dopelniacz-adj' && (
          <DopelniaczModule
            key="dop-adj"
            initialSubMode="adjectives"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {currentScreen === 'train-dopelniacz-phrases' && (
          <DopelniaczModule
            key="dop-phrases"
            initialSubMode="phrases"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {currentScreen === 'train-dopelniacz-pronouns' && (
          <DopelniaczModule
            key="dop-pronouns"
            initialSubMode="pronouns"
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {/* 6.6 Transformation Trainer: Negacja (Biernik ➔ Dopełniacz) */}
        {currentScreen === 'train-negation' && (
          <NegationModule
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {/* 6.7 Dopełniacz Plural Trainer (Liczba mnoga: -ów, -i, -y, ø) */}
        {currentScreen === 'train-dopelniacz-plural' && (
          <DopelniaczPluralModule
            onBackToMenu={() => navigateTo('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {/* 6.8 Mega Mode: Context Sentence Trainer (Zdania w kontekście) */}
        {currentScreen === 'train-mega-mode' && (
          <MegaModeModule
            onBackToMenu={() => navigateTo('menu')}
          />
        )}

        {/* 7. Fullscreen Rules: Gender */}
        {currentScreen === 'rules-gender' && (
          <FullscreenRules
            type="gender"
            onClose={handleCloseRules}
          />
        )}

        {/* 8. Fullscreen Rules: Plural */}
        {currentScreen === 'rules-plural' && (
          <FullscreenRules
            type="plural"
            onClose={handleCloseRules}
          />
        )}

        {/* 9. Fullscreen Rules: Virile */}
        {currentScreen === 'rules-virile' && (
          <FullscreenRules
            type="virile"
            onClose={handleCloseRules}
          />
        )}

        {/* 10. Fullscreen Rules: Biernik */}
        {currentScreen === 'rules-biernik' && (
          <FullscreenRules
            type="biernik"
            onClose={handleCloseRules}
          />
        )}

        {/* 11. Fullscreen Rules: Dopełniacz */}
        {currentScreen === 'rules-dopelniacz' && (
          <FullscreenRules
            type="dopelniacz"
            onClose={handleCloseRules}
          />
        )}
        </Suspense>
      </main>
    </div>
  );
};

export default App;
