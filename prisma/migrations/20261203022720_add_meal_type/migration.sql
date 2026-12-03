-- CreateEnum
CREATE TYPE "MealType" AS ENUM ('BREAKFAST', 'LUNCH', 'DINNER', 'SNACK');

-- AlterTable
ALTER TABLE "Meal" ADD COLUMN     "type" "MealType" NOT NULL DEFAULT 'SNACK';
