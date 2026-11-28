import { useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary } from '../../components/ErrorBoundary/SceneErrorBoundary';
import { useSceneInView } from '../../hooks/useSceneInView';

interface HeroSceneProps {
  webglSupported: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  eventSource?: RefObject<HTMLDivElement | null>;
}

const TICK_COUNT = 24;
const ORBIT_PARTICLE_COUNT = 36;
const SATELLITE_ANGLES = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

function HeroOrbitalPedestal({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Group>(null);
  const midRingRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const meridianRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const ticks = useMemo(() => {
    return Array.from({ length: TICK_COUNT }, (_, i) => {
      const angle = (i / TICK_COUNT) * Math.PI * 2;
      const isMajor = i % 6 === 0;
      const radius = 2.15;
      return {
        key: i,
        position: [Math.cos(angle) * radius, Math.sin(angle) * radius, 0] as [
          number,
          number,
          number,
        ],
        rotation: [0, 0, angle] as [number, number, number],
        isMajor,
      };
    });
  }, []);

  const orbitParticles = useMemo(() => {
    const positions = new Float32Array(ORBIT_PARTICLE_COUNT * 3);
    for (let i = 0; i < ORBIT_PARTICLE_COUNT; i++) {
      const angle = (i / ORBIT_PARTICLE_COUNT) * Math.PI * 2;
      const r = 1.45 + (i % 3) * 0.38;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = Math.sin(angle) * r;
      positions[i * 3 + 2] = ((i % 5) - 2) * 0.08;
    }
    return positions;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    const scrollFade = Math.min(1, scrollY / 420);

    if (groupRef.current) {
      const baseTiltX = Math.PI * 0.36;
      const targetRotX = reducedMotion
        ? baseTiltX
        : baseTiltX - state.pointer.y * 0.13;
      const targetRotY = reducedMotion ? 0 : state.pointer.x * 0.22;
      const targetScale = THREE.MathUtils.lerp(1, 0.72, scrollFade);
      const targetY = THREE.MathUtils.lerp(-0.18, -0.58, scrollFade);

      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.07
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.07
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetY,
        0.08
      );
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.08)
      );
    }

    if (!reducedMotion) {
      if (outerRingRef.current) {
        outerRingRef.current.rotation.z += dt * 0.18;
      }
      if (midRingRef.current) {
        midRingRef.current.rotation.z -= dt * 0.34;
      }
      if (innerRingRef.current) {
        innerRingRef.current.rotation.z += dt * 0.45;
      }
      if (meridianRingRef.current) {
        meridianRingRef.current.rotation.y += dt * 0.4;
        meridianRingRef.current.rotation.x += dt * 0.18;
      }
      if (coreRef.current) {
        coreRef.current.rotation.y += dt * 0.52;
        coreRef.current.rotation.z += dt * 0.2;
      }
      if (particlesRef.current) {
        particlesRef.current.rotation.z -= dt * 0.12;
      }
      if (haloRef.current) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.2) * 0.05;
        haloRef.current.scale.setScalar(pulse);
      }
      if (beamRef.current) {
        const mat = beamRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.085 + Math.sin(state.clock.elapsedTime * 1.8) * 0.025;
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#f8fafc" />
      <directionalLight position={[-5, 2, 4]} intensity={1.35} color="#38bdf8" />
      <pointLight position={[0, 1.4, 2.2]} intensity={1.6} distance={10} color="#38bdf8" />

      {/* Procedural Studio Reflections (zero network dependency) */}
      <Environment resolution={64}>
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[0, 4, 3]}
          scale={[6, 2, 1]}
          color="#f8fafc"
        />
        <Lightformer
          form="ring"
          intensity={1.8}
          position={[-4, 2, -2]}
          scale={4}
          color="#38bdf8"
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[4, -2, 2]}
          scale={[4, 1.5, 1]}
          color="#cbd5e1"
        />
      </Environment>

      <group ref={groupRef} position={[0, -0.18, 0]} rotation={[Math.PI * 0.36, 0, 0]}>
        <Float
          speed={reducedMotion ? 0 : 1.4}
          rotationIntensity={0.04}
          floatIntensity={0.1}
        >
          {/* Outer Calibrated Azimuth Ring + Precision Ticks */}
          <group ref={outerRingRef}>
            <mesh>
              <torusGeometry args={[2.15, 0.026, 20, 120]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.14} />
            </mesh>

            {ticks.map((tick) => (
              <mesh
                key={tick.key}
                position={tick.position}
                rotation={tick.rotation}
              >
                <boxGeometry
                  args={[tick.isMajor ? 0.17 : 0.085, tick.isMajor ? 0.028 : 0.016, 0.028]}
                />
                <meshStandardMaterial
                  color={tick.isMajor ? '#38bdf8' : '#94a3b8'}
                  metalness={0.9}
                  roughness={0.2}
                  emissive={tick.isMajor ? '#38bdf8' : '#000000'}
                  emissiveIntensity={tick.isMajor ? 0.55 : 0}
                />
              </mesh>
            ))}
          </group>

          {/* Counter-Rotating Cyan Telemetry Ring + Orbiting Satellites */}
          <group ref={midRingRef} rotation={[0.14, 0.06, 0]}>
            <mesh>
              <torusGeometry args={[1.66, 0.022, 18, 100]} />
              <meshStandardMaterial
                color="#38bdf8"
                metalness={0.86}
                roughness={0.16}
                emissive="#38bdf8"
                emissiveIntensity={0.42}
              />
            </mesh>

            {SATELLITE_ANGLES.map((angle, idx) => (
              <mesh
                key={idx}
                position={[Math.cos(angle) * 1.66, Math.sin(angle) * 1.66, 0]}
              >
                <octahedronGeometry args={[0.072, 0]} />
                <meshStandardMaterial
                  color="#f8fafc"
                  metalness={0.94}
                  roughness={0.12}
                  emissive="#38bdf8"
                  emissiveIntensity={0.6}
                />
              </mesh>
            ))}
          </group>

          {/* Inner Platinum Gimbal Ring */}
          <mesh ref={innerRingRef} rotation={[-0.16, -0.08, 0]}>
            <torusGeometry args={[1.18, 0.018, 16, 84]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.14} />
          </mesh>

          {/* 3D Orthogonal Meridian Arc (adds genuine 3D astrolabe depth below card) */}
          <mesh ref={meridianRingRef} rotation={[0.55, 0.35, 0]}>
            <torusGeometry args={[0.92, 0.015, 16, 72]} />
            <meshStandardMaterial
              color="#7dd3fc"
              metalness={0.9}
              roughness={0.18}
              emissive="#38bdf8"
              emissiveIntensity={0.3}
            />
          </mesh>

          {/* Central Obsidian Reactor Base */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.05]}>
            <cylinderGeometry args={[0.58, 0.72, 0.09, 36]} />
            <meshPhysicalMaterial
              color="#0f172a"
              metalness={0.86}
              roughness={0.16}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>

          {/* Glowing Calibration Halo */}
          <mesh ref={haloRef} position={[0, 0, 0.01]}>
            <ringGeometry args={[0.68, 0.75, 64]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={0.8}
              transparent
              opacity={0.78}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Holographic Projection Beam Rising Toward Portrait */}
          <mesh ref={beamRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.56]}>
            <cylinderGeometry args={[0.92, 0.42, 1.1, 36, 1, true]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.09}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* Precision Levitation Core + Wireframe Cage */}
          <group ref={coreRef} position={[0, 0, 0.16]}>
            <mesh>
              <octahedronGeometry args={[0.22, 0]} />
              <meshStandardMaterial
                color="#e2e8f0"
                metalness={0.95}
                roughness={0.12}
                emissive="#38bdf8"
                emissiveIntensity={0.35}
              />
            </mesh>
            <mesh>
              <icosahedronGeometry args={[0.34, 0]} />
              <meshStandardMaterial
                color="#38bdf8"
                wireframe
                transparent
                opacity={0.55}
                emissive="#38bdf8"
                emissiveIntensity={0.4}
              />
            </mesh>
          </group>

          {/* Orbital Telemetry Particle Ring */}
          <points ref={particlesRef}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={ORBIT_PARTICLE_COUNT}
                array={orbitParticles}
                itemSize={3}
              />
            </bufferGeometry>
            <pointsMaterial
              size={0.036}
              color="#7dd3fc"
              transparent
              opacity={0.7}
              sizeAttenuation
            />
          </points>
        </Float>
      </group>
    </>
  );
}

function PedestalFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div
        className="relative h-32 w-72 sm:w-80 rounded-full border border-[#38bdf8]/45 bg-gradient-to-b from-[#38bdf8]/15 to-transparent shadow-[0_0_55px_rgba(56,189,248,0.2)]"
        style={{ transform: 'perspective(600px) rotateX(68deg)' }}
      >
        <div className="absolute inset-4 rounded-full border border-slate-300/35" />
        <div className="absolute inset-10 rounded-full border border-[#38bdf8]/55" />
      </div>
    </div>
  );
}

export function HeroScene({
  webglSupported,
  isMobile,
  reducedMotion,
  eventSource,
}: HeroSceneProps) {
  const { ref, inView } = useSceneInView();

  if (!webglSupported) {
    return <PedestalFallback />;
  }

  return (
    <SceneErrorBoundary fallback={<PedestalFallback />}>
      <div ref={ref} className="h-full w-full">
        <Canvas
          frameloop={inView ? 'always' : 'demand'}
          dpr={isMobile ? [1, 1.25] : [1, 1.6]}
          camera={{ position: [0, 0.48, 6.2], fov: 36 }}
          eventSource={
            eventSource?.current ? eventSource.current : undefined
          }
          gl={{
            alpha: true,
            antialias: !isMobile,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
          style={{ touchAction: 'pan-y' }}
        >
          <HeroOrbitalPedestal reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
