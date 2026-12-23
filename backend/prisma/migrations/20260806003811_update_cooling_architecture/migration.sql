/*
  Warnings:

  - The values [WATER,CHILLED_WATER,PERIMETER,FREE_COOLING,DIRECT_EXPANSION] on the enum `CoolingArchitecture` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "CoolingArchitecture_new" AS ENUM ('AIR_COOLED', 'CONTAINED_AISLE', 'HYBRID', 'LIQUID_DTC', 'IMMERSION');
ALTER TABLE "calculator_results" ALTER COLUMN "coolingArchitecture" TYPE "CoolingArchitecture_new" USING ("coolingArchitecture"::text::"CoolingArchitecture_new");
ALTER TYPE "CoolingArchitecture" RENAME TO "CoolingArchitecture_old";
ALTER TYPE "CoolingArchitecture_new" RENAME TO "CoolingArchitecture";
DROP TYPE "public"."CoolingArchitecture_old";
COMMIT;
