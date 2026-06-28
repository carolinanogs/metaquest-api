export const categories = ["pessoal", "profissional", "estudos", "saude", "financas", "habitos", "projetos"] as const;
export const goalTypes = ["diaria", "longo_prazo"] as const;
export const difficulties = ["facil", "media", "dificil"] as const;

export type Category = (typeof categories)[number];
export type GoalType = (typeof goalTypes)[number];
export type Difficulty = (typeof difficulties)[number];

export const difficultyXp: Record<Difficulty, number> = {
  facil: 10,
  media: 25,
  dificil: 50,
};

export const defaultAchievements = [
  { id: "first_goal", title: "Primeira Meta", description: "Concluiu sua primeira meta" },
  { id: "streak_7", title: "7 dias seguidos", description: "Manteve uma streak de 7 dias" },
  { id: "streak_30", title: "30 dias seguidos", description: "Manteve uma streak de 30 dias" },
  { id: "pro_10", title: "10 Profissionais", description: "Concluiu 10 metas profissionais" },
  { id: "personal_10", title: "10 Pessoais", description: "Concluiu 10 metas pessoais" },
  { id: "first_long_term", title: "Conquistador", description: "Finalizou sua primeira meta de longo prazo" },
] as const;

export function emptyByCategory() {
  return { pessoal: 0, profissional: 0, estudos: 0, saude: 0, financas: 0, habitos: 0, projetos: 0 };
}

export function todayDate() {
  const value = new Date();
  value.setHours(0, 0, 0, 0);
  return value;
}

export function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function levelFromXp(xp: number) {
  return Math.max(1, Math.floor(xp / 100) + 1);
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && categories.includes(value as Category);
}

export function isGoalType(value: unknown): value is GoalType {
  return typeof value === "string" && goalTypes.includes(value as GoalType);
}

export function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === "string" && difficulties.includes(value as Difficulty);
}
