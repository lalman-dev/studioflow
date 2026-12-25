"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Disc3,
  Clapperboard,
  Film,
  Loader2,
  Music2,
} from "lucide-react";
import type { Release, ReleaseInput } from "@/lib/releases/schema";

interface ReleaseFormProps {
  onCancel: () => void;
  onCreated: (release: Release) => void;
}

type ReleaseType = ReleaseInput["release_type"];

const releaseTypes: {
  value: ReleaseType;
  label: string;
  description: string;
  icon: typeof Disc3;
}[] = [
  {
    value: "music",
    label: "Music",
    description: "Singles, albums and EPs",
    icon: Disc3,
  },
  {
    value: "music_video",
    label: "Music video",
    description: "Visual music releases",
    icon: Clapperboard,
  },
  {
    value: "short_film",
    label: "Short film",
    description: "Films and visual stories",
    icon: Film,
  },
];

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function ReleaseForm({ onCancel, onCreated }: ReleaseFormProps) {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [releaseType, setReleaseType] = useState<ReleaseType>("music");
  const [releaseDate, setReleaseDate] = useState("");
  const [showDate, setShowDate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const cleanTitle = title.trim();

    if (!cleanTitle) {
      setError("Give your project a title to continue.");
      return;
    }

    setSaving(true);

    const payload: ReleaseInput = {
      title: cleanTitle,
      slug: createSlug(cleanTitle),
      artist: artist.trim() || "Unassigned",
      studio: null,
      release_type: releaseType,
      status: "planning",
      visibility: "private",
      description: null,
      release_date: releaseDate || null,
      artwork_url: null,
      video_url: null,
      audio_url: null,
      credits: [],
      social_links: [],
      marketing_content: {},
    };

    try {
      const response = await fetch("/api/releases", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result: {
        success: boolean;
        data?: Release;
        message?: string;
      } = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || `Unable to create release (${response.status}).`,
        );
      }

      onCreated(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f1e8]">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-5 py-7 sm:px-8">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-xs text-[#82786d] transition hover:text-[#211b17]"
          >
            <ArrowLeft size={15} />
            Back to dashboard
          </button>

          <span className="eyebrow text-[#a58a61]">
            STUDIOFLOW / NEW PROJECT
          </span>
        </header>

        <div className="flex flex-1 flex-col justify-center py-12 sm:py-16">
          <div className="mb-10">
            <div className="mb-5 flex h-11 w-11 items-center justify-center border border-[#c7b99f] text-[#8d7759]">
              <Music2 size={21} strokeWidth={1.4} />
            </div>

            <p className="eyebrow mb-3 text-[#a58a61]">
              A new creative beginning
            </p>

            <h1 className="display-font text-4xl leading-tight tracking-tight text-[#211b17] sm:text-5xl">
              Start with an idea.
            </h1>

            <p className="mt-4 max-w-md text-sm leading-6 text-[#82786d]">
              Give your project a name. Everything else can come together as
              your creative process unfolds.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <section>
              <label
                htmlFor="release-title"
                className="eyebrow mb-3 block text-[#82786d]"
              >
                01 / What are we creating?
              </label>

              <input
                id="release-title"
                autoFocus
                autoComplete="off"
                placeholder="Give your project a name..."
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                required
                className="w-full border-b border-[#c7b99f] bg-transparent py-4 display-font text-2xl text-[#211b17] outline-none placeholder:text-[#b7ad9f] focus:border-[#8d7759] sm:text-3xl"
              />
            </section>

            <section>
              <p className="eyebrow mb-4 text-[#82786d]">
                02 / What kind of project?
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {releaseTypes.map((type) => {
                  const Icon = type.icon;
                  const selected = releaseType === type.value;

                  return (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setReleaseType(type.value)}
                      aria-pressed={selected}
                      className={`flex items-start gap-3 border p-4 text-left transition sm:block sm:min-h-32 ${
                        selected
                          ? "border-[#8d7759] bg-[#eae2d4]"
                          : "border-[#d8cebf] hover:border-[#a58a61]"
                      }`}
                    >
                      <Icon
                        size={20}
                        strokeWidth={1.4}
                        className="shrink-0 text-[#8d7759] sm:mb-5"
                      />

                      <span>
                        <span className="block text-sm font-medium text-[#211b17]">
                          {type.label}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-[#82786d]">
                          {type.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section>
              <label
                htmlFor="release-artist"
                className="eyebrow mb-3 block text-[#82786d]"
              >
                03 / Artist or creator
                <span className="ml-2 font-normal normal-case tracking-normal">
                  Optional
                </span>
              </label>

              <input
                id="release-artist"
                placeholder="Who is behind this project?"
                value={artist}
                onChange={(event) => setArtist(event.target.value)}
                maxLength={120}
                className="w-full border-b border-[#d8cebf] bg-transparent py-3 text-sm text-[#211b17] outline-none placeholder:text-[#a49a8e] focus:border-[#8d7759]"
              />
            </section>

            <section>
              <button
                type="button"
                onClick={() => setShowDate((current) => !current)}
                className="flex items-center gap-2 text-xs font-medium text-[#82786d] transition hover:text-[#211b17]"
              >
                <span className="text-[#a58a61]">{showDate ? "−" : "+"}</span>
                {showDate ? "Hide release date" : "Add a release date"}
                <span className="font-normal text-[#a49a8e]">Optional</span>
              </button>

              {showDate && (
                <div className="mt-4 max-w-xs">
                  <label
                    htmlFor="release-date"
                    className="mb-2 block text-xs text-[#82786d]"
                  >
                    Planned release date
                  </label>
                  <input
                    id="release-date"
                    type="date"
                    value={releaseDate}
                    onChange={(event) => setReleaseDate(event.target.value)}
                    className="w-full border border-[#d8cebf] bg-[#f5f1e8] px-3 py-3 text-sm text-[#211b17] outline-none focus:border-[#a58a61]"
                  />
                </div>
              )}
            </section>

            {error && (
              <div
                role="alert"
                className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            <div className="border-t border-[#d8cebf] pt-6">
              <button
                type="submit"
                disabled={saving || !title.trim()}
                className="flex w-full items-center justify-center gap-2 bg-[#211b17] px-6 py-4 text-sm font-medium text-[#f5f1e8] transition hover:bg-[#49382c] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-52"
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Creating project...
                  </>
                ) : (
                  "Create project"
                )}
              </button>

              <p className="mt-4 text-xs leading-5 text-[#82786d]">
                Artwork, media, credits, marketing and publishing details can
                all be added after creation.
              </p>
            </div>
          </form>
        </div>

        <footer className="border-t border-[#d8cebf] pt-5 text-[10px] tracking-wider text-[#82786d]">
          STUDIOFLOW © 2026 — MADE FOR THE CREATIVE PROCESS.
        </footer>
      </div>
    </main>
  );
}
