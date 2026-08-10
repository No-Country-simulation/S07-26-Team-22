import { Request, Response } from "express";
import {
  createCampaign,
  importContacts,
  sendCampaign,
  getCampaign,
  trackInvitation,
} from "../services/outreach.service";
import multer from "multer";

export const upload = multer({ storage: multer.memoryStorage() });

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

export const importContactsController = async (req: Request, res: Response) => {
  try {
    const campaignId = req.params.id;

    if (typeof campaignId !== "string") {
      res.status(400).json({
        success: false,
        message: "El ID de la campaña es inválido.",
      });
      return;
    }

    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Debe proporcionar un archivo CSV.",
      });
      return;
    }

    const result = await importContacts(campaignId, req.file.buffer);

    res.status(200).json({
      success: true,
      message: "Contactos importados correctamente.",
      data: result,
    });
  } catch (error) {
    console.error("Error al importar contactos:", error);

    res.status(500).json({
      success: false,
      message: "Error interno del servidor.",
    });
  }
};

export const sendCampaignController = async (req: Request, res: Response) => {
  try {
    const campaignId = req.params.id;

    if (typeof campaignId !== "string") {
      res.status(400).json({
        success: false,
        message: "El ID de la campaña es inválido.",
      });
      return;
    }

    const result = await sendCampaign(campaignId);

    res.status(200).json({
      success: true,
      message: "Campaña enviada correctamente.",
      data: result,
    });
  } catch (error) {
    console.error("Error al enviar campaña:", error);

    if (error instanceof Error && error.message === "CAMPAIGN_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Campaña no encontrada.",
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor.",
    });
  }
};

export const trackInvitationController = async (
  req: Request,
  res: Response,
) => {
  try {
    const token = req.params.token;

    if (typeof token !== "string") {
      res.status(400).json({
        success: false,
        message: "Token inválido.",
      });
      return;
    }

    const invitation = await trackInvitation(token);

    if (!invitation) {
      res.status(404).json({
        success: false,
        message: "Invitación no encontrada.",
      });
      return;
    }

    const appUrl = process.env.APP_URL || "http://localhost:3000";

    res.redirect(`${appUrl}/benchmark?t=${token}`);
  } catch (error) {
    console.error("Error al registrar click:", error);

    res.status(500).json({
      success: false,
      message: "Error interno del servidor.",
    });
  }
};

export const getCampaignController = async (req: Request, res: Response) => {
  try {
    const campaignId = req.params.id;

    if (typeof campaignId !== "string") {
      res.status(400).json({
        success: false,
        message: "El ID de la campaña es inválido.",
      });
      return;
    }

    const campaign = await getCampaign(campaignId);

    res.status(200).json({
      success: true,
      data: campaign,
    });
  } catch (error) {
    console.error("Error al obtener campaña:", error);

    if (error instanceof Error && error.message === "CAMPAIGN_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Campaña no encontrada.",
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor.",
    });
  }
};
