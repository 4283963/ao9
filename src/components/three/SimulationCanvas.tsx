import { useSimulationStore } from "@/store/simulationStore";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { Scene } from "@/components/three/Scene";
import { Floor } from "@/components/three/Floor";
import { ObstacleMesh } from "@/components/three/ObstacleMesh";
import { EmitterMesh } from "@/components/three/EmitterMesh";
import { Heatmap } from "@/components/three/Heatmap";
import { Particles } from "@/components/three/Particles";

export function SimulationCanvas() {
  const { emitters, obstacles, simulationResult, visualizationMode, placeMode } =
    useSimulationStore();

  return (
    <Canvas
      camera={{ position: [30, 25, 30], fov: 50 }}
      shadows
      gl={{ antialias: true, alpha: true }}
      style={{ background: "#0a0e1a" }}
    >
      <color attach="background" args={["#0a0e1a"]} />
      <fog attach="fog" args={["#0a0e1a", 40, 100]} />

      <Scene>
        <Floor size={50} />

        {obstacles.map((obstacle) => (
          <ObstacleMesh key={obstacle.id} obstacle={obstacle} />
        ))}

        {emitters.map((emitter) => (
          <EmitterMesh key={emitter.id} emitter={emitter} />
        ))}

        {simulationResult && visualizationMode === "heatmap" && (
          <Heatmap result={simulationResult} minDbm={-80} maxDbm={0} />
        )}

        {simulationResult && visualizationMode === "particles" && (
          <Particles result={simulationResult} minDbm={-80} maxDbm={0} />
        )}
      </Scene>

      <EffectComposer>
        <Bloom
          intensity={0.8}
          luminanceThreshold={0.1}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
      </EffectComposer>
    </Canvas>
  );
}
