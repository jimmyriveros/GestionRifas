# V2 — Pendiente de sincronizar con Notion

Notion es la fuente oficial de la documentación funcional y de diseño. En P00 las páginas de la raíz «Rifas» se
pudieron **leer** —abren por enlace, sin sesión— pero **no editar**: el navegador de la sesión no tenía una cuenta de
Notion iniciada. Este archivo guarda lo que falta llevar allí. Cuando se sincronice, se anota la fecha en §3 y este
texto deja de ser la referencia.

## 1. Dónde va

| Destino | Qué |
|---|---|
| «Rifas — Unified Purchase & Sales Experience V2» (<https://app.notion.com/p/4276251dfeb7814c8295e2e77e56455f>) | Una sección nueva al final, **«16. Auditoría P00 contra el código — 29/11/2026»**, con el texto de §2. No se borra ni se reescribe nada de lo anterior (reglas de gestión documental de la raíz) |
| §14 de esa misma página, «Decisiones pendientes y trazabilidad» | Una línea que remita a la sección 16: el «mapeo de estados» y el «inicio formal de compra» ya tienen propuesta; lo demás sigue pendiente |

## 2. Texto para la sección 16

> **Estado.** P00 (auditoría y plan) terminada el 29/11/2026 y a la espera de revisión del dueño. Sin cambios de
> producto, sin migraciones y sin despliegue. Rama local `feature/portal-comprador`, base `4c04e80`, migración `0090`.
> Evidencia: `npm run verify` correcto (125 archivos, 2.455 pruebas unitarias, compilación). Las pruebas de base y de
> navegador **no se ejecutaron**: la base local tiene datos de revisión y no se reinicia sin decisión del dueño.
>
> **Verificado en el código — ya existe.** Reserva todo o nada al enviar la solicitud (15 minutos por omisión; vence
> sola, sin tarea programada). Atención del vendedor por boleta, atómica e idempotente, con valor recibido de $0 al
> precio: **la venta sin abono está permitida**. Vínculo comprador–cliente con aceptación del comprador. Compartir la
> boleta promocional, opcional.
>
> **Verificado en el código — no existe y V2 lo necesita.** Declaración de pago del comprador. Cancelación por el
> comprador. Marca «Requiere atención». Cuentas del vendedor para un abono posterior. Avisos al comprador (la tabla de
> avisos exige un perfil interno). Reparto por igual de un monto global (el reparto actual es secuencial). Tope de
> reservas por comprador.
>
> **Propuesto, no aprobado.** El estado visible de la compra se deriva con una función nueva, sin tocar los cuatro
> estados actuales de la solicitud (nueva, atendida en parte, reserva vencida, atendida):
>
> | Condición | Comprador | Vendedor |
> |---|---|---|
> | Todo atendido, con alguna asignada | Compra confirmada | Sale de la lista |
> | Todo atendido, ninguna asignada | Cancelada | Sale de la lista |
> | Pendientes y marca de atención | Requiere atención | Revisar pago |
> | Pendientes y pago declarado | Por confirmar | Pago reportado |
> | Pendientes y reserva vigente | Pendiente de pago | Esperando al cliente |
> | Pendientes, reserva vencida y sin pago declarado | Vencida | Por decidir |
>
> **Pendiente de decisión del dueño antes de P01.** (1) Qué pasa con la reserva cuando hay un pago declarado. (2) Si
> una compra vencida sin pago se cierra para el vendedor o sigue pudiendo asignarla. (3) Si el comprador puede
> cancelar. (4) El glosario: «compra», «Ventas pendientes» y los seis estados chocan con la guía de textos vigente.
> (5) Cómo ejecutar las pruebas sin reiniciar la base de revisión. Las demás (atención, navegación del vendedor, «Mis
> ventas», push del comprador, prototipos fuera de Git, cuentas con el catálogo cerrado, tope de reservas) no bloquean
> P01.
>
> **Fases.** El encargo las numera P00–P04; esta página, 00–06. Correspondencia: P00 = 00 y 01; P01 = 02 (parte) y
> 03; P02 = 04; P03 = 02 (ayudas) y 05; P04 = 06.
>
> **Dónde está el detalle.** Carpeta `docs/purchase-sales-v2/` del repositorio (decisión D-270): plan maestro,
> auditoría, arquitectura, decisiones y riesgos, estado de fases, matriz de pruebas, validación visual y relevo.

## 3. Registro

| Fecha | Qué | Estado |
|---|---|---|
| 2026-11-29 | Sección 16 (P00) | **Sin sincronizar**: lectura sí, escritura no |
