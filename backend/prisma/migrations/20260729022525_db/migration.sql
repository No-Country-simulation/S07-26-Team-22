-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('ADMIN', 'MEMBER');

-- CreateEnum
CREATE TYPE "RedundancyTier" AS ENUM ('TIER_1', 'TIER_2', 'TIER_3', 'TIER_4');

-- CreateEnum
CREATE TYPE "CoolingArchitecture" AS ENUM ('WATER', 'CHILLED_WATER', 'PERIMETER', 'FREE_COOLING', 'DIRECT_EXPANSION');

-- CreateEnum
CREATE TYPE "LeadSegment" AS ENUM ('ALTO', 'MEDIO', 'BAJO');

-- CreateEnum
CREATE TYPE "LeadOrigin" AS ENUM ('ORGANIC', 'CAMPAIGN', 'EVENT');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('PENDING', 'DOWNLOADED');

-- CreateEnum
CREATE TYPE "InvitationStatus" AS ENUM ('SENT', 'OPENED', 'COMPLETED');

-- CreateTable
CREATE TABLE "admin_users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT,
    "role" "AdminRole" NOT NULL DEFAULT 'MEMBER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leads" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "company" TEXT,
    "title" TEXT,
    "segment" "LeadSegment",
    "mainGap" TEXT,
    "origin" "LeadOrigin" NOT NULL DEFAULT 'ORGANIC',
    "reportStatus" "ReportStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "calculator_results" (
    "id" TEXT NOT NULL,
    "leadId" TEXT,
    "itCapacityMw" DOUBLE PRECISION NOT NULL,
    "currentPue" DOUBLE PRECISION NOT NULL,
    "electricityCostUsd" DOUBLE PRECISION NOT NULL,
    "redundancyTier" "RedundancyTier" NOT NULL,
    "coolingArchitecture" "CoolingArchitecture" NOT NULL,
    "annualGrowthPct" DOUBLE PRECISION NOT NULL,
    "targetPue" DOUBLE PRECISION,
    "annualEnergyCostUsd" DOUBLE PRECISION NOT NULL,
    "nonProducingCapacityCostUsd" DOUBLE PRECISION NOT NULL,
    "achievableSavingsUsd" DOUBLE PRECISION NOT NULL,
    "estimatedRoiMonths" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "calculator_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "benchmark_submissions" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "overallScore" DOUBLE PRECISION NOT NULL,
    "percentile" INTEGER NOT NULL,
    "maturityLevel" TEXT NOT NULL,
    "answers" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "benchmark_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "benchmark_dimension_scores" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "dimensionName" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "industryAvg" DOUBLE PRECISION NOT NULL,
    "finding" TEXT,
    "recommendation" TEXT,
    "estimatedSavingsUsd" DOUBLE PRECISION,

    CONSTRAINT "benchmark_dimension_scores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaigns" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sentCount" INTEGER NOT NULL DEFAULT 0,
    "openedCount" INTEGER NOT NULL DEFAULT 0,
    "completedCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outreach_invitations" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "leadId" TEXT,
    "email" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "status" "InvitationStatus" NOT NULL DEFAULT 'SENT',
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "openedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "outreach_invitations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "leads_email_key" ON "leads"("email");

-- CreateIndex
CREATE UNIQUE INDEX "outreach_invitations_token_key" ON "outreach_invitations"("token");

-- AddForeignKey
ALTER TABLE "calculator_results" ADD CONSTRAINT "calculator_results_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "leads"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "benchmark_submissions" ADD CONSTRAINT "benchmark_submissions_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "leads"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "benchmark_dimension_scores" ADD CONSTRAINT "benchmark_dimension_scores_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "benchmark_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outreach_invitations" ADD CONSTRAINT "outreach_invitations_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outreach_invitations" ADD CONSTRAINT "outreach_invitations_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "leads"("id") ON DELETE SET NULL ON UPDATE CASCADE;
