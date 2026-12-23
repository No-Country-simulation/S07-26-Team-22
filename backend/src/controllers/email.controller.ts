import { Request, Response } from "express";
import { sendEmailService } from "../services/email.service";

/**
 * Controlador encargado de procesar la solicitud de envío de correos electrónicos.
 *
 * Extrae los datos enviados en el cuerpo de la petición (`to`, `subject` y `html`),
 * delega la lógica de envío al servicio `sendEmailService` y responde con un
 * mensaje indicando que la solicitud fue procesada correctamente.
 *
 */

export const sendEmail = async (req: Request, res: Response) => {
  const { to, subject, html } = req.body;

  await sendEmailService(to, subject, html);

  res.status(200).json({
    success: true,
    message: "Email procesado correctamente",
  });
};
