/**
 * Prepara el recorrido manual del portal del comprador (D-263), SOLO EN LOCAL.
 *
 *   npx tsx scripts/seed-buyer-demo.ts --local
 *
 * Deja dos catalogos publicos de dos vendedores de DOS organizaciones:
 *
 *   · Julian Vargas (vendedor1@demo.test, «Rifas Demo»): «Rifa Navidad 2026»,
 *     dos numeros de cuatro cifras, con 20 boletas disponibles a su nombre.
 *   · Mateo Suarez (vendedor@control.test, «Rifas Control»): «Rifa Comprador
 *     Control», UN numero de tres cifras (D-261), con 30 boletas.
 *
 * Y enciende la bandera del portal en la base. Es idempotente: lo que ya existe
 * no se vuelve a crear. Se niega a correr contra otra base que la local.
 *
 * La compradora NO la crea este script: se registra desde la pantalla, que es
 * justo lo que se quiere recorrer. Los datos usados en el recorrido local del
 * 2026-10-26 (solo de prueba, base local):
 *
 *   · Sofía Compradora · sofia@comprador.test · celular 310 555 1234
 *   · Contraseña al registrarse: CompradorLocal2026; tras probar la
 *     recuperación quedó en CompradorLocal2026b.
 */
import { createClient } from '@supabase/supabase-js'
import WebSocket from 'ws'

import { assertDisposableLocalStack } from './local-stack-guard'
import { resolveTarget } from './supabase-target'
import type { Database } from '../src/types/database.types'

const target = resolveTarget()
if (!target.isLocal) {
  console.error('seed-buyer-demo solo corre contra la base local. Usa --local.')
  process.exit(1)
}
// Escribe catálogos y compradores de demostración: contra la pila de QA, no la habitual (D-271).
assertDisposableLocalStack('sembrar la demostración del comprador')

const admin = createClient<Database>(target.url, target.serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  realtime: { transport: WebSocket as any },
})

const CONTROL_RAFFLE = 'Rifa Comprador Control'

async function profileId(email: string): Promise<string> {
  const { data, error } = await admin.from('profiles').select('id').eq('email', email).single()
  if (error) throw error
  return data.id
}

async function orgId(name: string): Promise<string> {
  const { data, error } = await admin.from('organizations').select('id').eq('name', name).single()
  if (error) throw error
  return data.id
}

async function catalog(
  sellerId: string,
  organizationId: string,
  slug: string,
  raffleId: string,
  whatsapp: string,
) {
  const { error } = await admin
    .from('memberships')
    .update({
      public_slug: slug,
      public_catalog_enabled: true,
      public_whatsapp_number: whatsapp,
      public_raffle_id: raffleId,
    })
    .eq('profile_id', sellerId)
    .eq('organization_id', organizationId)
  if (error) throw error
}

async function main() {
  const flag = await admin.rpc('set_app_feature_flag', { p_key: 'buyer_portal', p_enabled: true })
  if (flag.error) throw flag.error

  // --- Rifas Demo: Julian --------------------------------------------------
  const demo = await orgId('Rifas Demo')
  const julian = await profileId('vendedor1@demo.test')
  const demoOwner = await profileId('owner@demo.test')
  const { data: navidad, error: navidadError } = await admin
    .from('raffles')
    .select('id')
    .eq('organization_id', demo)
    .eq('name', 'Rifa Navidad 2026')
    .single()
  if (navidadError) throw navidadError

  const demoTickets = Array.from({ length: 20 }, (_, i) => ({
    organization_id: demo,
    raffle_id: navidad.id,
    seller_id: julian,
    created_by: demoOwner,
    daily_number: String(2101 + i).padStart(4, '0'),
    weekly_number: String(3101 + i).padStart(4, '0'),
    inventory_status: 'available' as const,
  }))
  const demoInsert = await admin.from('tickets').upsert(demoTickets, {
    onConflict: 'organization_id,raffle_id,daily_number,weekly_number',
    ignoreDuplicates: true,
  })
  if (demoInsert.error) throw demoInsert.error
  await catalog(julian, demo, 'julian-demo', navidad.id, '573003456789')

  // --- Rifas Control: Mateo, una rifa de UN numero --------------------------
  const control = await orgId('Rifas Control')
  const mateo = await profileId('vendedor@control.test')
  const controlOwner = await profileId('owner@control.test')
  let { data: raffle } = await admin
    .from('raffles')
    .select('id')
    .eq('organization_id', control)
    .eq('name', CONTROL_RAFFLE)
    .maybeSingle()
  if (!raffle) {
    const today = new Date()
    const end = new Date(today.getTime() + 90 * 86_400_000)
    const created = await admin
      .from('raffles')
      .insert({
        organization_id: control,
        name: CONTROL_RAFFLE,
        description: 'Rifa de un solo número para el recorrido del portal del comprador.',
        ticket_price: 50000,
        start_date: today.toISOString().slice(0, 10),
        end_date: end.toISOString().slice(0, 10),
        status: 'active',
        allow_seller_ticket_creation: false,
        created_by: controlOwner,
        number_group_count: 1,
        first_group_name: 'Número',
        first_group_digits: 3,
        second_group_name: null,
        second_group_digits: null,
      })
      .select('id')
      .single()
    if (created.error) throw created.error
    raffle = created.data
    const controlTickets = Array.from({ length: 30 }, (_, i) => ({
      organization_id: control,
      raffle_id: raffle!.id,
      seller_id: mateo,
      created_by: controlOwner,
      daily_number: String(i + 1).padStart(3, '0'),
      weekly_number: null,
      inventory_status: 'available' as const,
    }))
    const inserted = await admin.from('tickets').insert(controlTickets)
    if (inserted.error) throw inserted.error
  }
  await catalog(mateo, control, 'mateo-control', raffle!.id, '573012222222')

  console.log('Portal del comprador listo en local (D-263):')
  console.log('  Catálogo de Julián (Rifas Demo):   http://localhost:3000/catalogo/julian-demo')
  console.log('  Catálogo de Mateo (Rifas Control): http://localhost:3000/catalogo/mateo-control')
  console.log('  Registro del comprador:            http://localhost:3000/comprador/registro')
  console.log('  Correos (Mailpit):                 http://127.0.0.1:54324')
}

main().catch((error) => {
  console.error('seed-buyer-demo:', error)
  process.exit(1)
})
