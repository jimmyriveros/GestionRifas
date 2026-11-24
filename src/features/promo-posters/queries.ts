import 'server-only'

import { createClient } from '@/lib/supabase/server'
import type { RaffleStatus } from '@/lib/constants'
import { numberFormatFromRow, type RaffleNumberFormat } from '@/lib/ticket-number-format'

import {
  parseRenderPayload,
  parseSellerPoster,
  type PromoRenderPayload,
  type SellerPosterResult,
} from './payload'
import type { ClientPortalStatus } from './rules'

/**
 * Lecturas de la boleta promocional (D-268). TODAS pasan por las funciones de la
 * `0089`: las tres tablas no se leen desde una sesión. Las del personal piden la
 * capacidad `raffles.promo.manage`; las del vendedor, que el cliente sea suyo. Lo
 * ajeno y lo inexistente responden igual: nada.
 *
 * Un fallo de lectura LANZA: no se convierte en «no hay versiones» ni en «no hay
 * boletas», que dirían algo falso (la misma regla de D-267).
 */

export type StaffPromoRaffle = {
  id: string
  name: string
  shortCode: string
  status: RaffleStatus
  prizeMode: 'legacy' | 'configurable'
  numberFormat: RaffleNumberFormat
  hasMainPrize: boolean
  dailyPrizeCount: number
  weeklyPrizeCount: number
  activeVersionId: string | null
}

export async function getStaffPromoRaffle(raffleId: string): Promise<StaffPromoRaffle | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('staff_promo_raffle', { p_raffle_id: raffleId })
  if (error) throw error
  const row = data?.[0]
  if (!row) return null
  return {
    id: row.raffle_id,
    name: row.raffle_name,
    shortCode: row.short_code,
    status: row.status,
    prizeMode: row.prize_mode,
    numberFormat: numberFormatFromRow(row),
    hasMainPrize: row.has_main_prize,
    dailyPrizeCount: row.daily_prize_count,
    weeklyPrizeCount: row.weekly_prize_count,
    activeVersionId: row.active_version_id,
  }
}

export type StaffPromoVersion = {
  id: string
  versionNumber: number
  basedOnVersionNumber: number | null
  kicker: string
  dailyLabel: string
  weeklyLabel: string
  hasMainAsset: boolean
  hasDailyAsset: boolean
  hasWeeklyAsset: boolean
  lockedAt: string | null
  isActive: boolean
  activatedAt: string | null
  createdAt: string
  updatedAt: string
}

/** Las versiones de la rifa, la más reciente primero. */
export async function listStaffPromoVersions(raffleId: string): Promise<StaffPromoVersion[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('staff_promo_versions', { p_raffle_id: raffleId })
  if (error) throw error
  return (data ?? []).map((row) => ({
    id: row.version_id,
    versionNumber: row.version_number,
    basedOnVersionNumber: row.based_on_version_number,
    kicker: row.kicker,
    dailyLabel: row.daily_label,
    weeklyLabel: row.weekly_label,
    hasMainAsset: row.has_main_asset,
    hasDailyAsset: row.has_daily_asset,
    hasWeeklyAsset: row.has_weekly_asset,
    lockedAt: row.locked_at,
    isActive: row.is_active,
    activatedAt: row.activated_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }))
}

/**
 * Lo que dibuja la vista previa del Dueño de una versión. `null` si no es suya
 * o no existe —la base lo rechaza con el mismo mensaje en los dos casos—.
 */
export async function getStaffPromoPreview(versionId: string): Promise<PromoRenderPayload | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('staff_promo_preview_input', {
    p_version_id: versionId,
  })
  if (error) {
    // `promo_managed_version`: «No encontramos esta versión…» (P0001).
    if (error.code === 'P0001') return null
    throw error
  }
  const payload = parseRenderPayload(data)
  if (payload === null) throw new Error('promo-posters: la vista previa no tiene la forma esperada')
  return payload
}

export type SellerPromoRaffle = {
  raffleId: string
  raffleName: string
  shortCode: string
  ticketCount: number
  hasTemplate: boolean
}

/** Las rifas activas en las que un cliente del vendedor tiene boletas asignadas. */
export async function listSellerPromoRaffles(clientId: string): Promise<SellerPromoRaffle[]> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_promo_client_raffles', {
    p_client_id: clientId,
  })
  if (error) throw error
  return (data ?? []).map((row) => ({
    raffleId: row.raffle_id,
    raffleName: row.raffle_name,
    shortCode: row.short_code,
    ticketCount: Number(row.ticket_count),
    hasTemplate: row.has_template,
  }))
}

/**
 * Si el cliente del vendedor tiene una cuenta de comprador vinculada (D-269,
 * `seller_client_portal_status`, 0090): `active`, `proposed`, `rejected` o
 * `null` —sin vínculo, o un cliente ajeno—. No dice quién es el comprador.
 */
export async function getClientPortalStatus(clientId: string): Promise<ClientPortalStatus> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_client_portal_status', {
    p_client_id: clientId,
  })
  if (error) throw error
  return data === 'active' || data === 'proposed' || data === 'rejected' ? data : null
}

/** El afiche real de un cliente en una rifa. `null` si no es del vendedor de la sesión. */
export async function getSellerPoster(
  clientId: string,
  raffleId: string,
): Promise<SellerPosterResult | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('seller_promo_poster_input', {
    p_client_id: clientId,
    p_raffle_id: raffleId,
  })
  if (error) throw error
  const result = parseSellerPoster(data)
  if (result === 'invalid') throw new Error('promo-posters: el afiche no tiene la forma esperada')
  return result
}
