import { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { glowTexture, labelTexture } from '../shared/tex.js';
import { scroll, smoothstep } from '../shared/scroll.js';
import Runner from './Runner.jsx';

// five tools, fanned to the right of the object
const ACCENT = '#34c78b';
const TOOLS = [
  { id: 'sql', label: '01 NL→SQL', tint: ACCENT, pos: [0.98, -1.69, -0.4] },
  { id: 'policy', label: '02 POLICY', tint: ACCENT, pos: [1.69, -0.98, -0.22] },
  { id: 'duck', label: '03 WEB', tint: ACCENT, pos: [1.95, 0, -0.04] },
  { id: 'wiki', label: '04 WIKIPEDIA', tint: ACCENT, pos: [1.69, 0.98, 0.14] },
  { id: 'arxiv', label: '05 ARXIV', tint: ACCENT, pos: [0.98, 1.69, 0.32] },
];

const QUERY_FROM = [-1.95, 0.62, -0.5];
const APERTURE = [3.35, 0.1, 0.85];

const KEYS = [
  { p: 0.0, pos: [-0.6, 0.55, 6.9], tgt: [-1.2, 0.05, 0], fov: 42 },
  { p: 0.17, pos: [-0.1, 0.35, 5.7], tgt: [-1.35, 0.0, 0], fov: 42 },
  { p: 0.34, pos: [0.9, 0.15, 5.4], tgt: [-0.75, 0.0, 0], fov: 43 },
  { p: 0.48, pos: [2.5, 0.1, 6.4], tgt: [1.15, 0.05, 0.5], fov: 40 },
  { p: 0.62, pos: [3.0, 0.2, 5.8], tgt: [1.75, 0.1, 0.8], fov: 40 },
  { p: 0.78, pos: [-0.4, 1.0, 8.6], tgt: [-0.2, 0.05, 0], fov: 40 },
  { p: 0.9, pos: [-1.0, 0.6, 9.8], tgt: [-0.6, 0.1, 0], fov: 38 },
  { p: 1.0, pos: [-1.5, 0.5, 11.0], tgt: [-0.9, 0.15, 0], fov: 36 },
];

function seg(from, to, radius) {
  const A = new THREE.Vector3(...from);
  const B = new THREE.Vector3(...to);
  const dir = new THREE.Vector3().subVectors(B, A);
  const len = dir.length();
  const unit = dir.clone().normalize();
  const geo = new THREE.CylinderGeometry(radius, radius, len, 6, 1, true);
  geo.translate(0, len / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
  return { geo, from: A, unit, len, q };
}

export default function PrismScene({ staticMode, apertureTexture }) {
  const { camera } = useThree();
  const group = useRef();
  const graphMats = useRef([]);
  const gridRef = useRef();
  useEffect(() => {
    const g = group.current;
    if (!g) return;
    const list = [];
    g.traverse((o) => {
      const m = o.material;
      if (!m || Array.isArray(m)) return;
      list.push({ m, c: m.color ? m.color.clone() : null, o: m.opacity });
    });
    graphMats.current = list;
  }, []);
  const core = useRef();
  const splitRefs = useRef([]);
  const recombRefs = useRef([]);
  const toolRefs = useRef([]);
  const toolGlow = useRef([]);
  const labelRefs = useRef([]);
  const queryRef = useRef();
  const apertureRef = useRef();
  const apertureGlow = useRef();
  const motes = useRef();
  const smooth = useRef(0);

  const glow = useMemo(() => glowTexture(), []);

  const labels = useMemo(
    () =>
      TOOLS.map((t) =>
        labelTexture(t.label, { size: 30, track: 5, color: '#e9eef2', pad: 16 })
      ),
    []
  );

  const queryLabel = useMemo(
    () => labelTexture('00 QUERY', { size: 30, track: 5, color: '#6ee7b7', pad: 16 }),
    []
  );
  const split = useMemo(() => TOOLS.map((t) => seg([0, 0, 0], t.pos, 0.017)), []);
  const recomb = useMemo(() => TOOLS.map((t) => seg(t.pos, APERTURE, 0.014)), []);
  const query = useMemo(() => seg(QUERY_FROM, [0, 0, 0], 0.032), []);

  const MOTES = 30;
  const moteData = useMemo(
    () =>
      Array.from({ length: MOTES }, (_, i) => ({
        seg: i % 6,
        off: (i * 0.137) % 1,
        sp: 0.28 + (i % 5) * 0.06,
      })),
    []
  );
  const allSegs = useMemo(() => [...split, query], [split, query]);

  useEffect(() => {
    if (!motes.current) return;
    const m = new THREE.Matrix4();
    for (let i = 0; i < MOTES; i++) motes.current.setMatrixAt(i, m);
    motes.current.instanceMatrix.needsUpdate = true;
  }, []);

  const vA = useMemo(() => new THREE.Vector3(), []);
  const vP = useMemo(() => new THREE.Vector3(), []);
  const vT = useMemo(() => new THREE.Vector3(), []);
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const qI = useMemo(() => new THREE.Quaternion(), []);
  const s1 = useMemo(() => new THREE.Vector3(1, 1, 1), []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);

    if (staticMode) {
      camera.position.set(-0.35, 0.5, 7.0);
      camera.fov = 42;
      camera.lookAt(-1.25, 0.05, 0);
      camera.updateProjectionMatrix();
      if (group.current) {
        group.current.rotation.y = 0.06;
        group.current.rotation.x = 0.03;
      }
      if (core.current) core.current.rotation.set(0.4, 0.7, 0.1);
      splitRefs.current.forEach((m) => m && (m.opacity = 0.75));
      recombRefs.current.forEach((m) => m && (m.opacity = 0.45));
      if (queryRef.current) queryRef.current.opacity = 0.85;
      if (apertureRef.current) apertureRef.current.opacity = 0.95;
      if (apertureGlow.current) apertureGlow.current.material.opacity = 0.45;
      toolRefs.current.forEach((m, i) => {
        if (!m) return;
        m.color.set(TOOLS[i].tint).multiplyScalar(0.9);
        if (toolGlow.current[i]) toolGlow.current[i].material.opacity = 0.4;
        if (labelRefs.current[i]) labelRefs.current[i].material.opacity = 0.75;
      });
      if (motes.current) motes.current.visible = false;
      return;
    }

    smooth.current += (scroll.target - smooth.current) * Math.min(1, dt * 5.5);
    const p = smooth.current;

    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    const a = KEYS[i];
    const b = KEYS[i + 1];
    const raw = Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p || 1)));
    const t = raw * raw * (3 - 2 * raw);

    vP.set(
      a.pos[0] + (b.pos[0] - a.pos[0]) * t,
      a.pos[1] + (b.pos[1] - a.pos[1]) * t,
      a.pos[2] + (b.pos[2] - a.pos[2]) * t
    );
    vT.set(
      a.tgt[0] + (b.tgt[0] - a.tgt[0]) * t,
      a.tgt[1] + (b.tgt[1] - a.tgt[1]) * t,
      a.tgt[2] + (b.tgt[2] - a.tgt[2]) * t
    );
    vP.x += (state.pointer.x || 0) * 0.3;
    vP.y += (state.pointer.y || 0) * 0.18;

    camera.position.lerp(vP, 1 - Math.pow(0.0015, dt));
    const fov = a.fov + (b.fov - a.fov) * t;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(vT);

    const time = state.clock.elapsedTime;

    // recede: the room steps out of the way of the copy
    const recede = smoothstep(0.05, 0.2, p);
    if (group.current) {
      group.current.rotation.y = -0.05 + Math.sin(time * 0.12) * 0.05;
      group.current.rotation.x = 0.02 + Math.sin(time * 0.09) * 0.03;
      group.current.position.x = recede * 1.15;
      group.current.position.z = -recede * 1.6;
      const sc = 1 - 0.42 * recede;
      group.current.scale.setScalar(sc);
    }
    if (core.current) {
      core.current.rotation.y += dt * 0.22;
      core.current.rotation.x += dt * 0.09;
    }

    const splitOn = 0.42 + 0.58 * smoothstep(0.05, 0.3, p);
    const recombOn = smoothstep(0.3, 0.6, p);
    const breath = 0.88 + Math.sin(time * 1.1) * 0.12;

    if (queryRef.current) queryRef.current.opacity = (0.4 + 0.5 * splitOn) * breath;
    splitRefs.current.forEach((m, k) => {
      if (m) m.opacity = splitOn * (0.5 + 0.28 * Math.sin(time * 1.4 + k)) * breath;
    });
    recombRefs.current.forEach((m, k) => {
      if (m) m.opacity = recombOn * (0.42 + 0.22 * Math.sin(time * 1.7 + k * 1.3)) * breath;
    });

    // below the hero the tool diamonds only peeked through the seams between panels,
    // where a red sliver reads as a glitch, so they go with the hero
    const nodeFade = 1 - smoothstep(0.05, 0.2, p);
    toolRefs.current.forEach((m, k) => {
      if (!m) return;
      m.color.set(TOOLS[k].tint).multiplyScalar((0.45 + 0.55 * splitOn) * nodeFade);
      if (toolGlow.current[k]) {
        const s = 0.5 + 0.18 * Math.sin(time * 1.3 + k);
        toolGlow.current[k].scale.set(s, s, 1);
        toolGlow.current[k].material.opacity = (0.16 + 0.4 * splitOn) * nodeFade;
      }
      if (labelRefs.current[k])
        labelRefs.current[k].material.opacity =
          (0.2 + 0.6 * splitOn) * (1 - 0.45 * recede) * (1 - smoothstep(0.05, 0.2, p));
    });

    const apertureVis = recombOn * (1 - smoothstep(0.6, 0.72, p));
    if (apertureRef.current) apertureRef.current.opacity = apertureVis * 0.98;
    if (apertureGlow.current)
      apertureGlow.current.material.opacity = apertureVis * 0.42;

    if (motes.current) {
      for (let k = 0; k < MOTES; k++) {
        const d = moteData[k];
        const s = allSegs[d.seg];
        const f = (time * d.sp + d.off) % 1;
        vA.copy(s.from).addScaledVector(s.unit, s.len * f);
        const sc = 0.5 + 0.5 * Math.sin(Math.PI * f);
        s1.set(sc, sc, sc);
        m4.compose(vA, qI.identity(), s1);
        motes.current.setMatrixAt(k, m4);
      }
      motes.current.instanceMatrix.needsUpdate = true;
      motes.current.material.opacity = 0.2 + 0.5 * splitOn;
    }

    // Below the hero the graph is behind the panels, and any part of it that showed in a
    // seam between them read as a stray red sliver, so the whole graph fades out with the
    // hero. Base colours are captured on mount so the fade never compounds frame to frame.
    const gfade = 1 - smoothstep(0.05, 0.16, p);
    // the fade covers what was mounted when it was captured; the hard hide guarantees that
    // nothing at all survives below the hero
    if (group.current) group.current.visible = gfade > 0.05;
    // the floor grid is the last thing that showed in the seams between panels
    if (gridRef.current) gridRef.current.visible = gfade > 0.05;
    if (gfade < 0.999) {
      for (const e of graphMats.current) {
        if (e.c) e.m.color.copy(e.c).multiplyScalar(gfade);
        if (e.m.transparent) e.m.opacity = e.o * gfade;
      }
    }
  });

  return (
    <>
      <fogExp2 attach="fog" args={['#09090b', 0.03]} />
      <gridHelper
        args={[64, 64, '#34c78b', '#27272a']}
        position={[0, -1.42, 0.6]}
        ref={(g) => {
          // two ref props used to sit on this element, so the second one won and gridRef
          // stayed null: the floor grid was never hidden and its red centre line drew
          // straight across the content column below the hero
          gridRef.current = g;
          if (g) {
            g.material.transparent = true;
            g.material.opacity = 0.2;
            g.material.depthWrite = false;
          }
        }}
      />
      <ambientLight intensity={0.42} />
      <directionalLight position={[4, 5, 6]} intensity={1.2} color="#e4e4e7" />
      <directionalLight position={[-6, -2, -4]} intensity={0.55} color="#34c78b" />

      <group ref={group}>
        <mesh>
          <octahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial
            color="#111114"
            emissive="#0f2e22"
            emissiveIntensity={1.2}
            roughness={0.45}
            metalness={0.55}
            flatShading
          />
        </mesh>
        <mesh ref={core}>
          <octahedronGeometry args={[0.78, 0]} />
          <meshBasicMaterial color={ACCENT} wireframe transparent opacity={1} />
        </mesh>
        <sprite scale={[0.95, 0.95, 1]}>
          <spriteMaterial
            map={glow}
            color="#a7f3d0"
            transparent
            opacity={0.7}
            depthTest={false}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>

        <mesh geometry={query.geo} position={query.from.toArray()} quaternion={query.q.toArray()}>
          <meshBasicMaterial
            ref={queryRef}
            color="#34c78b"
            transparent
            opacity={0.8}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        <group position={QUERY_FROM}>
          <mesh>
            <octahedronGeometry args={[0.085, 0]} />
            <meshBasicMaterial color="#34c78b" />
          </mesh>
          <sprite position={[-0.16, -0.3, 0]} scale={[0.12 * queryLabel.aspect, 0.12, 1]}>
            <spriteMaterial map={queryLabel.texture} transparent opacity={0.9} depthWrite={false} />
          </sprite>
        </group>

        {split.map((s, k) => (
          <mesh key={`s${k}`} geometry={s.geo} position={s.from.toArray()} quaternion={s.q.toArray()}>
            <meshBasicMaterial
              ref={(m) => (splitRefs.current[k] = m)}
              color={TOOLS[k].tint}
              transparent
              opacity={0.6}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}

        {recomb.map((r, k) => (
          <mesh key={`r${k}`} geometry={r.geo} position={r.from.toArray()} quaternion={r.q.toArray()}>
            <meshBasicMaterial
              ref={(m) => (recombRefs.current[k] = m)}
              color={TOOLS[k].tint}
              transparent
              opacity={0.4}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}

        {TOOLS.map((t, k) => (
          <group key={t.id} position={t.pos}>
            <mesh>
              <octahedronGeometry args={[0.105, 0]} />
              <meshBasicMaterial ref={(m) => (toolRefs.current[k] = m)} color={t.tint} />
            </mesh>
            <sprite ref={(s) => (toolGlow.current[k] = s)} scale={[0.34, 0.34, 1]}>
              <spriteMaterial
                map={glow}
                color={t.tint}
                transparent
                opacity={0.3}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                depthTest={false}
              />
            </sprite>
            <sprite
              ref={(s) => (labelRefs.current[k] = s)}
              position={[0.34, 0.13, 0]}
              scale={[0.15 * labels[k].aspect, 0.15, 1]}
            >
              <spriteMaterial map={labels[k].texture} transparent opacity={0.5} depthWrite={false} />
            </sprite>
          </group>
        ))}

        <group position={APERTURE} rotation={[0, -0.42, 0]}>
          <mesh>
            <planeGeometry args={[2.34, 1.52]} />
            <meshBasicMaterial
              ref={apertureRef}
              map={apertureTexture}
              transparent
              opacity={0}
              toneMapped={false}
            />
          </mesh>
          <sprite ref={apertureGlow} scale={[2.8, 2.2, 1]} position={[0, 0, -0.3]}>
            <spriteMaterial
              map={glow}
              color="#34c78b"
              transparent
              opacity={0.28}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        </group>

        <instancedMesh ref={motes} args={[undefined, undefined, MOTES]}>
          <sphereGeometry args={[0.022, 6, 5]} />
          <meshBasicMaterial
            color="#a7f3d0"
            transparent
            opacity={0.7}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </instancedMesh>
      </group>
      {/* the visitor is not part of the graph: keeping him inside that group meant the
          hard hide below the hero took him off screen with it, which is why he vanished
          from every section past the first */}
      <Runner staticMode={staticMode} />
    </>
  );
}
