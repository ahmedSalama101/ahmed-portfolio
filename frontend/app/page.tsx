import ContactForm from "@/components/ContactForm";
import { loadPortfolio } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function Home() {
  let data: Awaited<ReturnType<typeof loadPortfolio>>;
  try {
    data = await loadPortfolio();
  } catch {
    return (
      <main className="container unavailable">
        <h1>Ahmed Salama</h1>
        <p>The content service is not reachable right now. Please try again in a moment.</p>
      </main>
    );
  }
  const { profile, skills, projects } = data;
  const initials = profile.name
    .split(" ")
    .map((p) => p[0])
    .join("");

  return (
    <>
      <header className="nav">
        <div className="container nav-inner">
          <a href="#top" className="brand">
            <span className="avatar sm">{initials}</span> {profile.name}
          </a>
          <nav>
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero container">
          <p className="eyebrow">{profile.location}</p>
          <h1>
            Hi, I&apos;m <span className="grad">{profile.name}</span>.
            <br />
            {profile.title}.
          </h1>
          <p className="lead">{profile.summary}</p>
          <div className="cta">
            <a className="btn btn-primary" href="#contact">Get in touch</a>
            <a className="btn" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
            <a className="btn" href="#projects">See my work</a>
          </div>
        </section>

        <section id="about" className="container section">
          <h2>About</h2>
          <div className="about-grid">
            <div className="card">
              <h3>Highlights</h3>
              <ul className="checks">
                {profile.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
            <div className="card">
              <h3>How I work</h3>
              <ul className="chips">
                {profile.strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <h3 className="mt">Learning</h3>
              <ul className="plain">
                {profile.learning.map((l) => (
                  <li key={l.name}>
                    <strong>{l.provider}</strong> {l.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="skills" className="container section">
          <h2>Skills</h2>
          <div className="skills-grid">
            {skills.map((g) => (
              <div className="card" key={g.category}>
                <h3>{g.category}</h3>
                <ul className="chips">
                  {g.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="projects" className="container section">
          <h2>Projects</h2>
          <div className="projects-grid">
            {projects.map((p) => (
              <article className="card project" key={p.slug}>
                <div className="project-head">
                  <h3>{p.name}</h3>
                  <span className={`badge ${p.visibility}`}>{p.visibility === "public" ? "Open source" : "Private"}</span>
                </div>
                <p className="kind">{p.kind}</p>
                <p>{p.description}</p>
                <ul className="chips small">
                  {p.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                {p.repo_url && (
                  <a className="link" href={p.repo_url} target="_blank" rel="noreferrer">
                    View source &rarr;
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        <section id="contact" className="container section">
          <h2>Contact</h2>
          <div className="contact-grid">
            <div>
              <p className="lead small">
                Hiring, or just want to talk about a role? Send a message and I will reply as soon as I can.
              </p>
              <p>
                <a className="link" href={`mailto:${profile.contact_email}`}>{profile.contact_email}</a>
              </p>
              <p>
                <a className="link" href={profile.github} target="_blank" rel="noreferrer">github.com/ahmedSalama101</a>
              </p>
            </div>
            <div className="card">
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} {profile.name}. Built with Next.js and Rust.</p>
        </div>
      </footer>
    </>
  );
}
