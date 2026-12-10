"use client";

/**
 * HeroNeuralCore — "3D AI Neural Core & Orbital Pipeline"
 *
 * 100% procedural (no .glb downloads):
 *  1. Inner core: faceted icosahedron (MeshPhysicalMaterial) + edge wireframe + pulsing energy seed
 *  2. Node lattice: 54 nodes on a Fibonacci sphere, k-nearest LineSegments, signals hopping along edges
 *  3. Two tilted orbital rings with orange data packets
 *  4. Pointer-tilt (state.pointer lerp) + OrbitControls auto-rotate
 *
 * Theme changes cross-fade: a single `mix` ref (0 = light, 1 = dark) is eased every frame and
 * every material reads its colour/opacity from it. No React state is touched inside useFrame.
 */

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { Theme } from "@/lib/theme";

/* ------------------------------------------------------------------ */
/* Palette                                                             */
/* ------------------------------------------------------------------ */

const LIGHT = {
  core: new THREE.Color("#e6eef7"),
  coreEmissive: new THREE.Color("#0F2942"),
  coreEmissiveIntensity: 0.05,
  coreOpacity: 0.5,
  wire: new THREE.Color("#0F2942"),
  wireOpacity: 0.7,
  line: new THREE.Color("#0F2942"),
  lineOpacity: 0.22,
  structural: new THREE.Color("#0F2942"),
  accent: new THREE.Color("#F97316"),
  ring: new THREE.Color("#0F2942"),
  ringOpacity: 0.2,
  haloOpacity: 0.16,
  ambient: 0.9,
  key: 2.4,
  rim: 0.6,
  coreGlow: 0.6,
  env: 1.0,
};

const DARK = {
  core: new THREE.Color("#0a1830"),
  coreEmissive: new THREE.Color("#38BDF8"),
  coreEmissiveIntensity: 0.22,
  coreOpacity: 0.72,
  wire: new THREE.Color("#38BDF8"),
  wireOpacity: 0.9,
  line: new THREE.Color("#60A5FA"),
  lineOpacity: 0.32,
  structural: new THREE.Color("#7dd3fc"),
  accent: new THREE.Color("#ff8a2a"),
  ring: new THREE.Color("#38BDF8"),
  ringOpacity: 0.38,
  haloOpacity: 0.3,
  ambient: 0.22,
  key: 0.7,
  rim: 6,
  coreGlow: 3.2,
  env: 0.45,
};

type MixRef = React.RefObject<number>;

const lerp = THREE.MathUtils.lerp;
const mixNum = (a: number, b: number, m: number) => a + (b - a) * m;

/* Deterministic PRNG so the lattice is identical on every load */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* 1. Inner core                                                       */
/* ------------------------------------------------------------------ */

function InnerCore({ mix }: { mix: MixRef }) {
  const shell = useRef<THREE.Mesh>(null);
  const wire = useRef<THREE.LineSegments>(null);
  const seed = useRef<THREE.Mesh>(null);

  const shellGeo = useMemo(() => new THREE.IcosahedronGeometry(1.0, 1), []);
  const wireGeo = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(1.012, 1);
    const edges = new THREE.EdgesGeometry(base);
    base.dispose();
    return edges;
  }, []);
  const seedGeo = useMemo(() => new THREE.OctahedronGeometry(0.34, 0), []);

  const shellMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: LIGHT.core,
        transparent: true,
        opacity: LIGHT.coreOpacity,
        roughness: 0.12,
        metalness: 0.15,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        iridescence: 0.35,
        flatShading: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [],
  );
  const wireMat = useMemo(
    () => new THREE.LineBasicMaterial({ color: LIGHT.wire, transparent: true, opacity: LIGHT.wireOpacity, toneMapped: false }),
    [],
  );
  const seedMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: LIGHT.accent, toneMapped: false, transparent: true, opacity: 0.95 }),
    [],
  );

  useEffect(
    () => () => {
      [shellGeo, wireGeo, seedGeo].forEach((g) => g.dispose());
      [shellMat, wireMat, seedMat].forEach((m) => m.dispose());
    },
    [shellGeo, wireGeo, seedGeo, shellMat, wireMat, seedMat],
  );

  useFrame((state, delta) => {
    const m = mix.current;
    const t = state.clock.elapsedTime;

    shellMat.color.copy(LIGHT.core).lerp(DARK.core, m);
    shellMat.emissive.copy(LIGHT.coreEmissive).lerp(DARK.coreEmissive, m);
    shellMat.emissiveIntensity = mixNum(LIGHT.coreEmissiveIntensity, DARK.coreEmissiveIntensity, m);
    shellMat.opacity = mixNum(LIGHT.coreOpacity, DARK.coreOpacity, m);
    wireMat.color.copy(LIGHT.wire).lerp(DARK.wire, m);
    wireMat.opacity = mixNum(LIGHT.wireOpacity, DARK.wireOpacity, m);
    seedMat.color.copy(LIGHT.accent).lerp(DARK.accent, m);

    if (shell.current && wire.current) {
      shell.current.rotation.y += delta * 0.18;
      shell.current.rotation.x += delta * 0.07;
      wire.current.rotation.copy(shell.current.rotation);
    }
    if (seed.current) {
      seed.current.rotation.y -= delta * 0.9;
      seed.current.rotation.z += delta * 0.4;
      const s = 1 + Math.sin(t * 2.4) * 0.12;
      seed.current.scale.setScalar(s);
    }
  });

  return (
    <group>
      <mesh ref={seed} geometry={seedGeo} material={seedMat} />
      <mesh ref={shell} geometry={shellGeo} material={shellMat} renderOrder={2} />
      <lineSegments ref={wire} geometry={wireGeo} material={wireMat} renderOrder={3} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Connected node lattice                                           */
/* ------------------------------------------------------------------ */

const NODE_COUNT = 54;
const LATTICE_RADIUS = 2.05;
const NEIGHBORS = 3;
const SIGNAL_COUNT = 12;

function buildLattice() {
  const rand = mulberry32(20260707);
  const nodes: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < NODE_COUNT; i++) {
    const y = 1 - (i / (NODE_COUNT - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const jitter = 1 + (rand() - 0.5) * 0.14;
    nodes.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(LATTICE_RADIUS * jitter));
  }

  const pairKeys = new Set<string>();
  const edges: [number, number][] = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    const nearest = nodes
      .map((p, j) => ({ j, d: p.distanceToSquared(nodes[i]) }))
      .filter((n) => n.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, NEIGHBORS);
    for (const { j } of nearest) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!pairKeys.has(key)) {
        pairKeys.add(key);
        edges.push([i, j]);
      }
    }
  }

  const adjacency: number[][] = nodes.map(() => []);
  edges.forEach(([a, b], idx) => {
    adjacency[a].push(idx);
    adjacency[b].push(idx);
  });

  const isAccent = nodes.map((_, i) => i % 3 === 0); // 18 orange AI nodes, 36 structural
  const phase = nodes.map(() => rand() * Math.PI * 2);

  return { nodes, edges, adjacency, isAccent, phase, rand };
}

function NodeLattice({ mix, theme }: { mix: MixRef; theme: Theme }) {
  const lattice = useMemo(buildLattice, []);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const haloRef = useRef<THREE.InstancedMesh>(null);
  const signalRef = useRef<THREE.InstancedMesh>(null);

  const nodeGeo = useMemo(() => new THREE.SphereGeometry(0.05, 14, 14), []);
  const haloGeo = useMemo(() => new THREE.SphereGeometry(0.1, 16, 16), []);
  const signalGeo = useMemo(() => new THREE.SphereGeometry(0.032, 10, 10), []);

  const nodeMat = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  const haloMat = useMemo(
    () => new THREE.MeshBasicMaterial({ transparent: true, opacity: LIGHT.haloOpacity, depthWrite: false, toneMapped: false }),
    [],
  );
  const signalMat = useMemo(() => new THREE.MeshBasicMaterial({ color: LIGHT.accent, toneMapped: false }), []);

  const lineGeo = useMemo(() => {
    const pos = new Float32Array(lattice.edges.length * 6);
    lattice.edges.forEach(([a, b], i) => {
      const pa = lattice.nodes[a];
      const pb = lattice.nodes[b];
      pos.set([pa.x, pa.y, pa.z, pb.x, pb.y, pb.z], i * 6);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [lattice]);
  const lineMat = useMemo(
    () => new THREE.LineBasicMaterial({ color: LIGHT.line, transparent: true, opacity: LIGHT.lineOpacity, depthWrite: false, toneMapped: false }),
    [],
  );

  // Signals that hop node → node along lattice edges
  const signals = useMemo(
    () =>
      Array.from({ length: SIGNAL_COUNT }, (_, i) => {
        const edge = Math.floor(lattice.rand() * lattice.edges.length);
        return { edge, from: lattice.edges[edge][0], progress: (i / SIGNAL_COUNT) % 1, speed: 0.55 + lattice.rand() * 0.6 };
      }),
    [lattice],
  );

  // Additive glow only reads well on a dark canvas; normal blending on white
  useEffect(() => {
    haloMat.blending = theme === "dark" ? THREE.AdditiveBlending : THREE.NormalBlending;
    haloMat.needsUpdate = true;
  }, [theme, haloMat]);

  useEffect(
    () => () => {
      [nodeGeo, haloGeo, signalGeo, lineGeo].forEach((g) => g.dispose());
      [nodeMat, haloMat, signalMat, lineMat].forEach((m) => m.dispose());
    },
    [nodeGeo, haloGeo, signalGeo, lineGeo, nodeMat, haloMat, signalMat, lineMat],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const structural = useMemo(() => new THREE.Color(), []);
  const accent = useMemo(() => new THREE.Color(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const m = mix.current;
    const t = state.clock.elapsedTime;
    const nodes = nodesRef.current;
    const halos = haloRef.current;
    const sig = signalRef.current;
    if (!nodes || !halos || !sig) return;

    structural.copy(LIGHT.structural).lerp(DARK.structural, m);
    accent.copy(LIGHT.accent).lerp(DARK.accent, m);
    lineMat.color.copy(LIGHT.line).lerp(DARK.line, m);
    lineMat.opacity = mixNum(LIGHT.lineOpacity, DARK.lineOpacity, m);
    haloMat.opacity = mixNum(LIGHT.haloOpacity, DARK.haloOpacity, m);
    signalMat.color.copy(accent);

    for (let i = 0; i < NODE_COUNT; i++) {
      const p = lattice.nodes[i];
      const isAcc = lattice.isAccent[i];
      const pulse = isAcc ? 1 + Math.sin(t * 2.2 + lattice.phase[i]) * 0.35 : 0.8;
      dummy.position.copy(p);
      dummy.scale.setScalar(pulse);
      dummy.updateMatrix();
      nodes.setMatrixAt(i, dummy.matrix);
      nodes.setColorAt(i, isAcc ? accent : structural);

      dummy.scale.setScalar(isAcc ? pulse * 1.15 : 0.55);
      dummy.updateMatrix();
      halos.setMatrixAt(i, dummy.matrix);
      halos.setColorAt(i, isAcc ? accent : structural);
    }
    nodes.instanceMatrix.needsUpdate = true;
    halos.instanceMatrix.needsUpdate = true;
    if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;
    if (halos.instanceColor) halos.instanceColor.needsUpdate = true;

    for (let i = 0; i < SIGNAL_COUNT; i++) {
      const s = signals[i];
      s.progress += delta * s.speed;
      if (s.progress >= 1) {
        // arrive at the far node, pick a new outgoing edge from there
        const [a, b] = lattice.edges[s.edge];
        const arrived = s.from === a ? b : a;
        const options = lattice.adjacency[arrived].filter((e) => e !== s.edge);
        s.edge = options.length ? options[Math.floor(lattice.rand() * options.length)] : s.edge;
        s.from = arrived;
        s.progress = 0;
      }
      const [a, b] = lattice.edges[s.edge];
      const start = lattice.nodes[s.from];
      const end = lattice.nodes[s.from === a ? b : a];
      tmp.copy(start).lerp(end, s.progress);
      dummy.position.copy(tmp);
      dummy.scale.setScalar(Math.sin(s.progress * Math.PI) * 0.9 + 0.3);
      dummy.updateMatrix();
      sig.setMatrixAt(i, dummy.matrix);
    }
    sig.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <lineSegments geometry={lineGeo} material={lineMat} />
      <instancedMesh ref={haloRef} args={[haloGeo, haloMat, NODE_COUNT]} frustumCulled={false} />
      <instancedMesh ref={nodesRef} args={[nodeGeo, nodeMat, NODE_COUNT]} frustumCulled={false} />
      <instancedMesh ref={signalRef} args={[signalGeo, signalMat, SIGNAL_COUNT]} frustumCulled={false} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Orbital data rings                                               */
/* ------------------------------------------------------------------ */

type RingProps = {
  mix: MixRef;
  theme: Theme;
  radius: number;
  rotation: [number, number, number];
  speed: number;
  packets: number;
};

function OrbitalRing({ mix, theme, radius, rotation, speed, packets }: RingProps) {
  const packetsRef = useRef<THREE.InstancedMesh>(null);
  const trailRef = useRef<THREE.InstancedMesh>(null);
  const TRAIL = 5;

  const ring = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const seg = 160;
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: LIGHT.ring, transparent: true, opacity: LIGHT.ringOpacity, toneMapped: false, depthWrite: false });
    return new THREE.LineLoop(geo, mat);
  }, [radius]);

  const packetGeo = useMemo(() => new THREE.SphereGeometry(0.065, 14, 14), []);
  const trailGeo = useMemo(() => new THREE.SphereGeometry(0.04, 8, 8), []);
  const packetMat = useMemo(() => new THREE.MeshBasicMaterial({ color: LIGHT.accent, toneMapped: false }), []);
  const trailMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: LIGHT.accent, toneMapped: false, transparent: true, opacity: 0.35, depthWrite: false }),
    [],
  );

  useEffect(() => {
    trailMat.blending = theme === "dark" ? THREE.AdditiveBlending : THREE.NormalBlending;
    trailMat.needsUpdate = true;
  }, [theme, trailMat]);

  useEffect(
    () => () => {
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
      [packetGeo, trailGeo].forEach((g) => g.dispose());
      [packetMat, trailMat].forEach((m) => m.dispose());
    },
    [ring, packetGeo, trailGeo, packetMat, trailMat],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const m = mix.current;
    const t = state.clock.elapsedTime;
    const mat = ring.material as THREE.LineBasicMaterial;
    mat.color.copy(LIGHT.ring).lerp(DARK.ring, m);
    mat.opacity = mixNum(LIGHT.ringOpacity, DARK.ringOpacity, m);
    packetMat.color.copy(LIGHT.accent).lerp(DARK.accent, m);
    trailMat.color.copy(packetMat.color);

    const pk = packetsRef.current;
    const tr = trailRef.current;
    if (!pk || !tr) return;
    for (let i = 0; i < packets; i++) {
      const base = (i / packets) * Math.PI * 2 + t * speed;
      dummy.position.set(Math.cos(base) * radius, 0, Math.sin(base) * radius);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      pk.setMatrixAt(i, dummy.matrix);
      for (let k = 0; k < TRAIL; k++) {
        const a = base - Math.sign(speed) * (k + 1) * 0.05;
        dummy.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
        dummy.scale.setScalar(1 - (k + 1) / (TRAIL + 1));
        dummy.updateMatrix();
        tr.setMatrixAt(i * TRAIL + k, dummy.matrix);
      }
    }
    pk.instanceMatrix.needsUpdate = true;
    tr.instanceMatrix.needsUpdate = true;
  });

  return (
    <group rotation={rotation}>
      <primitive object={ring} />
      <instancedMesh ref={trailRef} args={[trailGeo, trailMat, packets * TRAIL]} frustumCulled={false} />
      <instancedMesh ref={packetsRef} args={[packetGeo, packetMat, packets]} frustumCulled={false} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Lighting (theme-reactive)                                           */
/* ------------------------------------------------------------------ */

function Lights({ mix }: { mix: MixRef }) {
  const ambient = useRef<THREE.AmbientLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.PointLight>(null);
  const glow = useRef<THREE.PointLight>(null);
  const scene = useThree((s) => s.scene);

  useFrame(() => {
    const m = mix.current;
    if (ambient.current) ambient.current.intensity = mixNum(LIGHT.ambient, DARK.ambient, m);
    if (key.current) key.current.intensity = mixNum(LIGHT.key, DARK.key, m);
    if (rim.current) rim.current.intensity = mixNum(LIGHT.rim, DARK.rim, m);
    if (glow.current) glow.current.intensity = mixNum(LIGHT.coreGlow, DARK.coreGlow, m);
    scene.environmentIntensity = mixNum(LIGHT.env, DARK.env, m);
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={LIGHT.ambient} />
      <directionalLight ref={key} position={[4, 5, 6]} intensity={LIGHT.key} color="#ffffff" />
      {/* rim light from behind so the silhouette separates from the dark canvas */}
      <pointLight ref={rim} position={[-3.5, 2.5, -4]} intensity={LIGHT.rim} color="#38BDF8" distance={14} decay={1.4} />
      {/* warm AI energy from inside the core */}
      <pointLight ref={glow} position={[0, 0, 0]} intensity={LIGHT.coreGlow} color="#F97316" distance={5} decay={1.6} />
      {/* procedural studio environment — Lightformers render once, no HDR download */}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.5} position={[0, 4, 3]} scale={[8, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.2} color="#bae6fd" position={[-5, 1, -2]} scale={[3, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.5} color="#fed7aa" position={[4, -1, 2]} scale={2} target={[0, 0, 0]} />
      </Environment>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scene root                                                          */
/* ------------------------------------------------------------------ */

function NeuralScene({ theme, reducedMotion }: { theme: Theme; reducedMotion: boolean }) {
  const rig = useRef<THREE.Group>(null);
  const mix = useRef(theme === "dark" ? 1 : 0);
  const intro = useRef(0);

  useFrame((state, delta) => {
    const target = theme === "dark" ? 1 : 0;
    mix.current = THREE.MathUtils.damp(mix.current, target, 4, delta);

    const g = rig.current;
    if (!g) return;
    // pointer-driven tilt (lerped, no re-renders)
    g.rotation.x = lerp(g.rotation.x, -state.pointer.y * 0.28, 0.05);
    g.rotation.z = lerp(g.rotation.z, state.pointer.x * 0.12, 0.05);
    g.position.y = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.06;
    // entrance
    intro.current = Math.min(1, intro.current + delta * 0.9);
    const e = 1 - Math.pow(1 - intro.current, 3);
    g.scale.setScalar(0.82 + 0.18 * e);
  });

  return (
    <>
      <Lights mix={mix} />
      <group ref={rig}>
        <InnerCore mix={mix} />
        <NodeLattice mix={mix} theme={theme} />
        <OrbitalRing mix={mix} theme={theme} radius={2.75} rotation={[Math.PI / 2.6, 0, Math.PI / 9]} speed={0.42} packets={3} />
        <OrbitalRing mix={mix} theme={theme} radius={3.05} rotation={[-Math.PI / 3.2, Math.PI / 5, -Math.PI / 7]} speed={-0.3} packets={4} />
      </group>
    </>
  );
}

export type HeroNeuralCoreProps = {
  theme: Theme;
  active?: boolean;
  /** OrbitControls autoRotateSpeed from site_settings (default 0.65). */
  autoRotateSpeed?: number;
  onReady?: () => void;
};

export default function HeroNeuralCore({ theme, active = true, autoRotateSpeed = 0.65, onReady }: HeroNeuralCoreProps) {
  const prefs = useMemo(() => {
    if (typeof window === "undefined") return { reducedMotion: false, coarse: false };
    return {
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      coarse: window.matchMedia("(pointer: coarse)").matches,
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.75]} // cap device-pixel-ratio: 2x is indistinguishable here but costs GPU/fill
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.3, 8.3], fov: 42, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        onReady?.();
      }}
      // On touch devices keep vertical page scroll working over the canvas
      style={{ touchAction: prefs.coarse ? "pan-y" : "none" }}
    >
      <NeuralScene theme={theme} reducedMotion={prefs.reducedMotion} />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableRotate={!prefs.coarse}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.55}
        autoRotate={!prefs.reducedMotion}
        autoRotateSpeed={autoRotateSpeed}
        minPolarAngle={Math.PI / 3.2}
        maxPolarAngle={Math.PI - Math.PI / 3.2}
      />
    </Canvas>
  );
}
