import { prisma } from "../lib/prisma";

export interface CalculatorInput {
  leadId?: string;
  itCapacityMw: number;
  currentPue: number;
  electricityCostUsd: number;
  redundancyTier: "TIER_1" | "TIER_2" | "TIER_3" | "TIER_4";
  coolingArchitecture:
    | "AIR_COOLED"
    | "CONTAINED_AISLE"
    | "HYBRID"
    | "LIQUID_DTC"
    | "IMMERSION";
  annualGrowthPct: number;
  targetPue?: number;
}

const HOURS_PER_YEAR = 8760;
const CAPEX_USD_PER_KW = 300;

const TARGET_PUE_BY_ARCHITECTURE: Record<
  CalculatorInput["coolingArchitecture"],
  number
> = {
  AIR_COOLED: 1.4,
  CONTAINED_AISLE: 1.3,
  HYBRID: 1.2,
  LIQUID_DTC: 1.12,
  IMMERSION: 1.05,
};

export async function createCalculatorResult(input: CalculatorInput) {
  const itKw = input.itCapacityMw * 1000;

  // Costo energético anual total.
  const annualEnergyCostUsd =
    itKw * input.currentPue * HOURS_PER_YEAR * input.electricityCostUsd;

  // Costo asociado a la capacidad no productiva
  // (overhead energético por encima de PUE 1.0).
  const nonProducingCapacityCostUsd =
    itKw * (input.currentPue - 1) * HOURS_PER_YEAR * input.electricityCostUsd;

  // Si el usuario no indica un PUE objetivo,
  // utilizamos el PUE de referencia de la arquitectura.
  const effectiveTargetPue =
    input.targetPue ?? TARGET_PUE_BY_ARCHITECTURE[input.coolingArchitecture];

  // Ahorro anual alcanzable.
  const achievableSavingsUsd =
    Math.max(input.currentPue - effectiveTargetPue, 0) *
    itKw *
    HOURS_PER_YEAR *
    input.electricityCostUsd;

  // CAPEX estimado: USD 300 por kW de capacidad IT.
  const estimatedCapexUsd = itKw * CAPEX_USD_PER_KW;

  // ROI en meses.
  const estimatedRoiMonths =
    achievableSavingsUsd > 0
      ? Math.round(estimatedCapexUsd / (achievableSavingsUsd / 12))
      : null;

  const result = await prisma.calculatorResult.create({
    data: {
      leadId: input.leadId,
      itCapacityMw: input.itCapacityMw,
      currentPue: input.currentPue,
      electricityCostUsd: input.electricityCostUsd,
      redundancyTier: input.redundancyTier,
      coolingArchitecture: input.coolingArchitecture,
      annualGrowthPct: input.annualGrowthPct,
      targetPue: input.targetPue,

      annualEnergyCostUsd,
      nonProducingCapacityCostUsd,
      achievableSavingsUsd,
      estimatedRoiMonths,
    },
  });

  return {
    ...result,
    estimatedCapexUsd,
    effectiveTargetPue,
  };
}
