import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GapGuru — Personalised Learning with MINDTRACE",
  description:
    "Understand the thinking. Transform the learning. Diagnostic assessments, multilingual AI tutoring, and MINDTRACE misconception correction.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
