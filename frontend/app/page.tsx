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
      <main className="mx-auto w-[min(1120px,90vw)] py-32">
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
      <header className="sticky top-0 z-10 bg-mint/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-[min(1120px,90vw)] items-center justify-center md:justify-between">
          <a href="#top" className="hidden font-display text-lg font-bold md:block">{profile.name}</a>
          <nav className="flex gap-3.5 text-[0.85rem] font-semibold md:gap-6 md:text-[0.95rem] [&_a:hover]:underline [&_a]:underline-offset-4">
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto grid w-[min(1120px,90vw)] grid-cols-1 items-center gap-6 pt-8 md:min-h-[min(calc(100svh-64px),760px)] md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:pt-6">
          <div>
            <HeroWords light={`Hello, I am ${first},`} bold="a self-taught full-stack developer" />
            <p className="mb-7 max-w-[520px] text-xl font-semibold">{profile.summary}</p>
            <div className="flex flex-wrap gap-2.5">
              <a className="pill pill-solid" href="#contact">Get in touch</a>
              <a className="pill" href="#work">See my work</a>
              <a className="pill" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
              <a className="pill" href={`mailto:${profile.contact_email}`}>Email</a>
            </div>
            <p className="mt-5 text-[0.95rem] text-ink-soft">{profile.location}</p>
          </div>
          <div className="flex h-80 min-w-0 self-end overflow-hidden md:h-[min(520px,62vh)]" aria-hidden="true">
            <Clay />
          </div>
        </section>

        <Reveal><section className="mx-auto mt-10 grid w-[min(1120px,90vw)] grid-cols-2 border-y-[1.5px] border-ink md:grid-cols-4 [&>div]:flex [&>div]:flex-col [&>div]:gap-1 [&>div]:border-ink [&>div]:px-5 [&>div]:py-6 [&>div:nth-child(odd)]:border-r-[1.5px] md:[&>div:not(:last-child)]:border-r-[1.5px] [&>div:nth-child(-n+2)]:border-b-[1.5px] md:[&>div]:border-b-0 [&_strong]:font-display [&_strong]:text-[clamp(1.5rem,3vw,2.2rem)] [&_strong]:font-extrabold [&_strong]:leading-tight [&_span]:text-[0.92rem] [&_span]:font-semibold [&_span]:text-ink-soft">
          <div><strong>{projects.length}</strong><span>projects to explore</span></div>
          <div><strong>{skillCount}+</strong><span>tools and technologies</span></div>
          <div><strong>2</strong><span>courses finished: Harvard CS50 and MIT web.lab</span></div>
          <div><strong>Rust + Next.js</strong><span>this site&apos;s own stack</span></div>
        </section></Reveal>

        <section id="work" className="mx-auto w-[min(1120px,90vw)] pt-14 md:pt-20">
          <Reveal><h2 className="mb-7 text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold tracking-tight">Projects</h2></Reveal>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] gap-5 [&>div]:h-full">
            {projects.map((p, i) => (
              <Lift key={p.slug}><article className="card flex h-full flex-col gap-2 rounded-[28px] p-7">
                <p className="mb-2 flex justify-between text-xs font-bold tracking-widest text-ink-soft uppercase">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>{p.visibility === "public" ? "Open source" : "Private project"}</span>
                </p>
                <h3 className="text-2xl font-bold">{p.name}</h3>
                <p className="m-0 font-bold text-cobalt">{p.kind}</p>
                <p className="mt-1 mb-3">{p.description}</p>
                <ul className="tags">
                  {p.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                {p.repo_url && (
                  <a className="pill pill-solid mt-auto self-start" href={p.repo_url} target="_blank" rel="noreferrer">
                    View source
                  </a>
                )}
              </article></Lift>
            ))}
          </div>
        </section>

        <section id="about" className="mx-auto w-[min(1120px,90vw)] pt-14 md:pt-20">
          <Reveal><h2 className="mb-7 text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold tracking-tight">About me</h2></Reveal>
          <div className="grid grid-cols-1 items-start gap-7 md:grid-cols-2">
            <div>
              <ul className="m-0 list-none p-0 [&>li]:border-t-[1.5px] [&>li]:border-ink [&>li]:py-4 [&>li]:text-lg [&>li]:font-semibold [&>li:last-child]:border-b-[1.5px]">
                {profile.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mt-5 mb-2.5 text-lg font-bold first:mt-0">How I work</h3>
              <ul className="tags">
                {profile.strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <h3 className="mt-5 mb-2.5 text-lg font-bold first:mt-0">Learning</h3>
              <ul className="m-0 list-none p-0 [&_li]:mb-1.5 [&_strong]:mr-1.5">
                {profile.learning.map((l) => (
                  <li key={l.name}>
                    <strong>{l.provider}</strong> {l.name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="skills" className="mx-auto w-[min(1120px,90vw)] pt-14 md:pt-20">
          <Reveal><h2 className="mb-7 text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold tracking-tight">Skills</h2></Reveal>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-4">
            {skills.map((g) => (
              <div className="card" key={g.category}>
                <h3 className="mb-2.5 text-xl font-bold">{g.category}</h3>
                <ul className="tags">
                  {g.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="mx-auto w-[min(1120px,90vw)] pt-14 md:pt-20">
          <Reveal><h2 className="mb-7 text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold tracking-tight">Get in touch</h2></Reveal>
          <div className="grid grid-cols-1 items-start gap-7 md:grid-cols-2">
            <div>
              <p className="mb-7 max-w-[520px] text-xl font-semibold">
                Hiring, or just want to talk about a role? Send a message and I will reply as soon as I can.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <a className="pill pill-solid" href={`mailto:${profile.contact_email}`}>{profile.contact_email}</a>
                <a className="pill" href={profile.github} target="_blank" rel="noreferrer">github.com/ahmedSalama101</a>
              </div>
            </div>
            <div className="card">
              <ContactForm email={profile.contact_email} />
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-20 border-t-[1.5px] border-ink py-7 text-sm font-semibold">
        <div className="mx-auto w-[min(1120px,90vw)]">
          <p>&copy; {new Date().getFullYear()} {profile.name}. Built with Next.js and Rust.</p>
        </div>
      </footer>
    </>
  );
}
