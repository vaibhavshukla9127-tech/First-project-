import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Dumbbell, Home, Info, MessageSquare } from 'lucide-react';
import { AiFitnessAssistant } from './components/AiFitnessAssistant';
import { AboutContactPage } from './components/AboutContactPage';
import { ExerciseGuidePage } from './components/ExerciseGuidePage';
import { HomePage } from './components/HomePage';
import { WorkoutLibraryPage } from './components/WorkoutLibraryPage';
import { NAV_ITEMS, parseRouteHash, type PageId } from './data/fitnessData';

function getMobileIcon(id: PageId) {
  switch (id) {
    case 'home':
      return Home;
    case 'workouts':
      return Dumbbell;
    case 'guide':
      return BookOpen;
    case 'assistant':
      return MessageSquare;
    case 'about':
      return Info;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(() =>
    typeof window !== 'undefined' ? parseRouteHash(window.location.hash) : 'home'
  );
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string | null>(null);

  const navigateTo = useCallback((page: PageId) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      const targetHash = `#${page}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openWorkoutFromHome = useCallback(
    (workoutId: string) => {
      setSelectedWorkoutId(workoutId);
      navigateTo('workouts');
    },
    [navigateTo]
  );

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(parseRouteHash(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Top Navigation Bar — 3-Zone Contract on Desktop, Compact 52px App Bar on Android/Mobile */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#060811]/90 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-[52px] w-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 md:h-16">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('home');
            }}
            className="font-display shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-slate-50 transition-colors hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
          >
            My Home Work
          </a>

          {/* Zone 2: 5 Clean Single-Line Nav Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.id);
                  }}
                  className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400 ${
                    isActive
                      ? 'text-blue-300 after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:rounded-full after:bg-gradient-to-r after:from-blue-400 after:to-purple-400'
                      : 'text-slate-300 hover:text-slate-50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => navigateTo(activePage === 'assistant' ? 'workouts' : 'assistant')}
              className="btn-primary-glow inline-flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              {activePage === 'assistant' ? 'Browse Workouts' : 'Ask AI Coach'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Page View */}
      <main className="flex-1 pb-[76px] md:pb-10">
        {activePage === 'home' && (
          <HomePage onNavigate={navigateTo} onOpenWorkout={openWorkoutFromHome} />
        )}
        {activePage === 'workouts' && (
          <WorkoutLibraryPage
            initialWorkoutId={selectedWorkoutId}
            onClearInitialWorkout={() => setSelectedWorkoutId(null)}
          />
        )}
        {activePage === 'guide' && <ExerciseGuidePage />}
        {activePage === 'assistant' && <AiFitnessAssistant />}
        {activePage === 'about' && <AboutContactPage onNavigate={navigateTo} />}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden border-t border-slate-800/80 bg-[#060811] md:block">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-slate-400">
          <p className="font-display font-semibold text-slate-200">My Home Work</p>
          <div className="flex flex-wrap items-center gap-5">
            {NAV_ITEMS.map((item) => (
              <a
                key={`footer-${item.id}`}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(item.id);
                }}
                className="transition-colors hover:text-slate-200"
              >
                {item.label}
              </a>
            ))}
          </div>
          <p>General wellness guidance only. Rest and hydrate as needed.</p>
        </div>
      </footer>

      {/* Mobile / Android Fixed 5-Tab Bottom Navigation Bar (Height 60px + safe area) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-800/90 bg-[#060811]/95 backdrop-blur-md pb-safe md:hidden"
      >
        <div className="grid h-[60px] grid-cols-5 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = getMobileIcon(item.id);
            const isActive = activePage === item.id;
            return (
              <button
                key={`mobile-${item.id}`}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => navigateTo(item.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 px-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-400 ${
                  isActive ? 'text-blue-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="truncate text-[11px] font-medium tracking-tight">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
