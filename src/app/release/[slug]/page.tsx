import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowUpRight, CalendarDays, ExternalLink, Music2 } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Release } from "@/lib/releases/schema";

export const instant = false;

type PageProps = { params: Promise<{ slug: string }> };

async function getPublicRelease(slug: string): Promise<Release | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("releases")
    .select("id,title,slug,artist,studio,release_type,status,visibility,description,release_date,artwork_url,video_url,audio_url,credits,social_links,marketing_content,created_at,updated_at")
    .eq("slug", slug)
    .eq("status", "published")
    .eq("visibility", "public")
    .maybeSingle();

  if (error) {
    console.error("Public release lookup failed:", error);
    return null;
  }
  return data as Release | null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const release = await getPublicRelease(slug);
  if (!release) return { title: "Release not found" };
  return {
    title: `${release.title} — ${release.artist}`,
    description: release.description?.slice(0, 160) || `${release.title} by ${release.artist}. A release page by STUDIOFLOW.`,
    openGraph: {
      title: `${release.title} — ${release.artist}`,
      description: release.description?.slice(0, 200) || `${release.title} by ${release.artist}`,
      images: release.artwork_url ? [release.artwork_url] : [],
      type: "website",
    },
  };
}

function formatDate(date: string | null | undefined) {
  if (!date) return null;
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function releaseTypeLabel(type: Release["release_type"]) {
  return { music: "Music", music_video: "Music video", short_film: "Short film" }[type];
}

function getMediaEmbed(url: string) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1);
      return id ? { src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`, title: "YouTube player" } : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      const id = parsed.searchParams.get("v") || parsed.pathname.match(/\/embed\/([^/]+)/)?.[1];
      return id ? { src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`, title: "YouTube player" } : null;
    }
    if (host === "vimeo.com") {
      const id = parsed.pathname.split("/").filter(Boolean).at(-1);
      return id && /^\d+$/.test(id) ? { src: `https://player.vimeo.com/video/${id}`, title: "Vimeo player" } : null;
    }
    if (host === "open.spotify.com") {
      const parts = parsed.pathname.split("/").filter(Boolean);
      return parts.length >= 2 ? { src: `https://open.spotify.com/embed/${parts[0]}/${parts[1]}`, title: "Spotify player" } : null;
    }
    if (host === "soundcloud.com") {
      return { src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23a58a61&auto_play=false`, title: "SoundCloud player" };
    }
    if (host === "bandcamp.com" || host.endsWith(".bandcamp.com")) {
      return null;
    }
    return null;
  } catch {
    return null;
  }
}

function MediaEmbed({ url, label }: { url: string; label: string }) {
  const embed = getMediaEmbed(url);
  return (
    <div className="border border-[#d8cebf] bg-[#eee8dc] p-4 md:p-5">
      <p className="eyebrow mb-3 text-[#8d7759]">{label}</p>
      {embed ? (
        <div className="aspect-video overflow-hidden bg-[#211b17]">
          <iframe src={embed.src} title={embed.title} className="h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy" />
        </div>
      ) : (
        <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-[#362b24] underline underline-offset-4">Open {label.toLowerCase()} <ExternalLink size={14} /></a>
      )}
    </div>
  );
}

export default async function PublicReleasePage({ params }: PageProps) {
  await connection();
  const { slug } = await params;
  const release = await getPublicRelease(slug);
  if (!release) notFound();

  const credits = (release.credits ?? []).map((item) => ({ role: String(item.role ?? ""), name: String(item.name ?? "") })).filter((item) => item.role || item.name);
  const socialLinks = (release.social_links ?? []).map((item) => ({ platform: String(item.platform ?? ""), url: String(item.url ?? "") })).filter((item) => item.platform && /^https?:\/\//i.test(item.url));
  const dateLabel = formatDate(release.release_date);

  return (
    <main className="min-h-screen bg-[#f5f1e8] text-[#211b17]">
      <header className="border-b border-[#d8cebf]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
          <Link href="/" className="display-font text-xl tracking-wide">studioflow</Link>
          <span className="eyebrow text-[#82786d]">A creative release</span>
        </div>
      </header>
      <article className="mx-auto max-w-6xl px-5 pb-16 pt-8 md:px-8 md:pt-14">
        <div className="grid gap-9 md:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)] md:items-center md:gap-14">
          <div className="overflow-hidden bg-[#eae2d4]">
            {release.artwork_url ? (
              // Remote artwork URLs are supplied by the release owner.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={release.artwork_url} alt={`${release.title} artwork`} className="aspect-square w-full object-cover" />
            ) : <div className="flex aspect-square items-center justify-center"><Music2 size={64} strokeWidth={0.8} className="text-[#a58a61]" /></div>}
          </div>
          <div className="py-3 md:py-8">
            <p className="eyebrow text-[#a58a61]">{releaseTypeLabel(release.release_type)} / Official release page</p>
            <h1 className="display-font mt-5 text-5xl leading-[1.02] tracking-tight md:text-7xl">{release.title}</h1>
            <p className="mt-5 text-lg text-[#746a60]">{release.artist}{release.studio ? <span> <span className="text-[#c7b99f]">/</span> {release.studio}</span> : null}</p>
            {dateLabel && <p className="mt-5 inline-flex items-center gap-2 text-xs text-[#82786d]"><CalendarDays size={14} /> {dateLabel}</p>}
            {release.description && <p className="mt-8 max-w-xl whitespace-pre-line text-sm leading-8 text-[#655b52]">{release.description}</p>}
            {socialLinks.length > 0 && <div className="mt-8 flex flex-wrap gap-3">{socialLinks.map((link, index) => <a key={`${link.platform}-${index}`} href={link.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-[#c7b99f] px-4 py-3 text-xs text-[#362b24] transition hover:border-[#8d7759]">{link.platform} <ArrowUpRight size={13} /></a>)}</div>}
          </div>
        </div>

        {(release.video_url || release.audio_url) && <section className="mt-16 border-t border-[#d8cebf] pt-9"><p className="eyebrow text-[#a58a61]">Listen / Watch</p><h2 className="display-font mt-2 text-3xl">Experience the release.</h2><div className="mt-6 grid gap-5 md:grid-cols-2">{release.video_url && <MediaEmbed url={release.video_url} label="Watch" />}{release.audio_url && <MediaEmbed url={release.audio_url} label="Listen" />}</div></section>}

        {credits.length > 0 && <section className="mt-16 border-t border-[#d8cebf] pt-9"><p className="eyebrow text-[#a58a61]">The people behind it</p><h2 className="display-font mt-2 text-3xl">Credits.</h2><dl className="mt-6 grid gap-x-10 sm:grid-cols-2">{credits.map((credit, index) => <div key={`${credit.role}-${credit.name}-${index}`} className="flex justify-between gap-4 border-b border-[#d8cebf] py-4"><dt className="text-xs text-[#82786d]">{credit.role || "Contributor"}</dt><dd className="text-right text-sm text-[#362b24]">{credit.name}</dd></div>)}</dl></section>}
      </article>
      <footer className="border-t border-[#d8cebf] bg-[#eee8dc]"><div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-7 text-[10px] tracking-[0.12em] text-[#82786d] sm:flex-row sm:items-center sm:justify-between md:px-8"><span>SHARED VIA STUDIOFLOW</span><span>MADE FOR THE CREATIVE PROCESS.</span></div></footer>
    </main>
  );
}
