# Autenticación con AWS Cognito — OIDC / Hosted UI (Etapa 2)

Estado del proyecto, decisiones y pasos pendientes para retomar la
implementación en cualquier momento.

**Método único de acceso al panel**: OAuth 2.0 / OIDC con el Hosted UI de
Cognito (código de autorización + PKCE). El formulario de usuario/contraseña
embebido y los botones de login social fueron eliminados (2026-07-09).

## Estado actual (2026-08-03)

| Pieza | Estado |
|---|---|
| Flujo OIDC en el front (`src/app/services/auth.ts`) | ✅ Redirección + PKCE + intercambio y refresh de tokens |
| Botón único de acceso en `LoginPage` | ✅ Redirige al Hosted UI; modo simulado sin env vars |
| Retorno del Hosted UI (`?code=`) en `App.tsx` | ✅ Intercambia el código y entra al panel |
| Token Bearer (ID token) en todas las peticiones | ✅ Con renovación automática |
| Logout local + Hosted UI | ✅ Requiere logout URL registrada |
| User Pool | ✅ `us-east-1_jyq6Yp72h` |
| App client **público** (sin secret, PKCE) | ✅ `20ju54ui1a5u7lvsluu29ia0u1` |
| Dominio del Hosted UI | ✅ `us-east-1jyq6yp72h` → `https://us-east-1jyq6yp72h.auth.us-east-1.amazoncognito.com` |
| Callback/logout URLs en el app client | ✅ Callback: raíz (`/`). Logout: raíz y `/logout` en dev/prod |
| **Guard JWT en el backend Go** (rutas de mutación) | ✅ `internal/auth` valida firma RS256/JWKS, exp, issuer y audiencia |
| JWT authorizer en API Gateway | ⬜ Pendiente (defensa adicional; el guard del backend ya protege) |

### App client anterior (DEPRECADO)

El app client confidencial `41nl041ggahj0of3qsh6l0kkne` (con secret) fue
reemplazado por el público `20ju54ui1a5u7lvsluu29ia0u1` (2026-08-03). En una
SPA todas las variables `VITE_*` se inyectan en el bundle y son visibles en
el navegador; exponer un client secret ahí anula su propósito. El flujo PKCE
ya provee protección equivalente para el intercambio de tokens.

## URLs registradas en Cognito (App client → Hosted UI)

- **Allowed callback URLs**:
  - `http://localhost:5173/` (desarrollo)
  - `https://aura-urrea.vercel.app/` (producción)
- **Allowed sign-out URLs**:
  - `http://localhost:5173/` y `http://localhost:5173/logout`
  - `https://aura-urrea.vercel.app/` y `https://aura-urrea.vercel.app/logout`
- **OAuth 2.0 grant types**: Authorization code grant.
- **OpenID Connect scopes**: `openid`, `email`, `phone`.

La app usa la **raíz del sitio** como ruta de redirección: al volver del
Hosted UI, `App.tsx` detecta `?code=...`, intercambia tokens y entra al panel.

## Decisiones de diseño

- **Sin SDK**: el flujo OIDC se implementa con `fetch` directo a
  `{dominio}/oauth2/authorize`, `/oauth2/token` y `/logout`. Evita sumar
  `aws-amplify`/`authlib`-equivalentes al bundle.
- **PKCE (S256)** + parámetro `state` (anti-CSRF). El challenge dinámico
  protege el intercambio de tokens sin necesidad de un secret estático.
- **App client público** (sin secret): en una SPA el código fuente y las
  variables de entorno son accesibles desde el navegador. Un secret embebido
  en el bundle no provee seguridad real. PKCE es el mecanismo recomendado por
  OAuth 2.1 y por AWS para clientes públicos.
- **ID token como Bearer**: el JWT authorizer de API Gateway (HTTP API)
  valida el claim `aud`, que en el ID token es el client id.
- **`sessionStorage`**: la sesión sobrevive recargas, no persiste al cerrar
  el navegador (menor exposición ante XSS).
- **Fallback local SOLO en desarrollo**: sin `VITE_COGNITO_DOMAIN`/
  `VITE_COGNITO_CLIENT_ID`, el acceso directo funciona únicamente en
  `pnpm dev` (`import.meta.env.DEV`); un build de producción sin Cognito
  muestra "autenticación no configurada" y no permite entrar.
- **Protección real en el servidor**: el gate del front es solo UX. El
  backend Go (`internal/auth/verifier.go`) valida el JWT en TODA mutación
  (`POST/PUT/DELETE` de `/listings`, `/users`, `/uploads`): firma RS256
  contra el JWKS del pool, expiración, issuer y audiencia (ID o access
  token). Se activa con `COGNITO_ISSUER` + `COGNITO_AUDIENCE` en el backend
  y responde `401 UNAUTHORIZED` sin token válido. Los claims validados se
  inyectan al request con la misma forma que el authorizer del Gateway, así
  el `owner_id` de las subidas sale del claim `sub` (ya no hace falta
  `ALLOW_UNAUTHENTICATED_UPLOADS`). Las lecturas GET siguen públicas.

## Variables de entorno (front)

```bash
# .env (local) o variables del proyecto en Vercel
VITE_COGNITO_DOMAIN=https://us-east-1jyq6yp72h.auth.us-east-1.amazoncognito.com
VITE_COGNITO_CLIENT_ID=20ju54ui1a5u7lvsluu29ia0u1
```

Nota: `VITE_COGNITO_REGION` y `VITE_COGNITO_USER_POOL_ID` ya no las usa el
front. El User Pool ID sí define el **issuer** del JWT authorizer:
`https://cognito-idp.us-east-1.amazonaws.com/us-east-1_jyq6Yp72h`.

## Variables de entorno (backend Go / Lambda)

```bash
COGNITO_ISSUER=https://cognito-idp.us-east-1.amazonaws.com/us-east-1_jyq6Yp72h
COGNITO_AUDIENCE=20ju54ui1a5u7lvsluu29ia0u1
```

El backend NO hace OAuth (no necesita el client secret ni redirect URL):
solo verifica los tokens que emite Cognito.

## Pasos pendientes en AWS (en orden)

1. **JWT authorizer en API Gateway (HTTP API)**:
   - Issuer: `https://cognito-idp.us-east-1.amazonaws.com/us-east-1_jyq6Yp72h`
   - Audience: `20ju54ui1a5u7lvsluu29ia0u1`
   - Adjuntarlo SOLO a rutas de mutación: `POST/PUT/DELETE /listings`,
     `PUT /users/{id}`, `POST /uploads`, `DELETE /uploads/{id}`.
   - Las lecturas públicas quedan abiertas (las usa el sitio público).
2. **Backend (Lambda)**: quitar `ALLOW_UNAUTHENTICATED_UPLOADS` de las env
   vars; el `owner_id` ya se extrae del claim `sub` del guard.
3. **Vercel**: configurar `VITE_COGNITO_DOMAIN` y `VITE_COGNITO_CLIENT_ID`
   y redeploy.

## Cómo probarlo end-to-end

1. Verifica que `VITE_COGNITO_DOMAIN` y `VITE_COGNITO_CLIENT_ID` estén
   en `.env` y reinicia `pnpm dev`.
2. Panel → botón "Ingresar al panel" → redirige al Hosted UI → credenciales
   del usuario del pool → vuelve a `http://localhost:5173/?code=...` y entra
   al panel automáticamente.
3. En Network verifica `POST {dominio}/oauth2/token` (200) y que las
   peticiones al API llevan `Authorization: Bearer <jwt>`.
4. "Cerrar sesión" debe pasar por `{dominio}/logout` con `logout_uri=/logout`
   y volver al sitio sin pantalla de "Invalid request".

## Siguientes pasos naturales (post-MVP)

- Expulsar al login cuando una mutación devuelva 401 (sesión revocada).
- Personalizar el look del Hosted UI (logo/colores de la marca).
