import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "techquiz_session";

function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Variável de ambiente JWT_SECRET não configurada.");
  }
  return new TextEncoder().encode(secret);
}

export interface SessionUser {
  id: number;
  nome: string;
  email: string;
  perfil: "jogador" | "administrador";
}

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({
    id: user.id,
    nome: user.nome,
    email: user.email,
    perfil: user.perfil,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());

  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getSession(): Promise<SessionUser | null> {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return {
      id: Number(payload.id),
      nome: String(payload.nome),
      email: String(payload.email),
      perfil: payload.perfil === "administrador" ? "administrador" : "jogador",
    };
  } catch {
    return null;
  }
}

export function clearSession() {
  cookies().delete(COOKIE_NAME);
}
