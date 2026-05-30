import { useState, useRef } from "react";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Obstacle } from "@/types";
import { useSimulationStore } from "@/store/simulationStore";

const MATERIAL_COLORS: Record<string, string> = {
  concrete: "#8b8682",
  glass: "#88ccff",
  iron: "#5a5a5a",
};

interface ObstacleMeshProps {
  obstacle: Obstacle;
}

export function ObstacleMesh({ obstacle }: ObstacleMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { selectedObjectId, setSelectedObjectId, updateObstacle, placeMode } =
    useSimulationStore();

  const isSelected = selectedObjectId === obstacle.id;
  const isGlass = obstacle.material === "glass";

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (placeMode === "none") {
      setSelectedObjectId(isSelected ? null : obstacle.id);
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
    if (isSelected && meshRef.current) {
      const pulse = Math.sin(state.clock.elapsedTime * 4) * 0.05 + 1;
      meshRef.current.scale.setScalar(pulse);
    } else if (meshRef.current) {
      meshRef.current.scale.setScalar(1);
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={[obstacle.position.x, obstacle.position.y, obstacle.position.z]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      castShadow
      receiveShadow
    >
      <boxGeometry
        args={[obstacle.size.x, obstacle.size.y, obstacle.size.z]}
      />
      <meshStandardMaterial
        color={hovered || isSelected ? "#00e5ff" : MATERIAL_COLORS[obstacle.material]}
        transparent={isGlass || true}
        opacity={isGlass ? 0.4 : 0.85}
        metalness={obstacle.material === "iron" ? 0.8 : 0.1}
        roughness={obstacle.material === "iron" ? 0.2 : 0.8}
        emissive={isSelected ? "#00e5ff" : "#000000"}
        emissiveIntensity={isSelected ? 0.2 : 0}
      />
    </mesh>
  );
}
