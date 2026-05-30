import { useEffect, useRef, useCallback } from "react";
import { SimulationCanvas } from "@/components/three/SimulationCanvas";
import { Toolbar } from "@/components/ui/Toolbar";
import { PropertiesPanel } from "@/components/ui/PropertiesPanel";
import { SignalLegend } from "@/components/ui/SignalLegend";
import { useSimulationStore } from "@/store/simulationStore";
import { runSimulation } from "@/services/api";

const GRID_CONFIG = {
  resolutionX: 25,
  resolutionY: 12,
  resolutionZ: 8,
};

function useDebouncedSimulation(delay = 600) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const {
    emitters,
    obstacles,
    sceneBounds,
    sceneDirty,
    isSimulating,
    enableDiffraction,
    setSimulationResult,
    setIsSimulating,
    markSceneClean,
  } = useSimulationStore();

  const doSimulate = useCallback(async () => {
    if (emitters.length === 0) {
      setSimulationResult(null);
      return;
    }

    setIsSimulating(true);

    const result = await runSimulation(emitters, obstacles, {
      ...GRID_CONFIG,
      bounds: {
        minX: sceneBounds.min.x,
        maxX: sceneBounds.max.x,
        minY: sceneBounds.min.y,
        maxY: sceneBounds.max.y,
        minZ: sceneBounds.min.z,
        maxZ: sceneBounds.max.z,
      },
    }, enableDiffraction);

    if (result) {
      setSimulationResult(result);
    }

    setIsSimulating(false);
    markSceneClean();
  }, [emitters, obstacles, sceneBounds, enableDiffraction, setSimulationResult, setIsSimulating, markSceneClean]);

  useEffect(() => {
    if (!sceneDirty || isSimulating) return;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      doSimulate();
    }, delay);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [sceneDirty, isSimulating, doSimulate, delay]);
}

export default function Home() {
  const { simulationResult, placeMode, isSimulating } = useSimulationStore();

  useDebouncedSimulation(600);

  const handleRunSimulation = useCallback(async () => {
    const { emitters, obstacles, sceneBounds, enableDiffraction, setSimulationResult, setIsSimulating, markSceneClean } =
      useSimulationStore.getState();

    if (emitters.length === 0) {
      alert("请至少添加一个发射源");
      return;
    }

    setIsSimulating(true);
    const result = await runSimulation(emitters, obstacles, {
      ...GRID_CONFIG,
      bounds: {
        minX: sceneBounds.min.x,
        maxX: sceneBounds.max.x,
        minY: sceneBounds.min.y,
        maxY: sceneBounds.max.y,
        minZ: sceneBounds.min.z,
        maxZ: sceneBounds.max.z,
      },
    }, enableDiffraction);

    if (result) {
      setSimulationResult(result);
    }
    setIsSimulating(false);
    markSceneClean();
  }, []);

  return (
    <div className="w-full h-screen relative overflow-hidden bg-[#0a0e1a]">
      <SimulationCanvas />
      <Toolbar onRunSimulation={handleRunSimulation} />
      <PropertiesPanel />
      {simulationResult && (
        <SignalLegend minDbm={simulationResult.minDbm} maxDbm={simulationResult.maxDbm} />
      )}

      {placeMode !== "none" && (
        <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 z-10">
          <div className="px-4 py-2 rounded-lg bg-[rgba(0,229,255,0.2)] border border-[#00e5ff] text-[#00e5ff] text-sm">
            点击地面放置
            {placeMode === "concrete"
              ? "混凝土墙"
              : placeMode === "glass"
              ? "玻璃"
              : placeMode === "iron"
              ? "铁门"
              : "发射源"}
          </div>
        </div>
      )}

      {isSimulating && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-20">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[rgba(0,229,255,0.15)] border border-[rgba(0,229,255,0.4)] text-[#00e5ff] text-sm animate-pulse">
            <div className="w-2 h-2 rounded-full bg-[#00e5ff] animate-ping" />
            <span>正在计算信号覆盖...</span>
          </div>
        </div>
      )}

      <div className="absolute bottom-6 left-6 z-10">
        <div className="p-3 rounded-xl backdrop-blur-md bg-[rgba(20,27,45,0.85)] border border-[rgba(0,229,255,0.2)]">
          <div className="text-xs text-gray-400 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[#00e5ff] font-mono">🖱️</span>
              <span>左键旋转</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[#00e5ff] font-mono">🖱️</span>
              <span>右键平移</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[#00e5ff] font-mono">🖱️</span>
              <span>滚轮缩放</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute top-4 left-4 z-10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#00e5ff] animate-pulse" />
          <h1 className="text-xl font-bold text-white">
            信号覆盖仿真沙盘
          </h1>
        </div>
        <p className="text-xs text-gray-400 mt-1">
          室内无线信号传播可视化工具
        </p>
      </div>
    </div>
  );
}
