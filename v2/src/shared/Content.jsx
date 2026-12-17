import {
  site,
  hero,
  experience,
  projects,
  skills,
  education,
  certifications,
  contact,
} from './content.js';

export function Header() {
  return (
    <header className="topbar">
      <a className="mark" href="#top">
        <span className="mark-dot" />
        {site.name}
      </a>
      <nav className="nav">
        <a href="#experience">01 Experience</a>
        <a href="#projects">02 Projects</a>
        <a href="#skills">03 Skills</a>
        <a href="#education">04 Education</a>
        <a href="#contact">05 Contact</a>
      </nav>
      <span className="corner">Bengaluru, IN</span>
    </header>
  );
}

export function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-inner">
        <p className="chip">
          <span className="chip-dot" />
          {site.availability}
        </p>
        <h1>
          <span>Yasar Ameen</span>
          <span>H N</span>
        </h1>
        <p className="role">{hero.roleLine}</p>
        <p className="lede">{hero.description}</p>
        <div className="cta">
          <a className="btn" href="#projects">
            View projects
          </a>
          <a className="btn ghost" href={site.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a className="btn ghost" href={site.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </div>
        <dl className="facts">
          {hero.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="hero-word" aria-hidden="true">
        Agentic systems
      </p>
      <p className="scroll-hint" aria-hidden="true">
        <i />
        Scroll to route
      </p>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" className="sec" data-n="01">
      <p className="sec-label">01 / Progression</p>
      <h2 className="sec-title">AI engineering now; software and data before that. Three roles in a row.</h2>
      <ol className="track">
        {experience.map((x) => (
          <li key={x.role + x.company} className={x.current ? 'node live' : 'node'}>
            <span className="node-dot" aria-hidden="true" />
            <div className="node-body">
              <p className="node-period">
                {x.period}
                {x.current ? <span className="node-flag">live</span> : null}
              </p>
              <h3>{x.role}</h3>
              <p className="node-co">
                {x.company}
                {x.place ? ` · ${x.place}` : ''}
              </p>
              {x.summary ? <p className="node-sum">{x.summary}</p> : null}
              {x.highlights.length ? (
                <ul className="node-list">
                  {x.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              ) : null}
              <ul className="tags">
                {x.technologies.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Projects() {
  return (
    <section id="projects" className="sec" data-n="02">
      <p className="sec-label">02 / Mission select</p>
      <h2 className="sec-title">Three builds I can walk through end to end.</h2>
      <div className="missions">
        {projects.map((p, i) => (
          <article key={p.title} className="mission">
            <div className="m-head">
              <span className="m-idx">MSN {String(i + 1).padStart(2, '0')}</span>
              <span className={p.shot ? 'm-state live' : 'm-state doc'}>
                {p.shot ? 'running' : 'doc only'}
              </span>
            </div>
            <div className="m-media">
              <img
                src={p.shot || p.fig}
                alt={p.shot ? `${p.title}, running locally` : `${p.title} architecture diagram`}
                loading="lazy"
              />
            </div>
            <div className="m-body">
              <h3>{p.title}</h3>
              <p className="m-sub">{p.subtitle}</p>
              <dl className="m-stats">
                <div>
                  <dt>Stack</dt>
                  <dd>{p.tags.slice(0, 4).join(' · ')}</dd>
                </div>
                <div>
                  <dt>Does</dt>
                  <dd>{p.does}</dd>
                </div>
                <div>
                  <dt>Proof</dt>
                  <dd>{p.proof}</dd>
                </div>
              </dl>
              <p className="m-note">{p.shotNote}</p>
              <div className="m-actions">
                {p.link ? (
                  <a className="btn ghost" href={p.link} target="_blank" rel="noreferrer">
                    Open repository
                  </a>
                ) : (
                  <span className="btn ghost off">No public repository</span>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Skills() {
  return (
    <section id="skills" className="sec" data-n="03">
      <p className="sec-label">03 / Loadout</p>
      <h2 className="sec-title">
        What I have used in projects and internships. Where a skill is early-stage, I have marked it rather than listed it flat.
      </h2>
      <div className="loadout">
        {skills.map((g, i) => (
          <div key={g.category} className="slot">
            <p className="slot-id">Slot {String(i + 1).padStart(2, '0')}</p>
            <h3>{g.category}</h3>
            <ul>
              {g.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Education() {
  return (
    <section id="education" className="sec sec-small" data-n="04">
      <p className="sec-label">04 / Education</p>
      <div className="edu-strip">
        {education.map((e) => (
          <div key={e.degree} className="edu-row">
            <span className="edu-period">{e.period}</span>
            <span className="edu-deg">{e.degree}</span>
            <span className="edu-inst">{e.institution}</span>
          </div>
        ))}
      </div>
      <p className="certs-line">{certifications.join('  ·  ')}</p>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="sec" data-n="05">
      <p className="sec-label">05 / Comms</p>
      <div className="comms">
        <p className="comms-state">
          <span className="comms-dot" />
          channel open
        </p>
        <h2 className="comms-title">{contact.line}</h2>
        <p className="comms-sub">{contact.subtitle}</p>
        <div className="comms-links">
          <a className="btn" href={`mailto:${site.email}`}>
            Transmit · {site.email}
          </a>
          <a className="btn ghost" href={site.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a className="btn ghost" href={site.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </div>
      <footer className="foot">
        {site.name} · 2026 · {site.location}
      </footer>
    </section>
  );
}
