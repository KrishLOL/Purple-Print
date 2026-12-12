# Purpleprint

**Course and professor reviews for Western University's Faculty of Engineering.**

[purpleprint.engineering](https://purpleprint.engineering)

![Purpleprint homepage](docs/screenshots/home.png)

Purpleprint helps Western Engineering students choose courses: anonymous reviews from students who
took them, a term-by-term map of every discipline's degree, and a graph of how prerequisites
connect. Only verified `@uwo.ca` students can post, and every review shows a discipline and
graduation year, never a name.

Independent student project, not affiliated with Western University.

## Features

- **Course and professor pages.** Ratings for usefulness, difficulty, workload and grades, with
  small samples smoothed by a Bayesian average so a single 5-star review can't top the rankings.
- **Browse and compare.** All 307 courses and 74 professors, filtered by discipline, year, term and
  review count. Filters live in the URL, so a filtered view can be shared and survives
  back/forward navigation. The list is virtualized so it stays fast.
- **Degree roadmap.** Each discipline's official progression laid out term by term, elective slots
  included, with overlays for the AISE and Biomedical double degrees.
- **Prerequisite paths.** A dependency graph parsed from the academic calendar's free-text
  prerequisites. Only links that resolve to a real course in the catalog are drawn.
- **Verified, anonymous reviews.** Passwordless sign-in with a one-time email code, limited to
  `@uwo.ca` addresses. Reviews show only a self-declared discipline and class year.
- **Moderation.** Reviews are screened for profanity and personal allegations before they publish.
  Students can report reviews, and moderators work through a queue with a full action log.
  Rate limits are stored in Postgres, so they hold across serverless instances.
- **Yearly data refresh.** Every July, a job checks every course against the academic calendar
  and every professor against the department rosters, then opens a pull request with whatever
  changed. Merging it updates the live database.
- **Details.** Dark and light themes, per-page Open Graph images, JSON-LD, sitemap, and Sentry
  error monitoring.

## Screenshots

<table>
  <tr>
    <td><img src="docs/screenshots/course.png" alt="Course page with rating dials and workload and grade distributions"></td>
    <td><img src="docs/screenshots/roadmap.png" alt="Term-by-term degree roadmap for Software Engineering"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/browse.png" alt="Browse page with filters and a sortable course table"></td>
    <td><img src="docs/screenshots/paths.png" alt="Prerequisite graph for Chemical Engineering"></td>
  </tr>
</table>

<p align="center"><img src="docs/screenshots/mobile-course.png" alt="Course page on a phone" width="300"></p>

<sub>Screenshots are from a local build seeded with sample reviews.</sub>

## Stack

Next.js 16 (App Router, React 19, strict TypeScript) · Tailwind CSS v4 · PostgreSQL with Prisma 7 ·
Auth.js · Zod · Vitest and Playwright · Sentry · deployed on Vercel with Neon Postgres.

## How it works

| Area | Where |
| --- | --- |
| Rating aggregation and Bayesian smoothing | `lib/ratings.ts` |
| Prerequisite parsing into a course graph | `lib/prereq-graph.ts` |
| Review screening (profanity, allegations, wrong-professor checks) | `lib/moderation.ts` |
| Postgres-backed rate limiting | `lib/rate-limit.ts` |
| Browse filters, sorting and URL state | `lib/browse/`, `components/browse/` |
| `@uwo.ca` sign-in gate | `auth.ts` |
| Course catalog, professors and degree progressions | `prisma/seed-data/` |
| Yearly check against official sources | `scripts/sync-official-data.ts`, `lib/official-data/` |

Course data comes from Western's academic calendar and professor data from official department
rosters. No reviews are scraped. Every review on the site was written on the site.

### Keeping the data current

Course titles, prerequisites and faculty titles change from year to year. `pnpm sync:data` fetches
each calendar subject page and faculty roster, compares them with `prisma/seed-data/`, and prints
a report; `--write` also edits the seed files in place, changing only the values that differ.
Some things are reported for a person to decide rather than applied: a course that left the
calendar (it may have reviews), new engineering courses (they need a discipline and description),
and professor removals when a roster failed to load or too many would go at once.

It runs on its own:

1. On the 1st of each month a Vercel cron calls `/api/cron/sync-official-data`. In July it starts
   the `Sync official data` workflow. Other months it only re-enables the workflow, since GitHub
   pauses scheduled workflows on quiet repositories.
2. The workflow runs the sync and opens (or updates) a pull request with the report as its
   description. A July schedule in the workflow itself is a backup.
3. Merging the pull request triggers `Seed production`, which reseeds the live database.

Setup: the repository secret `PRODUCTION_DATABASE_URL`, "Allow GitHub Actions to create and
approve pull requests" under Settings > Actions > General, and the Vercel environment variables
`CRON_SECRET` and `GITHUB_DISPATCH_TOKEN` (a fine-grained token for this repository with
Actions: read and write).

## Running locally

Requires Node 20+, pnpm and a Postgres database.

```bash
pnpm install
cp .env.example .env   # fill in DATABASE_URL and the auth settings
pnpm db:push           # create the schema
pnpm db:seed           # load disciplines, courses, professors and degree progressions
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The design system is at `/styleguide`. To
add sample reviews for local development, seed with `SEED_FAKE_REVIEWS=true pnpm db:seed`.

### Database

Any reachable Postgres works. The project develops against a free [Neon](https://neon.tech)
branch: use the direct (non-pooled) connection string with `sslmode=require`. Neon reads can lag
a just-committed write by a second or two. The app never reads back its own write in the same
request, but test helpers that do should poll (see `tests/e2e/report-review.spec.ts`).

To run Postgres locally instead, `docker compose up -d` and set
`DATABASE_URL=postgresql://weu:weu@localhost:5432/purpleprint?schema=public`.

### Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` / `build` / `start` | Next.js |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest unit tests (the rate-limit tests need a database) |
| `pnpm test:e2e` | Playwright end-to-end tests (starts `pnpm dev` if it isn't running) |
| `pnpm db:push` | Push `prisma/schema.prisma` to the database |
| `pnpm db:seed` | Run `prisma/seed.ts` |
| `pnpm db:reset` | Force-reset the schema and reseed |
| `pnpm db:studio` | Prisma Studio |
| `pnpm sync:data` | Check seed data against official sources (`--write` to apply) |

### Notes

- Prisma 7 requires a driver adapter (`@prisma/adapter-pg`, see `lib/db.ts`).
- The generated Prisma client is written to `app/generated/prisma`. It's gitignored, rebuilt on
  install, and shouldn't be edited by hand.
- Design tokens are CSS custom properties in `app/globals.css`, mapped into Tailwind with
  `@theme inline`. Dark is the default theme. Light is set with `data-theme="light"` on `<html>`.

## License

[MIT](LICENSE)
