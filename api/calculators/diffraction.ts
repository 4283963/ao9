import type { Obstacle, Vec3 } from "../types.js";

export interface EdgePoint {
  position: Vec3;
  obstacleId: string;
}

export function extractEdgePoints(obstacles: Obstacle[]): EdgePoint[] {
  const points: EdgePoint[] = [];

  for (const obs of obstacles) {
    const hx = obs.size.x / 2;
    const hy = obs.size.y / 2;
    const hz = obs.size.z / 2;
    const cx = obs.position.x;
    const cy = obs.position.y;
    const cz = obs.position.z;

    const corners: Vec3[] = [
      { x: cx - hx, y: cy - hy, z: cz - hz },
      { x: cx + hx, y: cy - hy, z: cz - hz },
      { x: cx - hx, y: cy + hy, z: cz - hz },
      { x: cx + hx, y: cy + hy, z: cz - hz },
      { x: cx - hx, y: cy - hy, z: cz + hz },
      { x: cx + hx, y: cy - hy, z: cz + hz },
      { x: cx - hx, y: cy + hy, z: cz + hz },
      { x: cx + hx, y: cy + hy, z: cz + hz },
    ];

    const midpoints: Vec3[] = [
      { x: cx, y: cy - hy, z: cz },
      { x: cx, y: cy + hy, z: cz },
      { x: cx - hx, y: cy, z: cz },
      { x: cx + hx, y: cy, z: cz },
      { x: cx, y: cy, z: cz - hz },
      { x: cx, y: cy, z: cz + hz },
      { x: cx, y: cy - hy, z: cz - hz },
      { x: cx, y: cy - hy, z: cz + hz },
      { x: cx, y: cy + hy, z: cz - hz },
      { x: cx, y: cy + hy, z: cz + hz },
      { x: cx - hx, y: cy, z: cz - hz },
      { x: cx - hx, y: cy, z: cz + hz },
      { x: cx + hx, y: cy, z: cz - hz },
      { x: cx + hx, y: cy, z: cz + hz },
      { x: cx - hx, y: cy - hy, z: cz },
      { x: cx + hx, y: cy - hy, z: cz },
      { x: cx - hx, y: cy + hy, z: cz },
      { x: cx + hx, y: cy + hy, z: cz },
    ];

    for (const pos of corners) {
      points.push({ position: pos, obstacleId: obs.id });
    }
    for (const pos of midpoints) {
      points.push({ position: pos, obstacleId: obs.id });
    }
  }

  return points;
}

export function calculateDiffractionLoss(
  emitterPos: Vec3,
  edgePoint: Vec3,
  receiverPos: Vec3
): number {
  const v1x = emitterPos.x - edgePoint.x;
  const v1y = emitterPos.y - edgePoint.y;
  const v1z = emitterPos.z - edgePoint.z;
  const v2x = receiverPos.x - edgePoint.x;
  const v2y = receiverPos.y - edgePoint.y;
  const v2z = receiverPos.z - edgePoint.z;

  const len1 = Math.sqrt(v1x * v1x + v1y * v1y + v1z * v1z);
  const len2 = Math.sqrt(v2x * v2x + v2y * v2y + v2z * v2z);

  if (len1 < 0.001 || len2 < 0.001) return 100;

  const dot = (v1x * v2x + v1y * v2y + v1z * v2z) / (len1 * len2);
  const clampedDot = Math.max(-1, Math.min(1, dot));
  const angle = Math.acos(clampedDot);

  const bendAngle = Math.PI - angle;

  if (bendAngle < 0.05) return 2;

  const diffractionLoss = 4 + 12 * Math.pow(bendAngle / Math.PI, 1.2);
  return diffractionLoss;
}

export function selectRelevantEdgePoints(
  emitterPos: Vec3,
  receiverPos: Vec3,
  edgePoints: EdgePoint[],
  maxPoints: number
): EdgePoint[] {
  const midX = (emitterPos.x + receiverPos.x) / 2;
  const midY = (emitterPos.y + receiverPos.y) / 2;
  const midZ = (emitterPos.z + receiverPos.z) / 2;
  const directDist = Math.sqrt(
    (receiverPos.x - emitterPos.x) ** 2 +
    (receiverPos.y - emitterPos.y) ** 2 +
    (receiverPos.z - emitterPos.z) ** 2
  );
  const threshold = directDist * 0.8 + 5;

  const scored = edgePoints
    .filter((ep) => {
      const d = Math.sqrt(
        (ep.position.x - midX) ** 2 +
        (ep.position.y - midY) ** 2 +
        (ep.position.z - midZ) ** 2
      );
      return d < threshold;
    })
    .map((ep) => {
      const dE = Math.sqrt(
        (ep.position.x - emitterPos.x) ** 2 +
        (ep.position.y - emitterPos.y) ** 2 +
        (ep.position.z - emitterPos.z) ** 2
      );
      const dR = Math.sqrt(
        (ep.position.x - receiverPos.x) ** 2 +
        (ep.position.y - receiverPos.y) ** 2 +
        (ep.position.z - receiverPos.z) ** 2
      );
      const detour = dE + dR - directDist;
      return { point: ep, detour };
    })
    .sort((a, b) => a.detour - b.detour)
    .slice(0, maxPoints);

  return scored.map((s) => s.point);
}
