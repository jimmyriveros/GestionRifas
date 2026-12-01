'use client'

import { LogOutIcon } from 'lucide-react'
import { useTransition } from 'react'

import { logout } from '@/features/auth/actions'
import { releasePushBeforeLogout } from '@/features/push/device-owner'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'

export function LogoutButton() {
  const [isPending, startTransition] = useTransition()

  return (
    <DropdownMenuItem
      disabled={isPending}
      onSelect={(event) => {
        event.preventDefault()
        startTransition(async () => {
          // V2-P-19: los avisos de este navegador dejan de ser de esta cuenta.
          await releasePushBeforeLogout('staff')
          await logout()
        })
      }}
    >
      <LogOutIcon />
      Cerrar sesión
    </DropdownMenuItem>
  )
}
