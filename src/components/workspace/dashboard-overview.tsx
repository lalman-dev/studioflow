"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Disc3,
  Layers3,
  LoaderCircle,
  Music2,
  Plus,
  RefreshCw,
  Sparkles,
  Clapperboard,
} from "lucide-react";
import { useMemo } from "react";
import type { LucideIcon } from "lucide-react";
import { useReleases } from "@/hooks/use-releases";
import WorkspaceNavigation from "@/components/workspace/workspace-navigation";
import type { Release } from "@/lib/releases/schema";

const statusMeta: Record<
  Release["status"],
  { label: string; tone: string; dot: string }
> = {
  planning: {
    label: "Planning",
    tone: "bg-[#eae2d4] text-[#756b60]",
    dot: "bg-[#a69b8d]",
  },
  in_production: {
    label: "In production",
    tone: "bg-[#eee5d2] text-[#8d7759]",
    dot: "bg-[#a58a61]",
  },
  ready: {
    label: "Ready",
    tone: "bg-[#e2e8dc] text-[#53694b]",
    dot: "bg-[#718568]",
  },
  published: {
    label: "Published",
    tone: "bg-[#dfe7e7] text-[#496465]",
    dot: "bg-[#648083]",
  },
};

function formatDate(value: string | null | undefined) {
  if (!value) return "Date not set";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "Date not set";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function ReleaseArtwork({ release }: { release: Release }) {
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden bg-[#eae2d4]">
      {release.artwork_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={release.artwork_url}
          alt=""
          className="h-full w-full object-cover"
        />
      ) : (
        <Music2 size={19} strokeWidth={1.2} className="text-[#a58a61]" />
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string;
  value: number;
  note: string;
  icon: LucideIcon;
}) {
  return (
    <article className="border border-[#d8cebf] bg-[#f8f5ee] p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-[#82786d]">{label}</p>
        <Icon size={17} strokeWidth={1.5} className="text-[#a58a61]" />
      </div>
      <p className="display-font mt-5 text-4xl tabular-nums text-[#211b17]">
        {value.toString().padStart(2, "0")}
      </p>
      <p className="mt-2 text-[11px] text-[#82786d]">{note}</p>
    </article>
  );
}

export default function DashboardOverview() {
  const { releases, loading, error, refresh } = useReleases();

  const metrics = useMemo(
    () => ({
      total: releases.length,
      planning: releases.filter((release) => release.status === "planning").length,
      inProduction: releases.filter(
        (release) => release.status === "in_production",
      ).length,
      ready: releases.filter((release) => release.status === "ready").length,
      published: releases.filter((release) => release.status === "published").length,
    }),
    [releases],
  );

  const upcoming = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return releases
      .filter((release) => {
        if (!release.release_date) return false;
        const date = new Date(`${release.release_date}T12:00:00`);
        return !Number.isNaN(date.getTime()) && date >= today;
      })
      .sort((a, b) => (a.release_date ?? "").localeCompare(b.release_date ?? ""))
      .slice(0, 4);
  }, [releases]);

  const recent = useMemo(
    () =>
      [...releases]
        .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
        .slice(0, 5),
    [releases],
  );

  const pipeline = [
    { label: "Planning", value: metrics.planning, color: "bg-[#a69b8d]" },
    {
      label: "In production",
      value: metrics.inProduction,
      color: "bg-[#a58a61]",
    },
    { label: "Ready", value: metrics.ready, color: "bg-[#718568]" },
    { label: "Published", value: metrics.published, color: "bg-[#648083]" },
  ];

  return (
    <main className="min-h-screen bg-[#f5f1e8] md:flex">
      <WorkspaceNavigation />

      <section className="min-w-0 flex-1 px-5 py-6 md:px-9 md:py-9 lg:px-12">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d8cebf] pb-5">
          <div>
            <p className="eyebrow text-[#82786d]">STUDIOFLOW workspace</p>
            <p className="mt-1 text-sm text-[#362b24]">
              Creative control, from idea to release.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            className="inline-flex items-center gap-2 border border-[#d8cebf] px-3 py-2 text-xs text-[#6f655a] transition hover:border-[#a58a61] hover:text-[#211b17] disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            Refresh data
          </button>
        </header>

        <div className="flex flex-col justify-between gap-5 py-8 sm:flex-row sm:items-end md:py-10">
          <div>
            <p className="eyebrow text-[#a58a61]">Creative operations / Overview</p>
            <h1 className="display-font mt-3 text-4xl leading-tight tracking-tight text-[#211b17] md:text-5xl">
              Your studio, <span className="italic text-[#8d7759]">in motion.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#82786d]">
              A clear view of every project moving from its first idea to its
              published release.
            </p>
          </div>
          <Link
            href="/dashboard/releases"
            className="inline-flex shrink-0 items-center justify-center gap-2 bg-[#211b17] px-5 py-3 text-xs font-medium text-[#f5f1e8] transition hover:bg-[#49382c]"
          >
            <Plus size={15} /> New release
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-col gap-3 border border-[#d8b8a9] bg-[#f7ece7] p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm text-[#8b4437]">{error}</p>
            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#8b4437]"
            >
              <RefreshCw size={13} /> Try again
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard
            label="Total releases"
            value={metrics.total}
            note="Across your workspace"
            icon={Disc3}
          />
          <MetricCard
            label="In production"
            value={metrics.inProduction}
            note="Currently in progress"
            icon={Clock3}
          />
          <MetricCard
            label="Ready to publish"
            value={metrics.ready}
            note="Awaiting publication"
            icon={CheckCircle2}
          />
          <MetricCard
            label="Published"
            value={metrics.published}
            note="Publicly released"
            icon={Sparkles}
          />
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <section className="border border-[#d8cebf] bg-[#f8f5ee] p-5 md:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-[#82786d]">Production snapshot</p>
                <h2 className="display-font mt-2 text-2xl text-[#211b17]">
                  Release pipeline
                </h2>
              </div>
              <Link
                href="/dashboard/releases"
                className="inline-flex items-center gap-1 text-xs text-[#8d7759] hover:text-[#211b17]"
              >
                View releases <ArrowRight size={13} />
              </Link>
            </div>

            {loading ? (
              <div className="flex h-36 items-center justify-center text-[#a58a61]">
                <LoaderCircle size={22} className="animate-spin" />
              </div>
            ) : metrics.total === 0 ? (
              <div className="mt-7 border border-dashed border-[#d8cebf] px-5 py-8 text-center">
                <Disc3 size={24} className="mx-auto text-[#a58a61]" />
                <p className="display-font mt-3 text-xl text-[#211b17]">
                  Your pipeline starts here.
                </p>
                <p className="mt-2 text-xs leading-5 text-[#82786d]">
                  Create your first release to see its progress across the
                  workspace.
                </p>
                <Link
                  href="/dashboard/releases"
                  className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#8d7759]"
                >
                  Open Releases <ArrowRight size={13} />
                </Link>
              </div>
            ) : (
              <>
                <div className="mt-8 flex h-3 overflow-hidden bg-[#eae2d4]" aria-label="Release status distribution">
                  {pipeline.map((item) =>
                    item.value > 0 ? (
                      <div
                        key={item.label}
                        className={`${item.color} transition-all`}
                        style={{ width: `${(item.value / metrics.total) * 100}%` }}
                        title={`${item.label}: ${item.value}`}
                      />
                    ) : null,
                  )}
                </div>
                <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4">
                  {pipeline.map((item) => (
                    <div key={item.label} className="flex items-center gap-3">
                      <span className={`h-2.5 w-2.5 shrink-0 ${item.color}`} />
                      <span className="min-w-0 flex-1 text-xs text-[#82786d]">
                        {item.label}
                      </span>
                      <span className="text-sm tabular-nums text-[#211b17]">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          <section className="border border-[#d8cebf] bg-[#eae2d4] p-5 md:p-7">
            <p className="eyebrow text-[#8d7759]">Coming into focus</p>
            <h2 className="display-font mt-2 text-2xl text-[#211b17]">
              Upcoming releases
            </h2>
            <p className="mt-2 text-xs leading-5 text-[#82786d]">
              Dated projects on your release calendar.
            </p>

            {loading ? (
              <div className="flex h-32 items-center justify-center text-[#a58a61]">
                <LoaderCircle size={22} className="animate-spin" />
              </div>
            ) : upcoming.length === 0 ? (
              <div className="mt-6 border-t border-[#d1c5b3] py-6">
                <CalendarDays size={22} className="text-[#a58a61]" />
                <p className="mt-3 text-sm text-[#362b24]">
                  Nothing scheduled just yet.
                </p>
                <p className="mt-1 text-xs leading-5 text-[#82786d]">
                  Add a release date to a project and it will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-5 divide-y divide-[#d1c5b3]">
                {upcoming.map((release) => (
                  <Link
                    href="/dashboard/releases"
                    key={release.id}
                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <ReleaseArtwork release={release} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-[#211b17]">
                        {release.title}
                      </span>
                      <span className="mt-1 block truncate text-[11px] text-[#82786d]">
                        {release.artist}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-xs font-medium text-[#362b24]">
                        {formatDate(release.release_date)}
                      </span>
                      <span className="mt-1 block text-[10px] text-[#82786d]">
                        {statusMeta[release.status].label}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="mt-8 border border-[#d8cebf] bg-[#f8f5ee] p-5 md:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-[#82786d]">Recently updated</p>
              <h2 className="display-font mt-2 text-2xl text-[#211b17]">
                Recent releases
              </h2>
            </div>
            <Link
              href="/dashboard/releases"
              className="inline-flex items-center gap-1 text-xs text-[#8d7759] hover:text-[#211b17]"
            >
              Browse release library <ArrowRight size={13} />
            </Link>
          </div>

          {loading ? (
            <div className="flex h-32 items-center justify-center text-[#a58a61]">
              <LoaderCircle size={22} className="animate-spin" />
            </div>
          ) : recent.length === 0 ? (
            <div className="mt-6 border-t border-[#d8cebf] py-8 text-center">
              <Music2 size={24} className="mx-auto text-[#a58a61]" />
              <p className="display-font mt-3 text-xl text-[#211b17]">
                A space for what comes next.
              </p>
              <p className="mt-2 text-xs text-[#82786d]">
                Your latest projects will appear here once you create a release.
              </p>
              <Link
                href="/dashboard/releases"
                className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#8d7759]"
              >
                Explore Releases <ArrowRight size={13} />
              </Link>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-[#d8cebf] border-t border-[#d8cebf]">
              {recent.map((release) => (
                <Link
                  href="/dashboard/releases"
                  key={release.id}
                  className="flex items-center gap-3 py-4 transition hover:bg-[#f3eee4] sm:gap-4 sm:px-2"
                >
                  <ReleaseArtwork release={release} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-[#211b17]">
                      {release.title}
                    </span>
                    <span className="mt-1 block truncate text-xs text-[#82786d]">
                      {release.artist} · {release.release_type.replaceAll("_", " ")}
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-xs text-[#82786d] sm:block">
                    Updated {formatDate(release.updated_at.slice(0, 10))}
                  </span>
                  <span
                    className={`shrink-0 px-2 py-1 text-[10px] ${statusMeta[release.status].tone}`}
                  >
                    {statusMeta[release.status].label}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <Link
            href="/dashboard/ideas"
            className="group flex items-start gap-4 border border-[#d8cebf] bg-[#eae2d4] p-5 transition hover:border-[#a58a61] md:p-6"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#f5f1e8] text-[#8d7759]">
              <Sparkles size={19} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="eyebrow text-[#8d7759]">Creative development</span>
              <span className="display-font mt-2 block text-xl text-[#211b17]">
                Give the next idea its shape.
              </span>
              <span className="mt-2 block text-xs leading-5 text-[#82786d]">
                Explore the Idea Machine workspace for campaign concepts and
                release-ready language.
              </span>
            </span>
            <ArrowRight size={16} className="mt-1 shrink-0 text-[#8d7759] transition group-hover:translate-x-1" />
          </Link>
          <Link
            href="/dashboard/publishing"
            className="group flex items-start gap-4 border border-[#d8cebf] p-5 transition hover:border-[#a58a61] md:p-6"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#eae2d4] text-[#8d7759]">
              <Clapperboard size={19} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="eyebrow text-[#8d7759]">Release publishing</span>
              <span className="display-font mt-2 block text-xl text-[#211b17]">
                Prepare work for its audience.
              </span>
              <span className="mt-2 block text-xs leading-5 text-[#82786d]">
                Visit Publishing to explore the public release experience.
              </span>
            </span>
            <ArrowRight size={16} className="mt-1 shrink-0 text-[#8d7759] transition group-hover:translate-x-1" />
          </Link>
        </section>

        <footer className="mt-12 border-t border-[#d8cebf] py-5 text-[10px] tracking-wider text-[#82786d]">
          STUDIOFLOW © 2026 — MADE FOR THE CREATIVE PROCESS.
        </footer>
      </section>
    </main>
  );
}
