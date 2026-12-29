import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";
import "./globals.css";

const serif = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["opsz"] });
const sans = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "Ahmed Salama — Software Developer",
  description: "Ahmed Salama is a software developer building thoughtful digital experiences with modern web technologies, Rust and open-source tools.",
  openGraph: {
    title: "Ahmed Salama — Software Developer",
    description: "Selected work, skills and experiments by Ahmed Salama.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ahmed Salama — Software Developer",
    description: "Selected work, skills and experiments by Ahmed Salama.",
  },
};

export const viewport: Viewport = { themeColor: "#090b12" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
