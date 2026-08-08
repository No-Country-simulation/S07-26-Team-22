import { Request, Response } from "express";
import { createCampaign } from "../services/outreach.service";

export const createCampaignController = async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      res.status(400).json({
        success: false,
        message: "El nombre de la campaña es requerido.",
      });
      return;
    }

    const campaign = await createCampaign({
      name: name.trim(),
      description,
    });

    res.status(201).json({
      success: true,
      message: "Campaña creada exitosamente.",
      data: campaign,
    });
  } catch (error) {
    console.error("Error al crear campaña:", error);

    res.status(500).json({
      success: false,
      message: "Error interno del servidor.",
    });
  }
};
