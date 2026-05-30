interface SignalLegendProps {
  minDbm: number;
  maxDbm: number;
}

export function SignalLegend({ minDbm, maxDbm }: SignalLegendProps) {
  const colorStops = [
    { offset: 0, color: "#1e3a5f", label: "弱" },
    { offset: 0.25, color: "#0066ff" },
    { offset: 0.5, color: "#00ff88", label: "中" },
    { offset: 0.75, color: "#ffdd00" },
    { offset: 1, color: "#ff3d71", label: "强" },
  ];

  return (
    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10">
      <div className="flex flex-col items-center gap-2 p-3 rounded-xl backdrop-blur-md bg-[rgba(20,27,45,0.85)] border border-[rgba(0,229,255,0.3)]">
        <div className="text-xs text-gray-400 font-medium">信号强度</div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">{minDbm.toFixed(0)} dBm</span>
          <div
            className="w-48 h-4 rounded-lg"
            style={{
              background: `linear-gradient(to right, ${colorStops.map((s) => `${s.color} ${s.offset * 100}%`).join(", ")})`,
            }}
          />
          <span className="text-xs text-gray-400">{maxDbm.toFixed(0)} dBm</span>
        </div>
        <div className="flex justify-between w-full px-1 text-xs">
          {colorStops
            .filter((s) => s.label)
            .map((s) => (
              <span key={s.label} className="text-gray-300">
                {s.label}
              </span>
            ))}
        </div>
      </div>
    </div>
  );
}
