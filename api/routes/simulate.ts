import { Router, type Request, type Response } from "express";
import type { SimulateRequest } from "../types.js";
import { computeSignalMatrix } from "../services/signal.service.js";

const router = Router();

router.post("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as SimulateRequest;

    if (!body.emitters || !body.gridConfig) {
      res.status(400).json({ success: false, error: "Missing required fields" });
      return;
    }

    const obstacles = body.obstacles || [];

    const { signalStrength, minDbm, maxDbm } = computeSignalMatrix(
      body.emitters,
      obstacles,
      body.gridConfig,
      body.enableDiffraction !== false
    );

    res.status(200).json({
      success: true,
      data: {
        gridConfig: body.gridConfig,
        signalStrength,
        minDbm,
        maxDbm,
      },
    });
  } catch (error) {
    console.error("Simulation error:", error);
    res.status(500).json({ success: false, error: "Simulation failed" });
  }
});

export default router;
