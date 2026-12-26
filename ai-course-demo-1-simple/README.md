# Anant’s demo Assistance

A small React + Vite chat assistant for a classroom (originally named Sahaay). All data is fictional.
There is no live AI or login.

## Run it

```bash
npm install
npm run dev
```

Open the address it prints. Press Ctrl+C in the terminal to stop.

## Connect to Supabase

1. In the Supabase SQL Editor, run each file in `supabase/migrations/` once, oldest first.
2. Copy `.env.example` to `.env.local` and fill in the project URL and the
   **publishable** key. Never use a secret or service_role key.
3. Restart `npm run dev`. The page should say "Loaded from Supabase".

If Supabase can't be reached, the site shows the built-in demo FAQs.

## What to edit

- Supabase Table Editor: agents, answers and sample records (start here)
- `src/App.jsx`: the chat page and sidebar
- `src/AgentPicker.jsx`: the agent menu in the message box
- `src/replies.js`: how replies are chosen
- `src/NewYear.jsx`: the New Year banner and message
- `src/Profile.jsx`, `src/profile.js`: the sample profile and preferences
- `src/supabase.js`: reads the data from Supabase
- `src/demoData.js`, `src/demoAgents.json`: the built-in backup data
- `src/App.css`: colours and layout
