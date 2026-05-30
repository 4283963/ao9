export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Emitter {
  id: string;
  position: Vec3;
  power: number;
  frequency: number;
}

export interface Obstacle {
  id: string;
  position: Vec3;
  size: Vec3;
  material: "concrete" | "glass" | "iron";
}

export interface GridConfig {
  resolutionX: number;
  resolutionY: number;
  resolutionZ: number;
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    minZ: number;
    maxZ: number;
  };
}

export interface SimulateRequest {
  emitters: Emitter[];
  obstacles: Obstacle[];
  gridConfig: GridConfig;
  enableDiffraction?: boolean;
}

export interface SimulateResponse {
  gridConfig: GridConfig;
  signalStrength: number[];
  minDbm: number;
  maxDbm: number;
}

export interface MaterialInfo {
  id: string;
  name: string;
  attenuationDbPerM: number;
  defaultThickness: number;
  color: string;
}

export const MATERIALS: MaterialInfo[] = [
  { id: "concrete", name: "混凝土墙", attenuationDbPerM: 75, defaultThickness: 0.2, color: "#8b8682" },
  { id: "glass", name: "玻璃", attenuationDbPerM: 250, defaultThickness: 0.01, color: "#88ccff" },
  { id: "iron", name: "铁门", attenuationDbPerM: 500, defaultThickness: 0.05, color: "#5a5a5a" },
];
