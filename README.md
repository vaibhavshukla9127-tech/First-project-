# My Home Work

**My Home Work** is a dark futuristic, mobile-first home workout web application with an integrated **Google Gemini AI Fitness Assistant**. Built with React, TypeScript, Tailwind CSS, Express, and the official `@google/genai` SDK, it requires no user accounts, databases, or subscriptions.

## Pages & Features

1. **Home** — Welcome overview, calm movement principles, featured beginner sessions, and quick navigation.
2. **Workout Library** — Six gentle, beginner-friendly, age-appropriate home routines with category filtering, rest & hydration reminders, and an interactive guided interval timer.
3. **Exercise Guide** — Eight foundational low-impact movement guides with focus-area filters, live search, step-by-step instructions, technique cues, and practical safety tips.
4. **AI Fitness Assistant** — Preserves the existing server-side Google Gemini streaming chatbot (`/api/chat` with `gemini-4-hydrogen`), configured to provide general, age-appropriate fitness information, encourage rest and hydration, recommend consulting a trusted adult or qualified professional when appropriate, and never diagnose injuries or medical conditions.
5. **About & Contact** — Explains the purpose and safety principles of My Home Work, displays clearly labeled placeholder contact channels, and includes a client-side validated feedback form.

## Security & Architecture

- **Server-Side API Key Only**: `GEMINI_API_KEY` is read exclusively on the Express backend (`server.ts`) via environment variables and is never exposed to browser-side code.
- **No Stored Conversations or Secrets**: Chat history stays only in client memory during your session and resets when you click **New Chat**. Keep `.env` untracked (ignored in `.gitignore`) and never commit API keys to GitHub.
- **Mobile-First for Android**: Includes `interactive-widget=resizes-content`, safe-area padding, `>= 44px` touch targets, and a thumb-zone 5-tab mobile navigation bar.

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and set your Google Gemini API key:

   ```bash
   cp .env.example .env
   ```

   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   GEMINI_MODEL="gemini-4-hydrogen"
   PORT=3000
   ```

3. **Run in development**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

4. **Build and run in production**

   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

5. **Run unit tests and type-checking**

   ```bash
   npx tsx --test src/utils/chatLogic.test.ts src/utils/fitnessLogic.test.ts
   npm run lint
   ```
