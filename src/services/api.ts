import type { Emitter, Obstacle, GridConfig, SimulateResult, MaterialInfo } from "@/types";

let currentAbortController: AbortController | null = null;

export async function runSimulation(
  emitters: Emitter[],
  obstacles: Obstacle[],
  gridConfig: GridConfig,
  enableDiffraction: boolean = true
): Promise<SimulateResult | null> {
  if (currentAbortController) {
    currentAbortController.abort();
  }

  const controller = new AbortController();
  currentAbortController = controller;

  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch("/api/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emitters, obstacles, gridConfig, enableDiffraction }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.error("Simulation request failed:", response.statusText);
      return null;
    }

    const result = await response.json();
    if (result.success && result.data) {
      return result.data;
    }
    return null;
  } catch (error: unknown) {
    clearTimeout(timeoutId);
    if (error instanceof DOMException && error.name === "AbortError") {
      return null;
    }
    console.error("Simulation error:", error);
    return null;
  } finally {
    if (currentAbortController === controller) {
      currentAbortController = null;
    }
  }
}

export async function getMaterials(): Promise<MaterialInfo[]> {
  try {
    const response = await fetch("/api/materials");
    if (!response.ok) return [];

    const result = await response.json();
    if (result.success && result.data) {
      return result.data.materials;
    }
    return [];
  } catch (error) {
    console.error("Failed to fetch materials:", error);
    return [];
  }
}
