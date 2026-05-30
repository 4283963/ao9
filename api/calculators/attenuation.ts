import type { Obstacle, Vec3 } from "../types.js";
import { MATERIALS } from "../types.js";

export interface Ray {
  origin: Vec3;
  direction: Vec3;
}

export function rayAABBIntersections(ray: Ray, box: { min: Vec3; max: Vec3 }): number {
  let tmin = -Infinity;
  let tmax = Infinity;

  const axes: ("x" | "y" | "z")[] = ["x", "y", "z"];

  for (const axis of axes) {
    const invD = 1 / ray.direction[axis];
    let t0 = (box.min[axis] - ray.origin[axis]) * invD;
    let t1 = (box.max[axis] - ray.origin[axis]) * invD;
    if (invD < 0) {
      const tmp = t0;
      t0 = t1;
      t1 = tmp;
    }
    tmin = Math.max(tmin, t0);
    tmax = Math.min(tmax, t1);
    if (tmax < tmin) return 0;
  }

  const entryT = tmin > 0 ? tmin : tmax;
  const exitT = tmax;
  if (exitT <= 0) return 0;

  const pathLength = Math.abs(exitT - entryT);
  return pathLength;
}

export function calculateWallAttenuation(
  rayOrigin: Vec3,
  rayTarget: Vec3,
  obstacles: Obstacle[]
): number {
  const dx = rayTarget.x - rayOrigin.x;
  const dy = rayTarget.y - rayOrigin.y;
  const dz = rayTarget.z - rayOrigin.z;
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (len < 0.001) return 0;

  const direction: Vec3 = { x: dx / len, y: dy / len, z: dz / len };
  const ray: Ray = { origin: rayOrigin, direction };

  let totalAttenuation = 0;

  for (const obstacle of obstacles) {
    const halfSize = {
      x: obstacle.size.x / 2,
      y: obstacle.size.y / 2,
      z: obstacle.size.z / 2,
    };
    const boxMin: Vec3 = {
      x: obstacle.position.x - halfSize.x,
      y: obstacle.position.y - halfSize.y,
      z: obstacle.position.z - halfSize.z,
    };
    const boxMax: Vec3 = {
      x: obstacle.position.x + halfSize.x,
      y: obstacle.position.y + halfSize.y,
      z: obstacle.position.z + halfSize.z,
    };

    const pathLength = rayAABBIntersections(ray, { min: boxMin, max: boxMax });
    if (pathLength > 0) {
      const materialInfo = MATERIALS.find((m) => m.id === obstacle.material);
      if (materialInfo) {
        totalAttenuation += pathLength * materialInfo.attenuationDbPerM;
      }
    }
  }

  return totalAttenuation;
}
