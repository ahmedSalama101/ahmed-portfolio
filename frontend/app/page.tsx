import ContactForm from "@/components/ContactForm";
import VitrineScene from "@/components/VitrineScene";
import { loadPortfolio } from "@/lib/api";
import { HeroWords, Lift, Reveal } from "@/components/Motion";

export default async function Home() {
  let data: Awaited<ReturnType<typeof loadPortfolio>>;
  try {
    data = await loadPortfolio();
  } catch {
    return (
      <main className="error-shell">
        <p className="eyebrow">AHMED SALAMA · PORTFOLIO</p>
        <h1>Building thoughtful digital experiences.</h1>
        <p>The content service is temporarily unavailable. Please try again shortly.</p>
      </main>
    );
  }

  const { profile, skills, projects } = data;
  const first = profile.name.split(" ")[0];
  const skillCount = skills.reduce((n, group) => n + group.items.length, 0);

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <a href="#top" className="brand-mark" aria-label={profile.name + " home"}>
            <span className="brand-symbol">A<span>.</span></span>
            <span>{profile.name}</span>
          </a>
          <nav aria-label="Main navigation">
            <a href="#work">Selected work</a>
            <a href="#about">About</a>
            <a href="#skills">Expertise</a>
            <a className="nav-contact" href="#contact">Let&apos;s talk <span aria-hidden="true">↗</span></a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero-section page-width">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> SOFTWARE DEVELOPER · EGYPT</p>
            <HeroWords light={`Hello, I'm ${first}.`} bold="I build for the web, and beyond." />
            <p className="hero-summary">{profile.summary}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#work">Explore my work <span aria-hidden="true">↘</span></a>
              <a className="button button-quiet" href="#contact">Get in touch <span aria-hidden="true">↗</span></a>
            </div>
            <div className="hero-meta">
              <span>{profile.location}</span>
              <span className="meta-separator" />
              <a href={profile.github} target="_blank" rel="noreferrer">GitHub profile ↗</a>
            </div>
          </div>
          <div className="hero-visual">
            <div className="visual-topline"><span>THE DEVELOPER / IN 3D</span><span>01 / 03</span></div>
            <VitrineScene />
            <div className="visual-caption"><span>AHMED SALAMA / 3D AVATAR</span><span>DRAG TO ROTATE</span></div>
          </div>
          <div className="hero-index" aria-hidden="true">01</div>
        </section>

        <section className="metrics page-width" aria-label="Portfolio overview">
          <div><strong>{projects.length.toString().padStart(2, "0")}</strong><span>Selected projects</span></div>
          <div><strong>{skillCount.toString().padStart(2, "0")}+</strong><span>Tools & technologies</span></div>
          <div><strong>CS50</strong><span>Harvard coursework</span></div>
          <div><strong>01</strong><span>Curiosity-driven builder</span></div>
        </section>

        <section id="work" className="section page-width">
          <Reveal>
            <div className="section-heading">
              <div><p className="eyebrow">A FEW THINGS I'VE MADE</p><h2>Selected work<span className="accent-dot">.</span></h2></div>
              <p className="section-aside">A selection of projects, experiments and ideas brought to life through code.</p>
            </div>
          </Reveal>
          <div className="project-grid">
            {projects.map((project, index) => (
              <Lift key={project.slug}>
                <article className="project-card">
                  <div className="project-card-top"><span>PROJECT / {String(index + 1).padStart(2, "0")}</span><span>{project.visibility === "public" ? "OPEN SOURCE ↗" : "PRIVATE"}</span></div>
                  <div className="project-monogram" aria-hidden="true">{project.name.slice(0, 1).toUpperCase()}</div>
                  <div className="project-content">
                    <p className="project-kind">{project.kind}</p>
                    <h3>{project.name}</h3>
                    <p className="project-description">{project.description}</p>
                    <ul className="project-tags">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul>
                    {project.repo_url && <a className="text-link" href={project.repo_url} target="_blank" rel="noreferrer">Explore repository <span aria-hidden="true">↗</span></a>}
                  </div>
                </article>
              </Lift>
            ))}
          </div>
        </section>

        <section id="about" className="section about-section">
          <div className="page-width">
            <Reveal><div className="section-heading"><div><p className="eyebrow">A LITTLE ABOUT ME</p><h2>More than<br />just code<span className="accent-dot">.</span></h2></div><p className="section-aside">I enjoy understanding how things work, finding the right abstractions, and turning complex ideas into useful products.</p></div></Reveal>
            <div className="about-grid">
              <div className="about-statement"><span className="quote-mark">“</span><p>{profile.summary}</p></div>
              <div className="about-details">
                <h3>What shapes my work</h3>
                <ul className="highlight-list">{profile.highlights.map((item) => <li key={item}><span>↗</span>{item}</li>)}</ul>
                <h3>How I work</h3>
                <ul className="project-tags">{profile.strengths.map((item) => <li key={item}>{item}</li>)}</ul>
                <h3>Currently learning</h3>
                <ul className="learning-list">{profile.learning.map((item) => <li key={item.name}><strong>{item.provider}</strong><span>{item.name}</span></li>)}</ul>
              </div>
            </div>
          </div>
        </section>

        <section id="skills" className="section page-width">
          <Reveal><div className="section-heading"><div><p className="eyebrow">TOOLS OF THE TRADE</p><h2>My toolkit<span className="accent-dot">.</span></h2></div><p className="section-aside">Technologies I use to design, build, ship and keep learning.</p></div></Reveal>
          <div className="skills-grid">
            {skills.map((group, index) => <article className="skill-card" key={group.category}><span className="skill-index">{String(index + 1).padStart(2, "0")}</span><h3>{group.category}</h3><ul className="project-tags">{group.items.map((item) => <li key={item}>{item}</li>)}</ul></article>)}
          </div>
        </section>

        <section id="contact" className="contact-section">
          <div className="page-width">
            <Reveal><p className="eyebrow">HAVE A GOOD ONE IN MIND?</p><h2>Let&apos;s make<br />something matter<span className="accent-dot">.</span></h2></Reveal>
            <div className="contact-grid">
              <div><p className="contact-intro">Have a project, an opportunity, or just want to exchange ideas? My inbox is open.</p><a className="contact-email" href={`mailto:${profile.contact_email}`}>{profile.contact_email} ↗</a><a className="contact-github" href={profile.github} target="_blank" rel="noreferrer">Find me on GitHub ↗</a></div>
              <div className="contact-form-wrap"><ContactForm email={profile.contact_email} /></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer"><div className="page-width"><a className="brand-mark" href="#top"><span className="brand-symbol">A<span>.</span></span><span>{profile.name}</span></a><p>Designed with intent. Built with code.</p><span>© {new Date().getFullYear()} {profile.name}</span></div></footer>
    </>
  );
}
