import { useRef, useState } from "react";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Emitter } from "@/types";
import { useSimulationStore } from "@/store/simulationStore";

interface EmitterMeshProps {
  emitter: Emitter;
}

export function EmitterMesh({ emitter }: EmitterMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const [hovered, setHovered] = useState(false);
  const { selectedObjectId, setSelectedObjectId, placeMode } = useSimulationStore();

  const isSelected = selectedObjectId === emitter.id;

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (placeMode === "none") {
      setSelectedObjectId(isSelected ? null : emitter.id);
    }
  };

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(true);
    document.body.style.cursor = "pointer";
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = "auto";
  };

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.02;
      const pulse = Math.sin(state.clock.elapsedTime * 2) * 0.2 + 1;
      if (lightRef.current && lightRef.current) {
        lightRef.current.intensity = 1.5 * pulse;
      }
    }
  });

  return (
    <group ref={groupRef} position={[emitter.position.x, emitter.position.y, emitter.position.z]}>
      <pointLight
        ref={lightRef}
        color="#00e5ff"
        intensity={1.5}
        distance={15}
        castShadow
      />

      <mesh
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <sphereGeometry args={[0.6, 16, 16]} />
        <meshStandardMaterial
          color={hovered || isSelected ? "#00ffff" : "#00e5ff"}
          emissive="#00e5ff"
          emissiveIntensity={isSelected ? 0.8 : 0.5}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.8, 1.2, 32, 1]} />
        <meshBasicMaterial color="#00e5ff" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>

      <mesh>
        <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
        <meshStandardMaterial color="#333" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  );
}
