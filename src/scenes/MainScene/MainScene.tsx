import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary } from '../../components/ErrorBoundary/SceneErrorBoundary';

interface MainSceneProps {
  webglSupported: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

function ArchitecturalUniverse({
  isMobile,
  reducedMotion,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const particleCount = isMobile ? 160 : 420;

  const particlePositions = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 36;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 32 - 6;
    }
    return positions;
  }, [particleCount]);

  const monoliths = useMemo(
    () => [
      { pos: [-9, -1.5, -12] as [number, number, number], scale: [1.1, 6.5, 1.1] as [number, number, number], rot: [0, 0.35, 0] as [number, number, number] },
      { pos: [10, -2.0, -14] as [number, number, number], scale: [1.3, 7.2, 1.3] as [number, number, number], rot: [0, -0.4, 0] as [number, number, number] },
      { pos: [-13, 1.0, -20] as [number, number, number], scale: [1.6, 9.0, 1.6] as [number, number, number], rot: [0, 0.2, 0] as [number, number, number] },
      { pos: [13.5, 0.5, -22] as [number, number, number], scale: [1.5, 8.5, 1.5] as [number, number, number], rot: [0, -0.25, 0] as [number, number, number] },
      { pos: [0, -4.5, -18] as [number, number, number], scale: [18, 0.25, 18] as [number, number, number], rot: [0, 0.78, 0] as [number, number, number] },
    ],
    []
  );

  useFrame((state, delta) => {
    const scrollMax = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const scrollProgress = Math.min(1, Math.max(0, window.scrollY / scrollMax));

    // Scroll-controlled camera trajectory
    const targetCamY = 1.2 - scrollProgress * 4.5;
    const targetCamZ = 10.5 - scrollProgress * 4.0;
    const targetCamX = Math.sin(scrollProgress * Math.PI * 1.5) * 1.4;

    const pointerX = reducedMotion ? 0 : state.pointer.x * 0.45;
    const pointerY = reducedMotion ? 0 : state.pointer.y * 0.28;

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      targetCamX + pointerX,
      0.025
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      targetCamY + pointerY,
      0.025
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetCamZ,
      0.025
    );
    state.camera.lookAt(0, targetCamY * 0.45, -8);

    if (!reducedMotion) {
      if (ringsRef.current) {
        ringsRef.current.rotation.z += delta * 0.045;
        ringsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.08 + 0.35;
      }
      if (particlesRef.current) {
        particlesRef.current.rotation.y += delta * 0.015;
      }
    }
  });

  return (
    <>
      <color attach="background" args={['#060709']} />
      <fog attach="fog" args={['#060709', 9, 34]} />

      {/* Cinematic Lighting */}
      <ambientLight intensity={0.35} />
      <directionalLight position={[8, 12, 8]} intensity={1.4} color="#e2e8f0" />
      <directionalLight position={[-10, 4, -6]} intensity={0.85} color="#38bdf8" />
      <pointLight position={[0, 3, -6]} intensity={1.2} distance={20} color="#cbd5e1" />

      <group ref={groupRef}>
        {/* Architectural Monoliths */}
        {monoliths.map((m, idx) => (
          <mesh key={idx} position={m.pos} scale={m.scale} rotation={m.rot}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color="#0f131b"
              metalness={0.88}
              roughness={0.28}
            />
          </mesh>
        ))}

        {/* Orbital Architectural Chrome Rings */}
        <group ref={ringsRef} position={[0, 0.5, -11]}>
          <mesh>
            <torusGeometry args={[6.2, 0.025, 16, 120]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.18} />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[8.4, 0.02, 16, 120]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.85} roughness={0.25} emissive="#38bdf8" emissiveIntensity={0.15} />
          </mesh>
        </group>

        {/* Subtle Floating Geometric Accents */}
        {!isMobile && (
          <Float speed={reducedMotion ? 0 : 1.1} rotationIntensity={0.3} floatIntensity={0.4}>
            <mesh position={[-5.5, 2.2, -9]} rotation={[0.4, 0.6, 0]}>
              <octahedronGeometry args={[0.45, 0]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.15} wireframe />
            </mesh>
            <mesh position={[5.8, -1.2, -10]} rotation={[0.2, 0.8, 0]}>
              <icosahedronGeometry args={[0.5, 0]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.2} wireframe />
            </mesh>
          </Float>
        )}

        {/* Architectural Horizon Grid */}
        <gridHelper
          args={[48, 36, '#1e293b', '#0f172a']}
          position={[0, -4.3, -10]}
        />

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
      </group>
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
        className="fixed inset-0 -z-10 bg-[#060709]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 70% 20%, rgba(56, 189, 248, 0.08), transparent 45%), linear-gradient(to bottom, #060709, #0b0d12)',
        }}
      />
    );
  }

  return (
    <SceneErrorBoundary
      fallback={
        <div
          aria-hidden="true"
          className="fixed inset-0 -z-10 bg-[#060709]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 70% 20%, rgba(56, 189, 248, 0.08), transparent 45%), linear-gradient(to bottom, #060709, #0b0d12)',
          }}
        />
      }
    >
      <div aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none">
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 1.75]}
          camera={{ position: [0, 1.2, 10.5], fov: 48, near: 0.1, far: 60 }}
          gl={{ antialias: !isMobile, powerPreference: 'high-performance' }}
        >
          <ArchitecturalUniverse isMobile={isMobile} reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
