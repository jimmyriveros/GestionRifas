/**
 * Escribe `src/features/brand-theme/brand-themes.css` desde el registro aprobado
 * (B04.1, D-294).
 *
 *   npm run design:brand-themes
 *
 * Se corre después de cambiar `registry.json` (un registro nuevo aprobado) o la tabla de
 * `token-map.ts`. La prueba `tests/unit/brand-theme.test.ts` falla mientras el archivo
 * escrito no coincida con lo que genera el registro.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import {
  generateBrandThemesCss,
  type BrandRegistry,
} from '../src/features/brand-theme/generate-css'

const DIR = path.join(process.cwd(), 'src', 'features', 'brand-theme')
const registry = JSON.parse(readFileSync(path.join(DIR, 'registry.json'), 'utf8')) as BrandRegistry
const target = path.join(DIR, 'brand-themes.css')

writeFileSync(target, generateBrandThemesCss(registry), 'utf8')
console.log(
  `Escrito ${path.relative(process.cwd(), target)} desde el registro ${registry.version}.`,
)
