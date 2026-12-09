# RESULTADOS DE PRUEBAS POR FASE

Registro cronológico de lo que se ejecutó, qué falló y cómo se corrigió.
La **estrategia** de pruebas (qué se prueba y con qué herramienta) vive en
[`TESTING.md`](TESTING.md); este archivo solo acumula resultados.

Convención: se registran también los errores encontrados, incluso si se corrigieron en el momento.
Un error corregido documentado es información; ocultarlo es deuda.

---

## Resumen

| Fase | Unitarias | Base de datos | E2E | Verify | Estado |
|---|---|---|---|---|---|
| **Post-9 vigente (D-257 a D-262 EN PRODUCCIÓN: la `0081`–`0084` y `1c7cfc4`, por la forma B, 2026-10-21, 21:16–21:24 UTC)** | CI del PR (`39676139491`) y de `main` (`39677999062`) sobre `1c7cfc4`: ✅ **2/2** los dos | Producción en **`0084`**; `verify:remote` **58 + 3** antes y **61/61** después; respaldo **COMPLETO** y verificado en local (35 tablas, las mismas filas); puerta **CONTINUAR**, 0 diferencias con lo ensayado y **0 filas tocadas**; 0 boletas fuera de formato | En vivo: `63ba58442624` servido, `60647d464acc` desaparecido, las mismas respuestas en las rutas públicas; registros sin avisos ni errores | `verify:remote` **61/61** | ✅ **En producción.** Avance rápido `b1f8dc1..1c7cfc4`, `dpl_J7bcAc1tKF8i3HQHCsmor4wX5zvP`. Reversión: `dpl_8v5s7XD…` (`b1f8dc1`). Pendiente: la revisión del dueño con su sesión |
| Post-9 anterior (Preparación de la publicación de D-257 a D-261, con D-262 —la `0084` toca `tickets` y `raffles` en un solo bloque final—, ensayada sobre una copia de producción; nada publicado, 2026-10-20, por la noche) | **2.277/2.277** en 113 archivos (+10, `gate-number-groups`) | **1.659 ✅ y 1 omitida** (+1, G7-03). Ensayo: la `0084` de D-261 acababa en un **interbloqueo** con una boleta nueva y tiraba 3 creaciones; con D-262, ventanas de 0,93–1,62 s en directo, 1,41–1,49 s con 94 ms y 1,81–1,96 s con 200 ms, **0 caídas** en siete pasadas; `55P03` sin aplicar nada con `tickets` o `raffles` ocupadas; la `0083` y la `0084` juntas fallan; puerta **CONTINUAR**, 0 filas tocadas, también con 3 fuera de formato; `verify:remote` 57 + 4 → 60 + los cron | Código servido contra la base nueva: **1.059/1.063**, los 4 explicados; reversión con rifas nuevas, **3/3**; la candidata, 18 suites, **265/266** (I-106) | `verify` ✅ con `build` | ✅ Solo en local; sin push ni despliegue; I-216 resuelta en local |
| Post-9 anterior (D-261: los números de cada boleta los define su rifa, `0083` y `0084`; solo en local, nada publicado, 2026-10-20) | **2.267/2.267** en 112 archivos (+30: `ticket-number-format` 28 y las ajustadas) | **1.658 ✅ y 1 omitida** en 67 archivos, sobre una base recién sembrada (+36: `raffle-number-groups` 34 y las adaptadas); dos defectos reales encontrados y corregidos —el `ON CONFLICT` ambiguo del generador y la llamada por candidata del motor— | **1.075/1.077**: `pausa-publicacion:185` espera el commit y `ventas-por-fecha:163` es I-090; la nueva `rifa-un-numero` 5/5 | `verify` ✅ con `build` | ✅ Solo en local; sin push ni despliegue; I-215 e I-216 abiertas, I-217 resuelta |
| Post-9 anterior (I-214: la generación deja al día la estadística de `tickets`, D-260, dentro de la `0081`; solo en local, nada publicado, 2026-10-20) | **2.237/2.237** en 111 archivos | **1.622 ✅ y 1 omitida** (+4 de volumen; esa suite **falla con la `0081` de antes**). En la copia de producción, a un vendedor con equipo: antes, 200 boletas en 4,8 s y `57014` desde 350–500; ahora, 1.000 en 282 ms nada más generar y 293 ms a 50.000 interrumpidas. Estructura igual salvo una función; puerta **CONTINUAR** con el delta nuevo; cerrojos 0,68–0,72 s con 94 ms, 0 caídas | Inventario **8/8**; el recorrido por la pantalla con 100.000 y dos lotes de 1.000, **1/1** (sin versionar) | `verify` ✅ con `build` | ✅ Solo en local; sin push ni despliegue; I-214 resuelta en local |
| Post-9 anterior (Preparación de la publicación de D-257, D-258 e I-211, con D-259 —la `0081` y la `0082` reordenadas—, ensayada sobre una copia de producción; nada publicado, 2026-10-19) | **2.237/2.237** en 111 archivos, sobre `a9622cc` y sobre `7c383ef` | **1.618 ✅ y 1 omitida** con las reordenadas. Ensayo: con 94 ms de ida y vuelta, `tickets` bloqueada **10,5 y 13,8 s** con las originales (3 caídas por pasada) y **0,47–0,62 s** con las reordenadas (0 caídas); puerta **CONTINUAR**, 0 filas tocadas; `verify:remote` 59 + 1 (los cron que apaga el ensayo) | Código servido contra la base nueva: **1.059/1.063**, los 4 explicados; reversión con inventario común, **3/3**; código final, **275/275** en 20 suites | `verify` ✅ dos veces, con `build` | ✅ Solo en local; sin push ni despliegue; I-214 abierta |
| Post-9 anterior (I-211: «Aprobada» en el detalle del vendedor solo cuando dice algo, `ApprovalDetailLine`, solo en local, sin migración, 2026-10-19) | **2.237/2.237** en 111 archivos (+3: `ticket-approval-line`, **1 falla con la regla anterior**) | Sin repetir: sin cambio de esquema; la última, **1.618 ✅ y 1 omitida**, en D-258 | Nueva **1/1** —**falla con el código anterior**—; con `detalle-boleta-composicion`, `detalle-boleta-admin` y `privacidad-admin`, **76/76** | `tsc` y `eslint` ✅ (los 2 avisos de siempre); sin `build` | ✅ Solo en local; sin push ni despliegue |
| Post-9 anterior (D-257: inventario común, generación por rangos y apartados, migración `0081`, solo en local, 2026-10-19) | **2.234/2.234** en 110 archivos (+16, `inventory-rules`) | **1.613 ✅ y 1 omitida** en 66 archivos (+40: `common-inventory` 36 y `common-inventory-volume` 4, con 100.000 boletas) sobre la base recreada con las 81 migraciones | Nuevas **7/7**; completa **1.066/1.070** en 1,1 h, con la huella igual antes y después: `pausa-publicacion:185` (la `0081` aún sin commit, como en D-241; después del commit, 4/4), I-179, I-148 e I-090, contrastadas | ✅ (los 2 avisos de siempre) | ✅ Solo en local; sin push ni despliegue |
| Post-9 anterior (Publicación de D-253 y D-254: `b1f8dc1` EN PRODUCCIÓN, sin migración ni pausa, 2026-10-11, 18:11–18:13 UTC; Auth sin tocar) | CI del PR (`38162104280`) sobre `b1f8dc1`: ✅ 2/2, 109 archivos; en `main`, run **`38162750164`** (`push`): ✅ **2/2** (18:11:13–18:19:08 UTC), **2.218/2.218** unitarias y **1.573 ✅ y 1 omitida** de base | En el CI: **1.573 ✅ y 1 omitida**. Producción en `0080`; `verify:remote` **58/58** antes y después | En vivo, todo en verde antes y después, con las huellas de D-253 y D-254 ausentes y presentes | ✅ | ✅ **Publicado**; P3–P8 pendientes |
| Post-9 anterior (Preparación de D-253 y D-254 sobre `c13d831`: la rama integra `main` sin cambiar su árbol, 2026-10-11; nada publicado) | **2.218/2.218** en 109 archivos, sobre la integración | Sin repetir: el árbol es el de `cc7e96a`, con **1.573 ✅ y 1 omitida** el 2026-10-08 | Acceso, invitaciones y el ojo, escritorio y móvil: **77/77**. La completa del mismo código, **1.061/1.063** el 2026-10-08 (I-090, I-075) | ✅ `verify` | Producción, solo leída: `c13d831` servido, `verify:remote` 58/58, registro público abierto |
| Post-9 anterior (Publicación de D-255 y D-256: `c13d831` EN PRODUCCIÓN, sin migración ni pausa, 2026-10-09, 00:09–00:13 UTC; desde una rama aislada, sin D-253 ni D-254) | Candidato aislado: **2.069/2.069**; CI del PR (`37862503137`) sobre `c13d831`: ✅ 2/2, **2.069/2.069**; CI de `main` (`37863343304`): ✅ **2/2** (00:09:55–00:17:54): **2.069/2.069** unitarias y **1.573 ✅ y 1 omitida** de base | Candidato y CI del PR: **1.573 ✅ y 1 omitida**. Producción en `0080`; `verify:remote` **58/58** antes y después | Candidato aislado, una sola pasada: **1.050/1.052**, con I-075 e I-090 contrastados; en vivo, el ojo en un navegador sin sesión, todo en verde | ✅ | **EN PRODUCCIÓN**; la revisión del dueño, **pendiente** |
| Post-9 anterior (D-256: el ojo también en «Nueva contraseña» y «Cambiar contraseña», `PasswordInput`, solo en local, sin migración, 2026-10-08) | **2.218/2.218** en 109 archivos (+8: `mostrar-contrasena-nueva`, **las 8 fallan con los formularios anteriores**); las de D-255 e I-204, sin cambios | **1.573 ✅ y 1 omitida** sobre siembra recién restaurada | Nuevas **3/3** —**fallan con los anteriores**— y las 5 de D-255, **8/8**; completa **1.061/1.063** (56,0 min): I-075 e I-090 | ✅ `verify` (los 2 avisos de lint de siempre) | ✅ Solo en local |
| Post-9 anterior (D-255: el ojo del campo de contraseña del ingreso, solo en local, sin migración, 2026-10-08) | **2.210/2.210** en 108 archivos (+6: `login-mostrar-contrasena`, **las 6 fallan con el formulario anterior**); las 12 de I-204, sin cambios | **1.573 ✅ y 1 omitida** sobre siembra recién restaurada: sin cambio de esquema | Nuevas **5/5** —escritorio 3, móvil 2; **2 fallan sin la corrección del cursor**—; con I-204 y D-253, **20/20**; completa **1.059/1.060** (55,4 min), el único fallo, I-090 | ✅ `verify` (los 2 avisos de lint de siempre) | ✅ Solo en local |
| Post-9 anterior (D-254: invitaciones y recuperación con el registro público cerrado —I-206, I-208, I-049—, solo en local, sin migración, 2026-10-07) | **2.204/2.204** en 107 archivos (+30: `auth-confirm` 13 y `site-url` 17) | **1.573 ✅ y 1 omitida** sobre siembra recién restaurada, con `team-member-lifecycle` leyendo ya `token_hash` | `invitaciones` **5/5**; las siete suites del acceso y las altas, **69/69**; E2E completa **1.052/1.055** (56,7 min), los 3 fallos anteriores: I-148, I-090 e I-164 | ✅ `verify` | ✅ Solo en local; producción, solo leída (`/auth/v1/settings`) |
| Post-9 anterior (D-253: el destino tras ingresar no sale de Rifas —I-207—, solo en local, sin migración, 2026-10-07) | **2.174/2.174** en 105 archivos (+119: `destino-tras-ingresar` 79 —**46 fallan con el código anterior**— y `safe-next-path` 40) | **1.573 ✅ y 1 omitida** en la línea base y en dos pasadas sobre siembra recién restaurada; **una pasada con 1 fallo** (`rpc.test.ts` › «crea un lote y devuelve el conteo»), no reproducido: ver «D-253» | `destino-tras-ingresar` **6/6** (3 fallan con el código anterior); con `security`, `credenciales-sin-hidratar` y `membresia-sin-comprobar`, **42/42** sobre siembra recién restaurada | ✅ `verify` (0 errores; los 2 avisos de lint de siempre) | ✅ Solo en local, sin push ni despliegue |
| Post-9 anterior (Publicación del lote D-249 a D-252: `783b08f` EN PRODUCCIÓN, sin migración ni pausa, 2026-10-05, 14:02 UTC; detenida la víspera por la red) | CI del PR (`37240712501`) y de `main` (`37321312703`) sobre `783b08f`: ✅ 2/2, **2.055/2.055** | En los dos CI: **1.573 ✅ y 1 omitida**. Producción en `0080`; `verify:remote` **58/58** antes y después | Local, sobre `fc114e7` —el mismo código—: **1.042/1.044** en una sola pasada; I-090 e I-106, aceptadas por el dueño para esta publicación | ✅ CI 2/2 | **EN PRODUCCIÓN**; la revisión del dueño, «todo ok»; en sus registros, un 500 de **I-202** a las 14:45:11 y la misma ruta en 200 a los 7 s |
| Post-9 anterior (Mantenimiento del 2026-10-04: D-249 a D-252 e I-195, solo en local, sin migración, push ni despliegue) | **2.055/2.055** en 103 archivos (+42 desde `0490d69`: `formularios-pagina-sin-hidratar` 16 —10 fallan con el código anterior—, `take-backup` 13, `supabase-timing` 7 y `navigation-start` +6) | **1.573 ✅ y 1 omitida** sobre base recién sembrada (+1: V2-03 de `settlements-volume`) | **1.042/1.044** en una sola pasada de 57,9 min sobre `fc114e7`, con el código inmóvil; los 2 fallos, anteriores y conocidos: I-090 (`ventas-por-fecha:163`, las ventas de hoy acumuladas por otras suites: 55 frente a < 26) e I-106 (`catalogo-publico-movil:103`) | ✅ | ✅ Solo en local; el lote, preparado en `DEPLOYMENT` §3.3.g y ajustado **sin tocar el código**: D-251 precisado, I-202 con su señal y su base, la prueba de redes con un límite total («Ajustes previos a la publicación») |
| Post-9 anterior (Publicación de I-204 e I-115: `0490d69` EN PRODUCCIÓN, sin migración ni pausa, 2026-10-02, 15:37–17:35 UTC; y la preparación de Supabase: PostgREST 14.18 probado en local, no concluyente, y la opción A del respaldo, ensayada) | CI del PR (`37029001220`) y de `main` (`37041230094`) sobre `0490d69`: ✅ 2/2, **2.013/2.013** | En los dos CI: **1.572 ✅ y 1 omitida**. Producción en `0080`; `verify:remote` **58/58** antes y después | Local, con el código del candidato: **las 1.024 pruebas pasaron, en dos ejecuciones** —535 hasta un corte del entorno y lo que no terminó, relanzado: 246/246 y 246/246—, **no en una sola pasada** | ✅ CI 2/2 | **EN PRODUCCIÓN**; la revisión del dueño, hecha: solo notó lento el clic en «Mis boletas» —registros sin errores; I-203, activo— |
| Post-9 anterior (I-115: un fallo al leer la membresía no es una cuenta inactiva, D-248, solo en local, 2026-10-02) | **2.013/2.013** en 100 archivos (+25, `membership-check`: **15 fallan con el código anterior**); la M-04 de `maintenance-pause`, cambiada a propósito | **1.572 ✅ y 1 omitida** sobre base recién sembrada | Nueva **5/5** con un `PGRST303` real de la PostgREST local, solo para un perfil (**4 fallan con el anterior**; la de la cuenta desactivada pasa con los dos). Completa con el código inmóvil: **535** en verde hasta que el entorno la cortó —el servidor de desarrollo cumplió el plazo de 30 min de una tarea en segundo plano: 3 caídas por sus 500 y 54 al detenerla— y lo que no terminó, relanzado: escritorio **246/246** y móvil **246/246** | ✅ | **Solo en local**, encima de I-204 (`DEPLOYMENT` §3.3.f) |
| Post-9 anterior (I-204: los formularios de acceso y de contraseña no mandan nada por la URL antes de hidratar, D-247, solo en local, 2026-10-02) | **1.988/1.988** en 99 archivos (+12, `auth-forms-sin-hidratar`: **8 fallan con el código anterior**) | **1.572 ✅ y 1 omitida** sobre base recién sembrada; la primera pasada, sobre la de la comprobación inicial, cayó en **I-185** | Nueva **9/9** en `next dev` y en un build de producción (**6 fallan con el anterior**, en la fuga). Completa con el código inmóvil: escritorio **773/773**; el móvil, cortado por el entorno al cerrarse la sesión anterior, relanzado entero: **246/246** | ✅ | **Solo en local**, listo para publicarse solo (`DEPLOYMENT` §3.3.e) |
| Post-9 anterior (Publicación de D-244 y D-245: `a5d90f9` EN PRODUCCIÓN, sin migración ni pausa, 2026-10-01, 13:45–17:13 UTC) | CI del PR (`36883743652`) y de `main` (`36896303913`) sobre `a5d90f9`: ✅ 2/2, **1.976/1.976** | En los dos CI: **1.572 ✅ y 1 omitida**. Producción en `0080`; `verify:remote` **58/58** antes y después | Completa del candidato **1.009/1.010** en 55,8 min, con el código sin cambios durante la pasada: el único fallo, **I-090**, **aceptado por el dueño**; buscador y cierre **46/46**; I-148 e I-106 no reaparecieron. **I-201** nueva, registrada | ✅ CI 2/2 | **EN PRODUCCIÓN**; la revisión del dueño, **conforme** (23:14–23:18 UTC), sin movimientos contables |
| Post-9 anterior (D-245: la búsqueda pendiente no cancela la navegación elegida —I-199 resuelta— y el aviso en «Cuentas con tu equipo»; I-200 nueva; solo en local, 2026-09-30 en Bogotá) | **1.976/1.976** en 98 archivos (+10, `navigation-start`) | **1.572 ✅ y 1 omitida**: sin cambio de esquema | **16 nuevas** —13 del buscador, que fallan **9** con el buscador anterior, y 3 del equipo, que fallan con la tarjeta anterior—; completa: ver la sección | ✅ | **Solo en local**; candidato para publicar con D-244, **sin autorizar** |
| Post-9 anterior (D-244: «Revisar cuenta» avisa mientras se abre; I-198 e I-199, solo en local, 2026-09-30 en Bogotá) | **1.966/1.966** en 97 archivos, antes y después: el cambio es de interfaz | **1.572 ✅ y 1 omitida**, antes y después: sin cambio de esquema | **5 nuevas** (`cierre-navegacion` 4, `-movil` 1) y las **10 del cierre**: **15/15**; las 5 nuevas, **4 fallan con la lista anterior**. La completa no se repitió | ✅ | **Solo en local**; la causa del incidente, **sin demostrar** (I-198) |
| Post-9 anterior (C0–C7: el cierre de cuentas EN PRODUCCIÓN, `0080` y `edbc778`, 2026-10-01, 00:49–01:07 UTC) | CI del PR (`36798406550`) y de `main` (`36799151910`) sobre `edbc778`: ✅ 2/2, **1.966/1.966** | En los dos CI: **1.572 ✅ y 1 omitida** en 64 archivos. Producción en `0080`; `verify:remote` **55 + 3 rojas a propósito** antes y **58/58** después; C5 **CONTINUAR**, 0 filas tocadas | **No se repitió**: la última completa es la de D-241, **986/989**, aparte de sus repeticiones | ✅ CI 2/2 | **EN PRODUCCIÓN**; la revisión del dueño, **conforme** |
| Post-9 anterior (D-243: el candidato del cierre de cuentas, solo en local, 2026-09-30) | Las de D-242: **1.966/1.966**, sin repetir | Las de D-242: **1.572 ✅ y 1 omitida**, sin repetir. El código es el mismo desde `79c74b2` y la `0080`, desde `855abb8` | La completa de D-241, **986/989**, aparte de sus repeticiones | ✅ El de D-242 | Candidato preparado; **sin push, migración ni despliegue** |
| Post-9 anterior (D-242: la puesta en marcha del cierre de cuentas, revisada; producción en solo lectura, 2026-09-30) | **1.966/1.966** en 97 archivos, sin cambio | **1.572 ✅ y 1 omitida** en 64 archivos (+9: `Z10`..`Z13` en `settlements`). Producción leída en `repeatable read read only` a las 23:15–23:18 UTC: solo recuentos | No se ejecutó: sin cambio de código de la aplicación. La última **completa** sigue siendo la de D-241, **986/989**; sus repeticiones aisladas, aparte | ✅ `verify` exit 0 (lint 0 errores, 2 avisos de siempre) | Revisada, **nada publicado**. Falta la información del dueño (`RUNBOOK` §11.2) |
| Post-9 anterior (D-241: el cierre de cuentas, `0080`, solo en local, 2026-09-30) | **1.966/1.966** en 97 archivos (+18, `settlements.test.ts`) | **1.563 ✅ y 1 omitida** en 64 archivos (+48: `settlements` 44 y `settlements-volume` 4). La `0080` ensayada por la CLI con los privilegios de producción: **CONTINUAR** | ⚠️ **986/989** en 54,3 min: 1 fallo por un commit durante la corrida (repetida, 4/4) y 2 conocidos, I-148 e I-090. Las 10 del cierre, en verde, y otra vez tras la última corrección de textos | ✅ `verify` exit 0 (lint 0 errores, 2 avisos de siempre) | Implementado y probado **solo en local**; la publicación, `RUNBOOK` §11, **sin autorizar** |
| Post-9 anterior (P4–P10: la configuración de ganancias EN PRODUCCIÓN, `0078`, `0079` y `5f84e13`, 2026-09-30, 17:45–18:03 UTC) | CI del PR (`36723630637`) y de `main` (`36754548208`) sobre `5f84e13`: ✅ 2/2 | Producción en `0079`; `verify:remote` **54/54** antes de abrir y después; la comparación de P9 contra la foto de P6, **CONTINUAR** con 4 filas explicadas y ninguna de dinero | Sin E2E: la revisión del dueño con su sesión, conforme | — | ✅ **Publicada.** Interrupción de 12 min 5 s; la pausa, retirada; registros sin errores |
| Post-9 anterior (P4: comprobaciones previas en producción, solo lectura; la pausa NO se instaló, 2026-09-30, 14:08–14:11 UTC) | Sin cambio de código: el candidato `5f84e13` | Producción: `0077`, sin pausa ni gancho; diagnóstico previo **limpio**; `verify:remote` 49 + las 5 en rojo a propósito | No aplica | — | ⏸️ **P4 no ejecutada**: a las 09:10 de Bogotá quedaban 50 min antes de la hora del programador y la ventana necesita ~90 (estimado). Nada instalado; la plataforma sigue abierta. Dos franjas propuestas |
| Post-9 anterior (D-240: I-191 e I-192 corregidas, y el ensayo de P3 repetido, solo en local, 2026-09-30) | **1.948/1.948** en 96 archivos (+61: `gate-data-effects` 28, `earning-recovery` 18, `restore-backup` 14 y 1 en `gate-tools`) | **1.515 ✅ y 1 omitida** en 62 archivos (+5: `restore-backup` 3 y `gate-provenance` 2). Sobre la copia de P3: restaurada con `restore-backup.ts` (**12.360 filas iguales**), `0078`+`0079` en 9,3 s, **P9 en CONTINUAR** y **DETENER** en 8 alteraciones; recuperada con la estructura **idéntica** y el dinero con la misma huella, con privilegios alojados (7 concesiones) y locales (0) | No aplica: sin cambios en `src/` | `npm run verify` ✅ sobre `86e13fc` | ✅ **Corregidas en local, sin publicar.** Candidato `5f84e13`, PR #9 en borrador, CI ✅ **2/2** (`36723630637`). P4 y siguientes, **sin autorizar**; I-190, abierta |
| Post-9 anterior (P3: ensayo sobre una copia de producción restaurada en local, 2026-09-30) | Sin cambio de código: el candidato `30e28c5` | Copia fiel (**12.360 filas iguales**, 0 ajustes de privilegios); `0078`+`0079` en 8,8 s con el **dinero idéntico** y las cinco revocaciones efectivas; recuperación en 0,43 s con el dinero idéntico | No aplica | `verify-remote` contra la copia: 53 + 1 (el cron desactivado en local) migrada; 48 + 1 recuperada, con el del puente | ✅ **P3 pasada en lo que comprueba**, con dos hallazgos para el dueño: la comparación por fila de P9 dirá DETENER por diseño (**I-191**) y la recuperación deja 7 funciones sin `service_role` (**I-192**, más restrictivo) |
| Post-9 anterior (P2: la rama de la publicación, PR #9 y su CI, 2026-09-30) | CI del PR #9 sobre `30e28c5`: ✅ **2/2** (`36660506172`) | Idem, «Migraciones desde cero + pruebas de base de datos» en verde. Producción, sin tocar: `0077`, sin pausa | No aplica | — | ✅ **P2 hecha**: `cac81e8..30e28c5` empujado sin `force`, PR #9 en borrador; la vista previa, en rojo por D-066 exactamente. **D-236 va en ese SHA**, pendiente del dueño. I-190, abierta |
| Post-9 anterior (I-190: la demora de la ficha del vendedor, diagnosticada, 2026-09-30) | Sin cambio de código | Sin cambio de esquema; en producción, solo lecturas | Medida local A/B de la ficha con builds de producción: `cac81e8` y `9a64986` **iguales** (primera apertura 178 frente a 184 ms; mismas 10 llamadas a Supabase) | — | ⚠️ **I-190 abierta, sin causa demostrada**: los registros de este plan no guardan la duración. **No se encontró una regresión atribuible al puente en las comparaciones realizadas.** La navegación del dueño funcionó |
| Post-9 anterior (PB: el puente de la pausa EN PRODUCCIÓN, D-239, `9a64986`, 2026-09-30) | Sin cambio de código en la rama de la publicación: la fusión del puente, 0 archivos. CI sobre `9a64986`: ✅ 2/2 en el PR #8 (`36653356272`) y en `main` (`36654232751`) | Producción sigue en `0077`, sin pausa ni gancho; la base no se tocó | No aplica: el puente no cambia ninguna pantalla con la API normal. En vivo, **36/36** rutas con `/mantenimiento` en 200 | `verify:remote` **49/49** antes y después | ✅ **Publicado** por avance rápido `cac81e8..9a64986`: `dpl_EWVDMtZTmjZmAo3N3wrmt53Qtpu8`, READY a las 01:16:22 UTC, `41ee2474757c` servido. Reversión: `dpl_BtpaT5y83gtFjBJ1DxioNZ5VAAaK` (`cac81e8`) |
| Post-9 anterior (diagnóstico previo de D-237 a D-239 EN PRODUCCIÓN, solo lectura, 2026-09-29, 23:39–23:46 UTC) | Sin cambio de código ni batería local repetida: siguen **1.887/1.887** | Sin cambio de esquema local: **1.510 + 1**. Producción: `0001`–`0077`, sin `0078` ni `0079`; diagnóstico previo **limpio** | No aplica: ninguna pantalla cambió | `verify:remote` **49 OK + los 5 en rojo esperados**, identificados uno por uno | ✅ **P0 y P1 conformes, nada escrito.** Servido `cac81e8` (`b21a1caa33c5`); sin pausa ni gancho. Pendiente: la autorización del puente (PB) |
| Post-9 anterior (la publicación de D-237 y D-238 preparada, D-239, sin migración, solo en local, 2026-09-29) | **1.887/1.887** en 93 archivos (+32 de la pausa, +15 de la comprobación previa de la recuperación, +1 de `mapPgError`) | **1.510 ✅ y 1 omitida** en 61 archivos (+8 de la pausa contra la PostgREST local; +3 de `earning-agreements`: I-184 y el guardia) | Dirigida **103/103** (la pausa y los recorridos de las guardas); la de la pausa también en el puente, 4/4 sobre `0077` y 3/3 sobre `0079`. La completa, no repetida | ✅ exit 0 · lint 0 errores y los 2 avisos de siempre | Solo en local, sin empujar. **Ensayados**: la migración a medias (I-186) y sus dos salidas, los tres escenarios de recuperación, la restauración completa y conciliada (I-183, con I-187 e I-188 corregidas), y el puente (`verify` 1.812, `test:db` 1.452 + 1) |
| Post-9 anterior (revisión de D-237 antes de publicarla, D-238, `0079`, solo en local, 2026-09-29) | **1.839/1.839** en 91 archivos (+16, `earning-precheck.test.ts`: el diagnóstico previo solo lee y no toca tablas nuevas) | **1.499 ✅ y 1 omitida** en 60 archivos (+16: reorganizar, I-180, y quién cambia el acuerdo de equipo, I-181; **12 de ellas fallan con la `0078`**). Segunda pasada sobre la misma base: 1 fallo de `list-order`, **anterior y reproducido en `aa11ad4`** (I-185) | Dirigida **65/65** (`ganancias`, `ganancias-movil`, `equipo`, `equipo-movil`, `owner-users`, `telefono-mascara`) desde la base recién sembrada. La completa, **no** repetida: la de D-237, 966/973, es histórica | ✅ exit 0 · lint 0 errores y los 2 avisos de siempre | Solo en local, sin empujar. **Ensayo de publicación y recuperación**: diagnóstico, `0078` detenida donde dijo, ventana medida, interbloqueo con tráfico (I-182), recuperación con estructura idéntica y restauración conciliada |
| Post-9 anterior (configuración de ganancias, D-237, `0078`, solo en local, 2026-09-29) | **1.823/1.823** en 90 archivos (+30, `commission-tiers.test.ts`, que lee la `0078` para comparar frases; `schemas.test.ts` da un acuerdo al alta de un vendedor) | **1.483 ✅ y 1 omitida** en 60 archivos (+39, `earning-agreements.test.ts`: un modelo independiente contra todas las filas, conservación y la mutación del cerrojo), dos veces | Completa **966/973** en 53,8 min: 2 provocados por este trabajo y corregidos (**18/18** al repetirlos sobre la base que dejó la completa), 3 anteriores (I-090, la hermana de I-164, I-106) y 2 intermitencias ajenas (I-178; I-179, reproducida en `b793016`). Nuevas: `ganancias` (6) y `ganancias-movil` (3) | ✅ exit 0 · lint 0 errores y los 2 avisos de siempre | Solo en local, sin empujar |
| Post-9 anterior (I-174 resuelta: lo que Supabase escribe, también en la redirección a `/login`, D-236, solo en local, 2026-09-28 en Bogotá) | **1.793/1.793** en 89 archivos (+12, `session-proxy.test.ts`): **8 de las 12 fallan con el proxy anterior** y pasan con la corrección, también en 5 pasadas en orden aleatorio | **1.444 ✅ y 1 omitida**, igual que antes: sin cambios de esquema | Subconjunto de 42 (`security`, `owner-users`, `navegacion` y `navegacion-movil`): **42/42** con la base recién sembrada. Con la base como la dejó `test:db`, 40/42: `owner-users:15` y `:43`, **iguales con el proxy anterior** (I-151). Build de producción con GoTrue local: la 307 **ya lleva** el borrado; errores del servidor **2 + 2 → 2 + 0**. Sin la E2E completa | ✅ exit 0 · lint 0 errores y los 2 avisos de siempre | Solo en local, sin empujar |
| Post-9 anterior (I-173 EN PRODUCCIÓN, D-235: `cac81e8`, 2026-09-28) | Sin cambio de código desde el cierre local: **1.781/1.781**; CI del PR (`36461364645`) y de `main` (`36462186190`) sobre `cac81e8` | Sin cambio de esquema: **1.444 + 1**; `verify:remote` **49/49** antes y después | Las 31 suites que abren el detalle del vendedor, **326/327**: I-090 con su evidencia causal (sola, pasa) e I-164 reproducida en las versiones publicadas. En vivo: 35/35 rutas, 7/7 cabeceras, `b21a1caa33c5` servido y 0 errores | ✅ CI 2/2 en el PR | ✅ **DESPLEGADO** (`dpl_BtpaT5y83gtFjBJ1DxioNZ5VAAaK`, 18:01:41 UTC). **Aprobado** por el dueño tras revisar en producción; el caso de una boleta pendiente, **validado solo en local** (no hay ninguna en producción) |
| Post-9 anterior (I-173 resuelta: los estados de «Estado y resumen de pago» por el ancho de la tarjeta, D-235, solo en local, 2026-09-28) | **1.781/1.781** en 88 archivos, igual que antes: el cambio es de maquetación | **1.444 ✅ y 1 omitida**, igual que antes | La prueba nueva **falla con el componente anterior** («se pisan 27 px a 320 px») y pasa con la corrección; `detalle-boleta-composicion` **20/20** sin dejar filas; las 31 suites que abren el detalle del vendedor: **326/327**: el fallo es I-090 (`ventas-por-fecha:163`), que sola pasa —en esa pasada cayó I-164, `:257`—. Capturas: 112 de la tarjeta y 14 de página por fase; después, **0 de 56** medidas con problema | ✅ exit 0 | Solo en local, sin empujar |
| Post-9 anterior (el detalle de boleta administrativo EN PRODUCCIÓN, D-234: `5a53bfc`, 2026-09-28) | Sin cambio de código desde el cierre local: **1.781/1.781**; CI del PR (`36428917877`) y de `main` (`36432724891`) sobre `5a53bfc` | Sin cambio de esquema: **1.444 + 1**; `verify:remote` **49/49** antes y después | El único fallo de la completa (962/963), **I-164, reproducido en la versión publicada** `ee3d793`: 10/24 frente a 6/24 del candidato, la misma línea y la misma firma. En vivo: 35/35 rutas, 7/7 cabeceras, `9344d62d5e40` servido y los 5 selectores de D-234 | ✅ CI 2/2 en el PR | ✅ **DESPLEGADO** (`dpl_28diGFnRGMkFDbAGBMEFLKiLViv2`, 14:01:11 UTC). Revisado por el dueño **como Administrador y como Vendedor**, con sus registros limpios (16:29–16:32 UTC); **como Dueño, no confirmado** en producción |
| Post-9 anterior (el detalle de boleta administrativo, recompuesto, D-234, solo en local, 2026-09-27 en Bogotá) | **1.781/1.781** en 88 archivos (+1, la guarda de las piezas compartidas en `admin-privacy`; comprobada con una mutación) | **1.444 ✅ y 1 omitida**, igual que antes: sin cambios de esquema | ⚠️ **962/963** en 54,1 min: el fallo es **I-164** (`ventas-por-fecha:257`), 18/18 aislado. Nueva `detalle-boleta-admin` **37/37** con seis mutaciones detectadas y **0 filas** también ante fallos; la del vendedor, 18/18. Detalle del vendedor: **84 de 84 capturas idénticas** | ✅ exit 0 | Solo en local: `7e3a4bc`, `87d7371` y la documentación, sin empujar |
| Post-9 anterior (Color v2 y el detalle de boleta del vendedor EN PRODUCCIÓN, D-230 a D-233: `ee3d793`, 2026-09-28) | Sin cambio de código desde el cierre local: **1.780/1.780**; CI del PR y de `main` sobre `ee3d793` | Sin cambio de esquema: **1.444 + 1**; `verify:remote` **49/49** antes y después | Los 3 fallos de la completa (924/927), **reproducidos en la versión publicada** `6943b7f` (I-075, I-106) o con su evidencia causal (I-090). En vivo: 35/35 rutas, 7/7 cabeceras, `087eb866b494` servido y Color v2 en su selector | ✅ CI 2/2 en el PR | ✅ **DESPLEGADO** (`dpl_92arEyyhRL4L8uHLNt1iGjGsn5BA`, 00:23:10 UTC) |
| Post-9 anterior (Color v2 cerrado, los dos tonos de los números y la limpieza de la E2E del detalle, D-232 y D-233, solo en local, 2026-09-27) | **1.780/1.780** en 88 archivos (+16, `color-system-v2`: auditoría **93 de 93**; dos mutaciones) | **1.444 ✅ y 1 omitida**, igual que antes: sin cambios de esquema | ⚠️ **924/927** en 50,7 min: los 3 fallos llevan la firma de **I-075**, **I-090** e **I-106**, y los tres fallan también con `319bdba` (medido). `detalle-boleta-composicion` **18/18** dos veces seguidas sin restablecer la base y con dos fallos simulados: **0 filas** nuevas en `public` | ✅ exit 0 | Solo en local, tres commits más sin empujar |
| Post-9 anterior (colores v2 y el detalle de boleta del vendedor según Figma, D-230 y D-231, solo en local, 2026-09-27) | **1.764/1.764** en 88 archivos (+116, `color-system-v2`; comprobada con tres mutaciones) | **1.444 ✅ y 1 omitida**, igual que antes: sin cambios de esquema | **923/925** en 58,8 min; los 2 fallos, I-148 (reproducido 3/3 **sin** este trabajo) e I-090 (18/18 en aislamiento). Nueva `detalle-boleta-composicion` **16/16**, comprobada con dos mutaciones | ✅ exit 0 | Solo en local, dos commits sin empujar |
| Post-9 anterior (la puerta del lote: `0075`–`0077` y `6943b7f` EN PRODUCCIÓN, P0–P10, D-229, 2026-09-26) | CI **2/2** en el PR #4 (`36208409406`) y en `main` (`36209027409`) sobre `6943b7f` | `0075`–`0077` aplicadas de 01:34:40 a 01:34:57 UTC: delta ensayado con los privilegios de producción (CONTINUAR y 49/49 en local), respaldo **validado** (31 tablas y 11.938 filas iguales), comparación por fila **CONTINUAR** con 0 filas tocadas | En vivo: 40/40 rutas iguales que en P0, 0 × 5xx, 7/7 cabeceras, 0 secretos, `72d03cf65c19` servido y Next 16.3.6; registros sin errores ni ninguna de las cinco frases; `/_next/image`, de Vercel. **P9–P10 con las sesiones del dueño: correctas** —la imagen semanal en 2–3 s, descargar, compartir, orden y paginación—; los registros de la imagen, **leídos en una segunda prueba** (17:38 UTC, iPhone): dos 200 desde `6943b7f`, sin errores; la duración, no disponible | `verify:remote` **49/49** | ✅ **En producción.** Avance rápido `e6c2c5f..6943b7f`, `dpl_8A5qzJkasdV7tt3HtN23YuH1j8Tc`. Reversión: **el puente**, `dpl_EP2hsFeRaE63MjRbQRLukvHk9cQA` |
| Post-9 anterior (S4 del puente cerrada y el puente fusionado en la rama del lote, esto último solo en local, 2026-09-26) | sin cambio: la fusión y la documentación no tocan código | sin cambio de esquema | Producción: la imagen semanal con la sesión del dueño en ~1 s; registros del despliegue con 2 × 200 en la imagen, **0** errores, avisos o 5xx y **0** de las cinco frases; `/_next/image` lo sirve Vercel. Fusión `5f5dace`: árbol **idéntico** al de `628cbdc` y **0 archivos fuera de `docs/`** distintos de `00ee2f6`, el último árbol probado entero (D-226) | no se corrió: ningún archivo de código cambió; lo corre el CI en PB | ✅ **S4 cerrada; I1–I2 hechos.** I3 pasa a PB de la puerta del lote. **Nada empujado** |
| Post-9 anterior (el puente de D-228 EN PRODUCCIÓN, `e6c2c5f`, 2026-09-26) | **1.522/1.522** en Linux, Node 20 y 24; CI 2/2 en el PR #3 | sin cambio de esquema: siguen `0001`–`0074` | Local: **794/798** en `0074` y en `0077`, los cinco fallos reproducidos en `9acbfa8` con 16.3.0. En vivo: 40/40 rutas iguales que antes, 7/7 cabeceras, 0 secretos, `f6773cfc2306` servido y Next 16.3.6 | `verify:remote` **45 + 4** esperados | ✅ **En producción.** Avance rápido `9acbfa8..e6c2c5f`. Reversión: `dpl_7zSzWDRhCKFaiDvbUoJB9A89VPrT`. Pendiente del dueño: la imagen semanal con sesión |
| Post-9 anterior (D-210 EN PRODUCCIÓN, `9acbfa8`, 2026-09-19) | sin cambio de número | sin cambio de esquema | Previas: **19/19** de alineación. PR #2 CI **2/2**; `main` CI **2/2**. En vivo **27/27** rutas, 7/7 cabeceras, 0 secretos, `484ebe210458` servido | `verify:remote` **46/46** | ✅ **En producción.** Avance rápido `6401bd0..9acbfa8`. Reversión: `dpl_5XSSrdetXhFpNoyig8SHEHgfYG7y`. Pendiente del dueño: sesión |
| Post-9 anterior (alineación de campos, D-210, y la prueba de oscuro corregida, solo en local, 2026-09-19) | sin cambio | sin cambio | **19/19** (`formularios-alineacion` 16, `formularios-alineacion-movil` 3). La de oscuro **falló** en `73f3e83` al exigir `.dark` (`false`); con la clase aplicada después del diálogo, pasa, y sin activarla la sonda ve el token claro | eslint de las specs ✅ | ✅ **Solo local.** La evidencia «oscuro» de `73f3e83` no valía; detalle en la nota posterior de D-210 |
| Post-9 anterior (alineación de campos en la misma fila, D-210, solo en local, 2026-09-19) | **1.522 ✅** en 80 archivos (sin cambio de número) | **1.402 ✅ y 1 omitida** en 57 archivos (sin cambio de esquema) | **18/18** nuevas (`formularios-alineacion` 15, `formularios-alineacion-movil` 3). La de Día/Hora **falló con 14 px** antes de `content-start` y pasó después. Relacionadas: crear recordatorio ✅, crear rifa configurable ✅. ⚠️ La casilla «oscuro» de esa pasada **no activaba `.dark`** | ✅ `verify` exit 0 · lint 0 errores y los 2 avisos de siempre | ✅ **Solo local.** Causa corroborada: `FormItem` en `grid` repartía el hueco extra. Figma no se tocó |
| Post-9 anterior (la promoción de Bre-B y «Otros» e I-140 corregida: EN PRODUCCIÓN, D-209, 2026-09-19) | **1.522 ✅** sin cambios; CI **2/2** en el PR (`35457272858`) y en `main` (`35459633957`) | **1.402 ✅ y 1 omitida**, también en **dos pasadas seguidas sobre la misma base**; en el CI, con `admin-privacy` después de las suites de premios, ✅. I-140: reproducida, corregida y cuatro mutaciones detectadas | ⚠️ **778/779** en 46,1 min: la fallida es **I-090** (`:163`, recibido 54); las 8 de Bre-B y «Otros», en verde. Las E2E de cuentas y recordatorios, **46/47** con I-150 (3 de 10 también en `318357c`) | ✅ `verify` exit 0 · `verify:remote` **44 + 2 en rojo** antes y **46/46** después, en producción | ✅ **En producción**: `0073` y `0074` a las 17:53 UTC con respaldo validado y CONTINUAR en cada comparación; `6401bd0` servido a las 17:57 UTC, en vivo en verde y sin errores de ejecución. **Pendiente del dueño:** las comprobaciones con sesión |
| Post-9 anterior (Bre-B y «Otros» en las cuentas para recibir pagos, D-209, `0073` y `0074`, solo en local, 2026-09-19) | **1.522 ✅ en 80 archivos (+25)**: la regla en Zod, cómo se escriben, y la migración leída como texto | **1.402 ✅ y 1 omitida, en 57 archivos (+29)**: `payment-account-identifiers.test.ts`, con la BMP entera y dos transacciones reales | ⚠️ **775/779** en 42,6 min, con las **8 nuevas** en verde. Los 4: **I-090** (`ventas-por-fecha` `:163` y `:247`) e **I-106** (`catalogo-publico-movil:103`), con su firma de siempre, y `premios-ganados:383` (**I-148**). Relanzados sus archivos y los de «Configuración» tras `db:reset` + `seed:local`: **92/93**, y el que falló es otro de «Premios ganados», `:443`, **reproducido en `735eb67` sin D-209** (4 de 5) | ✅ `verify` exit 0 · `verify-remote` **contra la base local**: en la `0072`, 44 OK y **las 2 nuevas en rojo**, lo que dará producción hasta promover; en el escenario B con la `0074`, **46/46**. Contra producción **no se corrió**: el encargo no autoriza leerla | ✅ **Solo local.** Ensayo sobre datos existentes **12/12** (6/6 filas idénticas); escenario B con las 242 funciones idénticas; tres mutaciones detectadas. **I-146** encontrada y corregida; **I-147** registrada. **Nada en producción** |
| Post-9 anterior (historial de premios ganados EN PRODUCCIÓN: `0067`–`0072`, los dos premios y `318357c`, 2026-09-18/19) | Sin cambios: 1.497 (local, I-145) | **CI #35408036412 sobre `318357c`: 1 fallida (I-140, orden de las suites), 1.372 aprobadas y 1 omitida**; en local, 1.373 + 1 | No se repitió; referencia 768/771 con I-075 e I-090 | CI: verificación ✅, base ❌ (I-140) · `verify:remote` **44/44** en producción | ✅ **Puertas 1 y 2**; puerta 3 **desplegada** (`dpl_Fn6UBZjA6vTPbjViHDaV6GGWuemE`, `76a253b25ca1` servido, todo en verde en vivo) y **detenida por el CI**; sin revertir |
| Post-9 anterior (I-145: la procedencia de las fotos de puerta, corregida en local antes de la puerta 1, sin migración, 2026-09-18) | **1.497 ✅ en 80 archivos (+9)**: T6, de dónde viene una foto y si sirve para una puerta | **1.373 ✅ y 1 omitida, en 56 archivos (+15)**: `gate-provenance.test.ts`, con las herramientas de verdad; **las 15 fallaban antes** de corregir | **No se repitió**: no cambia ninguna pantalla. La referencia sigue siendo la de la Etapa 3, **768/771**, con I-075 e I-090 | ✅ `verify` exit 0 · `verify:remote` no se ejecutó: la corrección no lee producción | 🔧 **Solo local**: las dos órdenes del dueño daban CONTINUAR con fotos locales presentadas como de producción; ahora, **sin veredicto**. El ensayo de las seis migraciones, repetido: el mismo delta, byte a byte, y CONTINUAR. **Nada en producción** |
| Post-9 anterior (Etapa 4 del historial de premios ganados: la preparación de la promoción, D-208, sin migración, 2026-09-18) | **1.488 ✅ en 80 archivos (+66)**: la puerta del cargador y el resolvedor aislado (52) y las herramientas de puerta (14) | **1.358 ✅ y 1 omitida, en 55 archivos (+11)**: el ensayo del cargador con el script de verdad, la sonda y el comparador de la «Opción A» | **No se repitió**: la etapa no cambia ninguna pantalla. La referencia sigue siendo la de la Etapa 3, **768/771**, con I-075 e I-090 | ✅ `verify` exit 0 · ⚠️ `verify:remote` **en producción, 41 + 3 en rojo a propósito**: las tres del historial, hasta la puerta 1 | 🔎 **Solo lectura en producción**: el estado real, igual al relevo en lo esencial —el despliegue servido es `6da9bcb`, solo documentación sobre `da81663`—; las dos coincidencias, como las confirmó el dueño; el delta de la puerta 1 ensayado con **todos** los privilegios de producción. **Nada escrito en producción** |
| Post-9 anterior (Etapa 3 del historial de premios ganados: la auditoría, D-208, `0070`, `0071` y `0072`, solo en local, 2026-09-18) | **1.422 ✅ en 78 archivos (+4)** | **1.347 ✅ y 1 omitida a propósito, en 54 archivos (+17; migraciones `0070`, `0071` y `0072`)**: la suite del historial pasa de 61 a **70** y nace la de volumen (**8**, la medición solo a petición) | **768/771** en 45,2 min, sobre base recién sembrada y servidor recién arrancado: los 3 son **I-075** (`back-navigation` `:25` y `:127`) e **I-090** (`ventas-por-fecha:163`), ajenos al historial, y sus dos archivos solos dan **27/27**; las **23** del historial, en verde. La completa del primer cierre también dio 768/771 (I-090 e I-106) | ✅ `verify` exit 0 · `verify:remote` **no se corrió**: el encargo prohíbe cualquier lectura de producción | ✅ **Siete hallazgos** demostrados antes de corregirlos —el aviso que desmentía un premio conservado, el antiguo vendedor que no se podía elegir, una expectativa que se comparaba consigo misma, dos pruebas de concurrencia que no observaban el bloqueo, el inicio operativo al alcance de `anon` y, **ensayando con el privilegio por defecto de producción**, `current_seller_org_ids()` ejecutable por `service_role` (I-143)— y **I-140** e **I-142** registradas. **Nada en producción**; el procedimiento de la Etapa 4, en `RUNBOOK` §9 |
| Post-9 anterior (Etapa 2 del historial de premios ganados: las pantallas, D-208, `0069`, solo en local, 2026-09-17) | **1.418 ✅ en 78 archivos (+37)** | **1.331 ✅ en 53 archivos (+2; migración `0069`)**: la suite del historial pasa de 59 a **61** | Completa **764/765** en 42,6 min: el fallo era `equipo.spec.ts:89`, una prueba existente que buscaba «ganados» en toda la página y encontró el menú y la sección nueva; corregida sin aflojarla, **1/1**, y el archivo **14/14**. Las **17** nuevas, a la primera | ✅ `verify` exit 0 · `verify:remote` **no se corrió**: el encargo prohíbe pruebas contra producción | ✅ **Las cuatro superficies, en local**, y el personal sin un solo dato de cliente. **I-138** —la cobertura contaba sorteos que no podían dar premio— reproducida con la `0068` y corregida con la `0069`; **I-139** —9 px de desplazamiento lateral a 320 px en la barra de filtros compartida— corregida. **Nada en producción** |
| Post-9 anterior (corrección de la Etapa 1 del historial de premios, D-208, `0068`, solo en local, 2026-09-17) | **1.381 ✅ en 76 archivos** (sin cambio) | **1.329 ✅ en 53 archivos (+24; migración `0068`)**: la suite del historial pasa de 35 a **59** | No se corrió: no hay pantallas | ✅ `verify` exit 0 · ⚠️ `verify:remote` **41 verde + 1 rojo a propósito**: `0067` y `0068` no están promovidas | ✅ **Siete hallazgos reproducidos y corregidos**, incluida la carrera de **I-134**, que no estaba cerrada. **I-137 nueva** y anterior a este encargo. Dos errores de método corregidos: medir RLS como `postgres` no mide nada, y una serialización que solo retrasa no es una garantía |
| Post-9 anterior (Etapa 1 del historial de premios ganados, D-208, `0067`, solo en local, 2026-09-17) | **1.381 ✅ en 76 archivos (+6)** | **1.305 ✅ en 53 archivos (+35; migración `0067`)** | No se corrió: no hay pantallas | ✅ `verify` exit 0 · ⚠️ `verify:remote` **41 verde + 1 rojo a propósito**: la `0067` no está promovida | ✅ **En local**: tabla, 4 lecturas, cargador y cerrojo de números. Los **dos** premios reconocidos ensayados de punta a punta: **$1.000.000**, idempotente. I-134 e I-135 resueltas en local; I-136 nueva. **Nada en producción** |
| Post-9 anterior (Etapa 0 del historial de premios ganados, D-208 propuesta, 2026-09-17) | **1.375 ✅ en 75 archivos** (sin cambio: la etapa no toca código) | **1.270 ✅ en 52 archivos** (sin cambio) | No se corrió: no cambia la interfaz | ✅ `verify:remote` **41/41** | 📋 **Diagnóstico**: 5 sondas de solo lectura en el proyecto real, validadas antes en local. Cobertura real: **2** coincidencias, **0** premios registrados, inicio operativo **2026-08-09**. Abre **I-133**, **I-134** e **I-135**. **Nada escrito en producción** |
| Post-9 anterior (premios configurables, Entrega 5 COMPLETA EN PRODUCCIÓN: puertas 1, 2 y 3, 2026-09-17) | **1.375 ✅ en 75 archivos** (sin cambio: el cierre no toca código) | **1.270 ✅ en 52 archivos** (sin cambio) | No se corrió: no cambia la interfaz | ✅ | 🚀 **En producción**: `0058`–`0066` aplicadas, `da81663` desplegado, la rifa real convertida y `verify:remote` **41/41** |
| Post-9 anterior (premios configurables, Entrega 5: Puerta 1 suspendida antes de escribir y la `0066`, quién ejecuta cada función, D-207, 2026-09-17) | **1.375 ✅ en 75 archivos** (sin cambio) | **1.270 ✅ en 52 archivos (+15; migración `0066`)**; dirigidas **374/374** tras corregir DB-15; la cadena desde `0057` con los dos privilegios por defecto, **idéntica** | No se corrió: no cambia la interfaz | ✅ | ⛔→✅ **Puerta 1 suspendida sin escribir nada** (I-132); corrección local sin push ni despliegue; producción sigue en la `0057` y `c48437a` |
| Post-9 anterior (premios configurables, Entrega 5: el aviso de fechas llega también a quien las cambia y la puerta 2 con la sesión del Dueño, `0065`, D-206 corregida, 2026-09-16) | **1.375 ✅ en 75 archivos** (sin cambio de número; F7 reescrita) | **1.255 ✅ en 51 archivos (+1; migración `0065`)** | Dirigida `rifa-fechas-aviso` **4/4** (+1), repetida al final sobre el código definitivo; volver a excluir al actor lo detectan la segunda y la tercera. La completa no se corrió | ✅ | ✅ **Sin desplegar ni push** — rama `feature/premios-configurables`, **solo en local**; producción sigue en la `0057`, la fecha real de la rifa no cambió y no se pidió ninguna puerta |
| Post-9 anterior (premios configurables, Entrega 5: corrección local previa a producción —el instante efectivo y el aviso de las fechas—, `0064`, D-206, 2026-09-16) | **1.375 ✅ en 75 archivos (+12)** | **1.254 ✅ en 51 archivos (+24; migración `0064`)**, tras corregir **M10-01** en la propia migración | Dirigida **52/53** en 6,9 min: la que falló era la **nueva** del borrador, que escribía la fecha antes de que React hidratara el campo; corregida, `rifa-fechas-aviso` **9/9** en tres repeticiones. La completa no se corrió | ✅ | ✅ **Sin desplegar ni push** — rama `feature/premios-configurables`, **solo en local**; producción sigue en la `0057` y la fecha real de la rifa no cambió |
| Post-9 anterior (premios configurables, Entrega 5: auditoría local, puerta de producción y preflight, D-205, 2026-09-16) | **1.363 ✅ en 74 archivos (+26)** | **1.230 ✅ en 50 archivos** (sin migración; J13 en 2054, I-128) | Completa **742/744** en 43,1 min: `back-navigation:25` —la primera en frío, **I-075**— y `ventas-por-fecha:163` —«recibido 54», **I-090**—; aislados, **9/9** y **18/18** | ✅ | ⛔ **Detenida en el preflight de solo lectura**: la rifa real termina el 01/11/2026 (**I-129**) y tiene 25 sorteos sin resultado confirmado (**I-127**). Nada escrito en producción |
| Post-9 anterior (premios configurables, Entrega 4: la transición de una rifa existente, `0063`, D-204, 2026-09-16) | **1.337 ✅ en 73 archivos (+30)** | **1.230 ✅ en 50 archivos (+38; migración `0063`)** | **119/119** en la dirigida; completa **742/744**, y los 2 son **I-090** (`ventas-por-fecha:163` y `:238`), con su firma; aislado, `:163` pasa y `:238`/`:247` se alternan | ✅ | ✅ **Sin desplegar** — rama `feature/premios-configurables`; ninguna rifa real cambió de modo |
| Post-9 anterior (corrección de la Entrega 3: el corte efectivo y el texto de los avisos, `0062`, D-203 Decisiones 9 y 10, 2026-09-16) | **1.307 ✅ en 72 archivos (+11)** | **1.192 ✅ en 49 archivos (+11; migración `0062`)** | **176/176** en la dirigida; completa **738/740**, y los 2 son **I-090** (`ventas-por-fecha:163`) e **I-106** (`catalogo-publico-movil:103`), conocidos y ajenos, y pasan en aislamiento | ✅ | ✅ **Sin desplegar** — rama `feature/premios-configurables`, **solo en local** |
| Post-9 anterior (premios configurables, Entrega 3: el motor, `0061`, D-203, 2026-09-16) | **1.296 ✅ en 72 archivos (+10)** | **1.181 ✅ en 49 archivos (+40; migración `0061`)** | **126/126** en la dirigida de loterías, privacidad, bloqueo de cambios y premios; la completa no se corrió, con el motivo escrito | ✅ | ✅ **Sin desplegar** — rama `feature/premios-configurables`, **solo en local** |
| Post-9 anterior (cierre visual de la Entrega 2: I-123 e I-124, 2026-09-16) | **1.286 ✅ en 72 archivos (+1)** | — (no se repitió por indicación del usuario: no cambia la base) | **36/36** en la dirigida, con las **6** nuevas; la completa no se repitió por indicación del usuario | ✅ | ✅ **Sin desplegar** — rama `feature/premios-configurables`, **solo en local** |
| Post-9 anterior (corrección de la Entrega 2 de premios, D-202, 2026-09-16) | **1.285 ✅ en 72 archivos (+42)** | **1.141 ✅ en 48 archivos (+1; sin migración)** | **732/734**; los 2 son **I-090** (`ventas-por-fecha:163`) e **I-106** (`catalogo-publico-movil:103`), conocidos y ajenos, y pasan en aislamiento | ✅ | ✅ **Sin desplegar** — rama `feature/premios-configurables`, **solo en local** |
| Post-9 anterior (premios configurables, Entrega 2: el panel, D-202, 2026-09-15) | **1.243 ✅ en 68 archivos (+17)** | **1.140 ✅ en 48 archivos (+8; migración `0060`)** | **724/725**; el único fallo es **I-090**, conocido y ajeno, y su archivo pasa **18/18** en aislamiento | ✅ | ✅ **Sin desplegar** — rama `feature/premios-configurables`, **solo en local** |
| Post-9 anterior (corrección de la Entrega 1 de premios, D-201, 2026-09-15) | **1.226 ✅ en 67 archivos (+21)** | **1.132 ✅ en 48 archivos (+20; migración `0059`)** | — (**no hay pantalla de premios**: es la Entrega 2, y el encargo no pedía E2E) | ✅ | ✅ **Sin desplegar** — rama `feature/premios-configurables`, **solo en local** |
| Post-9 anterior (premios configurables, Entrega 1, D-199 y D-200, 2026-09-15) | **1.205 ✅** en 67 archivos (+50) | **1.112 ✅** en 48 archivos (+64; migración `0058`) | — (no hay pantalla de premios) | ✅ | ✅ **Sin desplegar** — rama `feature/premios-configurables` |
| 0 | — | — | — | — | ✅ (documental) |
| 1 | 14 ✅ | — | — | ✅ | ✅ |
| 2 | 14 ✅ | **111 ✅** | — | ✅ | ✅ |
| 3 | **55 ✅** | **143 ✅** | **41 ✅** | ✅ | ✅ |
| 4 | **74 ✅** | **170 ✅** | **72 ✅** | ✅ | ✅ |
| 5 | **101 ✅** | **199 ✅** | **89 ✅** | ✅ | ✅ |
| 6 | **126 ✅** | **238 ✅** | **120 ✅** | ✅ | ✅ |
| 7 | **162 ✅** | **253 ✅** | **142 ✅** | ✅ | ✅ |
| 8 | **162 ✅** | **254 ✅** | **142 ✅** | ✅ | ✅ |
| 9 | **163 ✅** | **266 ✅** | **142 ✅** | ✅ | ✅ |
| Post-9 anterior (la cartera es del vendedor, D-198, 2026-09-14) | **1.155 ✅ en 66 archivos (+14)** | **1.048 ✅ en 47 archivos (+32; migración `0057`)** | **706/710**, con las 23 de privacidad; los 4 son **I-090** (2) e **I-106** (1), que pasan **3/3** solos, y `boleta-cliente.spec.ts:395`, corregida (**3/3** y su archivo **15/15**) | ✅ | 🚀 **DESPLEGADO** (`46b7cf0`, 2026-09-15) · `0057` aplicada al proyecto real · `verify:remote` **27/27** · en vivo **24/24** |
| Post-9 anterior (mensaje propio de «Resultados de la semana», D-197, 2026-09-13) | **1.141 ✅** en 65 archivos (+41) | **1.016 ✅** en 46 archivos (+24; migración `0056`) | **681/683**, con las 9 nuevas; los 2 son **I-090** y pasan **2/2** en aislamiento | ✅ | 🚀 **DESPLEGADO** (`6dd23e5`, 2026-09-13) · `0056` aplicada al proyecto real · en vivo **25/25** en la segunda pasada |
| Post-9 anterior («Reintentar» de la página de error general, D-196, 2026-09-13) | **1.100 ✅** en 64 archivos (+3) | — (no se tocó la base) | **80/80** (`security.spec.ts` 22 · catálogo público 58) | ✅ | 🚀 **DESPLEGADO** (`787e420`, 2026-09-13) · en un navegador contra la base local, **8/8** · abre **I-115** |
| Post-9 anterior (corte pasajero del catálogo público, I-114, D-196, 2026-09-13) | **1.097 ✅** en 62 archivos (+15) | — (no se tocó la base) | **58/58** | ✅ | 🚀 **DESPLEGADO** (`8767f9e`, 2026-09-13) |
| Post-9 anterior (ajuste visual de la imagen semanal, 2026-09-13) | **1.082 ✅** en 60 archivos (+3) | — (no se tocó la base) | — (el cambio no llega a ninguna pantalla: solo al PNG) | ✅ | 🚀 **DESPLEGADO** (`1a6b4af`, 2026-09-13) |
| Post-9 anterior («Resultados de la semana», D-194 y D-195, 2026-09-13) | **1.079 ✅** en 60 archivos (+75) | **992 ✅** en 45 archivos (+10; sin cambios de esquema) | **670/674**, con las 24 nuevas; los 4 son **I-090** (3) e **I-106** (1), conocidos, y pasan **4/4** en aislamiento | ✅ | 🚀 **DESPLEGADO** (`a929e23`, 2026-09-13) · cero migraciones y cero dependencias |
| Post-9 anterior (disposición de «Recordatorios de pago», 2026-09-12) | **1.004 ✅** en 57 archivos (sin cambio) | **982 ✅** en 44 archivos (sin cambio: no se tocó la base) | **34/34** de la pantalla (`configuracion-cobro.spec.ts` 25 · `configuracion-cobro-movil.spec.ts` 9), **+3** de disposición | ✅ | 🚀 **DESPLEGADO** el 2026-09-13, junto con «Resultados de la semana» (`a929e23`) · solo presentación, cero migraciones |
| Post-9 anterior (Etapa 7 del cobro — PRODUCCIÓN, D-193, 2026-09-12) | **1.004 ✅** (sin cambio) | **982 ✅** (sin cambio, con la `0055`) | En vivo: **14/14** tras desplegar | ✅ **24/24** en el proyecto real | 🚀 **DESPLEGADO** (`25cdb5a`) · base de producción **50 → 55 migraciones** |
| Post-9 anterior (Etapa 6 del cobro — auditoría, D-192, 2026-09-12) | **1.004 ✅** en 57 archivos (sin cambio) | **982 ✅** en 44 archivos (**+1**: `P-04b`) | **642/644** + **8/8** dirigidas a los tres anchos nuevos; los 2 son **I-090**, el **mismo par** que la Etapa 5 | ✅ | ✅ **Sin desplegar** — rama `feature/cuentas-y-recordatorios` |
| Post-9 anterior (Etapa 5 del cobro, D-191, 2026-09-12) | **1.004 ✅** en 57 archivos (+36) | **981 ✅** en 44 archivos (+39) | **642/644**; los 2 son **I-090**, conocido y ajeno | ✅ | ✅ **Sin desplegar** — rama `feature/cuentas-y-recordatorios` |
| Post-9 anterior (Etapa 4 del cobro, D-190, 2026-09-12) | **968 ✅** en 55 archivos (+25) | **942 ✅** en 42 archivos (+20) | **635/639**; los 4 son **I-090** (3) e **I-106** (1), conocidos y ajenos | ✅ | ✅ **Sin desplegar** — rama `feature/cuentas-y-recordatorios` |
| Post-9 anterior (Etapa 3 del cobro, D-189, 2026-09-12) | **943 ✅** en 53 archivos (+10) | **922 ✅** en 41 archivos (+33) | **635/637**; los 2 son **I-090**, conocido y ajeno. Sobre servidor y base recién creados | ✅ | ✅ **Sin desplegar** — rama `feature/cuentas-y-recordatorios` |
| Post-9 anterior (Etapa 2 del cobro, D-188, 2026-09-12) | **933 ✅** (+37) | **889 ✅** — no se tocó la base | **626/630**; los 4 son **I-090** (3) e **I-106** (1) | ✅ | ✅ Sin desplegar |
| Post-9 anterior (D-184, 2026-09-09) | **896 ✅** en 50 archivos (+39) | **827 ✅** — no se tocó la base | **597/599** el 09-09 —los 2 son **I-090** e **I-106**, verdes en aislamiento— y **46/46** dirigidas el 09-10, con las **12 nuevas** de pegado real y de los cinco caminos de guardado | ✅ | ✅ **DESPLEGADO** (`9900635`, 2026-09-10) |
| Post-9 anterior (D-182, D-183, 2026-09-09) | **857 ✅** en 49 archivos | — (no se tocó la base) | **escritorio 445** con los 2 de **I-090** · **móvil 130/130**. Doce combinaciones de ancho y tema sin desbordamiento; **I-107** cerrada de rebote | ✅ | ✅ **DESPLEGADO** (`523b4bc`) |
| **Release a producción (2026-09-08, `dcfca8d`)** | — | **`0050` aplicada** al proyecto real, con sonda antes/después: **las 30 cifras de negocio idénticas** y `verify:remote` **17/17** | — | ✅ CI 2/2 | ✅ **DESPLEGADO** — `7a377cc6308c` servido en 1 de 15 fragmentos |
| **Release a producción (2026-09-08, `b30e943`)** | — | **Sin migración**: cero diferencias en `supabase/`, sonda antes/después idéntica | — | ✅ CI 2/2 | ✅ **DESPLEGADO** — `fd3a1e1f16b1` servido en 1 de 15 fragmentos |
| **Release a producción (2026-09-08, `b46c24f`)** | — | **Sin migración**: cero diferencias en `supabase/` | — | ✅ CI 2/2 | ✅ **DESPLEGADO** — `ed0c0f468ac0` servido en 1 de 15 fragmentos |
| **Post-9 (D-179, 2026-09-08)** | **845 ✅** | — (no se tocó la base) | **568/570**; los 2 comprobados: **I-090** y **I-106** (nuevo, ajeno y solo informativo). **+4** de persistencia del diálogo | ✅ | ✅ **Sin desplegar** |
| **Post-9 (D-178, 2026-09-08)** | **845 ✅** | — (no se tocó la base) | **563/566**; los 3 comprobados uno a uno: **I-090 ×2** (39/39 en aislamiento) y uno ambiental del catálogo (15/15). **+4** de diana táctil (3 → 7) | ✅ | ✅ **Sin desplegar** |
| **Post-9 (D-177, 2026-09-08)** | **845 ✅** | — (no se tocó la base) | **560/562**; los 2 comprobados uno a uno: **I-075** (9/9 en caliente) e **I-090** (21/21 con base limpia). **+3** nuevas de diana táctil | ✅ | ✅ **Sin desplegar** |
| **Post-9 (D-176, 2026-09-08)** | **845 ✅** en 49 archivos (+30) | **827 ✅** en 39 archivos (+15) | **557/559** sobre servidor y base recién creados. Los 2 son los de siempre y **se comprobaron uno a uno**: `back-navigation` es **I-075** (caché fría; **9/9 en caliente**) y `reports.spec.ts:305` es **I-090** (acumulación; **pasa en aislamiento**) | ✅ | ✅ **Sin desplegar** |
| **Release a producción (2026-09-08, `a56e408`)** | **815 ✅** | **812 ✅** (sin cambios: cero migraciones) | **escritorio 417/419 · móvil 125/125** sobre servidor y base nuevos; los 2 son **I-090**. **CI 2/2** sobre el commit desplegado | ✅ | ✅ **DESPLEGADO** |
| Post-9 anterior (D-175, 2026-09-08) | **815 ✅** en 48 archivos | **812 ✅** (sin cambios: no se tocó la base) | **escritorio 417/419 · móvil 125/125**, sobre servidor y base recién creados. Los 2 son el par **I-090** de siempre | ✅ | ✅ |
| Post-9 anterior (D-174, 2026-09-08) | **815 ✅** en 48 archivos | **812 ✅** (sin cambios: no se tocó la base) | `filas-seleccionables` **9/9**; de los 4 fallos de la corrida completa, **I-101 ×2 quedan resueltos** y siguen los **I-090 ×2**, que pasan 39/39 en aislamiento | ✅ | ✅ |
| Post-9 anterior (D-173, 2026-09-08) | **815 ✅** en 48 archivos | **812 ✅** (sin cambios: no se tocó la base) | **414 + 123**, con 4 fallos preexistentes y clasificados (I-090 ×2, I-101 ×2) | ✅ | ✅ |
| Post-9 anterior (D-172, 2026-09-08) | **+16** de `cn` | **812 ✅** (sin cambios: no se tocó la base) | suite completa corrida; sus fallos son preexistentes y ajenos | ✅ | ✅ |
| Post-9 anterior (D-171, 2026-09-08) | **796 ✅** | **812 ✅** (sin cambios: no se tocó la base) | **170/170** dirigidas — no se corrió la suite completa | ✅ | ✅ |
| Post-9 anterior (D-170, 2026-09-05) | **791 ✅** | **812 ✅** | **536/539** — los 3 restantes son ajenos y **comprobados** (ver más abajo) | ✅ | ✅ |
| Post-9 anterior (D-169, 2026-09-05) | **772 ✅** | **779 ✅** | **521/525** (los 4 restantes son ajenos y **comprobados**: 2 de `back-navigation` por caché fría —I-075, en caliente **9/9**— y 2 de acumulación por orden de ejecución, `reports` de D-150 y `ventas-por-fecha`, esta con la **misma cifra** que ya registró D-168) | ✅ | ✅ |
| Fotografía anterior (D-168, 2026-09-03) | 749 ✅ | 754 ✅ | 514/516 | ✅ | ✅ |

Reejecución rápida: `npm run verify`, `npm run test:db` y `npm run test:e2e`.

> **Historial (D-291).** Las ejecuciones del 2026-08 al 2026-12-02 se mudaron sin cambios a
> [`history/TEST_RESULTS_2026-08_a_2026-12-02.md`](history/TEST_RESULTS_2026-08_a_2026-12-02.md). Desde
> el 2026-12-02 cada entrega anota aquí, además, sus tiempos reales (`CLAUDE.md` §37.6).


---

## Publicación de la rama `release/rifas-2026-next` en GitHub, sin despliegue (D-302, I-252; sin código funcional ni migraciones) — 2026-12-09

Encargo del dueño: mantener el repositorio público por ahora, dejar I-251 abierta y prioritaria, y publicar solo la
rama candidata para la auditoría de ChatGPT. **CRITICAL acotada** (publicación y configuración de despliegue;
presupuesto 45–60 min). Se reutilizó el escaneo de secretos de la sección siguiente y **no se ejecutaron suites de
regresión, por instrucción del encargo**. Detalle en `HANDOFF.md` §1.a, §1.d.7 y §1.d.8.

### a. Comprobaciones

| Comprobación | Resultado |
|---|---|
| Las 128 versiones de imagen que añade la rama (`git log --raw 1c7cfc4..1a12613`), abiertas una por una en dos revisiones en paralelo | ✅ Ni barra de direcciones, ni hosts de producción, ni tokens, ni elementos del sistema. Personas, teléfonos y cuentas de pago rastreados hasta `scripts/seed.ts`, `scripts/seed-buyer-demo.ts`, la siembra de revisión de B05.6 o las pruebas; ninguno de producción |
| Texto que añade la rama (`git diff 1c7cfc4 1a12613`, sin imágenes ni `package-lock.json`): teléfonos y correos que no estaban en `main` | ✅ 10 teléfonos nuevos: 7 con patrón ficticio y 3 de clientes inventados de `tests/db/seller-handover.test.ts`; ningún correo real nuevo (el único de un proveedor público ya estaba en `main`, I-251) |
| Nombres reales de I-251 (uno como testigo) | ✅ Las mismas apariciones en `main` y en la rama: 9 y 9 |
| Secretos | Reutilizado el escaneo de los 7.040 blobs de la sección siguiente; lo único nuevo después es `vercel.json`, sin secretos |
| `vercel.json` con `git.deploymentEnabled`: `JSON.parse`, `lottery-cron.test.ts` y `gate-tools.test.ts` | ✅ **40/40** (29 s de Vitest); los 10 trabajos programados, sin cambios |
| `qa:affected -- --files vercel.json` | Pide toda la base y 11 de navegador (configuración compartida). **No se ejecutaron**, por instrucción del encargo: la clave nueva solo la lee la integración de Vercel con Git |
| Antes del push (13:54:03 UTC) | `main` = `1c7cfc4`; 3 etiquetas remotas; último despliegue `dpl_J7bcAc1…` (READY, producción); `/login` 200 |
| `git push --no-follow-tags origin refs/heads/release/rifas-2026-next:refs/heads/release/rifas-2026-next` (13:54:13 → 13:54:29 UTC) | ✅ `[new branch]`; la protección de secretos de GitHub no lo rechazó |
| Después (13:54:38 → 13:54:50 UTC) | ✅ SHA remoto = local (`b3398bb`); `main` y `HEAD` en `1c7cfc4`; etiquetas iguales; ramas remotas de 10 a 11; **0 despliegues** en Vercel desde la marca anterior; 0 estados y 0 check-runs en el commit; 0 ejecuciones de Actions; alias de producción en `dpl_J7bcAc1…`; `/login` 200 con la CSP del Supabase alojado; `auth/v1/health` 200 |
| Segundo push, el de este relevo | Mismas comprobaciones; su resultado, en el reporte de la entrega |

### b. Errores encontrados

| # | Síntoma | Causa | Tratamiento |
|---|---|---|---|
| 1 | `cmd //c mklink /J …` desde Git Bash: «El modificador no es válido» | Git Bash convierte `/J` en una ruta | El enlace a `node_modules` del worktree se creó con `New-Item -ItemType Junction` |
| 2 | Un nombre de una captura de U00.1 no está en `scripts/seed.ts` | Viene de la siembra de revisión de B05.6 (`integrante@demo.test`, `B05.6_GUIA_REVISION_MANUAL.md`) | Sin efecto: es ficticio |
| 3 | Un teléfono de `tests/unit/ticket-import-abono.test.ts` (en `main` desde el 2026-08-27) coincide con un archivo suelto del dueño | No se puede saber desde aquí si es de una persona real | Anotado en I-251 para que lo confirme el dueño; no lo añade este push |

### c. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis: referencias, extracción de imágenes, revisión de capturas y rastreo de nombres, teléfonos y correos | ~6 min (08:48:27 → 08:54, hora del equipo); las dos revisiones de capturas, 2 min 15 s cada una, en paralelo | Medido |
| Implementación: `vercel.json` y su commit | ~2 min | Estimado |
| Compilación | 0: ninguna | — |
| Pruebas unitarias | 42 s (08:50:49 → 08:51:31) | Medido |
| Pruebas de base de datos | 0: ninguna | — |
| Pruebas de navegador | 0: ninguna | — |
| Correcciones y repeticiones | < 1 min (el enlace) | Estimado |
| Push y verificación | 47 s (13:54:03 → 13:54:50 UTC) | Medido |
| Documentación | ~5 min (08:55 → 09:00) | Medido |
| **Total** | ~12 min de reloj hasta este relevo (08:48:27 → 09:00), dentro del presupuesto | Medido |

---

## Rama candidata `release/rifas-2026-next`: inventario, secretos y automatizaciones (D-302, sin código ni migraciones, solo en local) — 2026-12-09

Encargo del dueño «Publicación controlada y preparación de la próxima versión». **CRITICAL** (publicación, secretos y
protección de producción; presupuesto 1,5–3 h), **sin suites por instrucción del encargo**: crear una rama desde un
commit existente no las pide (D-291) y las bases no se podían tocar. Todo en solo lectura salvo la rama local y su
commit de relevo, preparado en un worktree temporal. Detalle y guía de lectura en `HANDOFF.md` §1.d.

### a. Comprobaciones de esta sesión

| Comprobación | Resultado |
|---|---|
| `git fetch origin --no-tags` (sin poda) y `git ls-remote origin` | ✅ El remoto no cambió: `main` y `publicar/inventario-comun-d261` en `1c7cfc4`; 8 ramas más, todas ancestras; etiquetas remotas `fase-0`…`fase-2`; sin `release/rifas-2026-next` |
| `git fsck --connectivity-only --no-dangling` | ✅ Sin errores (5,5 s) |
| `git merge-base --is-ancestor` de cada rama local y remota contra `69cef75` | ✅ Todas contenidas salvo `obsoleta/publicar-inventario-comun-d260` (+1, sustituida por `1c7cfc4`); `c935179`, `1c7cfc4`, `b1f8dc1` y `29ff7b8`, ancestros |
| `git rev-list --left-right --count origin/main...69cef75` | 0 por detrás, **84** por delante; `git diff --shortstat`: 708 archivos, +147.661 / −35.705; 20 migraciones nuevas, `0085`–`0104`, todas con «Nota de reversión» |
| Escaneo de los 7.040 blobs de texto alcanzables desde `69cef75` (148 binarios aparte) y de los mensajes de commit | ✅ Sin claves privadas, `.env` reales, volcados, tokens ni claves de producción; solo los JWT públicos de demostración de la Supabase local y contraseñas de siembra y pruebas. ⚠️ **I-251**: datos personales reales de vendedores, ya públicos en `main` (49 s) |
| Capturas de evidencia (128) | Muestra revisada a ojo: datos ficticios de la siembra de QA. No se revisaron todas |
| `gh repo view`, `gh api …/hooks`, `…/environments`, `gh workflow list`, `gh secret list` | ⚠️ Repositorio **público**, sin forks ni webhooks; un flujo de CI solo para `main`; sin secretos; `main` sin protección |
| Vercel, conector en solo lectura (`get_project`, `list_deployments`, `filter_project_envs`) | ⚠️ **I-252**: cada rama empujada crea un Preview; último despliegue de producción `dpl_J7bcAc1…` (`1c7cfc4`); variables → 403 |
| Pila de QA: `select … from supabase_migrations.schema_migrations` en una transacción `read only` | ✅ 104 filas, de la `0001` a la `0104` |
| Pila habitual | Detenida (solo su volumen); no se arrancó: la `0100` es heredada (D-290) |
| `qa:affected -- --files` con los siete documentos del relevo | ✅ «Sin efecto en la aplicación: 7»; nivel AUDIT; 0 unitarias, 0 de base, 0 de navegador |

### b. Errores encontrados

| # | Síntoma | Causa | Tratamiento |
|---|---|---|---|
| 1 | `gh api repos/…/installation` respondió 401 | Esa ruta exige el token de una aplicación de GitHub, no el del usuario | Sin efecto: las integraciones se leyeron por los despliegues y los ambientes |
| 2 | `filter_project_envs` respondió 403 | El conector de Vercel no tiene permiso para listar variables (ya conocido) | Registrado en I-252; lo confirma el dueño en el panel |

### c. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación: lectura, inventario, `fetch`, ascendencia, secretos, automatizaciones y bases | 6 min 46 s (07:56:40 → 08:03:26, hora del equipo) | Medido por reloj; el escaneo, 49 s medidos |
| Implementación: crear la rama y su worktree | < 1 min | Estimado |
| Compilación | 0: ninguna | — |
| Pruebas unitarias | 0: ninguna | — |
| Pruebas de base de datos | 0: solo la lectura de `schema_migrations` | — |
| Pruebas de navegador | 0: ninguna | — |
| Correcciones y repeticiones | 0 | — |
| Documentación: siete documentos y el commit de relevo | ~10 min (08:05:50 → cierre) | Medido el inicio; el cierre, en el reporte |
| **Total** | ~20 min, dentro del presupuesto | Estimado al cierre |

---

## U00.1 — La línea luminosa del catálogo sin corte (I-249) y revisión focalizada de usabilidad (sin migraciones, solo en local) — 2026-12-08

Encargo del dueño tras la revisión de las cuatro identidades. Dos partes: la corrección del corte de la órbita en el
catálogo, **FAST** (presupuesto 20–40 min), y la revisión de usabilidad por tareas, **AUDIT** (20–40 min), cuyo
entregable es `ux-evolution/U00.1_REVISION_FOCALIZADA.md`. Todo en la **pila de QA**; la habitual, detenida y sin
tocar. `5cbf21c` queda como referencia con la etiqueta local `b05.6-i247`. Registros en
`build/qa-runs/2026-12-09T00-50-*`, `T00-54-*` y `T01-07-*` (UTC; hora local = UTC − 5).

### a. Pruebas

| Comando (hora local) | Resultado | Tiempo |
|---|---|---|
| `npm run qa:affected -- --files` con los tres archivos de la corrección | Unitarias de marca y los tres E2E de marca; el `next.config.ts` del dueño, sin commit, queda fuera a propósito (sin `--files` pide la suite completa) | — |
| `vitest` de `brand-theme.test.ts`, con la prueba del velo ajustada a la máscara | ✅ **46/46** | — |
| `qa:e2e -- brand-effects brand-theme brand-components`, motor apagado (19:50:24) | ✅ **23**, 100 omitidas (las de laboratorio y `on`) | 4 min 29 s (compilación 2 min 15 s) |
| Los mismos, `RIFAS_BRAND_ENGINE=lab` (19:54:54) | ❌ **104 ✅, 1 ❌**, 18 omitidas: «portales y estados de pago…» (`brand-theme.spec.ts:232`) no halló «Pagada» → §b 1 | 12 min 27 s |
| Esa prueba sola, laboratorio, `--repeat-each=3` (20:07:51) | ✅ **3/3** | 1 min 25 s |
| `verify:fast` (20:09:22) | ✅ tipos, lint, **2.794/2.794** unitarias | 2 min 1 s |
| Recortes del borde de la portada sobre el CSS final: 03C y 02B oscuras y 03A clara, a 1440 y 390 px (20:16) | ✅ la órbita pasa sin corte detrás de la portada | — |

Sin pruebas de base: ninguna afectada (sin migración ni función). La revisión de usabilidad no corrió suites: midió
pantallas con un script de solo lectura (`build/revision-b056/medir-pantallas.mjs`) y tomó capturas.

### b. Errores encontrados

| # | Síntoma | Causa | Tratamiento |
|---|---|---|---|
| 1 | En la pasada de laboratorio de los tres archivos, la prueba de los estados de pago no encontró «Pagada» en «Mis boletas» | **De la prueba, anterior**: lee solo la primera página de `/seller/tickets`, y las ventas que crean antes las pruebas de `brand-components` (texto agrandado, tipografía del abono, la boleta en el teléfono), más recientes, la llenan. Sola, con la base recién sembrada, pasa 3/3 | **I-250**, abierta: no es de la corrección; la prueba debería filtrar por estado de pago |
| 2 | `verify:fast` falló al editar a mano `brand-themes.css` | Es un archivo generado: la prueba lo compara con el generador | La corrección se escribió en `generate-css.ts` y se regeneró; la máscara usa `black` y no `#000` (la prueba cuenta los colores hexadecimales por bloque) |
| 3 | Las semillas de la revisión fallaron con `node` tras el reinicio de QA (`@/lib` sin resolver) | Importan código de `src/` con alias | Con `npx tsx`, como la primera vez |
| 4 | El recorrido guiado de la primera visita tapaba «Seleccionar varias» en la captura del dueño | Es la primera visita de esa sesión | El script lo cierra antes de capturar; anotado en la propuesta (§6) para la presentación |

### c. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación: contexto de U00, U01.1, D-180, D-198 y Notion, reproducción del corte y su causa | ~4 min (19:36:41 → 19:39:19, primeros recortes) | Medido por reloj |
| Implementación: generador, regeneración, prueba unitaria y recortes después | ~5 min (→ 19:44:41) | Medido por las horas de los archivos |
| Medición de los recorridos (dos roles, dos anchos) y capturas de evidencia | ~5 min (19:45:15 → 19:49:38) | Medido por las horas de los archivos |
| Compilación (`qa:e2e`: 2 min 15 s, 26 s y reutilizada) | 2 min 41 s | Medido |
| Pruebas unitarias, tipos y lint (`verify:fast`) | 2 min 1 s | Medido |
| Pruebas de base de datos | 0: ninguna afectada | — |
| Pruebas de navegador con su reinicio y siembra, sin compilación | 15 min 12 s (pruebas 12 min 43 s; reinicios 2 min 29 s) | Medido |
| Correcciones y repeticiones: la prueba de estados de pago, aislada ×3 | 1 min 25 s (incluida arriba) | Medido |
| Restaurar los datos de revisión y el laboratorio | ~5 min (20:11 → 20:16) | Medido por reloj |
| Documentación: la propuesta, mientras corrían las pruebas, I-249, I-250 y esta entrada | ~20 min, unos 8 fuera de las pruebas | Estimado |
| **Total** | **~45 min (19:36:41 → ~20:22 con el commit)** | Medido por reloj |

Dentro de los dos presupuestos juntos (FAST y AUDIT, 40–80 min). Lo que más pesó: la pasada de laboratorio de
`brand-components` (10 min 30 s), que es la que cubre las cuatro identidades.

---

## B05.6 — I-247: texto agrandado y reflujo en la venta y el pago, con el motor y sin él (D-301, punto 16; sin migraciones, solo en local) — 2026-12-08

Encargo del dueño tras `a0dbda0`, con autorización expresa para corregir I-247 también con el motor apagado, limitada
a la accesibilidad. Modalidad **CRITICAL** (recorrido de pago y piezas compartidas). Presupuesto: 1,5–3 h, más la
regresión completa que pidió `qa:affected`. Todo en la **pila de QA**; la habitual, detenida sin borrar y devuelta en
la `0100`. Registros en `build/qa-runs/2026-12-08T17-19-*` a `T19-28-*` (UTC; hora local = UTC − 5); las mediciones de
la sonda, en `build/qa-runs/i247-*.json`. Detalle: §15 de `ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`.

### a. Pruebas

| Comando (hora local) | Resultado | Tiempo |
|---|---|---|
| Sonda de medición con `qa:e2e` (ocho pasadas, 12:19:44–12:40:13 y 13:19:39): venta, opciones, revisión, éxito y abono a 320, 375 y 390 px con el texto al 100, 150 y 200 %, sin el motor y con el de laboratorio, antes y después del arreglo, y la huella al 100 % | Datos, no veredictos: §15.4. Antes, hasta 196 px fuera de la pantalla (abono, laboratorio, 320 px, 200 %); después, 0 en todo. La huella al 100 % solo cambió en la boleta corrida 7 px (arreglada) | 13 min 7 s (compilación 2 min 42 s) |
| E2E nueva («texto agrandado y reflujo…», I-247) y la de tipografía endurecida, motor apagado, primeras pasadas (ocho, 12:48:34–13:07:48) | ❌ por la prueba y por dos defectos reales: §b | 11 min 19 s |
| La misma, motor apagado (13:10:25) | ✅ **4/4** | 1 min 48 s |
| **Reverso completo** apagado y laboratorio: el arreglo de `src/` quitado con `git stash` (13:12:34 y 13:14:45) | ❌ **3** y ❌ **3**, como debe (apagado: tipografía 9 px, precio a 320 px y 150 % fuera, abono 52 px; laboratorio: 102, 6 y 68 px). Restaurado; SHA-256 12/12 | 3 min 50 s |
| Laboratorio, con la sonda (13:17:02) | ✅ **6/6** | 2 min 31 s |
| **Reverso del foco**: solo la reserva de la barra y `overflow-clip` quitados (13:23:51) | ❌ **2/2**, como debe: venta, 2 tapados al 100 % y 6 al 200 %; abono, 5 al 200 % | 1 min 40 s |
| `RIFAS_BRAND_ENGINE=on` (13:25:46) | ✅ **4/4** | 1 min 44 s |
| WebKit (Playwright 1.62.1, por HTTPS), apagado (13:27:43) | ❌ 2/2: los campos de monto con el foco bajo la navegación inferior, también al 100 % → **I-248**, anterior y ajeno | 1 min 51 s |
| WebKit, apagado, con esos campos anotados y no exigidos (13:30:30) y laboratorio (13:32:10) | ✅ **2/2** y ✅ **2/2**. Anotados: apagado 1 al 100 % y 4 al 200 %; laboratorio 4 y 4 | 3 min 28 s |
| `qa:affected -- --run --files <los 14 de la tarea>` (13:35:20, motor apagado) | Unitarias ✅ **874** (36 archivos, 9 s). Navegador: **SUITE COMPLETA** («el cambio alcanza 131 de 134 archivos E2E») → **1.219 ✅, 1 ❌, 0 intermitentes, 100 omitidas** (las del laboratorio y `on`). El fallo, de la E2E nueva: §b 10. Registros en `build/qa-runs/2026-12-08T18-35-31-089Z` | 46 min 32 s (pruebas 45 min 8 s; reinicio 46 s; compilación 24 s) |
| La E2E nueva tras corregir la prueba, aislada y repetida: `qa:e2e -- brand-components.spec.ts -- -g "texto agrandado" --repeat-each=3`, motor apagado (14:22:27) | ✅ **6/6** | 2 min 51 s |
| La misma, una vez, laboratorio (14:25:25) | ✅ **2/2** | 3 min 17 s (compilación 1 min 56 s) |
| La misma, una vez, motor apagado, para las capturas sin el motor (14:28:52) | ✅ **2/2**. Evidencia: §15.4 de B05.6 | 1 min 47 s |
| `verify` (14:30:58) | ✅ tipos, lint (0 errores; los 2 avisos de siempre), **2.794/2.794**, compilación | 3 min 53 s (compilación 1 min 57 s) |
| La sonda temporal, borrada; `qa:stop` (14:35:07) y la habitual, leída | ✅ `0100` (100 migraciones), sin tocar | 41 s |

**Por qué la suite completa.** Esta vez `qa:affected` la pidió con `--files` y solo los archivos de la tarea: el
resumen de la transacción, la boleta y el diseño de la tarea los usan casi todos los recorridos (131 de 134 archivos).
Es la regla de D-291 (§37.4), no una costumbre. **Sin pruebas de base**: 0 afectadas (sin migración ni función).

### b. Errores encontrados

| # | Síntoma | Causa | Tratamiento |
|---|---|---|---|
| 1 | El foco, con Tab, quedaba debajo de la barra inferior de la venta y del abono (real, también al 100 % y sin el motor) | La barra fija no reservaba su alto al traer lo enfocado a la vista | Regla CSS con `:has()` y el alto medido de la barra en la raíz; no actúa con un campo enfocado |
| 2 | Hacerlo con código al recibir el foco llevaba los campos bajo la cabecera fija | El navegador desplaza **antes** de `focusin` | Se hizo en CSS, que ya rige cuando el navegador desplaza |
| 3 | La tarjeta de la boleta se corría 7 px al enfocarla o abrir sus opciones (real, anterior, sin el motor) | `overflow-hidden` la hacía desplazable y las muescas salen 7 px | `overflow-clip`: recorta igual y no se desplaza |
| 4 | La prueba daba por partida la cuenta atrás de la reserva | Tomaba cualquier `p.flex` | Solo las filas `p.flex.justify-between` del resumen |
| 5 | La prueba exigía a cada botón su alto del 100 % | Un botón de dos líneas pasa a una sola si su fila crece | Los mismos botones que al 100 % y ninguno bajo 44 px por lado; el área tampoco sirve (los que se estiran con la fila se estrechan) |
| 6 | La prueba medía el recorte en el borde del contenido | `overflow` recorta en el del relleno | Caja de relleno, con los px en el mensaje |
| 7 | WebKit: los campos de monto con el foco bajo la navegación | WebKit solo trae a la vista el cursor, sin el `scroll-margin` del campo | **I-248**, abierta; la prueba lo anota en WebKit y no lo exige |
| 8 | La configuración de WebKit en `build/` rompió `next build` (TS5097) | `next build` comprueba los tipos de todo `.ts` del proyecto | Movida fuera del repositorio |
| 9 | Tras `git stash pop` los SHA-256 de los fuentes no coincidían | `autocrlf` los reescribió con CRLF; contenido y parche idénticos | Restaurados desde la copia en LF; 12/12 |
| 10 | En la suite completa, la E2E nueva falló en el éxito de la venta a 320 px y 200 %: «Actualizando la venta…» al 100 % y «Compartir boletas con…» al 200 % | **De la prueba**: el botón principal del éxito dice «Actualizando la venta…» hasta que la venta queda al día, y la prueba tomaba la lista de botones del 100 % antes de eso. Aislada no salía porque llegaba más tarde | La prueba espera el botón «Compartir boletas con…» habilitado antes de medir, como `ventas-pendientes.spec.ts`; aislada ×3 apagado 6/6 y laboratorio 2/2 |
| 11 | La sonda temporal corrió dentro de la suite completa y sobrescribió sus mediciones de «antes» | Estaba en `tests/e2e/` | Restauradas desde la copia; la sonda se borró antes del commit |

### c. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación: dónde se salía, con qué y cuánto (la sonda antes del arreglo y la lectura de los componentes) | ~15 min (12:16:26–12:31) | Estimado, del registro de la sesión |
| Implementación: el patrón en once componentes, la reserva del foco y `overflow-clip`, y la E2E nueva, en parte mientras corrían las sondas | ~30 min | Estimado |
| Compilación (las 29 pasadas de `qa:e2e`: 21 compilaron, de 15 s a 1 min 56 s, y 8 la reutilizaron) y la de `verify` | 11 min 51 s | Medido |
| Pruebas unitarias, tipos y lint (las 874 de `qa:affected` y `verify` sin su compilación) | 2 min 5 s | Medido |
| Pruebas de base de datos | 0: ninguna afectada | — |
| Pruebas de navegador, con su reinicio y siembra, sin compilación: las sondas, las pasadas finales en tres modos, WebKit, la suite completa y las capturas | 65 min 52 s (la suite completa, 45 min 58 s) | Medido |
| Correcciones y repeticiones: las primeras pasadas de la E2E nueva, los tres reversos, el primer WebKit y la E2E nueva tras corregir la prueba (aislada ×3 y laboratorio) | 19 min 46 s (compilación aparte) | Medido |
| Documentación (§15, D-301, I-247 e I-248, la guía, relevo, estado, resultados, Notion), casi toda mientras corría la suite | ~40 min, unos 10 fuera de ella | Estimado |
| **Total** | **~2 h 25 min (12:16:26 → 14:41 con el commit)** | Medido por reloj |

Dentro del presupuesto CRITICAL (1,5–3 h, más 45–80 min de regresión completa). Lo que más pesó: la suite completa
(46 min), que pidió `qa:affected` y no una costumbre, y los 29 reinicios con siembra de la base de QA (~47 s cada uno,
~23 min). Sin pruebas de base: ninguna afectada.

---

## B05.6 — Conformidad tipográfica: la venta y el pago por roles de uso, solo con el motor (D-301, punto 15; sin migraciones, solo en local) — 2026-12-08

Encargo del dueño tras `9079152`. Modalidad **CRITICAL** desde el principio (archivos del recorrido de pago y el
generador del motor; solo cambian clases y CSS generado). Presupuesto: 1,5–3 h. Todo en la **pila de QA**; la habitual,
detenida sin borrar y devuelta en la `0100`. Registros en `build/qa-runs/2026-12-08T15-*` y `T16-*` (UTC; hora local =
UTC − 5); las mediciones, en `build/qa-runs/medicion-*.json`. Detalle: §14 de
`ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`.

### a. Pruebas

| Comando (hora local) | Resultado | Tiempo |
|---|---|---|
| Sondas de medición con `qa:e2e` (seis pasadas, 10:42:04–11:04): las referencias 32/24 y 18 frente a los tamaños de entonces, el texto al 200 % con y sin motor, y la boleta a 320 px | Datos, no veredictos: §14.3 y §14.7. Destaparon dos casos que la primera versión de los roles no cubría (la boleta, 6 px a 320; la cifra del éxito, 2 px fuera a 320) y salieron dos variantes más | 7 min 29 s (6 × reinicio y siembra, ~45 s cada uno) |
| `vitest` de `brand-theme` y `brand-components` | ✅ 105 | — |
| E2E nueva («tipografía de la venta y el pago por rol»), motor apagado (11:08:52) | ❌ 2/2 **de la prueba**: la cifra resaltada de la revisión es hija de una fila flex (se vuelve bloque) y el abono muestra «Abonado antes / Saldo actual» en las dos boletas | 1 min 21 s |
| La misma, corregida (11:11:21) | ✅ 2/2; el 200 % medía con los datos reales | 1 min 1 s |
| La misma, con el 200 % sobre los casos largos, como la sonda (11:13:01) | ✅ **2/2**: quitar las `type-*` no cambia nada en venta, opciones de la boleta, revisión, éxito y abono, a 320, 375, 390, 768 y 1440 px | 1 min |
| `RIFAS_BRAND_ENGINE=lab` (11:14:07) | ✅ **2/2**: cada pieza mide exactamente el contrato (tamaño, interlineado, peso, espaciado y cifras tabulares) en los cinco anchos; sin desbordes, título en una línea, flecha y «⋯» de 44×44, holgura ≥ 8 px en la boleta, cifras largas dentro de su caja | 1 min 18 s |
| `RIFAS_BRAND_ENGINE=on` (11:15:33) | ✅ **2/2** | 1 min 17 s |
| **Reverso 1**, laboratorio con los números a 24 px en todo ancho (sin `ticketnum-compact`) (11:17:09) | ❌ como debe: «boleta 320 px», `holgura` falsa | 1 min 18 s |
| **Reverso 2**, laboratorio con la cifra del éxito a 32 px en todo ancho (sin las dos compactas) (11:18:38) | ❌ como debe: «éxito 320 px $12.500.000», 48 px fuera | 1 min 19 s |
| **Reverso 3**, motor apagado con las reglas `type-*` sin `:root[data-brand]` (11:20:05) | ❌ 2/2, como debe: 36 diferencias en «Opciones de la boleta» a 390 px y en el abono a 320. `registry-extensions.json` y `brand-themes.css` restaurados con su SHA-256, y regenerado idéntico | 1 min 16 s |
| `verify:fast` (11:22:07) | ✅ tipos, lint (0 errores; los 2 avisos de siempre), **2.793** unitarias (+9) | 1 min 1 s |
| `qa:affected -- --run --files <los 15 de la tarea>` (11:23:16, motor apagado) | Unitarias ✅ (30 archivos, 8 s); navegador **514 ✅, 0 ❌**, 0 intermitentes, 100 omitidas, 50 archivos | 20 min 11 s (pruebas 18 min 53 s; reinicio 47 s; compilación 17 s) |
| `brand-components.spec.ts` entera, laboratorio (11:43:36) | ✅ **74** (las 72 de antes y las 2 nuevas), 15 omitidas (las de solo apagado): «⋯», el foco a 320 px y las decisiones A–E siguen en pie con los tamaños nuevos | 11 min 37 s (pruebas 10 min 25 s) |
| `verify` (11:55:20) | ✅ tipos, lint (0 errores; los 2 avisos de siempre), **2.793/2.793**, compilación | 1 min 21 s |
| `qa:stop` (11:56:58) y la habitual, leída: `0100` (100 migraciones) | ✅ | ~40 s |
| Capturas sin el motor para la evidencia comparativa: `qa:start`, la E2E nueva apagada, `qa:stop` (11:59:10) | ✅ 2/2, el mismo 200 % | 3 min 15 s |
| **Arreglo** (lo mostró la captura de 1440 px): la acción principal del resumen, sin rol. Unitaria nueva: ❌ con el rol puesto, ✅ sin él (12:03) | ✅ 60 en `brand-components.test.ts` | — |
| La E2E nueva tras el arreglo, laboratorio y apagado, con `qa:start` y `qa:stop` (12:03:45) | ✅ 2/2 y 2/2 | 4 min 30 s |
| `verify` (12:09:09) | ✅ tipos, lint (0 errores; los 2 avisos de siempre), **2.794/2.794**, compilación | 1 min 29 s |
| La habitual, leída otra vez: `0100` | ✅ | — |

**Por qué `--files`.** Sin él, `qa:affected` pedía la E2E completa y **todas** las pruebas de base solo por
`next.config.ts` («configuración de la aplicación»), que es un cambio del dueño sin confirmar y ajeno a la tarea. Con
los 15 archivos de la tarea: 30 unitarias, **0 de base** y 50 de navegador, que es el alcance real (D-291 y el encargo).

### b. Errores encontrados

| # | Síntoma | Causa | Tratamiento |
|---|---|---|---|
| 1 | La línea resaltada de la revisión salía a 13 px con el motor | Llevaba `type-label` y `type-money-figure` a la vez; decide el orden del CSS | Un rol por línea (`money-figure` o `label`); una unitaria prohíbe dos `type-*` en una misma clase |
| 2 | Con los primeros roles, la boleta a 320 px dejaba 6 px entre números y precio | «Precio de venta» a 12 px ensanchaba la columna del precio de 75 a 82 px | Variante `caption-compact` de 11 px por debajo de 361: 14 px |
| 3 | La cifra del éxito a 24 px se salía 2 px a 320 | El espaciado de −0,8 px de la métrica no basta con ocho cifras en media columna | Variante `metric-compact-narrow` de 22 px por debajo de 361 |
| 4 | El generador dejó de compilar | Comillas invertidas sin escapar dentro de la plantilla del CSS | Escapadas con una barra invertida |
| 5 | Una expresión regular de la unitaria perdió sus barras invertidas | Pasó por un heredoc de Git Bash | Reescrita con el editor (memoria del proyecto) |
| 6 | La E2E nueva falló sin el motor | De la prueba: la cifra resaltada es hija de una fila flex (se vuelve bloque y la caja era ella misma) y el abono tiene el grupo en las dos boletas | La caja es la fila cuando el padre es flex en fila; el abono admite uno o más grupos |
| 7 | El 200 % de la E2E salía menor que el de la sonda | La E2E medía con los datos reales y la sonda con los casos largos | La E2E mide con los casos largos, como la sonda |
| 8 | Con el motor, «Revisar y confirmar» bajaba de 14 a 13 px en el computador | La acción principal del resumen, un `Button`, había tomado el rol `label` de los botones compactos | Sin rol, como el resto de `Button`; una unitaria falla si vuelve; la E2E, repetida en laboratorio y apagado. La pasada de `qa:affected` es anterior al arreglo, que solo actúa con el motor |
| 9 | En las capturas de 1440 px la barra lateral sale más estrecha y con rótulos cortados, y distinta en cada pasada | La prueba viene de 768 px y fotografía a los dos cuadros, a mitad de la animación de `--sidebar-width` | Ninguno: es de la captura, no del producto; anotado en §14.8 |

### c. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación: el Playground B03-T, el registro, los tamaños de la familia de pago y el diseño de las sondas | ~6 min (10:36:38–10:42) | Estimado, del registro de la sesión |
| Implementación: el contrato B05.6-X.4, el generador, los nueve consumidores, las unitarias y la E2E, en parte mientras corrían las sondas | ~25 min (10:46–11:08) | Estimado |
| Compilación (las 16 pasadas de `qa:e2e`: 13 compilaron, de 14 a 26 s, y 3 la reutilizaron) | 4 min 7 s | Medido |
| Pruebas unitarias (`verify:fast`, las de `qa:affected` y los dos `verify` con su compilación) | 3 min 59 s | Medido |
| Pruebas de base de datos | 0: ninguna afectada (sin migración ni función de la base); el encargo pidió no repetirlas | — |
| Pruebas de navegador, con su reinicio y siembra, sin compilación: las seis sondas, la E2E nueva en tres modos, `qa:affected` (50 archivos) y el laboratorio entero | 40 min 53 s | Medido |
| Correcciones y repeticiones: la primera pasada de la E2E nueva (fallos de la prueba), los tres reversos (sin su compilación), las capturas sin el motor y la E2E tras el arreglo del botón (con su arranque y parada de la pila) | 11 min 43 s | Medido |
| Documentación (§14, D-301, I-247, la guía, `ARCHITECTURE`, relevo, estado, resultados, Notion, la evidencia), casi toda mientras corrían las pasadas | ~35 min, unos 12 fuera de ellas | Estimado |
| **Total** | **~1 h 37 min (10:36:38 → 12:13 al cerrar la documentación; el commit, unos minutos más)** | Medido por reloj |

Dentro del presupuesto CRITICAL (1,5–3 h). Lo que más pesó: la pasada de `qa:affected` (20 min, 50 archivos), el
laboratorio entero (12 min), que se corrió porque todo lo nuevo actúa solo con el motor y `qa:affected` corre apagado,
y los dieciséis reinicios con siembra de la base de QA (~46 s cada uno, 12 min 18 s). Sin E2E completa ni pruebas de
base, como pidieron el encargo y D-291.

---

## B05.6 — Decisiones visuales A–E del dueño: la boleta y la cifra de dinero, solo con el motor (D-301, punto 14; sin migraciones, solo en local) — 2026-12-08

Encargo del dueño tras su revisión de `10c2379` («APTO CON OBSERVACIONES»). Modalidad: STANDARD al empezar;
**CRITICAL** en cuanto `qa:affected` marcó tres archivos del recorrido de pago (solo cambian clases). Todo en la **pila
de QA**; la habitual, detenida sin borrar y devuelta en la `0100`. Registros en `build/qa-runs/2026-12-08T13-*` y
`T14-*` (UTC; hora local = UTC − 5). Detalle: §13 de `ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`.

### a. Pruebas

| Comando (hora local) | Resultado | Tiempo |
|---|---|---|
| `vitest` de `brand-components` y `cn` (08:26:46) | ✅ 72 | 14 s |
| `verify:fast` (08:30:41) | ✅ tipos, lint, **2.784** unitarias (+2) | 1 min 22 s |
| `qa:e2e -- brand-components.spec.ts -- -g "decisiones A–E"`, motor apagado (08:41:55) | ✅ 2/2 | 5 min 14 s (compilación 3 min 57 s; reinicio 61 s; pruebas 9 s) |
| La misma, `RIFAS_BRAND_ENGINE=lab` (08:47:27) | ✅ 2/2 | 1 min 47 s |
| **Reverso**, laboratorio con los valores de siempre en el bloque del motor (08:49:42) | ❌ 2/2, como debe (`botonEnLaFila`, `muesca`, `estadoDebajo`); `component-tokens.css` restaurado con su SHA-256 | 1 min 43 s |
| `qa:affected -- --run --files <los 8>` (08:51:37, motor apagado) | Unitarias ✅ (30 archivos, 9 s); navegador **511 ✅, 1 ❌**, 100 omitidas, 50 archivos: `realtime-sync.spec.ts:928` (§c 2) | 19 min 43 s (pruebas 18 min 25 s; reinicio 47 s; compilación 19 s) |
| Esa, aislada, `--repeat-each=3` (09:11:53) | ✅ 3/3 | 2 min 38 s |
| La E2E nueva, `RIFAS_BRAND_ENGINE=on` (09:14:53) | ✅ 2/2 | 1 min 10 s |
| `brand-components.spec.ts` entera, laboratorio (09:16:13) | ✅ **72**, 15 omitidas (las de solo apagado) | 11 min 11 s (pruebas 10 min 6 s) |
| `verify` (09:27:35) | ✅ tipos, lint (0 errores; los 2 avisos de siempre), **2.784/2.784**, compilación | 1 min 22 s |
| `qa:stop` y la habitual, leída: `0100` | ✅ | — |

Holgura entre los números y el precio de la boleta, con el motor («⋯» en la fila): **24 px a 320**, 74 a 375 y 89 a
390 (apagado, con «⋯» abajo: 76, 126 y 141). Números de 107 px a 19 px de letra (320) y de 112 a 21 px.

### b. Errores encontrados

| # | Síntoma | Causa | Tratamiento |
|---|---|---|---|
| 1 | `qa:start`: «No se pudo comprobar qué pila local está corriendo» | Docker Desktop no estaba abierto; al abrirlo se quedó esperando un clic en un aviso de un proceso `docker-mcp.exe` que ya no existía (registro del backend) | Se cerró el Docker Desktop abierto por el agente y se volvió a abrir: listo en 37 s (~8 min 30 s perdidos) |
| 2 | `realtime-sync.spec.ts:928`: el 6.º de 20 abonos no se vio en 10 s en la página del comprador | Intermitente bajo la carga de la pasada de 50 archivos: esa página no usa ninguna pieza cambiada, y aislada pasó 3/3 | Ninguno; anotado aquí |
| 3 | Primer intento de reverso: poner el `TicketCard` de `HEAD` | La prueba habría fallado solo por las marcas `data-*` que no tenía, sin probar nada | Se restauró antes de correr y el reverso se hizo con los valores de siempre en el bloque del motor |
| 4 | Un `sed -i` dejó `seller/carritos/[requestId]/page.tsx` con LF en la copia de trabajo | Git Bash reescribió los finales de línea | Sin efecto: Git guarda LF; `git diff` muestra solo la línea cambiada |

### c. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación: la boleta, las cifras, los roles tipográficos del registro y de Figma, el prototipo B05 (muescas) | ~6 min (08:21–08:27) | Estimado, del registro de la sesión |
| Implementación: 4 tokens, la boleta, 4 cifras y la unitaria; la E2E nueva se terminó mientras arrancaba Docker | ~6 min (08:24–08:30) | Estimado |
| Compilación (las de `qa:e2e`: 237, 48, 19, 13 y 15 s) | 5 min 32 s | Medido |
| Pruebas unitarias (`verify:fast`, las de `qa:affected` y `verify` con su compilación) | 2 min 53 s | Medido |
| Pruebas de base de datos | 0: `qa:affected` no pidió ninguna (sin migración ni función de la base) | — |
| Pruebas de navegador, con su reinicio y siembra: la nueva en tres modos, `qa:affected` y el laboratorio entero | 33 min 3 s | Medido |
| Correcciones y repeticiones: Docker Desktop atascado (~8 min 30 s), el reverso (1 min 43 s), la latencia aislada (2 min 38 s), un `verify` repetido para leer su resumen (1 min 22 s) | ~14 min 13 s | Medido |
| Documentación (§13, D-301, la guía, `ARCHITECTURE`, relevo, estado, resultados, Notion), casi toda mientras corrían las pasadas | ~25 min, unos 6 fuera de ellas | Estimado |
| **Total** | **~1 h 15 min (08:21:10 → 09:34:17 al cerrar la documentación; el commit, unos minutos más)** | Medido por reloj |

Dentro del presupuesto CRITICAL (1,5–3 h). Lo que más pesó: la pasada de `qa:affected` (20 min, 50 archivos) y el
laboratorio entero (11 min), que se corrió porque todo lo nuevo actúa solo con el motor y `qa:affected` corre apagado.
Sin E2E completa ni pruebas de base, como pidieron el encargo y D-291.

---

## B05.6 — Cierre de pendientes: referencias del vendedor, WebKit y Firefox, guía manual (D-301, adenda; sin migraciones, solo en local) — 2026-12-07, por la noche

Encargo del dueño tras su revisión de `ca6008f` («APTO CON OBSERVACIONES»). Modalidad: STANDARD para la comparación, los
navegadores y la guía; **CRITICAL** para el código (recorrido de pago, aunque solo cambian clases; después,
`FocusReveal`). Todo en la **pila de QA**; la base habitual, detenida sin borrar, en la `0100`. Registros en
`build/qa-runs/2026-12-07T23-*` y `2026-12-08T00-*` (UTC; hora local = UTC − 5), `build/b056-referencias-vendedor/` y
`build/b056-webkit/`. Detalle: §12 de `ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md`.

### a. Pruebas

| Comando (hora local) | Resultado | Tiempo |
|---|---|---|
| Referencias: el prototipo B05 a 390 y 1440 px (Chromium, sin conexión) y una prueba **temporal** de laboratorio por las pantallas reales (18:15–18:26) | 30 + 36 capturas; sin errores de JavaScript en el prototipo | ~11 min |
| `npx playwright install webkit firefox` (18:18:51) y una reinstalación forzada de Firefox | WebKit 2336 ✅; Firefox 1538 instalado, **no arranca** (SxS, `mozglue`) | ~1 min 40 s |
| Unitaria nueva de los radios, con y sin el arreglo | ✅ / ❌ 3 sin él | — |
| `qa:e2e -- brand-components.spec.ts -- -g "radios de los diálogos"` apagado, laboratorio y `on` (18:27–18:29) | ✅ 2/2, 4/4, 2/2; sin el arreglo, ❌ en laboratorio | ~2 min |
| `verify:fast` | ✅ 2.782 unitarias | 57 s |
| `qa:affected -- --run --files <los 9 de los radios>` (18:30:05, motor apagado) | Unitarias ✅ (9 s); navegador **505 ✅, 1 ❌**, 100 omitidas, 50 archivos: `formularios-alineacion.spec.ts:236` (§c 1) | 20 min 5 s (pruebas 18 min 38 s; reinicio 47 s; compilación 25 s) |
| La que falló, aislada, `--repeat-each=5` (18:51:13) | ❌ **4 de 5** | 18 s |
| Tras el arreglo de `FocusReveal`: `verify:fast` (18:53:12) | ✅ 2.782 | 57 s |
| FocusReveal (4 nuevas) y «Premios», `--repeat-each=3` (18:54:13) | ✅ «Premios» 3/3 y la de la rueda 3/3; ❌ «con Tab, anidados» 3/3 → **de la prueba** (§c 2 y 3) | 43 s |
| Las cuatro de FocusReveal tras corregir la prueba, ×3 (18:56:26) | ✅ **12/12** | 16 s |
| **Reverso**: `FocusReveal` de `HEAD`, la de la rueda y «Premios» ×3; restaurado con su SHA-256 | ❌ la de la rueda 3/3, «Premios» 1/3 | ~1 min |
| WebKit, motor apagado: `accesibilidad-teclado` y `carrito-anonimo-movil` (18:57–19:08) | Tres intentos sin cargar la aplicación (§c 4 a 6); por HTTPS: **13 ✅, 2 ❌** | ~11 min |
| WebKit, I-246 tras corregir `settleFocus` (19:10:03) | ✅ 2, ❌ 1: «Boletas por rifa», Tab no llega a enlaces en WebKit (§c 7) | 38 s |
| Chromium (control), `accesibilidad-teclado` entero (19:10:46) | ✅ **11/11** | 1 min 17 s |
| WebKit, laboratorio: `brand-components`, lo pedido (19:12:16) | ✅ **15/15** (§b) | 5 min 26 s (pruebas 4 min 21 s; reinicio 46 s; compilación 15 s) |
| `qa:affected -- --run --files FocusReveal.tsx,test-map.ts,accesibilidad-teclado.spec.ts` (19:17:52, motor apagado) | ✅ unitarias (8 s); navegador **163/163**, 14 archivos (teclado, alineación de formularios, la raíz y el conjunto esencial) | 8 min 9 s |
| `verify` (19:26:16) | ✅ tipos, lint (0 errores; los 2 avisos de siempre), **2.782/2.782** unitarias, compilación | 1 min 29 s |
| `qa:stop` y la habitual, leída: `0100` | ✅ | — |

### b. Navegadores

| | Chromium (control) | WebKit automatizado | Firefox |
|---|---|---|---|
| I-244, campana con el teclado (1280 y 390) | ✅ | ✅ | — |
| I-245, fila de tabla y opción de lista | ✅ | ✅ | — |
| I-246, «Estado» y recorrido a 390 por siete pantallas | ✅ | ✅ | — |
| I-246, «Boletas por rifa» | ✅ | No aplica: Tab no llega a enlaces | — |
| FocusReveal: anidados, ratón, dedo, rueda | ✅ | ✅ | — |
| Barra inferior del teléfono (4) | ✅ (regresión) | ✅ | — |
| Laboratorio: barras y paneles, campos compuestos, diálogos, movimiento reducido, desbordes, botones del vendedor | ✅ (B05.6) | ✅ | — |
| Laboratorio: barra del sistema y manifiesto en 4 × 2, contexto de pago sin decoración, ocho combinaciones en cuatro portales | ✅ (B05.6) | ✅ | — |
| Radios de los diálogos de pago y venta (apagado 16/9; laboratorio y `on` 14/8) | ✅ | ✅ (laboratorio) | — |
| Firefox | | | No arranca en este equipo |

### c. Errores encontrados y corregidos

| # | Síntoma | Causa | Arreglo |
|---|---|---|---|
| 1 | `formularios-alineacion.spec.ts:236`: «Número de la boleta» y «Cifras» a 255 px de altura distinta; aislada, 4 de 5 | **Del producto, de B05.6**: tras «Guardar premio» con un error, el foco vuelve al campo y su anillo cambia con una transición; al terminar, `FocusReveal` lo volvía a traer aunque el diálogo ya se hubiera desplazado | El ajuste al terminar la transición, solo si nada se desplazó desde el anterior (D-301, 13); prueba nueva que falla sin él |
| 2 | La nueva «con Tab, anidados»: la fila cortaba 6 px | **De la prueba**: la fila sin relleno arriba y abajo; ningún desplazamiento lo arregla (D-301, 8) | Relleno, como las filas reales |
| 3 | La misma, otra vez 6 px | **De la prueba**: el botón era lo último de la fila; un contorno no amplía lo que se puede desplazar (máximo 80 px, hacían falta 86) | Espacio detrás del botón |
| 4 | WebKit: `--browser=webkit` rechazado | Playwright no lo admite con proyectos en la configuración | Configuración temporal que hereda la del proyecto (`--config`) |
| 5 | WebKit: «Ingresar» desactivado; «SSL connect error» en `https://localhost:3000/_next/...` | La aplicación manda HSTS; el WebKit de Playwright en Windows lo aplica sobre HTTP (Chromium no) | `bypassCSP` no bastó (6); proxy TLS solo en `127.0.0.1:3444` |
| 6 | Con `bypassCSP`, lo mismo | No era la CSP, era HSTS (cabecera leída en la traza) | Ídem |
| 7 | WebKit: «Boletas por rifa» no se alcanza con Tab | WebKit, como Safari por omisión, no lleva Tab a los enlaces (página mínima: Chromium sí, WebKit no) | Ninguno: limitación de WebKit, documentada |
| 8 | WebKit: el recorrido a 390 cortaba 3 px en «Acciones para Julian Vargas» | **De la prueba**: medía dos cuadros después del foco, con el anillo aún creciendo; medido después, entero | `settleFocus` espera también a que termine la transición del indicador |

### d. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación: `LEEME`, el prototipo, las capturas reales, la comparación de los 15 escenarios, los datos de la red para el teléfono | ~17 min (18:13–18:30) | Estimado, del registro de la sesión |
| Instalación de WebKit y Firefox | ~1 min 40 s (18:18:51–18:20:30) | Medido |
| Implementación: los radios y sus pruebas; el arreglo de `FocusReveal` y sus pruebas nuevas | ~15 min | Estimado |
| Compilación (las de `qa:e2e`: 25, 17, 19, 17, 15 y 16 s; las demás, reutilizadas) | ~1 min 50 s | Medido |
| Pruebas unitarias (`verify:fast` ×2, las de `qa:affected` ×2 y `verify` con su compilación) | ~3 min 40 s | Medido |
| Pruebas de base de datos | 0: `qa:affected` no pidió ninguna (sin migración ni función de la base) | — |
| Pruebas de navegador: regresión de los radios 20 min 5 s; alcance de `FocusReveal` 8 min 9 s; WebKit apagado 2 min 19 s y laboratorio 5 min 26 s; enfocadas en Chromium ~5 min | ~41 min | Medido |
| Correcciones y repeticiones: «Premios» y `FocusReveal`, las dos correcciones de la prueba nueva, el reverso, los tres intentos de WebKit sin cargar, `settleFocus` | ~22 min (18:50–19:12) | Medido por reloj |
| Documentación (guía, §12, decisiones, incidencias, `TESTING`, relevo, estado, resultados, Notion), casi toda mientras corrían las pasadas | ~45 min, unos 15 fuera de ellas | Estimado |
| **Total** | **~1 h 32 min** (18:13:20 → ~19:45) | Medido por reloj |

Dentro del presupuesto CRITICAL (1,5–3 h). Lo que más pesó: la regresión de los radios (20 min) y hacer que WebKit
cargara la aplicación (tres intentos, ~11 min). Sin regresión completa ni pruebas de base, como pidió el encargo y
D-291.

## B05.6 — Design System Conformance (D-301, sin migraciones, solo en local) — 2026-12-07

Modalidad: **CRITICAL** desde el arranque (toca el layout raíz —todas las pantallas—, dos piezas del recorrido de pago
del vendedor y cambia producción en tres puntos autorizados: I-244, I-245, I-246). `qa:affected` con los archivos de la
fase: **CRITICAL**, alcance **AMPLIADO** (esqueleto de la aplicación; también `next.config.ts`, un cambio del dueño
anterior a la fase y sin confirmar): unitarias, base y E2E **todas**. Todo sobre la **pila de QA**; la base habitual,
detenida sin borrar y sin tocar, en la `0100`. Registros en `build/qa-runs/2026-12-07T20-*` a `T2*-*` (UTC; hora local
= UTC − 5) y en `build/b056/`.

### a. Arranque (CRITICAL, D-291)

| Comando | Resultado | Tiempo |
|---|---|---|
| `qa:start` (15:32:14) y `qa:reset` | ✅ la pila de QA; la habitual, detenida sin borrar | 41 s y 47 s |
| `test:db` (todas) | ✅ **1.876, 1 omitida**, 75 archivos | 6 min 30 s (389 s de pruebas) |
| `verify` | ✅ tipos, lint, unitarias y compilación | 1 min 31 s |

### b. Al trabajar

| Comando | Resultado |
|---|---|
| Huella nueva del motor apagado `motor-apagado-conformidad` (barra del sistema, manifiesto, pestañas, cuenta del vendedor, campana, opción de lista y fila de tabla), **antes de tocar el código** | Escrita y comparada: **estable 2/2** |
| Bloque A, pasadas enfocadas del laboratorio (`qa:e2e -- brand-components.spec.ts -- -g …`) | ✅ la barra y el manifiesto en las ocho combinaciones, las pestañas, la cuenta en contexto de pago. **Hallazgo:** a 1440 × 844 el panel de opciones de una boleta se desplaza y «Asignar al cliente» quedaba con el contorno cortado abajo → I-246, bloque B |
| Bloque B, `qa:e2e -- accesibilidad-teclado.spec.ts …` (motor apagado; con `configuracion-cobro`, `equipo`, `realtime-sync`, que buscaban la campana como `link`/`button`) | ✅ tras dos correcciones: «Boletas por rifa» y «Por vendedor» sin motor, pegadas al borde de una fila sin relleno → `ReportNav` con el contorno por dentro (§e 5); I-244 a 390, una carrera de la prueba (§e 6), luego **6/6** con `--repeat-each=3` |
| **Reverso** (las correcciones del bloque B deshechas con `reverse-b056.mjs`, y restauradas comprobando su SHA-256, 5/5) | ❌ **4 unitarias** y **5 E2E** fallan sin las correcciones (I-244 a 1280, I-245 fila, I-245 `OptionList`, I-246 pestaña, I-246 recorrido); «Estado» pasa sin motor, como en B05.5 |
| Laboratorio, los 4 archivos de marca y teclado, 1.ª pasada (16:11:37 → 16:23:18, 11 min 41 s; compilación 38 s) | ⚠️ **100 ✅, 4 ❌**, 18 omitidas (§e 1 a 4) |
| Las 6 que fallaron o tocaban lo corregido, base recién sembrada (16:29:38, 2 min 1 s; compilación 37 s) | ✅ **6/6** |
| La de los cuatro portales, con el botón principal (`--no-reset`) | ✅ **1/1** (33 s) |
| `npm run verify:fast` (16:34:24) | ✅ tipos, lint, **2.779/2.779** unitarias en 143 archivos; 56 s |

### c. Validación final

| Comando | Resultado | Tiempo |
|---|---|---|
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- accesibilidad-teclado brand-components brand-effects brand-theme` (16:34:56; base recién sembrada; compilación reutilizada) | ✅ **104 ✅, 0 ❌, 0 intermitentes**, 18 omitidas (motor apagado y `on`). Las ocho combinaciones de cada portal, la conformidad de B05.6, el foco a 390 y 1440 sin recortes (lo único anotado: filas más anchas que su tabla a 390 en `/owner/raffles` y `/owner/sellers`, que se ven desde su inicio) y sin desborde a cuatro anchos | 11 min 17 s |
| `RIFAS_BRAND_ENGINE=on npm run qa:e2e -- <los mismos 4>` (16:46:18) | ✅ **10 ✅, 0 ❌**, 112 omitidas: I-244, I-245 e I-246 con la identidad configurada, el dueño en claro (B05.5) y el catálogo con la raíz nueva (B05.3) | 2 min 1 s (compilación 18 s) |
| `npm run qa:e2e` (E2E completa, motor apagado), 1.ª (16:48:20) | ❌ **no llegó a las pruebas**: la siembra falló con `PGRST002` («Could not query the database for the schema cache») justo después del reinicio (§e 9) | 45 s |
| La misma, 2.ª (16:49:15) | ⚠️ **1.205 ✅, 1 ❌, 0 intermitentes**, 100 omitidas de 1.306. El fallo, la huella nueva de B05.6, **por los datos de la suite** (§e 8). Las huellas de B05.1 a B05.5 y las de `brand-effects` y `brand-theme`: **idénticas**. I-243 (`cabecera-contextual` :101) e I-148 (`premios-ganados` :383 y :443): **pasaron** | 44 min 1 s (pruebas 42 min 54 s; compilación 16 s) |
| La huella de §e 8, ya independiente de los datos, sobre la base que dejó la suite (`--no-reset`, `--repeat-each=2`, 17:34:47) y sobre una recién sembrada (17:35:05) | ✅ **2/2** y **2/2** | 14 s y 1 min 4 s |
| Rutas estáticas con el motor apagado: la compilación de la huella inicial (antes de tocar nada, `build/qa-runs/2026-12-07T20-42-05-170Z`) frente a la de la regresión (`T21-49-16-353Z`) | ✅ **Idénticas**, 9 y 9: `generateViewport` en la raíz no lee ninguna cookie sin motor. Con `on`, también 9 | — |
| `npm run verify` (17:36:14) | ✅ tipos; lint 0 errores y las 2 advertencias de siempre; **2.779/2.779** en 143 archivos; compilación | 1 min 26 s |
| `npm run qa:affected` | **CRITICAL**, alcance **AMPLIADO** (configuración de la aplicación, esqueleto): unitarias, base y E2E **todas**. Cubierto con las pasadas de arriba y el `test:db` del arranque (la fase no toca la base, ni una consulta, RPC o API desde entonces) | ~1 min |
| `npm run qa:stop` (17:38:14) | La pila de QA, detenida con su volumen; la habitual, arrancada: sigue en la `0100` (comprobado en `supabase_migrations`) | — |
| Safari y Firefox | **No se ejecutaron** (§e 7) | — |

El `next.config.ts` del dueño (sin confirmar) entra en cada compilación, como en las entregas anteriores.

### d. Conformidad entre portales (lo que mide la prueba nueva)

Los cuatro portales (vendedor, dueño, comprador, catálogo) en las ocho combinaciones, a 1440 px: identidad y apariencia
de la raíz, barra del sistema = lienzo, contexto (operativo 0,25 · comprador 0,55 · catálogo 1), letra del cuerpo y del
título iguales, y el botón principal («Crear boletas», «Nueva rifa», «Ingresar», el del catálogo) con el color de acción
de la identidad, su texto, radio 8 px y peso 500 en los cuatro: **32/32 iguales**. Matriz en
`docs/ux-evolution/B05.6_DESIGN_SYSTEM_CONFORMANCE.md` §4.

### e. Errores encontrados y corregidos

| # | Qué pasó | Causa | Arreglo |
|---|---|---|---|
| 1 | Laboratorio: la prueba de B05.3 «sin apariencia pedida…» esperaba la barra blanca en `/login` (`#ffffff`) y recibió `#f9fcfd` | **De la prueba**: B05.6 cambia la raíz a propósito (D-301, 1) | Espera el lienzo claro de la identidad; también la de `on` (B05.3), que esperaba el blanco |
| 2 | Laboratorio, 1440 × 844: «Editar precio», arriba del panel de opciones desplazado, con el contorno cortado al volver a él con `Tab` | **Del producto** (I-246): `Button` anima su foco (`transition-all`); al recibirlo, el contorno todavía no medía 3 + 3 px y `FocusReveal` desplazaba de menos. Las opciones, que no animan, pasaban | `FocusReveal` mide otra vez al terminar la transición del indicador (`transitionend` de `outline-*` o `box-shadow`). La pasada anterior es el reverso |
| 3 | Laboratorio: la prueba nueva entre portales leyó la intensidad como `.25` | **De la prueba**: el valor de la variable CSS, sin normalizar | Se compara como número |
| 4 | Laboratorio: `brand-theme.spec.ts:232` no encontró «Abonada» ni «Pagada» en «Mis boletas» | **De la prueba nueva de B05.6**: creaba 8 boletas del vendedor 1 sin borrarlas y sacaban de la primera página las sembradas con abonos | Una sola boleta para las ocho combinaciones, borrada al final (`try/finally`) |
| 5 | Bloque B, sin motor: «Boletas por rifa» y «Por vendedor» de reportes con el anillo cortado | **Del producto**: la primera y la última pestaña van pegadas al borde de una fila sin relleno; desplazar no basta para un contorno de fuera | `ReportNav`: contorno de 2 px por dentro también sin motor (autorizado, I-246) |
| 6 | Bloque B: I-244 a 390 falló una vez | **De la prueba**: pulsaba `Fin` antes de que Radix pusiera el foco en la primera opción al abrir con el teclado | Espera el foco en «Marcar como leídas» antes de `Fin`; 6/6 |
| 8 | Regresión: la huella nueva `motor-apagado-conformidad` cambió en «Mi cierre de cuentas»: un bloque más de 448 × 56 | **De la prueba**: con más de una rifa del vendedor la página muestra su selector (`raffles.length > 1`, `max-w-md`), y la suite ya había creado muchas; la huella se tomó con una sola. No es del contexto de pago | La medida omite el selector (`#settlement-raffle`) y guarda lado, ancho, alto y el espacio con el bloque anterior en lugar de posiciones absolutas. **El valor esperado se derivó, sin medir otra vez, de la huella tomada antes de los cambios** (mismos lados, anchos, altos y espacios de 0, 24 y 24). 2/2 con y sin selector |
| 9 | Regresión, 1.ª: la siembra cayó con `PGRST002` | **Del entorno**: PostgREST todavía cargaba la caché del esquema tras el reinicio (de la misma familia que el Kong 502 tras un reinicio, `TESTING`) | Se relanzó una vez, sin cambios: pasó |
| 7 | WebKit: `Protocol error (Page.overrideSetting): Unknown setting: PushAPIEnabled` | **Del entorno**: Playwright 1.62.1 espera WebKit 2336 y hay 2311; Firefox no está | No se instaló nada (descarga sin autorización): **sin Safari ni Firefox** |

Ninguna prueba se quitó ni se relajó. Las pruebas nuevas se validaron con pasadas enfocadas de `qa:e2e` (compilación
optimizada local), **no contra `next dev`** como pedía el encargo: ver §f.

### f. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación (encargo, fuentes, Git, HANDOFF, el inventario de B05.5) | ≈ 1 min 20 s antes del arranque (15:30:54 → 15:32:14) y lo que se leyó durante él | Medido / estimado |
| Arranque CRITICAL (`qa:start`, `qa:reset`, `test:db`, `verify`) | 9 min 29 s (15:32:14 → 15:41:43) | Medido |
| Huella del motor apagado, antes de cambiar nada | ≈ 3 min 38 s (→ 15:45:21) | Medido por marcas |
| **Bloque A** (presupuesto anunciado: 45 min) | **10 min 25 s** (15:45:21 → 15:55:46) | Medido |
| **Bloque B** | **15 min 43 s** (15:55:46 → 16:11:29), incluido el reverso | Medido |
| **Bloque C** | **22 min 3 s** (16:11:29 → 16:33:32): la 1.ª pasada del laboratorio (11 min 41 s), sus cuatro fallos y las dos pasadas de comprobación | Medido |
| **Validación final** | **1 h 4 min 42 s** (16:33:32 → 17:38:14): `verify:fast` 56 s, laboratorio 11 min 17 s, `on` 2 min 1 s, la E2E completa 45 s + 44 min 1 s, la huella 1 min 18 s, `verify` 1 min 26 s | Medido |
| Compilación | 38, 37, 18 y 16 s en las pasadas; las demás reutilizadas; la de `verify`, 6 s | Medido |
| Pruebas unitarias | 27 s en `verify:fast`; 33 s en `verify` | Medido |
| Pruebas de base de datos | 6 min 30 s (`test:db` del arranque, 389 s de pruebas) | Medido |
| Pruebas de navegador | 44 min 1 s la E2E completa; 11 min 17 s y 11 min 41 s los laboratorios completos; 2 min 1 s `on`; ≈ 10 min las enfocadas de A y B | Medido / estimado (A y B) |
| Correcciones y repeticiones | 2 min 1 s, 35 s y 1 min 18 s las repeticiones; 45 s la siembra fallida | Medido |
| Documentación | ≈ 35 min, casi toda mientras corrían las pasadas, y ≈ 12 min al cierre | Estimado |
| **Total** | **2 h 9 min 56 s de reloj (15:30:54 → 17:40:50, antes del commit de la fase)** | Medido por marcas |

Las etapas se solapan (la documentación se escribió mientras corrían las pruebas): su suma pasa del total.

**Presupuesto.** CRITICAL con regresión completa: 1,5–3 h + 45–80 min = 2 h 15 min – 4 h 20 min. **Dentro.** El
bloque A cerró en 10 min 25 s de 45 anunciados. **Para B y C no se anunció un presupuesto propio al empezarlos** (solo el
de A); no se fija ahora uno a posteriori: se miden contra el marco CRITICAL. La E2E completa fue la etapa más larga,
como en B05.4 y B05.5. **Desviación del encargo:** las pruebas nuevas se validaron con pasadas enfocadas de `qa:e2e`
(compilación optimizada local, base sembrada) y no contra `next dev`; la memoria del proyecto y B05.5 (§e 3) registran
cuelgues y recompilaciones de `next dev` a mitad de una pasada, y la optimizada es la que pide D-291 para la regresión.

---

## B05.5 — Management Experience & Design System Adoption (D-300, sin migraciones, solo en local) — 2026-12-07

Modalidad: empezó y terminó **STANDARD** (D-291 y el encargo: «escalar solo por riesgo real»; presentación del portal
del dueño, sin migración, dinero, permisos ni estados). `qa:affected` con **los 16 archivos de la fase** sugiere
**CRITICAL** por la ruta de cuatro archivos (`inventory/CreationModeSwitch`, `inventory/GenerationRunsList`,
`sellers/handover/HandoverResolveDialog`, `settlements/SettlementAccountsList`: «dinero, ganancias, inventario o
permisos»), **0 pruebas de base** y la **E2E completa** (el cambio alcanza 124 de 133 archivos: `DataTable`, `NavLinks`,
`BottomNav` y la regla de foco son compartidos). **No se subió el nivel**: el diff de esos cuatro archivos es solo de
clases y comentarios (ni una condición, consulta, importe o permiso; `git diff -U0` en §a), y el encargo pide escalar
solo por riesgo real. Se corrió lo que `qa:affected` pide: las unitarias (todas, en `verify:fast` y `verify`) y la E2E
completa con el motor apagado (`qa:e2e`); **ninguna prueba de base** (pide 0). Todo sobre la **pila de QA**; la base
habitual, detenida sin borrar y sin tocar, en la `0100`. Registros en `build/qa-runs/2026-12-07T17-*` a `T20-*` (UTC;
hora local = UTC − 5) y en `build/b055/`.

### a. Al trabajar

| Comando | Resultado |
|---|---|
| `npm run qa:e2e -- brand-components.spec.ts -- -g "<la prueba nueva>"` **antes de tocar el código** (motor apagado; 12:48:54, 2 min 21 s: reinicio 47 s, compilación 82,5 s) | Escribe la **huella nueva** `motor-apagado-dueno` (selector de modo a 1280 y 390, el enlace «Revisar» de la lista de cuentas y la disposición de la cuenta de un vendedor); Playwright marca ❌ la prueba que escribe una huella que no existía |
| La misma, **todavía antes** del cambio, con la huella borrada y `--repeat-each=2` (12:51:36, 14 s, compilación reutilizada) | La 1.ª repetición la vuelve a escribir (❌ por lo mismo) y la 2.ª la compara: ✅ **estable** |
| Sondas temporales de foco (`sonda-owner.json`, `sonda2-owner.json`, `sonda2-admin.json` en `build/b055/`; contra `next dev` del laboratorio, borradas) | Las paradas de Tab sin la regla de foco del motor en 19 pantallas del dueño y 5 del administrador (§4 del documento); ningún control inalcanzable |
| `npm run verify:fast` (12:57:26) | ✅ tipos, lint de lo cambiado (0 errores), unitarias relacionadas; 59 s |
| `npm run qa:affected` con los 16 archivos de la fase | Sugiere **CRITICAL** por la ruta (ver arriba), **0 pruebas de base**, **E2E completa** (124 de 133 archivos) |
| Laboratorio contra `next dev` (`RIFAS_BRAND_ENGINE=lab npm run dev:local` y Playwright sobre él; las pruebas nuevas de B05.5), 1.ª (13:01, 7 min) | 3 ✅, **3 ❌** (§e 1 y 2), 2 omitidas |
| La misma, 2.ª (13:08:30, 17 min 54 s) | 2 ✅ (sin desborde), **2 ❌** (§e 3 y 4), 1 omitida (`on`) |
| Sonda temporal de las pestañas de reportes a 390 (`zz-probe-reportnav.spec.ts`, borrada; ≈ 13:27) | Con Tab, el desplazamiento de la fila sigue en 0 y la pestaña queda a medias; `scrollIntoView` la muestra entera → **I-246** (anterior a la fase) |
| Laboratorio optimizado, los tres archivos de marca, 1.ª (`RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- <los tres>`; 13:29:48, reinicio 48 s, compilación 60 s; **detenida** a las 13:57:40) | 58 ✅ y **3 ❌** hasta detenerla (§e 5 y 6); entre las ✅, las ocho combinaciones del dueño, la paridad con el administrador y el foco a 390 en oscuro |
| Experimento A: la prueba del vendedor aislada, `--repeat-each=3`, y la sonda de `/owner/users` (13:57:58, 4 min 56 s, compilación reutilizada) | **3/3 ❌**, las tres por «Close context» (§e 6); la sonda, 3/3 |
| Experimento B: la misma con `--trace=off`, `--repeat-each=2` (14:02:58, 49 s) | ✅ **2/2** |
| Experimento C: la misma con la traza sin capturas, `--repeat-each=3` (14:04:57, 1 min 29 s) | ✅ **3/3** |
| Experimento D: la sonda de `/owner/users` con y sin `scroll-margin` inyectado (14:07:22) | Igual en los dos: «Estado» entero, desplazamiento 0, contorno cortado 4,7 px (§e 5) |

### b. Con el motor en laboratorio (`RIFAS_BRAND_ENGINE=lab`) y encendido (`on`), compilación optimizada

| Comando | Resultado |
|---|---|
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-components.spec.ts brand-effects.spec.ts brand-theme.spec.ts`, 2.ª pasada completa, tras §e 5 y 6 (14:08:56, 10 min 15 s: reinicio 47 s, compilación reutilizada) | ✅ **93, 0 ❌, 0 intermitentes**, 17 omitidas (motor apagado y `on`), en 9 min 24 s. Entre las 93, todas las de B04.1 a B05.4 con las marcas nuevas en las piezas compartidas —la del vendedor de B05.4 incluida— y las de B05.5: las ocho combinaciones del dueño, la paridad con el administrador, el foco a 390 y 1440 en claro y oscuro y sin desborde (03C claro, 02B oscuro). Registros en `build/qa-runs/2026-12-07T19-08-56-505Z` |
| Paradas anotadas de lado dentro de algo que se desplaza de lado (I-246), en esa pasada | 390 claro: las filas de `/owner/raffles` y `/owner/sellers` (más anchas que su tabla), «Boletas por rifa» y el botón de orden «Estado»; 390 oscuro: «Boletas por rifa»; 1440: ninguna |
| `RIFAS_BRAND_ENGINE=on npm run qa:e2e -- <los tres>` (14:19:46, 1 min 47 s, compilación 21 s) | ✅ **3/3**: el portal del dueño con la identidad configurada en claro (selector por token, cuenta en contexto de pago), el catálogo oscuro por omisión y el rendimiento del catálogo con la CPU ×4; 107 omitidas (laboratorio y motor apagado) |

Contraste del selector de modo, del registro en las ocho combinaciones (mínimo 4,5): el modo que se ve **5,07**–6,62
(texto de marca sobre la navegación seleccionada), el otro en reposo **7,04**–9,04 (texto secundario sobre la tarjeta),
al pasar **8,93**–16,70 (texto principal sobre la superficie de acento); la E2E comprueba ≥ 4,5 sobre los colores
calculados en la página.

### c. Reverso (las unitarias nuevas fallan con el código anterior; restaura cada archivo)

| Arreglo deshecho | Pruebas | Resultado sin el arreglo |
|---|---|---|
| Los 12 archivos de `src` de la fase, en su versión de `fa50b95`, y el layout nuevo de la cuenta, apartado (15:12:12) | `brand-components.test.ts`, `brand-effects.test.tsx`, `brand-theme.test.ts` | ❌ **5 fallan**, las nuevas o ampliadas de B05.5: las marcas de foco desde la pieza de origen y la regla de la celda, los tokens del selector con motor y sin él, el selector sin sus clases a mano y la cuenta del dueño en contexto de pago; 101 ✅ |

Restaurados, comprobados con SHA-256 contra el respaldo: **13/13**. Para el motor apagado, la huella se tomó **antes** del
cambio; el reverso de las E2E del laboratorio no se ensayó (pide otra compilación).

### d. Regresión con el motor apagado (como producción) y cierre

| Comando | Resultado |
|---|---|
| `npm run qa:e2e` (suite completa, sin `RIFAS_BRAND_ENGINE` ni `RIFAS_BRAND_THEME`; 45 min 33 s, de 14:21:39 a 15:07:12; reinicio 46 s, compilación 15 s) | **1.200 ✅, 2 ❌, 0 intermitentes, 96 omitidas** en 44 min 27 s (las omitidas: laboratorio y `on`). Los dos fallos, §e 7 y 8: ninguno es un cambio de apariencia. Registros en `build/qa-runs/2026-12-07T19-21-39-375Z` |
| Huellas del motor apagado (dentro de la regresión) | ✅ Las de B05.1 a B05.4 de `brand-components` (incluida la del comprador) y las de `brand-effects` y `brand-theme`: **idénticas**. La nueva de B05.5 cayó por los datos (§e 7) |
| La huella de B05.5 con la rifa fijada y la de I-148, sobre la base que dejó la regresión (`--no-reset`, `--repeat-each=3`; 15:08:01, 52 s) | ✅ **3/3** la huella —**idéntica** a la tomada antes del cambio— y ✅ **3/3** `premios-ganados:383` |
| Las del laboratorio y `on` que abren las cuentas, con la rifa fijada, sobre esa misma base (15:09:33 y 15:10:03; compilaciones 15 y 13 s) | ✅ `on` 1/1; laboratorio **4/4** (ocho combinaciones, paridad del administrador, sin desborde × 2). Las cuatro de foco no se repitieron: recorren las mismas pantallas, que en la pasada de §b ya abrían esa rifa |
| Sondas del motor apagado (temporales, dentro de la regresión) | **I-245**: la fila seleccionable de `/owner/raffles` con el foco (`:focus-visible`) tiene el contorno `2px none … -2px` y ninguna sombra: no se ve. **I-246**: «Boletas por rifa» en 285–404 px con la fila en 16–374 y el desplazamiento en 0, también 600 ms después: igual que con el motor |
| Unitarias (todas, las que pide `qa:affected`) | En `verify:fast` y en `verify`: **2.764/2.764** en 142 archivos |
| Base de datos | **No se corrió**: `qa:affected` no pide ninguna (la fase no toca la base, ni una consulta, RPC o API) |
| I-243 (`cabecera-contextual` :101) | **Pasó** en esta pasada (1,9 s). Sigue abierta: un verde no prueba que la intermitencia se fue |
| `npm run verify` (final, con las sondas ya borradas; 15:12:23 → 15:13:46, 1 min 23 s) | ✅ tipos, lint 0 errores y las 2 advertencias de siempre (`DataTable`, `BulkTicketCreator`), **2.764/2.764** unitarias en 142 archivos y la compilación (6,4 s) |
| `npm run qa:stop` (15:13:51) | La pila de QA, detenida con su volumen; la habitual, arrancada: sigue en la `0100` (comprobado en `supabase_migrations`) |

El `next.config.ts` del dueño (sin confirmar) entra en cada compilación, como en las entregas anteriores: solo añade
`allowedDevOrigins` para `next dev` cuando existe `RIFAS_DEV_LAN_HOSTS`.

### e. Errores encontrados y corregidos (todos de la prueba o de la herramienta; **ninguno del producto**)

| # | Qué pasó | Causa | Arreglo |
|---|---|---|---|
| 1 | Foco a 390: la fila seleccionable de `/owner/raffles` salía «recortada» por `div.relative w-full overflow-x-auto` y su contenedor | De la prueba: la fila es más ancha que su tabla, que se desplaza de lado en el teléfono; no puede verse entera por definición. Su contorno va por dentro y se ve arriba y abajo | `clippedFocus` mide también solo arriba y abajo (`cutY`); una marca interior exige `cutY` vacío y **anota** lo que quede a medias de lado (§e 4) |
| 2 | 1.ª pasada: dos pruebas de desborde cayeron con «Target crashed» y la salida inesperada del proceso de Playwright (código 3221225794) | **Causa no comprobada.** Coincidió con una edición de la prueba durante la pasada, que hizo recompilar `next dev` (`✓ Compiled in 1063ms`); el navegador del sistema de pruebas, no la aplicación, fue el que terminó | No editar archivos del proyecto mientras corre una E2E contra `next dev` (advertencia en `HANDOFF`). En la 2.ª pasada y en la optimizada, sin repetirse |
| 3 | Foco a 1440: «Tearing down context exceeded the test timeout of 600000ms» | Se atribuyó primero a la lentitud de `next dev` y **era otra cosa**: la traza prueba que el cuerpo terminó a los 134 s con todas las comprobaciones bien y que «Close context» esperó los 600 s restantes. Es el cuelgue de §e 6 | Una prueba por ancho y apariencia (se queda: cada una con su límite) y, desde §e 6, la traza sin capturas |
| 4 | Foco a 390: «Boletas por rifa» de `/owner/reports`, recortada por `ul.flex w-full gap-2 overflow-x-auto pb-1` | **No es de B05.5**: Chromium no trae a la vista con Tab una pestaña que se ve a medias en una fila con desplazamiento lateral (sonda, a), con o sin motor → **I-246** | Registrada (`KNOWN_ISSUES`, D-300 punto 4); la marca interior se ve entera arriba y abajo y la prueba anota la parada a medias. Corregirla cambia el comportamiento: B05.6 o aparte |
| 5 | Laboratorio optimizado, 1.ª pasada: foco a 390 en claro, el botón de orden «Estado» de `/owner/users` cortado por la tabla (la pantalla no se había alcanzado en `next dev`: las dos pasadas cayeron antes) | **No es de B05.5**: sonda (a): la caja del botón se ve entera (313–372 px; la zona visible, 17–373) y el desplazamiento sigue en 0, así que el contorno de fuera se corta 4,7 px a la derecha; `scroll-margin` inyectado no lo cambia → **I-246**, segundo caso | La regla de la prueba, precisada (`clippedFocus(…, 'fixed')`): lo cortado **de lado por algo que se desplaza de lado** se anota; cualquier otro recorte —arriba, abajo o de un contenedor que no se desplaza— falla, para las marcas de fuera y las de dentro. Más estricta que la de §e 1 para las de dentro |
| 6 | Laboratorio optimizado, 1.ª pasada: la prueba de B05.4 «vendedor: los botones que abren menús y diálogos…» y el foco del dueño a 1440 en claro, «Tearing down context exceeded the test timeout» (60 s y 600 s) | **Del sistema de pruebas, no del producto.** En las dos trazas el cuerpo terminó (26,9 s y ≈ 1,3 min) con todas las comprobaciones bien, y «Close context» no volvió nunca, con el navegador y Node en reposo. Aislada, la del vendedor: **3/3** se cuelgan con la traza de siempre; con `--trace=off`, **2/2** ✅ en ≈ 20 s; con la traza sin capturas de pantalla, **3/3** ✅ en ≈ 28 s. Solo los recorridos largos con Tab a 1440 px; los de 390, con tantos pasos, cierran bien. **Hipótesis, no comprobada:** el volumen de capturas de la traza a 1440 bloquea el cierre del contexto en Windows. B05.4 pasó con un paso menos por parada | `test.use({ trace: { mode: 'retain-on-failure', screenshots: false } })` al principio de `brand-components.spec.ts` (Playwright no lo deja en un `describe`): la traza conserva el DOM de cada paso. La pasada se detuvo a mano tras el segundo cuelgue (13:29:48 → 13:57:40), sin esperar otros 10 min sin evidencia nueva |
| 7 | Regresión: la huella nueva del motor apagado no encontró «Revisar» en `/owner/settlements` | **De la prueba, no de la apariencia:** sin `raffleId` la lista abre la rifa más reciente, y en la suite completa otras pruebas crean rifas sin cuentas («Rifa revision … · R029»). La huella se tomó con la base recién sembrada, donde la única rifa del dueño es la de `refs.raffleId` | La rifa, fijada en todas las direcciones de cuentas de las pruebas de B05.5 (huella, pantallas recorridas, ocho combinaciones, paridad y `on`). La huella guardada no se tocó: con la rifa fijada da **idéntica** sobre la base sucia, 3/3 (§d) |
| 8 | Regresión: `premios-ganados.spec.ts:383`, una página trajo «Todos los vendedores» en el desplegable y la otra no | **I-148**, anterior y conocida: el valor de un `Select` de Radix se pinta al hidratar y la prueba lee en cuanto ve el título. B05.5 no toca esa pantalla | Aislada, `--repeat-each=3`: **3/3** ✅ (§d). Anotada en I-148; no se toca (es de D-208) |

Ninguna prueba se quitó. Una comprobación nueva de B05.5 se **precisó**, no se relajó en lo que mide la fase: una marca
interior no sale de su caja, así que lo que se ve cortado de lado es la caja misma a medio desplazar (§e 1 y 4); la
prueba exige que se vea entera arriba y abajo y **anota** cada parada a medias de lado en cada pasada. Las marcas de
fuera se siguen exigiendo enteras.

### f. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación (encargo, fuentes pertinentes, sondas de foco del dueño y del administrador) y la huella del motor apagado escrita y tomada **antes** de tocar `src/` | 16 min 39 s | Medido (12:35:12, la primera marca → 12:51:51, la huella estable) |
| Implementación (cinco tokens, once componentes, el layout de pago, unitarias y E2E nuevas) | ≈ 9 min | Medido por marcas (12:51:51 → ≈ 13:01, la 1.ª pasada contra `next dev`); `verify:fast` a las 12:57:26 |
| Compilación | 82,5 s (huella), 60 s (laboratorio), 21 s (`on`), 15 s (regresión), 20, 15 y 13 s (repeticiones); las demás, reutilizadas; la de `verify`, 6,4 s dentro de su tiempo | Medido (`tiempos.json` y la salida de `next build`) |
| Pruebas unitarias | 59 s `verify:fast`; 4 s el reverso; 1 min 23 s `verify` entero | Medido |
| Pruebas de base de datos | 0: `qa:affected` no pide ninguna | — |
| Pruebas de navegador | 45 min 33 s la regresión; 10 min 15 s el laboratorio completo; 1 min 47 s `on`; 3 min 35 s las repeticiones finales sobre la base sucia | Medido |
| Correcciones y repeticiones | 7 min y 17 min 54 s las dos pasadas contra `next dev` (≈ 10 min de ellas, el cuelgue de §e 3); 27 min 52 s la 1.ª pasada optimizada, detenida (≈ 11 min de cuelgues, §e 6); 7 min 34 s los experimentos A a D; ≈ 5 min la huella con la rifa fijada (§e 7) | Medido por marcas |
| Documentación | ≈ 45 min, casi todo mientras corrían el laboratorio y la regresión | Estimado |
| **Total** | **2 h 41 min 52 s de reloj (12:35:12 → 15:17:04, el commit de la fase)** | Medido por marcas |

Las etapas se solapan (la documentación se escribió mientras corrían las pruebas): su suma pasa del total.

**Presupuesto, separado como pide el encargo.** STANDARD, 45–90 min, para la implementación y sus pruebas; la regresión
completa, aparte (en B05.4, 44 min 14 s). **Sin la regresión: 1 h 56 min 19 s** (+29 % sobre 90 min); **la regresión: 45 min
33 s**. Contado todo junto, 2 h 41 min 52 s, un +80 % sobre 90 min: por eso va el diagnóstico de abajo. Frente a B05.4 (2 h 21 min 28 s en total; 1 h 37 min 14 s sin su regresión): +20 min 24 s en total y +19 min 5 s sin la regresión. La regresión costó lo mismo (45 min 33 s frente a 44 min 14 s); la diferencia es el cuelgue de §e 3 y 6 (≈ 28 min entre esperas y experimentos).

**Diagnóstico (§37.6).** Qué consumió el tiempo fuera de la implementación, con su evidencia: (1) el **cuelgue de
Playwright al cerrar el contexto** tras los recorridos largos con Tab a 1440 px (§e 3 y 6): ≈ 21 min esperando límites
(10 min en `next dev`, 60 s y 10 min en la 1.ª optimizada) y 7 min 34 s de experimentos que lo aislaron (A: 3/3 se
cuelgan; B: sin traza, 2/2; C: sin capturas, 3/3); la primera vez se atribuyó a la lentitud de `next dev`, sin leer la
traza: ese error de diagnóstico costó la segunda vez; (2) la **E2E completa** que pide `qa:affected` (la regla de foco y
`DataTable` alcanzan 124 de 133 archivos), 45 min 33 s; (3) la prueba nueva dependiente del orden de la suite (§e 7),
≈ 5 min. Ninguna repetición se hizo sin evidencia nueva; el producto no tuvo ningún defecto. Lo que funcionó de la
propuesta de B05.4: la huella antes del código, las pruebas pequeñas contra `next dev` antes de la optimizada,
`qa:affected` para elegir, el `actionTimeout` corto desde el principio y una sola regresión. **Propuesta** para B05.6:
ante «Tearing down context exceeded», leer `test.trace` (¿terminó el cuerpo?, ¿«Close context» sin final?) antes de
volver a correr; fijar en las pruebas nuevas los datos que la página elige por omisión (la rifa, el vendedor) para que no
dependan del orden de la suite.

---

## B05.4 — Buyer Experience & Design System Adoption (D-299, sin migraciones, solo en local) — 2026-12-07

Modalidad: empezó y terminó **STANDARD** (D-291: presentación del portal del comprador, sin migración, dinero,
permisos ni estados). `qa:affected` con **los 31 archivos de la fase** (separados por comas) la mantiene en STANDARD
(«cambio funcional acotado»), con **0 pruebas de base** y la **E2E completa** (el cambio alcanza 129 de 132 archivos:
`dialog.tsx`, `sheet.tsx` y la regla de foco son compartidos). Se corrió lo que pide: las unitarias (todas, en
`verify:fast` y `verify`) y la E2E completa con el motor apagado (`qa:e2e`); **ninguna prueba de base**. Todo sobre la
**pila de QA**; la base habitual, detenida sin borrar y sin tocar, en la `0100`. Registros en
`build/qa-runs/2026-12-07T15-*` y `T16-*` (UTC; hora local = UTC − 5) y en `build/b054/`.

### a. Al trabajar

| Comando | Resultado |
|---|---|
| `npm run qa:e2e -- brand-components.spec.ts -- -g B05.4` **antes de tocar el código** (motor apagado; 10:09:58, 2 min 43 s, 100 s de compilación) | Escribe la **huella nueva** `motor-apagado-comprador` (ingreso, textos legales, Mis boletas, compra, pago, navegación, campana y ayuda); Playwright marca ❌ la prueba que escribe una huella que no existía |
| La misma, rehecha y repetida, **todavía antes** del cambio (10:13:37 y 10:14:40, 56 s y 55 s, compilación reutilizada) | La primera huella salió con una transición a medias (§e 1): borrada y escrita otra vez (❌ por lo mismo) → ✅ **2/2** con la del carrito de B05.3 |
| Sonda temporal de la portada (`tests/e2e/zz-probe-b054.spec.ts`, borrada; cinco pasadas de 25 a 47 s contra `next dev` del laboratorio) | Contraste del peor píxel y color de la foto para seis candidatos de velo por ancho (§5 del documento) |
| `npm run design:brand-themes` | Escribe `brand-themes.css` desde `B03-T.1` y sus extensiones `B05.4-X.3` |
| Unitarias de marca (`brand-components`, `brand-theme`, `brand-effects`) | 1 ❌ de la prueba (§e 3) → **102/102** |
| `npm run verify:fast` (10:57:00) | ✅ tipos 4 s, lint 29 s (0 errores, las 2 advertencias de siempre), **2.760/2.760** unitarias en 142 archivos (33 s); 68 s |

### b. Con el motor en laboratorio (`RIFAS_BRAND_ENGINE=lab`) y encendido (`on`), compilación optimizada

| Comando | Resultado |
|---|---|
| Laboratorio, las pruebas nuevas de B05.4 (1.ª, 10:35:22) | Detenida a mano a los ≈ 15 min: la prueba esperaba un campo fuera de la página de ingreso (§e 5). Sin registro de Playwright |
| La misma, tras el arreglo (10:50:46, 3 min 19 s, compilación 17 s) | 3 ✅, **4 ❌**, de la prueba (§e 6 a 8) |
| La misma (10:54:25, 2 min 18 s, reutilizada) | 3 ✅, **3 ❌**, de la prueba (§e 9 y 10) |
| Las que fallaban, más una sonda temporal de teclado de la campana (`zz-sonda-campana-b054.spec.ts`, borrada; 10:56:55, 3 min 38 s) | 3 ✅, **1 ❌** (§e 11). La sonda: tras `Intro`, `↓`, `↓` y `Tab`, el foco sigue en el contenedor del menú → **I-244** (anterior a la fase) |
| Los tres archivos de marca, enteros (`brand-components`, `brand-theme`, `brand-effects`; 11:02:16, 7 min 49 s, reutilizada) | **84 ✅, 1 ❌** (§e 12), 15 omitidas (las del motor apagado y `on`). Entre las 84, todas las de B04.1 a B05.3 con la regla de foco ampliada, y las nuevas: portada clara a 320/390/768/1440 (4 ✅), foco del portal a 390 y 1440, sin desborde (2 ✅), la bandera del portal encendida y apagada, el foco de los botones dentro de disparadores en el vendedor |
| Las dos corregidas (`-g`; 11:10:15, 3 min 35 s, reutilizada) | ✅ **3/3**: las ocho combinaciones del portal y el foco a 390 y 1440 (capturas rehechas, §e 13) |
| `RIFAS_BRAND_ENGINE=on npm run qa:e2e -- <los tres de marca>` (11:14:02) | ✅ **2/2**: el catálogo oscuro por omisión con el `theme-color` de la identidad; fuera, el de siempre (1 min 43 s, compilación 21 s; 98 omitidas: laboratorio y motor apagado) |

Contraste medido sobre el fondo compuesto real (franja y efectos incluidos), mínimo 4,5: número de la boleta, título
de la compra y dato de la cuenta para pagar **11,35** (02A oscuro)–19,13; etiqueta apagada de la cuenta **7,04**
(02A oscuro)–9,04. Portada clara (peor píxel del texto sobre la foto; el nombre de la rifa y el título son texto
grande, 3:1): etiqueta 5,35–6,62, título 4,79–15,36, nombre de la rifa 4,17–6,28, subtítulo **4,60**–6,16; color de
la foto a 1440, **0,62–0,66** (0,40–0,44 con el velo de B05.3).

### c. Reverso (las unitarias nuevas fallan con el código anterior; `scratchpad/reverse-b054.mjs`, restaura cada archivo)

| Arreglo deshecho | Pruebas | Resultado sin el arreglo |
|---|---|---|
| Los 25 archivos de `src` de la fase, en su versión de `HEAD` (`9ba886a`), y el layout nuevo del checkout, quitado (11:15:53) | `brand-components.test.ts`, `brand-theme.test.ts`, `brand-effects.test.tsx` | ❌ **9 fallan**, todas nuevas o ampliadas en B05.4: la regla de foco ampliada, `.ui-focus-inset` y quién la lleva, las marcas `.ui-focus`, los tokens del comprador con motor y sin él, los consumidores sin vidrio ni violeta a mano, el checkout en contexto de pago, las extensiones `B05.4-X.3` y el velo oscuro idéntico al de B05.3; 93 ✅ |

Restaurados, comprobados con SHA-256 contra el respaldo: **26/26**. Para el motor apagado, la huella se tomó
**antes** del cambio; el reverso de las E2E del laboratorio no se ensayó (pide otra compilación).

### d. Regresión con el motor apagado (como producción) y cierre

| Comando | Resultado |
|---|---|
| `npm run qa:e2e` (suite completa, sin `RIFAS_BRAND_ENGINE` ni `RIFAS_BRAND_THEME`; 44 min 14 s, de 11:16:03 a 12:00:17; compilación 20 s) | **1.197 ✅, 0 ❌, 0 intermitentes, 87 omitidas** en 43 min 1 s. Las omitidas son las del laboratorio y de `on`: `brand-components` 57, `brand-effects` 15, `brand-theme` 15. Registros en `build/qa-runs/2026-12-07T16-16-03-570Z` |
| Huellas del motor apagado (dentro de la regresión) | ✅ Las 11 pruebas del motor apagado de `brand-components` —entre ellas la huella nueva `motor-apagado-comprador`, tomada **antes** del cambio, y las de B05.1 a B05.3— y las de `brand-effects` y `brand-theme`: **idénticas** |
| Unitarias (todas, las que pide `qa:affected`) | En `verify:fast` y en `verify`: **2.760/2.760** en 142 archivos |
| Base de datos | **No se corrió**: `qa:affected` no pide ninguna (la fase no toca la base, ni una consulta, RPC o API) |
| I-243 (`cabecera-contextual` :101) | **Pasó** en esta pasada (2,0 s). Sigue abierta: un verde no prueba que la intermitencia se fue |
| `npm run verify` (final; 12:00:27 → 12:02:20, 1 min 53 s) | ✅ tipos, lint 0 errores y las 2 advertencias de siempre (`DataTable`, `BulkTicketCreator`), **2.760/2.760** unitarias en 142 archivos y la compilación (14,9 s) |
| `npm run qa:stop` | La pila de QA, detenida con su volumen; la habitual, arrancada: sigue en la `0100` (comprobado en `supabase_migrations`) |

El `next.config.ts` del dueño (sin confirmar) entra en cada compilación, como en las entregas anteriores: solo añade
`allowedDevOrigins` para `next dev` cuando existe `RIFAS_DEV_LAN_HOSTS`.

### e. Errores encontrados y corregidos (todos de la prueba o de la herramienta; **ninguno del producto**)

| # | Qué pasó | Causa | Arreglo |
|---|---|---|---|
| 1 | La huella nueva del motor apagado tomó la campana a mitad de su transición | De la prueba: leía el estilo antes de que terminara | Esperar a que termine (`settle`) y rehacer la huella **antes** de tocar `src/` |
| 2 | La sonda de la portada medía el contraste del bloque entero, con foto al lado del texto | De la sonda | Medir solo el texto (envuelto en un `span` en línea); la ayuda `textOnly` de la E2E hace lo mismo |
| 3 | La unitaria nueva del velo no compilaba su expresión regular | De la herramienta: las barras invertidas se perdieron al escribirla | Reescrita a mano (`/\s+/g`, `/var\(--hero-veil-([a-z-]+)\)/g`) |
| 4 | `prettier --check` marcó el orden de clases en 8 archivos | De la herramienta: el orden de `prettier-plugin-tailwindcss` | `prettier --write` en esos 8; solo cambian las líneas de la fase |
| 5 | La 1.ª pasada del laboratorio se quedó 5 min esperando «Correo o celular» | De la prueba: buscaba el campo fuera de la página de ingreso | `entrar()` va a `/comprador/ingresar`; `actionTimeout` de 15 s en ese bloque |
| 6 | La intensidad del comprador se leyó «.55», no «0.55» | De la prueba: el CSS la serializa así | Comparar como número |
| 7 | El botón de ayuda de la compra no era visible | De la prueba: el primero está dentro de un `details` cerrado | Tomar el primero **visible** y abrirlo con `Intro` |
| 8 | Con la bandera `buyer_portal` apagada, el portal da «Página no encontrada» | De la prueba: suponía que se vería como antes | La prueba dice lo que el producto hace: la bandera decide si el portal existe; el motor, solo cómo se ve |
| 9 | El círculo del vendedor no se encontraba | De la prueba: es un `span`, no un `div` | Selector corregido |
| 10 | Los textos legales tienen 2 paradas de foco, no más de 2 | De la prueba: umbral | «al menos una» parada |
| 11 | Las cuentas del pago de una compra no tienen superficie propia | De la prueba: ahí van en la variante del checkout (la tarjeta es la sección, B05.1) | Comprobar la sección; la superficie de cada cuenta, en el abono (variante normal) |
| 12 | Laboratorio: la medida de contraste de la cuenta para pagar esperó 15 s un elemento invisible | De la prueba: el primer `p` de la cuenta es el aviso de «copiado», vacío hasta copiar | Medir el dato que se copia (`dd.font-mono`) y la etiqueta apagada que lo nombra (`dt`, el texto más claro) |
| 13 | Las capturas del foco a 390 mostraban el menú de la campana translúcido | De la prueba: la captura se tomaba tras `Escape`, a mitad del fundido de cierre (a 1440 salió opaco) | Capturar con el menú abierto y el foco en su último control, antes de `Escape` |

Ninguna prueba se quitó ni se debilitó.

### f. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación (encargo, fuentes pertinentes de Notion y `designs/DesignSystem/`, B05.3 §12–§13, inventario del portal del comprador) y la huella del motor apagado escrita y tomada **antes** de tocar `src/` | 31 min 26 s | Medido (09:43:14, la primera marca → 10:14:40, la huella estable; la rama, 10:03:14) |
| Implementación (ocho tokens, trece consumidores, regla de foco y marcas, velo por apariencia con su sonda, checkout en pago, unitarias y E2E nuevas) | 42 min 20 s | Medido (10:14:40 → 10:57:00, `verify:fast`); incluye la sonda de la portada y las tres primeras pasadas del laboratorio |
| Compilación | 100 s, 17 s, 21 s y 20 s; las demás, reutilizadas; la de `verify`, 14,9 s dentro de su tiempo | Medido (`tiempos.json` y la salida de `next build`) |
| Pruebas unitarias | 68 s `verify:fast`; 4 s el reverso (11:15:53 → 11:15:57); 1 min 53 s `verify` entero | Medido |
| Pruebas de base de datos | 0: `qa:affected` no pide ninguna | — |
| Pruebas de navegador | 44 min 14 s la regresión; ≈ 27 min las pasadas enfocadas (huellas 2 min 43 s, 56 s y 55 s; laboratorio 3 min 19 s, 2 min 18 s, 3 min 38 s, 7 min 49 s y 3 min 35 s; `on` 1 min 43 s); sonda de la portada, cinco pasadas de 25 a 47 s | Medido |
| Correcciones y repeticiones | ≈ 15 min la 1.ª del laboratorio, detenida (10:35:22 → 10:50:46); ≈ 6 min las dos siguientes; 3 min 35 s la de las dos corregidas (11:10:15) | Medido por marcas |
| Documentación | ≈ 45 min, casi todo mientras corrían el laboratorio y la regresión | Estimado |
| **Total** | **2 h 21 min 28 s de reloj (09:43:14 → 12:04:42, el commit de la fase)** | Medido por marcas |

Las etapas se solapan (la documentación se escribió mientras corrían las pruebas): su suma pasa del total.
Presupuesto: STANDARD (45–90 min). Se pasó un 57 % (2 h 21 min 28 s frente a 90 min): más del +50 % (135 min), lo que obliga al diagnóstico de abajo. Se cruzó durante la E2E completa de cierre, que no es una repetición.

**Diagnóstico (§37.6, más de un 50 % sobre el presupuesto).** Qué consumió el tiempo, con su evidencia:
(1) la **E2E completa** que pide `qa:affected` (`dialog.tsx`, `sheet.tsx` y la regla de foco alcanzan 129 de 132
archivos): 44 min 14 s (`build/qa-runs/2026-12-07T16-16-03-570Z`); (2) la 1.ª pasada del laboratorio, colgada ≈ 15 min
por una ayuda de ingreso que esperaba un campo fuera de su página (§e 5); (3) las pasadas enfocadas del laboratorio
que destaparon errores de la prueba (§e 6 a 11) y la que confirmó los dos últimos arreglos (§e 12 y 13), ≈ 13 min,
aparte de la completa de los tres archivos de marca (7 min 49 s). Ninguna repetición se hizo sin evidencia
nueva; el producto no tuvo ningún defecto. **Propuesta** para B05.5: escribir las E2E del laboratorio contra `next dev`
con una sonda breve de los selectores (rol, etiqueta, variante del componente) antes de la primera pasada optimizada;
pedir el `actionTimeout` corto desde el principio en los bloques nuevos; y, si la fase vuelve a tocar `dialog` o
`sheet`, contar con la E2E completa dentro del presupuesto.

---

## B05.3 — Catalog Experience & Design System Adoption (D-298, sin migraciones, solo en local) — 2026-12-06

Modalidad: empezó **STANDARD** (D-291: presentación del catálogo y su carrito, sin migración, dinero, permisos ni
estados). `qa:affected` con **solo los archivos de la fase** (25, separados por comas) mantiene **STANDARD** pero
**amplía el alcance** («esqueleto de un portal»: los layouts de `(catalogo)` y `(comprador)` ganan `generateViewport`)
y pide todas las unitarias, **todas las de base** y la **E2E completa** (129 de 132 archivos; se suma la esencial). Se
corrió lo que pide salvo la base: **ninguna prueba de base**, por encargo («no ejecutar pruebas de base de datos
generales sin justificación»): la fase no toca la base, ni una consulta, RPC o API; el «todas» sale de la regla del
esqueleto, no de una dependencia. `qa:affected -- --run` no permite omitir un paso, así que sus pasos se corrieron
por separado: las unitarias (todas, en `verify:fast`) y la E2E completa (`qa:e2e`). Todo sobre la **pila de QA**; la
base habitual, detenida sin borrar y sin tocar, en la `0100`. Registros en `build/qa-runs/2026-12-07T00-*` y `T01-*`
(UTC; hora local = UTC − 5).

### a. Al trabajar

| Comando | Resultado |
|---|---|
| `npm run qa:e2e -- brand-components.spec.ts -- --update-snapshots=missing` **antes de tocar el código** (motor apagado; 19:27:42, 1 min 46 s, compilación 29 s) | Escribe las **dos huellas nuevas** (`motor-apagado-catalogo-piezas`, `motor-apagado-carrito`: la primera vez «fallan» al escribirse, 2 ❌); las demás, 8 ✅ |
| La del carrito, rehecha (`--grep B05.3`, 19:29:50, 57 s) y repetida (`--no-reset --repeat-each=2`, 11 s) | 1 ✅ 1 ❌ (se escribe otra vez, §e 3) → **4/4** estable |
| `npm run design:brand-themes` | Escribe `brand-themes.css` desde `B03-T.1` y sus extensiones `B05.3-X.2` |
| Unitarias de marca al trabajar (`brand-components`, `brand-theme`, `color-system-v2`, `brand-effects`) | 1 ❌ de la prueba (§e 4) → **225/225** |
| `npm run qa:e2e -- brand-components.spec.ts` **después** (motor apagado; 19:45:51, 1 min 47 s, compilación 28 s) | ✅ **10/10**: las ocho huellas anteriores y las dos nuevas, **idénticas**, y la paridad `dark:` |
| `npm run verify:fast` (20:03:03) | ✅ tipos 4 s, lint 28 s (0 errores, las 2 advertencias de siempre), **2.755/2.755** unitarias en 142 archivos (34 s); 67 s |

### b. Con el motor en laboratorio (`RIFAS_BRAND_ENGINE=lab`) y encendido (`on`), compilación optimizada

| Comando | Resultado |
|---|---|
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-components.spec.ts -- --grep B05.3` (1.ª, 19:47:45, 1 min 37 s) | **4 ✅, 6 ❌**, de la prueba (§e 6) |
| La misma (2.ª, 19:50:21, 1 min 56 s) | ✅ **16/16**: cuatro identidades × dos apariencias (HTML del servidor, `theme-color`, `color-scheme`, fondo, sonda `dark:`, contraste sobre el fondo compuesto, vidrio), oscuro por omisión, sin desborde a 320/390/768/1440, más contraste, foco a 390 y 1440 (15 paradas sin recorte en cada caso), carrito en claro y oscuro |
| Los tres archivos de marca, enteros (`brand-components`, `brand-theme`, `brand-effects`; 19:56:55, 3 min 41 s, compilación reutilizada) | ✅ **74/74** (14 omitidas: las del motor apagado y `on`) |
| `RIFAS_BRAND_ENGINE=on npm run qa:e2e -- <los tres de marca>` (20:01:03, 1 min 45 s, compilación 21 s) | ✅ **2/2**: el catálogo oscuro por omisión con el `theme-color` de la identidad; fuera, el de siempre |
| Laboratorio, `--grep B05.3`, tras corregir las capturas (20:53:01, 2 min 6 s, compilación 30 s; y 20:58:47, 1 min 34 s, reutilizada) | ✅ **16/16** las dos. Solo para rehacer las capturas (§e 7 y 8) |
| Sonda temporal (`tests/e2e/zz-b053-sonda.spec.ts`, borrada; tres pasadas de 6 a 10 s, `--no-reset`) | La foto del premio a 1440 **está** en la página (cargada, opaca, solo el velo encima) y la captura de la página llegaba antes de pintarla (§e 8). Sin defecto del producto |

Contraste medido sobre el fondo compuesto real (escena incluida), mínimo 4,5: etiqueta de la portada **5,07** (02A
oscuro)–6,62; aviso 7,43–9,46; cifra principal 6,26–7,97; número de la boleta 11,97–19,13.

### c. Reversos (las pruebas nuevas fallan con el código anterior; `scratchpad/reverse-b053.sh`, restaura cada archivo)

| Arreglo deshecho | Pruebas | Resultado sin el arreglo |
|---|---|---|
| Los 17 archivos de `src` de la fase, en su versión de `HEAD`, y `theme-color.ts` devolviendo siempre `null` | `brand-components.test.ts`, `brand-theme.test.ts`, `color-system-v2.test.ts` | ❌ **47 fallan**: entre ellas, todas las nuevas de B05.3 (tokens y valores apagados, el catálogo sin lima, violeta ni vidrio a mano, vidrio por apariencia y su bloque de contraste, la excepción clara en cada identidad, los tres bloques de `globals.css`, `theme-color` con el motor) y las de contraste del catálogo que leen los bloques nuevos |

Restaurados, comprobados byte a byte contra el respaldo: **209/209**. La unitaria del foco sobre el vidrio mide el
registro (no tiene arreglo que deshacer). El reverso de las E2E de laboratorio no se ensayó (pide otra compilación);
para el motor apagado, las huellas se tomaron **antes** del cambio.

### d. Regresión con el motor apagado (como producción) y cierre

| Comando | Resultado |
|---|---|
| `npm run qa:e2e` (suite completa, sin `RIFAS_BRAND_ENGINE` ni `RIFAS_BRAND_THEME`; 48 min 5 s, de 20:04:31 a 20:52:36; compilación 18 s) | **1.196 ✅, 0 ❌, 0 intermitentes, 76 omitidas** en 46 min 53 s. Las omitidas son las del laboratorio y de `on`: `brand-components` 46, `brand-effects` 15, `brand-theme` 15. Registros en `build/qa-runs/2026-12-07T01-04-31-086Z` |
| Unitarias (todas, las que pide `qa:affected`) | En `verify:fast` y en `verify`: **2.755/2.755** |
| Base de datos | **No se corrió**, por encargo (arriba) |
| I-243 (`cabecera-contextual` :101) | **Pasó** en esta pasada (2,3 s). Sigue abierta: un verde no prueba que la intermitencia se fue |
| `npm run verify` (final; 21:00:33 → 21:03:02, 2 min 29 s) | ✅ tipos, lint 0 errores y las 2 advertencias de siempre (`DataTable`, `BulkTicketCreator`), **2.755/2.755** unitarias en 142 archivos y la compilación (41 s) |
| `npm run qa:stop` | La pila de QA, detenida con su volumen; la habitual, arrancada: sigue en la `0100` |

El `next.config.ts` del dueño (sin confirmar) entra en cada compilación, como en las entregas anteriores: solo añade
`allowedDevOrigins` para `next dev` cuando existe `RIFAS_DEV_LAN_HOSTS`.

### e. Errores encontrados y corregidos

| # | Error | Causa | Arreglo |
|---|---|---|---|
| 1 | `prettier --write` reformateó líneas que no eran de la fase (un `import`, el título de una prueba, una línea de `CatalogTicketCard`) | De la herramienta: esas líneas ya no estaban formateadas | Se devolvieron a su forma; solo quedan las líneas propias |
| 2 | Las dos huellas nuevas «fallan» la primera vez | Esperado: se escriben | — |
| 3 | La huella de «En tu carrito» se tomó a mitad de la transición (borde con alfa 0,47) | De la prueba: el botón se hidrata desde «Agregar» con `transition` | `settle()` antes de leer; huella rehecha **antes** de tocar el código y repetida 4/4 |
| 4 | La unitaria que busca el bloque oscuro (`darkStart`) dejó de encontrarlo | De la prueba: el selector cambió y la expresión escapaba mal (Git Bash) | Expresión con `String.raw`, escrita con un script aparte |
| 5 | El lector del CSS compilado buscaba `.next/static/css` | De la herramienta del agente: esta versión lo deja en `.next/static/chunks/` | Leer `chunks/` |
| 6 | Laboratorio, 1.ª: 6 ❌ en `theme-color` | De la prueba: el registro trae algunos hex en mayúsculas y el CSS generado, en minúsculas. Cuatro pruebas no llevaban «B05.3» en el nombre y el `--grep` no las corría | `brandThemeColor` devuelve minúsculas, como el generador; las pruebas comparan en minúsculas; los cuatro nombres, con «B05.3» |
| 7 | La captura «boletas» repetía la de la portada | De la prueba: `scrollIntoViewIfNeeded` no desplaza si la primera boleta ya se ve | `scrollIntoView({ block: 'start' })` |
| 8 | Las capturas a 1440 salían sin la foto del premio | De la prueba. Primero se esperó a que la imagen estuviera cargada (`complete`) y siguió saliendo sin ella; una sonda midió que la foto estaba en la página, cargada y opaca, con solo el velo encima, y que la captura de un elemento sí la mostraba: la captura de la página llegaba antes de que se pintara | Esperar a que `currentSrc` sea la de escritorio y a `decode()`; capturas rehechas y miradas. Comparadas con las de B05.1, iguales |

Ninguna prueba se quitó ni se debilitó.

### f. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación (encargo, B05.2 §12–§13, inventario del catálogo, mecanismo de apariencia) y las huellas del motor apagado escritas y tomadas **antes** de tocar el código | 14 min 51 s | Medido (19:16:17, la rama → 19:31:08, el primer cambio; incluye las tres pasadas de huellas) |
| Implementación (apariencia clara, vidrio en las extensiones, generador, 16 tokens, ocho componentes, `theme-color`, unitarias y E2E nuevas) | 14 min 43 s | Medido (19:31:08 → 19:45:51, la pasada de huellas posterior) |
| Compilación | 29 s, 28 s, 21 s, 19 s, 21 s, 18 s y 30 s; cinco reutilizadas; la de `verify`, 41 s dentro de su tiempo | Medido (`tiempos.json` y la salida de `next build`) |
| Pruebas unitarias | 67 s `verify:fast`; 7 s el reverso (19:56:23 → 19:56:30); 2 min 29 s `verify` entero | Medido |
| Pruebas de base de datos | 0: ninguna, por encargo | — |
| Pruebas de navegador | 48 min 5 s la regresión; ≈ 18 min las pasadas enfocadas (huellas 1 min 46 s, 57 s, 11 s y 1 min 47 s; laboratorio 1 min 37 s, 1 min 56 s, 3 min 41 s, 2 min 6 s y 1 min 34 s; `on` 1 min 45 s; sondas 23 s) | Medido |
| Correcciones y repeticiones | ≈ 1 min la 1.ª de laboratorio (19:49:23 → 19:50:21); ≈ 10 min las capturas a 1440, con la sonda (20:52:42 → 21:00:20) | Medido por marcas |
| Documentación | ≈ 40 min, casi todo mientras corría la regresión | Estimado |
| **Total** | **1 h 49 min 31 s de reloj (19:16:17 → 21:05:48, el commit `8ca7649`)** | Medido por marcas |

Las etapas se solapan (la documentación se escribió mientras corría la regresión): su suma pasa del total.
Presupuesto: STANDARD (45–90 min). Se pasó un 22 % (1 h 49 min 31 s frente a 90 min) por la **E2E completa** que pidió `qa:affected`
(48 min 5 s); sin ella, la fase cabe en el presupuesto. No llegó al +50 % que obliga a detenerse (135 min).

---

## B05.2 — Seller Experience & Design System Adoption (D-297, sin migraciones, solo en local) — 2026-12-06

Modalidad: empezó **STANDARD** (D-291: presentación del portal del vendedor, sin migración, dinero, permisos ni
estados). `qa:affected` con **solo los archivos de la fase** (19, lista separada por comas) la sube a **CRITICAL** por
su regla de rutas —`src/features/payments/editor/TransactionSummary.tsx` está bajo `payments/`; el cambio ahí es una
clase de sombra—, pide **45 unitarias**, **3 de base** (`lottery-cron`, `lottery-horizon`, `lottery-sync`: el mapa liga
`src/features/lottery/` a ellas por `LotteryCompactCard`) y la **E2E completa** (132 de 132 archivos; se suma la
esencial). Se aplicó lo de CRITICAL que corresponde a un cambio sin base de datos: reversos de cada prueba nueva,
`verify` completo, la E2E completa y las 3 de base que el mapa alcanza (las decide `qa:affected -- --run`); **no** la
`test:db` completa, por encargo («no ejecutes pruebas de base de datos si no existen dependencias afectadas»). Todo
sobre la **pila de QA**; la base habitual, detenida sin borrar y sin tocar, en la `0100`. Registros en
`build/qa-runs/2026-12-06T22-*` (UTC; hora local = UTC − 5).

### a. Al trabajar

| Comando | Resultado |
|---|---|
| Inspección del vendedor en laboratorio (temporal, borrada): 13 rutas a 1280 px en 03C claro y 02B oscuro | Capturas en `build/b052/capturas/` (fuera de Git). Casi todo cumple por B05.1; cinco sombras a mano y el contexto de pago, por resolver |
| Sonda de recorte del foco (temporal, borrada; 17:04): Tab por 8 rutas y 467 controles a 1280 px, 7 rutas y 232 controles a 390 px, midiendo el contorno con 2+2 y con 3+3 contra los contenedores con desplazamiento | **0** controles de la regla recortados con cualquiera de los dos; **0** recortes nuevos con 3+3. Se recortan igual con los dos 54 filas de tabla y 5 pestañas de reportes (a 1280) y 21 tarjetas de boletas (a 390), con su propio foco, fuera de la regla (`B05.2_SELLER_EXPERIENCE.md` §12, 6). Resultados en `build/b052/foco-*.json` |
| `npm run qa:e2e -- brand-components.spec.ts` **antes de tocar los componentes** (motor apagado; 17:10, 2 min 6 s) | Escribe las **dos huellas nuevas** (`motor-apagado-barras`, `motor-apagado-recorrido`: la primera vez «fallan» al escribirse); las cuatro de B05.1 ✅; las dos pruebas nuevas de paridad `dark:` (rutas y catálogo con la apariencia oscura del sistema) ✅ |
| `npm run design:brand-themes` | Escribe `brand-themes.css` desde el registro `B03-T.1` y sus extensiones `B05.2-X.1` |
| `npm run verify:fast` | 1.ª ❌ (65 s): `brand-effects.test.tsx` llamaba al generador con un argumento (§d, 2) → ✅ (61 s) |
| `npm run qa:e2e -- brand-components.spec.ts` **después** (motor apagado; 17:19, 1 min 38 s) | ✅ **8/8**: las seis huellas, idénticas a las tomadas antes, y la paridad `dark:` |

### b. Con el motor en laboratorio (`RIFAS_BRAND_ENGINE=lab`, compilación optimizada)

| Comando | Resultado |
|---|---|
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-components.spec.ts brand-theme.spec.ts brand-effects.spec.ts` (1.ª, 17:21, 3 min 14 s) | **55 ✅, 2 ❌**: el foco de los campos compuestos, en las dos combinaciones (§d, 3, de la prueba) |
| La de foco compuesto, aislada (17:25 y 17:26, 52 s y 55 s, compilación reutilizada) | 0/2 (§d, 4, de la prueba) → **2/2** |
| Los tres archivos de marca (2.ª, 17:28, 2 min 53 s) | ✅ **57/57**: barras y paneles con la elevación de las extensiones (flotante `rgba(3, 3, 3, 0.2\|0.6) 0px 12px 32px`, barra `rgba(0, 0, 0, 0.05) 0px -3px 12px` / `rgba(0, 0, 0, 0.27) 0px -4px 18px`), el paso del recorrido, foco de **3 px separado 3** sin recorte en la contraseña con su ojo, el campo y la lista del inventario a 390, sin desbordes en clientes, abono y reportes a 320, 390, 768 y 1440, contraste de las ocho combinaciones |
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-effects.spec.ts -- --grep pago` (tras el contexto de pago del vendedor; 17:33, 2 min 47 s, compilación 1 min 51 s) | ✅ **2/2**: el pago del cliente y, nueva, «registrar un abono»: `/seller/payments` sin contexto de pago y con su franja; `/seller/payments/new` con el contexto de pago, intensidad 0 y ninguna capa visible |
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-components.spec.ts -- --grep "barras y paneles"` (tras la regresión; 18:23, 1 min 22 s, compilación 19 s) | ✅ **2/2**. Solo para rehacer las capturas del abono (§e, 8) |

### c. Reversos (cada prueba nueva falla sin su arreglo; `scratchpad/reverse-b052.mjs`, restaura cada archivo)

| Arreglo deshecho | Prueba | Resultado sin el arreglo |
|---|---|---|
| Un `--ui-*` con valor propio con el motor (`--ui-shadow-menu: 0 12px 32px …`) | `brand-components.test.ts` | ❌ falla |
| La barra del abono con su sombra a mano | `brand-components.test.ts` | ❌ falla |
| El foco de 2 px escrito en la regla | `brand-components.test.ts` | ❌ falla |
| Las extensiones cambiadas sin regenerar el CSS (`outlineWidth: 2px`) | `brand-theme.test.ts` | ❌ falla |
| El registro aprobado modificado (un espacio en `version`) | `brand-theme.test.ts` | ❌ falla |
| Registrar abono sin su layout de pago | `brand-effects.test.tsx` | ❌ falla |

Restaurados los seis archivos: **80/80** (`brand-components` 30, `brand-theme` 31, `brand-effects` 19). El reverso de
las E2E de laboratorio nuevas no se ensayó (cada uno pide otra compilación); para el motor apagado, las huellas se
tomaron **antes** del cambio.

### d. Regresión con el motor apagado (como producción) y cierre

| Comando | Resultado |
|---|---|
| `npm run qa:affected -- --run --files <los 19 de la fase>` (sin `RIFAS_BRAND_ENGINE` ni `RIFAS_BRAND_THEME`; 45 min 27 s, de 17:37:34 a 18:23:03) | Unitarias **1.083/1.083** en 45 archivos (10 s) · reinicio de QA (46 s) · base **33/33** en 3 archivos (4 s) · compilación (18 s) · E2E completa **1.194 ✅, 0 ❌, 0 intermitentes, 59 omitidas** en 43 min 20 s. Las omitidas son las del laboratorio y de `on`: `brand-components` 29, `brand-effects` 15, `brand-theme` 15. Registros en `build/qa-runs/2026-12-06T22-38-35-568Z` |
| I-243 (`cabecera-contextual` :101) | **Pasó** en esta pasada. Sigue abierta: un verde no prueba que la intermitencia se fue |
| `npm run verify` (final; dos pasadas, 18:24:52 y 18:26:45: la salida de la 1.ª se filtró de más y se repitió para leer las cifras) | ✅ las dos: tipos, lint 0 errores y las 2 advertencias de siempre, **2.738/2.738** unitarias en 142 archivos (29 s) y la compilación; 1 min 49 s y 1 min 24 s |
| `npm run qa:stop` | La pila de QA, detenida con su volumen; la habitual, arrancada: sigue en la `0100` |

El `next.config.ts` del dueño (sin confirmar) entra en cada compilación, como en B04.2 y B05.1: solo añade
`allowedDevOrigins` para `next dev` cuando existe `RIFAS_DEV_LAN_HOSTS`; sin esa variable vale `undefined`.

### e. Errores encontrados y corregidos

| # | Error | Causa | Arreglo |
|---|---|---|---|
| 1 | `qa:affected --files` con las rutas separadas por espacios contó **1** archivo | Del uso: la opción recibe una lista **separada por comas** | La lista se pasó separada por comas (19 archivos) |
| 2 | `verify:fast`: `generateBrandThemesCss` esperaba 2 argumentos (tipos y unitaria de `brand-effects.test.tsx`) | De la prueba: la firma del generador cambió (lee las extensiones) y esa unitaria seguía con la anterior | Pasa las extensiones |
| 3 | Foco compuesto: Tab desde el correo no llegaba a la contraseña | De la prueba: «¿Olvidaste tu contraseña?» queda entre los dos campos | Desde el correo, Tab y Shift+Tab (para que el foco sea de teclado), `focus()` en la contraseña y Tab al ojo |
| 4 | Foco compuesto: el ojo leía un contorno que no era el final | De la prueba: el botón tiene `transition-all` (120 ms) y se leía a mitad; el `outline-width` inicial (`medium`) mide 3 px | `settle()` antes de cada lectura |
| 5 | La unitaria nueva «sin sombras de Tailwind en el vendedor» encontró `shadow-xl` en `AppSidebar` | De la prueba y del comentario: el comentario citaba la clase literal | El comentario dice «la sombra xl de Tailwind» |
| 6 | Una edición de una prueba por `heredoc` llegó con `'\n'` partido (cadena sin cerrar) | De la herramienta del agente (Git Bash) | Las ediciones se hicieron con scripts escritos aparte; las líneas rotas, a mano |
| 7 | El documento de la fase decía «11 rutas» en la sonda de foco | Del agente, de memoria | Corregido con `build/b052/foco-*.json`: 8 rutas a 1280 y 7 a 390 |
| 8 | Las capturas del abono enseñaban la franja de la cabecera y el documento de la fase decía «sin franja» | Del agente: se copiaron de la pasada de 57/57 (17:28), anterior al contexto de pago (≈ 17:32) | Se rehicieron tras el contexto de pago (§b) y se miraron antes de citarlas |

Ninguna prueba se quitó ni se debilitó.

### f. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación (encargo, Notion, B03-T, inspección de 13 rutas, sonda de foco) y las pruebas del motor apagado escritas **antes** de tocar los componentes | 19 min 35 s | Medido (16:50:49, el encargo → 17:10:24, la pasada de huellas) |
| Implementación (extensiones, generador, tokens, cinco componentes, unitarias) y el contexto de pago | ≈ 6 min 35 s: 4 min 55 s (17:12:30 → 17:17:25) y ≈ 1 min 40 s el contexto de pago con su prueba (≈ 17:31:45 → 17:33:25) | Medido por marcas; el segundo tramo, estimado |
| Compilación | 50 s, 30 s, 14 s, 1 min 51 s, 18 s y 19 s; tres reutilizadas; la de cada `verify`, dentro de su tiempo | Medido (`tiempos.json`) |
| Pruebas unitarias | 65 s y 61 s los dos `verify:fast`; ≈ 1 min los seis reversos (17:36 → 17:37); 10 s las 45 de la regresión; 29 s las 142 de cada `verify` | Medido, salvo los reversos (estimado) |
| Pruebas de base de datos | 4 s: las 3 de loterías que alcanza el mapa | Medido |
| Pruebas de navegador | 45 min 27 s la regresión (su E2E, 43 min 20 s); 15 min 47 s las ocho pasadas enfocadas (huellas 2 min 6 s y 1 min 38 s; laboratorio 3 min 14 s, 52 s, 55 s, 2 min 53 s, 2 min 47 s y 1 min 22 s) | Medido |
| Correcciones y repeticiones | 3 min 47 s el foco compuesto (17:24:53 → 17:28:40, con sus dos pasadas aisladas); 1 min 29 s rehacer las capturas; 1 min 24 s repetir `verify` | Medido por marcas |
| Documentación | ≈ 55 min, casi todo mientras corría la regresión | Estimado |
| **Total** | **1 h 40 min 41 s de reloj (16:50:49 → 18:31:30, el commit `233bbf9`)** | Medido por marcas |

Las etapas se solapan (la documentación se escribió mientras corría la regresión): su suma pasa del total.
Presupuesto: la fase empezó STANDARD (45–90 min, más ≈ 45 de E2E completa) y `qa:affected` la subió a CRITICAL
(1,5–3 h; con regresión completa, +45–80 min). **Dentro** de los dos. Lo que más pesó fue la E2E completa (45 min
27 s), que pidió `qa:affected`.

---

## B05.1 — Global UI Foundation & Shared Components (D-296, sin migraciones, solo en local) — 2026-12-06

Modalidad **STANDARD** (D-291): sin migración, dinero, permisos ni estados; cambia la presentación de los componentes
compartidos. `qa:affected` con **solo los archivos de la fase** confirma STANDARD, **0 pruebas de base** y la **E2E
completa**: «cambia la página raíz» y el cambio alcanza **132 de 132** archivos E2E (`globals.css` y
`src/components/ui/` están en todas las pantallas; D-172). El árbol entero pedía además todas las unitarias y las de
base **solo** por el `next.config.ts` del dueño, sin confirmar y ajeno a la fase: se lanzó con `--files`, como en
B04.2. Todo sobre la **pila de QA**; la base habitual, detenida sin borrar y sin tocar, en la `0100`. Registros en
`build/qa-runs/2026-12-06T20-*` y siguientes (UTC).

### a. Al trabajar

| Comando | Resultado |
|---|---|
| `npm run verify:fast` (partida) | ✅ |
| `npm run qa:e2e -- brand-components.spec.ts` **antes de tocar los componentes** (motor apagado; 2 pasadas, 15:02 y 15:08) | Toma las **cuatro huellas** (ingreso, vendedor, diálogo, catálogo): la primera vez de cada una «falla» al escribirla y pasa en el reintento comparándose consigo misma. La 1.ª pasada encontró un error de la prueba (§d, 1) |
| Sonda de compilación de Tailwind (`build/tw-probe/run2.mjs`) | Comprueba que `bg-(--x)`, `shadow-(--x)`, `rounded-(--x)` y `duration-(--x)` generan lo esperado y que `cn` las reconoce |
| `npx vitest run tests/unit/brand-components.test.ts tests/unit/brand-theme.test.ts` | ✅ **54/54** (26 nuevas) |
| `npm run verify:fast` (tras el cambio) | 1.ª ❌: la guarda de B04.1 esperaba 3 menciones de `[data-brand` en `globals.css` y la variante `dark:` es la cuarta (§d, 2) → ✅ |
| `npm run qa:e2e -- brand-components.spec.ts` **después** (motor apagado, 15:18) | ✅ **4/4**: las cuatro huellas, idénticas a las tomadas antes |

### b. Con el motor en laboratorio (`RIFAS_BRAND_ENGINE=lab`, compilación optimizada)

| Comando | Resultado |
|---|---|
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-components.spec.ts brand-theme.spec.ts brand-effects.spec.ts` (1.ª, 15:21) | 40 ✅, **11 ❌**: 8 por el foco de los campos de formulario, uno por combinación (§d, 3, **del producto**), 2 por el menú del panel (§d, 4) y 1 por el campo del catálogo (§d, 5) |
| Diagnóstico aislado del foco (2 pasadas de 1 prueba) | El botón sí recibe el contorno (`2px solid rgb(0, 109, 102)`, anillo transparente); el campo de formulario no: su `data-slot` es `form-control` |
| `npx vitest run tests/unit/brand-components.test.ts` con `form-control` | ✅; **reverso** (sin la línea `form-control`): **1 ❌** |
| La misma E2E (2.ª, 15:27) | 49 ✅, **2 ❌**: el menú del panel, con las mismas seis opciones (§d, 4, de la prueba) |
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- --smoke brand-components.spec.ts` (comprobación añadida: ¿los componentes con el motor estorban a menús, diálogos o botones del conjunto esencial?) | **156 ✅, 0 ❌**, 0 intermitentes, en 7 min 33 s (12 archivos; las 4 omitidas son las del motor apagado de `brand-components`). Reinicio de QA 49 s; compilación reutilizada. De aquí salen las evidencias |

**Contraste de la tarjeta de cifras del catálogo a 1440 px con la órbita detrás** (observación de B04.2; método de
B04.2): peor caso **5,81** (02A, cifra 3; sin efectos 13,19; mínimo 4,5). Tabla completa en
`ux-evolution/B05.1_GLOBAL_UI_FOUNDATION.md` §10. Iguales en las dos pasadas. **No se corrigió nada: no falla.**

**Contraste de los componentes** (unitaria, valores del registro, las ocho combinaciones): texto de acción sobre reposo,
encima y pulsado ≥ 4,5; foco sobre lienzo y tarjeta ≥ 3; borde de control sobre tarjeta ≥ 3; destructivo en claro y
oscuro ≥ 4,5. La E2E lo vuelve a medir sobre los colores pintados.

### c. Regresión con el motor apagado (como producción)

| Comando | Resultado |
|---|---|
| `npm run qa:affected -- --run --files <los de la fase>` (sin `RIFAS_BRAND_ENGINE` ni `RIFAS_BRAND_THEME`; 45 min 50 s, de 15:38:40 a 16:24:32) | Unitarias **1.097/1.097** en 58 archivos (15 s) · reinicio de QA (47 s) · compilación (16 s) · E2E completa **1.190 ✅, 0 ❌, 0 intermitentes, 52 omitidas** en 44 min 28 s. Las omitidas son las del laboratorio y de `on`: `brand-components` 23, `brand-effects` 14, `brand-theme` 15. Sin `test:db`: ninguna prueba de base alcanzada. Registros en `build/qa-runs/2026-12-06T20-38-57-151Z` |
| I-243 (`cabecera-contextual` :101) | **Pasó** en esta pasada. Sigue abierta: un verde no prueba que la intermitencia se fue |
| `npm run verify` (final) | ✅ tipos, lint 0 errores y las 2 advertencias de siempre, **2.730/2.730** unitarias en 142 archivos y la compilación (2 min 4 s) |

El `next.config.ts` del dueño (sin confirmar) entra en cada compilación, como en B04.2: solo añade `allowedDevOrigins` para
`next dev` cuando existe `RIFAS_DEV_LAN_HOSTS`; sin esa variable vale `undefined`.

### d. Errores encontrados y corregidos

| # | Error | Causa | Arreglo |
|---|---|---|---|
| 1 | Huella del vendedor: 60 s sin respuesta | De la prueba: el primer `select-trigger` de `/seller/tickets` es el del teléfono, oculto en escritorio | `.filter({ visible: true })` y esperar a que el menú se cierre |
| 2 | `brand-theme.test.ts`: 4 menciones de `[data-brand` en `globals.css`, esperaba 3 | De la prueba, a propósito: la variante `dark:` es la cuarta | La guarda comprueba la variante literal y cuenta 4 |
| 3 | Con el motor, **ningún campo dentro de un formulario recibía el contorno de foco** | **Del producto**: `FormControl` de shadcn (Slot) pone `data-slot="form-control"` y pisa el `data-slot` del campo; la regla de foco no lo nombraba | `[data-slot='form-control']` en la regla; unitaria que falla sin él |
| 4 | Menú del panel: seis opciones «tapadas», en las dos primeras pasadas | De la prueba: el menú de usuario trae el grupo de navegación del teléfono (`md:hidden`), oculto y sin caja en escritorio. **El primer diagnóstico fue otro y era falso** (opciones fuera de la vista de un menú que se desplaza): se añadió traer cada opción a la vista, y la 2.ª pasada dio las mismas seis | Medir solo las opciones con caja y exigir que haya alguna. Traer cada opción a la vista se conserva: Radix desplaza el menú por dentro cuando no cabe |
| 5 | Campo del catálogo con el motor: no tenía la superficie de tarjeta | De la prueba: el catálogo pasa su propio vidrio por `className` y gana a propósito (B51-4); es de B05.3 (I-242) | Fuera la aserción, con el motivo escrito |
| 6 | Una edición por `heredoc` llegó con las barras invertidas cambiadas | De la herramienta del agente | Las ediciones de archivos se hicieron con la herramienta de edición o con un script escrito aparte |

Ninguna prueba se quitó ni se debilitó salvo la aserción de §d, 5, que medía algo que no es de esta fase.

### e. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación (encargo, B03-T, motor, componentes, compilación de Tailwind) y la E2E de huellas, escrita **antes** de tocar los componentes | 21 min 57 s | Medido (14:40:46 → 15:02:43, marcas de la sesión) |
| Implementación (tokens, 13 componentes, variante `dark:`, unitarias, mapa de pruebas) | 8 min 55 s | Medido (15:09:38 → 15:18:33) |
| Compilación | 2 min 4 s la primera; 1 min 10 s, 24 s, 16 s y 16 s las siguientes; el resto, reutilizadas | Medido (`tiempos.json`) |
| Pruebas unitarias | 15 s las 58 de la regresión; ≈ 1–2 s cada pasada enfocada; ≈ 1 min cada `verify:fast` (2) | Medido, salvo `verify:fast` (estimado) |
| Pruebas de base de datos | No aplica: ninguna alcanzada | — |
| Pruebas de navegador | 45 min 35 s la completa; 8 min 26 s la esencial con el laboratorio; 6 min 15 s las dos de huellas; 2 min 10 s la de después; 2 min 47 s y 2 min 36 s las dos de los tres archivos de marca; 10 s los dos diagnósticos | Medido |
| Correcciones y repeticiones | ≈ 3 min 30 s: el foco de `form-control` con su reverso y dos arreglos de la prueba (15:24 → 15:27), y el del menú (15:29:39 → 15:29:58) | Medido por marcas |
| Documentación | ≈ 45 min, casi todo mientras corrían las pruebas | Estimado |
| **Total** | **1 h 47 min 57 s** de reloj (14:40:46 → 16:28:43, el commit `4b2db1e`) | Medido por marcas |

Presupuesto: STANDARD 45–90 min, más la E2E completa que pidió `qa:affected` (≈ 45 min). **Dentro** (108 de ≈ 135 min). Lo que más pesó fue la E2E completa (45 min 50 s); la esencial con el laboratorio (8 min 26 s) no la pedía el encargo y se añadió para descartar que los componentes con el motor estorben a menús, diálogos o botones, como en B04.1. La documentación se escribió mientras corrían.

---

## B04.2 — Brand Effects Engine (D-295, sin migraciones, solo en local) — 2026-12-06

Modalidad **STANDARD** (D-291): sin migración, dinero, permisos ni estados. `qa:affected` con **solo los archivos de
la fase** confirma STANDARD (27 unitarias, 0 de base) y pide la **E2E completa**: «cambia la página raíz» y el cambio
alcanza 127 de 131 archivos E2E (`AppShell` y `globals.css` están en casi todas las pantallas). El plan sobre el árbol
entero pedía además **todas** las unitarias y **todas** las de base: eso venía **solo** del `next.config.ts` del dueño
(«configuración de la aplicación»), sin confirmar y ajeno a la fase, así que la regresión se lanzó con `--files` y sin
él. Todo sobre la **pila de QA**; la base habitual, detenida sin borrar y sin tocar, en la `0100`. Registros en
`build/qa-runs/2026-12-06T17-40*` a `T18-*`.

### a. Al trabajar

| Comando | Resultado |
|---|---|
| `npx vitest run tests/unit/brand-effects.test.tsx tests/unit/brand-theme.test.ts` | ✅ 45/45 |
| Navegador a mano (`next dev` con `RIFAS_BRAND_ENGINE=lab`, pila de QA) | Catálogo 03C y 02B a 1440 y 390 px, galería, cabecera del panel con su menú. Encontró dos defectos de composición, corregidos antes de las pruebas (§d, 1 y 2) |
| `npm run verify:fast` | ✅ tipos, lint 0 errores y 2 advertencias de siempre, **2.703/2.703**; 62 s |
| `npm run qa:affected -- --files <los de la fase>` | STANDARD, 27 unitarias, 0 de base, **E2E completa** (ver arriba) |

### b. Con el motor en laboratorio (`RIFAS_BRAND_ENGINE=lab`, compilación optimizada)

| Comando | Resultado |
|---|---|
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-effects.spec.ts` (1.ª) | **1 ❌** (03C, galería): el núcleo del neón en oscuro no tomaba su color (§d, 3, **del producto**). Compilación 2 min 3 s |
| `npx vitest run tests/unit/brand-effects.test.tsx` con la prueba nueva de §d, 3 | ✅ 18/18; **reverso** (la regla del núcleo sin el arreglo): **1 ❌** |
| La misma E2E (2.ª y 3.ª) | 9 ✅ y 1 ❌ (§d, 4) → 11 ✅ y 1 ❌ (§d, 5); los dos, de la prueba |
| La misma E2E (4.ª y 5.ª, la 5.ª imprime el contraste) | **13 ✅, 0 ❌** las dos (2 omitidas: motor apagado y `on`); 25 s |
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-theme.spec.ts` + los 11 archivos de la esencial (comprobación añadida: ¿la franja de las cabeceras estorba a menús, diálogos o botones?) | **148 ✅, 0 ❌** en 7 min 5 s (1 omitida: la del motor apagado de B04.1) |

**Contraste sobre los fondos compuestos reales** (el texto se vuelve transparente, se captura y se mide el peor píxel
del fondo contra el color del texto, con y sin efectos):

| Texto | Peor caso con efectos | Sin efectos | Mínimo |
|---|---|---|---|
| Título del catálogo (4 identidades × 1440 y 390 px) | **8,25** (02A, 1440) | 8,25 | 3 (texto grande) |
| Número de boleta (ídem) | **13,25** (03C, 390) | 15,53 | 3 (texto grande) |
| Saludo de la cabecera del cliente (02B, 0,55) | **14,75** | 15,74 | 4,5 |
| Menú de usuario de la cabecera del panel (03A, 0,25) | **15,8** | 16,79 | 4,5 |

### c. Rendimiento y regresión

| Comando | Resultado |
|---|---|
| `RIFAS_BRAND_ENGINE=on npm run qa:e2e -- brand-effects.spec.ts` (rutas sin el modo dinámico del laboratorio; 390 × 844, CPU ×4, 3 rondas) | **1 ✅**. Medianas con / sin efectos: CLS 0 / 0; LCP 344 / 340 ms; 1 tarea larga (163 / 165 ms); desplazamiento 152 cuadros, 0 lentos, p95 16,7 / 16,7 ms; hilo principal 190 / 171 ms. `/denied` y `/_not-found`, estáticas |
| Prettier (`--check --end-of-line auto`) sobre lo cambiado y `npm run verify:fast` | ✅; **2.704/2.704** en 141 archivos; 82 s |
| `npm run qa:affected -- --run --files <los de la fase>` (motor apagado, como producción; 45 min 48 s) | Unitarias **679/679** en 27 archivos (8 s) · reinicio de QA (47 s) · E2E completa **1.185 ✅, 1 ❌, 29 omitidas** en 44 min 30 s (compilación 17 s). Las omitidas son las del laboratorio y de `on` de `brand-effects` y `brand-theme`. Sin `test:db`: ninguna prueba de base alcanzada |
| El ❌ | `cabecera-contextual` :101: tras desplazar `/seller/tickets`, la cabecera compacta siguió en `idle` 15 s aunque la página sí se desplazó (I-243) |
| `npm run qa:e2e -- cabecera-contextual.spec.ts -- --repeat-each=3` | **36 ✅** en 58 s, con la misma compilación: intermitente, de la prueba. Con el motor apagado, B04.2 no cambia el DOM ni el JS de esa pantalla |

El `next.config.ts` del dueño (sin confirmar) entra en cada compilación porque `qa:e2e` compila el árbol de trabajo: solo añade `allowedDevOrigins` para `next dev` cuando existe `RIFAS_DEV_LAN_HOSTS`; sin esa variable, como en todas las pasadas, vale `undefined`. No se espera influencia en las pruebas.

### d. Errores encontrados y corregidos

| # | Error | Causa | Arreglo |
|---|---|---|---|
| 1 | Al bajar por el catálogo, la órbita quedaba detrás de las tarjetas de boletas, que son translúcidas; la materia caía detrás de las cifras | **Del producto**: la escena era fija (`position: fixed`) y cubría toda la pantalla | La escena vive arriba y se desplaza con la página, con una máscara que la apaga hacia abajo; sin materia en el catálogo (D-295, 6) |
| 2 | En la galería, el neón tapaba el nombre de cada pieza | **Del producto** (la galería) | Las piezas de `tile` dejan libre la franja de abajo |
| 3 | En oscuro, el núcleo y el reflejo del neón tenían el color del halo, no el casi blanco de la escena | **Del producto**: `.brand-fx-neon > svg` (0,1,1) pesaba más que `.brand-fx-neon-core` (0,1,0). En claro coincidían y no se notaba | Las capas se nombran bajo `.brand-fx-neon >`. Prueba unitaria nueva que falla sin el arreglo |
| 4 | Cliente: la cabecera no aparecía | De la prueba: esperar `/comprador/` coincidía con la propia página de ingreso y la prueba navegaba sin sesión | Pedir el destino e ingresar si lleva al ingreso, como la prueba de pago |
| 5 | Movimiento reducido: esperaba `0ms` y leyó `0s` | De la prueba: la compilación optimizada acorta el valor (como B04.1, §d, 5) | Comparar el valor, no el texto |
| 6 | El contraste quedaba en anotaciones que el reporte `list` no muestra | De la prueba | También se imprime como `[contraste B04.2]` |
| 7 | El rango de diacríticos de `patternSlug` (`geometry.ts`) y de la E2E llegó como caracteres combinantes literales | De la herramienta de escritura del agente, que convierte los escapes `\u` | `/\p{M}/gu`; se revisaron los archivos nuevos en busca de caracteres de control o combinantes |

Ninguna prueba se quitó ni se debilitó.

### e. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación (encargo, B04.1, fuentes de B03-T, código del motor y de los armazones; corrección de las referencias a la aprobación) | 6 min 40 s | Medido (12:20:53 → 12:27:33, marcas de la sesión) |
| Implementación (geometría, estilos, piezas, escenas, reglas generadas, armazones, galería, unitarias, E2E y revisión a mano) | 11 min 22 s | Medido (12:27:33 → 12:38:55) |
| Compilación | 2 min 3 s la primera del laboratorio; 17 s cada una de las demás (laboratorio tras el arreglo, `on` y apagado); el resto, reutilizadas | Medido (`tiempos.json`) |
| Pruebas unitarias | 62 s y 82 s (`verify:fast`); 8 s las 27 de la regresión; ≈ 1 s cada pasada enfocada | Medido |
| Pruebas de base de datos | No aplica: ninguna alcanzada | — |
| Pruebas de navegador | 44 min 30 s la completa (45 min 39 s con reinicio y compilación); 7 min 56 s la esencial con el laboratorio; 1 min 11 s – 2 min 59 s cada pasada de `brand-effects` (cinco con el laboratorio y una con `on`); 1 min 52 s la repetición aislada | Medido |
| Correcciones y repeticiones | ≈ 10 min: el arreglo del núcleo con su reverso (12:43:37 → 12:46:12), dos arreglos de la prueba y el registro del contraste, con cuatro repeticiones de `brand-effects` | Medido por marcas |
| Documentación | ≈ 35 min, casi todo mientras corrían las pruebas | Estimado |
| **Total** | **≈ 1 h 35 min 52 s** de reloj (12:20:53 → ≈ 13:55, el commit) | Medido por marcas |

Presupuesto: STANDARD 45–90 min, más la E2E completa que pidió `qa:affected` (≈ 45 min). **Dentro.** Lo que más pesó fue la E2E completa (45 min 39 s) y la esencial con el laboratorio (8 min), que el encargo no pedía y se añadió para descartar que la franja estorbe; la documentación se escribió mientras corrían.

---

## B04.1 — Brand Theme Engine (D-294, sin migraciones, solo en local) — 2026-12-06

Modalidad: empezó **STANDARD**; `qa:affected` la subió a **CRITICAL** (cambian `scripts/qa-e2e.ts` y el layout raíz, y
el árbol trae `package.json` y el `next.config.ts` del dueño) y pidió la **regresión completa**. Todo sobre la **pila de
QA** (en la `0104`); la base habitual, detenida sin borrar y sin tocar, en la `0100`. Registros en
`build/qa-runs/2026-12-06T*`.

### a. Al trabajar

| Comando | Resultado |
|---|---|
| `npm run verify:fast` (punto de partida, antes de tocar nada) | ✅ tipos 30 s, lint 80 s (0 errores, 2 advertencias de siempre), 2.658/2.658 unitarias en 139 archivos; 3 min 3 s |
| `npx vitest run tests/unit/brand-theme.test.ts` | ❌ → ✅ 28/28 tras tres arreglos de la propia prueba (§d, 1–3) |
| Navegador a mano (`next dev` con `RIFAS_BRAND_ENGINE=lab`, pila de QA) | 03C claro y 02B oscuro en el ingreso; el selector por la interfaz; panel, menú de usuario (portal) y recorrido guiado en 02B oscuro; «Pagada», «Abonada» y «Sin pagar» en 03C claro y 02B oscuro; sin errores de hidratación; sin desborde a 1024 px |
| `npm run verify:fast` | ❌ 66 de `color-system-v2` (§d, 4) → ✅ 2.686/2.686 en 140 archivos; 59 s y 65 s |

### b. La regresión, con el motor apagado (como producción)

| Comando | Resultado |
|---|---|
| `npm run qa:affected -- --run` (54 min 37 s) | Unitarias **2.686/2.686** (33 s) · reinicio de QA (60 s) · `test:db` **1.876 ✅ y 1 omitida en 75 archivos** (6 min 35 s; igual que P04) · E2E completa **1.183 ✅, 2 ❌, 15 omitidas en 42 min 57 s** (compilación 2 min 35 s) |
| Los 2 ❌ | `brand-theme` :90 (motor apagado) y `paz-y-salvo` :341 (consola limpia): los dos, de las pruebas (§d, 5 y 6) |
| `npm run qa:e2e -- brand-theme.spec.ts paz-y-salvo.spec.ts -- --repeat-each=3` | Antes de tocar `paz-y-salvo`: **33 ✅** (es intermitente). Tras los arreglos: 10 ✅ y 1 ❌ (§d, 7) → **33 ✅** |
| `npm run verify` | ✅ tipos, lint 0 errores y 2 advertencias, **2.686/2.686** unitarias y compilación (1 min 48 s). `/denied` y `/_not-found` siguen estáticas (○) |

### c. Con el motor en laboratorio (`RIFAS_BRAND_ENGINE=lab`, compilación optimizada)

| Comando | Resultado |
|---|---|
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-theme.spec.ts` | **15 ✅** a la primera (1 omitida: la del motor apagado): 4 identidades × 2 apariencias, cookie inválida, selector con teclado, menú portalizado y estados de pago, catálogo y sin desborde a 320, 768 y 1440 px; compilación 23 s |
| **Reverso**: lo mismo sin el `@import` de `brand-themes.css` | **10 ❌ y 5 ✅**: fallan las 8 combinaciones, la herencia con los estados y el catálogo; pasan las que prueban el servidor (atributos, cookie, selector, desborde). `globals.css` restaurado byte a byte |
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- --smoke` (comprobación añadida: los recorridos esenciales con el motor encendido) | **128 ✅, 2 ❌, 3 sin correr** en 12 min 19 s: `membresia-sin-comprobar` :185 y `owner-ciclo` :31 (§d, 8) |
| Tras el arreglo: `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-theme.spec.ts membresia-sin-comprobar.spec.ts owner-ciclo.spec.ts` | **21 ✅** |
| `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- --smoke`, otra vez, con la franja | **133 ✅, 0 ❌** en 6 min 46 s |
| Versión final (la franja compacta en el teléfono): `RIFAS_BRAND_ENGINE=lab npm run qa:e2e -- brand-theme.spec.ts membresia-sin-comprobar.spec.ts owner-ciclo.spec.ts` y, con el motor apagado, `brand-theme.spec.ts` | **21 ✅** y **1 ✅** (15 omitidas: las del laboratorio) |
| Navegador a mano, versión final (`next dev`, laboratorio) | Ingreso en escritorio y «Mis boletas» a 375 px con el recorrido guiado y la barra inferior: la franja ocupa una línea (57 px), `position: static`, sin desborde, sin errores propios en la consola |
| `npm run verify`, final | ✅ tipos, lint 0 errores y 2 advertencias, **2.686/2.686** unitarias y compilación (1 min 22 s); `/denied` y `/_not-found`, estáticas |

### d. Errores encontrados y corregidos

| # | Error | Causa | Arreglo |
|---|---|---|---|
| 1 | La prueba del CSS generado leía el comentario anterior como parte del selector | De la prueba | Quitar comentarios antes de leer selectores |
| 2 | La cuenta de `[data-brand` en `globals.css` daba 4 | De la prueba: el comentario de la importación lo nombra | Contar sin comentarios |
| 3 | Partir selectores por comas rompía `:is(…)` | De la prueba | Partir por coma y salto de línea |
| 4 | `color-system-v2`: 66 ❌ (`NaN ≥ 3`) | Su lector buscaba `^.dark {` y los tres bloques pasaron a `.dark,` + `:root:where(…)` (D-294) | El lector admite selectores en las líneas siguientes; lo que comprueba no cambió |
| 5 | `brand-theme` :90 esperaba `#ffffff` y leyó `#fff` | De la prueba: la compilación optimizada acorta los hex de las variables | Comparar el color resuelto (`rgb(…)`) con una sonda, también en las pruebas del laboratorio |
| 6 | `paz-y-salvo` :341: dos `net::ERR_SSL_PROTOCOL_ERROR` | De la prueba, intermitente (0 de 3 aislada). El trace: al borrar las cookies del vendedor, la página aún precargaba sus enlaces; el servidor respondió `307 /login` y la CSP (`upgrade-insecure-requests`) subió la redirección a `https://localhost`, que no existe en local. No toca nada de B04.1 | Esperar `networkidle` antes de borrar la sesión |
| 7 | El primer arreglo de 6 (`about:blank`) dio `localStorage … Access is denied` | El script de `fixtures.ts` escribe en `localStorage` y en `about:blank` no puede | Sustituido por `networkidle` (patrón de otras suites) |
| 8 | Con el laboratorio, «Crear rifa» y «Crear cliente» no se podían pulsar | **Del producto (del selector de B04.1)**: el botón flotante abajo a la izquierda (`z-50`) los tapaba. Solo con `RIFAS_BRAND_ENGINE=lab`; con el motor apagado no existe | El selector pasa a ser una **franja en el flujo**, arriba de la página: empuja, no tapa. Su botón dice «Probar otra identidad» (el nombre accesible es el visible). La E2E exige que la franja no flote |

Ninguna prueba se quitó ni se debilitó.

### e. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación (las tres fuentes, código de tokens, layouts y componentes, entorno; incluye el `verify:fast` de partida) | 13 min | Medido (09:50:33 → 10:03:28, marcas de la sesión) |
| Implementación (motor, generador, laboratorio, armazones, unitarias) | 8 min, más ≈ 6 min para pasar el laboratorio a una franja | Medido (10:03:28 → 10:11:10); la franja, estimado |
| Compilación | 2 min 35 s (completa, motor apagado); 18–23 s cada compilación del laboratorio; dentro de cada `verify` | Medido (`tiempos.json`) |
| Pruebas unitarias | 33 s (todas, en la regresión); 28–35 s en cada `verify:fast` | Medido |
| Pruebas de base de datos | 6 min 35 s + 60 s de reinicio | Medido |
| Pruebas de navegador | 43 min 0 s la completa; 12 min 20 s y 6 min 47 s la esencial con el laboratorio; 11–37 s cada pasada del laboratorio; ≈ 11 min a mano | Medido; lo hecho a mano, estimado |
| Correcciones y repeticiones | ≈ 25 min: repeticiones aisladas y el reverso (11:20 → 11:31) y la franja con sus repeticiones (11:47 → 12:05) | Medido por marcas |
| Documentación | ≈ 25 min, casi todo mientras corría la regresión | Estimado |
| **Total** | **2 h 20 min 34 s** de reloj (09:50:33 → 12:11:07, el commit `f36e70d`) | Medido por marcas |

Presupuesto: CRITICAL 1,5–3 h, más 45–80 min de regresión completa. **Dentro** (hasta 4 h 20 min). Lo más largo, la E2E completa (43 min) y las dos pasadas de la esencial con el laboratorio, que no pedía el encargo y encontraron el defecto 8.

---

## P04 de V2: conciliación de pendientes (I-228, I-229, I-232, I-233) y auditoría ampliada de I-239 — 2026-12-03, por la tarde

Modalidad **CRITICAL** (seguridad y permisos), con validación **enfocada** por encargo: sin la auditoría general ni las
suites completas de P04. Sobre la **pila de QA** (en la `0104`); la base habitual, sin tocar. Registros en
`build/purchase-sales-v2/p04/conciliacion/`.

### a. Lo que se contrastó

| Problema | Código y base de QA | Conclusión |
|---|---|---|
| I-229 (1) | `register_payment` con permiso para `authenticated`; `create_payment` **sin** él; ninguna llamada a `create_payment` en `src/` | Documentación desactualizada |
| I-232 | El disparador `buyer_request_lines_guard_declared_return` activo; `seller_resolve_without_sale` expuesta | Documentación desactualizada |
| I-233 (1) | `push_delivery_check`, `release_push_endpoint` y `buyer_push_kinds` presentes | Documentación desactualizada; la entrega real sigue sin comprobar |
| I-228 | `seller_handover_resolve` y `seller_handover_apply`, solo con la capacidad `sellers.handover` | Implementada en QA; no está en la base habitual |
| I-239 | Las 36 funciones sin guarda identificada en P04, una por una; las 15 políticas de escritura directa; el almacenamiento; las acciones del servidor con la clave de servicio | Todas exigen el acceso activo. Sin cambios |
| `acting_seller()` | La variable la fijan solo las tres llamadas de `seller_handover_resolve` y se borra después de cada una; `set_config`, `acting_seller` y `acting_seller_role` sin permiso para `authenticated` | Sin salida de su alcance |

### b. Sonda como vendedor suspendido (QA, deshecha al final)

Membresía inactiva, perfil activo, con su token: `has_org_role` falso y `current_org_ids` vacío.

| Camino | Resultado |
|---|---|
| Insertar un cliente o un pago | ❌ RLS (42501) |
| Cambiar un cliente o una boleta | 0 filas |
| Cuentas y recordatorios (`require_seller_org`, `create_seller_payment_account`) | ❌ «Solo un vendedor puede administrar sus cuentas…» |
| `seller_process_buyer_request`, `seller_resolve_without_sale` | ❌ «La solicitud no existe o no es tuya.» |
| `seller_flag_buyer_request` | `not_found`, nada escrito (comprobado en la base) |
| `take_ticket_hold`, `set_ticket_clearance_delivery` | ❌ «La boleta no existe o no tienes acceso a ella.» |
| `set_seller_whatsapp_settings`, `upsert_push_subscription` | ❌ sin acceso |
| `register_payment` | ❌ «Ya no tienes acceso como vendedor…» (`0102`) |
| Fijar `rifas.acting_seller` y llamar a `acting_seller()` | ❌ sin permiso para la función |

### c. Pruebas enfocadas

| Paso | Resultado | Tiempo |
|---|---|---|
| `qa:reset` | ✅ | 49 s |
| `test:db` de 9 archivos: `payment-operations` (I-229), `purchase-v2` (RV-01..RV-10 de I-232, PU-01..PU-06 de I-233, SD de la desactivación segura), `push-subscriptions`, `push-outbox` y `push-dispatch` (I-233), `seller-handover` (I-228, HO-20, HO-41), `seller-suspended-writes` (I-239, SA-01..SA-07), `payment-accounts-reminders` (M-12, cuentas y recordatorios con la cuenta desactivada) y `team-member-lifecycle` (el equipo) | ✅ **275/275** | 113 s |

Sin `verify`, E2E ni `catalog`: no cambió código, migraciones ni pantallas.

### d. Errores encontrados

| Error | De qué | Corrección |
|---|---|---|
| El reporte de P04 dio como abiertos I-229 (1), I-232 e I-233 (1) con sus frases de antes de la `0098`–`0100` | Documentación: las filas de `KNOWN_ISSUES` empezaban por su historia | Cada fila empieza ahora por su estado vigente |
| La primera sonda llamó a `acting_seller_role` como `authenticated` y se cortó | De la sonda (la función no está expuesta, que es lo correcto) | Se quitó esa columna |

### e. Tiempos (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación (filas, migraciones, funciones vigentes de QA, las 36 funciones, políticas, acciones del servidor y la sonda) | ≈ 5 min | Estimado (14:15:40–14:21) |
| Implementación | 0 | Sin cambios de código |
| Compilación | 0 | No hizo falta |
| Pruebas unitarias | 0 | No hizo falta |
| Pruebas de base de datos | 49 s de reinicio + 113 s | Medido |
| Pruebas de navegador | 0 | No hizo falta |
| Correcciones y repeticiones | ≈ 1 min (la sonda, dos veces) | Estimado |
| Documentación | ≈ 3 min, casi todo en paralelo con las pruebas | Estimado |
| **Total** | **9 min 5 s** de reloj | Medido (14:15:40 → 14:24:45, commit `fe517aa`) |

Presupuesto anunciado: 60–90 min (CRITICAL con validación enfocada). **Dentro.**

---

## P04 de V2: correcciones finales, seguridad y estabilización (D-293, `0102`–`0104`, solo en QA) — 2026-12-03

Modalidad **CRITICAL** (migraciones, dinero, permisos y RLS). Presupuesto: 1,5–3 h + 45–80 min de regresión. Todo sobre
la **pila de QA**; la base habitual, sin tocar (sigue en la `0100`). Registros en `build/purchase-sales-v2/p04/`.

### a. Al trabajar: cada arreglo con su prueba, antes y después

| Arreglo | Sin el arreglo | Con él | Tras el reverso | Reaplicado |
|---|---|---|---|---|
| I-239 (`0102`): `seller-suspended-writes` | ❌ 4 de 6 (SA-01, SA-02, SA-04, SA-05) | ✅ 7/7 (con SA-07) | ❌ las mismas 4 | ✅ 6/6 (SA-07 se añadió después) |
| I-240 (`0103`): `seller-handover` HO-50..HO-53 | ❌ 4 | ✅ 21/21 | ❌ las mismas 4 | ✅ 21/21 |
| I-241 (`0104`): HO-54 y HO-55 | ❌ 2 | ✅ 23/23 | ❌ las mismas 2; definición idéntica a la de la `0103` (`cmp`) y permisos `postgres=X` | ✅ 30/30 (con `seller-suspended-writes`) |
| I-238: F6-04 de `reports-phase6` justo después de `payment-operations` | ❌ 2 de 31 | ✅ 11/11 y 31/31 | — | — |
| Push (HO-56): el aviso del traspaso en la cola, sin datos | — | ✅ `seller-handover` 24/24 | — | — |

| Paso | Resultado | Tiempo |
|---|---|---|
| Enfocadas tras la `0102` (15 archivos) | ✅ **457/457** | 129 s |
| Enfocadas tras la `0103` (10 archivos) | ✅ **211/211** | 22 s |
| Bisección de I-238 (20 archivos, uno por uno, contando los pagos de `vendedor2`) | Solo `payment-operations` deja uno | ~4 min |
| E2E `traspaso` (`test:e2e`, servidor de desarrollo) | ✅ **6/6** | 41,7 s |
| `verify:fast` antes de la regresión | ✅ tipos; lint 0 errores y 2 advertencias (las de siempre); **2.658/2.658** | 71 s |

### b. La regresión única

Una sola pasada de cada suite sobre QA recién reiniciada (`build/purchase-sales-v2/p04/regresion/`); después, solo lo que tocaron las correcciones de las pruebas (`regresion-2/`). La E2E completa **no se relanzó**: los 7 fallos tenían causa identificada y se repitieron los archivos afectados (`CLAUDE.md` §37.5).

| Paso | Resultado | Tiempo |
|---|---|---|
| `qa:reset` | ✅ | 64 s |
| `test:db` completa | 1.873 ✅, **3 ❌** (`catalog`: I-078 y DB-15; `payments`: D-013), 1 omitida | 412 s |
| `verify` | ✅ tipos; lint 0 errores y 2 advertencias; 2.658/2.658 en 139 archivos; compilación | 210 s |
| `qa:e2e` (suite completa, una pasada) | 1.169 ✅, **7 ❌**, 8 sin correr (ver c.) | 46 min 23 s (reinicio 49 s, compilación 16 s, pruebas 45 min 11 s) |
| **Tras corregir las pruebas** | | |
| `verify:fast` (con el formato de Prettier aplicado) | ✅ tipos; lint 0 errores y 2 advertencias; 2.658/2.658 | 73 s |
| `qa:reset` | ✅ | 52 s |
| `test:db` completa | ✅ **1.876**, 1 omitida, 75 archivos | 410 s |
| `qa:e2e` de los 8 archivos afectados: `traspaso`, `ventas-pendientes`, `ventas-por-fecha`, `compartir-afiche-movil`, `compra-v2-movil`, `flecha-tarea-movil`, `orden-personal-movil` y `ventas-pendientes-movil` | ✅ **61/61** | 4 min 23 s (reinicio 47 s, compilación 43 s, pruebas 2 min 48 s) |
| `qa:e2e -- --no-reset orden-personal-movil -- --repeat-each=3` | ✅ **51/51** | 1 min 42 s (compilación reutilizada) |

### c. Errores encontrados y corregidos

| Error | De qué | Corrección |
|---|---|---|
| **I-241**: una segunda pestaña del Dueño volvía a pasar las pagadas y avisaba otra vez a los compradores; la ficha nunca decía «No le quedan boletas por pasar» | **Producto** (de la `0101`), lo encontró la E2E nueva | `0104` |
| TR-E04 leía la base antes de que terminara la acción del paz y salvo | Prueba | `expect.poll` de 10 s y comprobar que no salió un aviso de error |
| «Revisar» del traspaso: hay dos botones (el del teléfono, oculto en el computador), y al explorar a mano un clic justo al cerrar el desplegable se perdió | Prueba, al prepararla | TR-E02 pulsa el visible |
| TR-E06 suponía que un vendedor en `/owner/*` volvía a su panel; va a `/denied` | Prueba | La aserción, según `requireStaff` |
| TR-E01 llamaba a `update_ticket_sale_price` sin `p_expected_sale_price` | Prueba | El parámetro |
| **I-238**: PI-10 de `payment-operations` dejaba un abono de `vendedor2`; anularlo no bastaba porque `report_payment_totals` cuenta los anulados | Prueba (anterior a D-291) | Lo borra al terminar, en una transacción |
| Regresión: I-078 de `catalog`, `ticket_paid_before_handover` e `inherited_ticket_shares` fuera de la lista de funciones que la aplicación llama | Prueba (omisión de P04: las enfocadas no incluían `catalog`) | En la lista, con su razón |
| Regresión: DB-15 de `catalog`, la `0102`–`0104` sin «Nota de reversion» | Comentario de las migraciones (omisión de P04) | La nota, con lo que hace cada reverso; no cambia el esquema |
| Regresión: D-013 de `payments` tomaba un pago anulado de la organización de `seller-handover` (`d013-orden.txt`) | Prueba (orden de los archivos; anterior, desde V2-P-15) | Elige uno de la organización del seed |
| Regresión, E2E: `ventas-pendientes` :525 falló **al limpiar** (`seller_handover_items_purchase_id_fkey`): `limpiarPago` borra todas las cuentas de `@comprador-pago-e2e.test`, también las de `traspaso-escenario`, cuyas compras no se pueden borrar. La limpieza cortada dejó cuentas de `vendedor2`, y por eso fallaron `compartir-afiche-movil`, `compra-v2-movil`, `flecha-tarea-movil` y `ventas-pendientes-movil` y 8 pruebas no corrieron | Prueba (P04: la E2E nueva compartía el dominio) | Los compradores del traspaso llevan su propio dominio (`crearComprador`, tercer parámetro) |
| Regresión, E2E: `ventas-por-fecha` :163 encontró dos tarjetas «Boletas vendidas», una en `main` y la copia oculta del `Suspense` | Prueba (anterior: I-164, la misma carrera) | `indicador` y los otros tres usos del archivo, acotados a `main` |
| Regresión, E2E: `orden-personal-movil` :200, la flecha llegó antes de que Radix pusiera el foco en la opción | Prueba (anterior: la copia sin el arreglo de `orden-movil`, D-292) | Espera el foco y que la flecha lo mueva |
| Regresión: 7 archivos de P04 sin el formato de Prettier (`prettier --check --end-of-line auto`) | Formato (omisión de P04) | `prettier --write` en esos 7, solo formato; quedan 3 —`commissions/queries`, `raffles/queries` y `database.types.ts`— que ya estaban así en `HEAD` |

### d. Push: lo que se comprobó y lo que no

| Comprobado en QA, de forma técnica | No comprobado |
|---|---|
| El aviso `purchase.seller_changed` del traspaso entra en `push_outbox` con solo `kind`, `entity_id` y `entity_type` (HO-56) | Una entrega real a un teléfono: faltan las claves VAPID, `PUSH_DISPATCH_SECRET` y los dos secretos del vault, HTTPS en la red y un dispositivo compatible |
| `push_delivery_check` deja salir el aviso solo en su turno de envío (HO-56) | Que el sistema operativo lo muestre y que tocarlo abra la compra |
| Un vendedor suspendido o con la cuenta desactivada deja de poder recibir (SA-07) | La latencia y el comportamiento con la pantalla bloqueada |

### e. Tiempos (`CLAUDE.md` §37.6)

Desde el encargo (08:54, medido por los registros) hasta el commit (11:34, medido). Las etapas de trabajo se estiman por las marcas de hora de los registros de `build/purchase-sales-v2/p04/`; las pruebas, por sus propios relojes.

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación (pila de QA, funciones y políticas de escritura, evidencias anteriores) | 11 min | Estimado (08:54–09:05) |
| Implementación: tres migraciones con su reverso, pantallas, textos y pruebas nuevas, también la E2E del traspaso | ≈ 60 min | Estimado (09:05–10:16, sin las pruebas enfocadas) |
| Compilación | 59 s en `qa:e2e` (16 s y 43 s; la del teclado, reutilizada) más la de `verify`, dentro de sus 210 s | Medido |
| Pruebas unitarias | 71 s y 73 s (`verify:fast`) y 34 s dentro de `verify` | Medido |
| Pruebas de base de datos | 822 s de las dos completas (412 + 410), 151 s de las enfocadas (129 + 22), las de cada arreglo (segundos cada una) y 116 s de reinicios | Medido |
| Pruebas de navegador | 46 min 23 s (completa), 4 min 23 s (afectados), 1 min 42 s (teclado) y 41,7 s (`traspaso`, al trabajar) | Medido |
| Correcciones y repeticiones | ≈ 10 min de diagnóstico y arreglo de las pruebas (durante y después de la E2E) y 15 min de la verificación posterior (11:16–11:31) | Estimado / medido |
| Documentación | ≈ 40 min en paralelo con la E2E completa y ≈ 5 min al cierre | Estimado |
| **Total** | **2 h 41 min** de reloj | Medido (08:54 → 11:34) |

Presupuesto CRITICAL con regresión completa: 2 h 15 min – 4 h 20 min. **Dentro.** La E2E completa fue la etapa más larga (45 min 11 s de pruebas).

---

## V2-P-15: salida de un vendedor, traspaso de clientes y boletas (D-292, `0101`, solo en QA) — 2026-12-02, más tarde

Modalidad **CRITICAL** (migración, dinero, permisos y RLS). Presupuesto: 1,5–3 h + 45–80 min de regresión. Todo sobre
la **pila de QA**; la base habitual, sin tocar y sin la `0101`. Registros en `build/purchase-sales-v2/v2p15/`.

### a. Pruebas

| Paso | Resultado | Tiempo |
|---|---|---|
| Referencia al empezar: `verify` | ✅ 2.642 unitarias en 138 archivos | 54 s de unitarias |
| Referencia al empezar: `test:db` (`0100`) | ⚠️ **1.843 ✅, 2 ❌ (I-238, anterior), 1 omitida** | 392 s |
| Enfocadas al trabajar: 11 archivos de base relacionados con el cambio | ✅ **373/373** | 131 s |
| `tests/db/seller-handover.test.ts` | ✅ **17/17** (HO-01..HO-41), dentro de la completa | — |
| `tests/unit/seller-handover.test.ts` | ✅ **8/8** | — |
| `qa:reset` + `test:db` completa con la `0101` | ✅ **1.862 ✅, 0 ❌, 1 omitida** (74 archivos). **I-238 no se repitió** | 400 s |
| `verify` final | ✅ tipos; lint 0 errores y 2 advertencias (las de siempre); **2.654/2.654** en 139 archivos; compilación | 3 min 18 s (unitarias 33 s, compilación 82 s) |
| `qa:affected` | CRITICAL, alcance AMPLIADO (configuración, autenticación, tipos de la base): unitarias, base y E2E **todas**. Se cubrió con las tres pasadas de arriba y de abajo, sin repetir `test:db` | ~1 min |
| Formato (`prettier --check --end-of-line auto`, 41 archivos) | 4 avisos, **los mismos que en `HEAD`** (`database.types.ts` es generado): ninguno nuevo | — |
| `orden-movil.spec.ts` aislado, `--repeat-each=3`, sin cambios | ⚠️ 110 ✅, 1 ❌: falla la **primera** ejecución de :389 tras arrancar el servidor y pasan las otras dos | 4 min 15 s |
| Ídem, con la prueba corregida | ✅ **111/111**, también la primera | 4 min 6 s |
| E2E completa (`qa:e2e`) | ⚠️ **1.177 ✅, 1 ❌**, 0 intermitentes, 0 omitidas. El fallo, `orden-movil` :389 (teléfono), **de la prueba**: ver c | 46 min 39 s (con base y servidor, 48 min 8 s) |

### b. El reverso de la `0101`, ensayado en QA (`ensayo/`)

| Comprobación | Resultado |
|---|---|
| Esquema tras el reverso frente al de la `0100` | **Igual**, salvo el valor `inherited_share` del enum, que se queda a propósito |
| Datos antes, tras el reverso y tras reaplicar | **Iguales** (57 líneas de sumas y recuentos) |
| Esquema reaplicado frente al de la `0101` | **Igual** |
| El freno: un traspaso que pasó una boleta con abonos | El reverso **se detiene sin cambiar nada**: esquema y datos idénticos antes y después |
| Ganancias recalculadas por el reverso | Las mismas cifras |

### c. Errores encontrados y corregidos durante la entrega

| Error | Corrección |
|---|---|
| Textos con género («lo recibió él», «suspéndelo», «Lo atendía») | Frases neutras |
| Concordancia con 1 («1 boleta pagadas», «hasta que las resuelvas») | `plural()` y formas condicionales |
| El diálogo del paso 1 mostraba los textos del abono mientras se cerraba | Conserva el último elemento hasta cerrar |
| El aviso «sin cuentas» salía dos veces en el resumen | Uno solo |
| «Ya cobraste» incluía dinero recibido por otro vendedor | Nota con la suma (V2-D-104); la cifra no cambia |
| «Abonos de esta boleta» no coincidía con el abonado de una heredada | Nota «… se abonaron antes de que la atendieras» |
| El resumen y la revisión decían que pasaban boletas de clientes sin cuenta sin autorizarlos | `manual_by_group` en la base y cuentas por grupo (V2-D-105) |
| `BR-T` chocaba con «Reportes» | Prefijo `BR-TP` (V2-D-108) |
| `orden-movil` :389 (E2E, teléfono): tras elegir con el teclado, la URL no cambiaba. **De la prueba, no del producto**: la captura muestra el menú cerrado con la opción de siempre; la flecha llegó antes de que Radix pusiera el foco en la opción elegida. Ningún archivo cambiado alcanza el control de orden ni las consultas de «Mis boletas» | La prueba espera la opción con el foco y que la flecha lo mueva antes de pulsar Enter. Aislada: 111/111 |

### d. Navegador (a mano, en QA)

Dueño (entrada, paso 1 con «Mantener pendiente» y «Confirmar compra», grupos, autorización, revisión y resultado),
quien recibe (campana, panel, ficha del cliente, boleta, paz y salvo) y comprador (vendedor nuevo, aviso, sin cuentas),
en teléfono, tableta y computador: 16 capturas en `capturas/`. Tras aplicar: dinero sin cambios, la pagada con su
vendedor y el contacto nuevo, 13 boletas pasadas y marcadas, avisos creados.

### e. Tiempos (`CLAUDE.md` §37.6)

Desde `qa:start` (18:29, medido) hasta el commit (≈21:30). Las etapas de trabajo se estiman por las marcas de hora de
los archivos y los registros; las pruebas, medidas por sus propios relojes.

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación (con la pila de QA y la referencia corriendo) | 12 min | Estimado (18:29–18:41) |
| Implementación: migración, reverso, pantallas, textos y pruebas nuevas | 60 min | Estimado (18:41–19:42, sin las pruebas) |
| Compilación | 1 min 52 s (`verify` 82 s; `qa:e2e` 30 s; las aisladas la reutilizaron) | Medido |
| Pruebas unitarias | 2 min 33 s (referencia 54 s, `verify:fast` 66 s, final 33 s) | Medido |
| Pruebas de base de datos | 15 min 23 s (referencia 392 s, enfocadas 131 s, completa 400 s) + reinicios | Medido |
| Pruebas de navegador | 48 min 8 s (E2E completa) + 21 min a mano con capturas | Medido / estimado |
| Correcciones y repeticiones | 15 min de textos, notas y `manual_by_group` (estimado) + 8 min 21 s de la prueba de orden (dos pasadas aisladas, medidas) + 10 min de diagnóstico (estimado) | Mixto |
| Documentación | 50 min, en paralelo con la E2E | Estimado |
| **Total** | **≈ 3 h** de reloj | Medido (inicio y fin) |

Presupuesto CRITICAL con regresión completa: 2 h 15 min – 4 h 20 min. **Dentro.** La E2E completa fue la etapa más
larga (46 min 39 s de pruebas, 1.178 en una sola fila).

---

## Optimización del desarrollo y QA: modalidades, `qa:affected` y `qa:e2e` (D-291) — 2026-12-02

Modalidad **CRITICAL** (scripts que reinician bases y detienen procesos: protección de datos). Sin migraciones,
push ni despliegue; `src/` y `supabase/` sin cambios. Pila de QA durante las pruebas; la habitual, detenida sin
borrar nada y devuelta al terminar. Registros de cada pasada en `build/qa-runs/<fecha>/` (`tiempos.json`).

### a. Validaciones de las herramientas

| Comprobación | Resultado |
|---|---|
| `qa:e2e` con la pila **habitual** arriba | ✅ Se niega antes de hacer nada; **también con `RIFAS_ALLOW_HABITUAL_DB=1`** |
| Revisión de la compilación | El primer piloto se **negó a servir**: buscaba `.supabase.co` y la propia `supabase-js` lo lleva escrito. Ahora busca el proyecto de `.env.local` y cualquier `https://<ref de 20>.supabase.co`: 0 aciertos en 965 archivos, y la dirección local presente |
| Una negativa a media pasada | Antes de corregirla, `process.exit` saltaba la limpieza. Ahora se lanza y la limpieza corre siempre; solo se suelta el candado propio |
| Foto del árbol de trabajo | Recoge un archivo nuevo sin confirmar en `supabase/`; no cambia el índice ni `git status`; ninguna rama la apunta; las pruebas y los scripts, los de `HEAD`. Determinista: la misma foto dos veces (antes, cada pasada recompilaba) |
| `pausa-publicacion.spec.ts` sin segundo commit | ✅ **4/4** con cambios sin confirmar en las rutas servidas |
| `qa:affected` contra el repositorio real | 11 escenarios: textos → FAST con sus pantallas; pagos → CRITICAL; migración → todas las de base; proxy → todo; plan en ~2 s |
| Pruebas nuevas | `qa-selection.test.ts` (15) y `qa-e2e-guard.test.ts` (10): ✅ |
| Ningún archivo cambiado alcanza `tests/db/` | ✅ Comprobado con el grafo |

### b. La regresión de referencia (`npm run qa:affected -- --run`, el procedimiento nuevo entero)

| Paso | Resultado | Tiempo |
|---|---|---|
| Unitarias (todas: el cambio toca configuración) | ✅ **138 archivos, 2.642** | 32 s |
| `qa:reset` | ✅ | 48 s |
| `test:db` (todas) | ⚠️ **1.843 ✅, 2 ❌, 1 omitida** (73 archivos). Los 2: `reports-phase6` F6-04, que exige que `vendedor2` no tenga pagos y otro archivo le deja uno; **sola, 31/31** → **I-238**, anterior a este trabajo | 5 min 53 s |
| E2E completa por `qa:e2e` (base 47 s, compilación reutilizada, servidor 1 s) | ⚠️ **1.175 ✅, 3 ❌, 0 intermitentes, 0 omitidas** de 1.178 | **42 min 56 s** |
| **Total** | | **50 min 59 s** |

Los 3 fallos de la E2E y los 5 del primer conjunto esencial son **de las pruebas ante la compilación optimizada**,
no del producto; cada uno, corregido y repetido aislado:

| Prueba | Causa medida | Corrección | Repetición |
|---|---|---|---|
| `privacidad-admin` :97 y :225 | Next **precarga** enlaces y cancela muchas precargas: el cuerpo de una cancelada no llega y la prueba lo esperaba para siempre (traza: decenas de `PREFETCH` sin respuesta) | `registrarRespuestas` lee al terminar cada respuesta (`requestfinished`) | 69/69 con `--repeat-each=3` |
| `privacidad-admin` :97 | La pantalla se leía antes de hidratar los filtros | Espera «Todas las rifas» antes de comparar | Ídem |
| `destino-tras-ingresar` :152 | Auth local: un correo de recuperación por cuenta y por segundo (`max_frequency`); las dos pruebas se seguían en menos | 1,5 s entre peticiones de la misma cuenta | 3/3 |
| `paz-y-salvo` :313, :371 (y :297, por el mismo patrón) | Se cambiaba de sesión o de cliente antes de que terminara el guardado del interruptor | Esperar «Entregado el …», que escribe el servidor | 42/42 con `--repeat-each=3` |
| `busqueda-hibrida` :229 | Sin reproducir: **6/6** aislada con `--repeat-each=3` | Ninguna | Se vigila en la próxima completa |
| Service worker | Se registra solo en modo optimizado | Bloqueado en Playwright con `qa:e2e`, como dos archivos ya hacían | — |

### c. Tiempos: antes y ahora

| Actividad | Antes (medido en `history/TEST_RESULTS_…`) | Ahora (medido hoy) |
|---|---|---|
| E2E completa, ~1.178 pruebas | **1 h 18 min** (P03, 2026-12-01; 1.165 ✅ / 7 ❌ / 6 sin correr); 55–60 min con ~1.050 | **42 min 56 s** |
| Segundos por prueba | 3,1–4,0 s (`next dev`) | **2,2 s** |
| Preparar el servidor de la E2E | Compilación en frío hasta 460 s; servidores caídos a los 7 y a los 30 min | Compilación 2 min 42 s en frío, 16–37 s tibia, **0 s** reutilizada; servidor listo en 1–1,6 s |
| Comprobación rápida | `verify` 1 min 26 s – 2 min 24 s | `verify:fast` **59 s** con todas las unitarias |
| Arranque de una sesión | `qa:start` + `qa:reset` + `test:db` + `verify`: ~8–10 min **siempre** (de tiempos medidos por separado) | FAST/STANDARD: `verify:fast` ≤ 1 min; CRITICAL, igual que antes |
| `qa:start` | No estaba medido | **45 s** |
| Conjunto esencial | No existía | **10 min 18 s** (133 pruebas) |
| Prueba de la pausa tras una migración | Commit + reinicio + 4 pruebas + segundo commit (~5–10 min, estimado) | **0**: pasa sin commit |
| Instrucciones cargadas en cada turno | ~321 KB (`CLAUDE.md` 40 KB + guía de textos 281 KB) | **~35 KB** |
| Lectura de arranque (`HANDOFF` + `PHASE_STATUS`) | 1,19 MB + 0,67 MB | §0–§1.a de `HANDOFF` + 35 KB |

### d. Tiempos de esta entrega (`CLAUDE.md` §37.6)

| Etapa | Tiempo | Medido o estimado |
|---|---|---|
| Análisis e investigación (almacenamiento, scripts, guardas) | ~10 min | Estimado por las horas de las herramientas |
| Implementación | ~35 min | Estimado |
| Compilación | 3 min 52 s (2:42 + 37 s + 16 s + 17 s; tres reutilizadas) | Medido |
| Pruebas unitarias | ~1 min 30 s | Medido |
| Pruebas de base | 5 min 55 s, más 7 reinicios de ~47 s y `qa:start` de 45 s | Medido |
| Pruebas de navegador | ~66 min, de ellos 43 min la completa | Medido |
| Correcciones y repeticiones | ~25 min (trazas, cinco correcciones de pruebas, cuatro repeticiones aisladas) | Estimado |
| Documentación | ~35 min, en paralelo con las pasadas | Estimado |
| **Total** | **1 h 56 min** de reloj (13:37–15:33) | Medido |
