import { prisma } from "../lib/prisma";
import { sendEmailService } from "./email.service";
import Papa from "papaparse";

export interface CreateCampaignInput {
  name: string;
  description?: string;
}

export async function createCampaign(input: CreateCampaignInput) {
  const campaign = await prisma.campaign.create({
    data: {
      name: input.name,
      description: input.description,
    },
  });

  return campaign;
}

interface CsvContact {
  email?: string;
}

export async function importContacts(campaignId: string, fileBuffer: Buffer) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });

  if (!campaign) {
    throw new Error("CAMPAIGN_NOT_FOUND");
  }

  const csvContent = fileBuffer.toString("utf-8");

  const parsed = Papa.parse<CsvContact>(csvContent, {
    header: true,
    skipEmptyLines: true,
  });

  const imported = [];
  const skipped = [];
  const errors = [];

  for (let i = 0; i < parsed.data.length; i++) {
    const row = parsed.data[i];
    const rowNumber = i + 2; // +2 porque la fila 1 es el header
    const email = row.email?.trim().toLowerCase();

    // Email faltante
    if (!email) {
      errors.push({
        row: rowNumber,
        email: null,
        reason: "Email requerido",
      });
      continue;
    }

    // Validación básica del email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      errors.push({
        row: rowNumber,
        email,
        reason: "Email inválido",
      });
      continue;
    }

    // Verificar suppression
    const suppression = await prisma.suppression.findUnique({
      where: { email },
    });

    if (suppression) {
      skipped.push({
        row: rowNumber,
        email,
        reason: "Email suprimido",
      });
      continue;
    }

    // Verificar si ya existe en esta campaña
    const existingInvitation = await prisma.outreachInvitation.findUnique({
      where: {
        campaignId_email: {
          campaignId,
          email,
        },
      },
    });

    if (existingInvitation) {
      skipped.push({
        row: rowNumber,
        email,
        reason: "Email ya existe en esta campaña",
      });
      continue;
    }

    // Crear invitación
    await prisma.outreachInvitation.create({
      data: {
        campaignId,
        email,
      },
    });

    imported.push({
      row: rowNumber,
      email,
    });
  }

  return {
    imported: imported.length,
    skipped: skipped.length,
    errors,
  };
}

export async function trackInvitation(token: string) {
  const invitation = await prisma.outreachInvitation.findUnique({
    where: { token },
  });

  if (!invitation) {
    return null;
  }

  if (!invitation.clickedAt) {
    await prisma.outreachInvitation.update({
      where: { id: invitation.id },
      data: {
        clickedAt: new Date(),
        status: "OPENED",
      },
    });
  }

  return invitation;
}

export async function sendCampaign(campaignId: string) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });

  if (!campaign) {
    throw new Error("CAMPAIGN_NOT_FOUND");
  }

  const invitations = await prisma.outreachInvitation.findMany({
    where: {
      campaignId,
    },
  });

  let sent = 0;
  let skipped = 0;
  const errors = [];

  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const backendUrl = process.env.BACKEND_URL || "http://localhost:3001";

  for (const invitation of invitations) {
    // Verificar suppression nuevamente antes de enviar
    const suppression = await prisma.suppression.findUnique({
      where: {
        email: invitation.email,
      },
    });

    if (suppression) {
      skipped++;
      continue;
    }

    try {
      const trackingUrl = `${backendUrl}/api/t/${invitation.token}`;

      const html = `
        <h1>Data Center Intelligence</h1>

        <p>Hola,</p>

        <p>
          Fuiste invitado a realizar nuestro Benchmark
          de Madurez para Data Centers.
        </p>

        <p>
          <a href="${trackingUrl}">
            Comenzar Benchmark
          </a>
        </p>

        <p>
          Si no solicitaste esta invitación, podés ignorar este email.
        </p>
      `;

      await sendEmailService(
        invitation.email,
        `Invitación al Benchmark - ${campaign.name}`,
        html,
      );

      await prisma.outreachInvitation.update({
        where: {
          id: invitation.id,
        },
        data: {
          sentAt: new Date(),
          status: "SENT",
        },
      });

      sent++;

      // Pausa entre envíos
      await new Promise((resolve) => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`Error enviando invitación a ${invitation.email}:`, error);

      errors.push({
        email: invitation.email,
        reason: "Error enviando email",
      });
    }
  }

  await prisma.campaign.update({
    where: {
      id: campaignId,
    },
    data: {
      sentCount: {
        increment: sent,
      },
    },
  });

  return {
    sent,
    skipped,
    errors,
  };
}

export async function getCampaign(campaignId: string) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    include: {
      invitations: {
        select: {
          id: true,
          email: true,
          status: true,
          sentAt: true,
          openedAt: true,
          completedAt: true,
          clickedAt: true,
        },
      },
    },
  });

  if (!campaign) {
    throw new Error("CAMPAIGN_NOT_FOUND");
  }

  return campaign;
}
