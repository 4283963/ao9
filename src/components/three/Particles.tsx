import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SimulateResult } from "@/types";

interface ParticlesProps {
  result: SimulateResult;
  minDbm?: number;
  maxDbm?: number;
}

function dbmToColorArray(dbm: number, minDbm: number, maxDbm: number): [number, number, number] {
  const normalized = Math.max(0, Math.min(1, (dbm - minDbm) / (maxDbm - minDbm)));

  const colorStops = [
    { pos: 0, r: 0.12, g: 0.23, b: 0.37 },
    { pos: 0.25, r: 0, g: 0.4, b: 1 },
    { pos: 0.5, r: 0, g: 1, b: 0.53 },
    { pos: 0.75, r: 1, g: 0.87, b: 0 },
    { pos: 1, r: 1, g: 0.24, b: 0.44 },
  ];

  for (let i = 0; i < colorStops.length - 1; i++) {
    if (normalized <= colorStops[i + 1].pos) {
      const t =
        (normalized - colorStops[i].pos) /
        (colorStops[i + 1].pos - colorStops[i].pos);
      return [
        colorStops[i].r + (colorStops[i + 1].r - colorStops[i].r) * t,
        colorStops[i].g + (colorStops[i + 1].g - colorStops[i].g) * t,
        colorStops[i].b + (colorStops[i + 1].b - colorStops[i].b) * t,
      ];
    }
  }
  const last = colorStops[colorStops.length - 1];
  return [last.r, last.g, last.b];
}

export function Particles({ result, minDbm: customMin, maxDbm: customMax }: ParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { gridConfig, signalStrength } = result;
  const { resolutionX, resolutionY, resolutionZ, bounds } = gridConfig;

  const minDbm = customMin ?? result.minDbm;
  const maxDbm = customMax ?? result.maxDbm;

  const stepX = (bounds.maxX - bounds.minX) / Math.max(resolutionX - 1, 1);
  const stepY = (bounds.maxY - bounds.minY) / Math.max(resolutionY - 1, 1);
  const stepZ = (bounds.maxZ - bounds.minZ) / Math.max(resolutionZ - 1, 1);

  const displayStepX = Math.max(1, Math.ceil(resolutionX / 40));
  const displayStepY = Math.max(1, Math.ceil(resolutionY / 30));
  const displayStepZ = Math.max(1, Math.ceil(resolutionZ / 20));

  const { positions, colors, sizes } = useMemo(() => {
    const particleCount =
      Math.ceil(resolutionX / displayStepX) *
      Math.ceil(resolutionY / displayStepY) *
      Math.ceil(resolutionZ / displayStepZ);

    const posArray = new Float32Array(particleCount * 3);
    const colArray = new Float32Array(particleCount * 3);
    const sizeArray = new Float32Array(particleCount);

    let particleIdx = 0;
    for (let iz = 0; iz < resolutionZ; iz += displayStepZ) {
      for (let iy = 0; iy < resolutionY; iy += displayStepY) {
        for (let ix = 0; ix < resolutionX; ix += displayStepX) {
          const linearIdx = iz * resolutionX * resolutionY + iy * resolutionX + ix;
          const dbm = signalStrength[linearIdx] ?? minDbm;

          const x = bounds.minX + ix * stepX;
          const y = bounds.minY + iy * stepY;
          const z = bounds.minZ + iz * stepZ;

          posArray[particleIdx * 3] = x;
          posArray[particleIdx * 3 + 1] = y;
          posArray[particleIdx * 3 + 2] = z;

          const [r, g, b] = dbmToColorArray(dbm, minDbm, maxDbm);
          colArray[particleIdx * 3] = r;
          colArray[particleIdx * 3 + 1] = g;
          colArray[particleIdx * 3 + 2] = b;

          const normalized = (dbm - minDbm) / (maxDbm - minDbm);
          sizeArray[particleIdx] = 0.05 + normalized * 0.15;

          particleIdx++;
        }
      }
    }

    return { positions: posArray, colors: colArray, sizes: sizeArray };
  }, [signalStrength, gridConfig, minDbm, maxDbm, displayStepX, displayStepY, displayStepZ]);

  useFrame((state) => {
    if (pointsRef.current) {
      const time = state.clock.elapsedTime;
      pointsRef.current.rotation.y = Math.sin(time * 0.1) * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
