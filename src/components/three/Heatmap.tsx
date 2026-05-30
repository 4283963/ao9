import { useMemo, useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SimulateResult } from "@/types";

interface HeatmapProps {
  result: SimulateResult;
  minDbm?: number;
  maxDbm?: number;
}

const COLOR_STOPS = [
  { pos: 0, r: 0.12, g: 0.23, b: 0.37 },
  { pos: 0.25, r: 0, g: 0.4, b: 1 },
  { pos: 0.5, r: 0, g: 1, b: 0.53 },
  { pos: 0.75, r: 1, g: 0.87, b: 0 },
  { pos: 1, r: 1, g: 0.24, b: 0.44 },
];

function dbmToColorArr(dbm: number, minDbm: number, maxDbm: number): [number, number, number, number] {
  const normalized = Math.max(0, Math.min(1, (dbm - minDbm) / (maxDbm - minDbm)));
  for (let i = 0; i < COLOR_STOPS.length - 1; i++) {
    if (normalized <= COLOR_STOPS[i + 1].pos) {
      const t = (normalized - COLOR_STOPS[i].pos) / (COLOR_STOPS[i + 1].pos - COLOR_STOPS[i].pos);
      return [
        COLOR_STOPS[i].r + (COLOR_STOPS[i + 1].r - COLOR_STOPS[i].r) * t,
        COLOR_STOPS[i].g + (COLOR_STOPS[i + 1].g - COLOR_STOPS[i].g) * t,
        COLOR_STOPS[i].b + (COLOR_STOPS[i + 1].b - COLOR_STOPS[i].b) * t,
        Math.max(0.1, normalized * 0.6 + 0.1),
      ];
    }
  }
  const last = COLOR_STOPS[COLOR_STOPS.length - 1];
  return [last.r, last.g, last.b, 0.7];
}

const vertexShader = `
  attribute vec3 instanceColor;
  attribute float instanceOpacity;
  varying vec3 vColor;
  varying float vOpacity;
  void main() {
    vColor = instanceColor;
    vOpacity = instanceOpacity;
    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vOpacity;
  void main() {
    gl_FragColor = vec4(vColor, vOpacity);
  }
`;

export function Heatmap({ result, minDbm: customMin, maxDbm: customMax }: HeatmapProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { gridConfig, signalStrength } = result;
  const { resolutionX, resolutionY, resolutionZ, bounds } = gridConfig;
  const minDbm = customMin ?? result.minDbm;
  const maxDbm = customMax ?? result.maxDbm;

  const stepX = (bounds.maxX - bounds.minX) / Math.max(resolutionX - 1, 1);
  const stepY = (bounds.maxY - bounds.minY) / Math.max(resolutionY - 1, 1);
  const stepZ = (bounds.maxZ - bounds.minZ) / Math.max(resolutionZ - 1, 1);

  const displayStepX = Math.max(1, Math.ceil(resolutionX / 25));
  const displayStepY = Math.max(1, Math.ceil(resolutionY / 12));
  const displayStepZ = Math.max(1, Math.ceil(resolutionZ / 8));

  const countX = Math.ceil(resolutionX / displayStepX);
  const countY = Math.ceil(resolutionY / displayStepY);
  const countZ = Math.ceil(resolutionZ / displayStepZ);
  const totalInstances = countX * countY * countZ;

  const boxSize = useMemo(
    () => new THREE.Vector3(
      stepX * displayStepX * 0.85,
      stepY * displayStepY * 0.85,
      stepZ * displayStepZ * 0.85
    ),
    [stepX, stepY, stepZ, displayStepX, displayStepY, displayStepZ]
  );

  const { instanceColors, instanceOpacities } = useMemo(() => {
    const colors = new Float32Array(totalInstances * 3);
    const opacities = new Float32Array(totalInstances);
    let i = 0;
    for (let iz = 0; iz < resolutionZ; iz += displayStepZ) {
      for (let iy = 0; iy < resolutionY; iy += displayStepY) {
        for (let ix = 0; ix < resolutionX; ix += displayStepX) {
          const linearIdx = iz * resolutionX * resolutionY + iy * resolutionX + ix;
          const dbm = signalStrength[linearIdx] ?? minDbm;
          const [r, g, b, a] = dbmToColorArr(dbm, minDbm, maxDbm);
          colors[i * 3] = r;
          colors[i * 3 + 1] = g;
          colors[i * 3 + 2] = b;
          opacities[i] = a;
          i++;
        }
      }
    }
    return { instanceColors: colors, instanceOpacities: opacities };
  }, [signalStrength, resolutionX, resolutionY, resolutionZ, displayStepX, displayStepY, displayStepZ, minDbm, maxDbm, totalInstances]);

  useEffect(() => {
    if (!meshRef.current) return;
    const mesh = meshRef.current;
    const dummy = new THREE.Object3D();
    let i = 0;
    for (let iz = 0; iz < resolutionZ; iz += displayStepZ) {
      for (let iy = 0; iy < resolutionY; iy += displayStepY) {
        for (let ix = 0; ix < resolutionX; ix += displayStepX) {
          dummy.position.set(
            bounds.minX + ix * stepX,
            bounds.minY + iy * stepY,
            bounds.minZ + iz * stepZ
          );
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          i++;
        }
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [bounds, stepX, stepY, stepZ, resolutionX, resolutionY, resolutionZ, displayStepX, displayStepY, displayStepZ]);

  useEffect(() => {
    if (!meshRef.current) return;
    const geo = meshRef.current.geometry;
    geo.setAttribute("instanceColor", new THREE.InstancedBufferAttribute(instanceColors, 3));
    geo.setAttribute("instanceOpacity", new THREE.InstancedBufferAttribute(instanceOpacities, 1));
  }, [instanceColors, instanceOpacities]);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.computeBoundingSphere();
    }
  });

  if (totalInstances <= 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, totalInstances]} frustumCulled={false}>
      <boxGeometry args={[boxSize.x, boxSize.y, boxSize.z]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </instancedMesh>
  );
}
