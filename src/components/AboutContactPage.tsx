import { useState, type FormEvent } from 'react';
import {
  validateContactForm,
  type ContactFormValues,
  type PageId,
} from '../data/fitnessData';

interface AboutContactPageProps {
  onNavigate: (page: PageId) => void;
}

const INITIAL_FORM: ContactFormValues = {
  name: '',
  email: '',
  topic: 'General Question',
  message: '',
};

export function AboutContactPage({ onNavigate }: AboutContactPageProps) {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = validateContactForm(values);
    if (!result.ok) {
      setErrors(result.errors);
      setSubmitted(false);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-8 sm:px-6 lg:py-10">
      <header className="flex flex-col gap-3">
        <p className="text-sm font-medium text-blue-400">About My Home Work · Safety &amp; Contact</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          About &amp; Contact
        </h1>
        <p className="max-w-2xl text-[15px] leading-relaxed text-slate-300">
          My Home Work was created to make calm, beginner-friendly home movement approachable for
          everyone—without accounts, subscriptions, extreme pressure, or unrealistic promises.
        </p>
      </header>

      {/* Purpose & Principles */}
      <section className="grid gap-6 lg:grid-cols-2">
        <article className="surface-card flex flex-col gap-3 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-slate-50">Our Purpose</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Staying active at home does not need heavy equipment, rigid schedules, or intense
            bootcamps. My Home Work offers gentle routines, easy-to-follow technique instructions,
            and built-in reminders to rest and hydrate so you can move comfortably at your own pace.
          </p>
          <p className="text-sm leading-relaxed text-slate-300">
            Everything runs right in your browser with no user accounts, no tracking profiles, and
            no saved chat logs.
          </p>
        </article>

        <article className="surface-card flex flex-col gap-3 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-slate-50">Responsible AI Guidance</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Our integrated AI Fitness Assistant connects securely to Google Gemini on the server to
            share general, age-appropriate wellness tips and home movement ideas.
          </p>
          <p className="text-sm leading-relaxed text-slate-300">
            It is not a doctor or physical therapist and cannot diagnose injuries or medical
            conditions. When in doubt—or if you ever feel pain—please stop and speak with a trusted
            adult or qualified healthcare professional.
          </p>
          <div className="mt-1">
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-blue-400 transition-colors hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              Open the AI Fitness Assistant →
            </button>
          </div>
        </article>
      </section>

      {/* Contact Section with Explicit Placeholder Details + Validated Form */}
      <section className="grid gap-8 border-t border-slate-800/90 pt-10 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-5">
          <h2 className="text-2xl font-bold tracking-tight text-slate-50">Contact Information</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            The details below are sample placeholder contacts for this project template. Replace
            them with your own team details when publishing.
          </p>

          <dl className="mt-2 flex flex-col divide-y divide-slate-800/80 text-sm">
            <div className="py-3">
              <dt className="text-xs font-medium text-slate-400">General Inquiries (Placeholder)</dt>
              <dd className="mt-1 font-medium text-slate-100">hello@myhomework.example</dd>
            </div>
            <div className="py-3">
              <dt className="text-xs font-medium text-slate-400">Support Desk (Placeholder)</dt>
              <dd className="mt-1 font-medium text-slate-100">support@myhomework.example</dd>
            </div>
            <div className="py-3">
              <dt className="text-xs font-medium text-slate-400">Community Handle (Placeholder)</dt>
              <dd className="mt-1 font-medium text-slate-100">@myhomework_example</dd>
            </div>
            <div className="py-3">
              <dt className="text-xs font-medium text-slate-400">Studio Address (Placeholder)</dt>
              <dd className="mt-1 text-slate-200">123 Wellness Way, Suite 100, Sample City</dd>
            </div>
          </dl>
        </div>

        <div className="surface-card rounded-2xl p-6 lg:col-span-7">
          <h2 className="text-xl font-semibold text-slate-50">Send a Message</h2>
          <p className="mt-1 text-sm text-slate-400">
            Share feedback or suggest a gentle home routine. This form validates locally without
            storing personal data.
          </p>

          {submitted ? (
            <div
              role="status"
              className="mt-6 rounded-xl border border-blue-400/40 bg-blue-500/12 p-5"
            >
              <p className="text-base font-semibold text-slate-50">Message received (Preview)</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                Thanks, {values.name.trim()}! Your note about “{values.topic}” passed validation in
                this demo form. No data was transmitted to an external database.
              </p>
              <button
                type="button"
                onClick={() => {
                  setValues(INITIAL_FORM);
                  setSubmitted(false);
                }}
                className="mt-4 min-h-[44px] rounded-xl border border-blue-400/40 bg-[#0b1124] px-4 py-2 text-sm font-medium text-blue-200 transition-colors hover:bg-[#132042]"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-slate-200">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={values.name}
                    onChange={(e) => setValues((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Alex Taylor"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700/80 bg-[#080d1d] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-red-300" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={values.email}
                    onChange={(e) => setValues((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700/80 bg-[#080d1d] px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-red-300" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contact-topic" className="block text-sm font-medium text-slate-200">
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={values.topic}
                  onChange={(e) => setValues((prev) => ({ ...prev, topic: e.target.value }))}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700/80 bg-[#080d1d] px-3.5 py-2 text-sm text-slate-100 focus:border-blue-400 focus:outline-none"
                >
                  <option value="General Question">General Question</option>
                  <option value="Workout Suggestion">Workout Suggestion</option>
                  <option value="Accessibility Feedback">Accessibility Feedback</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-slate-200"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={values.message}
                  onChange={(e) => setValues((prev) => ({ ...prev, message: e.target.value }))}
                  placeholder="Tell us how we can make My Home Work even more helpful..."
                  className="mt-1.5 w-full rounded-xl border border-slate-700/80 bg-[#080d1d] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-red-300" role="alert">
                    {errors.message}
                  </p>
                )}
              </div>

              <div>
                <button
                  type="submit"
                  className="btn-primary-glow inline-flex min-h-[46px] items-center justify-center whitespace-nowrap rounded-xl px-6 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                >
                  Submit Message
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
