import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward, X } from 'lucide-react';
import {
  WORKOUT_CATEGORIES,
  WORKOUT_SESSIONS,
  filterWorkouts,
  type WorkoutCategory,
  type WorkoutSession,
} from '../data/fitnessData';
import { MediaVisual } from './MediaVisual';

interface WorkoutLibraryPageProps {
  initialWorkoutId?: string | null;
  onClearInitialWorkout?: () => void;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function WorkoutLibraryPage({
  initialWorkoutId,
  onClearInitialWorkout,
}: WorkoutLibraryPageProps) {
  const [category, setCategory] = useState<WorkoutCategory>('All');
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(() =>
    initialWorkoutId
      ? (WORKOUT_SESSIONS.find((s) => s.id === initialWorkoutId) ?? null)
      : null
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const openSession = (session: WorkoutSession) => {
    setActiveSession(session);
    setStepIndex(0);
    setSecondsLeft(session.steps[0]?.seconds ?? 30);
    setIsRunning(false);
  };

  useEffect(() => {
    if (!initialWorkoutId) return;
    const found = WORKOUT_SESSIONS.find((s) => s.id === initialWorkoutId);
    if (found) {
      openSession(found);
      onClearInitialWorkout?.();
    }
  }, [initialWorkoutId, onClearInitialWorkout]);

  useEffect(() => {
    if (!isRunning || !activeSession) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        const nextIdx = stepIndex + 1;
        if (nextIdx < activeSession.steps.length) {
          setStepIndex(nextIdx);
          return activeSession.steps[nextIdx].seconds;
        }
        setIsRunning(false);
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, activeSession, stepIndex]);

  const visibleSessions = filterWorkouts(WORKOUT_SESSIONS, category);
  const currentStep = activeSession?.steps[stepIndex];
  const isCompleted =
    Boolean(activeSession) &&
    stepIndex === (activeSession?.steps.length ?? 1) - 1 &&
    secondsLeft === 0 &&
    !isRunning;

  const handleNextStep = () => {
    if (!activeSession) return;
    const nextIdx = (stepIndex + 1) % activeSession.steps.length;
    setStepIndex(nextIdx);
    setSecondsLeft(activeSession.steps[nextIdx].seconds);
    setIsRunning(false);
  };

  const handleReset = () => {
    if (!activeSession) return;
    setStepIndex(0);
    setSecondsLeft(activeSession.steps[0]?.seconds ?? 30);
    setIsRunning(false);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:py-10">
      <header className="flex flex-col gap-3">
        <p className="text-sm font-medium text-blue-400">
          Beginner-Friendly Routines · Built-In Rest Breaks
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Workout Library
        </h1>
        <p className="max-w-2xl text-[15px] leading-relaxed text-slate-300">
          Gentle, age-appropriate home movement sessions designed for comfort and steady pacing.
          Drink water, take extra pauses whenever you want, and stop right away if anything feels
          uncomfortable.
        </p>
      </header>

      {/* Interactive Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter workouts by category"
        className="flex flex-wrap items-center gap-2 border-b border-slate-800/90 pb-4"
      >
        {WORKOUT_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[44px] whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                active
                  ? 'bg-blue-500/20 text-blue-200 ring-1 ring-inset ring-blue-400/50'
                  : 'bg-[#0b1124] text-slate-300 ring-1 ring-inset ring-slate-800 hover:bg-[#111b36] hover:text-slate-100'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Active Guided Session Panel */}
      {activeSession && currentStep && (
        <section
          aria-label={`Guided session: ${activeSession.title}`}
          className="surface-card rounded-2xl border-blue-400/40 p-6 shadow-[0_0_32px_-12px_rgba(59,130,246,0.35)]"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/90 pb-5">
            <div>
              <p className="text-xs font-medium text-purple-300">
                Guided Session · {activeSession.category} · {activeSession.durationMinutes} min
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-50">{activeSession.title}</h2>
              <p className="mt-1.5 text-sm text-slate-300">{activeSession.restReminder}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setActiveSession(null);
              }}
              aria-label="Close guided session"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-700/80 bg-[#0b1124] text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Timer & Controls */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#080d1d] p-5 lg:col-span-5">
              <div>
                <p className="text-xs font-medium text-blue-400">
                  Step {stepIndex + 1} of {activeSession.steps.length} ·{' '}
                  {currentStep.kind === 'rest' ? 'Rest & Breathe' : 'Gentle Movement'}
                </p>
                <h3 className="mt-2 text-xl font-semibold text-slate-50">
                  {isCompleted ? 'Session Complete' : currentStep.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {isCompleted
                    ? 'Great job moving calmly today. Take a drink of water and rest comfortably.'
                    : currentStep.cue}
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-4">
                <p
                  className="font-mono-tabular text-4xl font-semibold tracking-tight text-slate-50"
                  aria-live="off"
                >
                  {formatClock(secondsLeft)}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsRunning((prev) => !prev)}
                    className="btn-primary-glow inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                  >
                    {isRunning ? (
                      <>
                        <Pause className="h-4 w-4" aria-hidden="true" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" aria-hidden="true" />
                        <span>{isCompleted ? 'Restart Timer' : 'Start Timer'}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700 bg-[#0f172e] px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-blue-400/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                  >
                    <SkipForward className="h-4 w-4" aria-hidden="true" />
                    <span>Next Step</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset session timer"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-700 bg-[#0f172e] text-slate-300 transition-colors hover:border-blue-400/50 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Step List */}
            <ol className="flex flex-col divide-y divide-slate-800/80 lg:col-span-7">
              {activeSession.steps.map((step, idx) => {
                const isCurrent = idx === stepIndex;
                return (
                  <li key={`${activeSession.id}-step-${idx}`} className="py-3 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => {
                        setStepIndex(idx);
                        setSecondsLeft(step.seconds);
                        setIsRunning(false);
                      }}
                      className={`flex w-full items-start justify-between gap-4 rounded-xl p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                        isCurrent ? 'bg-blue-500/14' : 'hover:bg-slate-800/40'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-100">
                          {idx + 1}. {step.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">{step.cue}</p>
                      </div>
                      <span className="font-mono-tabular shrink-0 text-xs font-medium text-blue-300">
                        {step.seconds}s · {step.kind === 'rest' ? 'Rest' : 'Move'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      {/* Sessions Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleSessions.map((session) => {
          const isSelected = activeSession?.id === session.id;
          return (
            <article
              key={session.id}
              className={`surface-card surface-card-interactive flex flex-col overflow-hidden rounded-2xl ${
                isSelected ? 'border-blue-400/60' : ''
              }`}
            >
              {session.image && (
                <MediaVisual
                  src={session.image}
                  alt={session.imageAlt ?? session.title}
                  fallbackTitle={session.title}
                  className="aspect-[16/10] w-full"
                />
              )}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-xs font-medium text-blue-400">
                    {session.category} · {session.durationMinutes} min · {session.level}
                  </p>
                  <h2 className="mt-2 text-lg font-semibold text-slate-50">{session.title}</h2>
                  <p className="mt-1 text-xs text-slate-400">Space: {session.spaceNeeded}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">{session.summary}</p>
                  <p className="mt-4 border-t border-slate-800/90 pt-3 text-xs leading-relaxed text-purple-300">
                    Break reminder: {session.restReminder}
                  </p>
                </div>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => openSession(session)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-xl border border-blue-400/35 bg-blue-500/12 px-4 py-2 text-sm font-medium text-blue-200 transition-colors hover:bg-blue-500/22 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                  >
                    {isSelected ? 'Session Open Above' : `Start ${session.title}`}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
