import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary } from '../../components/ErrorBoundary/SceneErrorBoundary';

interface MainSceneProps {
  webglSupported: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

type SectionKey = 'home' | 'about' | 'skills' | 'education' | 'projects' | 'contact';

const SECTION_IDS: SectionKey[] = [
  'home',
  'about',
  'skills',
  'education',
  'projects',
  'contact',
];

const CAMERA_WAYPOINTS: {
  t: number;
  pos: [number, number, number];
  target: [number, number, number];
}[] = [
  { t: 0.0, pos: [0, 0.7, 8.6], target: [0, 0.1, -5.0] },
  { t: 0.2, pos: [-4.6, 2.1, 7.0], target: [0.5, 0.4, -5.2] },
  { t: 0.42, pos: [4.4, 1.3, 7.4], target: [-0.4, 0.1, -5.0] },
  { t: 0.64, pos: [-3.2, 2.9, 7.8], target: [0.2, 0.3, -4.8] },
  { t: 0.84, pos: [4.8, 0.9, 6.4], target: [-0.2, 0.2, -5.2] },
  { t: 1.0, pos: [0, 3.2, 9.2], target: [0, 0.5, -5.0] },
];

const GATE_PILLARS: { pos: [number, number, number]; height: number; rotY: number }[] = [
  { pos: [-5.2, -0.8, -6.2], height: 5.2, rotY: 0.28 },
  { pos: [-2.4, -0.3, -8.4], height: 6.4, rotY: 0.12 },
  { pos: [2.5, -0.5, -8.0], height: 6.0, rotY: -0.15 },
  { pos: [5.4, 0.1, -6.0], height: 5.4, rotY: -0.3 },
];

const HELIX_COUNT = 28;

function sampleCameraPath(
  progress: number,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3
) {
  const clamped = THREE.MathUtils.clamp(progress, 0, 1);
  for (let i = 0; i < CAMERA_WAYPOINTS.length - 1; i++) {
    const a = CAMERA_WAYPOINTS[i];
    const b = CAMERA_WAYPOINTS[i + 1];
    if (clamped >= a.t && clamped <= b.t) {
      const span = Math.max(0.0001, b.t - a.t);
      const localT = THREE.MathUtils.smoothstep((clamped - a.t) / span, 0, 1);
      outPos.set(
        THREE.MathUtils.lerp(a.pos[0], b.pos[0], localT),
        THREE.MathUtils.lerp(a.pos[1], b.pos[1], localT),
        THREE.MathUtils.lerp(a.pos[2], b.pos[2], localT)
      );
      outTarget.set(
        THREE.MathUtils.lerp(a.target[0], b.target[0], localT),
        THREE.MathUtils.lerp(a.target[1], b.target[1], localT),
        THREE.MathUtils.lerp(a.target[2], b.target[2], localT)
      );
      return;
    }
  }
  const last = CAMERA_WAYPOINTS[CAMERA_WAYPOINTS.length - 1];
  outPos.set(...last.pos);
  outTarget.set(...last.target);
}

function ArchitecturalUniverse({
  isMobile,
  reducedMotion,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const astrolabeRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const pillarsRef = useRef<THREE.Group>(null);
  const helixRef = useRef<THREE.InstancedMesh>(null);
  const floorRingRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const desiredPos = useRef(new THREE.Vector3(0, 0.7, 8.6));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.1, -5.0));
  const currentTarget = useRef(new THREE.Vector3(0, 0.1, -5.0));
  const dummyObj = useMemo(() => new THREE.Object3D(), []);
  const layoutCache = useRef<{
    scrollMax: number;
    sections: { id: SectionKey; top: number }[];
  }>({ scrollMax: 1, sections: [] });

  useEffect(() => {
    const measure = () => {
      const scrollMax = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const sections: { id: SectionKey; top: number }[] = [];
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el) sections.push({ id, top: el.offsetTop });
      }
      layoutCache.current = { scrollMax, sections };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const particleCount = isMobile ? 110 : 420;
  const activeHelixCount = isMobile ? 14 : HELIX_COUNT;

  const particlePositions = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 38;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 32 - 8;
    }
    return positions;
  }, [particleCount]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const factor = reducedMotion ? 1 : 1 - Math.exp(-3.2 * dt);

    const { scrollMax, sections } = layoutCache.current;
    const scrollProgress = Math.min(1, Math.max(0, window.scrollY / scrollMax));
    const scrollPos = window.scrollY + window.innerHeight * 0.4;
    let activeSection: SectionKey = 'home';
    for (let i = sections.length - 1; i >= 0; i--) {
      if (sections[i].top <= scrollPos) {
        activeSection = sections[i].id;
        break;
      }
    }

    // Continuous Spline-Interpolated Camera Choreography
    sampleCameraPath(scrollProgress, desiredPos.current, desiredTarget.current);
    const parallaxX = reducedMotion ? 0 : state.pointer.x * 0.45;
    const parallaxY = reducedMotion ? 0 : state.pointer.y * 0.28;
    desiredPos.current.x += parallaxX;
    desiredPos.current.y += parallaxY;
    desiredPos.current.z += isMobile ? 2.0 : 0;

    state.camera.position.lerp(desiredPos.current, factor);
    currentTarget.current.lerp(desiredTarget.current, factor);
    state.camera.lookAt(currentTarget.current);

    // Kinetic Astrolabe emerges smoothly after Hero and orbits across sections
    if (astrolabeRef.current) {
      const emerge = THREE.MathUtils.smoothstep(scrollProgress, 0.02, 0.15);
      const targetScale = THREE.MathUtils.lerp(
        0.01,
        activeSection === 'contact' ? 1.1 : 0.85,
        emerge
      );
      const targetY = THREE.MathUtils.lerp(0.2, 1.5 + Math.sin(scrollProgress * Math.PI) * 0.6, emerge);
      const targetZ = THREE.MathUtils.lerp(-4.2, -6.4, emerge);

      const nextScale = THREE.MathUtils.lerp(
        astrolabeRef.current.scale.x,
        targetScale,
        factor
      );
      astrolabeRef.current.scale.setScalar(nextScale);
      astrolabeRef.current.visible = nextScale > 0.025;
      astrolabeRef.current.position.x = THREE.MathUtils.lerp(
        astrolabeRef.current.position.x,
        Math.sin(scrollProgress * Math.PI * 2) * 1.4,
        factor
      );
      astrolabeRef.current.position.y = THREE.MathUtils.lerp(
        astrolabeRef.current.position.y,
        targetY,
        factor
      );
      astrolabeRef.current.position.z = THREE.MathUtils.lerp(
        astrolabeRef.current.position.z,
        targetZ,
        factor
      );

      if (!reducedMotion) {
        astrolabeRef.current.rotation.x = THREE.MathUtils.lerp(
          astrolabeRef.current.rotation.x,
          state.pointer.y * 0.2,
          factor
        );
        astrolabeRef.current.rotation.y = THREE.MathUtils.lerp(
          astrolabeRef.current.rotation.y,
          state.pointer.x * 0.25 + scrollProgress * Math.PI * 1.8,
          factor
        );
      }
    }

    // Architectural Monolith Gates open and rotate on scroll
    if (pillarsRef.current) {
      const gateScale = THREE.MathUtils.lerp(
        0.35,
        1.0,
        THREE.MathUtils.smoothstep(scrollProgress, 0.05, 0.28)
      );
      const nextGateScale = THREE.MathUtils.lerp(
        pillarsRef.current.scale.x,
        gateScale,
        factor
      );
      pillarsRef.current.scale.setScalar(nextGateScale);

      if (!reducedMotion) {
        pillarsRef.current.rotation.y = THREE.MathUtils.lerp(
          pillarsRef.current.rotation.y,
          (scrollProgress - 0.5) * 0.9,
          factor
        );
      }
    }

    // Instanced Orbital Data Helix Ribbon (single draw call)
    if (helixRef.current) {
      const t = reducedMotion ? 0 : state.clock.elapsedTime * 0.35;
      for (let i = 0; i < activeHelixCount; i++) {
        const u = i / activeHelixCount;
        const angle = u * Math.PI * 3.2 + scrollProgress * Math.PI * 2.2 + t * 0.4;
        const radius = 5.6 + Math.sin(u * Math.PI) * 1.4;
        dummyObj.position.set(
          Math.cos(angle) * radius,
          (u - 0.5) * 6.5 + Math.sin(t + i * 0.4) * 0.12,
          Math.sin(angle) * radius - 6.0
        );
        dummyObj.rotation.set(angle * 0.5, angle, 0);
        const s = 0.75 + Math.sin(u * Math.PI) * 0.45;
        dummyObj.scale.setScalar(s);
        dummyObj.updateMatrix();
        helixRef.current.setMatrixAt(i, dummyObj.matrix);
      }
      helixRef.current.count = activeHelixCount;
      helixRef.current.instanceMatrix.needsUpdate = true;
    }

    if (!reducedMotion) {
      if (outerRingRef.current) {
        outerRingRef.current.rotation.z += dt * 0.16;
        outerRingRef.current.rotation.x += dt * 0.06;
      }
      if (midRingRef.current) {
        midRingRef.current.rotation.y -= dt * 0.22;
        midRingRef.current.rotation.z += dt * 0.08;
      }
      if (innerRingRef.current) {
        innerRingRef.current.rotation.x += dt * 0.28;
        innerRingRef.current.rotation.y += dt * 0.12;
      }
      if (coreRef.current) {
        coreRef.current.rotation.y += dt * 0.2;
        coreRef.current.rotation.z -= dt * 0.09;
      }
      if (floorRingRef.current) {
        floorRingRef.current.rotation.z += dt * 0.045;
      }
      if (particlesRef.current) {
        particlesRef.current.rotation.y += dt * 0.015;
      }
    }
  });

  return (
    <>
      <color attach="background" args={['#060709']} />
      <fog attach="fog" args={['#060709', 18, 50]} />

      {/* Studio Reflections */}
      <Environment resolution={isMobile ? 32 : 64}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer form="rect" intensity={2.0} color="#ffffff" position={[0, 5, -9]} scale={[12, 2, 1]} />
          <Lightformer form="rect" intensity={1.4} color="#38bdf8" position={[-6, 2, 2]} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={1.2} color="#cbd5e1" position={[6, -2, 2]} scale={[8, 2, 1]} />
        </group>
      </Environment>

      {/* Studio Observatory Lighting */}
      <ambientLight intensity={0.65} />
      <directionalLight position={[8, 12, 8]} intensity={2.2} color="#f8fafc" />
      <directionalLight position={[-10, 4, -4]} intensity={1.4} color="#38bdf8" />
      <pointLight position={[0, 3, -4]} intensity={1.8} distance={24} color="#e2e8f0" />

      {/* Kinetic Astrolabe Assembly */}
      <group ref={astrolabeRef} position={[0, 0.2, -4.2]} scale={0.01} visible={false}>
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.15, 1]} />
          <meshPhysicalMaterial
            color="#111827"
            metalness={0.35}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>

        <mesh ref={outerRingRef} rotation={[0.45, 0.2, 0]}>
          <torusGeometry args={[3.4, 0.032, 20, 120]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.14} />
        </mesh>

        <mesh ref={midRingRef} rotation={[-0.55, 0.4, 0]}>
          <torusGeometry args={[2.6, 0.025, 18, 100]} />
          <meshStandardMaterial
            color="#38bdf8"
            metalness={0.88}
            roughness={0.2}
            emissive="#38bdf8"
            emissiveIntensity={0.25}
          />
        </mesh>

        <mesh ref={innerRingRef} rotation={[0.9, -0.3, 0]}>
          <torusGeometry args={[1.95, 0.02, 16, 90]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.18} />
        </mesh>
      </group>

      {/* Instanced Orbital Data Helix Ribbon */}
      <instancedMesh ref={helixRef} args={[undefined, undefined, HELIX_COUNT]}>
        <boxGeometry args={[0.24, 0.08, 0.24]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.92}
          roughness={0.18}
          emissive="#38bdf8"
          emissiveIntensity={0.12}
        />
      </instancedMesh>

      {/* Obsidian Observatory Floor & Calibration Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.4, -6]}>
        <circleGeometry args={[22, 64]} />
        <meshStandardMaterial color="#07090d" metalness={0.78} roughness={0.4} />
      </mesh>

      <mesh ref={floorRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.37, -6]}>
        <ringGeometry args={[5.4, 5.47, 96]} />
        <meshStandardMaterial
          color="#38bdf8"
          metalness={0.9}
          roughness={0.2}
          transparent
          opacity={0.48}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.37, -6]}>
        <ringGeometry args={[9.0, 9.05, 96]} />
        <meshStandardMaterial
          color="#94a3b8"
          metalness={0.85}
          roughness={0.26}
          transparent
          opacity={0.3}
        />
      </mesh>

      {/* Architectural Monolith Gates */}
      <group ref={pillarsRef}>
        {GATE_PILLARS.map((pillar, idx) => (
          <group key={idx} position={pillar.pos} rotation={[0, pillar.rotY, 0]}>
            <mesh>
              <boxGeometry args={[0.74, pillar.height, 0.74]} />
              <meshStandardMaterial
                color="#0f141e"
                metalness={0.78}
                roughness={0.22}
              />
            </mesh>
            <mesh position={[0, pillar.height / 2 + 0.06, 0]}>
              <boxGeometry args={[0.8, 0.05, 0.8]} />
              <meshStandardMaterial
                color="#38bdf8"
                metalness={0.95}
                roughness={0.16}
                emissive="#38bdf8"
                emissiveIntensity={0.32}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Subtle Floating Geometric Accents */}
      {!isMobile && (
        <Float speed={reducedMotion ? 0 : 1.0} rotationIntensity={0.25} floatIntensity={0.35}>
          <mesh position={[-6.8, 2.6, -9.2]} rotation={[0.4, 0.6, 0]}>
            <octahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.15} wireframe />
          </mesh>
          <mesh position={[7.0, -0.5, -10.2]} rotation={[0.2, 0.8, 0]}>
            <icosahedronGeometry args={[0.58, 0]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.2} wireframe />
          </mesh>
        </Float>
      )}

      {/* Architectural Horizon Grid */}
      <gridHelper args={[48, 36, '#1e293b', '#0f172a']} position={[0, -3.42, -7]} />

      {/* Atmospheric Particle Field */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={isMobile ? 0.045 : 0.038}
          color="#cbd5e1"
          transparent
          opacity={0.45}
          sizeAttenuation
        />
      </points>
    </>
  );
}

export function MainScene({
  webglSupported,
  isMobile,
  reducedMotion,
}: MainSceneProps) {
  if (!webglSupported) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.08),transparent_45%),radial-gradient(circle_at_80%_75%,rgba(148,163,184,0.08),transparent_45%),#060709]"
      />
    );
  }

  return (
    <SceneErrorBoundary
      fallback={
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.08),transparent_45%),radial-gradient(circle_at_80%_75%,rgba(148,163,184,0.08),transparent_45%),#060709]"
        />
      }
    >
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        <Canvas
          dpr={isMobile ? [1, 1.5] : [1, 1.6]}
          camera={{ position: [0, 0.7, isMobile ? 10.6 : 8.6], fov: isMobile ? 52 : 45, near: 0.1, far: 80 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
        >
          <ArchitecturalUniverse isMobile={isMobile} reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
