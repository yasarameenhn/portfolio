import '@fontsource-variable/outfit';
import '@fontsource-variable/jetbrains-mono';
import './prism.css';

import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useThree } from '@react-three/fiber';
import { MotionConfig } from 'framer-motion';
import PrismScene from './PrismScene.jsx';
import { texFromCanvas } from '../shared/tex.js';
import {
  Header,
  Hero,
  Experience,
  Projects,
  Skills,
  Education,
  Contact,
} from '../shared/Content.jsx';
import { scroll } from '../shared/scroll.js';
import { startScroll, onFrame } from '../shared/engine.js';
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
  x.fillStyle = '#09090b';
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
  x.fillStyle = '#34c78b';
  x.font = '500 24px "JetBrains Mono Variable", "JetBrains Mono", monospace';
  x.fillText('OMNIMIND  ·  RECORDED SESSION', pad + 8, H - capH + 38);
  x.fillStyle = '#a1a1aa';
  x.font = '400 21px "JetBrains Mono Variable", "JetBrains Mono", monospace';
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
      if (bar) bar.classList.toggle('solid', p > 0.035);
      const i = legIndex(p);
      if (i === current) return;
      current = i;
      if (routeRef.current) routeRef.current.textContent = ROUTE_LEGS[i];
    });
  }, []);

  return (
    <div className="hud" aria-hidden="true">
      <div className="hud-rail" />
      <p className="hud-tag">
        <span className="hud-tag-dot" />
        SYS.OMNIMIND // <span ref={routeRef}>QUERY IN</span>
      </p>
    </div>
  );
}

function StageSkeleton() {
  return (
    <div className="stage-skeleton" aria-hidden="true">
      <div className="skel-card">
        <div className="skel-line w-40" />
        <div className="skel-orbit" />
        <div className="skel-line w-64" />
      </div>
    </div>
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
    const stopScroll = startScroll();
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
    if (fonts && fonts.ready) {
      fonts.ready.then(go, go);
    } else {
      go();
    }
    const t = setTimeout(go, 1200);
    return () => {
      clearTimeout(t);
      stopScroll?.();
    };
  }, []);

  // phone: the hero frame is the only place the canvas appears
  useEffect(() => {
    if (!narrow) return undefined;
    const heroEl = document.getElementById('top');
    const stage = document.querySelector('.stage');
    if (!heroEl || !stage || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        stage.style.display = e.isIntersecting ? '' : 'none';
      },
      { rootMargin: '-15% 0px -25% 0px' }
    );
    io.observe(heroEl);
    return () => io.disconnect();
  }, []);

  const stageReady = Boolean(scene && aperture);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`stage${stageReady ? ' ready' : ''}${staticMode ? ' static' : ''}`}
        aria-hidden="true"
      >
        {stageReady ? (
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
        ) : (
          <StageSkeleton />
        )}
      </div>
      <div className="scrim" aria-hidden="true" />
      <Hud />
      <Header />
      <main>
        <Hero />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <Contact />
      </main>
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')).render(<App />);
