-- AlterTable
ALTER TABLE "Product" ADD COLUMN "descriptionEn" TEXT;
ALTER TABLE "Product" ADD COLUMN "titleEn" TEXT;

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN "selfPrEn" TEXT;
ALTER TABLE "Profile" ADD COLUMN "summaryEn" TEXT;

-- AlterTable
ALTER TABLE "Project" ADD COLUMN "achievementsEn" TEXT;
ALTER TABLE "Project" ADD COLUMN "approachesEn" TEXT;
ALTER TABLE "Project" ADD COLUMN "challengesEn" TEXT;
ALTER TABLE "Project" ADD COLUMN "decisionsEn" TEXT;
ALTER TABLE "Project" ADD COLUMN "descriptionEn" TEXT;
ALTER TABLE "Project" ADD COLUMN "tasksEn" TEXT;
ALTER TABLE "Project" ADD COLUMN "titleEn" TEXT;

-- AlterTable
ALTER TABLE "SkillCategory" ADD COLUMN "nameEn" TEXT;

-- AlterTable
ALTER TABLE "WorkExperience" ADD COLUMN "roleEn" TEXT;
