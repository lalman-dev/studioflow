"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChevronDown,
  CirclePlus,
  Clapperboard,
  Disc3,
  LayoutDashboard,
  Lightbulb,
  LoaderCircle,
  MoreHorizontal,
  Music2,
  RefreshCw,
  Search,
  Settings2,
  Sparkles,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import { useReleases } from "@/hooks/use-releases";
import type { Release } from "@/lib/releases/schema";
import ReleaseForm from "@/components/releases/release-form";
import ReleaseEditor from "@/components/releases/release-editor";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, active: true },
  { label: "Releases", icon: Disc3, active: false },
  { label: "Idea Machine", icon: Lightbulb, active: false },
  { label: "Publishing", icon: Clapperboard, active: false },
];

type StatusFilter = "all" | Release["status"];
type TypeFilter = "all" | Release["release_type"];
type SortOption = "newest" | "oldest" | "title" | "release_date";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow text-[#82786d]">{children}</p>;
}

function formatDate(date: string | null | undefined) {
  if (!date) return "Date not set";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatReleaseType(type: Release["release_type"]) {
  const labels = {
    music: "Music",
    music_video: "Music video",
    short_film: "Short film",
  };

  return labels[type];
}

function StatusLabel({ status }: { status: Release["status"] }) {
  const styles = {
    planning: "bg-[#eae2d4] text-[#82786d]",
    in_production: "bg-[#eee5d2] text-[#8d7759]",
    ready: "bg-[#e2e8dc] text-[#53694b]",
    published: "bg-[#dfe7e7] text-[#496465]",
  };

  const labels = {
    planning: "Planning",
    in_production: "In production",
    ready: "Ready",
    published: "Published",
  };

  return (
    <span className={`inline-flex px-2 py-1 text-[10px] ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

function ReleaseArtwork({ release }: { release: Release }) {
  return (
    <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden bg-[#eae2d4] md:h-[76px] md:w-[76px]">
      {release.artwork_url ? (
        <img
          src={release.artwork_url}
          alt={`${release.title} artwork`}
          className="h-full w-full object-cover"
        />
      ) : (
        <Music2 size={24} strokeWidth={1} className="text-[#a58a61]" />
      )}
    </div>
  );
}

export default function Dashboard() {
  const { releases, loading, error, refresh } = useReleases();

  const [showForm, setShowForm] = useState(false);
  const [selectedRelease, setSelectedRelease] = useState<Release | null>(null);
  const [menuReleaseId, setMenuReleaseId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [sortOption, setSortOption] = useState<SortOption>("newest");

  const filteredReleases = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const result = releases.filter((release) => {
      const matchesSearch =
        !query ||
        [
          release.title,
          release.artist,
          release.studio ?? "",
          release.description ?? "",
        ].some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "all" || release.status === statusFilter;

      const matchesType =
        typeFilter === "all" || release.release_type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });

    return [...result].sort((a, b) => {
      switch (sortOption) {
        case "oldest":
          return (
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );

        case "title":
          return a.title.localeCompare(b.title);

        case "release_date": {
          const dateA = a.release_date
            ? new Date(`${a.release_date}T00:00:00`).getTime()
            : Number.MAX_SAFE_INTEGER;
          const dateB = b.release_date
            ? new Date(`${b.release_date}T00:00:00`).getTime()
            : Number.MAX_SAFE_INTEGER;

          return dateA - dateB;
        }

        case "newest":
        default:
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
      }
    });
  }, [releases, searchQuery, statusFilter, typeFilter, sortOption]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "all" ||
    typeFilter !== "all" ||
    sortOption !== "newest";

  function resetFilters() {
    setSearchQuery("");
    setStatusFilter("all");
    setTypeFilter("all");
    setSortOption("newest");
  }

  function handleCreated(release: Release) {
    setShowForm(false);
    setSuccessMessage(`"${release.title}" has been created successfully.`);
    void refresh();
  }

  function handleUpdated(release: Release) {
    setSelectedRelease(null);
    setSuccessMessage(`"${release.title}" has been updated successfully.`);
    void refresh();
  }

  function handleDeleted(id: string) {
    const deletedRelease = releases.find((release) => release.id === id);

    setSelectedRelease(null);
    setDeletingId(null);
    setMenuReleaseId(null);
    setSuccessMessage(
      `"${deletedRelease?.title ?? "Release"}" has been deleted.`,
    );
    void refresh();
  }

  async function deleteFromMenu(release: Release) {
    const confirmed = window.confirm(
      `Permanently delete "${release.title}"? This cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingId(release.id);
    setActionError("");
    setMenuReleaseId(null);

    try {
      const response = await fetch(`/api/releases/${release.id}`, {
        method: "DELETE",
      });

      const result: {
        success: boolean;
        message?: string;
      } = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete release.");
      }

      handleDeleted(release.id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Unable to delete release.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (showForm) {
    return (
      <ReleaseForm
        onCancel={() => setShowForm(false)}
        onCreated={handleCreated}
      />
    );
  }

  if (selectedRelease) {
    return (
      <ReleaseEditor
        key={selectedRelease.id}
        release={selectedRelease}
        onCancel={() => setSelectedRelease(null)}
        onUpdated={handleUpdated}
        onDeleted={handleDeleted}
      />
    );
  }

  const stats = [
    {
      label: "Total releases",
      value: releases.length,
      note: "Across all projects",
    },
    {
      label: "In production",
      value: releases.filter((r) => r.status === "in_production").length,
      note: "Currently in progress",
    },
    {
      label: "Ready to publish",
      value: releases.filter((r) => r.status === "ready").length,
      note: "Awaiting release",
    },
    {
      label: "Published",
      value: releases.filter((r) => r.status === "published").length,
      note: "Live projects",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f5f1e8] md:flex">
      <aside className="flex w-full flex-col justify-between bg-[#211b17] px-5 py-5 text-[#f5f1e8] md:sticky md:top-0 md:h-screen md:w-[250px] md:shrink-0 md:px-6 md:py-7">
        <div>
          <div className="mb-6 md:mb-14">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center border border-[#a58a61] text-[#c7b99f]">
                <Music2 size={19} strokeWidth={1.5} />
              </div>
              <div>
                <p className="display-font text-xl tracking-wide">studioflow</p>
                <p className="eyebrow mt-1 text-[#a58a61]">
                  Creative operations
                </p>
              </div>
            </div>
          </div>

          <div className="hidden md:block">
            <SectionLabel>Workspace</SectionLabel>
          </div>

          <nav className="mt-3 flex gap-1 overflow-x-auto pb-1 md:mt-4 md:block md:space-y-1 md:overflow-visible md:pb-0">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <a
                  key={item.label}
                  href="#"
                  className={`flex shrink-0 items-center gap-2 whitespace-nowrap px-3 py-2.5 text-xs transition md:gap-3 md:py-3 md:text-sm ${
                    item.active
                      ? "bg-[#362b24] text-[#f5f1e8]"
                      : "text-[#a69b8d] hover:bg-[#302720] hover:text-white"
                  }`}
                >
                  <Icon size={17} strokeWidth={1.6} />
                  {item.label}
                  {item.label === "Idea Machine" && (
                    <Sparkles
                      className="ml-0.5 text-[#a58a61] md:ml-auto"
                      size={14}
                    />
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="hidden border-t border-[#514237] pt-5 md:block">
          <a
            href="#"
            className="flex items-center gap-3 px-2 py-2 text-sm text-[#a69b8d] hover:text-white"
          >
            <Settings2 size={17} />
            Settings
          </a>
          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c7b99f] text-sm font-semibold text-[#211b17]">
              S
            </div>
            <div>
              <p className="text-sm text-[#f5f1e8]">Studio account</p>
              <p className="text-xs text-[#a69b8d]">Private workspace</p>
            </div>
            <ChevronDown className="ml-auto text-[#a69b8d]" size={16} />
          </div>
        </div>
      </aside>

      <section className="min-w-0 flex-1 px-5 py-6 md:px-10 md:py-9 lg:px-14">
        <header className="flex items-center justify-between border-b border-[#d8cebf] pb-5 md:pb-6">
          <div>
            <p className="eyebrow text-[#82786d]">Your workspace</p>
            <p className="mt-1 text-sm text-[#362b24]">
              Creative control, from idea to release.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              aria-label="Search releases"
              onClick={() => document.getElementById("release-search")?.focus()}
              className="text-[#82786d] hover:text-[#211b17]"
            >
              <Search size={19} />
            </button>
            <button
              aria-label="Notifications"
              className="text-[#82786d] hover:text-[#211b17]"
            >
              <Bell size={19} />
            </button>
            <div className="hidden h-8 w-8 items-center justify-center rounded-full bg-[#362b24] text-xs text-white sm:flex">
              S
            </div>
          </div>
        </header>

        <div className="flex flex-col justify-between gap-6 py-8 sm:flex-row sm:items-end md:py-10">
          <div>
            <p className="eyebrow text-[#a58a61]">
              Creative operations / Overview
            </p>
            <h1 className="display-font mt-3 text-4xl leading-tight tracking-tight text-[#211b17] md:text-5xl">
              Make something
              <br />
              <span className="italic text-[#8d7759]">worth releasing.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-[#82786d]">
              Your creative projects, marketing ideas and releases — all in one
              considered workspace.
            </p>
          </div>

          <button
            onClick={() => {
              setSuccessMessage("");
              setActionError("");
              setShowForm(true);
            }}
            className="flex w-fit items-center gap-2 bg-[#211b17] px-5 py-3 text-sm text-[#f5f1e8] transition hover:bg-[#49382c]"
          >
            <CirclePlus size={17} />
            New release
          </button>
        </div>

        {successMessage && (
          <div
            role="status"
            className="mb-6 flex items-start justify-between gap-3 border border-[#c7b99f] bg-[#eae2d4] px-4 py-3 text-sm text-[#53694b]"
          >
            <span>{successMessage}</span>
            <button
              aria-label="Dismiss message"
              onClick={() => setSuccessMessage("")}
              className="shrink-0 text-[#82786d] hover:text-[#211b17]"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="mb-6 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {actionError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-px border border-[#d8cebf] bg-[#d8cebf] lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-[#f5f1e8] p-4 md:p-6">
              <SectionLabel>{stat.label}</SectionLabel>
              <p className="display-font mt-3 text-3xl text-[#211b17] md:mt-4 md:text-4xl">
                {loading ? "—" : String(stat.value).padStart(2, "0")}
              </p>
              <p className="mt-2 text-xs text-[#82786d]">{stat.note}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-[1fr_290px]">
          <div>
            <div className="flex items-end justify-between border-b border-[#d8cebf] pb-4">
              <div>
                <SectionLabel>Your projects</SectionLabel>
                <h2 className="display-font mt-2 text-2xl text-[#211b17]">
                  Upcoming releases
                </h2>
              </div>
              <button
                onClick={() => void refresh()}
                disabled={loading}
                className="flex items-center gap-1 text-xs text-[#82786d] hover:text-[#211b17] disabled:opacity-50"
              >
                <RefreshCw
                  size={13}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            {/* Search, filters and sorting */}
            <div className="space-y-3 border-b border-[#d8cebf] py-5">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#82786d]"
                />
                <input
                  id="release-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search title, artist or studio..."
                  className="w-full border border-[#d8cebf] bg-[#f5f1e8] py-3 pl-10 pr-10 text-sm text-[#211b17] outline-none placeholder:text-[#a69b8d] focus:border-[#8d7759]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#82786d] hover:text-[#211b17]"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <label className="block">
                  <span className="eyebrow mb-2 block text-[#82786d]">
                    Status
                  </span>
                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as StatusFilter)
                    }
                    className="w-full border border-[#d8cebf] bg-[#f5f1e8] px-3 py-2.5 text-xs text-[#362b24] outline-none focus:border-[#8d7759]"
                  >
                    <option value="all">All statuses</option>
                    <option value="planning">Planning</option>
                    <option value="in_production">In production</option>
                    <option value="ready">Ready</option>
                    <option value="published">Published</option>
                  </select>
                </label>

                <label className="block">
                  <span className="eyebrow mb-2 block text-[#82786d]">
                    Release type
                  </span>
                  <select
                    value={typeFilter}
                    onChange={(event) =>
                      setTypeFilter(event.target.value as TypeFilter)
                    }
                    className="w-full border border-[#d8cebf] bg-[#f5f1e8] px-3 py-2.5 text-xs text-[#362b24] outline-none focus:border-[#8d7759]"
                  >
                    <option value="all">All types</option>
                    <option value="music">Music</option>
                    <option value="music_video">Music video</option>
                    <option value="short_film">Short film</option>
                  </select>
                </label>

                <label className="block">
                  <span className="eyebrow mb-2 block text-[#82786d]">
                    Sort by
                  </span>
                  <select
                    value={sortOption}
                    onChange={(event) =>
                      setSortOption(event.target.value as SortOption)
                    }
                    className="w-full border border-[#d8cebf] bg-[#f5f1e8] px-3 py-2.5 text-xs text-[#362b24] outline-none focus:border-[#8d7759]"
                  >
                    <option value="newest">Recently created</option>
                    <option value="oldest">Oldest created</option>
                    <option value="title">Title A–Z</option>
                    <option value="release_date">Release date</option>
                  </select>
                </label>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-xs text-[#82786d]">
                  {loading
                    ? "Loading releases..."
                    : `${filteredReleases.length} of ${releases.length} releases`}
                </p>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-medium text-[#8d7759] underline underline-offset-4 hover:text-[#211b17]"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <div className="flex items-center gap-3 py-12 text-sm text-[#82786d]">
                <LoaderCircle size={18} className="animate-spin" />
                Loading your releases...
              </div>
            ) : error ? (
              <div className="border border-[#d8cebf] bg-[#eae2d4] p-6">
                <p className="display-font text-xl text-[#211b17]">
                  Couldn&apos;t load releases.
                </p>
                <p className="mt-2 text-sm text-[#82786d]">{error}</p>
                <button
                  onClick={() => void refresh()}
                  className="mt-4 text-xs font-semibold text-[#362b24] underline underline-offset-4"
                >
                  Try again
                </button>
              </div>
            ) : releases.length === 0 ? (
              <div className="border-b border-[#d8cebf] py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#d8cebf] text-[#a58a61]">
                  <Disc3 size={22} strokeWidth={1.3} />
                </div>
                <h3 className="display-font mt-5 text-2xl text-[#211b17]">
                  Your next release starts here.
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#82786d]">
                  Create your first project to bring your music, films and
                  creative ideas into STUDIOFLOW.
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="mt-6 inline-flex items-center gap-2 bg-[#211b17] px-5 py-3 text-sm text-[#f5f1e8] hover:bg-[#49382c]"
                >
                  <CirclePlus size={16} />
                  Create your first release
                </button>
              </div>
            ) : filteredReleases.length === 0 ? (
              <div className="border-b border-[#d8cebf] py-12 text-center">
                <Search
                  size={25}
                  strokeWidth={1.3}
                  className="mx-auto text-[#a58a61]"
                />
                <h3 className="display-font mt-4 text-2xl text-[#211b17]">
                  No matching releases.
                </h3>
                <p className="mt-2 text-sm text-[#82786d]">
                  Try another search or adjust your filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 text-xs font-semibold text-[#8d7759] underline underline-offset-4"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#d8cebf]">
                {filteredReleases.map((release) => (
                  <article
                    key={release.id}
                    className="flex items-center gap-3 py-5 md:gap-4"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActionError("");
                        setSelectedRelease(release);
                      }}
                      aria-label={`Edit ${release.title}`}
                      className="shrink-0 text-left"
                    >
                      <ReleaseArtwork release={release} />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActionError("");
                        setSelectedRelease(release);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="display-font truncate text-base text-[#211b17] transition hover:text-[#8d7759] md:text-lg">
                        {release.title}
                      </p>
                      <p className="mt-1 truncate text-xs text-[#82786d]">
                        {release.artist} ·{" "}
                        {formatReleaseType(release.release_type)}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#82786d]">
                        <CalendarDays size={13} />
                        {formatDate(release.release_date)}
                        <span className="text-[#c7b99f]">/</span>
                        <StatusLabel status={release.status} />
                      </div>
                    </button>

                    <div className="relative shrink-0">
                      <button
                        type="button"
                        aria-label={`More options for ${release.title}`}
                        aria-expanded={menuReleaseId === release.id}
                        onClick={() =>
                          setMenuReleaseId((current) =>
                            current === release.id ? null : release.id,
                          )
                        }
                        className="p-2 text-[#82786d] hover:text-[#211b17]"
                      >
                        <MoreHorizontal size={19} />
                      </button>

                      {menuReleaseId === release.id && (
                        <div className="absolute right-0 top-full z-20 mt-1 w-44 border border-[#d8cebf] bg-[#f5f1e8] py-1 shadow-lg">
                          <button
                            type="button"
                            onClick={() => {
                              setMenuReleaseId(null);
                              setActionError("");
                              setSelectedRelease(release);
                            }}
                            className="flex w-full items-center gap-3 px-4 py-3 text-left text-xs text-[#362b24] hover:bg-[#eae2d4]"
                          >
                            <Pencil size={14} />
                            Edit release
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === release.id}
                            onClick={() => void deleteFromMenu(release)}
                            className="flex w-full items-center gap-3 px-4 py-3 text-left text-xs text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === release.id ? (
                              <LoaderCircle
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={14} />
                            )}
                            Delete release
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <aside>
            <SectionLabel>Creative tools</SectionLabel>
            <h2 className="display-font mt-2 text-2xl text-[#211b17]">
              Make your next move.
            </h2>

            <div className="mt-5 border border-[#d8cebf] bg-[#eae2d4] p-5">
              <div className="flex items-center justify-between">
                <Lightbulb size={20} className="text-[#8d7759]" />
                <span className="eyebrow text-[#8d7759]">AI studio</span>
              </div>
              <h3 className="display-font mt-7 text-xl text-[#211b17]">
                Ideas into impact.
              </h3>
              <p className="mt-2 text-xs leading-5 text-[#82786d]">
                Develop YouTube titles, descriptions, hashtags and creative
                directions for your next release.
              </p>
              <button className="mt-6 flex items-center gap-2 text-xs font-semibold text-[#362b24]">
                Open Idea Machine <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="mt-4 border border-[#d8cebf] p-5">
              <div className="flex items-center justify-between">
                <Clapperboard size={19} className="text-[#8d7759]" />
                <span className="eyebrow text-[#82786d]">Publishing</span>
              </div>
              <p className="display-font mt-5 text-lg text-[#211b17]">
                Your next release deserves a stage.
              </p>
              <p className="mt-2 text-xs leading-5 text-[#82786d]">
                Create a beautiful public page for your work.
              </p>
            </div>
          </aside>
        </div>

        <footer className="mt-12 border-t border-[#d8cebf] py-5 text-[10px] tracking-wider text-[#82786d] md:mt-16">
          STUDIOFLOW © 2026 — MADE FOR THE CREATIVE PROCESS.
        </footer>
      </section>
    </main>
  );
}
