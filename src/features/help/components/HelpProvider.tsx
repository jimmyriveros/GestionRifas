'use client'

import { createContext, useContext, type ReactNode } from 'react'

/**
 * Quién está viendo las ayudas (D-282). Solo sirve para que el descarte de un
 * tip sea de ESA persona: dos personas que comparten un teléfono no se heredan
 * lo que la otra descartó (la misma idea que `TourProvider`).
 *
 * No guarda nada ni observa nada: es un identificador que ya está en la sesión.
 */
const HelpViewerContext = createContext<string>('invitado')

export function HelpProvider({ viewer, children }: { viewer: string; children: ReactNode }) {
  return <HelpViewerContext.Provider value={viewer}>{children}</HelpViewerContext.Provider>
}

export function useHelpViewer(): string {
  return useContext(HelpViewerContext)
}
