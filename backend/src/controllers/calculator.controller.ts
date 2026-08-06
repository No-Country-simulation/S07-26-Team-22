import { Request, Response } from "express";
import {
  createCalculatorResult,
  CalculatorInput,
} from "../services/calculatorService";
import { AuthenticatedRequest } from "../middlewares/authMiddleware";

export const calculate = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      leadId,
      itCapacityMw,
      currentPue,
      electricityCostUsd,
      redundancyTier,
      coolingArchitecture,
      annualGrowthPct,
      targetPue,
    } = req.body;

    if (
      itCapacityMw === undefined ||
      currentPue === undefined ||
      electricityCostUsd === undefined ||
      !redundancyTier ||
      !coolingArchitecture ||
      annualGrowthPct === undefined
    ) {
      res.status(400).json({
        success: false,
        message: "Faltan datos requeridos para realizar el cálculo.",
      });
      return;
    }

    const input: CalculatorInput = {
      leadId,
      itCapacityMw: Number(itCapacityMw),
      currentPue: Number(currentPue),
      electricityCostUsd: Number(electricityCostUsd),
      redundancyTier,
      coolingArchitecture,
      annualGrowthPct: Number(annualGrowthPct),
      targetPue: targetPue !== undefined ? Number(targetPue) : undefined,
    };

    const result = await createCalculatorResult(input);

    res.status(201).json({
      success: true,
      message: "Cálculo realizado exitosamente.",
      data: result,
    });
  } catch (error: any) {
    console.error("Error en calculadora:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Error interno del servidor.",
    });
  }
};
