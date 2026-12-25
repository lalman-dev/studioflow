"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { Release, ReleaseInput } from "@/lib/releases/schema";

interface ReleaseEditorProps {
  release: Release;
  onCancel: () => void;
  onUpdated: (release: Release) => void;
  onDeleted: (id: string) => void;
}

type Credit = {
  role: string;
  name: string;
};

type SocialLink = {
  platform: string;
  url: string;
};

const inputClass =
  "w-full border border-[#d8cebf] bg-[#f5f1e8] px-3.5 py-3 text-sm text-[#211b17] outline-none transition placeholder:text-[#a49a8e] focus:border-[#a58a61]";

const labelClass =
  "mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#82786d]";

export default function ReleaseEditor({
  release,
  onCancel,
  onUpdated,
  onDeleted,
}: ReleaseEditorProps) {
  const [form, setForm] = useState<ReleaseInput>(() => ({
    title: release.title,
    slug: release.slug,
    artist: release.artist,
    studio: release.studio ?? "",
    release_type: release.release_type,
    status: release.status,
    visibility: release.visibility,
    description: release.description ?? "",
    release_date: release.release_date ?? "",
    artwork_url: release.artwork_url ?? "",
    video_url: release.video_url ?? "",
    audio_url: release.audio_url ?? "",
    credits: release.credits ?? [],
    social_links: release.social_links ?? [],
    marketing_content: release.marketing_content ?? {},
  }));

  const [credits, setCredits] = useState<Credit[]>(() =>
    (release.credits ?? []).map((item) => ({
      role: String(item.role ?? ""),
      name: String(item.name ?? ""),
    })),
  );

  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(() =>
    (release.social_links ?? []).map((item) => ({
      platform: String(item.platform ?? ""),
      url: String(item.url ?? ""),
    })),
  );

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function updateField<K extends keyof ReleaseInput>(
    field: K,
    value: ReleaseInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
    setSuccess("");
  }

  function updateCredit(index: number, field: keyof Credit, value: string) {
    setCredits((current) =>
      current.map((credit, i) =>
        i === index ? { ...credit, [field]: value } : credit,
      ),
    );
  }

  function updateSocialLink(
    index: number,
    field: keyof SocialLink,
    value: string,
  ) {
    setSocialLinks((current) =>
      current.map((link, i) =>
        i === index ? { ...link, [field]: value } : link,
      ),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title?.trim() || !form.artist?.trim()) {
      setError("Release title and artist or creator are required.");
      return;
    }

    setSaving(true);

    const payload: ReleaseInput = {
      ...form,
      title: form.title.trim(),
      slug: form.slug?.trim() ?? "",
      artist: form.artist.trim(),
      studio: form.studio?.trim() || null,
      description: form.description?.trim() || null,
      release_date: form.release_date || null,
      artwork_url: form.artwork_url || null,
      video_url: form.video_url || null,
      audio_url: form.audio_url || null,
      credits: credits
        .filter((credit) => credit.role.trim() || credit.name.trim())
        .map((credit) => ({
          role: credit.role.trim(),
          name: credit.name.trim(),
        })),
      social_links: socialLinks
        .filter((link) => link.platform.trim() || link.url.trim())
        .map((link) => ({
          platform: link.platform.trim(),
          url: link.url.trim(),
        })),
    };

    try {
      const response = await fetch(`/api/releases/${release.id}`, {
        method: "PATCH",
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
        throw new Error(result.message || "Unable to update release.");
      }

      onUpdated(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `Permanently delete "${release.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");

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

      onDeleted(release.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while deleting.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="min-h-screen min-w-0 flex-1 bg-[#f5f1e8]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-6 sm:px-8 lg:px-10">
        <header className="mb-7 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#82786d] transition hover:text-[#211b17]"
          >
            <ArrowLeft size={15} />
            Back to releases
          </button>

          <span className="eyebrow text-[#a58a61]">
            STUDIOFLOW / EDIT RELEASE
          </span>
        </header>

        <div className="mb-8 border-b border-[#d8cebf] pb-7">
          <p className="eyebrow mb-3 text-[#a58a61]">
            Release management / Editing
          </p>
          <h1 className="display-font text-4xl tracking-tight text-[#211b17] sm:text-5xl">
            {release.title}
          </h1>
          <p className="mt-3 text-sm text-[#82786d]">
            Refine your project and prepare it for release.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_280px] xl:gap-10">
            <div className="space-y-9">
              <section>
                <h2 className="mb-5 text-sm font-semibold text-[#211b17]">
                  Release information
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass} htmlFor="edit-title">
                      Release title *
                    </label>
                    <input
                      id="edit-title"
                      className={inputClass}
                      value={form.title}
                      onChange={(event) =>
                        updateField("title", event.target.value)
                      }
                      maxLength={120}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-artist">
                      Artist / Creator *
                    </label>
                    <input
                      id="edit-artist"
                      className={inputClass}
                      value={form.artist}
                      onChange={(event) =>
                        updateField("artist", event.target.value)
                      }
                      maxLength={120}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-studio">
                      Label / Studio
                    </label>
                    <input
                      id="edit-studio"
                      className={inputClass}
                      value={form.studio ?? ""}
                      onChange={(event) =>
                        updateField("studio", event.target.value)
                      }
                      maxLength={120}
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-type">
                      Release type
                    </label>
                    <select
                      id="edit-type"
                      className={inputClass}
                      value={form.release_type}
                      onChange={(event) =>
                        updateField(
                          "release_type",
                          event.target.value as ReleaseInput["release_type"],
                        )
                      }
                    >
                      <option value="music">Music</option>
                      <option value="music_video">Music Video</option>
                      <option value="short_film">Short Film</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-date">
                      Release date
                    </label>
                    <input
                      id="edit-date"
                      type="date"
                      className={inputClass}
                      value={form.release_date ?? ""}
                      onChange={(event) =>
                        updateField("release_date", event.target.value)
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass} htmlFor="edit-slug">
                      Public URL slug
                    </label>
                    <input
                      id="edit-slug"
                      className={inputClass}
                      value={form.slug}
                      onChange={(event) =>
                        updateField("slug", event.target.value)
                      }
                      maxLength={140}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass} htmlFor="edit-description">
                      Description
                    </label>
                    <textarea
                      id="edit-description"
                      className={`${inputClass} min-h-32 resize-y`}
                      value={form.description ?? ""}
                      onChange={(event) =>
                        updateField("description", event.target.value)
                      }
                      maxLength={5000}
                      placeholder="Tell the story behind this release..."
                    />
                  </div>
                </div>
              </section>

              <section className="border-t border-[#d8cebf] pt-8">
                <h2 className="mb-5 text-sm font-semibold text-[#211b17]">
                  Artwork and media
                </h2>

                <div className="mb-5 grid gap-5 sm:grid-cols-[140px_1fr]">
                  <div className="flex aspect-square items-center justify-center overflow-hidden border border-[#d8cebf] bg-[#eae2d4]">
                    {form.artwork_url ? (
                      <Image
                        src={form.artwork_url}
                        alt="Release artwork preview"
                        width={140}
                        height={140}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImagePlus
                        size={30}
                        strokeWidth={1.2}
                        className="text-[#a58a61]"
                      />
                    )}
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-artwork">
                      Artwork image URL
                    </label>
                    <input
                      id="edit-artwork"
                      type="url"
                      className={inputClass}
                      placeholder="https://..."
                      value={form.artwork_url ?? ""}
                      onChange={(event) =>
                        updateField("artwork_url", event.target.value)
                      }
                    />
                    <p className="mt-2 text-xs leading-5 text-[#82786d]">
                      Paste a publicly accessible image URL to preview your
                      release artwork.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass} htmlFor="edit-video">
                      Video URL
                    </label>
                    <input
                      id="edit-video"
                      type="url"
                      className={inputClass}
                      placeholder="YouTube or Vimeo URL"
                      value={form.video_url ?? ""}
                      onChange={(event) =>
                        updateField("video_url", event.target.value)
                      }
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-audio">
                      Audio URL
                    </label>
                    <input
                      id="edit-audio"
                      type="url"
                      className={inputClass}
                      placeholder="Audio streaming or hosting URL"
                      value={form.audio_url ?? ""}
                      onChange={(event) =>
                        updateField("audio_url", event.target.value)
                      }
                    />
                  </div>
                </div>
              </section>

              <section className="border-t border-[#d8cebf] pt-8">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#211b17]">
                    Credits
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setCredits((current) => [
                        ...current,
                        { role: "", name: "" },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs text-[#8d7759] hover:text-[#211b17]"
                  >
                    <Plus size={14} />
                    Add credit
                  </button>
                </div>

                {credits.length === 0 ? (
                  <p className="text-sm text-[#82786d]">
                    No credits added yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {credits.map((credit, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-[1fr_1fr_auto] gap-2"
                      >
                        <input
                          aria-label="Credit role"
                          className={inputClass}
                          placeholder="Role"
                          value={credit.role}
                          onChange={(event) =>
                            updateCredit(index, "role", event.target.value)
                          }
                        />
                        <input
                          aria-label="Credit name"
                          className={inputClass}
                          placeholder="Name"
                          value={credit.name}
                          onChange={(event) =>
                            updateCredit(index, "name", event.target.value)
                          }
                        />
                        <button
                          type="button"
                          aria-label="Remove credit"
                          onClick={() =>
                            setCredits((current) =>
                              current.filter((_, i) => i !== index),
                            )
                          }
                          className="px-2 text-[#82786d] hover:text-red-700"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="border-t border-[#d8cebf] pt-8">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#211b17]">
                    Social links
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setSocialLinks((current) => [
                        ...current,
                        { platform: "", url: "" },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs text-[#8d7759] hover:text-[#211b17]"
                  >
                    <Plus size={14} />
                    Add link
                  </button>
                </div>

                {socialLinks.length === 0 ? (
                  <p className="text-sm text-[#82786d]">
                    No social links added yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {socialLinks.map((link, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-[1fr_1fr_auto] gap-2"
                      >
                        <input
                          aria-label="Social platform"
                          className={inputClass}
                          placeholder="Platform"
                          value={link.platform}
                          onChange={(event) =>
                            updateSocialLink(
                              index,
                              "platform",
                              event.target.value,
                            )
                          }
                        />
                        <input
                          aria-label="Social URL"
                          className={inputClass}
                          placeholder="https://..."
                          value={link.url}
                          onChange={(event) =>
                            updateSocialLink(index, "url", event.target.value)
                          }
                        />
                        <button
                          type="button"
                          aria-label="Remove social link"
                          onClick={() =>
                            setSocialLinks((current) =>
                              current.filter((_, i) => i !== index),
                            )
                          }
                          className="px-2 text-[#82786d] hover:text-red-700"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <aside className="space-y-6">
              <section className="border border-[#d8cebf] bg-[#eae2d4] p-5">
                <p className="eyebrow mb-5 text-[#82786d]">Release settings</p>

                <div className="mb-6">
                  <label className={labelClass} htmlFor="edit-status">
                    Production status
                  </label>
                  <select
                    id="edit-status"
                    className={inputClass}
                    value={form.status}
                    onChange={(event) =>
                      updateField(
                        "status",
                        event.target.value as ReleaseInput["status"],
                      )
                    }
                  >
                    <option value="planning">Planning</option>
                    <option value="in_production">In Production</option>
                    <option value="ready">Ready</option>
                    <option value="published">Published</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass} htmlFor="edit-visibility">
                    Visibility
                  </label>
                  <select
                    id="edit-visibility"
                    className={inputClass}
                    value={form.visibility}
                    onChange={(event) =>
                      updateField(
                        "visibility",
                        event.target.value as ReleaseInput["visibility"],
                      )
                    }
                  >
                    <option value="private">Private</option>
                    <option value="public">Public</option>
                  </select>
                  <p className="mt-2 text-xs leading-5 text-[#82786d]">
                    Only published releases marked public are visible to
                    visitors.
                  </p>
                </div>
              </section>

              <section className="border border-[#d8cebf] p-5">
                <p className="eyebrow mb-3 text-[#82786d]">Publishing status</p>
                <p className="display-font text-xl text-[#211b17]">
                  {form.status === "published"
                    ? "Published"
                    : form.status === "ready"
                      ? "Ready for release"
                      : form.status === "in_production"
                        ? "In production"
                        : "In planning"}
                </p>
                <p className="mt-2 text-xs leading-5 text-[#82786d]">
                  Changes to your release settings are saved when you save the
                  form.
                </p>
              </section>

              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={saving || deleting}
                className="flex w-full items-center justify-center gap-2 border border-red-200 px-4 py-3 text-xs font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Trash2 size={15} />
                )}
                Delete release
              </button>
            </aside>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-8 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mt-8 border border-[#c7b99f] bg-[#eae2d4] px-4 py-3 text-sm text-[#53694b]"
            >
              {success}
            </div>
          )}

          <div className="mt-10 flex flex-col-reverse gap-3 border-t border-[#d8cebf] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving || deleting}
              className="px-5 py-3 text-sm text-[#82786d] hover:text-[#211b17] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || deleting}
              className="inline-flex items-center justify-center gap-2 bg-[#211b17] px-7 py-3.5 text-sm font-medium text-[#f5f1e8] transition hover:bg-[#362b24] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving changes...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
