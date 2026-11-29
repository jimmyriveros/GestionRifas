'use client'

import { useCallback } from 'react'

import { searchClientOptions } from '@/features/clients/actions'
import { ClientOptionsPicker } from '@/features/clients/components/ClientOptionsPicker'
import type { ClientOption } from '@/features/clients/queries'
import { useRemoteSearch } from '@/features/search/use-remote-search'
import { SEARCH_MIN_CHARS } from '@/lib/search'
import { cn } from '@/lib/utils'

import { SELLER_REQUEST_COPY } from '../copy'
import type { LinkedClientOption } from '../queries'

const C = SELLER_REQUEST_COPY

export type ClientChoice =
  | { mode: 'linked'; clientId: string; name: string }
  | { mode: 'new' }
  | { mode: 'existing'; clientId: string | null; name: string | null }

/**
 * A qué cliente de la cartera van las boletas de una compra (BR-Y17, BR-Y74).
 * Solo se enseña cuando hay algo que elegir: con un cliente ya fijado, o con un
 * único vínculo, el editor lo resuelve solo y dice cuál es.
 */
export function ClientChooser({
  choice,
  onChange,
  linkedClients,
}: {
  choice: ClientChoice
  onChange: (choice: ClientChoice) => void
  linkedClients: LinkedClientOption[]
}) {
  const searchClients = useCallback(async (term: string) => {
    const result = await searchClientOptions(term)
    if ('error' in result) throw new Error(result.error)
    return result.data
  }, [])
  const search = useRemoteSearch<ClientOption>({
    search: searchClients,
    initialResults: [],
    minChars: SEARCH_MIN_CHARS.people,
  })

  return (
    <fieldset className="space-y-3 rounded-xl border p-3">
      <legend className="px-1 text-sm font-semibold">{C.clientQuestion}</legend>
      <div role="radiogroup" className="space-y-2">
        {linkedClients.map((client) => (
          <ChoiceRow
            key={client.id}
            checked={choice.mode === 'linked' && choice.clientId === client.id}
            onSelect={() => onChange({ mode: 'linked', clientId: client.id, name: client.name })}
            label={C.clientLinked(client.name)}
          />
        ))}
        <ChoiceRow
          checked={choice.mode === 'new'}
          onSelect={() => onChange({ mode: 'new' })}
          label={C.clientNew}
          hint={C.clientNewHint}
        />
        <ChoiceRow
          checked={choice.mode === 'existing'}
          onSelect={() => onChange({ mode: 'existing', clientId: null, name: null })}
          label={C.clientExisting}
          hint={C.clientExistingHint}
        />
      </div>
      {choice.mode === 'existing' ? (
        <ClientOptionsPicker
          inputId="buscar-cliente-solicitud"
          search={search}
          selectedId={choice.clientId}
          onSelect={(clientId) => {
            const client = search.results.find((option) => option.id === clientId)
            onChange({ mode: 'existing', clientId, name: client?.name ?? null })
          }}
          emptyMessage={C.clientSearchEmpty}
        />
      ) : null}
    </fieldset>
  )
}

function ChoiceRow({
  checked,
  onSelect,
  label,
  hint,
}: {
  checked: boolean
  onSelect: () => void
  label: string
  hint?: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={cn(
        'flex min-h-11 w-full flex-col items-start rounded-lg border px-3 py-2 text-left text-sm transition-colors',
        checked ? 'border-primary bg-primary/10' : 'hover:bg-muted',
      )}
    >
      <span className={cn(checked && 'font-semibold')}>{label}</span>
      {hint ? <span className="text-muted-foreground text-xs">{hint}</span> : null}
    </button>
  )
}
