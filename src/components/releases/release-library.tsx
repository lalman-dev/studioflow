"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowDownUp,
  Copy,
  Disc3,
  Filter,
  LoaderCircle,
  Music2,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import WorkspaceNavigation from "@/components/workspace/workspace-navigation";
import ReleaseForm from "@/components/releases/release-form";
import ReleaseEditor from "@/components/releases/release-editor";
import { useReleases } from "@/hooks/use-releases";
import type { Release, ReleaseInput } from "@/lib/releases/schema";

type StatusFilter = "all" | Release["status"];
type TypeFilter = "all" | Release["release_type"];
type SortMode = "updated" | "title" | "date";

const statusMeta: Record<Release["status"], { label: string; tone: string }> = {
  planning: { label: "Planning", tone: "bg-[#eae2d4] text-[#756b60]" },
  in_production: {
    label: "In production",
    tone: "bg-[#eee5d2] text-[#8d7759]",
  },
  ready: { label: "Ready", tone: "bg-[#e2e8dc] text-[#53694b]" },
  published: { label: "Published", tone: "bg-[#dfe7e7] text-[#496465]" },
};

function formatDate(value: string | null) {
  if (!value) return "Date not set";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Date not set";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function Artwork({ release }: { release: Release }) {
  return (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden bg-[#eae2d4] sm:h-[76px] sm:w-[76px]">
      {release.artwork_url ? (
        <Image
          src={release.artwork_url}
          alt={`${release.title} artwork`}
          width={76}
          height={76}
          unoptimized
          className="h-full w-full object-cover"
        />
      ) : (
        <Music2 size={24} strokeWidth={1.2} className="text-[#a58a61]" />
      )}
    </div>
  );
}

export default function ReleaseLibrary() {
  const { releases, loading, error, refresh } = useReleases();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [type, setType] = useState<TypeFilter>("all");
  const [sort, setSort] = useState<SortMode>("updated");
  const [showCreate, setShowCreate] = useState(false);
  const [selected, setSelected] = useState<Release | null>(null);
  const [actionError, setActionError] = useState("");
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  useEffect(() => {
    if (showCreate || selected) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [showCreate, selected]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const result = releases.filter((release) => {
      const matchesQuery =
        !needle ||
        [
          release.title,
          release.artist,
          release.studio ?? "",
          release.slug,
        ].some((value) => value.toLowerCase().includes(needle));
      return (
        matchesQuery &&
        (status === "all" || release.status === status) &&
        (type === "all" || release.release_type === type)
      );
    });

    return result.sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "date")
        return (a.release_date ?? "9999").localeCompare(
          b.release_date ?? "9999",
        );
      return b.updated_at.localeCompare(a.updated_at);
    });
  }, [releases, query, status, type, sort]);

  async function duplicateRelease(release: Release) {
    setDuplicatingId(release.id);
    setActionError("");
    const suffix = Date.now().toString(36);
    const payload: ReleaseInput = {
      title: `${release.title} (Copy)`,
      slug: `${release.slug}-copy-${suffix}`.slice(0, 140),
      artist: release.artist,
      studio: release.studio,
      release_type: release.release_type,
      status: "planning",
      visibility: "private",
      description: release.description,
      release_date: null,
      artwork_url: release.artwork_url,
      video_url: release.video_url,
      audio_url: release.audio_url,
      credits: release.credits ?? [],
      social_links: release.social_links ?? [],
      marketing_content: release.marketing_content ?? {},
    };

    try {
      const response = await fetch("/api/releases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result: { success: boolean; data?: Release; message?: string } =
        await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message ?? "Unable to duplicate release.");
      await refresh();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Unable to duplicate release.",
      );
    } finally {
      setDuplicatingId(null);
    }
  }

  function handleCreated() {
    setShowCreate(false);
    void refresh();
  }

  function handleUpdated(updated: Release) {
    setSelected(updated);
    void refresh();
  }

  function handleDeleted() {
    setSelected(null);
    void refresh();
  }

  if (showCreate) {
    return (
      <div className="min-h-screen bg-[#f5f1e8] md:flex">
        <WorkspaceNavigation />
        <ReleaseForm
          onCancel={() => setShowCreate(false)}
          onCreated={handleCreated}
        />
      </div>
    );
  }

  if (selected) {
    return (
      <div className="min-h-screen bg-[#f5f1e8] md:flex">
        <WorkspaceNavigation />
        <ReleaseEditor
          key={selected.id}
          release={selected}
          onCancel={() => setSelected(null)}
          onUpdated={handleUpdated}
          onDeleted={handleDeleted}
        />
      </div>
    );
  }

  const countLabel = `${filtered.length} ${filtered.length === 1 ? "release" : "releases"}`;

  return (
    <main className="min-h-screen bg-[#f5f1e8] md:flex">
      <WorkspaceNavigation />
      <section className="min-w-0 flex-1 px-5 py-6 md:px-9 md:py-9 lg:px-12">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d8cebf] pb-5">
          <div>
            <p className="eyebrow text-[#82786d]">STUDIOFLOW workspace</p>
            <p className="mt-1 text-sm text-[#362b24]">
              The complete picture of everything in production.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="text-xs text-[#8d7759] hover:text-[#211b17]"
          >
            Back to overview
          </Link>
        </header>

        <div className="flex flex-col justify-between gap-5 py-8 sm:flex-row sm:items-end md:py-10">
          <div>
            <p className="eyebrow text-[#a58a61]">
              Creative operations / Releases
            </p>
            <h1 className="display-font mt-3 text-4xl tracking-tight text-[#211b17] md:text-5xl">
              Release library
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#82786d]">
              Every project, from its first outline to its final publication.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 bg-[#211b17] px-5 py-3 text-xs font-medium text-[#f5f1e8] transition hover:bg-[#49382c]"
          >
            <Plus size={15} /> New release
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              ["All releases", releases.length, "all"],
              [
                "Planning",
                releases.filter((r) => r.status === "planning").length,
                "planning",
              ],
              [
                "In production",
                releases.filter((r) => r.status === "in_production").length,
                "in_production",
              ],
              [
                "Published",
                releases.filter((r) => r.status === "published").length,
                "published",
              ],
            ] as const
          ).map(([label, value, key]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatus(key)}
              className={`border p-4 text-left transition ${status === key ? "border-[#a58a61] bg-[#eae2d4]" : "border-[#d8cebf] bg-[#f8f5ee] hover:border-[#a58a61]"}`}
            >
              <span className="block text-xs text-[#82786d]">{label}</span>
              <span className="display-font mt-2 block text-3xl tabular-nums text-[#211b17]">
                {value.toString().padStart(2, "0")}
              </span>
            </button>
          ))}
        </div>

        <div className="mb-5 flex flex-col gap-3 border border-[#d8cebf] bg-[#f8f5ee] p-3 md:flex-row">
          <label className="flex min-w-0 flex-1 items-center gap-3 px-2">
            <Search size={17} className="shrink-0 text-[#a58a61]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search titles, artists, studios or slugs..."
              className="w-full bg-transparent py-2 text-sm text-[#211b17] outline-none placeholder:text-[#a49a8e]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={15} className="text-[#82786d]" />
              </button>
            )}
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:w-auto">
            <label className="flex items-center gap-2 border border-[#d8cebf] px-3">
              <Filter size={13} className="text-[#a58a61]" />
              <select
                aria-label="Filter by status"
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as StatusFilter)
                }
                className="min-w-0 bg-transparent py-2.5 text-xs text-[#362b24] outline-none"
              >
                <option value="all">All statuses</option>
                <option value="planning">Planning</option>
                <option value="in_production">In production</option>
                <option value="ready">Ready</option>
                <option value="published">Published</option>
              </select>
            </label>
            <label className="flex items-center gap-2 border border-[#d8cebf] px-3">
              <Disc3 size={13} className="text-[#a58a61]" />
              <select
                aria-label="Filter by type"
                value={type}
                onChange={(event) => setType(event.target.value as TypeFilter)}
                className="min-w-0 bg-transparent py-2.5 text-xs text-[#362b24] outline-none"
              >
                <option value="all">All types</option>
                <option value="music">Music</option>
                <option value="music_video">Music video</option>
                <option value="short_film">Short film</option>
              </select>
            </label>
            <label className="col-span-2 flex items-center gap-2 border border-[#d8cebf] px-3 sm:col-span-1">
              <ArrowDownUp size={13} className="text-[#a58a61]" />
              <select
                aria-label="Sort releases"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortMode)}
                className="w-full bg-transparent py-2.5 text-xs text-[#362b24] outline-none"
              >
                <option value="updated">Recently updated</option>
                <option value="title">Title A–Z</option>
                <option value="date">Release date</option>
              </select>
            </label>
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mb-5 border border-[#d8b8a9] bg-[#f7ece7] px-4 py-3 text-sm text-[#8b4437]"
          >
            {actionError}
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="mb-5 border border-[#d8b8a9] bg-[#f7ece7] px-4 py-3 text-sm text-[#8b4437]"
          >
            {error}{" "}
            <button
              type="button"
              onClick={() => void refresh()}
              className="ml-2 underline"
            >
              Try again
            </button>
          </div>
        )}

        <section className="border border-[#d8cebf] bg-[#f8f5ee]">
          <div className="flex items-center justify-between border-b border-[#d8cebf] px-5 py-4">
            <div>
              <p className="eyebrow text-[#82786d]">Your catalogue</p>
              <p className="mt-1 text-xs text-[#a49a8e]">
                {loading ? "Loading releases..." : countLabel}
              </p>
            </div>
            <SlidersHorizontal size={17} className="text-[#a58a61]" />
          </div>

          {loading ? (
            <div className="flex min-h-56 items-center justify-center gap-3 text-sm text-[#82786d]">
              <LoaderCircle size={19} className="animate-spin text-[#a58a61]" />{" "}
              Loading your release library...
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Music2
                size={28}
                strokeWidth={1.2}
                className="mx-auto text-[#a58a61]"
              />
              <h2 className="display-font mt-4 text-2xl text-[#211b17]">
                {releases.length === 0
                  ? "Your next release starts here."
                  : "No releases match these filters."}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#82786d]">
                {releases.length === 0
                  ? "Create a project to begin organizing artwork, production details, credits and publishing."
                  : "Try a different search or clear one of the filters."}
              </p>
              {releases.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setShowCreate(true)}
                  className="mt-6 inline-flex items-center gap-2 bg-[#211b17] px-5 py-3 text-xs text-[#f5f1e8]"
                >
                  <Plus size={14} /> Create first release
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setStatus("all");
                    setType("all");
                  }}
                  className="mt-6 text-xs font-medium text-[#8d7759] underline underline-offset-4"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#d8cebf]">
              {filtered.map((release) => (
                <article
                  key={release.id}
                  className="flex flex-col gap-4 px-4 py-4 transition hover:bg-[#f3eee4] sm:flex-row sm:items-center sm:px-5"
                >
                  <button
                    type="button"
                    onClick={() => setSelected(release)}
                    className="flex min-w-0 flex-1 items-center gap-4 text-left"
                  >
                    <Artwork release={release} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-[#211b17]">
                        {release.title}
                      </span>
                      <span className="mt-1 block truncate text-xs text-[#82786d]">
                        {release.artist}
                        {release.studio ? ` · ${release.studio}` : ""}
                      </span>
                      <span className="mt-2 block text-[10px] uppercase tracking-wider text-[#a49a8e]">
                        {release.release_type.replaceAll("_", " ")} ·{" "}
                        {formatDate(release.release_date ?? null)}
                      </span>
                    </span>
                  </button>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span
                      className={`px-2.5 py-1.5 text-[10px] ${statusMeta[release.status].tone}`}
                    >
                      {statusMeta[release.status].label}
                    </span>
                    <button
                      type="button"
                      onClick={() => void duplicateRelease(release)}
                      disabled={duplicatingId === release.id}
                      className="inline-flex items-center gap-1.5 border border-[#d8cebf] px-3 py-2 text-[11px] text-[#6f655a] transition hover:border-[#a58a61] hover:text-[#211b17] disabled:opacity-50"
                      aria-label={`Duplicate ${release.title}`}
                    >
                      {duplicatingId === release.id ? (
                        <LoaderCircle size={13} className="animate-spin" />
                      ) : (
                        <Copy size={13} />
                      )}{" "}
                      <span className="hidden sm:inline">Duplicate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelected(release)}
                      className="px-2 py-2 text-xs font-medium text-[#8d7759] hover:text-[#211b17]"
                    >
                      Edit
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-10 border-t border-[#d8cebf] py-5 text-[10px] tracking-wider text-[#82786d]">
          STUDIOFLOW © 2026 — MADE FOR THE CREATIVE PROCESS.
        </footer>
      </section>
    </main>
  );
}
