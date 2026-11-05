// @vitest-environment node
/**
 * D-265: el registro del comprador en el SERVIDOR (`registerBuyer`), sin base ni navegador.
 *
 *   · El correo es obligatorio: sin él no se llama a Auth.
 *   · Se compara normalizado —espacios fuera y en minúsculas—, sin inventar
 *     equivalencias de alias, puntos ni proveedores.
 *   · Un correo que ya existe no crea nada ni se vincula: la respuesta es la de
 *     siempre (BR-Y03).
 *   · Dos registros a la vez: Auth deja entrar a uno y al otro le responde 500;
 *     un único reintento lo convierte en la respuesta de siempre.
 *
 * Con Auth y la base de verdad: `tests/e2e/portal-comprador-registro.spec.ts` y
 * `tests/db/buyer-portal.test.ts` (BY-41, BY-42).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const createUser = vi.fn()
const rpc = vi.fn()
const deleteUser = vi.fn()
const resend = vi.fn()

vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => ({ auth: { admin: { createUser, deleteUser } }, rpc }),
}))
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { resend } }),
}))
vi.mock('@/lib/buyer-portal', () => ({ buyerPortalEnabled: () => true }))
vi.mock('@/lib/site-url', () => ({ siteUrl: () => 'http://localhost:3000' }))
vi.mock('next/navigation', () => ({
  redirect: vi.fn((to: string) => {
    throw new Error(`REDIRECT:${to}`)
  }),
}))

import { registerBuyer } from '@/features/buyers/auth-actions'

const AUTH_ID = '11111111-2222-4333-8444-555555555555'
let seq = 0

/** Un registro válido; cada prueba usa su propio correo, por el límite de intentos. */
function datos(overrides: Record<string, unknown> = {}) {
  seq += 1
  return {
    fullName: 'Ana Torres',
    email: `ana-${seq}@correo.test`,
    country: 'CO',
    phone: `300 123 45${String(seq).padStart(2, '0')}`,
    password: 'ClaveSegura2026',
    confirmPassword: 'ClaveSegura2026',
    acceptTerms: true,
    acceptPrivacy: true,
    marketing: false,
    ...overrides,
  }
}

const ok = { data: { user: { id: AUTH_ID } }, error: null }
const exists = { data: { user: null }, error: { code: 'email_exists', status: 422 } }
const serverError = { data: { user: null }, error: { status: 500 } }

beforeEach(() => {
  createUser.mockReset()
  rpc.mockReset()
  deleteUser.mockReset()
  resend.mockReset()
  rpc.mockResolvedValue({ data: 'cuenta-1', error: null })
  resend.mockResolvedValue({ error: null })
})

describe('D-265: el correo del registro', () => {
  it('sin correo no hay registro: ni Auth ni la base se enteran', async () => {
    const sinCorreo = await registerBuyer(datos({ email: '' }))
    expect(sinCorreo).toEqual({ error: 'Ingresa un correo válido.' })
    const sinCampo = datos()
    delete (sinCampo as Record<string, unknown>).email
    expect(await registerBuyer(sinCampo)).toEqual({ error: 'Ingresa un correo válido.' })
    expect(createUser).not.toHaveBeenCalled()
    expect(rpc).not.toHaveBeenCalled()
  })

  it('se guarda normalizado: sin espacios por fuera y en minúsculas, nada más', async () => {
    createUser.mockResolvedValue(ok)
    const result = await registerBuyer(datos({ email: '  Ana.Torres+Rifas@Correo.TEST  ' }))
    expect(result).toEqual({ ok: true, data: { email: 'ana.torres+rifas@correo.test' } })
    // El punto y el «+» se quedan: no se inventan equivalencias de alias ni de proveedor.
    expect(createUser).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'ana.torres+rifas@correo.test', email_confirm: false }),
    )
    expect(rpc).toHaveBeenCalledWith(
      'buyer_register_account',
      expect.objectContaining({ p_auth_user_id: AUTH_ID }),
    )
  })

  it('un correo que ya existe no crea otra cuenta ni se vincula, con otro nombre y otro celular', async () => {
    createUser.mockResolvedValue(exists)
    const result = await registerBuyer(
      datos({ email: 'Owner@Demo.test', fullName: 'Otra Persona', phone: '310 555 0000' }),
    )
    // La respuesta de siempre: la misma que con un correo nuevo.
    expect(result).toEqual({ ok: true, data: { email: 'owner@demo.test' } })
    expect(createUser).toHaveBeenCalledTimes(1)
    expect(rpc).not.toHaveBeenCalled()
    expect(deleteUser).not.toHaveBeenCalled()
  })

  it('dos registros a la vez: el que pierde recibe 500 de Auth, reintenta una vez y responde lo de siempre', async () => {
    createUser.mockResolvedValueOnce(serverError).mockResolvedValueOnce(exists)
    const result = await registerBuyer(datos({ email: 'carrera@correo.test' }))
    expect(result).toEqual({ ok: true, data: { email: 'carrera@correo.test' } })
    expect(createUser).toHaveBeenCalledTimes(2)
    expect(rpc).not.toHaveBeenCalled()
  })

  it('un 500 pasajero no pierde el registro: el reintento crea la cuenta, una sola', async () => {
    createUser.mockResolvedValueOnce(serverError).mockResolvedValueOnce(ok)
    const result = await registerBuyer(datos())
    expect('ok' in result && result.ok).toBe(true)
    expect(createUser).toHaveBeenCalledTimes(2)
    expect(rpc).toHaveBeenCalledTimes(1)
  })

  it('si Auth sigue fallando no se da por hecho: se dice que no se pudo', async () => {
    createUser.mockResolvedValue(serverError)
    const result = await registerBuyer(datos())
    expect('error' in result).toBe(true)
    expect(createUser).toHaveBeenCalledTimes(2)
    expect(rpc).not.toHaveBeenCalled()
  })
})
