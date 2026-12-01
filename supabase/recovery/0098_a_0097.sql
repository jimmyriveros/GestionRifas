-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0098 al de la 0097 (V2-P-17, D-286)
--
-- NO es una migración: se ejecuta a mano, ANTES que `0097_a_0096.sql` si se van a
-- deshacer las dos. La 0098 es SOLO LOCAL.
--
-- QUÉ CONSERVA: todos los abonos registrados con `register_payment` —son pagos de
-- siempre, con sus asignaciones, saldos y bitácora—. Solo se pierde el
-- identificador de operación de cada uno (la tabla `payment_operations`).
--
-- QUÉ VUELVE, a sabiendas: I-229. El abono vuelve a entrar por `create_payment` sin
-- reintento seguro ni aviso de 10 minutos. LA APLICACIÓN TIENE QUE VOLVER AL CÓDIGO
-- DE ANTES (la acción `createPayment` llama a `create_payment`): con el código
-- nuevo y este reverso, registrar un abono responde que la función no existe.
--
-- Se ejecuta entero o nada (una transacción).
-- =============================================================================
begin;

grant execute on function create_payment(uuid, bigint, jsonb, date, payment_method, text) to authenticated;

drop function register_payment(uuid, uuid, bigint, jsonb, date, payment_method, text, boolean);
drop function payment_operation_fingerprint(uuid, bigint, jsonb, date, payment_method, text);
drop function payment_duplicate_window();
drop table payment_operations;

delete from supabase_migrations.schema_migrations where version = '0098';

commit;
