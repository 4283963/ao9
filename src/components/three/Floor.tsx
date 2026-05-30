import { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { useSimulationStore } from "@/store/simulationStore";

interface FloorProps {
  size: number;
}

export function Floor({ size }: FloorProps) {
  const { placeMode, addEmitter, addObstacle, selectedObjectId, setSelectedObjectId } =
    useSimulationStore();

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (placeMode === "none") {
      setSelectedObjectId(null);
      return;
    }

    const point = event.point;

    if (placeMode === "emitter") {
      addEmitter({ x: point.x, y: 2, z: point.z });
    } else if (placeMode === "concrete" || placeMode === "glass" || placeMode === "iron") {
      addObstacle({ x: point.x, y: 3, z: point.z }, placeMode);
    }
  };

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    if (placeMode !== "none") {
      const mesh = event.target as unknown as THREE.Mesh;
      mesh.material = new THREE.MeshStandardMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: 0.2,
      });
    }
  };

  const handlePointerOut = (event: ThreeEvent<PointerEvent>) => {
    const mesh = event.target as unknown as THREE.Mesh;
    mesh.material = new THREE.MeshStandardMaterial({
      color: 0x141b2d,
      transparent: true,
      opacity: 0.5,
    });
  };

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      receiveShadow
    >
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial color={0x141b2d} transparent opacity={0.5} />
    </mesh>
  );
}
