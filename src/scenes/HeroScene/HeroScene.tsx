import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary } from '../../components/ErrorBoundary/SceneErrorBoundary';
import { useSceneInView } from '../../hooks/useSceneInView';

interface HeroSceneProps {
  webglSupported: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

function HeroSculpture({ reducedMotion }: { reducedMotion: boolean }) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.35,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.25,
        0.05
      );
    }

    if (!reducedMotion) {
      if (outerRingRef.current) outerRingRef.current.rotation.z += delta * 0.22;
      if (innerRingRef.current) innerRingRef.current.rotation.x += delta * 0.32;
      if (coreRef.current) {
        coreRef.current.rotation.y += delta * 0.35;
        coreRef.current.rotation.x += delta * 0.18;
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#f8fafc" />
      <directionalLight position={[-5, -3, 3]} intensity={1.1} color="#38bdf8" />
      <pointLight position={[0, 0, 3]} intensity={1.0} color="#e2e8f0" />

      <group ref={groupRef}>
        <Float speed={reducedMotion ? 0 : 1.5} rotationIntensity={0.2} floatIntensity={0.35}>
          {/* Outer Chrome Architectural Ring */}
          <mesh ref={outerRingRef} rotation={[0.45, 0.2, 0]}>
            <torusGeometry args={[2.05, 0.035, 24, 96]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.12} />
          </mesh>

          {/* Inner Platinum-Cyan Ring */}
          <mesh ref={innerRingRef} rotation={[-0.6, 0.5, 0]}>
            <torusGeometry args={[1.55, 0.025, 20, 84]} />
            <meshStandardMaterial
              color="#38bdf8"
              metalness={0.85}
              roughness={0.2}
              emissive="#38bdf8"
              emissiveIntensity={0.22}
            />
          </mesh>

          {/* Precision Geometric Core */}
          <mesh ref={coreRef}>
            <octahedronGeometry args={[0.78, 0]} />
            <meshStandardMaterial color="#1e293b" metalness={0.92} roughness={0.18} />
          </mesh>

          {/* Wireframe Cage */}
          <mesh rotation={[0.3, 0.4, 0]}>
            <icosahedronGeometry args={[1.15, 0]} />
            <meshStandardMaterial
              color="#94a3b8"
              metalness={0.9}
              roughness={0.2}
              wireframe
              transparent
              opacity={0.35}
            />
          </mesh>
        </Float>
      </group>
    </>
  );
}

export function HeroScene({
  webglSupported,
  isMobile,
  reducedMotion,
}: HeroSceneProps) {
  const { ref, inView } = useSceneInView();

  if (!webglSupported) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-2xl border border-slate-300/15 bg-slate-900/40">
        <div className="h-44 w-44 rounded-full border border-[#38bdf8]/40 bg-gradient-to-br from-slate-800/60 to-slate-950/80 shadow-[0_0_50px_rgba(56,189,248,0.12)]" />
      </div>
    );
  }

  return (
    <SceneErrorBoundary
      fallback={
        <div className="flex h-full w-full items-center justify-center rounded-2xl border border-slate-300/15 bg-slate-900/40">
          <div className="h-44 w-44 rounded-full border border-[#38bdf8]/40 bg-gradient-to-br from-slate-800/60 to-slate-950/80 shadow-[0_0_50px_rgba(56,189,248,0.12)]" />
        </div>
      }
    >
      <div ref={ref} className="h-full w-full">
        <Canvas
          frameloop={inView ? 'always' : 'demand'}
          dpr={isMobile ? [1, 1.25] : [1, 1.5]}
          camera={{ position: [0, 0, 5.4], fov: 42 }}
          gl={{ alpha: true, antialias: !isMobile }}
          style={{ touchAction: 'pan-y' }}
        >
          <HeroSculpture reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
