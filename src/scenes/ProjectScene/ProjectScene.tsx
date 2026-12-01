import { Suspense, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { ProjectItem } from '../../data/projects';
import { SceneErrorBoundary } from '../../components/ErrorBoundary/SceneErrorBoundary';
import { useSceneInView } from '../../hooks/useSceneInView';

interface ProjectSceneProps {
  projects: ProjectItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  webglSupported: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

function ProjectScreenTexture({ image }: { image: string }) {
  const texture = useTexture(image);
  return (
    <meshBasicMaterial map={texture} toneMapped={false} />
  );
}

function ExhibitionStructure({
  project,
  isSelected,
  hasSelection,
  onSelect,
  isMobile,
  reducedMotion,
}: {
  project: ProjectItem;
  isSelected: boolean;
  hasSelection: boolean;
  onSelect: (id: string) => void;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const scaleVec = useRef(new THREE.Vector3(1, 1, 1));
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const targetScale = isSelected ? 1.12 : hovered ? 1.06 : hasSelection ? 0.85 : 1;
    scaleVec.current.set(targetScale, targetScale, targetScale);
    groupRef.current.scale.lerp(scaleVec.current, 0.08);

    if (!reducedMotion && !isSelected) {
      groupRef.current.rotation.y =
        Math.sin(state.clock.elapsedTime * 0.4 + project.position[0]) * 0.08;
    } else if (isSelected) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        0,
        0.08
      );
    }

    if (hovered && !reducedMotion) {
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        project.position[1] + 0.16,
        0.1
      );
    } else {
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        project.position[1],
        0.1
      );
    }
    void delta;
  });

  const accentColor = isSelected || hovered ? '#38bdf8' : '#94a3b8';

  return (
    <group
      ref={groupRef}
      position={project.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(project.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <Float
        speed={reducedMotion || isSelected ? 0 : 1.2}
        rotationIntensity={0.05}
        floatIntensity={0.18}
      >
        {/* Distinct 3D Architectural Identity per Project */}
        {project.exhibitionType === 'monolith-commerce' && (
          <group>
            {/* Stacked Modular Commerce Plinths */}
            <mesh position={[0, -1.25, 0]}>
              <boxGeometry args={[2.7, 0.18, 1.3]} />
              <meshStandardMaterial color="#11151e" metalness={0.9} roughness={0.25} />
            </mesh>
            <mesh position={[-1.35, 0, -0.1]}>
              <boxGeometry args={[0.14, 2.1, 0.3]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.16} />
            </mesh>
            <mesh position={[1.35, 0, -0.1]}>
              <boxGeometry args={[0.14, 2.1, 0.3]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.16} />
            </mesh>
          </group>
        )}

        {project.exhibitionType === 'cinema-pavilion' && (
          <group>
            {/* Stepped Cinema Pavilion Base & Arch */}
            <mesh position={[0, -1.25, 0]}>
              <cylinderGeometry args={[1.6, 1.85, 0.22, 6]} />
              <meshStandardMaterial color="#11151e" metalness={0.9} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0, -0.12]}>
              <torusGeometry args={[1.65, 0.035, 16, 64, Math.PI]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.15} />
            </mesh>
          </group>
        )}

        {project.exhibitionType === 'athletic-sculpture' && (
          <group>
            {/* Angled Kinetic Blade Frame */}
            <mesh position={[0, -1.25, 0]} rotation={[0, 0.2, 0]}>
              <boxGeometry args={[2.6, 0.16, 1.1]} />
              <meshStandardMaterial color="#11151e" metalness={0.9} roughness={0.25} />
            </mesh>
            <mesh position={[-1.4, 0, 0]} rotation={[0, 0, 0.14]}>
              <boxGeometry args={[0.1, 2.2, 0.22]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.14} />
            </mesh>
            <mesh position={[1.4, 0, 0]} rotation={[0, 0, -0.14]}>
              <boxGeometry args={[0.1, 2.2, 0.22]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.14} />
            </mesh>
          </group>
        )}

        {project.exhibitionType === 'universe-core' && (
          <group>
            {/* Compact Orbital Chrome Rings behind frame */}
            <mesh position={[0, 0, -0.18]} rotation={[0.25, 0.15, 0]}>
              <torusGeometry args={[1.22, 0.022, 16, 64]} />
              <meshStandardMaterial color="#38bdf8" metalness={0.92} roughness={0.18} emissive="#38bdf8" emissiveIntensity={0.22} />
            </mesh>
            <mesh position={[0, 0, -0.22]} rotation={[-0.3, -0.2, 0]}>
              <torusGeometry args={[1.38, 0.016, 16, 64]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
            </mesh>
          </group>
        )}

        {project.exhibitionType === 'data-monolith' && (
          <group>
            {/* Architectural Telemetry Pillars */}
            <mesh position={[0, -1.25, 0]}>
              <boxGeometry args={[2.7, 0.16, 1.15]} />
              <meshStandardMaterial color="#11151e" metalness={0.9} roughness={0.25} />
            </mesh>
            <mesh position={[-1.36, -0.2, -0.05]}>
              <boxGeometry args={[0.12, 1.8, 0.18]} />
              <meshStandardMaterial color="#38bdf8" metalness={0.88} roughness={0.2} emissive="#38bdf8" emissiveIntensity={0.18} />
            </mesh>
            <mesh position={[1.36, 0.1, -0.05]}>
              <boxGeometry args={[0.12, 2.2, 0.18]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.16} />
            </mesh>
          </group>
        )}

        {/* Metallic Backing Chassis */}
        <mesh position={[0, 0, -0.05]}>
          <boxGeometry args={[2.56, 1.56, 0.08]} />
          <meshStandardMaterial color="#0b0e14" metalness={0.92} roughness={0.2} />
        </mesh>

        {/* Accent Rim Border */}
        <mesh position={[0, 0, -0.04]}>
          <boxGeometry args={[2.62, 1.62, 0.04]} />
          <meshStandardMaterial
            color={accentColor}
            metalness={0.85}
            roughness={0.2}
            emissive={accentColor}
            emissiveIntensity={isSelected || hovered ? 0.35 : 0.05}
          />
        </mesh>

        {/* Actual Project Screenshot Display Plane or Procedural Architecture Screen */}
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[2.42, 1.42]} />
          {project.image ? (
            <Suspense
              fallback={<meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.5} />}
            >
              <ProjectScreenTexture image={project.image} />
            </Suspense>
          ) : (
            <meshStandardMaterial
              color="#0a1220"
              metalness={0.75}
              roughness={0.25}
              emissive="#0c4a6e"
              emissiveIntensity={0.35}
            />
          )}
        </mesh>

        {!project.image && (
          <Html center position={[0, 0, 0.06]} style={{ pointerEvents: 'none' }}>
            <div className="w-[180px] select-none text-center space-y-1.5">
              <div className="font-mono-tech text-[9px] tracking-[0.22em] text-[#38bdf8] uppercase">
                SYSTEM // {project.index}
              </div>
              <div className="font-display text-xs font-semibold text-white leading-tight">
                {project.title}
              </div>
              <div className="text-[9px] text-slate-400">
                {project.technologies.slice(0, 3).join(' · ')}
              </div>
            </div>
          </Html>
        )}

        {/* Floating Index & Title Label */}
        {!isSelected && !isMobile && (
          <Html
            position={[0, -1.08, 0.08]}
            center
            distanceFactor={8.5}
            style={{ pointerEvents: 'none' }}
          >
            <div className="whitespace-nowrap rounded-full border border-slate-300/20 bg-[#060709]/90 px-2.5 py-0.5 text-[9px] font-medium tracking-[0.18em] text-slate-200 uppercase backdrop-blur-md">
              <span className="text-[#38bdf8] mr-1.5">{project.index}</span>
              {project.title}
            </div>
          </Html>
        )}
      </Float>
    </group>
  );
}

function CameraRig({
  projects,
  selectedId,
  isMobile,
}: {
  projects: ProjectItem[];
  selectedId: string | null;
  isMobile: boolean;
}) {
  const overviewZ = isMobile ? 16.5 : 10.8;
  const targetPos = useRef(new THREE.Vector3(0, 0.6, overviewZ));
  const targetLook = useRef(new THREE.Vector3(0, 0, 0));
  const currentLook = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((state) => {
    const selected = projects.find((p) => p.id === selectedId);
    if (selected) {
      targetPos.current.set(
        selected.cameraOffset[0],
        selected.cameraOffset[1],
        selected.cameraOffset[2] + (isMobile ? 1.4 : 0)
      );
      targetLook.current.set(
        selected.position[0],
        selected.position[1],
        selected.position[2]
      );
    } else {
      targetPos.current.set(
        state.pointer.x * 0.5,
        0.6 + state.pointer.y * 0.25,
        overviewZ
      );
      targetLook.current.set(0, 0, 0);
    }

    state.camera.position.lerp(targetPos.current, 0.065);
    currentLook.current.lerp(targetLook.current, 0.08);
    state.camera.lookAt(currentLook.current);
  });

  return null;
}

export function ProjectScene({
  projects,
  selectedId,
  onSelect,
  webglSupported,
  isMobile,
  reducedMotion,
}: ProjectSceneProps) {
  const { ref, inView } = useSceneInView();

  if (!webglSupported) {
    return null;
  }

  return (
    <SceneErrorBoundary fallback={null}>
      <div ref={ref} className="relative h-[300px] sm:h-[420px] lg:h-[480px] w-full rounded-2xl border border-slate-300/15 bg-transparent overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.25)]">
        {/* Subtle Interactive Prompt Badge */}
        <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/30 bg-[#060709]/80 px-3 py-1 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] animate-pulse" />
          <span className="font-mono-tech text-[10px] tracking-[0.16em] text-slate-200 uppercase">
            Interactive 3D · Tap a Showcase
          </span>
        </div>
        <Canvas
          frameloop={inView ? 'always' : 'demand'}
          dpr={isMobile ? [1, 1.5] : [1, 1.5]}
          camera={{ position: [0, 0.35, isMobile ? 16.5 : 10.8], fov: 48 }}
          gl={{ alpha: true, antialias: true }}
          style={{ touchAction: 'pan-y' }}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 8, 6]} intensity={1.8} color="#f8fafc" />
          <directionalLight position={[-6, 3, 4]} intensity={0.9} color="#38bdf8" />

          <CameraRig projects={projects} selectedId={selectedId} isMobile={isMobile} />

          <gridHelper args={[24, 24, '#1e293b', '#0f172a']} position={[0, -1.45, 0]} />

          {projects.map((project) => (
            <ExhibitionStructure
              key={project.id}
              project={project}
              isSelected={selectedId === project.id}
              hasSelection={selectedId !== null}
              onSelect={onSelect}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
          ))}
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
