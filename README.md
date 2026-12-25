# STUDIOFLOW

**From creative idea to published release.**

STUDIOFLOW is a creative operations workspace for independent music labels, production studios, creative directors, and content teams. It brings release planning, AI-assisted campaign development, and public release pages into one editorial workspace.

## Product areas

- **Overview** — a data-driven snapshot of release activity, production status, upcoming dates, and recently updated projects.
- **Release Manager** — create and maintain releases, organize artwork and media links, track production status, and manage release details.
- **Idea Machine** — generate release campaign concepts and marketing assets with Gemini. Generated content can be saved to a release.
- **Release Publisher** — prepare public release pages and share a direct URL. Public pages are intended for releases marked both `published` and `public`.

The public site is available at `/`. The authenticated workspace lives under `/dashboard`, with module routes for `/dashboard/releases`, `/dashboard/ideas`, and `/dashboard/publishing`. Public release pages use `/release/[slug]`.

## Technology

- Next.js 16 App Router and React 19
- TypeScript
- Tailwind CSS 4
- Supabase Auth, Postgres, and Row Level Security
- Gemini API for server-side AI generation
- Zod for request and release-data validation
- Lucide React icons

## Requirements

- Node.js 20 or newer
- npm
- A Supabase project
- A Gemini API key for Idea Machine generation

## Local setup

1. Clone the repository and enter the project directory.

   ```bash
   git clone <your-repository-url>
   cd studioflow
   ```

2. Install dependencies.

   ```bash
   npm install
   ```

3. Create your local environment file.

   ```bash
   cp .env.example .env.local
   ```

4. Set the environment variables in `.env.local`:

   | Variable | Description |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable/anonymous client key. |
   | `GEMINI_API_KEY` | Gemini API key used only by the server-side generation endpoint. |

   Do not commit `.env.local` or expose `GEMINI_API_KEY` in client-side code. The `NEXT_PUBLIC_` prefix is only for the Supabase values intended to be available to the browser.

5. Configure Supabase before signing in. The application expects a `public.releases` table with the release fields used by the app: `id`, `owner_id`, `title`, `slug`, `artist`, `studio`, `release_type`, `status`, `visibility`, `description`, `release_date`, `artwork_url`, `video_url`, `audio_url`, `credits`, `social_links`, `marketing_content`, `created_at`, and `updated_at`. Configure Supabase Auth for the workspace owner and enable Row Level Security. Authenticated owners should be able to manage only their own release rows. Anonymous visitors should only be able to read rows whose status is `published` and visibility is `public`; anonymous write access should not be granted.

   The application does not provide an open self-sign-up workflow. Create/authorize the workspace owner through your Supabase project.

6. Start the development server.

   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000).

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Next.js development server. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run TypeScript without emitting files. |
| `npm run build` | Create the production build. |
| `npm run start` | Serve the production build locally. |

Before deploying, run all three checks:

```bash
npm run lint
npm run typecheck
npm run build
```

## Supabase and access control

Supabase is the persistent source of truth for release data. The application uses server-side Supabase clients for protected operations and Supabase Auth to identify the workspace owner.

Review the following before production:

- Row Level Security is enabled on `public.releases`.
- Owner policies scope authenticated reads and writes to `owner_id = auth.uid()`.
- Anonymous access is read-only and limited to published, public releases.
- The `owner_id` column is populated from the authenticated user (for example, with an `auth.uid()` default where appropriate).
- No service-role key is exposed to the browser.

The public release route should not disclose private or unpublished projects. Test it in a signed-out/private browser session as well as testing an unpublished/private slug.

## AI generation

Idea Machine requests are handled by the server-side API route at `/api/ideas/generate`. Configure `GEMINI_API_KEY` in local development and in the deployment environment. Keep the key server-side; never rename it to a `NEXT_PUBLIC_` variable.

If generation fails, check the server logs and confirm that the key is configured in the environment where the Next.js server is running. Restart the development server after changing `.env.local`.

## Deployment on Vercel

1. Push the project to the Git provider connected to your Vercel account.
2. Import the repository into Vercel and use the standard Next.js framework settings.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `GEMINI_API_KEY` to the Vercel project's Environment Variables for the environments you intend to deploy.
4. Deploy and verify the build completes.
5. In Supabase Auth, configure the production site URL and allowed redirect URLs to match the deployed domain and login flow.
6. Test login, release creation/editing, AI generation, publishing, and public release access on the deployed site.
7. Confirm that private and unpublished release URLs are inaccessible while published/public release pages load without signing in.

Do not add secrets to source control. Environment variables must be configured separately for Preview and Production if both environments are used.

## Project structure

```text
src/
  app/
    api/                 API routes for releases, AI generation, and health checks
    dashboard/            Authenticated workspace routes
    login/                Sign-in page
    release/[slug]/       Public release page
  components/
    publishing/           Publishing workspace UI
    releases/             Release creation, editing, and library UI
    workspace/            Shared workspace navigation and overview UI
  hooks/                  Client-side data hooks
  lib/
    releases/             Release schemas and data services
    supabase/             Supabase browser/server clients
  proxy.ts                Session-aware request proxy
```

## Operational notes

- Release records are stored in Supabase; browser storage is not the release database.
- Public release visibility depends on both publication status and visibility settings.
- Artwork and media fields are URLs. Use stable, publicly reachable asset URLs for content intended to appear on public release pages.
- Keep dependencies and the lockfile in sync when changing packages.

## License

No license is specified in this repository. Add a `LICENSE` file before distributing the project under an open-source license.
