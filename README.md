# RBVRR

School app for **Raja Bahadur Venkata Rama Reddy High School** (Nursery to Class 10):
an iOS + Android app for parents and teachers, and a web admin panel for the office.

Built with Expo (React Native + TypeScript) and Supabase. See
[docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) for the full plan and
[CLAUDE.md](CLAUDE.md) for the coding rules.

## Requirements

- Node.js LTS (22+), Git
- Docker Desktop (for the local Supabase database)
- An Android phone with **Expo Go**, or an Android emulator

## Getting started

```bash
npm install
cp .env.example .env.local    # then fill in the Supabase URL and anon key
npx expo start                # scan the QR code with Expo Go
```

Press `w` in the Expo terminal to open the web version (used for the admin panel at `/admin`).

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start the Expo dev server |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint (with Prettier) |
| `npm run format` | Format all code with Prettier |
| `npm test` | Jest tests |
| `npm run gen:types` | Regenerate `src/types/database.ts` from the local Supabase schema |

## Project layout

```
app/            Screens (Expo Router): (auth), parent, teacher, admin
src/features/   One folder per feature: api.ts, hooks.ts, components/
src/components/ Shared UI
src/lib/        Supabase client and helpers
src/theme/      Colours, fonts, logo
src/types/      Generated database types
supabase/       Migrations, seed data, Edge Functions
docs/           Plan, changelog, notes
```
