import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { campusZones, statusToken } from "@/data/campus";
import type { CampusZone } from "@/data/types";

const PLAN_SCALE = 26;

function toWorld(zone: CampusZone): [number, number] {
  return [(zone.x - 0.5) * PLAN_SCALE, (zone.y - 0.5) * PLAN_SCALE];
}

function statusColor(zone: CampusZone) {
  return new THREE.Color(
    zone.status === "alert"
      ? "#ff5f56"
      : zone.status === "warn"
        ? "#f5c451"
        : zone.status === "ok"
          ? "#4ade9a"
          : "#8b93a7",
  );
}

function Building({ zone, index }: { zone: CampusZone; index: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const [x, z] = toWorld(zone);
  const color = useMemo(() => statusColor(zone), [zone]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ref.current) {
      ref.current.position.y = zone.height / 2 + Math.sin(t * 0.5 + index) * 0.12;
    }
    if (glowRef.current) {
      const material = glowRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.28 + Math.sin(t * 1.6 + index * 1.3) * 0.14;
    }
  });

  return (
    <group position={[x, 0, z]}>
      <mesh ref={ref} castShadow receiveShadow>
        <boxGeometry args={[zone.footprint[0], zone.height, zone.footprint[1]]} />
        <meshStandardMaterial
          color="#1b2230"
          roughness={0.55}
          metalness={0.35}
          emissive={color}
          emissiveIntensity={zone.status === "ok" ? 0.05 : 0.12}
        />
      </mesh>
      {/* wire silhouette for definition */}
      <lineSegments position={[0, zone.height / 2, 0]}>
        <edgesGeometry
          args={[new THREE.BoxGeometry(zone.footprint[0], zone.height, zone.footprint[1])]}
        />
        <lineBasicMaterial color="#5b7ea8" transparent opacity={0.45} />
      </lineSegments>
      {/* activity node above the roof */}
      <mesh position={[0, zone.height + 1.1, 0]}>
        <sphereGeometry args={[0.16, 12, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh ref={glowRef} position={[0, zone.height + 1.1, 0]}>
        <sphereGeometry args={[0.42, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} />
      </mesh>
      {/* ground footprint pad */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
        <planeGeometry args={[zone.footprint[0] + 1.1, zone.footprint[1] + 1.1]} />
        <meshBasicMaterial color={color} transparent opacity={0.06} />
      </mesh>
    </group>
  );
}

function Roads() {
  const segments = useMemo(() => {
    const pairs: [CampusZone, CampusZone][] = [];
    const byId = (id: string) => campusZones.find((z) => z.id === id)!;
    const links: [string, string][] = [
      ["library", "main-mess"],
      ["main-mess", "block-32"],
      ["block-32", "block-34"],
      ["library", "student-centre"],
      ["student-centre", "main-ground"],
      ["main-ground", "block-34"],
      ["sports-complex", "student-centre"],
      ["sports-complex", "library"],
      ["main-mess", "student-centre"],
    ];
    links.forEach(([a, b]) => pairs.push([byId(a), byId(b)]));
    return pairs;
  }, []);

  return (
    <group>
      {segments.map(([a, b], i) => {
        const [ax, az] = toWorld(a);
        const [bx, bz] = toWorld(b);
        const dx = bx - ax;
        const dz = bz - az;
        const length = Math.hypot(dx, dz);
        return (
          <mesh
            key={i}
            position={[(ax + bx) / 2, 0.015, (az + bz) / 2]}
            rotation={[-Math.PI / 2, 0, -Math.atan2(dz, dx)]}
          >
            <planeGeometry args={[length, 0.28]} />
            <meshBasicMaterial color="#3f6fa3" transparent opacity={0.3} />
          </mesh>
        );
      })}
    </group>
  );
}

function DataPulses() {
  const group = useRef<THREE.Group>(null);
  const points = useMemo(
    () =>
      campusZones.map((zone, i) => ({
        from: toWorld(zone),
        to: toWorld(campusZones[(i + 3) % campusZones.length]!),
        offset: i * 0.37,
        color: statusColor(zone),
      })),
    [],
  );

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.children.forEach((child, i) => {
      const p = points[i]!;
      const k = (t * 0.18 + p.offset) % 1;
      child.position.set(
        THREE.MathUtils.lerp(p.from[0], p.to[0], k),
        1.1 + Math.sin(k * Math.PI) * 1.6,
        THREE.MathUtils.lerp(p.from[1], p.to[1], k),
      );
    });
  });

  return (
    <group ref={group}>
      {points.map((p, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial color={p.color} />
        </mesh>
      ))}
    </group>
  );
}

function Particles({ count = 220 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * PLAN_SCALE * 1.5;
      arr[i * 3 + 1] = Math.random() * 12;
      arr[i * 3 + 2] = (Math.random() - 0.5) * PLAN_SCALE * 1.5;
    }
    return arr;
  }, [count]);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.015;
    const material = ref.current.material as THREE.PointsMaterial;
    material.opacity = 0.34 + Math.sin(state.clock.elapsedTime * 0.5) * 0.06;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.07} color="#79b7ff" transparent opacity={0.35} sizeAttenuation />
    </points>
  );
}

function CameraRig({
  scrollRef,
  pointerRef,
  reduced,
}: {
  scrollRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reduced: boolean;
}) {
  const { camera } = useThree();
  const current = useRef(new THREE.Vector3(0, 15, 22));

  useFrame((_, delta) => {
    const progress = reduced ? 0 : scrollRef.current;
    const pointer = reduced ? { x: 0, y: 0 } : pointerRef.current;
    const targetX = Math.sin(progress * Math.PI * 0.9) * 12 + pointer.x * 2.4;
    const targetY = 16 - progress * 8 + pointer.y * -1.6;
    const targetZ = 23 - progress * 14;
    const k = 1 - Math.exp(-2.2 * Math.min(delta, 0.05));
    current.current.lerp(new THREE.Vector3(targetX, Math.max(targetY, 4.5), targetZ), k);
    camera.position.copy(current.current);
    camera.lookAt(0, 1.4, -progress * 3);
  });

  return null;
}

export default function CampusScene({
  scrollRef,
  pointerRef,
  reduced = false,
  quality = "high",
}: {
  scrollRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reduced?: boolean;
  quality?: "high" | "low";
}) {
  return (
    <Canvas
      dpr={[1, quality === "high" ? 1.75 : 1]}
      camera={{ position: [0, 15, 22], fov: 46 }}
      gl={{ antialias: quality === "high", powerPreference: "high-performance" }}
      data-cursor="scene"
    >
      <color attach="background" args={["#0b0e14"]} />
      <fog attach="fog" args={["#0b0e14", 26, 62]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[12, 20, 8]} intensity={1.1} color="#9cc6ff" />
      <pointLight position={[-14, 8, -8]} intensity={40} color="#4f7dff" distance={40} />
      <pointLight position={[12, 6, 10]} intensity={26} color="#37d6e0" distance={36} />

      <gridHelper args={[PLAN_SCALE * 2, 40, "#1d2a3d", "#141c29"]} position={[0, 0, 0]} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 0]}>
        <planeGeometry args={[PLAN_SCALE * 2.4, PLAN_SCALE * 2.4]} />
        <meshStandardMaterial color="#0c1017" roughness={1} />
      </mesh>

      <Roads />
      {campusZones.map((zone, i) => (
        <Building key={zone.id} zone={zone} index={i} />
      ))}
      {quality === "high" ? <DataPulses /> : null}
      <Particles count={quality === "high" ? 220 : 90} />
      <CameraRig scrollRef={scrollRef} pointerRef={pointerRef} reduced={reduced} />
    </Canvas>
  );
}

export { statusToken };
