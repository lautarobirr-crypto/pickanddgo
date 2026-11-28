import { DATABASE_CONFIGURED, DATABASE_MISSING_MESSAGE, getActiveDb } from "@/db";
import { sql } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

/**
 * Diagnóstico público (sin datos sensibles) para verificar que el despliegue en Netlify quedó bien.
 * No revela valores de variables: solo si existen o no.
 */
export async function GET() {
  const checks = {
    DATABASE_URL: DATABASE_CONFIGURED,
    ADMIN_PASSWORD: Boolean(process.env.ADMIN_PASSWORD?.trim()),
    SESSION_SECRET: Boolean(process.env.SESSION_SECRET?.trim()),
    ADMIN_ALLOWED_EMAIL: Boolean(process.env.ADMIN_ALLOWED_EMAIL?.trim()),
    NEXT_PUBLIC_SITE_URL: Boolean(process.env.NEXT_PUBLIC_SITE_URL?.trim()),
  };

  let databaseReachable = false;
  let databaseError: string | null = null;
  if (DATABASE_CONFIGURED) {
    try {
      const { activeDb } = await getActiveDb();
      await activeDb.execute(sql`select 1`);
      databaseReachable = true;
    } catch (error) {
      databaseError = error instanceof Error ? error.message : "No se pudo conectar a la base de datos.";
    }
  } else {
    databaseError = DATABASE_MISSING_MESSAGE;
  }

  // Solo la base de datos es bloqueante. Las demás tienen valores por defecto (recomendamos definirlas en producción).
  const recommended = ["ADMIN_PASSWORD", "SESSION_SECRET", "ADMIN_ALLOWED_EMAIL"] as const;
  const missingRequired = DATABASE_CONFIGURED ? [] : ["DATABASE_URL"];
  const missingRecommended = recommended.filter((key) => !checks[key]);
  const ready = databaseReachable && missingRequired.length === 0;

  return Response.json(
    {
      ready,
      platform: process.env.NETLIFY ? "netlify" : process.env.VERCEL ? "vercel" : "server",
      checks,
      databaseReachable,
      databaseError,
      missingRequired,
      missingRecommended,
      hints: {
        DATABASE_URL: "URL de Neon (Connect → Pooled connection). Debe terminar en ?sslmode=require.",
        ADMIN_PASSWORD: "Clave de verificación para entrar a Administración.",
        SESSION_SECRET: "Texto largo aleatorio (40+ caracteres) que firma las sesiones.",
        ADMIN_ALLOWED_EMAIL: "Único Gmail autorizado para administrar.",
        NEXT_PUBLIC_SITE_URL: "Opcional: https://tu-sitio.netlify.app",
      },
    },
    { status: ready ? 200 : 503, headers: noStore },
  );
}
