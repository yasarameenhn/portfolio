import { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Certificate,
  CornersOut,
  EnvelopeSimple,
  GithubLogo,
  LinkedinLogo,
  List,
  MapPin,
  X,
} from '@phosphor-icons/react';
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
import {
  ArchitectureModal,
  CopyChannel,
  MagneticAction,
  Reveal,
  RevealItem,
  RevealList,
  SPRING,
} from './motion.jsx';

const NAV_ITEMS = [
  { href: '#experience', num: '01', label: 'Experience' },
  { href: '#projects', num: '02', label: 'Projects' },
  { href: '#skills', num: '03', label: 'Skills' },
  { href: '#education', num: '04', label: 'Education' },
  { href: '#contact', num: '05', label: 'Contact' },
];

const PROJECT_CATEGORIES = [
  { id: 'all', label: 'All builds' },
  { id: 'agentic', label: 'Agentic AI' },
  { id: 'hardware', label: 'Hardware & IoT' },
];

function classifyProject(project) {
  return project.tags.includes('ESP32') ? 'hardware' : 'agentic';
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="mark" href="#top" onClick={() => setMenuOpen(false)}>
          <span className="mark-dot" aria-hidden="true" />
          <span>{site.name}</span>
        </a>

        <nav className="nav" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              <span className="nav-num">{item.num}</span>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="topbar-right">
          <span className="corner">
            <MapPin size={12} weight="bold" aria-hidden="true" />
            {site.location}
          </span>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen ? (
          <motion.nav
            id="mobile-nav"
            className="mobile-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={SPRING}
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
              >
                <span className="nav-num">{item.num}</span>
                <span>{item.label}</span>
                <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
              </a>
            ))}
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

export function Hero() {
  return (
    <section id="top" className="hero">
      <div className="shell hero-grid">
        <div className="hero-inner">
          <p className="availability">
            <span className="availability-dot" aria-hidden="true" />
            {site.availability}
          </p>

          <h1>
            <span>Yasar Ameen</span>
            <span className="hero-surname">H N</span>
          </h1>

          <p className="role">{hero.roleLine}</p>
          <p className="lede">{hero.description}</p>

          <div className="cta">
            <MagneticAction className="btn primary" href="#projects">
              View projects
              <ArrowDownRight size={15} weight="bold" aria-hidden="true" />
            </MagneticAction>
            <MagneticAction
              className="btn ghost"
              href={site.github}
              target="_blank"
              rel="noreferrer"
            >
              <GithubLogo size={15} weight="bold" aria-hidden="true" />
              GitHub
            </MagneticAction>
            <MagneticAction
              className="btn ghost"
              href={site.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              <LinkedinLogo size={15} weight="bold" aria-hidden="true" />
              LinkedIn
            </MagneticAction>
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
      </div>

      <p className="scroll-hint" aria-hidden="true">
        <span className="scroll-line" />
        Scroll to route
      </p>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" className="sec">
      <div className="shell split-layout">
        <Reveal className="split-aside">
          <p className="sec-label">01 / Progression</p>
          <h2 className="sec-title">
            AI engineering now; software and data before that.
          </h2>
          <p className="sec-sub">
            Three consecutive roles spanning agentic AI security, modular Java development, and high-volume data preparation.
          </p>
        </Reveal>

        <RevealList as="ol" className="exp-list">
          {experience.map((job) => (
            <RevealItem
              as="li"
              key={`${job.role}-${job.company}`}
              className={`exp-row${job.current ? ' is-current' : ''}`}
            >
              <div className="exp-top">
                <span className="exp-period">{job.period}</span>
                {job.current ? (
                  <span className="status-badge">Active role</span>
                ) : null}
              </div>

              <div className="exp-head">
                <h3>{job.role}</h3>
                <p className="exp-co">
                  {job.company}
                  {job.place ? ` · ${job.place}` : ''}
                </p>
              </div>

              {job.summary ? <p className="exp-sum">{job.summary}</p> : null}

              {job.highlights.length > 0 ? (
                <ul className="exp-bullets">
                  {job.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}

              <ul className="tag-row">
                {job.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </RevealItem>
          ))}
        </RevealList>
      </div>
    </section>
  );
}

export function Projects() {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [activeProject, setActiveProject] = useState(null);
  const reduced = useReducedMotion();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (category !== 'all' && classifyProject(project) !== category) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        project.title,
        project.subtitle,
        project.description,
        project.does,
        ...project.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query]);

  const lead = filtered[0] || null;
  const secondary = filtered.slice(1);

  return (
    <section id="projects" className="sec">
      <div className="shell">
        <Reveal className="projects-header">
          <div>
            <p className="sec-label">02 / Selected Work</p>
            <h2 className="sec-title">
              Three builds I can walk through end to end.
            </h2>
          </div>

          <div className="projects-controls">
            <div className="filter-tabs" role="tablist" aria-label="Filter projects by domain">
              {PROJECT_CATEGORIES.map((tab) => {
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`filter-tab${active ? ' is-active' : ''}`}
                    onClick={() => setCategory(tab.id)}
                  >
                    {active && !reduced ? (
                      <motion.span
                        layoutId="project-filter-pill"
                        className="filter-tab-bg"
                        transition={SPRING}
                      />
                    ) : null}
                    <span className="filter-tab-text">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="filter-search">
              <label htmlFor="project-stack-filter" className="sr-only">
                Filter projects by stack or keyword
              </label>
              <input
                id="project-stack-filter"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by stack (e.g. LangGraph, ESP32)..."
              />
            </div>
          </div>
        </Reveal>

        {filtered.length === 0 ? (
          <div className="empty-state" role="status">
            <p className="empty-title">No builds match "{query}"</p>
            <p className="empty-copy">
              Clear the keyword filter or switch back to all builds to inspect the full archive.
            </p>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="projects-stack">
            {lead ? (
              <article className="project-lead">
                <div className="project-media-wrap">
                  <img
                    src={lead.shot || lead.fig}
                    alt={
                      lead.shot
                        ? `${lead.title}, running locally`
                        : `${lead.title} architecture diagram`
                    }
                    loading="lazy"
                  />
                  <button
                    type="button"
                    className="inspect-btn"
                    onClick={() => setActiveProject(lead)}
                    aria-label={`Inspect ${lead.title} visual`}
                  >
                    <CornersOut size={14} weight="bold" aria-hidden="true" />
                    Inspect view
                  </button>
                </div>

                <div className="project-body">
                  <div className="project-meta">
                    <span className="project-idx">01 / Flagship</span>
                    <span className={`project-state${lead.shot ? ' is-live' : ''}`}>
                      {lead.shot ? 'Recorded runtime' : 'Architecture doc'}
                    </span>
                  </div>

                  <h3>{lead.title}</h3>
                  <p className="project-sub">{lead.subtitle}</p>
                  <p className="project-desc">{lead.description}</p>

                  <dl className="project-specs">
                    <div>
                      <dt>Mechanism</dt>
                      <dd>{lead.does}</dd>
                    </div>
                    <div>
                      <dt>Evidence</dt>
                      <dd>{lead.proof}</dd>
                    </div>
                  </dl>

                  <ul className="tag-row">
                    {lead.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>

                  <p className="project-note">{lead.shotNote}</p>

                  <div className="project-actions">
                    {lead.link ? (
                      <MagneticAction
                        className="btn ghost"
                        href={lead.link}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open repository
                        <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
                      </MagneticAction>
                    ) : (
                      <span className="repo-muted">Local hardware build · no public repo</span>
                    )}
                  </div>
                </div>
              </article>
            ) : null}

            {secondary.length > 0 ? (
              <div className="projects-pair">
                {secondary.map((project, idx) => (
                  <article key={project.title} className="project-card">
                    <div className="project-media-wrap">
                      <img
                        src={project.shot || project.fig}
                        alt={
                          project.shot
                            ? `${project.title}, running locally`
                            : `${project.title} architecture diagram`
                        }
                        loading="lazy"
                      />
                      <button
                        type="button"
                        className="inspect-btn"
                        onClick={() => setActiveProject(project)}
                        aria-label={`Inspect ${project.title} visual`}
                      >
                        <CornersOut size={14} weight="bold" aria-hidden="true" />
                        Inspect
                      </button>
                    </div>

                    <div className="project-body">
                      <div className="project-meta">
                        <span className="project-idx">
                          {String(idx + 2).padStart(2, '0')}
                        </span>
                        <span className={`project-state${project.shot ? ' is-live' : ''}`}>
                          {project.shot ? 'Recorded runtime' : 'Architecture doc'}
                        </span>
                      </div>

                      <h3>{project.title}</h3>
                      <p className="project-sub">{project.subtitle}</p>
                      <p className="project-desc">{project.description}</p>

                      <dl className="project-specs">
                        <div>
                          <dt>Mechanism</dt>
                          <dd>{project.does}</dd>
                        </div>
                        <div>
                          <dt>Evidence</dt>
                          <dd>{project.proof}</dd>
                        </div>
                      </dl>

                      <ul className="tag-row">
                        {project.tags.slice(0, 6).map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>

                      <p className="project-note">{project.shotNote}</p>

                      <div className="project-actions">
                        {project.link ? (
                          <MagneticAction
                            className="btn ghost"
                            href={project.link}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open repository
                            <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
                          </MagneticAction>
                        ) : (
                          <span className="repo-muted">
                            Team prototype · no public repository
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </div>

      <ArchitectureModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </section>
  );
}

export function Skills() {
  return (
    <section id="skills" className="sec">
      <div className="shell">
        <Reveal className="skills-head">
          <p className="sec-label">03 / Capabilities</p>
          <h2 className="sec-title">
            What I have used in projects and internships.
          </h2>
          <p className="sec-sub">
            Where a skill is early-stage, it is marked explicitly rather than listed flat.
          </p>
        </Reveal>

        <RevealList className="cap-matrix">
          {skills.map((group, idx) => (
            <RevealItem key={group.category} className="cap-row">
              <div className="cap-key">
                <span className="cap-idx">{String(idx + 1).padStart(2, '0')}</span>
                <h3>{group.category}</h3>
              </div>
              <ul className="cap-items">
                {group.items.map((item) => {
                  const isEarly =
                    item.includes('(basic)') ||
                    item.includes('(introductory)') ||
                    item.includes('(conceptual)');
                  return (
                    <li key={item} className={isEarly ? 'is-early' : undefined}>
                      {item}
                    </li>
                  );
                })}
              </ul>
            </RevealItem>
          ))}
        </RevealList>
      </div>
    </section>
  );
}

export function Education() {
  return (
    <section id="education" className="sec sec-compact">
      <div className="shell cred-layout">
        <Reveal className="cred-edu">
          <p className="sec-label">04 / Education</p>
          <div className="edu-list">
            {education.map((entry) => (
              <div key={entry.degree} className="edu-item">
                <span className="edu-period">{entry.period}</span>
                <div>
                  <h3>{entry.degree}</h3>
                  <p>{entry.institution}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal className="cred-certs" delay={0.08}>
          <p className="sec-label">Certifications</p>
          <ul className="cert-list">
            {certifications.map((cert) => (
              <li key={cert}>
                <Certificate size={16} weight="duotone" aria-hidden="true" />
                <span>{cert}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="sec sec-compact">
      <div className="shell contact-split">
        <Reveal className="contact-lead">
          <p className="sec-label">05 / Contact</p>
          <h2 className="contact-title">{contact.line}</h2>
          <p className="contact-sub">{contact.subtitle}</p>
          <div className="contact-cta">
            <MagneticAction
              className="btn primary"
              href={`mailto:${site.email}`}
            >
              <EnvelopeSimple size={16} weight="bold" aria-hidden="true" />
              Email directly
            </MagneticAction>
            <MagneticAction
              className="btn ghost"
              href={site.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              <LinkedinLogo size={15} weight="bold" aria-hidden="true" />
              LinkedIn
            </MagneticAction>
            <MagneticAction
              className="btn ghost"
              href={site.github}
              target="_blank"
              rel="noreferrer"
            >
              <GithubLogo size={15} weight="bold" aria-hidden="true" />
              GitHub
            </MagneticAction>
          </div>
        </Reveal>

        <Reveal className="contact-channels" delay={0.08}>
          <CopyChannel
            label="Email"
            value={site.email}
            href={`mailto:${site.email}`}
          />
          <CopyChannel
            label="Phone"
            value={site.phone}
            href={`tel:${site.phone.replace(/\s+/g, '')}`}
          />
          <div className="channel-row is-static">
            <div className="channel-meta">
              <span className="channel-label">Location</span>
              <span className="channel-value-static">{site.location}</span>
              <span className="channel-hint">Available for on-site & hybrid AI roles.</span>
            </div>
          </div>
        </Reveal>
      </div>

      <footer className="shell foot">
        <span>{site.name} · 2026</span>
        <span>{site.location}</span>
      </footer>
    </section>
  );
}
