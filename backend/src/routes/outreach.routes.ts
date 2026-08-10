import { Router } from "express";
import {
  createCampaignController,
  sendCampaignController,
  importContactsController,
  getCampaignController,
  upload,
} from "../controllers/outreach.controller";
import { authenticateToken } from "../middlewares/authMiddleware";

const router = Router();

router.post("/campaigns", authenticateToken, createCampaignController);

router.post(
  "/campaigns/:id/contacts",
  authenticateToken,
  upload.single("file"),
  importContactsController,
);

router.get("/campaigns/:id", authenticateToken, getCampaignController);

router.post("/campaigns/:id/send", authenticateToken, sendCampaignController);

export default router;
