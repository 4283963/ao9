import { Router, type Request, type Response } from "express";
import { MATERIALS } from "../types.js";

const router = Router();

router.get("/", async (_req: Request, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    data: { materials: MATERIALS },
  });
});

export default router;
