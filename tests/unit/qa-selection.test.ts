/**
 * La selección de pruebas afectadas (D-291): que no omita dependencias y que amplíe el alcance
 * cuando no puede saber qué se rompe. Con un repositorio inventado, sin leer el disco.
 */
import { describe, expect, it } from 'vitest'

import { importSpecifiers, routePrefix, type RepoView } from '../../scripts/qa/import-graph'
import { selectTests } from '../../scripts/qa/selection'

function repo(files: Record<string, string>): RepoView {
  return {
    files: Object.keys(files),
    read: (file) => {
      const text = files[file]
      if (text === undefined) throw new Error(`no existe ${file}`)
      return text
    },
  }
}

const BASE: Record<string, string> = {
  'src/features/payments/editor/copy.ts': `export const EDITOR_COPY = { title: 'Revisa el abono' }`,
  'src/features/payments/editor/totals.ts': `import { money } from '@/lib/money'\nexport const total = () => money(1)`,
  'src/features/payments/actions.ts': `import { total } from './editor/totals'\nexport async function pay(db) { await db.rpc('register_payment', {}) ; return total() }`,
  'src/lib/money.ts': `export const money = (n: number) => n`,
  'src/lib/auth/session.ts': `export const session = 1`,
  'src/lib/orphan.ts': `export const orphan = 1`,
  'src/components/form/Field.tsx': `import type { X } from '@/lib/orphan'\nexport const Field = () => null`,
  'src/app/(protected)/seller/payments/page.tsx': `import { pay } from '@/features/payments/actions'\nimport { EDITOR_COPY } from '@/features/payments/editor/copy'\nexport default function P() { return EDITOR_COPY.title }`,
  'src/app/(protected)/seller/payments/[paymentId]/page.tsx': `import { Field } from '@/components/form/Field'\nexport default Field`,
  'src/app/(protected)/owner/reports/page.tsx': `export default function R() { return null }`,
  'tests/unit/money.test.ts': `import { money } from '../../src/lib/money'`,
  'tests/unit/payment-editor.test.ts': `import { total } from '../../src/features/payments/editor/totals'`,
  'tests/unit/scanner.test.ts': `import { readFileSync } from 'node:fs'\nreadFileSync('src/app')`,
  'tests/db/payment-operations.test.ts': `await db.rpc('register_payment')`,
  'tests/db/reports.test.ts': `await db.rpc('report_sales')`,
  'tests/db/catalog.test.ts': `import { readdirSync } from 'node:fs'`,
  'tests/e2e/payments.spec.ts': `await page.goto('/seller/payments')`,
  'tests/e2e/payments-movil.spec.ts': `await expect(page).toHaveURL(/\\/seller\\/payments/)`,
  'tests/e2e/reports.spec.ts': `await page.goto('/owner/reports')`,
  'tests/e2e/security.spec.ts': `// esencial`,
  'tests/e2e/compra-v2.spec.ts': `// esencial`,
  'supabase/migrations/0100_x.sql': `select 1`,
  'supabase/maintenance/pausa.sql': `select 1`,
  'tests/e2e/pausa-publicacion.spec.ts': `// pausa`,
}

describe('qa:affected — selección', () => {
  it('con solo documentación es AUDIT y no corre nada', () => {
    const plan = selectTests(['docs/HANDOFF.md', 'CLAUDE.md', 'DesignFix.txt'], repo(BASE))
    expect(plan.level).toBe('AUDIT')
    expect(plan.inert).toHaveLength(3)
    expect(plan.unit.files).toEqual([])
    expect(plan.e2e.mode).toBe('none')
  })

  it('sigue las importaciones hasta las pruebas y las pantallas, con su pareja de teléfono', () => {
    const plan = selectTests(['src/lib/money.ts'], repo(BASE))
    // money → totals → actions → la página de pagos; y las dos unitarias que lo alcanzan.
    expect(plan.unit.files).toEqual(
      expect.arrayContaining(['tests/unit/money.test.ts', 'tests/unit/payment-editor.test.ts']),
    )
    expect(plan.routes).toContain('/seller/payments')
    expect(plan.e2e.files).toEqual(
      expect.arrayContaining(['tests/e2e/payments.spec.ts', 'tests/e2e/payments-movil.spec.ts']),
    )
    expect(plan.e2e.files).not.toContain('tests/e2e/reports.spec.ts')
  })

  it('las funciones de la base que nombra el código eligen sus pruebas de base', () => {
    const plan = selectTests(['src/features/payments/actions.ts'], repo(BASE))
    expect(plan.db.files).toContain('tests/db/payment-operations.test.ts')
    expect(plan.db.files).not.toContain('tests/db/reports.test.ts')
    // Y las de base que leen el código del disco también.
    expect(plan.db.files).toContain('tests/db/catalog.test.ts')
  })

  it('el dinero es CRITICAL y suma el conjunto esencial', () => {
    const plan = selectTests(['src/features/payments/actions.ts'], repo(BASE))
    expect(plan.level).toBe('CRITICAL')
    expect(plan.e2e.files).toEqual(
      expect.arrayContaining(['tests/e2e/security.spec.ts', 'tests/e2e/compra-v2.spec.ts']),
    )
  })

  it('una migración es CRITICAL y corre TODAS las de base', () => {
    const plan = selectTests(['supabase/migrations/0100_x.sql'], repo(BASE))
    expect(plan.level).toBe('CRITICAL')
    expect(plan.db.all).toBe(true)
    expect(plan.e2e.files).toContain('tests/e2e/security.spec.ts')
  })

  it('la autenticación amplía el alcance: todas las unitarias, todas las de base y la E2E completa', () => {
    const plan = selectTests(['src/lib/auth/session.ts'], repo(BASE))
    expect(plan.broadReasons).toContain('autenticación y acceso a datos')
    expect(plan.unit.all).toBe(true)
    expect(plan.db.all).toBe(true)
    expect(plan.e2e.mode).toBe('full')
  })

  it('las dependencias también exigen la E2E completa', () => {
    const plan = selectTests(['package-lock.json'], repo({ ...BASE, 'package-lock.json': '{}' }))
    expect(plan.e2e.mode).toBe('full')
  })

  it('código que ninguna prueba alcanza no se da por cubierto: se marca y amplía', () => {
    const plan = selectTests(['src/lib/orphan.ts'], repo(BASE))
    // `Field.tsx` lo importa solo como tipo: no cuenta.
    expect(plan.unmapped).toEqual(['src/lib/orphan.ts'])
    expect(plan.broadReasons).toContain('código sin cobertura identificada')
    expect(plan.db.all).toBe(true)
    expect(plan.e2e.files).toContain('tests/e2e/security.spec.ts')
  })

  it('lo que no pasa por un import llega por el mapa', () => {
    const plan = selectTests(['supabase/maintenance/pausa.sql'], repo(BASE))
    expect(plan.e2e.files).toContain('tests/e2e/pausa-publicacion.spec.ts')
    expect(plan.level).toBe('CRITICAL')
  })

  it('solo textos es FAST, y aun así corre la pantalla que los usa', () => {
    const plan = selectTests(['src/features/payments/editor/copy.ts'], repo(BASE))
    expect(plan.level).toBe('FAST')
    expect(plan.e2e.files).toContain('tests/e2e/payments.spec.ts')
    expect(plan.unit.files).toContain('tests/unit/scanner.test.ts')
  })

  it('una prueba que todavía cita el texto quitado se elige aunque no importe nada', () => {
    const files = {
      ...BASE,
      'tests/e2e/reports.spec.ts': `await expect(page.getByText('Revisa el abono')).toBeVisible()`,
      'tests/e2e/helpers.ts': `export const titulo = 'Revisa el abono'`,
      'tests/e2e/otra.spec.ts': `import { titulo } from './helpers'`,
    }
    const plan = selectTests(['src/features/payments/editor/copy.ts'], repo(files), [
      'Revisa el abono',
      'corto',
    ])
    expect(plan.e2e.files).toEqual(
      expect.arrayContaining(['tests/e2e/reports.spec.ts', 'tests/e2e/otra.spec.ts']),
    )
  })

  it('una prueba cambiada corre siempre', () => {
    const plan = selectTests(['tests/e2e/reports.spec.ts', 'tests/db/reports.test.ts'], repo(BASE))
    expect(plan.e2e.files).toContain('tests/e2e/reports.spec.ts')
    expect(plan.db.files).toContain('tests/db/reports.test.ts')
  })

  it('si el cambio alcanza la mitad de los archivos E2E, corre la suite completa', () => {
    const files = { ...BASE }
    for (let i = 0; i < 30; i += 1) {
      files[`tests/e2e/extra-${i}.spec.ts`] =
        i < 20 ? `await page.goto('/seller/payments')` : '// otra'
    }
    const plan = selectTests(['src/features/payments/editor/totals.ts'], repo(files))
    expect(plan.e2e.mode).toBe('full')
    expect(plan.e2e.reasons.join(' ')).toMatch(/alcanza \d+ de 36/)
  })

  it('un archivo de código borrado amplía el alcance', () => {
    const plan = selectTests(['src/features/payments/borrado.ts'], repo(BASE))
    expect(plan.broadReasons).toContain('archivo de código borrado')
  })
})

describe('qa:affected — grafo y rutas', () => {
  it('lee importaciones de valor y descarta las de solo tipos', () => {
    const source = [
      `import { a } from './a'`,
      `import type { B } from './b'`,
      `import {\n  c,\n  type D,\n} from '@/c'`,
      `export { e } from './e'`,
      `export type { F } from './f'`,
      `const g = await import('./g')`,
      `import './estilos.css'`,
    ].join('\n')
    expect(importSpecifiers(source).sort()).toEqual(
      ['./a', './e', './estilos.css', './g', '@/c'].sort(),
    )
  })

  it('la dirección de una ruta ignora los grupos y se corta en lo dinámico', () => {
    expect(routePrefix('src/app/(protected)/seller/tickets/[ticketId]/page.tsx')).toBe(
      '/seller/tickets',
    )
    expect(routePrefix('src/app/(catalogo)/catalogo/[slug]/page.tsx')).toBe('/catalogo')
    expect(routePrefix('src/app/(protected)/layout.tsx')).toBe('/')
    expect(routePrefix('src/app/api/push/dispatch/route.ts')).toBe('/api/push/dispatch')
    expect(routePrefix('src/features/payments/actions.ts')).toBeNull()
  })
})
