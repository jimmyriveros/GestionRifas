/**
 * Escribe `src/features/brand-theme/brand-themes.css` desde el registro aprobado
 * (B04.1, D-294) y sus extensiones versionadas (B05.2, D-297).
 *
 *   npm run design:brand-themes
 *
 * Se corre después de cambiar `registry.json` (un registro nuevo aprobado),
 * `registry-extensions.json` (una extensión nueva) o la tabla de `token-map.ts`. La prueba
 * `tests/unit/brand-theme.test.ts` falla mientras el archivo escrito no coincida con lo que
 * generan el registro y sus extensiones.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import {
  generateBrandThemesCss,
  type BrandRegistry,
  type BrandRegistryExtensions,
} from '../src/features/brand-theme/generate-css'

const DIR = path.join(process.cwd(), 'src', 'features', 'brand-theme')
const registry = JSON.parse(readFileSync(path.join(DIR, 'registry.json'), 'utf8')) as BrandRegistry
const extensions = JSON.parse(
  readFileSync(path.join(DIR, 'registry-extensions.json'), 'utf8'),
) as BrandRegistryExtensions
const target = path.join(DIR, 'brand-themes.css')

writeFileSync(target, generateBrandThemesCss(registry, extensions), 'utf8')
console.log(
  `Escrito ${path.relative(process.cwd(), target)} desde el registro ${registry.version} y sus extensiones ${extensions.version}.`,
)
