# Seguridad de la web · 21/12/2026

**Validación:** TypeScript correcto, ESLint sin errores (16 avisos). Build aislado correcto (32 páginas) tras faltar un archivo generado en el directorio compartido. CSP comprobada localmente en `/dashboard`, `/activity` y la raíz mapeada. Sin pruebas con cuentas reales, revisión exhaustiva de consultas o logs ni despliegue.

**Prioridad inmediata:** `lowest/.env.example` contiene patrones de tokens y webhook de Discord y URI de MongoDB con credenciales. Tratar como expuestos: revocar, rotar y sustituir por ejemplos ficticios en el bot. No se comprobó su vigencia. En archivos versionados de la web no hubo coincidencias con los patrones usados. El análisis no cubre el historial: rotar también cualquier secreto publicado previamente.

**Vercel:** configurar `LOWEST_API_URL` y `LOWEST_PRIVATE_API_URL` con origen HTTPS directo del bot. Activity (estado, control y cola) usa la misma conexión privada que el dashboard (`LOWEST_PRIVATE_API_URL` + `LOWEST_TLS_CERT`) y nunca envía el Bearer por HTTP externo. Mantener privados `DISCORD_CLIENT_SECRET`, `ADMIN_API_KEY`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` y `DASHBOARD_SESSION_SECRET` (secretos de sesión independientes de al menos 32 bytes). Configurar `DISCORD_CLIENT_ID` y el ID público de Activity. Solo IDs y URLs públicas en `NEXT_PUBLIC_*`.

**Controles verificados en código:** OAuth con `state` de 10 min, sesión cifrada de hasta 8 h, cookies HttpOnly, SameSite=Lax y Secure en producción. Logout por POST con comprobación de origen. Web y `lowest/core/dashboard.js` consultan Discord y exigen owner, Manage Guild o Administrator para los datos y cambios del servidor. El bot protege el dashboard con clave, fuera del CORS público.

**Cambios:** CSP con excepción de enmarcado para Activity y su entrada raíz, HSTS, nosniff, políticas de permisos y referencia. Control de origen y tamaño de acciones, límites por instancia, POST de Activity habilitado con JSON limitado, imágenes rasterizadas con límite durante la descarga y sin redirecciones. Aplicar límites globales en Vercel. CSP conserva scripts inline de Next.

**Dependencias:** override npm de PostCSS 8.5.35, ya fijado en pnpm. npm audit: 2 avisos altos (Zod y SDK). pnpm audit: 1 alto y 3 moderados (Zod, glob, minimatch). Planificar Zod ≥4.6.6 con SDK compatible y actualizar la cadena de Tailwind para glob ≥13.0.7 y minimatch ≥11.0.8. Sin `--force`.
