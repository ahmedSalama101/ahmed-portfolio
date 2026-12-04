import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";
import "./globals.css";

const serif = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["opsz"] });
const sans = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "Ahmed Salama | Full-Stack Developer",
  description:
    "Portfolio of Ahmed Salama, a self-taught full-stack developer building with Next.js, React, TypeScript, Django and Rust.",
  openGraph: {
    title: "Ahmed Salama | Full-Stack Developer",
    description: "Self-taught full-stack developer. Next.js, React, TypeScript, Django and Rust.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#86d0b3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
