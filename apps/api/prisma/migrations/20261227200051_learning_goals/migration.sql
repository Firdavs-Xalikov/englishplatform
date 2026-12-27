-- AlterTable
ALTER TABLE "UserProfile" ADD COLUMN     "learningMode" TEXT NOT NULL DEFAULT 'STANDARD';

-- CreateTable
CREATE TABLE "LearningGoal" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "currentLevel" TEXT NOT NULL DEFAULT 'A0',
    "targetLevel" TEXT NOT NULL DEFAULT 'A1',
    "targetDate" TIMESTAMP(3),
    "dailyMinutes" INTEGER NOT NULL DEFAULT 20,
    "mode" TEXT NOT NULL DEFAULT 'STANDARD',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearningGoal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LearningGoal_userId_key" ON "LearningGoal"("userId");

-- AddForeignKey
ALTER TABLE "LearningGoal" ADD CONSTRAINT "LearningGoal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
