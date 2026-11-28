import React, { useState, useEffect } from 'react';
import type { ScreenState } from './types';
import type { User } from '@supabase/supabase-js';
import { supabase } from './utils/supabase';
import { Header } from './components/Header';
import { AuthScreen } from './components/AuthScreen';
import { MainMenuView } from './components/MainMenuView';
import { DictionaryScreen } from './components/DictionaryScreen';
import { SRSTrainer } from './components/SRSTrainer';
import { GenderModule } from './components/GenderModule';
import { PluralModule } from './components/PluralModule';
import { VirileModule } from './components/VirileModule';
import { BiernikModule } from './components/BiernikModule';
import { DopelniaczBlitzModule } from './components/DopelniaczBlitzModule';
import { DopelniaczModule } from './components/DopelniaczModule';
import { DopelniaczPluralModule } from './components/DopelniaczPluralModule';
import { NegationModule } from './components/NegationModule';
import { MegaModeModule } from './components/MegaModeModule';
import { FullscreenRules } from './components/FullscreenRules';
import { type Theme, getInitialTheme, applyTheme } from './utils/theme';

export const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<ScreenState>('menu');
  const [previousScreen, setPreviousScreen] = useState<ScreenState>('menu');
  const [theme, setTheme] = useState<Theme>(() => getInitialTheme());
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.title = 'Polski Helper — Польская грамматика';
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

  const navigateTo = (screen: ScreenState) => {
    setPreviousScreen(currentScreen);
    setCurrentScreen(screen);
  };

  const handleCloseRules = () => {
    setCurrentScreen(previousScreen);
  };

  const handleLogoClick = () => {
    setCurrentScreen('menu');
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
        {/* 0. Dedicated Auth Screen */}
        {currentScreen === 'auth' && (
          <AuthScreen
            onBackToMenu={() => setCurrentScreen('menu')}
            onSuccess={() => setCurrentScreen('menu')}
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
            onBackToMenu={() => setCurrentScreen('menu')}
          />
        )}

        {/* 1.2 Spaced Repetition Flashcards Trainer */}
        {currentScreen === 'srs-trainer' && (
          <SRSTrainer
            user={user}
            onBackToMenu={() => setCurrentScreen('menu')}
            onNavigateToAuth={() => navigateTo('auth')}
          />
        )}

        {/* 2. Gender Training */}
        {currentScreen === 'train-gender' && (
          <GenderModule
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-gender')}
          />
        )}

        {/* 3. Plural Training: Nouns */}
        {currentScreen === 'train-plural-nouns' && (
          <PluralModule
            key="nouns"
            initialSubMode="nouns"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-plural')}
          />
        )}

        {/* 4. Plural Training: Adjectives */}
        {currentScreen === 'train-plural-adj' && (
          <PluralModule
            key="adjectives"
            initialSubMode="adjectives"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-plural')}
          />
        )}

        {/* 5. Plural Training: Phrases */}
        {currentScreen === 'train-plural-phrases' && (
          <PluralModule
            key="phrases"
            initialSubMode="phrases"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-plural')}
          />
        )}

        {/* 6. Virile Training: Nouns */}
        {currentScreen === 'train-virile-nouns' && (
          <VirileModule
            key="virile-nouns"
            initialSubMode="nouns"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-virile')}
          />
        )}

        {/* 6.1 Virile Training: Adjectives */}
        {currentScreen === 'train-virile-adj' && (
          <VirileModule
            key="virile-adjectives"
            initialSubMode="adjectives"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-virile')}
          />
        )}

        {/* 6.2 Virile Training: Phrases */}
        {currentScreen === 'train-virile-phrases' && (
          <VirileModule
            key="virile-phrases"
            initialSubMode="phrases"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-virile')}
          />
        )}

        {/* 6.3 Biernik Training */}
        {(currentScreen === 'train-biernik' || currentScreen === 'train-biernik-nouns') && (
          <BiernikModule
            key="biernik-nouns"
            initialSubMode="nouns"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-biernik')}
          />
        )}

        {currentScreen === 'train-biernik-adj' && (
          <BiernikModule
            key="biernik-adj"
            initialSubMode="adjectives"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-biernik')}
          />
        )}

        {currentScreen === 'train-biernik-phrases' && (
          <BiernikModule
            key="biernik-phrases"
            initialSubMode="phrases"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-biernik')}
          />
        )}

        {currentScreen === 'train-biernik-pronouns' && (
          <BiernikModule
            key="biernik-pronouns"
            initialSubMode="pronouns"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-biernik')}
          />
        )}

        {/* 6.4 Dopełniacz Blitz Training */}
        {currentScreen === 'train-dopelniacz-blitz' && (
          <DopelniaczBlitzModule
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {/* 6.5 Dopełniacz Full Context Training */}
        {(currentScreen === 'train-dopelniacz' || currentScreen === 'train-dopelniacz-nouns') && (
          <DopelniaczModule
            key="dop-nouns"
            initialSubMode="nouns"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {currentScreen === 'train-dopelniacz-adj' && (
          <DopelniaczModule
            key="dop-adj"
            initialSubMode="adjectives"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {currentScreen === 'train-dopelniacz-phrases' && (
          <DopelniaczModule
            key="dop-phrases"
            initialSubMode="phrases"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {currentScreen === 'train-dopelniacz-pronouns' && (
          <DopelniaczModule
            key="dop-pronouns"
            initialSubMode="pronouns"
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {/* 6.6 Transformation Trainer: Negacja (Biernik ➔ Dopełniacz) */}
        {currentScreen === 'train-negation' && (
          <NegationModule
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {/* 6.7 Dopełniacz Plural Trainer (Liczba mnoga: -ów, -i, -y, ø) */}
        {currentScreen === 'train-dopelniacz-plural' && (
          <DopelniaczPluralModule
            onBackToMenu={() => setCurrentScreen('menu')}
            onOpenRules={() => navigateTo('rules-dopelniacz')}
          />
        )}

        {/* 6.8 Mega Mode: Context Sentence Trainer (Zdania w kontekście) */}
        {currentScreen === 'train-mega-mode' && (
          <MegaModeModule
            onBackToMenu={() => setCurrentScreen('menu')}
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
      </main>
    </div>
  );
};

export default App;
