import { supabase } from "@/lib/supabase/client";
import { releaseSchema, type Release, type ReleaseInput } from "./schema";

export async function getReleases(): Promise<Release[]> {
  const { data, error } = await supabase
    .from("releases")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to fetch releases: ${error.message}`);
  }

  return (data ?? []) as Release[];
}

export async function getReleaseById(id: string): Promise<Release | null> {
  const { data, error } = await supabase
    .from("releases")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to fetch release: ${error.message}`);
  }

  return data as Release | null;
}

export async function createRelease(input: ReleaseInput): Promise<Release> {
  const validatedInput = releaseSchema.parse(input);

  const { data, error } = await supabase
    .from("releases")
    .insert(validatedInput)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Unable to create release: ${error.message}`);
  }

  return data as Release;
}
