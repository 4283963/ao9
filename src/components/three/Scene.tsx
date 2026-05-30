import * as THREE from "three";
import { OrbitControls } from "@react-three/drei";

interface SceneProps {
  children: React.ReactNode;
}

export function Scene({ children }: SceneProps) {
  return (
    <>
      <ambientLight intensity={0.4} color="#aaccff" />
      <directionalLight
        position={[20, 30, 20]}
        intensity={1}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-10, 10, -10]} intensity={0.3} color="#aaccff" />

      <gridHelper
        args={[50, 50, 0x00e5ff, 0x1a2744]}
        position={[0, 0.01, 0]}
      />

      {children}

      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={5}
        maxDistance={80}
        maxPolarAngle={Math.PI / 2.1}
        minPolarAngle={Math.PI / 6}
      />
    </>
  );
}
