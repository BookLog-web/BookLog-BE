/*
  Warnings:

  - A unique constraint covering the columns `[provider,providerId]` on the table `user` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "user" ADD COLUMN     "provider" TEXT NOT NULL DEFAULT 'google',
ADD COLUMN     "providerId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "user_provider_providerId_key" ON "user"("provider", "providerId");
