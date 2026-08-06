import { Router } from "express";
import { calculate } from "../controllers/calculator.controller";
import { authenticateToken } from "../middlewares/authMiddleware";

const router = Router();

router.post("/calculator", authenticateToken, calculate);

export default router;
