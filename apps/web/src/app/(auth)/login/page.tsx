"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, Lock, Mail, Sparkles } from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { apiClient, setStoredToken } from "@/lib/api/client";
import { Floating3DScene } from "@/components/motion/Floating3DScene";
import { Tilt3DCard } from "@/components/motion/Tilt3DCard";

export default function LoginPage() {
  const router = useRouter();
  const { setProfile, refreshFromBackend } = useAppState();
  const [email, setEmail] = useState("aarav.k@college.edu");
  const [password, setPassword] = useState("demo1234");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.includes("@") || password.length < 4) {
      setError("Please enter a valid college email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.login(email, password);
      setStoredToken(res.access_token);
      setProfile({
        name: res.user.name,
        email: res.user.email,
        educationLevel: res.user.education_level,
        preferredLanguage: res.user.preferred_language,
        isAuthenticated: true,
      });
      await refreshFromBackend();
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <Floating3DScene />

      <div className="relative z-10 w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-cyan-300 hover:text-cyan-200"
        >
          <Compass className="h-4 w-4" />
          Back to GapGuru
        </Link>

        <Tilt3DCard intensity={8}>
          <div className="glass-panel rounded-3xl p-8">
            <h1 className="text-2xl font-bold text-white">
              Sign in to GapGuru
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Demo credentials pre-filled (`aarav.k@college.edu` / `demo1234`), or register a new account.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block font-mono text-xs text-slate-300">
                  College Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 py-2.5 pl-10 pr-4 text-sm text-slate-100 outline-none focus:border-cyan-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-xs text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 py-2.5 pl-10 pr-4 text-sm text-slate-100 outline-none focus:border-cyan-400"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_25px_rgba(34,211,238,0.35)] transition hover:brightness-110 disabled:opacity-50"
              >
                {loading ? "Authenticating..." : "Enter Neural Workspace"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4 text-xs text-slate-400">
              <span>New student?</span>
              <Link href="/register" className="text-cyan-300 hover:underline">
                Create account & onboarding
              </Link>
            </div>
          </div>
        </Tilt3DCard>
      </div>
    </div>
  );
}
