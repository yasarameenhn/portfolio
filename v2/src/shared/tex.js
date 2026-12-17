import * as THREE from 'three';

export const MONO = '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace';
export const SANS = '"Outfit Variable", "Outfit", system-ui, sans-serif';
export const GROT = '"Outfit Variable", "Outfit", system-ui, sans-serif';

function cvs(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(w));
  c.height = Math.max(2, Math.round(h));
  return c;
}

export function texFromCanvas(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

let _glow = null;
export function glowTexture() {
  if (_glow) return _glow;
  const s = 256;
  const c = cvs(s, s);
  const x = c.getContext('2d');
  const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.18, 'rgba(255,255,255,0.42)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.09)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, s, s);
  _glow = texFromCanvas(c);
  return _glow;
}

/** Tracked mono label, sized to its text. */
export function labelTexture(text, opts = {}) {
  const {
    color = '#cfdae4',
    size = 40,
    track = 7,
    weight = 500,
    family = MONO,
    pad = 24,
  } = opts;
  const m = cvs(8, 8).getContext('2d');
  m.font = `${weight} ${size}px ${family}`;
  let w = pad * 2;
  for (const ch of text) w += m.measureText(ch).width + track;
  const h = Math.round(size * 1.7);
  const c = cvs(w, h);
  const x = c.getContext('2d');
  x.font = `${weight} ${size}px ${family}`;
  x.fillStyle = color;
  x.textBaseline = 'middle';
  let px = pad;
  for (const ch of text) {
    x.fillText(ch, px, h / 2 + size * 0.04);
    px += x.measureText(ch).width + track;
  }
  const tex = texFromCanvas(c);
  return { texture: tex, aspect: w / h };
}

function wrap(ctx, text, maxW) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * A station plate for HALL: kicker, big title, body paragraph, optional rows.
 * Fixed 16:9 canvas so every plate shares one layout language.
 */
export function stationTexture({
  kicker = '',
  title = '',
  body = '',
  rows = [],
  foot = '',
  accent = '#FFB47A',
  ink = '#F1ECE3',
  dim = '#9C948A',
  W = 2048,
  H = 1152,
  titleSize = 148,
} = {}) {
  const c = cvs(W, H);
  const x = c.getContext('2d');
  x.fillStyle = 'rgba(11,10,9,0)';
  x.fillRect(0, 0, W, H);

  const pad = 120;
  let y = pad + 30;

  if (kicker) {
    x.font = `500 34px ${MONO}`;
    x.fillStyle = accent;
    x.textBaseline = 'alphabetic';
    let px = pad;
    for (const ch of kicker) {
      x.fillText(ch, px, y);
      px += x.measureText(ch).width + 8;
    }
    y += 96;
  }

  x.font = `600 ${titleSize}px ${SANS}`;
  x.fillStyle = ink;
  const titleLines = wrap(x, title, W - pad * 2);
  const lh = titleSize * 1.02;
  for (const line of titleLines) {
    x.fillText(line, pad, y + titleSize * 0.78);
    y += lh;
  }
  y += 40;

  if (body) {
    x.font = `400 40px ${SANS}`;
    x.fillStyle = '#C6BFB4';
    const bl = wrap(x, body, W - pad * 2 - 260);
    for (const line of bl) {
      y += 56;
      x.fillText(line, pad, y);
    }
    y += 30;
  }

  if (rows.length) {
    y += 26;
    for (const r of rows) {
      x.fillStyle = 'rgba(255,255,255,0.10)';
      x.fillRect(pad, y - 30, W - pad * 2, 1);
      x.font = `400 34px ${MONO}`;
      x.fillStyle = dim;
      x.fillText(r[0], pad, y + 14);
      x.fillStyle = ink;
      x.font = `400 36px ${SANS}`;
      const val = r[1];
      const vw = x.measureText(val).width;
      x.fillText(val, W - pad - vw, y + 14);
      y += 74;
    }
  }

  if (foot) {
    x.font = `400 28px ${MONO}`;
    x.fillStyle = '#6F6862';
    x.fillText(foot, pad, H - 64);
  }

  return { texture: texFromCanvas(c), aspect: W / H };
}

/** Big name plate for the HALL hero. */
export function nameTexture(name, sub, accent) {
  const W = 2048;
  const H = 720;
  const c = cvs(W, H);
  const x = c.getContext('2d');
  x.textBaseline = 'alphabetic';
  x.font = `600 236px ${SANS}`;
  x.fillStyle = '#F4EFE6';
  x.letterSpacing = '-6px';
  x.fillText(name, 120, 400);
  x.letterSpacing = '0px';
  x.font = `500 36px ${MONO}`;
  x.fillStyle = accent;
  let px = 126;
  for (const ch of sub) {
    x.fillText(ch, px, 520);
    px += x.measureText(ch).width + 8;
  }
  return { texture: texFromCanvas(c), aspect: W / H };
}

/** Compose a project plate: screenshot or diagram plus a caption strip. */
export function projectPlate({ title, note, image, kind }) {
  const W = 2048;
  const H = 1280;
  const c = cvs(W, H);
  const x = c.getContext('2d');
  // plate
  x.fillStyle = '#100F0D';
  x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(255,255,255,0.13)';
  x.lineWidth = 2;
  x.strokeRect(1, 1, W - 2, H - 2);

  const pad = 40;
  const capH = 232;
  const iw = W - pad * 2;
  const ih = H - capH - pad * 2;
  const ix = pad;
  const iy = pad;

  if (image) {
    const ia = image.width / image.height;
    let dw = iw;
    let dh = dw / ia;
    if (dh > ih) {
      dh = ih;
      dw = dh * ia;
    }
    x.fillStyle = '#08080A';
    x.fillRect(ix, iy, iw, ih);
    x.drawImage(image, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh);
  } else {
    x.fillStyle = '#151311';
    x.fillRect(ix, iy, iw, ih);
  }
  x.strokeStyle = 'rgba(255,255,255,0.10)';
  x.lineWidth = 2;
  x.strokeRect(ix, iy, iw, ih);

  const cy = iy + ih + 62;
  x.font = `600 62px ${SANS}`;
  x.fillStyle = '#F4EFE6';
  x.fillText(title, pad, cy);
  x.font = `400 30px ${MONO}`;
  x.fillStyle = '#8B8378';
  const nl = wrap(x, note, iw - 60);
  let ny = cy + 56;
  for (const line of nl.slice(0, 2)) {
    x.fillText(line, pad, ny);
    ny += 42;
  }
  if (kind) {
    x.font = `500 26px ${MONO}`;
    x.fillStyle = '#FFB47A';
    const kw = x.measureText(kind).width;
    x.fillText(kind, W - pad - kw, cy);
  }
  return { texture: texFromCanvas(c), aspect: W / H };
}
