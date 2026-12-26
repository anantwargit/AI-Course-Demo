# Sahaay: simple customer-support demo

A small React + Vite website for a classroom. All data is fictional.
There is no live AI or login.

## Run it

```bash
npm install
npm run dev
```

Open the address it prints. Press Ctrl+C in the terminal to stop.

## Connect to Supabase

1. In the Supabase SQL Editor, run the file in `supabase/migrations/` once.
2. Copy `.env.example` to `.env.local` and fill in the project URL and the
   **publishable** key. Never use a secret or service_role key.
3. Restart `npm run dev`. The page should say "FAQs loaded from Supabase".

If Supabase can't be reached, the site shows the built-in demo FAQs.

## What to edit

- `src/demoData.js`: the built-in questions, answers and chat keywords
- `src/supabase.js`: reads the published FAQs from Supabase
- `src/App.jsx`: what appears on the page
- `src/App.css`: colours and layout
