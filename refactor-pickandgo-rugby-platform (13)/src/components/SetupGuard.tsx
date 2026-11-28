"use client";

import { useEffect, useState } from "react";

interface SetupStatus {
  ready: boolean;
  platform: string;
  checks: Record<string, boolean>;
  databaseReachable: boolean;
  databaseError: string | null;
  missingRequired: string[];
  hints: Record<string, string>;
}

const LABELS: Record<string, string> = {
  DATABASE_URL: "Base de datos (DATABASE_URL)",
  ADMIN_PASSWORD: "Clave de administración (ADMIN_PASSWORD)",
  SESSION_SECRET: "Firma de sesiones (SESSION_SECRET)",
  ADMIN_ALLOWED_EMAIL: "Gmail autorizado (ADMIN_ALLOWED_EMAIL)",
  NEXT_PUBLIC_SITE_URL: "URL pública del sitio (opcional)",
};

/**
 * Si el despliegue todavía no tiene la base de datos configurada, muestra una guía clara
 * en lugar de una página en blanco. Cuando todo está listo, no renderiza nada.
 */
export default function SetupGuard({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<SetupStatus | null | "error">(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => { if (!cancelled) setStatus((s) => (s === null ? "error" : s)); }, 9000);
    fetch("/api/setup", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as SetupStatus;
        if (!cancelled) setStatus(data);
      })
      .catch(() => { if (!cancelled) setStatus("error"); })
      .finally(() => clearTimeout(timer));
    return () => { cancelled = true; clearTimeout(timer); };
  }, []);

  // Mientras verifica, o si la verificación falla por red, dejamos pasar a la app (tiene su propio modo recuperación).
  if (status === null || status === "error" || status.ready) return <>{children}</>;

  // Base configurada (aunque esté momentáneamente inaccesible): la app maneja eso con su modo recuperación.
  // Solo bloqueamos cuando directamente NO existe DATABASE_URL.
  if (status.checks.DATABASE_URL) return <>{children}</>;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #071a36, #102b52)",
        color: "#ffffff",
        padding: "40px 20px",
        fontFamily: '"Plus Jakarta Sans", Inter, Arial, sans-serif',
      }}
    >
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
          <div style={{ width: 60, height: 60, background: "#fff", borderRadius: 14, border: "2px solid #d6ad48", display: "grid", placeItems: "center", padding: 6 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/pickandgo-logo.png" alt="PickandGo" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>
          <div>
            <div style={{ fontFamily: '"Oswald", "Arial Narrow", sans-serif', fontSize: 28, letterSpacing: ".08em", fontWeight: 700 }}>PICKANDGO</div>
            <div style={{ color: "#aebdd2", fontSize: 11, letterSpacing: ".16em" }}>CONFIGURACIÓN DEL SITIO</div>
          </div>
        </div>

        <h1 style={{ fontFamily: '"Oswald", "Arial Narrow", sans-serif', fontSize: 36, lineHeight: 1.05, margin: "0 0 10px", textTransform: "uppercase" }}>
          ¡Ya casi! Falta un paso en Netlify
        </h1>
        <p style={{ color: "#d7e1ee", lineHeight: 1.6, marginBottom: 20 }}>
          La página se publicó correctamente, pero todavía no puede guardar datos porque faltan variables de entorno.
          Completalas y volvé a desplegar. Nada se perdió.
        </p>

        <div style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(214,173,72,.35)", borderRadius: 14, padding: 18, marginBottom: 14 }}>
          <div style={{ fontFamily: '"Oswald", sans-serif', color: "#d6ad48", fontSize: 18, marginBottom: 10, textTransform: "uppercase" }}>Estado de las variables</div>
          {Object.keys(LABELS).map((key) => {
            const ok = status.checks[key];
            const optional = key === "NEXT_PUBLIC_SITE_URL";
            return (
              <div key={key} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
                <span style={{ fontSize: 18, lineHeight: 1 }}>{ok ? "✅" : optional ? "⚪" : "❌"}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{LABELS[key]}</div>
                  {!ok ? <div style={{ color: "#aebdd2", fontSize: 12, marginTop: 2 }}>{status.hints[key]}</div> : null}
                </div>
              </div>
            );
          })}
          {status.databaseError ? (
            <div style={{ marginTop: 12, background: "rgba(154,46,46,.25)", border: "1px solid rgba(255,120,120,.4)", borderRadius: 10, padding: 12, fontSize: 13, lineHeight: 1.5 }}>
              <strong>Base de datos:</strong> {status.databaseError}
            </div>
          ) : null}
        </div>

        <div style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(214,173,72,.35)", borderRadius: 14, padding: 18 }}>
          <div style={{ fontFamily: '"Oswald", sans-serif', color: "#d6ad48", fontSize: 18, marginBottom: 10, textTransform: "uppercase" }}>Cómo completarlo (3 minutos)</div>
          <ol style={{ margin: 0, paddingLeft: 20, color: "#e8edf5", fontSize: 14, lineHeight: 1.7 }}>
            <li>En Netlify abrí tu sitio → <strong>Site configuration</strong> → <strong>Environment variables</strong>.</li>
            <li>Tocá <strong>Add a variable</strong> y cargá cada una de las marcadas con ❌ (el nombre va en MAYÚSCULAS, exacto).</li>
            <li>Para <strong>DATABASE_URL</strong>: en <strong>console.neon.tech</strong> → botón verde <strong>Connect</strong> → activá <em>Connection pooling</em> → mostrá la contraseña → copiá la URL completa.</li>
            <li>Volvé a Netlify → <strong>Deploys</strong> → <strong>Trigger deploy</strong> → <strong>Deploy site</strong>. Esperá 2 minutos y recargá esta página.</li>
          </ol>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ marginTop: 16, background: "#d6ad48", color: "#071a36", border: 0, padding: "12px 22px", borderRadius: 10, fontWeight: 800, cursor: "pointer" }}
          >
            Ya lo configuré, volver a verificar
          </button>
        </div>

        <p style={{ color: "#8fa2bd", fontSize: 12, marginTop: 24, textAlign: "center" }}>
          Diagnóstico técnico en <code>/api/setup</code> · PICKANDGO · @pickandgosantafe
        </p>
      </div>
    </main>
  );
}
