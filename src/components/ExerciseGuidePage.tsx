import { useState } from 'react';
import { Search } from 'lucide-react';
import {
  EXERCISE_FOCUS_AREAS,
  EXERCISE_GUIDES,
  filterExercises,
  type ExerciseFocus,
} from '../data/fitnessData';

export function ExerciseGuidePage() {
  const [focus, setFocus] = useState<ExerciseFocus>('All');
  const [query, setQuery] = useState('');

  const filtered = filterExercises(EXERCISE_GUIDES, focus, query);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:py-10">
      <header className="flex flex-col gap-3">
        <p className="text-sm font-medium text-blue-400">
          Simple Technique · Comfort &amp; Safety First
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Exercise Guide
        </h1>
        <p className="max-w-2xl text-[15px] leading-relaxed text-slate-300">
          Clear, everyday movement instructions with calm pacing and practical safety tips. Focus on
          smooth control and natural breathing—never push through sharp pain, dizziness, or joint
          discomfort.
        </p>
      </header>

      {/* Universal Safety Reminder */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b1124] p-5">
        <h2 className="text-sm font-semibold text-slate-100">Before You Move</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
          Clear a small flat area around you, keep water nearby, and move at a pace where you can
          breathe easily. If you are unsure whether a movement is right for you—or if anything hurts
          —pause and ask a trusted adult, coach, or qualified healthcare professional.
        </p>
      </div>

      {/* Filter Bar & Search */}
      <div className="flex flex-col gap-4 border-b border-slate-800/90 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter exercises by focus area"
          className="flex flex-wrap items-center gap-2"
        >
          {EXERCISE_FOCUS_AREAS.map((area) => {
            const active = focus === area;
            return (
              <button
                key={area}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setFocus(area)}
                className={`min-h-[44px] whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                  active
                    ? 'bg-blue-500/20 text-blue-200 ring-1 ring-inset ring-blue-400/50'
                    : 'bg-[#0b1124] text-slate-300 ring-1 ring-inset ring-slate-800 hover:bg-[#111b36] hover:text-slate-100'
                }`}
              >
                {area}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movements..."
            aria-label="Search exercises"
            className="min-h-[44px] w-full rounded-xl border border-slate-700/80 bg-[#0b1124] py-2 pr-4 pl-10 text-sm text-slate-100 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Exercise Cards */}
      {filtered.length === 0 ? (
        <div className="surface-card flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center">
          <p className="text-base font-medium text-slate-200">
            No movements matched your current filter.
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Try clearing your search or viewing all exercise categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setFocus('All');
              setQuery('');
            }}
            className="mt-5 min-h-[44px] rounded-xl border border-blue-400/40 bg-blue-500/15 px-5 py-2 text-sm font-medium text-blue-200 transition-colors hover:bg-blue-500/25"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((exercise) => (
            <article key={exercise.id} className="surface-card flex flex-col gap-4 rounded-2xl p-6">
              <div>
                <p className="text-xs font-medium text-blue-400">
                  {exercise.focus} ·{' '}
                  <span className="font-mono-tabular text-slate-300">
                    {exercise.recommendedPace}
                  </span>
                </p>
                <h2 className="mt-2 text-xl font-semibold text-slate-50">{exercise.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  <span className="font-medium text-slate-100">Starting position: </span>
                  {exercise.setup}
                </p>
              </div>

              <ol className="flex flex-col gap-2 pl-5 text-sm leading-relaxed text-slate-300 list-decimal">
                {exercise.steps.map((step, idx) => (
                  <li key={`${exercise.id}-step-${idx}`}>{step}</li>
                ))}
              </ol>

              <div className="mt-auto flex flex-col gap-2.5 border-t border-slate-800/90 pt-4 text-sm">
                <p className="leading-relaxed text-slate-200">
                  <span className="font-semibold text-blue-300">Technique cue: </span>
                  {exercise.techniqueCue}
                </p>
                <p className="leading-relaxed text-slate-300">
                  <span className="font-semibold text-purple-300">Safety tip: </span>
                  {exercise.safetyTip}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
