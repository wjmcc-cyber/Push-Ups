# Push-Ups

Mobile-first push-up tracker built with Next.js, TypeScript, Tailwind CSS, Prisma, PostgreSQL, and Vercel deployment in mind.

## Architecture

- `Next.js App Router` renders the app shell and runs server actions for push-up mutations.
- The app uses one built-in account named `james` and opens directly into the tracker with no sign-in flow.
- `Prisma + PostgreSQL` store the built-in user, daily totals, add events for undo, and reminder settings.
- `Toronto time helpers` in [lib/date.ts](./lib/date.ts) generate the active `YYYY-MM-DD` date key using `America/Toronto`.
- `Vercel` is the target deployment platform. The project works locally, then deploys cleanly as a standard Next.js app.

## Database Model

The Prisma schema is in [prisma/schema.prisma](./prisma/schema.prisma).

- `User`: the built-in account record for `james`
- `PushupRecord`: one row per user per Toronto date
- `PushupEntry`: one row per add action for reliable undo
- `AppSettings`: reminder toggle and reminder time

## Toronto Midnight Reset

- `getDateKeyInToronto()` uses the `America/Toronto` timezone every time the app reads or writes “today”.
- After Toronto midnight, the date key changes automatically.
- That means the Push Ups tab starts a fresh day without overwriting the prior day’s history.

## Streak Logic

- A streak day is any day with `75+` push-ups.
- If today has `75+`, it counts immediately.
- If today is below `75`, current streak calculation starts from yesterday.
- `calculateCurrentStreak()` and `calculateLongestStreak()` are in [lib/date.ts](./lib/date.ts).

## Local Setup

1. Create a PostgreSQL database.
2. Copy `.env.example` to `.env.local`.
3. Fill in:

```env
DATABASE_URL=postgresql://...
```

4. Install dependencies:

```bash
npm install
```

5. Push the Prisma schema:

```bash
npm run db:push
```

6. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Vercel Deployment

1. Push the repo to GitHub.
2. Import the repo into Vercel.
3. Create a Postgres database:
   - Use `Vercel Postgres`, or
   - connect any external PostgreSQL database
4. Set environment variables in Vercel:

```env
DATABASE_URL=...
```

5. Run Prisma schema sync once against the production database:

```bash
npm run db:push
```

6. Deploy.

## Notes

- The app automatically creates and uses one database account named `james`.
- Reminders are implemented as synced in-app reminders plus optional browser notifications while the app is open.
- If you want true background web push later, add a service worker and a push provider.
