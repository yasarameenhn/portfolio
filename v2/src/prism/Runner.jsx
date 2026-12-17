import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { glowTexture } from '../shared/tex.js';
import { scroll, smoothstep } from '../shared/scroll.js';
import { clamp, easeOutCubic, range } from '../shared/engine.js';

// The visitor walks the pipeline route in three legs, in the order the pipeline runs:
//   1  in at the query node
//   2  around the agent object at the origin (never through it) out to the web tool
//   3  along the recombine beam to the aperture
// Each leg gets its own slice of progress, so the figure arrives at a station before
// moving on rather than sliding at a constant rate.
const LEGS = [
  [
    [-1.55, -1.35, 1.25],
    [-0.35, -1.3, 1.35],
  ],
  [
    [-0.35, -1.3, 1.35],
    [0.95, -1.15, 1.2],
    [1.85, -1.0, 1.05],
  ],
  [
    [1.85, -1.0, 1.05],
    [3.05, -0.85, 1.35],
  ],
];

const WINDOW = [0.06, 0.94]; // a little scroll at each end to arrive and leave
const STRIDE = 1.8844; // measured: ground distance covered by one walk cycle, model units
const WALK_DURATION = 1.0667; // measured from the clip
const VIEW_FRACTION = 0.135;
const FACE_BIAS = 0.42; // three-quarter back

// Below the hero the page is a stack of panels, so he walks the empty space instead of
// the room: the bottom-right corner when it is clear, the right margin when it is not.
// Where neither is clear he steps out rather than stand behind anything.
const HERO_SWITCH = 0.086;
const LANE_DIST = 6;
const LANE_FRACTION = 0.098;
const LANE_SEL =
  'h1,h2,h3,p,li,a,button,.exp-row,.project-lead,.project-card,.cap-row,.edu-item,.contact-split,.foot,.sec-label,.topbar,.hud-rail';
// He stands in the lowest clear band on the right of the frame, and that band is found
// from the real layout on every check: as a section scrolls the band moves and he walks
// with it. Where the page offers no clear band at all he steps out rather than sit on a
// panel edge.
const LANE_XS = [0.955, 0.94, 0.9, 0.86, 0.8];

function pickLane(keep) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const fw = 0.036 * W;
  const fh = 0.105 * H;
  const boxes = [];
  for (const el of document.querySelectorAll(LANE_SEL)) {
    const b = el.getBoundingClientRect();
    if (b.width < 6 || b.height < 6) continue;
    if (b.bottom < -20 || b.top > H + 20) continue;
    const st = getComputedStyle(el);
    if (st.visibility === 'hidden' || +st.opacity === 0) continue;
    boxes.push(b);
  }
  const PAD = 8;
  const hits = (x, y) => {
    const l = x * W - fw / 2;
    const r = x * W + fw / 2;
    const t = y * H - fh;
    const b = y * H;
    let n = 0;
    for (const rc of boxes) {
      if (l < rc.right + PAD && r > rc.left - PAD && t < rc.bottom + PAD && b > rc.top - PAD) n++;
    }
    return n;
  };
  if (keep && hits(keep.x, keep.y) === 0) return keep;
  let best = null;
  for (const x of LANE_XS) {
    for (let y = 0.99; y >= 0.42; y -= 0.02) {
      if (hits(x, y) === 0) {
        if (!best || y > best.y) best = { x, y: +y.toFixed(3) };
        break;
      }
    }
  }
  if (best) return best;
  // some sections leave no fully clear band on the right: rather than step out of the
  // page, stand where the overlap is smallest, low in the frame and as far right as the
  // HUD allows, so he is always on screen
  let fallback = null;
  for (const x of LANE_XS) {
    for (let y = 0.99; y >= 0.5; y -= 0.02) {
      const n = hits(x, y);
      if (!fallback || n < fallback.n) fallback = { x, y: +y.toFixed(3), n };
    }
  }
  return fallback ? { x: fallback.x, y: fallback.y } : null;
}

const LEGS_P = LEGS.map((leg) => {
  const pts = leg.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  return { pts, cum, total: cum[cum.length - 1] };
});

function sampleLeg(leg, t, outPos, outDir) {
  const d = clamp(t) * leg.total;
  let i = 0;
  while (i < leg.cum.length - 2 && d > leg.cum[i + 1]) i++;
  const segLen = leg.cum[i + 1] - leg.cum[i] || 1;
  const k = (d - leg.cum[i]) / segLen;
  outPos.lerpVectors(leg.pts[i], leg.pts[i + 1], k);
  outDir.subVectors(leg.pts[i + 1], leg.pts[i]).normalize();
}

export const ROUTE_LEGS = ['QUERY IN', 'TOOL ROUTE', 'RECOMBINE'];
export function legIndex(p) {
  const u = range(p, WINDOW[0], WINDOW[1]) * LEGS.length;
  return Math.min(LEGS.length - 1, Math.floor(u));
}

// The route itself, sampled densely so it can ink itself as the visitor walks it.
const ROUTE = (() => {
  const pts = [];
  const N = 48;
  for (let l = 0; l < LEGS_P.length; l++) {
    const leg = LEGS_P[l];
    const steps = l === LEGS_P.length - 1 ? N : N;
    for (let i = l === 0 ? 0 : 1; i <= steps; i++) {
      const t = i / steps;
      const d = t * leg.total;
      let j = 0;
      while (j < leg.cum.length - 2 && d > leg.cum[j + 1]) j++;
      const segLen = leg.cum[j + 1] - leg.cum[j] || 1;
      const k = (d - leg.cum[j]) / segLen;
      const v = new THREE.Vector3().lerpVectors(leg.pts[j], leg.pts[j + 1], k);
      pts.push(v);
    }
  }
  return pts;
})();
const ROUTE_GEO = new THREE.BufferGeometry().setFromPoints(ROUTE);
const ROUTE_N = ROUTE.length;

export default function Runner({ staticMode }) {
  const { camera } = useThree();
  const root = useRef();
  const body = useRef();
  const rimA = useRef();
  const rimB = useRef();
  const rimC = useRef();
  const key = useRef();
  const inkRef = useRef();
  const routeRef = useRef();
  const laneTarget = useRef(null);
  const laneNow = useRef({ x: 0.955, y: 0.8 });
  const laneAlpha = useRef(0);
  const laneAt = useRef(0);
  const laneHold = useRef(0);
  const prevPos = useRef(null);
  const [gltf, setGltf] = useState(null);
  const sp = useRef(0);
  const prev = useRef(0);
  const speed = useRef(0);
  const yaw = useRef(0);
  const modelH = useRef(3.76);

  useEffect(() => {
    let alive = true;
    new GLTFLoader().load('/models/runner.glb', (g) => alive && setGltf(g));
    return () => {
      alive = false;
    };
  }, []);

  const built = useMemo(() => {
    if (!gltf) return null;
    const skinMap = new THREE.TextureLoader().load('/models/cyborg.png');
    skinMap.colorSpace = THREE.SRGBColorSpace;
    skinMap.flipY = false;
    const scene = gltf.scene;
    // The pack's skin textures are dropped entirely: near-black, rough, no face detail.
    const mat = new THREE.MeshStandardMaterial({
      color: '#4d5661',
      roughness: 0.8,
      metalness: 0.12,
      map: skinMap,
    });
    // Rim as a view-dependent edge term, so it traces the silhouette and never fills the head.
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.rimColor = { value: new THREE.Color('#34c78b') };
      shader.uniforms.rimPower = { value: 2.1 };
      shader.uniforms.rimStrength = { value: 2.3 };
      mat.userData.shader = shader;
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform vec3 rimColor;\nuniform float rimPower;\nuniform float rimStrength;'
        )
        .replace(
          '#include <dithering_fragment>',
          `float rimF = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), rimPower);
           gl_FragColor.rgb += rimColor * rimF * rimStrength;
           #include <dithering_fragment>`
        );
    };
    scene.traverse((o) => {
      if (o.isMesh || o.isSkinnedMesh) {
        o.material = mat;
        o.frustumCulled = false;
      }
    });
    const box = new THREE.Box3().setFromObject(scene);
    scene.position.y -= box.min.y; // feet on the ground
    const mixer = new THREE.AnimationMixer(scene);
    const walkClip = THREE.AnimationClip.findByName(gltf.animations, 'Walk');
    const idleClip = THREE.AnimationClip.findByName(gltf.animations, 'Idle');
    const aWalk = walkClip ? mixer.clipAction(walkClip) : null;
    const aIdle = idleClip ? mixer.clipAction(idleClip) : null;
    if (aWalk) {
      aWalk.play();
      aWalk.setEffectiveWeight(0);
    }
    if (aIdle) {
      aIdle.play();
      aIdle.setEffectiveWeight(1);
    }
    mixer.update(0.9);
    return { scene, mat, mixer, aWalk, aIdle, h: box.max.y - box.min.y };
  }, [gltf]);

  useEffect(() => {
    modelH.current = built?.h || 3.76;
  }, [built]);

  const inkGeo = useMemo(() => ROUTE_GEO.clone(), []);
  const glow = useMemo(() => glowTexture(), []);
  const vPos = useMemo(() => new THREE.Vector3(), []);
  const vDir = useMemo(() => new THREE.Vector3(), []);
  const vWorld = useMemo(() => new THREE.Vector3(), []);
  const vNdc = useMemo(() => new THREE.Vector3(), []);
  const vInv = useMemo(() => new THREE.Matrix4(), []);
  const vTmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    if (!built || !root.current) return;

    if (!staticMode) sp.current += (scroll.target - sp.current) * Math.min(1, dt * 5.5);
    const p = staticMode ? 0 : sp.current;

    const u = range(p, WINDOW[0], WINDOW[1]) * LEGS.length;
    const active = Math.min(LEGS.length - 1, Math.max(0, Math.floor(u)));
    const inHero = p < HERO_SWITCH;

    const turnTo = (t) => {
      let d = t - yaw.current;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      yaw.current += staticMode ? d : d * Math.min(1, dt * 6);
      if (body.current) body.current.rotation.y = yaw.current;
    };

    // where his lane is right now: a small layout read a few times a second, smoothed
    if (!staticMode) {
      const now = state.clock.elapsedTime;
      if (now - laneAt.current > 0.2) {
        laneAt.current = now;
        laneTarget.current = p > 0.075 ? pickLane(laneTarget.current) : null;
      }
      const tgt = laneTarget.current;
      // a long hop between lanes would cross the panels, so he steps out and back in
      const far = tgt && Math.hypot(tgt.x - laneNow.current.x, tgt.y - laneNow.current.y) > 0.07;
      laneAlpha.current += ((tgt ? 1 : 0) - laneAlpha.current) * Math.min(1, dt * 3.4);
      if (tgt) {
        const k = Math.min(1, dt * (far ? 7 : 2.4));
        laneNow.current.x += (tgt.x - laneNow.current.x) * k;
        laneNow.current.y += (tgt.y - laneNow.current.y) * k;
      }
    }

    const parentScale = root.current.parent ? root.current.parent.scale.x || 1 : 1;
    let visH;
    let s;

    if (inHero) {
      sampleLeg(LEGS_P[active], easeOutCubic(clamp(u - active)), vPos, vDir);
      root.current.position.copy(vPos);
      const dirSign = !staticMode && speed.current < -0.0004 ? -1 : 1;
      turnTo(Math.atan2(vDir.x * dirSign, vDir.z * dirSign) + FACE_BIAS * dirSign);
      root.current.getWorldPosition(vWorld);
      const dist = camera.position.distanceTo(vWorld);
      visH = 2 * dist * Math.tan((camera.fov * Math.PI) / 360);
      s = (visH * VIEW_FRACTION) / (modelH.current * parentScale);
    } else {
      // screen space: a fixed distance along the ray through his lane point
      const L = laneNow.current;
      vNdc.set(L.x * 2 - 1, 1 - L.y * 2, 0.5).unproject(camera);
      vDir.subVectors(vNdc, camera.position).normalize();
      vPos.copy(camera.position).addScaledVector(vDir, LANE_DIST);
      // world point -> the group's own space, whatever transform sits above it
      const parent = root.current.parent;
      if (parent) {
        parent.updateWorldMatrix(true, false);
        vInv.copy(parent.matrixWorld).invert();
        vWorld.copy(vPos);
        vPos.applyMatrix4(vInv);
        const dx = vWorld.x - root.current.getWorldPosition(vTmp).x;
        const dz = vWorld.z - vTmp.z;
        if (dx * dx + dz * dz > 1e-6) turnTo(Math.atan2(dx, dz) + FACE_BIAS * 0.5);
      }
      root.current.position.copy(vPos);
      visH = 2 * LANE_DIST * Math.tan((camera.fov * Math.PI) / 360);
      s = (visH * LANE_FRACTION) / (modelH.current * parentScale);
    }
    root.current.scale.setScalar(s);
    if (inkRef.current) {
      const k = Math.round(clamp(u / LEGS.length) * ROUTE_N);
      inkRef.current.geometry.setDrawRange(0, Math.max(2, k));
    }

    // he fades out at the end of the hero and back in at his lane; the route line belongs
    // to the room, so it goes with the hero and never draws across the content column
    const heroA = 1 - smoothstep(0.058, 0.084, p);
    const laneA = laneAlpha.current * smoothstep(0.088, 0.118, p) * 0.95;
    const fade = Math.max(heroA, laneA);
    root.current.visible = fade > 0.012;
    built.mat.transparent = fade < 0.995;
    built.mat.opacity = fade;
    built.mat.depthWrite = fade > 0.6;
    if (built.mat.userData.shader)
      built.mat.userData.shader.uniforms.rimStrength.value = 2.3 * fade;
    // the room's route lines have no transparent flag set on their materials, so opacity
    // alone left them drawn at full strength below the hero; hide the objects outright
    const roomVis = heroA > 0.004;
    if (routeRef.current) {
      routeRef.current.visible = roomVis;
      routeRef.current.material.opacity = 0.1 * heroA;
    }
    if (inkRef.current) {
      inkRef.current.visible = roomVis;
      inkRef.current.material.opacity = 0.5 * heroA;
    }
    if (rimA.current) {
      rimA.current.intensity = 16 * fade;
      rimA.current.position.set(0.4 / s, 0.8 / s, -0.6 / s);
    }
    if (rimC.current) {
      rimC.current.intensity = 7 * fade;
      rimC.current.position.set(-0.85 / s, 0.5 / s, 0.1 / s);
    }
    if (key.current) {
      key.current.intensity = 11 * fade;
      key.current.position.set(0.75 / s, 1.15 / s, 1.5 / s);
    }
    if (rimB.current) {
      rimB.current.material.opacity = 0.22 * fade;
      const b = (visH * (inHero ? VIEW_FRACTION : LANE_FRACTION) * 2.6) / s;
      rimB.current.scale.set(b, b, 1);
      rimB.current.position.set(0, (visH * (inHero ? VIEW_FRACTION : LANE_FRACTION) * 0.55) / s, -0.5 / s);
    }

    if (staticMode) return;

    // walk driven by how fast the page is actually moving; ease to idle when it stops
    const travel = (p - prev.current) / (dt || 1);
    prev.current = p;
    speed.current = travel;
    const travelSpeed = Math.abs(travel) * LEGS_P.reduce((a, l) => a + l.total, 0);
    const groundAt1 = STRIDE / WALK_DURATION;
    const moved = prevPos.current ? vPos.distanceTo(prevPos.current) / Math.max(dt, 1e-4) : 0;
    if (!prevPos.current) prevPos.current = new THREE.Vector3();
    prevPos.current.copy(vPos);
    const want = (travelSpeed + moved * 0.5) / Math.max(0.0001, groundAt1 * s);
    const activeW = smoothstep(0.004, 0.045, Math.abs(travel) + moved * 0.12);
    if (built.aWalk) {
      built.aWalk.setEffectiveWeight(activeW);
      built.aWalk.setEffectiveTimeScale(Math.min(2.6, Math.max(0.3, want)));
    }
    if (built.aIdle) built.aIdle.setEffectiveWeight(1 - activeW);
    built.mixer.update(dt);
  });

  if (typeof window !== 'undefined')
    window.__lane = () => {
      const v = new THREE.Vector3();
      root.current.getWorldPosition(v);
      v.project(camera);
      return {
        sx: +((v.x + 1) / 2).toFixed(3),
        sy: +((1 - v.y) / 2).toFixed(3),
        a: +laneAlpha.current.toFixed(2),
        t: laneTarget.current,
        vis: root.current.visible,
      };
    };

  // desktop only: the phone hero stays a still frame
  if (!built || staticMode) return null;

  return (
    <group ref={root}>
      <group ref={body}>
        <primitive object={built.scene} />
      </group>
      {/* the route: a ghost of the whole line, and the part already walked */}
      <line ref={routeRef} geometry={ROUTE_GEO}>
        <lineBasicMaterial
          color="#34c78b"
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </line>
      <line ref={inkRef} geometry={inkGeo}>
        <lineBasicMaterial
          color="#34c78b"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </line>
      <pointLight ref={rimA} color="#34c78b" intensity={16} distance={3.2} decay={2} />
      <pointLight ref={rimC} color="#a1a1aa" intensity={7} distance={2.6} decay={2} />
      <pointLight ref={key} color="#d1fae5" intensity={11} distance={3.4} decay={2} />
      <sprite ref={rimB} position={[0, 0, -0.6]}>
        <spriteMaterial
          map={glow}
          color="#34c78b"
          transparent
          opacity={0.22}
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  );
}
