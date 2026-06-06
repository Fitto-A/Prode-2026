# Establecimiento de usuario Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agregar selección de establecimiento (Mar del Plata, Rawson, Puerto Deseado) al registro de nuevos usuarios, almacenarlo en DB y mostrarlo en el leaderboard.

**Architecture:** Campo nullable `establecimiento` en el modelo `User` de Prisma. El backend valida el valor en `/auth/magic-link` al crear usuarios nuevos. El frontend agrega chips de selección al step `name` del login y el leaderboard muestra el establecimiento reemplazando el email.

**Tech Stack:** Prisma + PostgreSQL, Express, React + TypeScript, Vitest + Supertest

---

## File Map

| Archivo | Rol |
|---|---|
| `server/prisma/schema.prisma` | Agregar campo `establecimiento String?` a `User` |
| `server/src/routes/auth.ts` | Validar y persistir `establecimiento` al crear usuario |
| `server/src/routes/leaderboard.ts` | Incluir `establecimiento` en el select y la respuesta |
| `server/tests/auth.test.ts` | Actualizar tests existentes + agregar tests de validación |
| `server/tests/leaderboard.test.ts` | Actualizar test para verificar `establecimiento` en respuesta |
| `client/src/lib/types.ts` | Agregar `establecimiento` a `LeaderboardEntry` |
| `client/src/pages/Login.tsx` | Chips de establecimiento en step `name` |
| `client/src/pages/Leaderboard.tsx` | Mostrar establecimiento, ocultar email |

---

### Task 1: Migración de base de datos

**Files:**
- Modify: `server/prisma/schema.prisma`

- [ ] **Step 1: Agregar campo al schema**

En `server/prisma/schema.prisma`, modificar el modelo `User`:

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

- [ ] **Step 2: Generar y aplicar la migración**

Desde `server/`:

```bash
npx prisma migrate dev --name add_establecimiento_to_user
```

Salida esperada:
```
✔ Generated Prisma Client
The following migration(s) have been created and applied from new schema changes:
  migrations/20260606.../migration.sql
```

- [ ] **Step 3: Verificar que los tests siguen corriendo**

Desde `server/`:

```bash
npm test
```

Los tests existentes deben seguir pasando ya que el campo es nullable.

- [ ] **Step 4: Commit**

```bash
git add server/prisma/schema.prisma server/prisma/migrations/
git commit -m "feat: add establecimiento field to User model"
```

---

### Task 2: Backend — validar y guardar establecimiento en registro

**Files:**
- Modify: `server/src/routes/auth.ts`
- Modify: `server/tests/auth.test.ts`

- [ ] **Step 1: Escribir los tests que deben fallar**

En `server/tests/auth.test.ts`, reemplazar el contenido completo con:

```typescript
import { describe, it, expect, vi, beforeAll } from 'vitest'
import request from 'supertest'
import { app } from '../src/app'
import { prisma } from '../src/lib/prisma'

vi.mock('../src/services/mailer', () => ({
  sendMagicLink: vi.fn().mockResolvedValue(undefined),
}))

describe('POST /auth/magic-link', () => {
  it('returns 400 if email is missing', async () => {
    const res = await request(app).post('/auth/magic-link').send({})
    expect(res.status).toBe(400)
  })

  it('returns 403 if domain is not allowed', async () => {
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'user@gmail.com', name: 'Test', establecimiento: 'Rawson' })
    expect(res.status).toBe(403)
  })

  it('creates user with establecimiento and returns ok', async () => {
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'ana@grupoveraz.com.ar', name: 'Ana García', establecimiento: 'Mar del Plata' })

    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)

    const user = await prisma.user.findUnique({ where: { email: 'ana@grupoveraz.com.ar' } })
    expect(user).not.toBeNull()
    expect(user!.name).toBe('Ana García')
    expect(user!.establecimiento).toBe('Mar del Plata')

    const token = await prisma.magicToken.findFirst({ where: { email: 'ana@grupoveraz.com.ar' } })
    expect(token).not.toBeNull()
    expect(token!.used).toBe(false)
  })

  it('does not duplicate user on second request', async () => {
    await request(app)
      .post('/auth/magic-link')
      .send({ email: 'ana@grupoveraz.com.ar', name: 'Ana García', establecimiento: 'Rawson' })
    await request(app)
      .post('/auth/magic-link')
      .send({ email: 'ana@grupoveraz.com.ar', name: 'Ana García', establecimiento: 'Rawson' })

    const count = await prisma.user.count({ where: { email: 'ana@grupoveraz.com.ar' } })
    expect(count).toBe(1)
  })
})

describe('POST /auth/magic-link — smart registration', () => {
  it('returns requiresName:true for unknown email without name', async () => {
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'nuevo@grupoveraz.com.ar' })
    expect(res.status).toBe(200)
    expect(res.body.requiresName).toBe(true)
    expect(res.body.ok).toBe(false)
  })

  it('returns 400 if establecimiento is missing for new user', async () => {
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'nuevo@grupoveraz.com.ar', name: 'Juan Pérez' })
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/establecimiento/i)
  })

  it('returns 400 if establecimiento is invalid for new user', async () => {
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'nuevo@grupoveraz.com.ar', name: 'Juan Pérez', establecimiento: 'Buenos Aires' })
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/establecimiento/i)
  })

  it('creates user and sends link when name and establecimiento provided', async () => {
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'nuevo2@grupoveraz.com.ar', name: 'Juan Pérez', establecimiento: 'Puerto Deseado' })
    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)
    expect(res.body.requiresName).toBeUndefined()
  })

  it('sends link without name or establecimiento for existing user', async () => {
    await prisma.user.create({ data: { email: 'existente@grupoveraz.com.ar', name: 'Ana García' } })
    const res = await request(app)
      .post('/auth/magic-link')
      .send({ email: 'existente@grupoveraz.com.ar' })
    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)
    expect(res.body.requiresName).toBeUndefined()
  })
})

describe('GET /auth/verify', () => {
  it('redirects to login with error=expired for unknown token', async () => {
    const res = await request(app).get('/auth/verify?token=nonexistent')
    expect(res.status).toBe(302)
    expect(res.headers.location).toContain('error=expired')
  })

  it('sets cookie and redirects to /predictions for valid token', async () => {
    await prisma.user.create({ data: { email: 'test@grupoveraz.com.ar', name: 'Test' } })
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)
    await prisma.magicToken.create({
      data: { email: 'test@grupoveraz.com.ar', token: 'valid-token-123', expiresAt },
    })

    const res = await request(app).get('/auth/verify?token=valid-token-123')
    expect(res.status).toBe(302)
    expect(res.headers.location).toContain('/predictions')
    expect(res.headers['set-cookie']).toBeDefined()

    const usedToken = await prisma.magicToken.findUnique({ where: { token: 'valid-token-123' } })
    expect(usedToken!.used).toBe(true)
  })
})
```

- [ ] **Step 2: Correr los tests y verificar que los nuevos fallan**

```bash
npm test -- auth
```

Los tests de "returns 400 if establecimiento is missing" y "returns 400 if establecimiento is invalid" deben FALLAR. El resto debe pasar.

- [ ] **Step 3: Implementar la validación en el route**

Reemplazar el contenido de `server/src/routes/auth.ts`:

```typescript
import { Router } from 'express'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { prisma } from '../lib/prisma'
import { sendMagicLink } from '../services/mailer'

export const authRouter = Router()

const getAllowedDomains = () =>
  (process.env.ALLOWED_DOMAINS ?? 'grupoveraz.com.ar').split(',').map(d => d.trim())

const ESTABLECIMIENTOS = ['Mar del Plata', 'Rawson', 'Puerto Deseado']

authRouter.post('/magic-link', async (req, res, next) => {
  try {
    const { email, name, establecimiento } = req.body

    if (!email || typeof email !== 'string') {
      res.status(400).json({ error: 'Email requerido' })
      return
    }

    const domain = email.split('@')[1]
    if (!getAllowedDomains().includes(domain)) {
      res.status(403).json({ error: 'Dominio no permitido' })
      return
    }

    const existingUser = await prisma.user.findUnique({ where: { email } })

    if (!existingUser) {
      const trimmedName = name?.trim()
      if (!trimmedName) {
        res.json({ ok: false, requiresName: true })
        return
      }
      if (!establecimiento || !ESTABLECIMIENTOS.includes(establecimiento)) {
        res.status(400).json({ error: 'Establecimiento inválido' })
        return
      }
      await prisma.user.create({ data: { email, name: trimmedName, establecimiento } })
    }

    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)
    await prisma.magicToken.create({ data: { email, token, expiresAt } })

    await sendMagicLink(email, token)

    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

authRouter.get('/verify', async (req, res, next) => {
  try {
    const { token } = req.query

    if (!token || typeof token !== 'string') {
      res.redirect(`${process.env.FRONTEND_URL}/login?error=invalid`)
      return
    }

    const magicToken = await prisma.magicToken.findUnique({ where: { token } })

    if (!magicToken || magicToken.used || magicToken.expiresAt < new Date()) {
      res.redirect(`${process.env.FRONTEND_URL}/login?error=expired`)
      return
    }

    await prisma.magicToken.update({ where: { token }, data: { used: true } })

    const user = await prisma.user.findUnique({ where: { email: magicToken.email } })
    if (!user) {
      res.redirect(`${process.env.FRONTEND_URL}/login?error=invalid`)
      return
    }

    const jwtToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: '30d' }
    )

    res.cookie('token', jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    })

    res.redirect(`${process.env.FRONTEND_URL}/predictions`)
  } catch (err) {
    next(err)
  }
})

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('token')
  res.json({ ok: true })
})
```

- [ ] **Step 4: Correr los tests y verificar que todos pasan**

```bash
npm test -- auth
```

Salida esperada: todos los tests en PASS.

- [ ] **Step 5: Commit**

```bash
git add server/src/routes/auth.ts server/tests/auth.test.ts
git commit -m "feat: validate and persist establecimiento on user registration"
```

---

### Task 3: Backend — incluir establecimiento en leaderboard

**Files:**
- Modify: `server/src/routes/leaderboard.ts`
- Modify: `server/tests/leaderboard.test.ts`

- [ ] **Step 1: Escribir el test que debe fallar**

En `server/tests/leaderboard.test.ts`, agregar dentro del `describe('GET /leaderboard')` el siguiente test luego del test existente:

```typescript
it('includes establecimiento in each entry', async () => {
  // userId viene del beforeEach del describe
  await prisma.user.update({
    where: { id: userId },
    data: { establecimiento: 'Rawson' },
  })

  const res = await request(app)
    .get('/leaderboard')
    .set('Cookie', makeAuthCookie(userId))

  expect(res.status).toBe(200)
  expect(res.body[0].establecimiento).toBe('Rawson')
})
```

- [ ] **Step 2: Correr el test y verificar que falla**

```bash
npm test -- leaderboard
```

El nuevo test debe FALLAR con `undefined` para `establecimiento`.

- [ ] **Step 3: Actualizar el route**

Reemplazar el contenido de `server/src/routes/leaderboard.ts`:

```typescript
import { Router } from 'express'
import { prisma } from '../lib/prisma'
import { requireAuth } from '../middleware/auth'

export const leaderboardRouter = Router()

leaderboardRouter.get('/', requireAuth, async (_req, res, next) => {
  try {
    const grouped = await prisma.prediction.groupBy({
      by: ['userId'],
      _sum: { points: true },
      _count: { id: true },
    })

    const userIds = grouped.map(r => r.userId)
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, email: true, establecimiento: true },
    })

    const userMap = Object.fromEntries(users.map(u => [u.id, u]))

    const leaderboard = grouped
      .map(r => ({
        userId: r.userId,
        name: userMap[r.userId]?.name ?? '',
        email: userMap[r.userId]?.email ?? '',
        establecimiento: userMap[r.userId]?.establecimiento ?? null,
        totalPoints: r._sum.points ?? 0,
        predictedCount: r._count.id,
      }))
      .sort((a, b) => b.totalPoints - a.totalPoints)

    res.json(leaderboard)
  } catch (err) {
    next(err)
  }
})
```

- [ ] **Step 4: Correr todos los tests del servidor**

```bash
npm test
```

Salida esperada: todos los tests en PASS.

- [ ] **Step 5: Commit**

```bash
git add server/src/routes/leaderboard.ts server/tests/leaderboard.test.ts
git commit -m "feat: include establecimiento in leaderboard response"
```

---

### Task 4: Frontend — tipos y UI del leaderboard

**Files:**
- Modify: `client/src/lib/types.ts`
- Modify: `client/src/pages/Leaderboard.tsx`

- [ ] **Step 1: Agregar establecimiento al tipo LeaderboardEntry**

En `client/src/lib/types.ts`, modificar la interfaz `LeaderboardEntry`:

```typescript
export interface LeaderboardEntry {
  userId: string
  name: string
  email: string
  establecimiento: string | null
  totalPoints: number
  predictedCount: number
}
```

- [ ] **Step 2: Mostrar establecimiento en el leaderboard**

En `client/src/pages/Leaderboard.tsx`, reemplazar la celda del participante (las líneas que muestran `entry.name` y `entry.email`):

Antes:
```tsx
<div>
  <div className="text-sm font-medium flex items-center gap-2">
    {entry.name}
    {isMe && (
      <span className="text-[10px] bg-accent/15 text-accent px-2 py-0.5 rounded-full font-semibold">
        Vos
      </span>
    )}
  </div>
  <div className="text-xs text-muted">{entry.email}</div>
</div>
```

Después:
```tsx
<div>
  <div className="text-sm font-medium flex items-center gap-2">
    {entry.name}
    {isMe && (
      <span className="text-[10px] bg-accent/15 text-accent px-2 py-0.5 rounded-full font-semibold">
        Vos
      </span>
    )}
  </div>
  {entry.establecimiento && (
    <div className="text-xs text-muted">{entry.establecimiento}</div>
  )}
</div>
```

- [ ] **Step 3: Verificar que TypeScript compila sin errores**

Desde `client/`:

```bash
npx tsc --noEmit
```

Salida esperada: sin errores.

- [ ] **Step 4: Commit**

```bash
git add client/src/lib/types.ts client/src/pages/Leaderboard.tsx
git commit -m "feat: show establecimiento in leaderboard, remove email"
```

---

### Task 5: Frontend — selector de establecimiento en el login

**Files:**
- Modify: `client/src/pages/Login.tsx`

- [ ] **Step 1: Implementar el step name con chips de establecimiento**

Reemplazar el contenido completo de `client/src/pages/Login.tsx`:

```tsx
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import logoUrl from '../../assets/LogoVeraz_Negativo.png';

type Step = 'email' | 'name' | 'sent';

const ESTABLECIMIENTOS = ['Mar del Plata', 'Rawson', 'Puerto Deseado'];

export function Login() {
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [establecimiento, setEstablecimiento] = useState('');
    const [step, setStep] = useState<Step>('email');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [searchParams] = useSearchParams();

    const urlError = searchParams.get('error');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const body =
                step === 'name'
                    ? { email, name, establecimiento }
                    : { email };
            const data = await api.post<{ ok: boolean; requiresName?: boolean }>('/auth/magic-link', body);
            if (data.requiresName) {
                setStep('name');
            } else {
                setStep('sent');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al enviar el link');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            className="min-h-screen bg-bg flex items-center justify-center p-6"
            style={{
                background: 'radial-gradient(ellipse at 50% 0%, rgba(27,154,170,0.12) 0%, transparent 60%), #1F1D29',
            }}
        >
            <div className="w-full max-w-sm bg-bg-surface border border-border rounded-2xl p-8 text-center">
                <div className="flex items-center justify-center gap-3 mb-8">
                    <span className="text-5xl">🏆</span>
                    <div className="text-left">
                        <h1 className="font-display text-4xl font-black tracking-wide leading-none text-danger-400">
                            PRODE 2026
                        </h1>
                        <p className="text-muted text-sm mt-1">Mundial de Fútbol · Grupo Veraz</p>
                    </div>
                </div>

                {urlError === 'expired' && (
                    <div className="bg-danger/10 border border-danger/30 text-red-300 text-sm rounded-lg p-3 mb-4">
                        El link expiró o ya fue usado. Pedí uno nuevo.
                    </div>
                )}

                {step === 'sent' ? (
                    <div className="space-y-3">
                        <div className="text-4xl">📬</div>
                        <p className="font-semibold">¡Revisá tu casilla!</p>
                        <p className="text-muted text-sm">
                            Enviamos un link a <strong>{email}</strong>.<br />
                            Expira en 15 minutos.
                        </p>
                        <button
                            onClick={() => {
                                setStep('email');
                                setName('');
                                setEstablecimiento('');
                            }}
                            className="text-accent text-sm mt-4"
                        >
                            Enviar de nuevo
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-3 text-left">
                        {step === 'name' && (
                            <div className="space-y-4">
                                <p className="text-sm text-center mb-3">
                                    Primera vez en el prode. ¿Cuál es tu nombre?
                                </p>
                                <input
                                    type="text"
                                    placeholder="Tu nombre completo"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    autoFocus
                                    className="w-full bg-bg-surface2 border border-border rounded-lg px-4 py-3 text-sm outline-none focus:border-accent transition-colors placeholder:text-muted"
                                />
                                <div className="space-y-2">
                                    <p className="text-xs text-muted text-center uppercase tracking-widest">
                                        ¿De qué establecimiento sos?
                                    </p>
                                    <div className="flex flex-wrap gap-2 justify-center">
                                        {ESTABLECIMIENTOS.map((est) => (
                                            <button
                                                key={est}
                                                type="button"
                                                onClick={() => setEstablecimiento(est)}
                                                className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                                                    establecimiento === est
                                                        ? 'bg-accent border-accent text-white'
                                                        : 'border-border text-muted hover:border-accent/40'
                                                }`}
                                            >
                                                {est}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        <input
                            type="email"
                            placeholder="tu@grupoveraz.com.ar"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            readOnly={step === 'name'}
                            className={`w-full bg-bg-surface2 border border-border rounded-lg px-4 py-3 text-sm outline-none focus:border-accent transition-colors placeholder:text-muted ${step === 'name' ? 'opacity-60 cursor-default' : ''}`}
                        />

                        {error && <p className="text-red-400 text-xs">{error}</p>}

                        <button
                            type="submit"
                            disabled={
                                loading ||
                                !email ||
                                (step === 'name' && (!name.trim() || !establecimiento))
                            }
                            className="w-full bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-3 transition-colors text-sm"
                        >
                            {loading
                                ? 'Enviando...'
                                : step === 'name'
                                  ? '⚡ Confirmar y entrar'
                                  : '⚡ Ingresar al Prode'}
                        </button>

                        {step === 'name' && (
                            <button
                                type="button"
                                onClick={() => {
                                    setStep('email');
                                    setName('');
                                    setEstablecimiento('');
                                    setError('');
                                }}
                                className="w-full text-accent text-sm"
                            >
                                Cambiar email
                            </button>
                        )}
                    </form>
                )}

                <div className="mt-8 py-6 border-y border-border text-left">
                    <p className="text-xs uppercase tracking-widest mb-3 font-semibold">Sistema de puntos</p>
                    <div className="space-y-1 text-xs text-muted">
                        <div className="flex justify-between">
                            <span>⭐ Resultado exacto</span>
                            <span className="text-accent font-bold">5 pts</span>
                        </div>
                        <div className="flex justify-between">
                            <span>✅ Ganador/empate correcto</span>
                            <span className="text-gold font-bold">2 pts</span>
                        </div>
                        <div className="flex justify-between">
                            <span>🎯 Goles exactos (local o visit.)</span>
                            <span className="text-orange font-bold">1 pt</span>
                        </div>
                    </div>
                </div>
                <img src={logoUrl} alt="Grupo Veraz" className="h-10 mx-auto mt-6 object-contain opacity-70" />
            </div>
        </div>
    );
}
```

- [ ] **Step 2: Verificar que TypeScript compila sin errores**

Desde `client/`:

```bash
npx tsc --noEmit
```

Salida esperada: sin errores.

- [ ] **Step 3: Correr los tests del servidor para verificar no hay regresiones**

Desde `server/`:

```bash
npm test
```

Salida esperada: todos los tests en PASS.

- [ ] **Step 4: Commit**

```bash
git add client/src/pages/Login.tsx
git commit -m "feat: add establecimiento chip selector to registration step"
```
