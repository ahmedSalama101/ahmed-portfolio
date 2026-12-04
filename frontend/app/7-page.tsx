import ContactForm from "@/components/ContactForm";
import { loadPortfolio } from "@/lib/api";
import Clay from "@/components/Clay";
import { HeroWords, Lift, Reveal } from "@/components/Motion";

export default async function Home() {
  let data: Awaited<ReturnType<typeof loadPortfolio>>;
  try {
    data = await loadPortfolio();
  } catch {
    return (
      <main className="wrap unavailable">
        <h1>Ahmed Salama</h1>
        <p>The content service is not reachable right now. Please try again in a moment.</p>
      </main>
    );
  }
  const { profile, skills, projects } = data;
  const first = profile.name.split(" ")[0];
  const skillCount = skills.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a href="#top" className="brand">{profile.name}</a>
          <nav>
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero wrap">
          <div className="hero-text">
            <HeroWords light={`Hello, I am ${first},`} bold="a self-taught full-stack developer" />
            <p className="tagline">{profile.summary}</p>
            <div className="pills">
              <a className="pill pill-solid" href="#contact">Get in touch</a>
              <a className="pill" href="#work">See my work</a>
              <a className="pill" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
              <a className="pill" href={`mailto:${profile.contact_email}`}>Email</a>
            </div>
            <p className="where">{profile.location}</p>
          </div>
          <div className="clay" aria-hidden="true">
            <Clay />
          </div>
        </section>

        <Reveal><section className="wrap stats" aria-label="At a glance">
          <div><strong>{projects.length}</strong><span>projects to explore</span></div>
          <div><strong>{skillCount}+</strong><span>tools and technologies</span></div>
          <div><strong>2</strong><span>courses finished: Harvard CS50 and MIT web.lab</span></div>
          <div><strong>Rust + Next.js</strong><span>this site&apos;s own stack</span></div>
        </section></Reveal>

        <section id="work" className="wrap section">
          <Reveal><h2>Projects <small>click to read more</small></h2></Reveal>
          <div className="cases">
            {projects.map((p, i) => (
              <Lift key={p.slug}><article className="case">
                <p className="case-meta">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>{p.visibility === "public" ? "Open source" : "Private project"}</span>
                </p>
                <h3>{p.name}</h3>
                <p className="kind">{p.kind}</p>
                <p className="desc">{p.description}</p>
                <ul className="tags">
                  {p.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                {p.repo_url && (
                  <a className="pill pill-solid" href={p.repo_url} target="_blank" rel="noreferrer">
                    View source
                  </a>
                )}
              </article></Lift>
            ))}
          </div>
        </section>

        <section id="about" className="wrap section">
          <Reveal><h2>About me</h2></Reveal>
          <div className="two">
            <div>
              <ul className="list">
                {profile.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="sub">How I work</h3>
              <ul className="tags">
                {profile.strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <h3 className="sub">Learning</h3>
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

        <section id="skills" className="wrap section">
          <Reveal><h2>Skills</h2></Reveal>
          <div className="skills">
            {skills.map((g) => (
              <div className="skill-card" key={g.category}>
                <h3>{g.category}</h3>
                <ul className="tags">
                  {g.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="wrap section">
          <Reveal><h2>Get in touch</h2></Reveal>
          <div className="two">
            <div>
              <p className="tagline">
                Hiring, or just want to talk about a role? Send a message and I will reply as soon as I can.
              </p>
              <div className="pills">
                <a className="pill pill-solid" href={`mailto:${profile.contact_email}`}>{profile.contact_email}</a>
                <a className="pill" href={profile.github} target="_blank" rel="noreferrer">github.com/ahmedSalama101</a>
              </div>
            </div>
            <div className="skill-card">
              <ContactForm email={profile.contact_email} />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">
          <p>&copy; {new Date().getFullYear()} {profile.name}. Built with Next.js and Rust.</p>
        </div>
      </footer>
    </>
  );
}
