import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import {
  SkillCategory,
  SkillItem,
  skillCategories,
} from '../../data/skills';
import { SceneErrorBoundary } from '../../components/ErrorBoundary/SceneErrorBoundary';
import { useSceneInView } from '../../hooks/useSceneInView';

interface SkillsSceneProps {
  skills: SkillItem[];
  selectedSkill: SkillItem | null;
  activeCategory: SkillCategory | 'All';
  onSelectSkill: (skill: SkillItem) => void;
  webglSupported: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

const categoryAnchors: Record<SkillCategory, [number, number, number]> = {
  Frontend: [-4.4, 1.95, 0.2],
  Backend: [4.4, 1.95, 0.2],
  Database: [-4.4, -1.95, -0.2],
  'Development Tools': [4.4, -1.95, -0.2],
};

function computeNodePositions(skills: SkillItem[]) {
  const map = new Map<string, [number, number, number]>();

  skillCategories.forEach((cat) => {
    const group = skills.filter((s) => s.category === cat);
    const [cx, cy, cz] = categoryAnchors[cat];
    const count = group.length;
    const radiusX = count >= 4 ? 2.05 : 1.55;
    const radiusY = count >= 4 ? 1.15 : 0.9;

    group.forEach((skill, idx) => {
      if (count === 2) {
        const x = cx + (idx === 0 ? -1.45 : 1.45);
        const y = cy - 0.15;
        const z = cz + (idx === 0 ? 0.15 : -0.15);
        map.set(skill.id, [x, y, z]);
        return;
      }

      const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(angle) * radiusX;
      const y = cy + Math.sin(angle) * radiusY;
      const z = cz + (idx % 2 === 0 ? 0.2 : -0.2);
      map.set(skill.id, [x, y, z]);
    });
  });

  return map;
}

function SkillNode({
  skill,
  position,
  isSelected,
  isDimmed,
  onSelect,
  isMobile,
  reducedMotion,
}: {
  skill: SkillItem;
  position: [number, number, number];
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: (skill: SkillItem) => void;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const scaleVec = useRef(new THREE.Vector3(1, 1, 1));
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const targetScale = isSelected ? 1.24 : hovered ? 1.15 : isDimmed ? 0.82 : 1;
    scaleVec.current.set(targetScale, targetScale, targetScale);
    groupRef.current.scale.lerp(scaleVec.current, 0.1);

    const targetY = position[1] + (hovered && !reducedMotion ? 0.14 : 0);
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      0.1
    );

    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z += delta * (isSelected || hovered ? 0.9 : 0.25);
    }
    void state;
  });

  const active = isSelected || hovered;

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(skill);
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
        speed={reducedMotion ? 0 : 1.4}
        rotationIntensity={0.08}
        floatIntensity={0.14}
      >
        {/* Metallic Node Chassis */}
        <mesh>
          <cylinderGeometry args={[0.42, 0.48, 0.14, 6]} />
          <meshStandardMaterial
            color={active ? '#162032' : '#0e131d'}
            metalness={0.92}
            roughness={0.22}
          />
        </mesh>

        {/* Orbital Accent Ring */}
        <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0, 0]}>
          <torusGeometry args={[0.56, 0.018, 12, 48]} />
          <meshStandardMaterial
            color={active ? '#38bdf8' : '#64748b'}
            metalness={0.88}
            roughness={0.2}
            emissive={active ? '#38bdf8' : '#000000'}
            emissiveIntensity={active ? 0.45 : 0}
          />
        </mesh>

        {/* Crisp Interactive Icon & Label Overlay */}
        <Html
          center
          position={[0, 0.14, 0.28]}
          distanceFactor={isMobile ? 7.8 : 9.8}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(skill);
            }}
            onMouseEnter={() => {
              setHovered(true);
              document.body.style.cursor = 'pointer';
            }}
            onMouseLeave={() => {
              setHovered(false);
              document.body.style.cursor = 'auto';
            }}
            aria-label={`Inspect ${skill.name}`}
            className={`group flex flex-col items-center gap-1.5 transition-all duration-300 select-none cursor-pointer bg-transparent border-0 p-1 focus:outline-none ${
              isDimmed && !active ? 'opacity-35 hover:opacity-85' : 'opacity-100'
            }`}
          >
            <div
              className={`flex ${isMobile ? 'h-8 w-8 p-1' : 'h-10 w-10 p-1.5'} items-center justify-center rounded-lg bg-white/95 shadow-lg border transition-transform duration-300 group-hover:scale-110 ${
                active ? 'border-[#38bdf8] ring-2 ring-[#38bdf8]/40' : 'border-slate-300/30'
              }`}
            >
              <img
                src={skill.icon}
                alt={skill.name}
                className="h-full w-full object-contain pointer-events-none"
              />
            </div>
            <span
              className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-mono-tech tracking-[0.14em] uppercase shadow-md transition-colors duration-300 ${
                active
                  ? 'bg-[#38bdf8] text-[#060709] font-semibold'
                  : 'bg-[#060709]/95 text-slate-100 border border-slate-300/25 group-hover:border-[#38bdf8]/60 group-hover:text-white'
              }`}
            >
              {skill.name}
            </span>
          </button>
        </Html>
      </Float>
    </group>
  );
}

function EcosystemCamera({
  activeCategory,
  isMobile,
  panOffsetRef,
}: {
  activeCategory: SkillCategory | 'All';
  isMobile: boolean;
  panOffsetRef: React.MutableRefObject<number>;
}) {
  const targetPos = useRef(new THREE.Vector3(0, 0, 9.2));
  const targetLook = useRef(new THREE.Vector3(0, -0.2, 0));
  const currentLook = useRef(new THREE.Vector3(0, -0.2, 0));

  useFrame((state) => {
    if (activeCategory === 'All') {
      targetPos.current.set(
        state.pointer.x * 0.45 + panOffsetRef.current,
        0 + state.pointer.y * 0.25,
        isMobile ? 19.5 : 11.8
      );
      targetLook.current.set(panOffsetRef.current * 0.4, 0, 0);
    } else {
      const [ax, ay, az] = categoryAnchors[activeCategory];
      targetPos.current.set(ax * 0.78 + panOffsetRef.current * 0.5, ay * 0.78 + 0.1, isMobile ? 8.2 : 6.4);
      targetLook.current.set(ax, ay, az);
    }

    state.camera.position.lerp(targetPos.current, 0.06);
    currentLook.current.lerp(targetLook.current, 0.08);
    state.camera.lookAt(currentLook.current);
  });

  return null;
}

export function SkillsScene({
  skills,
  selectedSkill,
  activeCategory,
  onSelectSkill,
  webglSupported,
  isMobile,
  reducedMotion,
}: SkillsSceneProps) {
  const nodePositions = useMemo(() => computeNodePositions(skills), [skills]);
  const { ref, inView } = useSceneInView();
  const panOffsetRef = useRef(0);
  const dragStartX = useRef<number | null>(null);

  if (!webglSupported) {
    return null;
  }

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
            -3.5,
            3.5
          );
        }}
        onPointerUp={() => {
          dragStartX.current = null;
        }}
        onPointerLeave={() => {
          dragStartX.current = null;
        }}
        className="relative h-[380px] sm:h-[520px] w-full rounded-2xl border border-slate-300/15 bg-transparent overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.25)]"
      >
        {/* Subtle Interactive Prompt Badge */}
        <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/30 bg-[#060709]/80 px-3 py-1 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] animate-pulse" />
          <span className="font-mono-tech text-[10px] tracking-[0.16em] text-slate-200 uppercase">
            Interactive 3D · Tap Any Skill
          </span>
        </div>
        <Canvas
          frameloop={inView ? 'always' : 'demand'}
          dpr={isMobile ? [1, 1.5] : [1, 1.5]}
          camera={{ position: [0, 0, isMobile ? 19.5 : 11.8], fov: isMobile ? 50 : 46 }}
          gl={{ alpha: true, antialias: true }}
          style={{ touchAction: 'pan-y' }}
        >
          <ambientLight intensity={0.55} />
          <directionalLight position={[6, 8, 6]} intensity={1.8} color="#f8fafc" />
          <directionalLight position={[-6, -4, 4]} intensity={0.95} color="#38bdf8" />

          <EcosystemCamera
            activeCategory={activeCategory}
            isMobile={isMobile}
            panOffsetRef={panOffsetRef}
          />

          {/* Category Cluster Hubs & Connection Lines */}
          {skillCategories.map((cat) => {
            const anchor = categoryAnchors[cat];
            const groupSkills = skills.filter((s) => s.category === cat);
            const isCatActive = activeCategory === 'All' || activeCategory === cat;

            return (
              <group key={cat}>
                {/* Central Category Core */}
                <mesh position={anchor}>
                  <octahedronGeometry args={[0.22, 0]} />
                  <meshStandardMaterial
                    color={isCatActive ? '#38bdf8' : '#334155'}
                    metalness={0.9}
                    roughness={0.2}
                    emissive={isCatActive ? '#38bdf8' : '#000000'}
                    emissiveIntensity={isCatActive ? 0.25 : 0}
                  />
                </mesh>

                <Html
                  position={[
                    anchor[0],
                    anchor[1] + (groupSkills.length >= 4 ? 2.25 : groupSkills.length === 2 ? 1.15 : 2.0),
                    anchor[2],
                  ]}
                  center
                  distanceFactor={isMobile ? 8.2 : 10.2}
                  style={{ pointerEvents: 'none' }}
                >
                  <span
                    className={`whitespace-nowrap rounded-full border px-3 py-1 font-mono-tech text-[10px] tracking-[0.22em] uppercase shadow-md ${
                      isCatActive
                        ? 'border-[#38bdf8]/50 bg-[#060709]/95 text-[#38bdf8]'
                        : 'border-slate-800 bg-[#060709]/80 text-slate-500'
                    }`}
                  >
                    {cat}
                  </span>
                </Html>

                {/* Structural Conduit Lines */}
                {groupSkills.map((skill) => {
                  const pos = nodePositions.get(skill.id);
                  if (!pos) return null;
                  return (
                    <Line
                      key={`line-${skill.id}`}
                      points={[anchor, pos]}
                      color={
                        selectedSkill?.id === skill.id
                          ? '#38bdf8'
                          : isCatActive
                          ? '#334155'
                          : '#1e293b'
                      }
                      lineWidth={selectedSkill?.id === skill.id ? 1.8 : 1}
                      transparent
                      opacity={isCatActive ? 0.65 : 0.25}
                    />
                  );
                })}
              </group>
            );
          })}

          {/* Interactive Skill Nodes */}
          {skills.map((skill) => {
            const pos = nodePositions.get(skill.id) ?? [0, 0, 0];
            const isDimmed =
              activeCategory !== 'All' && skill.category !== activeCategory;
            return (
              <SkillNode
                key={skill.id}
                skill={skill}
                position={pos}
                isSelected={selectedSkill?.id === skill.id}
                isDimmed={isDimmed}
                onSelect={onSelectSkill}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
              />
            );
          })}

          <gridHelper args={[26, 26, '#1e293b', '#0f172a']} position={[0, -3.1, 0]} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
