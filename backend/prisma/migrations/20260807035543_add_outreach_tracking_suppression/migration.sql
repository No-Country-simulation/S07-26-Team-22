/*
  Warnings:

  - A unique constraint covering the columns `[campaignId,email]` on the table `outreach_invitations` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "outreach_invitations" ADD COLUMN     "clickedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "suppressions" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "suppressions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "suppressions_email_key" ON "suppressions"("email");

-- CreateIndex
CREATE UNIQUE INDEX "outreach_invitations_campaignId_email_key" ON "outreach_invitations"("campaignId", "email");
