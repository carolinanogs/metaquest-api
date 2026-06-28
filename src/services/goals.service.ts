import type { Goal, Prisma } from "@prisma/client";
import { ApiError } from "../lib/http.js";
import { prisma } from "../lib/prisma.js";
import {
  type Category,
  dateKey,
  difficultyXp,
  emptyByCategory,
  isCategory,
  isDifficulty,
  isGoalType,
  levelFromXp,
  todayDate,
} from "../utils/metaquest.js";
import { unlockAchievement } from "./achievements.service.js";
import { getTodayDateKey, resetDailyGoalsIfNeeded } from "./daily-goals.service.js";

type CreateGoalInput = {
  title?: string;
  description?: string;
  category?: unknown;
  type?: unknown;
  difficulty?: unknown;
  endDate?: string;
};

type ProfileWithCounts = {
  xp: number;
  completedGoals: number;
  streak: number;
  bestStreak: number;
  lastActiveDate: Date | null;
  completedByCategory: Prisma.JsonValue;
  completedLongTerm: number;
  bonusAwardedForDate: Date | null;
  streak7BonusAwarded: boolean;
};

function parseDate(value?: string) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) throw new ApiError(400, "Data inválida.");
  return date;
}

function normalizeCategoryCounts(value: Prisma.JsonValue) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return emptyByCategory();
  return { ...emptyByCategory(), ...(value as Record<string, number>) };
}

async function getProfileForUpdate(tx: Prisma.TransactionClient, userId: string) {
  return tx.profile.upsert({
    where: { userId },
    update: {},
    create: { userId, completedByCategory: emptyByCategory() },
  });
}

function nextStreak(profile: ProfileWithCounts) {
  const today = todayDate();
  if (profile.lastActiveDate && dateKey(profile.lastActiveDate) === dateKey(today)) {
    return {
      streak: profile.streak,
      bestStreak: profile.bestStreak,
      lastActiveDate: profile.lastActiveDate,
      streak7BonusAwarded: profile.streak7BonusAwarded,
      bonusXp: 0,
    };
  }

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const streak = profile.lastActiveDate && dateKey(profile.lastActiveDate) === dateKey(yesterday)
    ? profile.streak + 1
    : 1;
  const bestStreak = Math.max(streak, profile.bestStreak);
  const bonusXp = streak === 7 && !profile.streak7BonusAwarded ? 100 : 0;

  return {
    streak,
    bestStreak,
    lastActiveDate: today,
    streak7BonusAwarded: streak >= 7 ? true : false,
    bonusXp,
  };
}

async function registerCompletion(tx: Prisma.TransactionClient, userId: string, goal: Goal) {
  const profile = await getProfileForUpdate(tx, userId);
  const categoryCounts = normalizeCategoryCounts(profile.completedByCategory);
  const category = goal.category as Category;
  categoryCounts[category] = (categoryCounts[category] ?? 0) + 1;

  const streak = nextStreak(profile);
  const completedGoals = profile.completedGoals + 1;
  const completedLongTerm = goal.type === "longo_prazo" ? profile.completedLongTerm + 1 : profile.completedLongTerm;
  let xp = profile.xp + goal.xp + streak.bonusXp;

  const allDailies = await tx.goal.findMany({
    where: { userId, type: "diaria" },
    select: { lastCompletedDate: true },
  });
  const today = todayDate();
  const allDoneToday =
    allDailies.length > 0 && allDailies.every((item) => item.lastCompletedDate && dateKey(item.lastCompletedDate) === dateKey(today));
  const bonusAwardedToday = profile.bonusAwardedForDate && dateKey(profile.bonusAwardedForDate) === dateKey(today);

  if (allDoneToday && !bonusAwardedToday) {
    xp += 30;
  }

  const updatedProfile = await tx.profile.update({
    where: { userId },
    data: {
      xp,
      level: levelFromXp(xp),
      completedGoals,
      completedByCategory: categoryCounts,
      completedLongTerm,
      streak: streak.streak,
      bestStreak: streak.bestStreak,
      lastActiveDate: streak.lastActiveDate,
      streak7BonusAwarded: streak.streak7BonusAwarded,
      bonusAwardedForDate: allDoneToday && !bonusAwardedToday ? today : profile.bonusAwardedForDate,
    },
  });

  if (completedGoals >= 1) await unlockAchievement(tx, userId, "first_goal");
  if (updatedProfile.streak >= 7) await unlockAchievement(tx, userId, "streak_7");
  if (updatedProfile.streak >= 30) await unlockAchievement(tx, userId, "streak_30");
  if ((categoryCounts.profissional ?? 0) >= 10) await unlockAchievement(tx, userId, "pro_10");
  if ((categoryCounts.pessoal ?? 0) >= 10) await unlockAchievement(tx, userId, "personal_10");
  if (completedLongTerm >= 1) await unlockAchievement(tx, userId, "first_long_term");

  return updatedProfile;
}

export async function listGoals(userId: string) {
  await resetDailyGoalsIfNeeded(userId);

  return prisma.goal.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function createGoal(userId: string, input: CreateGoalInput) {
  const title = input.title?.trim();
  const description = input.description?.trim();

  if (!title) throw new ApiError(400, "Título é obrigatório.");
  if (!isCategory(input.category)) throw new ApiError(400, "Categoria inválida.");
  if (!isGoalType(input.type)) throw new ApiError(400, "Tipo de meta inválido.");
  if (!isDifficulty(input.difficulty)) throw new ApiError(400, "Dificuldade inválida.");

  const endDate = parseDate(input.endDate);
  if (input.type === "longo_prazo" && !endDate) throw new ApiError(400, "Data final é obrigatória.");

  return prisma.goal.create({
    data: {
      userId,
      title,
      description: description || null,
      category: input.category,
      type: input.type,
      difficulty: input.difficulty,
      xp: difficultyXp[input.difficulty],
      startDate: todayDate(),
      endDate,
      progress: 0,
      status: "nao_iniciada",
      lastResetDate: input.type === "diaria" ? getTodayDateKey() : "",
      completedDates: [],
    },
  });
}

export async function updateGoal(userId: string, goalId: string, input: Partial<CreateGoalInput> & { progress?: number }) {
  const goal = await prisma.goal.findFirst({ where: { id: goalId, userId } });
  if (!goal) throw new ApiError(404, "Meta não encontrada.");

  const data: Prisma.GoalUpdateInput = {};

  if (input.title !== undefined) {
    const title = input.title.trim();
    if (!title) throw new ApiError(400, "Título é obrigatório.");
    data.title = title;
  }
  if (input.description !== undefined) data.description = input.description.trim() || null;
  if (input.category !== undefined) {
    if (!isCategory(input.category)) throw new ApiError(400, "Categoria inválida.");
    data.category = input.category;
  }
  if (input.difficulty !== undefined) {
    if (!isDifficulty(input.difficulty)) throw new ApiError(400, "Dificuldade inválida.");
    data.difficulty = input.difficulty;
    data.xp = difficultyXp[input.difficulty];
  }
  if (input.endDate !== undefined) data.endDate = parseDate(input.endDate);
  if (input.progress !== undefined) {
    const progress = Math.max(0, Math.min(100, Math.round(input.progress)));
    data.progress = progress;
    data.status = progress === 0 ? "nao_iniciada" : progress >= 100 ? goal.status : "em_andamento";
  }

  return prisma.goal.update({ where: { id: goal.id }, data });
}

export async function deleteGoal(userId: string, goalId: string) {
  const goal = await prisma.goal.findFirst({ where: { id: goalId, userId } });
  if (!goal) throw new ApiError(404, "Meta não encontrada.");
  await prisma.goal.delete({ where: { id: goal.id } });
  return { message: "Meta excluída." };
}

export async function toggleDailyGoal(userId: string, goalId: string) {
  return prisma.$transaction(async (tx) => {
    await resetDailyGoalsIfNeeded(userId, tx);

    const goal = await tx.goal.findFirst({ where: { id: goalId, userId } });
    if (!goal) throw new ApiError(404, "Meta não encontrada.");
    if (goal.type !== "diaria") throw new ApiError(400, "Essa meta não é diária.");

    const today = todayDate();
    const alreadyDone = goal.lastCompletedDate && dateKey(goal.lastCompletedDate) === dateKey(today);
    const completedDates = alreadyDone
      ? goal.completedDates.filter((item) => item !== dateKey(today))
      : [...new Set([...goal.completedDates, dateKey(today)])];

    const updatedGoal = await tx.goal.update({
      where: { id: goal.id },
      data: alreadyDone
        ? {
            lastCompletedDate: null,
            progress: 0,
            status: "nao_iniciada",
            completedAt: null,
            lastResetDate: dateKey(today),
            completedDates,
          }
        : {
            lastCompletedDate: today,
            progress: 100,
            status: "concluida",
            completedAt: today,
            lastResetDate: dateKey(today),
            completedDates,
          },
    });

    const profile = alreadyDone ? await getProfileForUpdate(tx, userId) : await registerCompletion(tx, userId, updatedGoal);
    return { goal: updatedGoal, profile };
  });
}

export async function completeLongTermGoal(userId: string, goalId: string) {
  return prisma.$transaction(async (tx) => {
    const goal = await tx.goal.findFirst({ where: { id: goalId, userId } });
    if (!goal) throw new ApiError(404, "Meta não encontrada.");
    if (goal.type !== "longo_prazo") throw new ApiError(400, "Essa meta não é de longo prazo.");
    if (goal.status === "concluida") throw new ApiError(400, "Essa meta já foi concluída.");

    const updatedGoal = await tx.goal.update({
      where: { id: goal.id },
      data: {
        progress: 100,
        status: "concluida",
        completedAt: new Date(),
      },
    });

    const profile = await registerCompletion(tx, userId, updatedGoal);
    return { goal: updatedGoal, profile };
  });
}

export async function setGoalProgress(userId: string, goalId: string, progressInput: unknown) {
  const progress = Number(progressInput);
  if (Number.isNaN(progress)) throw new ApiError(400, "Progresso inválido.");
  return updateGoal(userId, goalId, { progress });
}
