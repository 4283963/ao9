export function calculateFSPL(distanceKm: number, frequencyMHz: number): number {
  if (distanceKm <= 0) return 0;
  return 20 * Math.log10(distanceKm) + 20 * Math.log10(frequencyMHz) + 32.44;
}

export function calculateFSPLFromMeters(distanceM: number, frequencyMHz: number): number {
  if (distanceM <= 0.001) return 0;
  return calculateFSPL(distanceM / 1000, frequencyMHz);
}
