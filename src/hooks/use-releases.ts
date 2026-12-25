"use client";

import { useCallback, useEffect, useState } from "react";
import type { Release } from "@/lib/releases/schema";

interface ReleasesResponse {
  success: boolean;
  data?: Release[];
  message?: string;
}

export function useReleases() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReleases = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/releases", {
        cache: "no-store",
      });

      const result: ReleasesResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Unable to load releases.");
      }

      setReleases(result.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchReleases();
  }, [fetchReleases]);

  return {
    releases,
    loading,
    error,
    refresh: fetchReleases,
  };
}
