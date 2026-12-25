"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, Music2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError("Unable to sign in. Check your email and password.");
      setLoading(false);
      return;
    }

    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <main className="grid min-h-screen bg-[#f5f1e8] md:grid-cols-2">
      <section className="flex min-h-screen flex-col justify-between bg-[#211b17] px-8 py-9 text-[#f5f1e8] md:px-14 md:py-12">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center border border-[#a58a61] text-[#c7b99f]">
            <Music2 size={21} />
          </div>
          <div>
            <p className="display-font text-xl tracking-wide">studioflow</p>
            <p className="eyebrow mt-1 text-[#a58a61]">Creative operations</p>
          </div>
        </div>

        <div className="max-w-lg py-16">
          <p className="eyebrow text-[#a58a61]">Your creative workspace</p>
          <h1 className="display-font mt-6 text-5xl leading-tight md:text-6xl">
            Every great
            <br />
            release begins
            <br />
            <span className="italic text-[#c7b99f]">with an idea.</span>
          </h1>
          <p className="mt-7 max-w-sm text-sm leading-7 text-[#b5a99a]">
            Bring your creative projects, marketing and releases together in one
            considered space.
          </p>
        </div>

        <p className="eyebrow text-[#82786d]">
          STUDIOFLOW © 2026 — MADE FOR THE CREATIVE PROCESS.
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-6 py-16 md:px-12">
        <div className="w-full max-w-md">
          <div className="mb-10 flex h-12 w-12 items-center justify-center border border-[#d8cebf] text-[#8d7759]">
            <LockKeyhole size={21} strokeWidth={1.4} />
          </div>

          <p className="eyebrow text-[#a58a61]">Private workspace</p>
          <h2 className="display-font mt-3 text-4xl text-[#211b17]">
            Welcome back.
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#82786d]">
            Sign in to continue managing your creative releases.
          </p>

          <form onSubmit={handleSubmit} className="mt-10 space-y-6">
            <div>
              <label
                htmlFor="email"
                className="eyebrow mb-2 block text-[#82786d]"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#d8cebf] bg-transparent px-4 py-3 text-sm text-[#211b17] outline-none transition placeholder:text-[#aaa092] focus:border-[#a58a61]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="eyebrow mb-2 block text-[#82786d]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="w-full border border-[#d8cebf] bg-transparent px-4 py-3 text-sm text-[#211b17] outline-none transition placeholder:text-[#aaa092] focus:border-[#a58a61]"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-between bg-[#211b17] px-5 py-4 text-sm text-[#f5f1e8] transition hover:bg-[#49382c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in to workspace"}
              <ArrowRight size={17} />
            </button>
          </form>

          <p className="mt-8 text-xs leading-5 text-[#82786d]">
            Access is restricted to authorised studio members. Contact your
            workspace administrator if you need assistance.
          </p>
        </div>
      </section>
    </main>
  );
}
