# RBVRR

School app for **Raja Bahadur Venkata Rama Reddy High School** (Nursery to Class 10):
an iOS + Android app for parents and teachers, and a web admin panel for the office.

Built with Expo (React Native + TypeScript) and Supabase. See
[docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) for the full plan and
[CLAUDE.md](CLAUDE.md) for the coding rules. Progress is tracked in
[docs/STATUS.md](docs/STATUS.md).

## Requirements

- Node.js LTS (22+), Git
- Docker Desktop (for the local Supabase database)
- An Android phone with **Expo Go**, or an Android emulator

## Getting started

```bash
npm install
npx supabase start            # local database (Docker must be running); prints the URL and keys
cp .env.example .env.local    # then fill in the Supabase URL and publishable key
npx expo start                # scan the QR code with Expo Go
```

For `.env.local`, use the **publishable key** printed by `npx supabase start`, and for the
URL use this computer's Wi-Fi IP address (e.g. `http://192.168.1.20:54321`), not
`127.0.0.1`: the phone running Expo Go connects to it over your network. Restart
`npx expo start` after changing `.env.local`.

The first `npx supabase start` downloads Docker images and takes a few minutes.
Supabase Studio (a web view of the database) is then at http://127.0.0.1:54323.

## Demo logins (local only)

`npx supabase db reset` rebuilds the database from `supabase/migrations/` and loads
demo data from `supabase/seed.sql`. Every demo number uses the code **123456**
(no real SMS is sent). Type the 10-digit number; the app adds +91.

Parents and teachers land on their own screens. The admin account works only in the
web version (press `w` in the Expo terminal); on a phone it shows "use the web admin".

| Phone | Who |
| --- | --- |
| 9000000001 | Office admin |
| 9000000011 | Teacher K. Lakshmi, class teacher of Class 5-A |
| 9000000012 | Teacher P. Ramesh, class teacher of Class 10-A |
| 9000000021 | Parent Venkat Rao, two children (Class 5 and Class 10) |
| 9000000022 to 9000000024 | Other parents |

## Security

Who can see what is enforced by the database. See [docs/security.md](docs/security.md).

Fees and UPI payments, including how the office confirms them: [docs/fees.md](docs/fees.md).

Press `w` in the Expo terminal to open the web version (used for the admin panel at `/admin`).

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start the Expo dev server |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint (with Prettier) |
| `npm run format` | Format all code with Prettier |
| `npm test` | Jest tests |
| `npm run test:db` | Database security (RLS) tests |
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

## Branding

The look is deliberately minimal: a white page, light grey cards with a hairline border
and no shadows (`src/components/Panel.tsx`), small grey section labels, and the school
blue (`#082776`, measured from the R.B.V.R.R. Society seal in `assets/logo.png`) only for
actions and selected states. Colours live in `src/theme/colors.ts`. The app is always light (it ignores the phone's dark
mode), and a test checks every text colour stays readable (WCAG AA).

The app icons, Android adaptive/monochrome icons, favicon, splash image and the in-app logo
(`assets/images/logo.png`, background removed) were generated from `assets/logo.png`, which is
the school's logo with its cream inner field turned white. The logo as received is kept as
`assets/logo-original.png`.
If the logo changes, ask for them to be regenerated.

Shared UI components are in `src/components`. In development, open `/dev/components`
to see them all on one page.
