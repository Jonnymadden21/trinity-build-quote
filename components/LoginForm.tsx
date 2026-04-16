"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      setState("error");
      setErrorMessage(
        "Supabase auth not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your environment.",
      );
      return;
    }
    setState("loading");
    setErrorMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setState("error");
        setErrorMessage(error.message);
        return;
      }
      window.location.href = "/dashboard";
    } catch (err) {
      setState("error");
      setErrorMessage(err instanceof Error ? err.message : "Sign-in failed");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Email
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="trinity-input"
          placeholder="you@trinityautomation.com"
        />
      </div>
      <div>
        <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Password
        </label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="trinity-input"
          placeholder="••••••••"
        />
      </div>
      <button
        type="submit"
        disabled={state === "loading"}
        className="trinity-btn-primary w-full"
      >
        {state === "loading" ? "Signing in..." : "Sign In"}
      </button>
      {state === "error" && (
        <div className="rounded border border-[var(--trinity-red)] bg-[rgba(239,83,80,0.08)] p-3 text-xs text-[var(--trinity-red)]">
          {errorMessage}
        </div>
      )}
    </form>
  );
}
