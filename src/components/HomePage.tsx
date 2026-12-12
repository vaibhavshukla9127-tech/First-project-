import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE, WORKOUT_SESSIONS, type PageId } from '../data/fitnessData';
import { MediaVisual } from './MediaVisual';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onOpenWorkout: (workoutId: string) => void;
}

export function HomePage({ onNavigate, onOpenWorkout }: HomePageProps) {
  const featuredSessions = WORKOUT_SESSIONS.slice(0, 3);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-8 sm:px-6 lg:gap-20 lg:py-12">
      {/* Hero Split */}
      <section className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-sm font-medium text-blue-400">
            Gentle Home Movement · All Ages &amp; Beginners
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.12] tracking-tight text-slate-50 sm:text-5xl">
            Calm, safe home workouts built around your pace
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
            My Home Work brings together short, no-equipment movement sessions, clear technique
            guides, and an integrated Google Gemini AI Fitness Assistant—designed for comfortable
            daily movement right from your room or living space.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('workouts')}
              className="btn-primary-glow inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl px-6 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              <span>Explore Workouts</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl border border-slate-700/80 bg-[#0f172e] px-5 py-3 text-sm font-medium text-slate-100 transition-colors hover:border-blue-400/50 hover:bg-[#152040] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              <span>Ask AI Assistant</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[240px] overflow-hidden rounded-2xl border border-slate-700/60 shadow-[0_0_40px_-14px_rgba(59,130,246,0.35)] sm:min-h-[320px]">
            <MediaVisual
              src={HERO_IMAGE}
              alt="Minimalist dark navy home movement room with an exercise mat and subtle blue and purple lighting"
              fallbackTitle="My Home Work Studio"
              className="h-full w-full"
            />
          </div>
        </div>
      </section>

      {/* Core Principles Strip (Hairline Dividers, No Cards-Within-Cards) */}
      <section
        aria-label="How My Home Work supports safe movement"
        className="grid gap-6 border-y border-slate-800/90 py-8 sm:grid-cols-3"
      >
        <div>
          <p className="text-sm font-semibold text-slate-100">01. Short, Gentle Sessions</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Six to ten minute routines with zero jumping required and clear pause reminders built
            into every session.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-100">02. Technique Before Speed</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Plain-language movement steps focused on comfort, steady breathing, and balance—never
            extreme routines or pressure.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-100">03. Integrated AI Guidance</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Chat with our Gemini-powered Fitness Assistant for age-appropriate tips, rest reminders,
            and warm-up ideas anytime.
          </p>
        </div>
      </section>

      {/* Featured Activity Cards (Asymmetric Layout) */}
      <section aria-labelledby="featured-heading" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="featured-heading"
              className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl"
            >
              Featured Home Sessions
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Choose a calm starting session—every routine includes built-in rest breaks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('workouts')}
            className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap text-sm font-medium text-blue-400 transition-colors hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            <span>View all 6 workouts</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Primary Featured Card (wider span) */}
          <article className="surface-card surface-card-interactive flex flex-col overflow-hidden rounded-2xl lg:col-span-6">
            <MediaVisual
              src={featuredSessions[0].image}
              alt={featuredSessions[0].imageAlt ?? featuredSessions[0].title}
              fallbackTitle={featuredSessions[0].title}
              className="aspect-[16/10] w-full"
            />
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <p className="text-xs font-medium text-blue-400">
                  {featuredSessions[0].category} · {featuredSessions[0].durationMinutes} min ·{' '}
                  {featuredSessions[0].level}
                </p>
                <h3 className="mt-2 text-xl font-semibold text-slate-50">
                  {featuredSessions[0].title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {featuredSessions[0].summary}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-purple-300">
                  Rest reminder: {featuredSessions[0].restReminder}
                </p>
              </div>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onOpenWorkout(featuredSessions[0].id)}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-blue-400/35 bg-blue-500/12 px-4 py-2 text-sm font-medium text-blue-200 transition-colors hover:bg-blue-500/22 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                >
                  <span>Open Guided Session</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>

          {/* Secondary Featured Cards */}
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
            {featuredSessions.slice(1).map((session) => (
              <article
                key={session.id}
                className="surface-card surface-card-interactive grid overflow-hidden rounded-2xl sm:grid-cols-5"
              >
                <MediaVisual
                  src={session.image}
                  alt={session.imageAlt ?? session.title}
                  fallbackTitle={session.title}
                  className="aspect-[4/3] w-full sm:col-span-2 sm:aspect-auto sm:h-full"
                />
                <div className="flex flex-col justify-between p-5 sm:col-span-3">
                  <div>
                    <p className="text-xs font-medium text-blue-400">
                      {session.category} · {session.durationMinutes} min · {session.level}
                    </p>
                    <h3 className="mt-1.5 text-lg font-semibold text-slate-50">{session.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                      {session.summary}
                    </p>
                  </div>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => onOpenWorkout(session.id)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap text-sm font-medium text-blue-300 transition-colors hover:text-blue-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                    >
                      <span>Start session</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Guide & Assistant Banner */}
      <section className="surface-card flex flex-col items-start justify-between gap-6 rounded-2xl p-6 sm:p-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-purple-300">
            Exercise Guide &amp; AI Fitness Assistant
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-50">
            Unsure where to begin or want a custom gentle plan?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Review simple movement technique tips in our Exercise Guide, or ask our Google Gemini AI
            Fitness Assistant for ideas matched to your space and energy today.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className="inline-flex min-h-[46px] items-center justify-center whitespace-nowrap rounded-xl border border-slate-700/80 bg-[#0b1124] px-5 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-blue-400/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            Read Exercise Guide
          </button>
          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="btn-primary-glow inline-flex min-h-[46px] items-center justify-center whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            Open AI Assistant
          </button>
        </div>
      </section>
    </div>
  );
}
