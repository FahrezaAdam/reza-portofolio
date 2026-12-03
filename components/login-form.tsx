"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/theme-toggle";

export function LoginForm({ isConfigured }: { isConfigured: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isConfigured) {
      setError(
        "Environment variable Supabase belum diisi. Cek .env.local terlebih dahulu.",
      );
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal login.");
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-between gap-8 bg-background px-6 py-10 text-on-background">
      <div className="flex w-full max-w-[448px] items-center justify-between">
        <Link
          href="/"
          className="text-xs font-medium uppercase tracking-[0.14em] text-on-surface-variant transition-colors hover:text-on-surface"
        >
          ← Back to Portfolio
        </Link>
        <ThemeToggle className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-outline-variant text-on-surface-variant transition-colors hover:border-on-surface hover:text-on-surface" />
      </div>

      <section className="w-full max-w-[448px] rounded-2xl border border-outline-variant bg-surface p-8 shadow-sm">
        <p className="font-code-sm text-xs uppercase tracking-[0.16em] text-on-surface-variant">
          Portfolio CMS
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-on-surface">
          Admin Login
        </h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          Masuk dengan akun Supabase Auth untuk mengelola project, experience,
          dan file CV.
        </p>

        {!isConfigured && (
          <div className="mt-5 rounded-xl border border-error/40 bg-error/10 p-3.5 text-xs leading-relaxed text-error">
            <code>NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> belum diatur di{" "}
            <code>.env.local</code>.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full rounded-xl border border-outline-variant bg-background px-3.5 py-2.5 text-sm text-on-surface outline-none transition-colors focus:border-on-surface"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-on-surface-variant"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-outline-variant bg-background py-2.5 pr-16 pl-3.5 text-sm text-on-surface outline-none transition-colors focus:border-on-surface"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-xs font-medium text-on-surface-variant hover:text-on-surface"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-error/40 bg-error/10 px-3.5 py-2.5 text-xs text-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !isConfigured}
            className="w-full cursor-pointer rounded-full bg-on-surface px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </section>

      <div className="w-full max-w-[448px] text-center text-xs text-on-surface-variant">
        Protected by Supabase Auth &amp; Row Level Security
      </div>
    </main>
  );
}
