import { Router } from "express";
import { createCampaignController } from "../controllers/outreach.controller";
import { authenticateToken } from "../middlewares/authMiddleware";

const router = Router();

router.post("/campaigns", authenticateToken, createCampaignController);

export default router;
