import type { Prisma, PrismaClient } from "@prisma/client";
import { defaultAchievements } from "../utils/metaquest.js";

type Tx = Prisma.TransactionClient | PrismaClient;

export async function ensureAchievements(db: Tx) {
  await Promise.all(
    defaultAchievements.map((achievement) =>
      db.achievement.upsert({
        where: { id: achievement.id },
        update: {
          title: achievement.title,
          description: achievement.description,
        },
        create: achievement,
      }),
    ),
  );
}

export async function unlockAchievement(db: Tx, userId: string, achievementId: string) {
  await ensureAchievements(db);
  await db.userAchievement.upsert({
    where: { userId_achievementId: { userId, achievementId } },
    update: {},
    create: { userId, achievementId },
  });
}
