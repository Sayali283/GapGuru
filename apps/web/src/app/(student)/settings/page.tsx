"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Globe2, RotateCcw, Save } from "lucide-react";
import { useAppState } from "@/context/AppStateContext";
import { apiClient, getStoredToken } from "@/lib/api/client";
import { SupportedLanguage } from "@/types/gapguru";

export default function SettingsPage() {
  const { profile, setProfile, resetDemoState, backendOnline } = useAppState();
  const [name, setName] = useState(profile.name);
  const [educationLevel, setEducationLevel] = useState(profile.educationLevel);
  const [lang, setLang] = useState<SupportedLanguage>(profile.preferredLanguage);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(profile.name);
    setEducationLevel(profile.educationLevel);
    setLang(profile.preferredLanguage);
  }, [profile.name, profile.educationLevel, profile.preferredLanguage]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const nextName = name.trim() || profile.name;
    const nextEdu = educationLevel.trim() || profile.educationLevel;

    setSaving(true);
    try {
      if (backendOnline && getStoredToken()) {
        const updated = await apiClient.updateMe({
          name: nextName,
          education_level: nextEdu,
          preferred_language: lang,
        });
        setProfile((prev) => ({
          ...prev,
          name: updated.name,
          educationLevel: updated.education_level,
          preferredLanguage: updated.preferred_language,
        }));
      } else {
        setProfile((prev) => ({
          ...prev,
          name: nextName,
          educationLevel: nextEdu,
          preferredLanguage: lang,
        }));
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-cyan-300">
          Preferences
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">Settings</h1>
      </div>

      <form onSubmit={handleSave} className="glass-panel space-y-5 rounded-xl p-6">
        <div>
          <label htmlFor="settings-name" className="mb-1.5 block font-mono text-xs text-slate-300">
            Student Name
          </label>
          <input
            id="settings-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label htmlFor="settings-education" className="mb-1.5 block font-mono text-xs text-slate-300">
            Education Level
          </label>
          <input
            id="settings-education"
            name="educationLevel"
            type="text"
            value={educationLevel}
            onChange={(e) => setEducationLevel(e.target.value)}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <span className="mb-2 flex items-center gap-2 font-mono text-xs text-slate-300">
            <Globe2 className="h-3.5 w-3.5 text-cyan-400" />
            AI Tutor &amp; MINDTRACE Language
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "en", label: "English" },
              { id: "hi", label: "हिंदी (Hindi)" },
              { id: "mr", label: "मराठी (Marathi)" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLang(opt.id as SupportedLanguage)}
                className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                  lang === opt.id
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                    : "border-slate-800 bg-slate-950/70 text-slate-400"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
          <button
            type="button"
            onClick={resetDemoState}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-5 py-2.5 text-xs font-semibold text-slate-950 disabled:opacity-50"
          >
            {saved ? (
              <>
                <CheckCircle2 className="h-4 w-4" /> Saved
              </>
            ) : (
              <>
                <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Profile"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
