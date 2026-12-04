import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error("Variável de ambiente DATABASE_URL não configurada.");
}

export const sql = neon(process.env.DATABASE_URL);
