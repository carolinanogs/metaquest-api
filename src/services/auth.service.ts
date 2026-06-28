import bcrypt from "bcryptjs";
import { ApiError } from "../lib/http.js";
import { signToken } from "../lib/jwt.js";
import { prisma } from "../lib/prisma.js";
import { emptyByCategory, isValidEmail } from "../utils/metaquest.js";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
};

function serializeUser(user: AuthUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export async function registerUser(input: { name?: string; email?: string; password?: string }) {
  const name = input.name?.trim();
  const email = input.email?.trim().toLowerCase();
  const password = input.password ?? "";

  if (!name) throw new ApiError(400, "Nome é obrigatório.");
  if (!email) throw new ApiError(400, "E-mail é obrigatório.");
  if (!isValidEmail(email)) throw new ApiError(400, "Informe um e-mail válido.");
  if (password.length < 6) throw new ApiError(400, "A senha precisa ter pelo menos 6 caracteres.");

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new ApiError(409, "Já existe uma conta com esse e-mail.");

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      profile: {
        create: {
          level: 1,
          xp: 0,
          completedGoals: 0,
          streak: 0,
          bestStreak: 0,
          completedByCategory: emptyByCategory(),
        },
      },
    },
  });

  return {
    user: serializeUser(user),
    token: signToken(user.id),
  };
}

export async function loginUser(input: { email?: string; password?: string }) {
  const email = input.email?.trim().toLowerCase();
  const password = input.password ?? "";

  if (!email) throw new ApiError(400, "E-mail é obrigatório.");
  if (!password) throw new ApiError(400, "Senha é obrigatória.");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new ApiError(401, "Nenhuma conta encontrada com esse e-mail.");

  const validPassword = await bcrypt.compare(password, user.passwordHash);
  if (!validPassword) throw new ApiError(401, "Senha incorreta. Tente novamente.");

  return {
    user: serializeUser(user),
    token: signToken(user.id),
  };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, createdAt: true },
  });

  if (!user) throw new ApiError(404, "Usuário não encontrado.");
  return serializeUser(user);
}

export async function forgotPassword(emailInput?: string) {
  const email = emailInput?.trim().toLowerCase();
  if (!email) throw new ApiError(400, "E-mail é obrigatório.");

  // Recuperação simulada. Em produção, gere token temporário e envie e-mail com link seguro.
  const user = await prisma.user.findUnique({ where: { email } });
  return {
    exists: Boolean(user),
    message: user
      ? "Enviamos instruções para recuperar sua senha."
      : "Nenhuma conta encontrada com esse e-mail.",
  };
}

export async function changePassword(
  userId: string,
  input: { currentPassword?: string; newPassword?: string; confirmPassword?: string },
) {
  const currentPassword = input.currentPassword ?? "";
  const newPassword = input.newPassword ?? "";
  const confirmPassword = input.confirmPassword ?? "";

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "Usuário não encontrado.");

  const validPassword = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!validPassword) throw new ApiError(400, "A senha atual está incorreta.");
  if (newPassword.length < 6) throw new ApiError(400, "A nova senha precisa ter pelo menos 6 caracteres.");
  if (newPassword !== confirmPassword) throw new ApiError(400, "A confirmação precisa ser igual à nova senha.");

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });

  return { message: "Senha alterada com sucesso." };
}
