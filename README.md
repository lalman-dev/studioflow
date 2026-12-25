# STUDIOFLOW

**From creative idea to published release.**

A release workspace for music and film studios. Track a release, generate its marketing copy with AI, and publish a shareable page, without retyping the same details in three places.

**Live app:** https://studioflow-moon-dev.vercel.app/

## Try the demo

Sign in at `/login`:

| Email            | Password   |
| ---------------- | ---------- |
| `test@email.com` | `test@123` |

This is a shared account, so please don't delete the sample releases or enter private information.

A two-minute tour: create a release, generate ideas for it in the Idea Machine, save them, then mark it **Published** and **Public** and open its page.

## The problem

A release usually lives across a spreadsheet, a chat thread, an AI chat window and a hand-built landing page. STUDIOFLOW keeps one record per release and uses it everywhere.

## What it does

**Release tracker**

- Create, edit, duplicate and delete music, music video and short film releases.
- Track status (Planning, In Production, Ready, Published), with search, filters and sorting.
- See upcoming releases on the dashboard.

**Idea Machine**

- Generates a campaign angle, YouTube titles, a description, keywords, hashtags, thumbnail concepts and social captions.
- Steer it with an objective, tone, audience and notes.
- Copy any item, or save the result to the release.

**Release pages**

- A public page at `/release/[slug]` with artwork, description, credits and links.
- Embeds YouTube, Vimeo, Spotify and SoundCloud. Other media links open in a new tab.
- Visible only when a release is both Published and Public.

## How it works

```text
Browser
  ├─ Next.js pages
  ├─ Supabase Auth (sign in)
  └─ API routes ──┬─ Supabase Postgres (releases)
                  └─ Google Gemini (ideas)
Public visitor ──── /release/[slug] ── Supabase (published + public only)
```

| Route                              | Purpose                  | Access    |
| ---------------------------------- | ------------------------ | --------- |
| `GET, POST /api/releases`          | List and create releases | Signed in |
| `PATCH, DELETE /api/releases/[id]` | Update and delete        | Signed in |
| `POST /api/ideas/generate`         | Generate campaign ideas  | Signed in |
| `/release/[slug]`                  | Public release page      | Anyone    |

## Engineering decisions

- **The AI key stays on the server.** The browser sends a release ID, and the server loads the details and calls Gemini.
- **AI output is validated.** Responses are requested as JSON and checked with Zod before they reach the interface.
- **Temporary AI failures are retried.** Rate limits and server errors get up to three attempts with a short wait.
- **The prompt guards against invented facts.** It tells the model not to make up dates, platforms, links, credits or achievements. Review the output before publishing.
- **Input is validated on write.** Release data is checked with Zod in the API routes.

## Design

The look is warm and editorial: ivory surfaces, espresso text, brass accents and serif headlines. The aim is for it to feel like a creative studio rather than a generic dashboard, and for cover art to stand out on the public page. Layouts adapt from desktop to phone.

## Built with

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Supabase (Postgres and Auth), Google Gemini, Zod, Lucide and Vercel.

## Run it locally

You need Node.js 20.9 or later, a Supabase project and a Gemini API key.

```bash
git clone https://github.com/lalman-dev/studioflow
cd studioflow
npm install
cp .env.example .env.local   # then fill in your values
npm run dev
```

Open http://localhost:3000.

| Variable                        | Description                     |
| ------------------------------- | ------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Your Supabase project URL       |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable (anon) key |
| `GEMINI_API_KEY`                | Server only. Never commit it    |

### Database

Create a `releases` table with these columns:

`id`, `owner_id`, `title`, `slug`, `artist`, `studio`, `release_type`, `status`, `visibility`, `description`, `release_date`, `artwork_url`, `video_url`, `audio_url`, `credits` (JSON), `social_links` (JSON), `marketing_content` (JSON), `created_at`, `updated_at`

Enable Row Level Security so signed-in users can manage only their own rows, and visitors can read only releases that are published and public. Then add a user under Supabase Authentication.

### Scripts

`npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npm run typecheck`

## Known limitations

- The Idea Machine needs a saved release. It can't yet start from a typed topic.
- There is no per-user limit on AI generation.
- The database schema is not yet included as a migration.

## What's next

- Start the Idea Machine from a typed topic.
- A studio voice setting that follows the style of past titles.
- A YouTube-style preview to show where titles get cut off.
- Generation limits and a committed database migration.
