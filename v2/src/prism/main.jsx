import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useThree } from '@react-three/fiber';
import PrismScene from './PrismScene.jsx';
import { texFromCanvas } from '../shared/tex.js';
import {
  Experience,
  Projects,
  Skills,
  Education,
  Contact,
} from '../shared/Content.jsx';
import { site, hero } from '../shared/content.js';
import { scroll } from '../shared/scroll.js';
import { startScroll, onFrame } from '../shared/engine.js';
import { watchReveals } from '../shared/reveals.js';
import { ROUTE_LEGS, legIndex } from './Runner.jsx';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = window.matchMedia('(max-width: 820px)').matches;
scroll.reduced = reduced;
scroll.mobile = narrow;
const staticMode = reduced || narrow;

function buildAperture(img) {
  const W = 1200;
  const H = 780;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#06080b';
  x.fillRect(0, 0, W, H);
  const pad = 12;
  const capH = 112;
  const iw = W - pad * 2;
  const ih = H - capH - pad * 2;
  if (img) {
    const ia = img.width / img.height;
    let dw = iw;
    let dh = dw / ia;
    if (dh > ih) {
      dh = ih;
      dw = dh * ia;
    }
    x.drawImage(img, pad + (iw - dw) / 2, pad + (ih - dh) / 2, dw, dh);
  }
  x.fillStyle = '#ff4655';
  x.font = '500 24px "IBM Plex Mono", monospace';
  x.fillText('OMNIMIND  ·  RECORDED SESSION', pad + 8, H - capH + 38);
  x.fillStyle = '#8c9aa5';
  x.font = '400 21px "IBM Plex Mono", monospace';
  x.fillText('replayed locally from the notebook, not a live demo', pad + 8, H - capH + 74);
  const t = texFromCanvas(c);
  t.anisotropy = 8;
  return t;
}

function Hud() {
  const routeRef = useRef(null);
  useEffect(() => {
    let current = -1;
    return onFrame((p) => {
      document.documentElement.style.setProperty('--p', p.toFixed(4));
      const bar = document.querySelector('.topbar');
      if (bar) bar.classList.toggle('solid', p > 0.045);
      const i = legIndex(p);
      if (i === current) return;
      current = i;
      if (routeRef.current) routeRef.current.textContent = ROUTE_LEGS[i];
    });
  }, []);
  return (
    <div className="hud" aria-hidden="true">
      <span className="br tl" />
      <span className="br tr" />
      <span className="br bl" />
      <span className="br br2" />
      <div className="hud-frame" />
      <p className="hud-tag">
        SYS.OMNIMIND // <span ref={routeRef}>QUERY IN</span>
      </p>
      <div className="hud-rail" />
    </div>
  );
}

function Chrome() {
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

function Hero() {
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

// The scene is a slowly drifting graph, so it does not need the display's refresh rate.
// Renders are driven at 30fps, which halves the cost and is invisible at this speed.
function FramePump({ enabled }) {
  const invalidate = useThree((st) => st.invalidate);
  useEffect(() => {
    if (!enabled) {
      invalidate();
      return;
    }
    let raf = 0;
    let last = 0;
    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      if (t - last < 1000 / 30) return;
      last = t;
      invalidate();
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [enabled, invalidate]);
  return null;
}

function App() {
  const [scene, setScene] = useState(false);
  const [aperture, setAperture] = useState(null);

  useEffect(() => {
    startScroll();
    let fired = false;
    const go = () => {
      if (!fired) {
        fired = true;
        setScene(true);
      }
    };
    const img = new Image();
    img.onload = () => setAperture(buildAperture(img));
    img.onerror = () => setAperture(buildAperture(null));
    img.src = '/img/omnimind.png';

    const fonts = document.fonts;
    if (fonts && fonts.load) {
      Promise.all([
        fonts.load('400 40px "Anton"'),
        fonts.load('500 32px "IBM Plex Mono"'),
        fonts.load('600 40px "Instrument Sans"'),
        fonts.load('700 40px "Archivo"'),
      ]).then(go, go);
    } else {
      go();
    }
    const t = setTimeout(go, 1500);
    return () => clearTimeout(t);
  }, []);

  // reveals for everything below the hero: nothing arrives on a blank page
  useEffect(() => {
    const marked = [];
    document.querySelectorAll('.sec, .sec-small').forEach((sec) => {
      [...sec.children].forEach((child, i) => {
        const list = child.matches('ol, ul, .missions, .loadout, .edu-strip, .m-stats')
          ? [...child.children]
          : [child];
        list.forEach((el, k) => {
          el.setAttribute('data-reveal', '');
          el.style.setProperty('--i', String(Math.min(6, i + k)));
          marked.push(el);
        });
      });
    });
    const stop = watchReveals(document);
    return () => {
      stop();
      marked.forEach((el) => {
        el.removeAttribute('data-reveal');
        el.style.removeProperty('--i');
      });
    };
  }, []);

  // phone: the hero frame is the only place the canvas appears
  useEffect(() => {
    if (!narrow) return;
    const hero = document.getElementById('top');
    const stage = document.querySelector('.stage');
    if (!hero || !stage || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      ([e]) => {
        stage.style.display = e.isIntersecting ? '' : 'none';
      },
      { rootMargin: '-15% 0px -25% 0px' }
    );
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div
        className={`stage${scene && aperture ? ' ready' : ''}${staticMode ? ' static' : ''}`}
        aria-hidden="true"
      >
        {scene && aperture ? (
          <Canvas
            dpr={[1, staticMode ? 1.25 : Math.min(1.5, window.devicePixelRatio || 1)]}
            gl={{ antialias: !staticMode, alpha: true, powerPreference: 'high-performance' }}
            camera={{ fov: 42, position: [-0.6, 0.55, 6.9], near: 0.1, far: 80 }}
            frameloop="demand"
            onCreated={({ gl }) => {
              gl.setClearAlpha(0);
              window.__gl = gl;
            }}
          >
            <FramePump enabled={!staticMode} />
            <PrismScene staticMode={staticMode} apertureTexture={aperture} />
          </Canvas>
        ) : null}
      </div>
      <div className="scrim" aria-hidden="true" />
      <Hud />
      <Chrome />
      <main>
        <Hero />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <Contact />
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
