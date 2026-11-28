# PICKANDGO · Guía definitiva para publicar GRATIS y PARA SIEMPRE en Netlify

Resultado: un link fijo como **https://pickandgosantafe.netlify.app** (y si querés, tu dominio propio),
con todos los datos guardados en PostgreSQL gratuito (Neon). Ambos servicios son gratis y no vencen.

Tiempo total: 15–20 minutos. Hacelo en orden.

---

## PASO 1 · Base de datos gratis en Neon (ya la tenés creada)

1. Entrá a https://console.neon.tech → proyecto **pickandgo**.
2. Si en algún momento la URL quedó expuesta (por ejemplo en GitHub), reseteá la clave:
   menú izquierdo **Roles** → fila `neondb_owner` → ⋮ → **Reset password**.
3. Botón verde **Connect** (arriba a la izquierda) → activá **Connection pooling** →
   tocá el ojito para mostrar la contraseña → copiá la URL completa.
   Tiene que verse así y terminar en `?sslmode=require`:
   `postgresql://neondb_owner:npg_xxxx@ep-xxxx-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require`
4. Guardala en un bloc de notas EN TU PC. Nunca la subas a GitHub.

---

## PASO 2 · Código en GitHub

El repositorio debe mostrar en su pantalla principal:
- carpeta **src**
- carpeta **public**
- archivos sueltos: **package.json**, **package-lock.json**, **netlify.toml**, next.config.ts,
  tsconfig.json, postcss.config.mjs, eslint.config.mjs, drizzle.config.json, .gitignore, .nvmrc

NO deben estar: `node_modules`, `.env`, archivos `.rar`/`.zip`, ni ningún `.txt` con contraseñas.

### Forma más fácil y sin errores: GitHub Desktop
1. Descargá e instalá https://desktop.github.com → iniciá sesión con tu cuenta.
2. **File → Add local repository → Choose…** → elegí la carpeta del proyecto (descomprimida, sin node_modules).
3. Si dice que no es un repositorio, tocá **create a repository** → **Create Repository**.
4. Abajo a la izquierda escribí `PickandGo` en Summary → **Commit to main**.
5. Botón **Publish repository** → nombre `pickandgo` → **Publish Repository**.

### Alternativa en el navegador (arrastrar, NO el botón "choose your files")
Abrí el repo vacío → **uploading an existing file** → arrastrá con el mouse la carpeta **src**
desde el Explorador de Windows a la zona punteada → Commit. Repetí con **public** y luego con
los archivos sueltos. (El botón "choose your files" no permite carpetas; arrastrar sí.)

---

## PASO 3 · Publicar en Netlify

1. https://app.netlify.com → iniciá sesión con GitHub.
2. **Add new project → Import an existing project → GitHub** → elegí el repo **pickandgo**.
3. En la pantalla "How should pickandgo be built?":
   - NO uses "Set up with an agent".
   - Tocá **Configure manually** y completá:
     - **Build command:** `npm run build`
     - **Publish directory:** `.next`
     - **Base directory:** vacío
   (Si Netlify ya detectó Next.js solo, estos campos vienen cargados: dejalos.)
4. En **Address** tocá **Change** y poné `pickandgosantafe` (si está ocupado: `pickandgo-santafe`).
5. En **KEYS AND SECRETS → Add a key**, cargá estas variables (nombre EXACTO en mayúsculas):

   | Key                  | Value                                                    |
   |----------------------|----------------------------------------------------------|
   | DATABASE_URL         | la URL de Neon del Paso 1                                |
   | ADMIN_PASSWORD       | tu clave nueva para entrar a Administración              |
   | SESSION_SECRET       | un texto largo al azar (40 letras y números)             |
   | ADMIN_ALLOWED_EMAIL  | tu Gmail autorizado                                      |
   | NEXT_PUBLIC_SITE_URL | https://pickandgosantafe.netlify.app (la que elegiste)   |

6. Tocá **Deploy**. Esperá 2–4 minutos hasta ver **Published** en verde.
7. Abrí tu link. La app crea sola todas las tablas en la primera visita.

### Si te olvidaste alguna variable
La página te lo va a mostrar con un checklist (❌ = falta). Cargala en
**Site configuration → Environment variables** y luego **Deploys → Trigger deploy → Deploy site**.
También podés verificar en: `https://TU-SITIO.netlify.app/api/setup`

---

## PASO 4 · Traer tus datos actuales

1. Versión vieja: **Administración → Respaldo → Exportar respaldo JSON**.
2. Versión nueva en Netlify: **Acceso privado** (tu Gmail + la clave de ADMIN_PASSWORD) →
   **Respaldo → Importar respaldo JSON**.

---

## PASO 5 (opcional) · Dominio propio

Netlify → **Domain management → Add a domain** → seguí las instrucciones de DNS.
HTTPS automático y gratis.

---

## Problemas frecuentes

| Síntoma | Solución |
|---|---|
| Deploy en rojo "Failed" | Deploys → último deploy → Deploy log → leé la línea roja. Casi siempre falta `package.json`/`netlify.toml` en la raíz del repo o falta DATABASE_URL. |
| "Falta un paso en Netlify" al abrir la página | Falta DATABASE_URL. Cargala y hacé Trigger deploy. |
| "No se pudo leer la base de datos" | La URL de Neon está mal copiada o sin `?sslmode=require`. |
| No entra al panel privado | Estás usando la clave vieja. La nueva es la de ADMIN_PASSWORD. |
| Netlify dice "couldn't find a framework" | `package.json` no está en la raíz del repositorio. Subilo. |

## Límites gratuitos (sobran para PickandGo)
- Netlify Free: 300 créditos/mes, 100 GB de transferencia, funciones serverless, dominio propio.
- Neon Free: 0,5 GB, se "duerme" sin uso y despierta solo en ~1 segundo.
