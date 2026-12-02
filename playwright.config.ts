import { defineConfig, devices } from '@playwright/test'

/**
 * Pruebas end-to-end del portal administrativo (Fase 3).
 *
 * Se ejecutan SIEMPRE contra la instancia LOCAL de Supabase (`npm run dev:local`,
 * D-047): crean rifas, vendedores y boletas de verdad, y eso jamas debe ocurrir
 * en el proyecto real.
 *
 * Requisitos previos:
 *   npx supabase start
 *   npm run db:reset && npm run seed:local
 */
const PORT = 3000
const BASE_URL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './tests/e2e',
  // Se niega a correr contra la pila habitual, la de los datos de revisión (D-271).
  globalSetup: './tests/e2e/global-setup.ts',
  // Comparten una unica base de datos: en paralelo se pisarian los datos.
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'line' : [['list']],
  timeout: 60_000,
  expect: { timeout: 15_000 },

  use: {
    baseURL: BASE_URL,
    locale: 'es-CO',
    timezoneId: 'America/Bogota',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Con la compilación optimizada de `qa:e2e` (D-291) el service worker se registra; con `next dev`, la
    // aplicación lo desregistra. Se bloquea para que las dos formas prueben lo mismo: con él activo, el
    // navegador sirve peticiones sin pasar por la red y Playwright no puede leer sus cuerpos (lo vio el
    // primer piloto en `privacidad-admin`). El service worker tiene sus propias unitarias.
    serviceWorkers: process.env.RIFAS_E2E_EXTERNAL_SERVER === '1' ? 'block' : 'allow',
  },

  projects: [
    // Las pruebas responsive solo tienen sentido en el viewport movil: se
    // excluyen del proyecto de escritorio para no ejecutarlas dos veces con
    // expectativas contrarias.
    {
      name: 'escritorio',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: /(responsive|movil)\.spec\.ts/,
    },
    { name: 'movil', use: { ...devices['Pixel 7'] }, testMatch: /(responsive|movil)\.spec\.ts/ },
  ],

  // `npm run qa:e2e` (D-291) arranca su propia compilación optimizada local y la vigila: con
  // RIFAS_E2E_EXTERNAL_SERVER=1 Playwright no levanta otro servidor ni reutiliza uno ajeno.
  webServer:
    process.env.RIFAS_E2E_EXTERNAL_SERVER === '1'
      ? undefined
      : {
          command: 'npm run dev:local',
          url: BASE_URL,
          reuseExistingServer: !process.env.CI,
          timeout: 180_000,
          stdout: 'ignore',
          stderr: 'pipe',
        },
})
