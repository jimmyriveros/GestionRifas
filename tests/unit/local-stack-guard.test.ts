import { describe, expect, it } from 'vitest'

import {
  HABITUAL_PROJECT_ID,
  QA_PROJECT_ID,
  disposableStackVerdict,
  stackOfContainer,
} from '../../scripts/local-stack-guard'

/**
 * La decisión que protege la base local habitual (D-271): reiniciar, sembrar y
 * las pruebas de base y de navegador solo corren contra la pila de QA.
 */
describe('qué pila local está corriendo', () => {
  it('reconoce cada pila por el nombre de su contenedor de base', () => {
    expect(stackOfContainer(`supabase_db_${QA_PROJECT_ID}`)).toBe('qa')
    expect(stackOfContainer(`supabase_db_${HABITUAL_PROJECT_ID}`)).toBe('habitual')
  })

  it('sin contenedor no hay pila, y si Docker no responde no se sabe', () => {
    expect(stackOfContainer(null)).toBe('none')
    expect(stackOfContainer(undefined)).toBe('unknown')
  })

  it('un contenedor de otro proyecto no cuenta como ninguna de las dos', () => {
    expect(stackOfContainer('supabase_db_Otro')).toBe('unknown')
    // El nombre de QA empieza por el de la habitual: no se confunden por prefijo.
    expect(QA_PROJECT_ID.startsWith(HABITUAL_PROJECT_ID)).toBe(true)
    expect(stackOfContainer(`supabase_db_${HABITUAL_PROJECT_ID}Q`)).toBe('unknown')
  })
})

describe('si se puede escribir en la pila que corre', () => {
  it('contra la de QA, siempre', () => {
    expect(disposableStackVerdict('las pruebas', 'qa', {})).toMatchObject({ allowed: true })
  })

  it('contra la habitual se niega, y dice cómo seguir', () => {
    const verdict = disposableStackVerdict('las pruebas de base de datos', 'habitual', {})
    expect(verdict.allowed).toBe(false)
    if (verdict.allowed) return
    expect(verdict.message).toContain('No se ejecutó «las pruebas de base de datos»')
    expect(verdict.message).toContain('HABITUAL')
    expect(verdict.message).toContain('npm run qa:start')
    expect(verdict.message).toContain('RIFAS_ALLOW_HABITUAL_DB=1')
  })

  it('sin pila, o sin poder comprobarla, también se niega', () => {
    expect(disposableStackVerdict('sembrar', 'none', {}).allowed).toBe(false)
    expect(disposableStackVerdict('sembrar', 'unknown', {}).allowed).toBe(false)
  })

  it('a propósito sí: con la variable, o en la integración continua', () => {
    expect(
      disposableStackVerdict('sembrar', 'habitual', { RIFAS_ALLOW_HABITUAL_DB: '1' }).allowed,
    ).toBe(true)
    expect(disposableStackVerdict('sembrar', 'habitual', { CI: 'true' }).allowed).toBe(true)
    // Cualquier otro valor de la variable no cuenta como permiso.
    expect(
      disposableStackVerdict('sembrar', 'habitual', { RIFAS_ALLOW_HABITUAL_DB: 'true' }).allowed,
    ).toBe(false)
  })
})
