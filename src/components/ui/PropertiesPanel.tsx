import { useSimulationStore } from "@/store/simulationStore";
import { Trash2, X } from "lucide-react";

const MATERIAL_NAMES: Record<string, string> = {
  concrete: "混凝土墙",
  glass: "玻璃",
  iron: "铁门",
};

export function PropertiesPanel() {
  const {
    selectedObjectId,
    emitters,
    obstacles,
    updateEmitter,
    updateObstacle,
    deleteObject,
    setSelectedObjectId,
  } = useSimulationStore();

  const emitter = emitters.find((e) => e.id === selectedObjectId);
  const obstacle = obstacles.find((o) => o.id === selectedObjectId);

  if (!selectedObjectId || (!emitter && !obstacle)) {
    return null;
  }

  const isEmitter = !!emitter;
  const obj = emitter || obstacle;

  return (
    <div className="absolute top-20 right-4 z-10 w-72 rounded-xl backdrop-blur-md bg-[rgba(20,27,45,0.9)] border border-[rgba(0,229,255,0.3)] shadow-[0_0_30px_rgba(0,229,255,0.1)] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(255,255,255,0.1)]">
        <h3 className="text-[#00e5ff] font-bold text-sm">
          {isEmitter ? "发射源属性" : `${MATERIAL_NAMES[obstacle?.material || ""]} 属性`}
        </h3>
        <button
          onClick={() => setSelectedObjectId(null)}
          className="p-1 rounded hover:bg-[rgba(255,255,255,0.1)] text-gray-400 hover:text-white transition-all duration-200"
        >
          <X size={16} />
        </button>
      </div>

      <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
        <div className="space-y-2">
          <label className="text-xs text-gray-400 font-medium">位置 (X, Y, Z)</label>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              value={obj?.position.x.toFixed(1) || 0}
              onChange={(e) => {
                const x = parseFloat(e.target.value) || 0;
                if (isEmitter) {
                  updateEmitter(selectedObjectId, { position: { ...emitter.position, x } });
                } else {
                  updateObstacle(selectedObjectId, { position: { ...obstacle.position, x } });
                }
              }}
              className="px-2 py-1.5 rounded bg-[rgba(0,0,0,0.3)] border border-[rgba(255,255,255,0.1)] text-white text-sm focus:border-[#00e5ff] focus:outline-none transition-all duration-200"
              step="0.5"
            />
            <input
              type="number"
              value={obj?.position.y.toFixed(1) || 0}
              onChange={(e) => {
                const y = parseFloat(e.target.value) || 0;
                if (isEmitter) {
                  updateEmitter(selectedObjectId, { position: { ...emitter.position, y } });
                } else {
                  updateObstacle(selectedObjectId, { position: { ...obstacle.position, y } });
                }
              }}
              className="px-2 py-1.5 rounded bg-[rgba(0,0,0,0.3)] border border-[rgba(255,255,255,0.1)] text-white text-sm focus:border-[#00e5ff] focus:outline-none transition-all duration-200"
              step="0.5"
            />
            <input
              type="number"
              value={obj?.position.z.toFixed(1) || 0}
              onChange={(e) => {
                const z = parseFloat(e.target.value) || 0;
                if (isEmitter) {
                  updateEmitter(selectedObjectId, { position: { ...emitter.position, z } });
                } else {
                  updateObstacle(selectedObjectId, { position: { ...obstacle.position, z } });
                }
              }}
              className="px-2 py-1.5 rounded bg-[rgba(0,0,0,0.3)] border border-[rgba(255,255,255,0.1)] text-white text-sm focus:border-[#00e5ff] focus:outline-none transition-all duration-200"
              step="0.5"
            />
          </div>
        </div>

        {isEmitter && emitter && (
          <>
            <div className="space-y-2">
              <label className="text-xs text-gray-400 font-medium">
                发射功率 (dBm)
              </label>
              <input
                type="range"
                min="0"
                max="50"
                value={emitter.power}
                onChange={(e) =>
                  updateEmitter(selectedObjectId, { power: parseInt(e.target.value) })
                }
                className="w-full h-2 bg-[rgba(0,0,0,0.3)] rounded-lg appearance-none cursor-pointer accent-[#00e5ff]"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>0</span>
                <span className="text-[#00e5ff] font-bold">{emitter.power} dBm</span>
                <span>50</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-gray-400 font-medium">
                频率 (MHz)
              </label>
              <select
                value={emitter.frequency}
                onChange={(e) =>
                  updateEmitter(selectedObjectId, {
                    frequency: parseInt(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded bg-[rgba(0,0,0,0.3)] border border-[rgba(255,255,255,0.1)] text-white text-sm focus:border-[#00e5ff] focus:outline-none transition-all duration-200"
              >
                <option value="900">900 MHz (2G/GSM)</option>
                <option value="1800">1800 MHz (4G)</option>
                <option value="2400">2400 MHz (WiFi 2.4G)</option>
                <option value="5000">5000 MHz (WiFi 5G)</option>
                <option value="3500">3500 MHz (5G)</option>
              </select>
            </div>
          </>
        )}

        {obstacle && (
          <div className="space-y-2">
            <label className="text-xs text-gray-400 font-medium">尺寸 (X, Y, Z)</label>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                value={obstacle.size.x.toFixed(1)}
                onChange={(e) => {
                  const x = Math.max(0.1, parseFloat(e.target.value) || 1);
                  updateObstacle(selectedObjectId, { size: { ...obstacle.size, x } });
                }}
                className="px-2 py-1.5 rounded bg-[rgba(0,0,0,0.3)] border border-[rgba(255,255,255,0.1)] text-white text-sm focus:border-[#00e5ff] focus:outline-none transition-all duration-200"
                step="0.5"
                min="0.1"
              />
              <input
                type="number"
                value={obstacle.size.y.toFixed(1)}
                onChange={(e) => {
                  const y = Math.max(0.1, parseFloat(e.target.value) || 1);
                  updateObstacle(selectedObjectId, { size: { ...obstacle.size, y } });
                }}
                className="px-2 py-1.5 rounded bg-[rgba(0,0,0,0.3)] border border-[rgba(255,255,255,0.1)] text-white text-sm focus:border-[#00e5ff] focus:outline-none transition-all duration-200"
                step="0.5"
                min="0.1"
              />
              <input
                type="number"
                value={obstacle.size.z.toFixed(1)}
                onChange={(e) => {
                  const z = Math.max(0.1, parseFloat(e.target.value) || 1);
                  updateObstacle(selectedObjectId, { size: { ...obstacle.size, z } });
                }}
                className="px-2 py-1.5 rounded bg-[rgba(0,0,0,0.3)] border border-[rgba(255,255,255,0.1)] text-white text-sm focus:border-[#00e5ff] focus:outline-none transition-all duration-200"
                step="0.5"
                min="0.1"
              />
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-[rgba(255,255,255,0.1)]">
          <button
            onClick={() => deleteObject(selectedObjectId)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-transparent border border-[rgba(255,61,113,0.5)] text-[#ff3d71] hover:bg-[rgba(255,61,113,0.2)] font-medium text-sm transition-all duration-200"
          >
            <Trash2 size={16} />
            <span>删除物体</span>
          </button>
        </div>
      </div>
    </div>
  );
}
