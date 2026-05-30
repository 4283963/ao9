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

export interface SimulateResult {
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

export type PlaceMode = "none" | "concrete" | "glass" | "iron" | "emitter";
export type VisualizationMode = "none" | "heatmap" | "particles";
