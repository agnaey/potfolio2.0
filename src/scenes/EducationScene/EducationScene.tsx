import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { EducationItem } from '../../data/education';
import { SceneErrorBoundary } from '../../components/ErrorBoundary/SceneErrorBoundary';
import { useSceneInView } from '../../hooks/useSceneInView';

interface EducationSceneProps {
  items: EducationItem[];
  activeId: string;
  onSelect: (id: string) => void;
  webglSupported: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

const nodePositions: [number, number, number][] = [
  [-7.6, -0.45, 0.3],
  [-3.8, -0.15, 0],
  [0, 0.15, -0.2],
  [3.8, 0.45, 0],
  [7.6, 0.75, 0.3],
];

function TimelineMilestoneNode({
  item,
  position,
  index,
  isActive,
  onSelect,
  isMobile,
  reducedMotion,
}: {
  item: EducationItem;
  position: [number, number, number];
  index: number;
  isActive: boolean;
  onSelect: (id: string) => void;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const scaleVec = useRef(new THREE.Vector3(1, 1, 1));
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (!groupRef.current) return;
    const targetScale = isActive ? 1.1 : hovered ? 1.04 : 0.96;
    const targetY = position[1] + (isActive ? 0.14 : hovered ? 0.08 : 0);
    scaleVec.current.set(targetScale, targetScale, targetScale);
    groupRef.current.scale.lerp(scaleVec.current, 0.045);
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      0.045
    );
  });

  const highlight = isActive || hovered;

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(item.id);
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
        speed={reducedMotion || isActive ? 0 : 0.75}
        rotationIntensity={0.025}
        floatIntensity={0.08}
      >
        {/* Architectural Pylon Base */}
        <mesh position={[0, -0.85, 0]}>
          <cylinderGeometry args={[0.45, 0.65, 0.22, 6]} />
          <meshStandardMaterial color="#0e131d" metalness={0.92} roughness={0.22} />
        </mesh>

        {/* Vertical Chrome Spine Pillar */}
        <mesh position={[0, -0.2, -0.08]}>
          <boxGeometry args={[0.08, 1.3, 0.08]} />
          <meshStandardMaterial
            color={highlight ? '#38bdf8' : '#94a3b8'}
            metalness={0.9}
            roughness={0.18}
            emissive={highlight ? '#38bdf8' : '#000000'}
            emissiveIntensity={highlight ? 0.35 : 0}
          />
        </mesh>

        {/* Floating Metallic Data Panel */}
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[2.15, 1.05, 0.06]} />
          <meshStandardMaterial color="#0b0f17" metalness={0.9} roughness={0.24} />
        </mesh>

        {/* Panel Rim */}
        <mesh position={[0, 0.25, 0.01]}>
          <boxGeometry args={[2.2, 1.1, 0.02]} />
          <meshStandardMaterial
            color={highlight ? '#38bdf8' : '#475569'}
            metalness={0.85}
            roughness={0.2}
            emissive={highlight ? '#38bdf8' : '#000000'}
            emissiveIntensity={highlight ? 0.28 : 0.04}
          />
        </mesh>

        {/* Floating HTML Telemetry */}
        <Html
          center
          position={[0, 0.25, 0.08]}
          distanceFactor={isMobile ? 6.8 : 8.5}
          style={{ pointerEvents: 'none' }}
        >
          {!isActive ? (
            <div
              className={`whitespace-nowrap rounded-full border px-3 py-1 font-mono-tech text-[10px] tracking-[0.16em] uppercase shadow-md transition-all duration-500 ease-out ${
                hovered
                  ? 'border-[#38bdf8]/60 bg-[#0b1220]/95 text-white scale-105 shadow-[0_0_16px_rgba(56,189,248,0.22)]'
                  : 'border-slate-300/20 bg-[#060709]/90 text-slate-300'
              }`}
            >
              <span className="text-[#38bdf8] mr-1">0{index + 1}</span> · {item.period}
            </div>
          ) : (
            <div className="w-[185px] select-none rounded-xl border border-[#38bdf8]/45 bg-[#060709]/92 px-3 py-2 text-center space-y-1 shadow-xl backdrop-blur-md transition-all duration-500 ease-out">
              <div className="font-mono-tech text-[9px] tracking-[0.2em] text-[#38bdf8] uppercase">
                0{index + 1} · {item.kind === 'experience' ? 'EXP' : 'EDU'} · {item.period}
              </div>
              <div className="font-display text-[11px] font-semibold leading-tight text-white">
                {item.program}
              </div>
              <div className="text-[9px] text-slate-300 leading-tight">
                {item.institution}
              </div>
            </div>
          )}
        </Html>
      </Float>
    </group>
  );
}

function TimelineCameraRig({
  items,
  activeId,
  isMobile,
  panOffsetRef,
}: {
  items: EducationItem[];
  activeId: string;
  isMobile: boolean;
  panOffsetRef: React.MutableRefObject<number>;
}) {
  const targetPos = useRef(new THREE.Vector3(0, 0.5, 7.6));
  const targetLook = useRef(new THREE.Vector3(0, 0.1, 0));
  const currentLook = useRef(new THREE.Vector3(0, 0.1, 0));

  useFrame((state) => {
    const idx = items.findIndex((i) => i.id === activeId);
    const activePos = nodePositions[idx >= 0 ? idx : 0];

    targetPos.current.set(
      activePos[0] * 0.72 + state.pointer.x * 0.3 + panOffsetRef.current,
      activePos[1] + 0.35 + state.pointer.y * 0.15,
      isMobile ? 8.8 : 7.0
    );
    targetLook.current.set(
      activePos[0] * 0.8 + panOffsetRef.current * 0.6,
      activePos[1] + 0.1,
      activePos[2]
    );

    state.camera.position.lerp(targetPos.current, 0.038);
    currentLook.current.lerp(targetLook.current, 0.048);
    state.camera.lookAt(currentLook.current);
  });

  return null;
}

export function EducationScene({
  items,
  activeId,
  onSelect,
  webglSupported,
  isMobile,
  reducedMotion,
}: EducationSceneProps) {
  const { ref, inView } = useSceneInView();
  const panOffsetRef = useRef(0);
  const dragStartX = useRef<number | null>(null);

  if (!webglSupported) {
    return null;
  }

  // Chronological left-to-right order
  const chronological = [...items].reverse();

  return (
    <SceneErrorBoundary fallback={null}>
      <div
        ref={ref}
        onPointerDown={(e) => {
          dragStartX.current = e.clientX;
        }}
        onPointerMove={(e) => {
          if (dragStartX.current === null) return;
          const dx = e.clientX - dragStartX.current;
          dragStartX.current = e.clientX;
          panOffsetRef.current = THREE.MathUtils.clamp(
            panOffsetRef.current - dx * 0.015,
            -4.5,
            4.5
          );
        }}
        onPointerUp={() => {
          dragStartX.current = null;
        }}
        onPointerLeave={() => {
          dragStartX.current = null;
        }}
        className="relative h-[340px] sm:h-[400px] w-full rounded-2xl border border-slate-300/15 bg-transparent overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.25)]"
      >
        {/* Subtle Interactive Prompt Badge */}
        <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/30 bg-[#060709]/80 px-3 py-1 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] animate-pulse" />
          <span className="font-mono-tech text-[10px] tracking-[0.16em] text-slate-200 uppercase">
            Interactive 3D · Tap a Milestone
          </span>
        </div>
        <Canvas
          frameloop={inView ? 'always' : 'demand'}
          dpr={isMobile ? [1, 1.5] : [1, 1.5]}
          camera={{ position: [0, 0.5, isMobile ? 8.8 : 7.0], fov: 44 }}
          gl={{ alpha: true, antialias: true }}
          style={{ touchAction: 'pan-y' }}
        >
          <ambientLight intensity={0.55} />
          <directionalLight position={[5, 8, 6]} intensity={1.8} color="#f8fafc" />
          <directionalLight position={[-6, 2, 4]} intensity={0.9} color="#38bdf8" />

          <TimelineCameraRig
            items={chronological}
            activeId={activeId}
            isMobile={isMobile}
            panOffsetRef={panOffsetRef}
          />

          {/* Connected Structural Spine */}
          <Line
            points={nodePositions.slice(0, chronological.length)}
            color="#38bdf8"
            lineWidth={1.6}
            transparent
            opacity={0.55}
          />

          {chronological.map((item, idx) => (
            <TimelineMilestoneNode
              key={item.id}
              item={item}
              position={nodePositions[idx] ?? [0, 0, 0]}
              index={idx}
              isActive={activeId === item.id}
              onSelect={onSelect}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
          ))}

          <gridHelper args={[24, 24, '#1e293b', '#0f172a']} position={[0, -1.5, 0]} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
