# STUDIOFLOW

**From creative idea to published release.**

STUDIOFLOW is a creative operations workspace designed to help independent music labels, film production studios, creative directors, and content teams manage releases, develop marketing ideas, and publish professional release pages from one place.

## Live Application

**Production:** https://studioflow-moon-dev.vercel.app/

## Overview

STUDIOFLOW brings three essential creative workflows into one integrated workspace:

- **Release Manager** — Organize releases, manage artwork, metadata, credits, schedules, and production status.
- **AI Idea Machine** — Generate creative campaign concepts, YouTube titles and descriptions, SEO keywords, hashtags, thumbnail concepts, and social captions using Google Gemini.
- **Release Publisher** — Publish public-facing release pages with artwork, descriptions, media, credits, and social links.

The goal is to simplify the journey from an initial creative idea to a professionally presented release.

## Demo Login Credentials

You can use the following test account to explore the STUDIOFLOW workspace:

| Field    | Credentials      |
| -------- | ---------------- |
| Email    | `test@email.com` |
| Password | `test@123`       |

**Note:** These credentials are provided for testing and demonstration purposes only. Do not use this account for sensitive information or real production data.

## Features

### 1. Release Manager

- Create, edit, duplicate, and delete releases.
- Manage music, music video, and short film projects.
- Store artist, studio, description, release date, and artwork details.
- Add audio and video URLs.
- Manage credits and social links.
- Track release status:
  - Planning
  - In Production
  - Ready
  - Published
- Set release visibility to private or public.
- Search, filter, and sort the release library.

### 2. AI Idea Machine

- Generate campaign ideas using Google Gemini.
- Create YouTube title suggestions.
- Generate SEO-friendly descriptions.
- Generate keywords and hashtags.
- Develop thumbnail concepts.
- Create social media captions.
- Customize tone, target audience, and creative direction.
- Copy individual generated assets.
- Save generated marketing content to existing releases.

AI requests are handled server-side to keep the Gemini API key out of the browser.

### 3. Release Publisher

- Publish public release pages.
- Generate shareable release URLs.
- Preview published releases.
- Display release artwork and metadata.
- Present descriptions, media embeds, credits, and social links.
- Control public visibility.
- Restrict public access to releases marked both **Published** and **Public**.

## Technology Stack

| Area           | Technology                    |
| -------------- | ----------------------------- |
| Framework      | Next.js 16                    |
| Frontend       | React 19                      |
| Language       | TypeScript                    |
| Styling        | Tailwind CSS v4               |
| Icons          | Lucide React                  |
| Database       | Supabase                      |
| Authentication | Supabase Auth                 |
| Backend        | Next.js App Router API routes |
| Validation     | Zod                           |
| AI Integration | Google Gemini API             |
| Deployment     | Vercel                        |

## Getting Started

### Requirements

- Node.js 20 or later
- npm
- A Supabase project
- A Google Gemini API key

### Installation

Clone the repository:

```bash
git clone https://github.com/lalman-dev/studioflow
cd studioflow
```

Install dependencies:

```bash
npm install
```

Create your local environment file:

```bash
cp .env.example .env.local
```

Configure the environment variables.

## Environment Variables

Add the following variables to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-publishable-key
GEMINI_API_KEY=your-gemini-api-key
```

### Supabase

Configure your Supabase project URL and publishable key.

The application uses Supabase for:

- User authentication.
- Persistent release storage.
- Release ownership and access control.
- Row Level Security policies.

Ensure the releases table and its required columns and RLS policies are configured before running the application.

Public visitors should only be able to read releases that are both published and publicly visible. Anonymous write access should remain disabled.

### Google Gemini

Create a Gemini API key through Google AI Studio and configure it as `GEMINI_API_KEY`.

Keep this variable server-side. Never expose it through a `NEXT_PUBLIC_` environment variable or commit it to Git.

## Running Locally

Start the development server:

```bash
npm run dev
```

Open:

http://localhost:3000

## Available Scripts

| Command             | Description                  |
| ------------------- | ---------------------------- |
| `npm run dev`       | Start the development server |
| `npm run build`     | Create a production build    |
| `npm run start`     | Start the production server  |
| `npm run lint`      | Run ESLint                   |
| `npm run typecheck` | Run TypeScript checks        |

## Project Structure

```text
studioflow/
├── public/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── ideas/
│   │   │   └── releases/
│   │   ├── dashboard/
│   │   ├── login/
│   │   └── release/
│   ├── components/
│   │   ├── publishing/
│   │   ├── releases/
│   │   └── workspace/
│   ├── hooks/
│   ├── lib/
│   └── proxy.ts
├── .env.example
├── package.json
└── README.md
```

## Deployment

STUDIOFLOW is deployed using Vercel.

**Production URL:** https://studioflow-moon-dev.vercel.app/

### Deploying Your Own Instance

1. Push the project to a Git repository.
2. Import the repository into Vercel.
3. Configure the required environment variables in Vercel Project Settings.
4. Deploy the application.
5. Verify Supabase authentication, release retrieval, AI generation, and public release pages.

Remember to configure the production environment variables separately from your local `.env.local` file.

## Quality Checks

Before deploying, run:

```bash
npm run lint
npm run typecheck
npm run build
```

All three checks should complete successfully.

## Design Direction

STUDIOFLOW follows a **Modern Heritage Luxury** visual direction.

The interface combines:

- Warm ivory and cream surfaces.
- Espresso and walnut tones.
- Muted brass and khaki accents.
- Editorial serif typography.
- Clean sans-serif interface typography.
- Restrained borders and spacious layouts.
- Cinematic artwork presentation.

The design aims to feel like a refined creative studio rather than a generic SaaS dashboard.

## Project Status

STUDIOFLOW is deployed and undergoing final production validation.

Current product modules:

- Release Manager
- AI Idea Machine
- Release Publisher

## License

All rights reserved unless otherwise specified.

---

**STUDIOFLOW — From creative idea to published release.**
