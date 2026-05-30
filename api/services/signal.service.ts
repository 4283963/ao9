import type { Emitter, Obstacle, GridConfig, Vec3 } from "../types.js";
import { calculateFSPLFromMeters } from "../calculators/fspl.js";
import { calculateWallAttenuation } from "../calculators/attenuation.js";
import {
  extractEdgePoints,
  calculateDiffractionLoss,
  selectRelevantEdgePoints,
  type EdgePoint,
} from "../calculators/diffraction.js";

function dist(a: Vec3, b: Vec3): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function computeSignalMatrix(
  emitters: Emitter[],
  obstacles: Obstacle[],
  gridConfig: GridConfig,
  enableDiffraction: boolean = true
): { signalStrength: number[]; minDbm: number; maxDbm: number } {
  const {
    resolutionX,
    resolutionY,
    resolutionZ,
    bounds,
  } = gridConfig;

  const stepX = (bounds.maxX - bounds.minX) / Math.max(resolutionX - 1, 1);
  const stepY = (bounds.maxY - bounds.minY) / Math.max(resolutionY - 1, 1);
  const stepZ = (bounds.maxZ - bounds.minZ) / Math.max(resolutionZ - 1, 1);

  const totalCells = resolutionX * resolutionY * resolutionZ;
  const signalStrength = new Float32Array(totalCells);

  let minDbm = Infinity;
  let maxDbm = -Infinity;

  const emitterPositions = emitters.map((e) => e.position);
  const emitterPowers = emitters.map((e) => e.power);
  const emitterFreqs = emitters.map((e) => e.frequency);

  const allEdgePoints: EdgePoint[] = enableDiffraction
    ? extractEdgePoints(obstacles)
    : [];

  const MAX_DIFFRACTION_PATHS = 4;

  let idx = 0;
  for (let iz = 0; iz < resolutionZ; iz++) {
    const pz = bounds.minZ + iz * stepZ;
    for (let iy = 0; iy < resolutionY; iy++) {
      const py = bounds.minY + iy * stepY;
      for (let ix = 0; ix < resolutionX; ix++) {
        const px = bounds.minX + ix * stepX;
        const point: Vec3 = { x: px, y: py, z: pz };

        let maxPowerDbm = -Infinity;

        for (let ei = 0; ei < emitters.length; ei++) {
          const ePos = emitterPositions[ei];
          const ePow = emitterPowers[ei];
          const eFreq = emitterFreqs[ei];

          const distance = dist(point, ePos);
          const fspl = calculateFSPLFromMeters(distance, eFreq);
          const wallLoss = calculateWallAttenuation(ePos, point, obstacles);
          const directPower = ePow - fspl - wallLoss;

          if (directPower > maxPowerDbm) {
            maxPowerDbm = directPower;
          }

          if (enableDiffraction && allEdgePoints.length > 0) {
            const relevantEdges = selectRelevantEdgePoints(
              ePos,
              point,
              allEdgePoints,
              MAX_DIFFRACTION_PATHS
            );

            for (const edge of relevantEdges) {
              const ep = edge.position;

              const d1 = dist(ePos, ep);
              const d2 = dist(ep, point);

              if (d1 < 0.5 || d2 < 0.5) continue;

              const totalDiffDist = d1 + d2;

              const diffFspl = calculateFSPLFromMeters(totalDiffDist, eFreq);

              const leg1WallLoss = calculateWallAttenuation(ePos, ep, obstacles);
              const leg2WallLoss = calculateWallAttenuation(ep, point, obstacles);
              const totalWallLoss = leg1WallLoss + leg2WallLoss;

              const diffLoss = calculateDiffractionLoss(ePos, ep, point);

              const diffPower = ePow - diffFspl - totalWallLoss - diffLoss;

              if (diffPower > maxPowerDbm) {
                maxPowerDbm = diffPower;
              }
            }
          }
        }

        if (emitters.length === 0) {
          maxPowerDbm = -120;
        }

        const rounded = Math.round(maxPowerDbm * 10) / 10;
        signalStrength[idx] = rounded;
        if (rounded < minDbm) minDbm = rounded;
        if (rounded > maxDbm) maxDbm = rounded;
        idx++;
      }
    }
  }

  return {
    signalStrength: Array.from(signalStrength),
    minDbm,
    maxDbm,
  };
}
