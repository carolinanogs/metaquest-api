import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { dateKey } from "../utils/metaquest.js";

type Tx = Prisma.TransactionClient | PrismaClient;

export function getTodayDateKey() {
  return dateKey(new Date());
}

export async function resetDailyGoalsIfNeeded(userId: string, client: Tx = prisma) {
  const today = getTodayDateKey();

  await client.goal.updateMany({
    where: {
      userId,
      type: "diaria",
      lastResetDate: { not: today },
    },
    data: {
      progress: 0,
      status: "nao_iniciada",
      completedAt: null,
      lastCompletedDate: null,
      lastResetDate: today,
    },
  });
}
