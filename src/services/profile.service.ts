import { ApiError } from "../lib/http.js";
import { prisma } from "../lib/prisma.js";
import { emptyByCategory, isValidEmail } from "../utils/metaquest.js";

function normalizeCategoryCounts(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return emptyByCategory();
  return { ...emptyByCategory(), ...(value as Record<string, number>) };
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      profile: true,
      _count: { select: { goals: true } },
      userAchievements: {
        include: { achievement: true },
        orderBy: { unlockedAt: "desc" },
      },
    },
  });

  if (!user) throw new ApiError(404, "Usuário não encontrado.");

  const profile =
    user.profile ??
    (await prisma.profile.create({
      data: {
        userId,
        completedByCategory: emptyByCategory(),
      },
    }));

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    level: profile.level,
    xp: profile.xp,
    completedGoals: profile.completedGoals,
    streak: profile.streak,
    bestStreak: profile.bestStreak,
    completedByCategory: normalizeCategoryCounts(profile.completedByCategory),
    completedLongTerm: profile.completedLongTerm,
    totalGoals: user._count.goals,
    achievements: user.userAchievements.map((item) => ({
      id: item.achievement.id,
      title: item.achievement.title,
      description: item.achievement.description,
      unlockedAt: item.unlockedAt,
    })),
  };
}

export async function updateProfile(userId: string, input: { name?: string; email?: string }) {
  const name = input.name?.trim();
  const email = input.email?.trim().toLowerCase();

  if (!name) throw new ApiError(400, "Nome é obrigatório.");
  if (!email) throw new ApiError(400, "E-mail é obrigatório.");
  if (!isValidEmail(email)) throw new ApiError(400, "Informe um e-mail válido.");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && existing.id !== userId) {
    throw new ApiError(409, "Esse e-mail já está sendo usado por outra conta.");
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { name, email },
    select: { id: true, name: true, email: true, createdAt: true },
  });

  return user;
}
