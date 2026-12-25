import { z } from "zod";

export const releaseTypeSchema = z.enum(["music", "music_video", "short_film"]);

export const releaseStatusSchema = z.enum([
  "planning",
  "in_production",
  "ready",
  "published",
]);

export const releaseVisibilitySchema = z.enum(["private", "public"]);

export const releaseSchema = z.object({
  title: z.string().trim().min(1, "Release title is required").max(120),
  slug: z.string().trim().min(1).max(140),
  artist: z.string().trim().min(1, "Artist or studio is required").max(120),
  studio: z.string().trim().max(120).nullable().optional(),

  release_type: releaseTypeSchema,
  status: releaseStatusSchema.default("planning"),
  visibility: releaseVisibilitySchema.default("private"),

  description: z.string().max(5000).nullable().optional(),
  release_date: z.string().nullable().optional(),

  artwork_url: z.string().url().nullable().optional().or(z.literal("")),
  video_url: z.string().url().nullable().optional().or(z.literal("")),
  audio_url: z.string().url().nullable().optional().or(z.literal("")),

  credits: z.array(z.record(z.string(), z.unknown())).default([]),
  social_links: z.array(z.record(z.string(), z.unknown())).default([]),
  marketing_content: z.record(z.string(), z.unknown()).default({}),
});

export type ReleaseInput = z.infer<typeof releaseSchema>;

export type Release = ReleaseInput & {
  id: string;
  created_at: string;
  updated_at: string;
};
