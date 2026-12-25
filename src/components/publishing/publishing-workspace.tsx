"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Globe2,
  LockKeyhole,
  LoaderCircle,
  Music2,
  RefreshCw,
} from "lucide-react";
import { useReleases } from "@/hooks/use-releases";
import type { Release } from "@/lib/releases/schema";
import WorkspaceNavigation from "@/components/workspace/workspace-navigation";

function releaseTypeLabel(type: Release["release_type"]) {
  return { music: "Music", music_video: "Music video", short_film: "Short film" }[type];
}

export default function PublishingWorkspace() {
  const { releases, loading, error, refresh } = useReleases();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const published = useMemo(
    () => releases.filter((release) => release.status === "published" && release.visibility === "public"),
    [releases],
  );
  const drafts = useMemo(
    () => releases.filter((release) => !(release.status === "published" && release.visibility === "public")),
    [releases],
  );

  async function updatePublication(release: Release, makePublic: boolean) {
    if (makePublic && !window.confirm(`Publish “${release.title}”? Anyone with its link will be able to view this release page.`)) return;
    setBusyId(release.id);
    setActionError("");
    setNotice("");

    try {
      const response = await fetch(`/api/releases/${release.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          makePublic
            ? { status: "published", visibility: "public" }
            : { visibility: "private" },
        ),
      });
      const result: { success: boolean; message?: string } = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update publishing settings.");
      }
      setNotice(makePublic ? `“${release.title}” is now public.` : `“${release.title}” is now private.`);
      await refresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to update publishing settings.");
    } finally {
      setBusyId(null);
    }
  }

  async function copyLink(release: Release) {
    const url = `${window.location.origin}/release/${encodeURIComponent(release.slug)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(release.id);
      window.setTimeout(() => setCopiedId((current) => current === release.id ? null : current), 1800);
    } catch {
      setActionError("Clipboard access is unavailable. Open the release page and copy its URL from your browser.");
    }
  }

  function ReleaseRow({ release, isPublic }: { release: Release; isPublic: boolean }) {
    const busy = busyId === release.id;
    return (
      <article className="grid gap-4 border-b border-[#d8cebf] py-5 sm:grid-cols-[76px_minmax(0,1fr)_auto] sm:items-center">
        <div className="flex h-[76px] w-[76px] items-center justify-center overflow-hidden bg-[#eae2d4]">
          {release.artwork_url ? (
            // Remote artwork URLs are user-managed release assets.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={release.artwork_url} alt={`${release.title} artwork`} className="h-full w-full object-cover" />
          ) : <Music2 size={25} className="text-[#a58a61]" strokeWidth={1.2} />}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="display-font truncate text-xl text-[#211b17]">{release.title}</h3>
            <span className={`inline-flex items-center gap-1 px-2 py-1 text-[9px] uppercase tracking-[0.12em] ${isPublic ? "bg-[#e2e8dc] text-[#53694b]" : "bg-[#eae2d4] text-[#82786d]"}`}>
              {isPublic ? <Globe2 size={11} /> : <LockKeyhole size={11} />}
              {isPublic ? "Live" : "Private"}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#82786d]">{release.artist} · {releaseTypeLabel(release.release_type)}</p>
          <p className="mt-2 truncate text-[11px] text-[#a09689]">/release/{release.slug}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {isPublic ? (
            <>
              <button type="button" onClick={() => void copyLink(release)} className="inline-flex items-center gap-2 border border-[#d8cebf] px-3 py-2.5 text-xs text-[#362b24] transition hover:border-[#a58a61]">
                {copiedId === release.id ? <Check size={14} /> : <Copy size={14} />}
                {copiedId === release.id ? "Copied" : "Copy link"}
              </button>
              <Link href={`/release/${encodeURIComponent(release.slug)}`} target="_blank" className="inline-flex items-center gap-2 bg-[#211b17] px-3 py-2.5 text-xs text-[#f5f1e8] transition hover:bg-[#49382c]">
                View page <ExternalLink size={13} />
              </Link>
              <button type="button" disabled={busy} onClick={() => void updatePublication(release, false)} className="px-2 py-2.5 text-xs text-[#82786d] underline underline-offset-4 hover:text-[#211b17] disabled:opacity-50">
                {busy ? "Updating…" : "Make private"}
              </button>
            </>
          ) : (
            <button type="button" disabled={busy} onClick={() => void updatePublication(release, true)} className="inline-flex items-center gap-2 bg-[#211b17] px-4 py-3 text-xs text-[#f5f1e8] transition hover:bg-[#49382c] disabled:opacity-50">
              {busy ? <LoaderCircle size={14} className="animate-spin" /> : <Globe2 size={14} />}
              {busy ? "Publishing…" : "Publish page"}
            </button>
          )}
        </div>
      </article>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1e8] md:flex">
      <WorkspaceNavigation />
      <section className="min-w-0 flex-1 px-5 py-7 md:px-10 md:py-9 lg:px-14">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8cebf] pb-6">
          <div>
            <p className="eyebrow text-[#a58a61]">Workspace / Publishing</p>
            <h1 className="display-font mt-3 text-4xl tracking-tight text-[#211b17] md:text-5xl">Release Publisher</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#82786d]">Give each finished project a considered public home. Publish a page when it is ready, then share its direct link.</p>
          </div>
          <button type="button" onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 border border-[#d8cebf] px-3 py-2.5 text-xs text-[#82786d] hover:text-[#211b17] disabled:opacity-50">
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </header>

        <div className="mt-7 grid grid-cols-2 gap-px border border-[#d8cebf] bg-[#d8cebf] sm:max-w-md">
          <div className="bg-[#f5f1e8] p-4"><p className="eyebrow text-[#82786d]">Public pages</p><p className="display-font mt-2 text-3xl text-[#211b17]">{loading ? "—" : published.length.toString().padStart(2, "0")}</p></div>
          <div className="bg-[#f5f1e8] p-4"><p className="eyebrow text-[#82786d]">Private projects</p><p className="display-font mt-2 text-3xl text-[#211b17]">{loading ? "—" : drafts.length.toString().padStart(2, "0")}</p></div>
        </div>

        {notice && <p role="status" className="mt-5 border border-[#cbd6c3] bg-[#e8eee3] px-4 py-3 text-xs text-[#53694b]">{notice}</p>}
        {actionError && <p role="alert" className="mt-5 border border-[#dfc9bf] bg-[#f3e8e2] px-4 py-3 text-xs text-[#8a4938]">{actionError}</p>}
        {loading ? <p className="py-12 text-sm text-[#82786d]">Loading your release library…</p> : error ? (
          <div className="mt-8 border border-[#d8cebf] bg-[#eee8dc] p-6"><p className="display-font text-xl text-[#211b17]">Your releases could not be loaded.</p><p className="mt-2 text-sm text-[#82786d]">{error}</p></div>
        ) : (
          <>
            <section className="mt-10">
              <div className="flex items-end justify-between border-b border-[#d8cebf] pb-3"><div><p className="eyebrow text-[#8d7759]">Ready to share</p><h2 className="display-font mt-2 text-2xl text-[#211b17]">Public release pages</h2></div></div>
              {published.length ? published.map((release) => <ReleaseRow key={release.id} release={release} isPublic />) : <div className="border-b border-[#d8cebf] py-9"><p className="display-font text-xl text-[#211b17]">Your public stage is waiting.</p><p className="mt-2 max-w-lg text-sm leading-6 text-[#82786d]">Publish a release below to create its shareable page. Only projects marked Published and Public appear here.</p></div>}
            </section>
            <section className="mt-12">
              <div className="border-b border-[#d8cebf] pb-3"><p className="eyebrow text-[#8d7759]">Your library</p><h2 className="display-font mt-2 text-2xl text-[#211b17]">Private projects</h2><p className="mt-2 text-xs text-[#82786d]">Publishing a project makes its release page visible to anyone with the link.</p></div>
              {drafts.length ? drafts.map((release) => <ReleaseRow key={release.id} release={release} isPublic={false} />) : <p className="py-8 text-sm text-[#82786d]">All your projects currently have public pages.</p>}
            </section>
          </>
        )}
        <footer className="mt-16 border-t border-[#d8cebf] py-5 text-[10px] tracking-wider text-[#82786d]">STUDIOFLOW © 2026 — MADE FOR THE CREATIVE PROCESS.</footer>
      </section>
    </main>
  );
}
