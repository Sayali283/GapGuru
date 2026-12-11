"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { StudentShell } from "@/components/layout/StudentShell";
import { useAppState } from "@/context/AppStateContext";

export default function StudentGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { profile, hydrated } = useAppState();

  useEffect(() => {
    if (hydrated && !profile.isAuthenticated) {
      router.replace("/login");
    }
  }, [hydrated, profile.isAuthenticated, router]);

  if (!hydrated || !profile.isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center font-mono text-xs text-cyan-400">
        Verifying session...
      </div>
    );
  }

  return <StudentShell>{children}</StudentShell>;
}
