import { prisma } from "../lib/prisma";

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
