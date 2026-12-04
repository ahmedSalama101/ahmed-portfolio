export type Profile = {
  name: string;
  title: string;
  location: string;
  summary: string;
  highlights: string[];
  github: string;
  strengths: string[];
  learning: { name: string; provider: string }[];
  contact_email: string;
};

export type SkillGroup = { category: string; items: string[] };

export type Project = {
  slug: string;
  name: string;
  kind: string;
  description: string;
  stack: string[];
  visibility: "public" | "private";
  repo_url: string | null;
};

// Server-side calls go straight to the Rust service.
const API_URL = process.env.API_URL ?? "http://localhost:8080";

async function get<T>(path: string): Promise<T> {
  const cache = process.env.STATIC_EXPORT === "true" ? "force-cache" : "no-store";
  const res = await fetch(`${API_URL}${path}`, { cache });
  if (!res.ok) throw new Error(`API ${path} failed with ${res.status}`);
  return res.json() as Promise<T>;
}

export async function loadPortfolio() {
  const [profile, skills, projects] = await Promise.all([
    get<Profile>("/api/profile"),
    get<SkillGroup[]>("/api/skills"),
    get<Project[]>("/api/projects"),
  ]);
  return { profile, skills, projects };
}
