"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, Globe2, GraduationCap, Lock, User } from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { apiClient, setStoredToken } from "@/lib/api/client";
import { SupportedLanguage } from "@/types/gapguru";
import { Floating3DScene } from "@/components/motion/Floating3DScene";
import { Tilt3DCard } from "@/components/motion/Tilt3DCard";

export default function RegisterPage() {
  const router = useRouter();
  const { setProfile, refreshFromBackend } = useAppState();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [educationLevel, setEducationLevel] = useState("B.Tech Computer Science");
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>("en");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiClient.register({
        name: name.trim() || "Student",
        email: email.trim(),
        password,
        education_level: educationLevel,
        preferred_language: preferredLanguage,
      });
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
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <Floating3DScene />

      <div className="relative z-10 w-full max-w-lg">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-cyan-300 hover:text-cyan-200"
        >
          <Compass className="h-4 w-4" />
          Back to GapGuru
        </Link>

        <Tilt3DCard intensity={7}>
          <div className="glass-panel rounded-3xl p-8">
            <h1 className="text-2xl font-bold text-white">
              Create Student Profile
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Set your education level and preferred AI explanation language.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block font-mono text-xs text-slate-300">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Deshmukh"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 py-2.5 pl-10 pr-4 text-sm text-slate-100 outline-none focus:border-cyan-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-xs text-slate-300">
                  College Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@college.edu"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
                  required
                />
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
                    placeholder="Minimum 4 characters"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 py-2.5 pl-10 pr-4 text-sm text-slate-100 outline-none focus:border-cyan-400"
                    minLength={4}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-xs text-slate-300">
                  Education Level
                </label>
                <div className="relative">
                  <GraduationCap className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value)}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 py-2.5 pl-10 pr-4 text-sm text-slate-100 outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 font-mono text-xs text-slate-300">
                  <Globe2 className="h-3.5 w-3.5 text-cyan-400" />
                  Preferred AI Language
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "en", label: "English" },
                    { id: "hi", label: "हिंदी (Hindi)" },
                    { id: "mr", label: "मराठी (Marathi)" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPreferredLanguage(opt.id as SupportedLanguage)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                        preferredLanguage === opt.id
                          ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                          : "border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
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
                {loading ? "Creating Account..." : "Save & Launch Dashboard"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </Tilt3DCard>
      </div>
    </div>
  );
}
