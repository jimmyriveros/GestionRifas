-- =============================================================================
-- RECUPERACIÓN: devolver el ESQUEMA de la 0094 al de la 0093 (D-280)
--
-- NO es una migración: vive fuera de `supabase/migrations/` para que la CLI no la
-- aplique nunca sola. Se ejecuta a mano, y DESPUÉS de `0095_a_0094.sql` si la 0095
-- está aplicada. La 0094 es SOLO LOCAL.
--
-- QUÉ CONSERVA: todo. La 0094 no guarda datos de negocio: solo publica señales.
--
-- QUÉ SE PIERDE: la actualización automática de las pantallas. Con el código de
-- P03 y sin esta migración, los canales se rechazan y la aplicación sigue
-- revalidando al volver a cada pantalla; para dejarlo limpio, vuelve además al
-- código anterior a P03 o apaga `RIFAS_REALTIME_SYNC=off`.
--
-- Se ejecuta entero o nada (una transacción).
-- =============================================================================
begin;

drop policy rifas_sync_listen on realtime.messages;

drop trigger sync_buyer_requests on buyer_requests;
drop trigger sync_buyer_payment_reports on buyer_payment_reports;
drop trigger sync_buyer_purchases on buyer_purchases;
drop trigger sync_buyer_client_links on buyer_client_links;
drop trigger sync_payments on payments;
drop trigger sync_payment_allocations on payment_allocations;
drop trigger sync_tickets on tickets;
drop trigger sync_ticket_holds on ticket_holds;
drop trigger sync_notifications on notifications;
drop trigger sync_memberships on memberships;

drop function sync_buyer_requests();
drop function sync_buyer_payment_reports();
drop function sync_buyer_purchases();
drop function sync_buyer_client_links();
drop function sync_payments();
drop function sync_payment_allocations();
drop function sync_tickets();
drop function sync_ticket_holds();
drop function sync_notifications();
drop function sync_memberships();
drop function sync_can_listen(text);
drop function sync_emit_catalog(uuid, uuid);
drop function sync_emit_buyer(uuid, text, uuid);
drop function sync_emit_user(uuid, text, uuid);
drop function sync_user_active(uuid);
drop function sync_emit(text, text, uuid);

commit;
