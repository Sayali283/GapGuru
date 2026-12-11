import { StudentShell } from "@/components/layout/StudentShell";

export default function StudentGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StudentShell>{children}</StudentShell>;
}
