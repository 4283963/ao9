import { useSimulationStore } from "@/store/simulationStore";
import type { PlaceMode } from "@/types";
import { Play, RotateCcw, Layers, Box, Radio, Waves } from "lucide-react";

interface ToolbarProps {
  onRunSimulation: () => void;
}

const PLACE_MODES: { mode: PlaceMode; label: string; icon: React.ReactNode }[] = [
  { mode: "concrete", label: "混凝土墙", icon: <Box size={20} /> },
  { mode: "glass", label: "玻璃", icon: <Box size={20} /> },
  { mode: "iron", label: "铁门", icon: <Box size={20} /> },
  { mode: "emitter", label: "发射源", icon: <Radio size={20} /> },
];

export function Toolbar({ onRunSimulation }: ToolbarProps) {
  const {
    placeMode,
    visualizationMode,
    isSimulating,
    enableDiffraction,
    setPlaceMode,
    setVisualizationMode,
    setEnableDiffraction,
    resetScene,
  } = useSimulationStore();

  const getPlaceModeClass = (mode: PlaceMode) => {
    if (placeMode === mode) {
      return "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 bg-[#00e5ff] text-[#0a0e1a] shadow-[0_0_15px_rgba(0,229,255,0.5)]";
    }
    return "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 bg-transparent text-gray-300 hover:bg-[rgba(0,229,255,0.2)] hover:text-white";
  };

  const getDiffClass = () => {
    if (enableDiffraction) {
      return "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 bg-[rgba(0,229,255,0.2)] text-[#00e5ff] hover:bg-[rgba(0,229,255,0.2)]";
    }
    return "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 bg-transparent text-gray-300 hover:bg-[rgba(0,229,255,0.2)] hover:text-white";
  };

  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
      <div className="flex items-center gap-2 p-2 rounded-xl backdrop-blur-md bg-[rgba(20,27,45,0.85)] border border-[rgba(0,229,255,0.3)] shadow-[0_0_30px_rgba(0,229,255,0.1)]">
        <div className="flex gap-1 pr-3 border-r border-[rgba(255,255,255,0.1)]">
          {PLACE_MODES.map(({ mode, label, icon }) => (
            <button
              key={mode}
              onClick={() => setPlaceMode(placeMode === mode ? "none" : mode)}
              className={getPlaceModeClass(mode)}
              title={label}
            >
              {icon}
              <span className="text-sm font-medium">{label}</span>
            </button>
          ))}
        </div>

        <div className="flex gap-1 px-3 border-r border-[rgba(255,255,255,0.1)]">
          <button
            onClick={() =>
              setVisualizationMode(visualizationMode === "heatmap" ? "particles" : "heatmap")
            }
            className="flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 bg-[rgba(0,229,255,0.2)] text-[#00e5ff] hover:bg-[rgba(0,229,255,0.2)] hover:text-white"
            title={visualizationMode === "heatmap" ? "切换为粒子模式" : "切换为热力图模式"}
          >
            <Layers size={20} />
            <span className="text-sm font-medium">
              {visualizationMode === "heatmap" ? "热力图" : "粒子"}
            </span>
          </button>

          <button
            onClick={() => setEnableDiffraction(!enableDiffraction)}
            className={getDiffClass()}
            title={enableDiffraction ? "关闭绕射模拟" : "开启绕射模拟"}
          >
            <Waves size={20} />
            <span className="text-sm font-medium">绕射</span>
          </button>
        </div>

        <div className="flex gap-2 pl-1">
          <button
            onClick={onRunSimulation}
            disabled={isSimulating}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#00e5ff] to-[#0099ff] text-[#0a0e1a] font-bold hover:shadow-[0_0_20px_rgba(0,229,255,0.6)] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play size={18} fill="#0a0e1a" />
            <span>{isSimulating ? "计算中..." : "运行仿真"}</span>
          </button>

          <button
            onClick={resetScene}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-transparent text-gray-300 hover:bg-[rgba(255,61,113,0.2)] hover:text-[#ff3d71] transition-all duration-200"
            title="重置场景"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
