ALTER TABLE "Goal" ADD COLUMN "lastResetDate" TEXT NOT NULL DEFAULT '';

CREATE INDEX "Goal_userId_type_lastResetDate_idx" ON "Goal"("userId", "type", "lastResetDate");
