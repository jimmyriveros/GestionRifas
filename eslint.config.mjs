import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'coverage/**',
    'supabase/.branches/**',
    'supabase/.temp/**',
    // La copia de trabajo de la pila de QA (D-271): la CLI deja ahí código suyo.
    '.qa/**',
    'src/components/ui/**',
    // Las copias de trabajo de otras sesiones viven dentro del repositorio y
    // traen su propio `.next`: no son este código (I-217).
    '.claude/**',
  ]),
])

export default eslintConfig
