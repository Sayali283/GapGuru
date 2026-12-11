import type { Metadata } from "next";
import Image from "next/image";
import "./globals.css";
import { AppStateProvider } from "@/context/AppStateContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { LenisGsapProvider } from "@/components/motion/LenisGsapProvider";

export const metadata: Metadata = {
  title: "GapGuru // MINDTRACE — Neural Learning Companion",
  description:
    "Understand the thinking. Transform the learning. AI-powered personalised learning with MINDTRACE misconception detection and 3D neural cartography.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#030712] font-sans text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        {/* Global Futuristic Cosmos Background Image + Cyber Grid */}
        <div className="pointer-events-none fixed inset-0 -z-20">
          <Image
            src="/images/bg-cosmos.jpg"
            alt=""
            fill
            priority
            className="object-cover opacity-55 transition-opacity duration-500 [html.light_&]:opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/70 via-[#030712]/55 to-[#030712]/90 transition-colors duration-500 [html.light_&]:from-[#eef4ff]/85 [html.light_&]:via-[#e2edff]/75 [html.light_&]:to-[#dbeafe]/90" />
          <div className="cyber-grid absolute inset-0 opacity-60" />
        </div>

        <ThemeProvider>
          <AppStateProvider>
            <LenisGsapProvider>{children}</LenisGsapProvider>
          </AppStateProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
