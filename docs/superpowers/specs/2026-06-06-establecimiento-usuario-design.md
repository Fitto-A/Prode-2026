# Establecimiento de usuario en el registro

**Fecha:** 2026-06-06
**Estado:** Aprobado

## Resumen

Al registrarse por primera vez, el usuario debe seleccionar su establecimiento (Mar del Plata, Rawson o Puerto Deseado) junto con su nombre. El establecimiento queda guardado en su perfil y se muestra en el leaderboard bajo el nombre.

## Valores válidos

- `"Mar del Plata"`
- `"Rawson"`
- `"Puerto Deseado"`

## 1. Capa de datos

### Prisma schema

Se agrega el campo `establecimiento String?` al modelo `User`. Es nullable para que los usuarios ya existentes no queden bloqueados.

```prisma
model User {
  id              String       @id @default(cuid())
  email           String       @unique
  name            String
  establecimiento String?
  createdAt       DateTime     @default(now())
  predictions     Prediction[]
}
```

Se genera una migración: `add_establecimiento_to_user`.

## 2. Backend

### `POST /auth/magic-link`

- Cuando el usuario es nuevo y el servidor responde `requiresName: true`, el cliente debe enviar `name` **y** `establecimiento` en el segundo request.
- El servidor valida que `establecimiento` sea uno de los 3 valores permitidos. Si no lo es, responde `400`.
- Se guarda en `prisma.user.create({ data: { email, name, establecimiento } })`.
- No hay cambios para usuarios ya existentes.

### `GET /leaderboard`

- Se agrega `establecimiento` al `select` de `prisma.user.findMany`.
- Se incluye `establecimiento` en cada entrada del array de respuesta.

## 3. Frontend

### `Login.tsx`

El step `name` (registro de nuevo usuario) se amplía con un selector de establecimiento:

- Se agrega estado local `establecimiento: string` (vacío por defecto).
- Debajo del input de nombre se muestra el label "¿De qué establecimiento sos?" y 3 botones chip (uno por establecimiento).
- El chip seleccionado se resalta con color `accent`.
- El botón "Confirmar y entrar" queda deshabilitado si `name` está vacío **o** `establecimiento` está vacío.
- En `handleSubmit`, el body del segundo POST incluye `{ email, name, establecimiento }`.

### `types.ts`

Se agrega `establecimiento: string | null` a `LeaderboardEntry`.

### `Leaderboard.tsx`

Cada fila del ranking muestra:

```
Nombre  [Vos]
Establecimiento  ← texto muted pequeño, reemplaza al email
```

El email se elimina del display público.

## Cambios por archivo

| Archivo | Cambio |
|---|---|
| `server/prisma/schema.prisma` | Campo `establecimiento String?` en `User` |
| `server/prisma/migrations/...` | Nueva migración |
| `server/src/routes/auth.ts` | Validar y guardar `establecimiento` al crear usuario |
| `server/src/routes/leaderboard.ts` | Incluir `establecimiento` en select y respuesta |
| `client/src/lib/types.ts` | `establecimiento` en `LeaderboardEntry` |
| `client/src/pages/Login.tsx` | Chip selector en step `name`, enviar en POST |
| `client/src/pages/Leaderboard.tsx` | Mostrar establecimiento, ocultar email |

## Fuera de scope

- Edición del establecimiento post-registro.
- Filtrar el leaderboard por establecimiento.
- Usuarios existentes sin establecimiento (se muestra vacío o nada).
