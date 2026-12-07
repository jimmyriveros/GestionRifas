'use client'

import { useEffect } from 'react'

import { focusIndicatorExtent, revealDelta } from '@/lib/focus-reveal'

const SCROLLS = /^(auto|scroll)$/

/** Desplaza lo justo cada contenedor que corta el elemento enfocado con su indicador. */
function reveal(el: Element) {
  if (!el.isConnected || document.activeElement !== el) return
  // Solo con el teclado: con el puntero, lo que se toca ya está a la vista.
  try {
    if (!el.matches(':focus-visible')) return
  } catch {
    return
  }
  const extent = focusIndicatorExtent(getComputedStyle(el))
  for (
    let box = el.parentElement;
    box && box !== document.body && box !== document.documentElement;
    box = box.parentElement
  ) {
    const style = getComputedStyle(box)
    const sideways = SCROLLS.test(style.overflowX) && box.scrollWidth > box.clientWidth + 0.5
    const upright = SCROLLS.test(style.overflowY) && box.scrollHeight > box.clientHeight + 0.5
    if (!sideways && !upright) continue
    const bounds = box.getBoundingClientRect()
    if (sideways) {
      const left = bounds.left + box.clientLeft
      const r = el.getBoundingClientRect()
      const dx = revealDelta(
        { start: left, end: left + box.clientWidth },
        { start: r.left, end: r.right },
        extent,
      )
      if (dx !== 0) box.scrollLeft += dx
    }
    if (upright) {
      const top = bounds.top + box.clientTop
      const r = el.getBoundingClientRect()
      const dy = revealDelta(
        { start: top, end: top + box.clientHeight },
        { start: r.top, end: r.bottom },
        extent,
      )
      if (dy !== 0) box.scrollTop += dy
    }
  }
}

/**
 * I-246 (B05.6, D-301). Monta una sola vez, en el layout raíz, y no pinta nada: cuando algo recibe
 * el foco CON EL TECLADO dentro de un contenedor que se desplaza (una fila de pestañas, una tabla,
 * un panel), lo desplaza lo justo para que el control se vea entero con su indicador. La cuenta
 * está en `lib/focus-reveal.ts`.
 *
 * No toma ninguna tecla ni cambia el orden del foco, no toca la página entera (eso lo hace el
 * navegador) ni los contenedores que recortan sin desplazarse, y no anima el desplazamiento. Se
 * aplica al recibir el foco y otra vez en el siguiente cuadro, por si el navegador desplazó después;
 * y cuando el indicador termina de crecer: un `Button` lo anima (`transition-all`), y al recibir el
 * foco su contorno todavía no mide lo que va a medir.
 */
export function FocusReveal() {
  useEffect(() => {
    function onFocusIn(event: FocusEvent) {
      const el = event.target
      if (!(el instanceof Element)) return
      reveal(el)
      requestAnimationFrame(() => reveal(el))
    }
    function onTransitionEnd(event: TransitionEvent) {
      if (!/^(outline|box-shadow)/.test(event.propertyName)) return
      const el = event.target
      if (el instanceof Element) reveal(el)
    }
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('transitionend', onTransitionEnd)
    return () => {
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('transitionend', onTransitionEnd)
    }
  }, [])

  return null
}
