import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-16 text-center">
      <span className="mb-4 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
        GapGuru MVP • Powered by MINDTRACE
      </span>
      <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
        Understand the thinking. Transform the learning.
      </h1>
      <p className="mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
        Identify topic-level knowledge gaps, learn in English, Hindi, or Marathi, and resolve
        hidden misconceptions with MINDTRACE.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          href="/login"
          className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Create account
        </Link>
      </div>
    </main>
  );
}
