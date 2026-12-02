/**
 * `npm run qa:e2e` (D-291) no puede operar sobre la base habitual ni servir una compilación que
 * apunte a un Supabase remoto. Las guardas, sin Docker ni red.
 */
import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import {
  bundleProblem,
  preflightProblem,
  remoteHit,
  remoteMarks,
  withoutRemote,
  type PreflightInput,
} from '../../scripts/qa/e2e-guard'

const READY: PreflightInput = {
  stack: 'qa',
  containers: ['supabase_db_RifasQA', 'supabase_kong_RifasQA'],
  portBusy: false,
  port: 3000,
  lockHolder: null,
}

describe('qa:e2e — identidad del entorno', () => {
  it('con la pila de QA, el puerto libre y sin otra pasada, sigue', () => {
    expect(preflightProblem(READY)).toBeNull()
  })

  it('con la pila HABITUAL se niega, y no hay variable que lo salte', () => {
    const problem = preflightProblem({
      ...READY,
      stack: 'habitual',
      containers: ['supabase_db_Rifas'],
    })
    expect(problem).toMatch(/HABITUAL/)
    expect(problem).toMatch(/qa:start/)
    // El script no mira RIFAS_ALLOW_HABITUAL_DB ni CI: la excepción de D-271 no vale aquí.
    const source = readFileSync('scripts/qa-e2e.ts', 'utf8')
    expect(source).not.toMatch(/RIFAS_ALLOW_HABITUAL_DB|assertDisposableLocalStack/)
  })

  it('si el contenedor habitual aparece en marcha, se niega aunque la pila parezca de QA', () => {
    expect(
      preflightProblem({ ...READY, containers: [...READY.containers!, 'supabase_db_Rifas'] }),
    ).toMatch(/HABITUAL/)
  })

  it('sin Docker, sin pila o con una pila desconocida se niega', () => {
    expect(preflightProblem({ ...READY, containers: null })).toMatch(/Docker/)
    expect(preflightProblem({ ...READY, stack: 'unknown' })).toMatch(/Docker/)
    expect(preflightProblem({ ...READY, stack: 'none', containers: [] })).toMatch(/qa:start/)
  })

  it('no detiene un servidor ajeno ni corre dos veces a la vez', () => {
    expect(preflightProblem({ ...READY, portBusy: true })).toMatch(/no detiene/)
    expect(preflightProblem({ ...READY, lockHolder: 4242 })).toMatch(/4242/)
  })

  it('comprueba el entorno ANTES de reiniciar la base y de compilar', () => {
    const source = readFileSync('scripts/qa-e2e.ts', 'utf8')
    const guard = source.indexOf('preflightProblem({')
    expect(guard).toBeGreaterThan(-1)
    expect(guard).toBeLessThan(source.indexOf("'scripts/qa-stack.ts', 'reset'"))
    expect(guard).toBeLessThan(source.indexOf("[NEXT_BIN, 'build']"))
  })
})

describe('qa:e2e — la compilación es local', () => {
  it('busca el proyecto real y cualquier proyecto alojado, nunca la dirección local', () => {
    expect(remoteMarks('https://abcdefghijklmnopqrst.supabase.co')).toEqual([
      'abcdefghijklmnopqrst.supabase.co',
    ])
    expect(remoteMarks('http://127.0.0.1:54321')).toEqual([])
    expect(remoteMarks(undefined)).toEqual([])
    // Un proyecto alojado cualquiera, aunque no sea el de `.env.local`.
    expect(remoteHit('fetch("https://zzzzzzzzzzzzzzzzzzzz.supabase.co/rest/v1")', [])).toBe(
      'https://zzzzzzzzzzzzzzzzzzzz.supabase.co',
    )
    expect(remoteHit('url: "http://127.0.0.1:54321"', [])).toBeNull()
    // `supabase-js` lleva escrito «.supabase.co» para validar direcciones: no es un remoto (primer piloto, D-291).
    expect(remoteHit('if(e.hostname.endsWith(".supabase.co"))', [])).toBeNull()
    expect(
      remoteHit('x abcdefghijklmnopqrst.supabase.co y', ['abcdefghijklmnopqrst.supabase.co']),
    ).toBe('abcdefghijklmnopqrst.supabase.co')
  })

  it('no sirve una compilación que nombre un remoto, que no lleve la local o que esté vacía', () => {
    expect(bundleProblem({ localFound: true, remoteHits: [], scanned: 120 })).toBeNull()
    expect(
      bundleProblem({
        localFound: true,
        remoteHits: ['.next/static/x.js (.supabase.co)'],
        scanned: 120,
      }),
    ).toMatch(/remoto/)
    expect(bundleProblem({ localFound: false, remoteHits: [], scanned: 120 })).toMatch(
      /127\.0\.0\.1:54321/,
    )
    expect(bundleProblem({ localFound: false, remoteHits: [], scanned: 0 })).toMatch(
      /no tiene fragmentos/,
    )
  })

  it('a los procesos hijos no les llega nada que apunte fuera de este computador', () => {
    const clean = withoutRemote({
      NEXT_PUBLIC_SUPABASE_URL: 'https://abcdefgh.supabase.co',
      SUPABASE_DB_URL: 'postgresql://x@db.abcdefgh.supabase.co/postgres',
      E2E_BASE_URL: 'https://gestion-rifas.vercel.app',
      PATH: '/usr/bin',
      TZ: 'UTC',
    })
    expect(clean).toEqual({ PATH: '/usr/bin', TZ: 'UTC' })
  })
})
