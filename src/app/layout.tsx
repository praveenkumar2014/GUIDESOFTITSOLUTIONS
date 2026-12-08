import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "GuideSoft · AI-era IT Training, Browser Agents & CI/CD",
  description:
    "GuideSoft IT Solutions and Training Center: 100% assured placement through IT software trainings, AI agents, LLM SDK copilot and CI/CD pipelines. Online & classroom, Hyderabad.",
  keywords: [
    "IT training Hyderabad",
    "AI agent course",
    "LLM SDK training",
    "Selenium Playwright course",
    "full stack training",
    "SAP training",
    "GuideSoft",
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-brand-cream text-brand-ink antialiased">
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
