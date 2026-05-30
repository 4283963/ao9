import { create } from "zustand";
import type { Emitter, Obstacle, SimulateResult, PlaceMode, VisualizationMode, Vec3 } from "@/types";

const SCENE_SIZE = 50;

interface SimulationState {
  emitters: Emitter[];
  obstacles: Obstacle[];
  selectedObjectId: string | null;
  placeMode: PlaceMode;
  visualizationMode: VisualizationMode;
  simulationResult: SimulateResult | null;
  isSimulating: boolean;
  sceneDirty: boolean;
  enableDiffraction: boolean;
  sceneBounds: { min: Vec3; max: Vec3 };

  setPlaceMode: (mode: PlaceMode) => void;
  setVisualizationMode: (mode: VisualizationMode) => void;
  setSelectedObjectId: (id: string | null) => void;
  setEnableDiffraction: (enabled: boolean) => void;

  addEmitter: (position: Vec3) => void;
  addObstacle: (position: Vec3, material: "concrete" | "glass" | "iron") => void;
  updateEmitter: (id: string, updates: Partial<Emitter>) => void;
  updateObstacle: (id: string, updates: Partial<Obstacle>) => void;
  deleteObject: (id: string) => void;

  setSimulationResult: (result: SimulateResult | null) => void;
  setIsSimulating: (simulating: boolean) => void;
  markSceneClean: () => void;

  resetScene: () => void;
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export const useSimulationStore = create<SimulationState>((set, _get) => ({
  emitters: [
    {
      id: "default-emitter",
      position: { x: 0, y: 5, z: 0 },
      power: 20,
      frequency: 2400,
    },
  ],
  obstacles: [],
  selectedObjectId: null,
  placeMode: "none",
  visualizationMode: "heatmap",
  simulationResult: null,
  isSimulating: false,
  sceneDirty: true,
  enableDiffraction: true,
  sceneBounds: {
    min: { x: -SCENE_SIZE / 2, y: 0, z: -SCENE_SIZE / 2 },
    max: { x: SCENE_SIZE / 2, y: 20, z: SCENE_SIZE / 2 },
  },

  setPlaceMode: (mode) => set({ placeMode: mode }),
  setVisualizationMode: (mode) => set({ visualizationMode: mode }),
  setSelectedObjectId: (id) => set({ selectedObjectId: id }),
  setEnableDiffraction: (enabled) => set({ enableDiffraction: enabled, sceneDirty: true }),

  addEmitter: (position) => {
    const newEmitter: Emitter = {
      id: generateId(),
      position,
      power: 20,
      frequency: 2400,
    };
    set((state) => ({
      emitters: [...state.emitters, newEmitter],
      placeMode: "none",
      sceneDirty: true,
    }));
  },

  addObstacle: (position, material) => {
    const defaultSizes: Record<string, Vec3> = {
      concrete: { x: 8, y: 6, z: 0.4 },
      glass: { x: 5, y: 4, z: 0.1 },
      iron: { x: 3, y: 3, z: 0.1 },
    };
    const newObstacle: Obstacle = {
      id: generateId(),
      position,
      size: defaultSizes[material],
      material,
    };
    set((state) => ({
      obstacles: [...state.obstacles, newObstacle],
      placeMode: "none",
      sceneDirty: true,
    }));
  },

  updateEmitter: (id, updates) =>
    set((state) => ({
      emitters: state.emitters.map((e) =>
        e.id === id ? { ...e, ...updates } : e
      ),
      sceneDirty: true,
    })),

  updateObstacle: (id, updates) =>
    set((state) => ({
      obstacles: state.obstacles.map((o) =>
        o.id === id ? { ...o, ...updates } : o
      ),
      sceneDirty: true,
    })),

  deleteObject: (id) => {
    set((state) => ({
      emitters: state.emitters.filter((e) => e.id !== id),
      obstacles: state.obstacles.filter((o) => o.id !== id),
      selectedObjectId:
        state.selectedObjectId === id ? null : state.selectedObjectId,
      sceneDirty: true,
    }));
  },

  setSimulationResult: (result) => set({ simulationResult: result }),
  setIsSimulating: (simulating) => set({ isSimulating: simulating }),
  markSceneClean: () => set({ sceneDirty: false }),

  resetScene: () =>
    set({
      emitters: [],
      obstacles: [],
      selectedObjectId: null,
      simulationResult: null,
      placeMode: "none",
      sceneDirty: true,
    }),
}));
