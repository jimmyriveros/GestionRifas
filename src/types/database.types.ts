export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      app_feature_flags: {
        Row: {
          enabled: boolean
          key: string
          updated_at: string
        }
        Insert: {
          enabled?: boolean
          key: string
          updated_at?: string
        }
        Update: {
          enabled?: boolean
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_profile_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: number
          ip_address: unknown
          new_values: Json | null
          old_values: Json | null
          organization_id: string
          user_agent: string | null
        }
        Insert: {
          action: string
          actor_profile_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: never
          ip_address?: unknown
          new_values?: Json | null
          old_values?: Json | null
          organization_id: string
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_profile_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: never
          ip_address?: unknown
          new_values?: Json | null
          old_values?: Json | null
          organization_id?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_profile_id_fkey"
            columns: ["actor_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      buyer_account_events: {
        Row: {
          action: string
          buyer_account_id: string
          created_at: string
          id: number
          new_values: Json | null
          old_values: Json | null
        }
        Insert: {
          action: string
          buyer_account_id: string
          created_at?: string
          id?: never
          new_values?: Json | null
          old_values?: Json | null
        }
        Update: {
          action?: string
          buyer_account_id?: string
          created_at?: string
          id?: never
          new_values?: Json | null
          old_values?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "buyer_account_events_buyer_account_id_fkey"
            columns: ["buyer_account_id"]
            isOneToOne: false
            referencedRelation: "buyer_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      buyer_accounts: {
        Row: {
          auth_user_id: string
          created_at: string
          email: string
          full_name: string
          id: string
          origin: string
          phone_country: string
          phone_e164: string
          updated_at: string
        }
        Insert: {
          auth_user_id: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          origin: string
          phone_country: string
          phone_e164: string
          updated_at?: string
        }
        Update: {
          auth_user_id?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          origin?: string
          phone_country?: string
          phone_e164?: string
          updated_at?: string
        }
        Relationships: []
      }
      buyer_cart_items: {
        Row: {
          added_at: string
          cart_id: string
          id: string
          organization_id: string
          ticket_id: string
        }
        Insert: {
          added_at?: string
          cart_id: string
          id?: string
          organization_id: string
          ticket_id: string
        }
        Update: {
          added_at?: string
          cart_id?: string
          id?: string
          organization_id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_cart_items_cart_id_fkey"
            columns: ["cart_id"]
            isOneToOne: false
            referencedRelation: "buyer_carts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_cart_items_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_cart_items_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_seller_ticket_list"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_cart_items_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_ticket_balances"
            referencedColumns: ["ticket_id", "organization_id"]
          },
        ]
      }
      buyer_carts: {
        Row: {
          buyer_account_id: string
          catalog_slug: string
          created_at: string
          id: string
          organization_id: string
          raffle_id: string
          seller_id: string
          updated_at: string
        }
        Insert: {
          buyer_account_id: string
          catalog_slug: string
          created_at?: string
          id?: string
          organization_id: string
          raffle_id: string
          seller_id: string
          updated_at?: string
        }
        Update: {
          buyer_account_id?: string
          catalog_slug?: string
          created_at?: string
          id?: string
          organization_id?: string
          raffle_id?: string
          seller_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_carts_buyer_account_id_fkey"
            columns: ["buyer_account_id"]
            isOneToOne: false
            referencedRelation: "buyer_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_carts_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_carts_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_carts_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_carts_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_org_member_list"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
      buyer_client_links: {
        Row: {
          activated_at: string | null
          buyer_account_id: string
          client_id: string
          created_at: string
          id: string
          organization_id: string
          origin: string
          proposed_at: string
          proposed_by: string | null
          rejected_at: string | null
          request_id: string | null
          seller_id: string
          status: string
          updated_at: string
        }
        Insert: {
          activated_at?: string | null
          buyer_account_id: string
          client_id: string
          created_at?: string
          id?: string
          organization_id: string
          origin: string
          proposed_at?: string
          proposed_by?: string | null
          rejected_at?: string | null
          request_id?: string | null
          seller_id: string
          status: string
          updated_at?: string
        }
        Update: {
          activated_at?: string | null
          buyer_account_id?: string
          client_id?: string
          created_at?: string
          id?: string
          organization_id?: string
          origin?: string
          proposed_at?: string
          proposed_by?: string | null
          rejected_at?: string | null
          request_id?: string | null
          seller_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_client_links_buyer_account_id_fkey"
            columns: ["buyer_account_id"]
            isOneToOne: false
            referencedRelation: "buyer_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_client_links_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "seller_id"]
          },
          {
            foreignKeyName: "buyer_client_links_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "seller_id"]
          },
          {
            foreignKeyName: "buyer_client_links_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_client_links_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "buyer_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_client_links_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_client_links_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_org_member_list"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
      buyer_consents: {
        Row: {
          accepted: boolean
          buyer_account_id: string
          document: string
          id: number
          recorded_at: string
          source: string
          version: string
        }
        Insert: {
          accepted: boolean
          buyer_account_id: string
          document: string
          id?: never
          recorded_at?: string
          source: string
          version: string
        }
        Update: {
          accepted?: boolean
          buyer_account_id?: string
          document?: string
          id?: never
          recorded_at?: string
          source?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_consents_buyer_account_id_fkey"
            columns: ["buyer_account_id"]
            isOneToOne: false
            referencedRelation: "buyer_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      buyer_identifiers: {
        Row: {
          buyer_account_id: string
          created_at: string
          id: string
          in_conflict: boolean
          kind: string
          login_enabled: boolean
          updated_at: string
          value: string
          verified_at: string | null
        }
        Insert: {
          buyer_account_id: string
          created_at?: string
          id?: string
          in_conflict?: boolean
          kind: string
          login_enabled?: boolean
          updated_at?: string
          value: string
          verified_at?: string | null
        }
        Update: {
          buyer_account_id?: string
          created_at?: string
          id?: string
          in_conflict?: boolean
          kind?: string
          login_enabled?: boolean
          updated_at?: string
          value?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "buyer_identifiers_buyer_account_id_fkey"
            columns: ["buyer_account_id"]
            isOneToOne: false
            referencedRelation: "buyer_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      buyer_payment_reports: {
        Row: {
          buyer_account_id: string
          declared_at: string
          id: string
          kind: string
          last_opened_at: string | null
          organization_id: string
          purchase_id: string | null
          raffle_id: string
          reopened_count: number
          report_key: string
          request_id: string | null
          resolution: string | null
          resolved_at: string | null
          seller_id: string
        }
        Insert: {
          buyer_account_id: string
          declared_at?: string
          id?: string
          kind: string
          last_opened_at?: string | null
          organization_id: string
          purchase_id?: string | null
          raffle_id: string
          reopened_count?: number
          report_key: string
          request_id?: string | null
          resolution?: string | null
          resolved_at?: string | null
          seller_id: string
        }
        Update: {
          buyer_account_id?: string
          declared_at?: string
          id?: string
          kind?: string
          last_opened_at?: string | null
          organization_id?: string
          purchase_id?: string | null
          raffle_id?: string
          reopened_count?: number
          report_key?: string
          request_id?: string | null
          resolution?: string | null
          resolved_at?: string | null
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_payment_reports_buyer_account_id_fkey"
            columns: ["buyer_account_id"]
            isOneToOne: false
            referencedRelation: "buyer_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_payment_reports_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "buyer_purchases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_payment_reports_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "buyer_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      buyer_purchases: {
        Row: {
          buyer_account_id: string
          client_id: string
          created_at: string
          daily_number: string
          end_reason: string | null
          ended_at: string | null
          id: string
          link_id: string | null
          organization_id: string
          raffle_id: string
          request_line_id: string | null
          sale_date: string
          sale_price: number
          seller_id: string
          source: string
          started_at: string
          ticket_id: string
          weekly_number: string | null
        }
        Insert: {
          buyer_account_id: string
          client_id: string
          created_at?: string
          daily_number: string
          end_reason?: string | null
          ended_at?: string | null
          id?: string
          link_id?: string | null
          organization_id: string
          raffle_id: string
          request_line_id?: string | null
          sale_date: string
          sale_price: number
          seller_id: string
          source: string
          started_at: string
          ticket_id: string
          weekly_number?: string | null
        }
        Update: {
          buyer_account_id?: string
          client_id?: string
          created_at?: string
          daily_number?: string
          end_reason?: string | null
          ended_at?: string | null
          id?: string
          link_id?: string | null
          organization_id?: string
          raffle_id?: string
          request_line_id?: string | null
          sale_date?: string
          sale_price?: number
          seller_id?: string
          source?: string
          started_at?: string
          ticket_id?: string
          weekly_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "buyer_purchases_buyer_account_id_fkey"
            columns: ["buyer_account_id"]
            isOneToOne: false
            referencedRelation: "buyer_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_purchases_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "seller_id"]
          },
          {
            foreignKeyName: "buyer_purchases_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "seller_id"]
          },
          {
            foreignKeyName: "buyer_purchases_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "buyer_client_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_purchases_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_purchases_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_purchases_request_line_id_fkey"
            columns: ["request_line_id"]
            isOneToOne: false
            referencedRelation: "buyer_request_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_purchases_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_purchases_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_seller_ticket_list"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_purchases_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_ticket_balances"
            referencedColumns: ["ticket_id", "organization_id"]
          },
        ]
      }
      buyer_request_lines: {
        Row: {
          hold_id: string
          id: string
          operation_id: string | null
          organization_id: string
          position: number
          received_amount: number | null
          request_id: string
          resolved_at: string | null
          resolved_by: string | null
          sale_price: number | null
          status: string
          ticket_id: string
        }
        Insert: {
          hold_id: string
          id?: string
          operation_id?: string | null
          organization_id: string
          position: number
          received_amount?: number | null
          request_id: string
          resolved_at?: string | null
          resolved_by?: string | null
          sale_price?: number | null
          status?: string
          ticket_id: string
        }
        Update: {
          hold_id?: string
          id?: string
          operation_id?: string | null
          organization_id?: string
          position?: number
          received_amount?: number | null
          request_id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          sale_price?: number | null
          status?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_request_lines_hold_fkey"
            columns: ["hold_id"]
            isOneToOne: true
            referencedRelation: "ticket_holds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_request_lines_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "buyer_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_request_lines_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_request_lines_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_request_lines_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_seller_ticket_list"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_request_lines_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_ticket_balances"
            referencedColumns: ["ticket_id", "organization_id"]
          },
        ]
      }
      buyer_request_operations: {
        Row: {
          assigned_count: number
          client_id: string | null
          created_at: string
          fingerprint: string
          id: string
          line_ids: string[]
          organization_id: string
          payment_id: string | null
          received_total: number
          request_id: string
          returned_count: number
          seller_id: string
        }
        Insert: {
          assigned_count: number
          client_id?: string | null
          created_at?: string
          fingerprint: string
          id: string
          line_ids: string[]
          organization_id: string
          payment_id?: string | null
          received_total: number
          request_id: string
          returned_count: number
          seller_id: string
        }
        Update: {
          assigned_count?: number
          client_id?: string | null
          created_at?: string
          fingerprint?: string
          id?: string
          line_ids?: string[]
          organization_id?: string
          payment_id?: string | null
          received_total?: number
          request_id?: string
          returned_count?: number
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_request_operations_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "seller_id"]
          },
          {
            foreignKeyName: "buyer_request_operations_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "seller_id"]
          },
          {
            foreignKeyName: "buyer_request_operations_payment_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_request_operations_payment_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "v_payment_history"
            referencedColumns: ["payment_id"]
          },
          {
            foreignKeyName: "buyer_request_operations_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "buyer_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      buyer_requests: {
        Row: {
          assigned_count: number
          buyer_account_id: string
          buyer_email: string
          buyer_name: string
          buyer_phone: string
          cancelled_at: string | null
          cancelled_by: string | null
          cart_id: string | null
          client_id: string | null
          created_at: string
          expires_at: string
          id: string
          last_operation_at: string | null
          line_count: number
          organization_id: string
          payment_declared_at: string | null
          raffle_id: string
          reference: string
          request_key: string
          reservation_minutes: number
          returned_count: number
          review_due_at: string | null
          review_overdue_notified_at: string | null
          seller_id: string
          submitted_at: string
          updated_at: string
        }
        Insert: {
          assigned_count?: number
          buyer_account_id: string
          buyer_email: string
          buyer_name: string
          buyer_phone: string
          cancelled_at?: string | null
          cancelled_by?: string | null
          cart_id?: string | null
          client_id?: string | null
          created_at?: string
          expires_at: string
          id?: string
          last_operation_at?: string | null
          line_count: number
          organization_id: string
          payment_declared_at?: string | null
          raffle_id: string
          reference: string
          request_key: string
          reservation_minutes: number
          returned_count?: number
          review_due_at?: string | null
          review_overdue_notified_at?: string | null
          seller_id: string
          submitted_at: string
          updated_at?: string
        }
        Update: {
          assigned_count?: number
          buyer_account_id?: string
          buyer_email?: string
          buyer_name?: string
          buyer_phone?: string
          cancelled_at?: string | null
          cancelled_by?: string | null
          cart_id?: string | null
          client_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          last_operation_at?: string | null
          line_count?: number
          organization_id?: string
          payment_declared_at?: string | null
          raffle_id?: string
          reference?: string
          request_key?: string
          reservation_minutes?: number
          returned_count?: number
          review_due_at?: string | null
          review_overdue_notified_at?: string | null
          seller_id?: string
          submitted_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_requests_buyer_account_id_fkey"
            columns: ["buyer_account_id"]
            isOneToOne: false
            referencedRelation: "buyer_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_requests_cart_id_fkey"
            columns: ["cart_id"]
            isOneToOne: false
            referencedRelation: "buyer_carts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_requests_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "seller_id"]
          },
          {
            foreignKeyName: "buyer_requests_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "seller_id"]
          },
          {
            foreignKeyName: "buyer_requests_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_requests_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_requests_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "buyer_requests_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_org_member_list"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
      clients: {
        Row: {
          alias: string | null
          archived_at: string | null
          created_at: string
          email: string | null
          id: string
          handover_id: string | null
          name: string
          notes: string | null
          organization_id: string
          phone: string
          search_text: string | null
          seller_id: string
          updated_at: string
        }
        Insert: {
          alias?: string | null
          archived_at?: string | null
          created_at?: string
          email?: string | null
          id?: string
          handover_id?: string | null
          name: string
          notes?: string | null
          organization_id: string
          phone: string
          search_text?: string | null
          seller_id: string
          updated_at?: string
        }
        Update: {
          alias?: string | null
          archived_at?: string | null
          created_at?: string
          email?: string | null
          id?: string
          handover_id?: string | null
          name?: string
          notes?: string | null
          organization_id?: string
          phone?: string
          search_text?: string | null
          seller_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clients_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
      commission_ledger: {
        Row: {
          amount: number
          created_at: string
          from_seller_id: string | null
          id: string
          movement: Database["public"]["Enums"]["commission_movement"]
          organization_id: string
          raffle_id: string
          rate: number
          seller_id: string
          team_movement: boolean
          ticket_id: string | null
          tickets_paid: number
        }
        Insert: {
          amount: number
          created_at?: string
          from_seller_id?: string | null
          id?: string
          movement: Database["public"]["Enums"]["commission_movement"]
          organization_id: string
          raffle_id: string
          rate: number
          seller_id: string
          team_movement?: boolean
          ticket_id?: string | null
          tickets_paid: number
        }
        Update: {
          amount?: number
          created_at?: string
          from_seller_id?: string | null
          id?: string
          movement?: Database["public"]["Enums"]["commission_movement"]
          organization_id?: string
          raffle_id?: string
          rate?: number
          seller_id?: string
          team_movement?: boolean
          ticket_id?: string | null
          tickets_paid?: number
        }
        Relationships: [
          {
            foreignKeyName: "commission_ledger_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commission_ledger_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "commission_ledger_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
        ]
      }
      commission_tier_list_items: {
        Row: {
          list_id: string
          min_tickets: number
          rate: number
        }
        Insert: {
          list_id: string
          min_tickets: number
          rate: number
        }
        Update: {
          list_id?: string
          min_tickets?: number
          rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "commission_tier_list_items_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "commission_tier_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      commission_tier_lists: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          kind: Database["public"]["Enums"]["commission_tier_list_kind"]
          organization_id: string
          owner_profile_id: string | null
          template_version: number | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind: Database["public"]["Enums"]["commission_tier_list_kind"]
          organization_id: string
          owner_profile_id?: string | null
          template_version?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["commission_tier_list_kind"]
          organization_id?: string
          owner_profile_id?: string | null
          template_version?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "commission_tier_lists_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commission_tier_lists_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commission_tier_lists_owner_profile_id_fkey"
            columns: ["owner_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      declared_prize_awards: {
        Row: {
          amount: number | null
          basis: string
          declared_title: string
          id: string
          in_kind_description: string | null
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          match_id: string
          organization_id: string
          prize_id: string
          raffle_id: string
          recorded_at: string
          recorded_by: string | null
          result_id: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        Insert: {
          amount?: number | null
          basis: string
          declared_title: string
          id?: string
          in_kind_description?: string | null
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          match_id: string
          organization_id: string
          prize_id: string
          raffle_id: string
          recorded_at?: string
          recorded_by?: string | null
          result_id: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          amount?: number | null
          basis?: string
          declared_title?: string
          id?: string
          in_kind_description?: string | null
          match_field?: Database["public"]["Enums"]["lottery_match_field"]
          match_id?: string
          organization_id?: string
          prize_id?: string
          raffle_id?: string
          recorded_at?: string
          recorded_by?: string | null
          result_id?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "declared_prize_awards_match_fk"
            columns: [
              "match_id",
              "result_id",
              "organization_id",
              "raffle_id",
              "match_field",
            ]
            isOneToOne: false
            referencedRelation: "lottery_ticket_matches"
            referencedColumns: [
              "id",
              "result_id",
              "organization_id",
              "raffle_id",
              "match_field",
            ]
          },
          {
            foreignKeyName: "declared_prize_awards_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "declared_prize_awards_prize_fk"
            columns: ["prize_id", "raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffle_prizes"
            referencedColumns: ["id", "raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "declared_prize_awards_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "declared_prize_awards_result_id_fkey"
            columns: ["result_id"]
            isOneToOne: false
            referencedRelation: "lottery_results"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "declared_prize_awards_voided_by_fkey"
            columns: ["voided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lottery_draw_schedules: {
        Row: {
          change_reason:
            | Database["public"]["Enums"]["lottery_schedule_change_reason"]
            | null
          created_at: string
          draw_number: string
          id: string
          lottery_code: Database["public"]["Enums"]["lottery_code"]
          official_scheduled_at: string | null
          original_scheduled_at: string | null
          reference_date: string
          schedule_status: Database["public"]["Enums"]["lottery_schedule_status"]
          schedule_version: number
          source_authority: string | null
          source_content_hash: string | null
          source_document_version: string | null
          source_url: string | null
          updated_at: string
          verified_at: string | null
        }
        Insert: {
          change_reason?:
            | Database["public"]["Enums"]["lottery_schedule_change_reason"]
            | null
          created_at?: string
          draw_number: string
          id?: string
          lottery_code: Database["public"]["Enums"]["lottery_code"]
          official_scheduled_at?: string | null
          original_scheduled_at?: string | null
          reference_date: string
          schedule_status?: Database["public"]["Enums"]["lottery_schedule_status"]
          schedule_version?: number
          source_authority?: string | null
          source_content_hash?: string | null
          source_document_version?: string | null
          source_url?: string | null
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          change_reason?:
            | Database["public"]["Enums"]["lottery_schedule_change_reason"]
            | null
          created_at?: string
          draw_number?: string
          id?: string
          lottery_code?: Database["public"]["Enums"]["lottery_code"]
          official_scheduled_at?: string | null
          original_scheduled_at?: string | null
          reference_date?: string
          schedule_status?: Database["public"]["Enums"]["lottery_schedule_status"]
          schedule_version?: number
          source_authority?: string | null
          source_content_hash?: string | null
          source_document_version?: string | null
          source_url?: string | null
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      lottery_results: {
        Row: {
          confirmed_at: string | null
          conflicting_winning_number: string | null
          created_at: string
          evidence: Json
          fetched_at: string
          id: string
          published_at: string | null
          schedule_id: string
          series: string | null
          source_content_hash: string | null
          source_kind: string | null
          source_url: string | null
          updated_at: string
          validation_status: Database["public"]["Enums"]["lottery_result_validation_status"]
          winning_number: string | null
        }
        Insert: {
          confirmed_at?: string | null
          conflicting_winning_number?: string | null
          created_at?: string
          evidence?: Json
          fetched_at?: string
          id?: string
          published_at?: string | null
          schedule_id: string
          series?: string | null
          source_content_hash?: string | null
          source_kind?: string | null
          source_url?: string | null
          updated_at?: string
          validation_status?: Database["public"]["Enums"]["lottery_result_validation_status"]
          winning_number?: string | null
        }
        Update: {
          confirmed_at?: string | null
          conflicting_winning_number?: string | null
          created_at?: string
          evidence?: Json
          fetched_at?: string
          id?: string
          published_at?: string | null
          schedule_id?: string
          series?: string | null
          source_content_hash?: string | null
          source_kind?: string | null
          source_url?: string | null
          updated_at?: string
          validation_status?: Database["public"]["Enums"]["lottery_result_validation_status"]
          winning_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lottery_results_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: true
            referencedRelation: "lottery_draw_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      lottery_source_observations: {
        Row: {
          content_hash: string | null
          created_at: string
          evidence: Json
          fetched_at: string
          id: string
          observed_date: string
          observed_draw_number: string | null
          schedule_id: string
          series: string | null
          source_class: string
          source_id: string
          source_url: string
          updated_at: string
          winning_number: string
        }
        Insert: {
          content_hash?: string | null
          created_at?: string
          evidence?: Json
          fetched_at?: string
          id?: string
          observed_date: string
          observed_draw_number?: string | null
          schedule_id: string
          series?: string | null
          source_class: string
          source_id: string
          source_url: string
          updated_at?: string
          winning_number: string
        }
        Update: {
          content_hash?: string | null
          created_at?: string
          evidence?: Json
          fetched_at?: string
          id?: string
          observed_date?: string
          observed_draw_number?: string | null
          schedule_id?: string
          series?: string | null
          source_class?: string
          source_id?: string
          source_url?: string
          updated_at?: string
          winning_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "lottery_source_observations_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "lottery_draw_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      lottery_sync_lock: {
        Row: {
          acquired_at: string | null
          holder: string | null
          id: number
          updated_at: string
        }
        Insert: {
          acquired_at?: string | null
          holder?: string | null
          id?: number
          updated_at?: string
        }
        Update: {
          acquired_at?: string | null
          holder?: string | null
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      lottery_sync_runs: {
        Row: {
          attempt: number
          correlation_id: string | null
          created_at: string
          error_code: string | null
          finished_at: string | null
          id: string
          kind: Database["public"]["Enums"]["lottery_sync_kind"]
          lottery_code: Database["public"]["Enums"]["lottery_code"] | null
          outcome: Database["public"]["Enums"]["lottery_sync_outcome"]
          records_changed: number
          records_read: number
          records_skipped: number
          schedule_id: string | null
          started_at: string
          strategy: string
        }
        Insert: {
          attempt?: number
          correlation_id?: string | null
          created_at?: string
          error_code?: string | null
          finished_at?: string | null
          id?: string
          kind: Database["public"]["Enums"]["lottery_sync_kind"]
          lottery_code?: Database["public"]["Enums"]["lottery_code"] | null
          outcome?: Database["public"]["Enums"]["lottery_sync_outcome"]
          records_changed?: number
          records_read?: number
          records_skipped?: number
          schedule_id?: string | null
          started_at?: string
          strategy?: string
        }
        Update: {
          attempt?: number
          correlation_id?: string | null
          created_at?: string
          error_code?: string | null
          finished_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["lottery_sync_kind"]
          lottery_code?: Database["public"]["Enums"]["lottery_code"] | null
          outcome?: Database["public"]["Enums"]["lottery_sync_outcome"]
          records_changed?: number
          records_read?: number
          records_skipped?: number
          schedule_id?: string | null
          started_at?: string
          strategy?: string
        }
        Relationships: [
          {
            foreignKeyName: "lottery_sync_runs_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "lottery_draw_schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      lottery_ticket_match_prizes: {
        Row: {
          created_at: string
          id: string
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          match_id: string
          organization_id: string
          prize_id: string
          prize_version_id: string
          raffle_id: string
          result_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          match_id: string
          organization_id: string
          prize_id: string
          prize_version_id: string
          raffle_id: string
          result_id: string
        }
        Update: {
          created_at?: string
          id?: string
          match_field?: Database["public"]["Enums"]["lottery_match_field"]
          match_id?: string
          organization_id?: string
          prize_id?: string
          prize_version_id?: string
          raffle_id?: string
          result_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lottery_ticket_match_prizes_match_fk"
            columns: [
              "match_id",
              "result_id",
              "organization_id",
              "raffle_id",
              "match_field",
            ]
            isOneToOne: false
            referencedRelation: "lottery_ticket_matches"
            referencedColumns: [
              "id",
              "result_id",
              "organization_id",
              "raffle_id",
              "match_field",
            ]
          },
          {
            foreignKeyName: "lottery_ticket_match_prizes_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lottery_ticket_match_prizes_prize_fk"
            columns: ["prize_id", "raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffle_prizes"
            referencedColumns: ["id", "raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "lottery_ticket_match_prizes_result_id_fkey"
            columns: ["result_id"]
            isOneToOne: false
            referencedRelation: "lottery_results"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lottery_ticket_match_prizes_version_fk"
            columns: ["prize_version_id", "prize_id"]
            isOneToOne: false
            referencedRelation: "raffle_prize_versions"
            referencedColumns: ["id", "prize_id"]
          },
        ]
      }
      lottery_ticket_matches: {
        Row: {
          assigned_at: string | null
          assignment_status: Database["public"]["Enums"]["lottery_assignment_status"]
          client_id: string | null
          created_at: string
          id: string
          inventory_status_at_draw: Database["public"]["Enums"]["ticket_inventory_status"]
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          matched_number: string
          organization_id: string
          raffle_id: string
          result_id: string
          seller_id: string
          ticket_created_at: string
          ticket_id: string
        }
        Insert: {
          assigned_at?: string | null
          assignment_status: Database["public"]["Enums"]["lottery_assignment_status"]
          client_id?: string | null
          created_at?: string
          id?: string
          inventory_status_at_draw: Database["public"]["Enums"]["ticket_inventory_status"]
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          matched_number: string
          organization_id: string
          raffle_id: string
          result_id: string
          seller_id: string
          ticket_created_at: string
          ticket_id: string
        }
        Update: {
          assigned_at?: string | null
          assignment_status?: Database["public"]["Enums"]["lottery_assignment_status"]
          client_id?: string | null
          created_at?: string
          id?: string
          inventory_status_at_draw?: Database["public"]["Enums"]["ticket_inventory_status"]
          match_field?: Database["public"]["Enums"]["lottery_match_field"]
          matched_number?: string
          organization_id?: string
          raffle_id?: string
          result_id?: string
          seller_id?: string
          ticket_created_at?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lottery_ticket_matches_client_org_fk"
            columns: ["client_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "lottery_ticket_matches_client_org_fk"
            columns: ["client_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "organization_id"]
          },
          {
            foreignKeyName: "lottery_ticket_matches_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lottery_ticket_matches_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "lottery_ticket_matches_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "lottery_ticket_matches_result_id_fkey"
            columns: ["result_id"]
            isOneToOne: false
            referencedRelation: "lottery_results"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lottery_ticket_matches_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "lottery_ticket_matches_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "lottery_ticket_matches_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_ticket_balances"
            referencedColumns: ["ticket_id", "organization_id"]
          },
        ]
      }
      memberships: {
        Row: {
          commission_model: Database["public"]["Enums"]["commission_model"]
          created_at: string
          direct_commission_mode: Database["public"]["Enums"]["commission_agreement_mode"]
          direct_fixed_amount: number | null
          direct_tier_list_id: string | null
          fixed_commission_amount: number | null
          id: string
          invited_by: string | null
          is_active: boolean
          organization_id: string
          parent_seller_id: string | null
          profile_id: string
          public_catalog_enabled: boolean
          public_raffle_id: string | null
          public_slug: string | null
          public_whatsapp_number: string | null
          role: Database["public"]["Enums"]["app_role"]
          team_tier_list_id: string | null
          updated_at: string
          weekly_results_custom_message: string | null
          weekly_results_use_custom_message: boolean
          whatsapp_custom_message: string | null
          whatsapp_group_url: string | null
          whatsapp_use_custom_message: boolean
        }
        Insert: {
          commission_model?: Database["public"]["Enums"]["commission_model"]
          created_at?: string
          direct_commission_mode?: Database["public"]["Enums"]["commission_agreement_mode"]
          direct_fixed_amount?: number | null
          direct_tier_list_id?: string | null
          fixed_commission_amount?: number | null
          id?: string
          invited_by?: string | null
          is_active?: boolean
          organization_id: string
          parent_seller_id?: string | null
          profile_id: string
          public_catalog_enabled?: boolean
          public_raffle_id?: string | null
          public_slug?: string | null
          public_whatsapp_number?: string | null
          role: Database["public"]["Enums"]["app_role"]
          team_tier_list_id?: string | null
          updated_at?: string
          weekly_results_custom_message?: string | null
          weekly_results_use_custom_message?: boolean
          whatsapp_custom_message?: string | null
          whatsapp_group_url?: string | null
          whatsapp_use_custom_message?: boolean
        }
        Update: {
          commission_model?: Database["public"]["Enums"]["commission_model"]
          created_at?: string
          direct_commission_mode?: Database["public"]["Enums"]["commission_agreement_mode"]
          direct_fixed_amount?: number | null
          direct_tier_list_id?: string | null
          fixed_commission_amount?: number | null
          id?: string
          invited_by?: string | null
          is_active?: boolean
          organization_id?: string
          parent_seller_id?: string | null
          profile_id?: string
          public_catalog_enabled?: boolean
          public_raffle_id?: string | null
          public_slug?: string | null
          public_whatsapp_number?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          team_tier_list_id?: string | null
          updated_at?: string
          weekly_results_custom_message?: string | null
          weekly_results_use_custom_message?: boolean
          whatsapp_custom_message?: string | null
          whatsapp_group_url?: string | null
          whatsapp_use_custom_message?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "memberships_direct_tier_list_fk"
            columns: ["direct_tier_list_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "commission_tier_lists"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "memberships_team_tier_list_fk"
            columns: ["team_tier_list_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "commission_tier_lists"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "memberships_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_parent_seller_fk"
            columns: ["parent_seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "memberships_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_public_raffle_org_fk"
            columns: ["public_raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "memberships_public_raffle_org_fk"
            columns: ["public_raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
        ]
      }
      notifications: {
        Row: {
          actor_profile_id: string | null
          created_at: string
          data: Json
          entity_id: string | null
          entity_type: string | null
          id: string
          kind: string
          organization_id: string
          read_at: string | null
          recipient_profile_id: string
        }
        Insert: {
          actor_profile_id?: string | null
          created_at?: string
          data?: Json
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          kind: string
          organization_id: string
          read_at?: string | null
          recipient_profile_id: string
        }
        Update: {
          actor_profile_id?: string | null
          created_at?: string
          data?: Json
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          kind?: string
          organization_id?: string
          read_at?: string | null
          recipient_profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_actor_profile_id_fkey"
            columns: ["actor_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_recipient_org_fk"
            columns: ["recipient_profile_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "notifications_recipient_profile_id_fkey"
            columns: ["recipient_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          currency: string
          default_ticket_price: number
          id: string
          is_active: boolean
          name: string
          raffle_counter: number
          timezone: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency?: string
          default_ticket_price?: number
          id?: string
          is_active?: boolean
          name: string
          raffle_counter?: number
          timezone?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          default_ticket_price?: number
          id?: string
          is_active?: boolean
          name?: string
          raffle_counter?: number
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      payment_allocations: {
        Row: {
          amount: number
          client_id: string
          created_at: string
          id: string
          organization_id: string
          payment_id: string
          ticket_id: string
        }
        Insert: {
          amount: number
          client_id: string
          created_at?: string
          id?: string
          organization_id: string
          payment_id: string
          ticket_id: string
        }
        Update: {
          amount?: number
          client_id?: string
          created_at?: string
          id?: string
          organization_id?: string
          payment_id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alloc_payment_client_fk"
            columns: ["payment_id", "client_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id", "client_id"]
          },
          {
            foreignKeyName: "alloc_payment_client_fk"
            columns: ["payment_id", "client_id"]
            isOneToOne: false
            referencedRelation: "v_payment_history"
            referencedColumns: ["payment_id", "client_id"]
          },
          {
            foreignKeyName: "alloc_ticket_client_fk"
            columns: ["ticket_id", "client_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id", "client_id"]
          },
          {
            foreignKeyName: "alloc_ticket_client_fk"
            columns: ["ticket_id", "client_id"]
            isOneToOne: false
            referencedRelation: "v_ticket_balances"
            referencedColumns: ["ticket_id", "client_id"]
          },
          {
            foreignKeyName: "payment_allocations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_reminder_occurrences: {
        Row: {
          attended_at: string | null
          id: string
          notification_id: string | null
          organization_id: string
          processed_at: string
          reminder_id: string
          scheduled_for: string
          seller_id: string
          status: Database["public"]["Enums"]["reminder_occurrence_status"]
        }
        Insert: {
          attended_at?: string | null
          id?: string
          notification_id?: string | null
          organization_id: string
          processed_at?: string
          reminder_id: string
          scheduled_for: string
          seller_id: string
          status: Database["public"]["Enums"]["reminder_occurrence_status"]
        }
        Update: {
          attended_at?: string | null
          id?: string
          notification_id?: string | null
          organization_id?: string
          processed_at?: string
          reminder_id?: string
          scheduled_for?: string
          seller_id?: string
          status?: Database["public"]["Enums"]["reminder_occurrence_status"]
        }
        Relationships: [
          {
            foreignKeyName: "payment_reminder_occurrences_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_reminder_occurrences_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_reminder_occurrences_reminder_id_fkey"
            columns: ["reminder_id"]
            isOneToOne: false
            referencedRelation: "seller_payment_reminders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_reminder_occurrences_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
      payments: {
        Row: {
          client_id: string
          created_at: string
          created_by: string
          id: string
          notes: string | null
          organization_id: string
          payment_date: string
          payment_method: Database["public"]["Enums"]["payment_method"]
          seller_id: string
          total_amount: number
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        Insert: {
          client_id: string
          created_at?: string
          created_by: string
          id?: string
          notes?: string | null
          organization_id: string
          payment_date?: string
          payment_method?: Database["public"]["Enums"]["payment_method"]
          seller_id: string
          total_amount: number
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          client_id?: string
          created_at?: string
          created_by?: string
          id?: string
          notes?: string | null
          organization_id?: string
          payment_date?: string
          payment_method?: Database["public"]["Enums"]["payment_method"]
          seller_id?: string
          total_amount?: number
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_client_org_fk"
            columns: ["client_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "payments_client_org_fk"
            columns: ["client_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "organization_id"]
          },
          {
            foreignKeyName: "payments_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "seller_id"]
          },
          {
            foreignKeyName: "payments_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "seller_id"]
          },
          {
            foreignKeyName: "payments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "payments_voided_by_fkey"
            columns: ["voided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          activated_at: string | null
          alias: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
          phone: string
          updated_at: string
        }
        Insert: {
          activated_at?: string | null
          alias?: string | null
          created_at?: string
          email: string
          full_name: string
          id: string
          is_active?: boolean
          phone: string
          updated_at?: string
        }
        Update: {
          activated_at?: string | null
          alias?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string
          updated_at?: string
        }
        Relationships: []
      }
      promo_assets: {
        Row: {
          byte_size: number
          created_at: string
          created_by: string | null
          data: string
          id: string
          mime_type: string
          organization_id: string
          sha256: string
        }
        Insert: {
          byte_size: number
          created_at?: string
          created_by?: string | null
          data: string
          id?: string
          mime_type: string
          organization_id: string
          sha256: string
        }
        Update: {
          byte_size?: number
          created_at?: string
          created_by?: string | null
          data?: string
          id?: string
          mime_type?: string
          organization_id?: string
          sha256?: string
        }
        Relationships: [
          {
            foreignKeyName: "promo_assets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promo_assets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      push_outbox: {
        Row: {
          attempts: number
          buyer_notification_id: string | null
          claimed_at: string | null
          created_at: string
          id: string
          last_error: string | null
          next_attempt_at: string
          notification_id: string | null
          payload: Json
          sent_at: string | null
          status: Database["public"]["Enums"]["push_outbox_status"]
          updated_at: string
        }
        Insert: {
          attempts?: number
          buyer_notification_id?: string | null
          claimed_at?: string | null
          created_at?: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string
          notification_id?: string | null
          payload: Json
          sent_at?: string | null
          status?: Database["public"]["Enums"]["push_outbox_status"]
          updated_at?: string
        }
        Update: {
          attempts?: number
          buyer_notification_id?: string | null
          claimed_at?: string | null
          created_at?: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string
          notification_id?: string | null
          payload?: Json
          sent_at?: string | null
          status?: Database["public"]["Enums"]["push_outbox_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_outbox_buyer_notification_id_fkey"
            columns: ["buyer_notification_id"]
            isOneToOne: false
            referencedRelation: "buyer_notifications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_outbox_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          buyer_account_id: string | null
          created_at: string
          endpoint: string
          failure_count: number
          id: string
          last_failure_at: string | null
          last_success_at: string | null
          owner_epoch: number
          p256dh: string
          profile_id: string | null
          revoked_at: string | null
          revoked_reason: string | null
          success_count: number
          updated_at: string
          user_agent: string | null
        }
        Insert: {
          auth: string
          buyer_account_id?: string | null
          created_at?: string
          endpoint: string
          failure_count?: number
          id?: string
          last_failure_at?: string | null
          last_success_at?: string | null
          owner_epoch?: number
          p256dh: string
          profile_id?: string | null
          revoked_at?: string | null
          revoked_reason?: string | null
          success_count?: number
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          auth?: string
          buyer_account_id?: string | null
          created_at?: string
          endpoint?: string
          failure_count?: number
          id?: string
          last_failure_at?: string | null
          last_success_at?: string | null
          owner_epoch?: number
          p256dh?: string
          profile_id?: string | null
          revoked_at?: string | null
          revoked_reason?: string | null
          success_count?: number
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_buyer_account_id_fkey"
            columns: ["buyer_account_id"]
            isOneToOne: false
            referencedRelation: "buyer_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_subscriptions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      raffle_hold_settings: {
        Row: {
          duration_minutes: number
          max_active_per_seller: number
          organization_id: string
          raffle_id: string
          updated_at: string
          updated_by: string
        }
        Insert: {
          duration_minutes: number
          max_active_per_seller: number
          organization_id: string
          raffle_id: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          duration_minutes?: number
          max_active_per_seller?: number
          organization_id?: string
          raffle_id?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "raffle_hold_settings_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_hold_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      raffle_prize_reward_options: {
        Row: {
          amount: number | null
          created_at: string
          description: string | null
          id: string
          organization_id: string
          position: number
          version_id: string
        }
        Insert: {
          amount?: number | null
          created_at?: string
          description?: string | null
          id?: string
          organization_id: string
          position: number
          version_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          description?: string | null
          id?: string
          organization_id?: string
          position?: number
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "raffle_prize_reward_options_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raffle_prize_reward_options_version_fk"
            columns: ["version_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffle_prize_versions"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      raffle_prize_schedule_rules: {
        Row: {
          created_at: string
          end_date: string
          id: string
          lottery_code: Database["public"]["Enums"]["lottery_code"] | null
          lottery_mode: Database["public"]["Enums"]["raffle_prize_lottery_mode"]
          organization_id: string
          position: number
          start_date: string
          version_id: string
          weekdays: number[]
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          lottery_code?: Database["public"]["Enums"]["lottery_code"] | null
          lottery_mode: Database["public"]["Enums"]["raffle_prize_lottery_mode"]
          organization_id: string
          position: number
          start_date: string
          version_id: string
          weekdays: number[]
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          lottery_code?: Database["public"]["Enums"]["lottery_code"] | null
          lottery_mode?: Database["public"]["Enums"]["raffle_prize_lottery_mode"]
          organization_id?: string
          position?: number
          start_date?: string
          version_id?: string
          weekdays?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "raffle_prize_schedule_rules_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raffle_prize_schedule_rules_version_fk"
            columns: ["version_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffle_prize_versions"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      raffle_prize_transitions: {
        Row: {
          configuration_hash: string
          effective_at: string
          from_mode: Database["public"]["Enums"]["raffle_prize_mode"]
          id: string
          organization_id: string
          prize_ids: string[]
          raffle_end_date: string
          raffle_id: string
          raffle_start_date: string
          raffle_status: Database["public"]["Enums"]["raffle_status"]
          to_mode: Database["public"]["Enums"]["raffle_prize_mode"]
          transitioned_at: string
          transitioned_by: string | null
          xact_id: unknown
        }
        Insert: {
          configuration_hash: string
          effective_at: string
          from_mode?: Database["public"]["Enums"]["raffle_prize_mode"]
          id?: string
          organization_id: string
          prize_ids: string[]
          raffle_end_date: string
          raffle_id: string
          raffle_start_date: string
          raffle_status: Database["public"]["Enums"]["raffle_status"]
          to_mode?: Database["public"]["Enums"]["raffle_prize_mode"]
          transitioned_at?: string
          transitioned_by?: string | null
          xact_id?: unknown
        }
        Update: {
          configuration_hash?: string
          effective_at?: string
          from_mode?: Database["public"]["Enums"]["raffle_prize_mode"]
          id?: string
          organization_id?: string
          prize_ids?: string[]
          raffle_end_date?: string
          raffle_id?: string
          raffle_start_date?: string
          raffle_status?: Database["public"]["Enums"]["raffle_status"]
          to_mode?: Database["public"]["Enums"]["raffle_prize_mode"]
          transitioned_at?: string
          transitioned_by?: string | null
          xact_id?: unknown
        }
        Relationships: [
          {
            foreignKeyName: "raffle_prize_transitions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raffle_prize_transitions_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_prize_transitions_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_prize_transitions_transitioned_by_fkey"
            columns: ["transitioned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      raffle_prize_versions: {
        Row: {
          category: Database["public"]["Enums"]["raffle_prize_category"]
          conditions: string | null
          digits: Database["public"]["Enums"]["raffle_prize_digits"]
          id: string
          number_field: Database["public"]["Enums"]["lottery_match_field"]
          organization_id: string
          previous_version_id: string | null
          prize_id: string
          published_at: string
          published_by: string | null
          raffle_id: string
          reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"]
          status: Database["public"]["Enums"]["raffle_prize_status"]
          title: string
          version_number: number
        }
        Insert: {
          category: Database["public"]["Enums"]["raffle_prize_category"]
          conditions?: string | null
          digits?: Database["public"]["Enums"]["raffle_prize_digits"]
          id?: string
          number_field: Database["public"]["Enums"]["lottery_match_field"]
          organization_id: string
          previous_version_id?: string | null
          prize_id: string
          published_at?: string
          published_by?: string | null
          raffle_id: string
          reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"]
          status: Database["public"]["Enums"]["raffle_prize_status"]
          title: string
          version_number: number
        }
        Update: {
          category?: Database["public"]["Enums"]["raffle_prize_category"]
          conditions?: string | null
          digits?: Database["public"]["Enums"]["raffle_prize_digits"]
          id?: string
          number_field?: Database["public"]["Enums"]["lottery_match_field"]
          organization_id?: string
          previous_version_id?: string | null
          prize_id?: string
          published_at?: string
          published_by?: string | null
          raffle_id?: string
          reward_mode?: Database["public"]["Enums"]["raffle_prize_reward_mode"]
          status?: Database["public"]["Enums"]["raffle_prize_status"]
          title?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "raffle_prize_versions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raffle_prize_versions_previous_fk"
            columns: ["previous_version_id", "prize_id"]
            isOneToOne: false
            referencedRelation: "raffle_prize_versions"
            referencedColumns: ["id", "prize_id"]
          },
          {
            foreignKeyName: "raffle_prize_versions_prize_fk"
            columns: ["prize_id", "raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffle_prizes"
            referencedColumns: ["id", "raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_prize_versions_published_by_fkey"
            columns: ["published_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raffle_prize_versions_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_prize_versions_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
        ]
      }
      raffle_prizes: {
        Row: {
          archived_at: string | null
          archived_by: string | null
          created_at: string
          created_by: string | null
          current_version_id: string
          id: string
          organization_id: string
          position: number | null
          raffle_id: string
          status: Database["public"]["Enums"]["raffle_prize_status"]
          updated_at: string
        }
        Insert: {
          archived_at?: string | null
          archived_by?: string | null
          created_at?: string
          created_by?: string | null
          current_version_id: string
          id?: string
          organization_id: string
          position?: number | null
          raffle_id: string
          status?: Database["public"]["Enums"]["raffle_prize_status"]
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          archived_by?: string | null
          created_at?: string
          created_by?: string | null
          current_version_id?: string
          id?: string
          organization_id?: string
          position?: number | null
          raffle_id?: string
          status?: Database["public"]["Enums"]["raffle_prize_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "raffle_prizes_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raffle_prizes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raffle_prizes_current_version_fk"
            columns: ["current_version_id", "id", "status"]
            isOneToOne: false
            referencedRelation: "raffle_prize_versions"
            referencedColumns: ["id", "prize_id", "status"]
          },
          {
            foreignKeyName: "raffle_prizes_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raffle_prizes_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_prizes_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
        ]
      }
      raffle_promo_selections: {
        Row: {
          activated_at: string
          activated_by: string | null
          organization_id: string
          raffle_id: string
          version_id: string
        }
        Insert: {
          activated_at?: string
          activated_by?: string | null
          organization_id: string
          raffle_id: string
          version_id: string
        }
        Update: {
          activated_at?: string
          activated_by?: string | null
          organization_id?: string
          raffle_id?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "raffle_promo_selections_activated_by_fkey"
            columns: ["activated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raffle_promo_selections_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_promo_selections_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_promo_selections_version_fk"
            columns: ["version_id", "raffle_id"]
            isOneToOne: false
            referencedRelation: "raffle_promo_versions"
            referencedColumns: ["id", "raffle_id"]
          },
        ]
      }
      raffle_promo_versions: {
        Row: {
          based_on_version_id: string | null
          created_at: string
          created_by: string | null
          daily_asset_id: string | null
          daily_label: string
          id: string
          kicker: string
          layout: string
          locked_at: string | null
          main_asset_id: string | null
          organization_id: string
          raffle_id: string
          request_key: string
          updated_at: string
          updated_by: string | null
          version_number: number
          weekly_asset_id: string | null
          weekly_label: string
        }
        Insert: {
          based_on_version_id?: string | null
          created_at?: string
          created_by?: string | null
          daily_asset_id?: string | null
          daily_label: string
          id?: string
          kicker: string
          layout?: string
          locked_at?: string | null
          main_asset_id?: string | null
          organization_id: string
          raffle_id: string
          request_key: string
          updated_at?: string
          updated_by?: string | null
          version_number: number
          weekly_asset_id?: string | null
          weekly_label: string
        }
        Update: {
          based_on_version_id?: string | null
          created_at?: string
          created_by?: string | null
          daily_asset_id?: string | null
          daily_label?: string
          id?: string
          kicker?: string
          layout?: string
          locked_at?: string | null
          main_asset_id?: string | null
          organization_id?: string
          raffle_id?: string
          request_key?: string
          updated_at?: string
          updated_by?: string | null
          version_number?: number
          weekly_asset_id?: string | null
          weekly_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "raffle_promo_versions_based_on_fk"
            columns: ["based_on_version_id", "raffle_id"]
            isOneToOne: false
            referencedRelation: "raffle_promo_versions"
            referencedColumns: ["id", "raffle_id"]
          },
          {
            foreignKeyName: "raffle_promo_versions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raffle_promo_versions_daily_asset_fk"
            columns: ["daily_asset_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "promo_assets"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_promo_versions_main_asset_fk"
            columns: ["main_asset_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "promo_assets"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_promo_versions_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_promo_versions_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_promo_versions_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raffle_promo_versions_weekly_asset_fk"
            columns: ["weekly_asset_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "promo_assets"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      raffle_public_reservation_settings: {
        Row: {
          auto_extension_enabled: boolean
          duration_minutes: number
          extension_minutes: number | null
          max_extensions: number
          organization_id: string
          raffle_id: string
          review_minutes: number | null
          updated_at: string
          updated_by: string
        }
        Insert: {
          auto_extension_enabled?: boolean
          duration_minutes: number
          extension_minutes?: number | null
          max_extensions?: number
          organization_id: string
          raffle_id: string
          review_minutes?: number | null
          updated_at?: string
          updated_by: string
        }
        Update: {
          auto_extension_enabled?: boolean
          duration_minutes?: number
          extension_minutes?: number | null
          max_extensions?: number
          organization_id?: string
          raffle_id?: string
          review_minutes?: number | null
          updated_at?: string
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "raffle_public_reservation_settings_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_public_reservation_settings_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "raffle_public_reservation_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      raffles: {
        Row: {
          allow_seller_ticket_creation: boolean
          closed_at: string | null
          created_at: string
          created_by: string
          currency: string
          description: string | null
          end_date: string
          first_group_digits: number
          first_group_name: string
          id: string
          name: string
          number_group_count: number
          organization_id: string
          prize_mode: Database["public"]["Enums"]["raffle_prize_mode"]
          second_group_digits: number | null
          second_group_name: string | null
          short_code: string
          start_date: string
          status: Database["public"]["Enums"]["raffle_status"]
          ticket_counter: number
          ticket_price: number
          updated_at: string
        }
        Insert: {
          allow_seller_ticket_creation?: boolean
          closed_at?: string | null
          created_at?: string
          created_by: string
          currency?: string
          description?: string | null
          end_date: string
          first_group_digits?: number
          first_group_name?: string
          id?: string
          name: string
          number_group_count?: number
          organization_id: string
          prize_mode?: Database["public"]["Enums"]["raffle_prize_mode"]
          second_group_digits?: number | null
          second_group_name?: string | null
          short_code?: string
          start_date: string
          status?: Database["public"]["Enums"]["raffle_status"]
          ticket_counter?: number
          ticket_price?: number
          updated_at?: string
        }
        Update: {
          allow_seller_ticket_creation?: boolean
          closed_at?: string | null
          created_at?: string
          created_by?: string
          currency?: string
          description?: string | null
          end_date?: string
          first_group_digits?: number
          first_group_name?: string
          id?: string
          name?: string
          number_group_count?: number
          organization_id?: string
          prize_mode?: Database["public"]["Enums"]["raffle_prize_mode"]
          second_group_digits?: number | null
          second_group_name?: string | null
          short_code?: string
          start_date?: string
          status?: Database["public"]["Enums"]["raffle_status"]
          ticket_counter?: number
          ticket_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "raffles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raffles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_commissions: {
        Row: {
          earned: number
          inherited_earned: number
          inherited_tickets: number
          organization_id: string
          raffle_id: string
          rate: number
          seller_id: string
          team_earned: number
          team_shortfall: number
          team_tickets_paid: number
          tickets_paid: number
          tier_tickets_paid: number
          updated_at: string
        }
        Insert: {
          earned?: number
          inherited_earned?: number
          inherited_tickets?: number
          organization_id: string
          raffle_id: string
          rate?: number
          seller_id: string
          team_earned?: number
          team_shortfall?: number
          team_tickets_paid?: number
          tickets_paid?: number
          tier_tickets_paid?: number
          updated_at?: string
        }
        Update: {
          earned?: number
          inherited_earned?: number
          inherited_tickets?: number
          organization_id?: string
          raffle_id?: string
          rate?: number
          seller_id?: string
          team_earned?: number
          team_shortfall?: number
          team_tickets_paid?: number
          tickets_paid?: number
          tier_tickets_paid?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_commissions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_commissions_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "seller_commissions_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "seller_commissions_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
      seller_payment_accounts: {
        Row: {
          account_number: string | null
          account_type: Database["public"]["Enums"]["bank_account_type"] | null
          archived_at: string | null
          bank_name: string | null
          created_at: string
          holder_name: string
          id: string
          identifier: string | null
          kind: Database["public"]["Enums"]["payment_account_kind"]
          label: string | null
          organization_id: string
          phone: string | null
          seller_id: string
          sort_order: number | null
          updated_at: string
        }
        Insert: {
          account_number?: string | null
          account_type?: Database["public"]["Enums"]["bank_account_type"] | null
          archived_at?: string | null
          bank_name?: string | null
          created_at?: string
          holder_name: string
          id?: string
          identifier?: string | null
          kind: Database["public"]["Enums"]["payment_account_kind"]
          label?: string | null
          organization_id: string
          phone?: string | null
          seller_id: string
          sort_order?: number | null
          updated_at?: string
        }
        Update: {
          account_number?: string | null
          account_type?: Database["public"]["Enums"]["bank_account_type"] | null
          archived_at?: string | null
          bank_name?: string | null
          created_at?: string
          holder_name?: string
          id?: string
          identifier?: string | null
          kind?: Database["public"]["Enums"]["payment_account_kind"]
          label?: string | null
          organization_id?: string
          phone?: string | null
          seller_id?: string
          sort_order?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_payment_accounts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_payment_accounts_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
      seller_payment_reminders: {
        Row: {
          created_at: string
          custom_message: string | null
          id: string
          last_run_at: string | null
          next_run_at: string
          organization_id: string
          seller_id: string
          status: Database["public"]["Enums"]["payment_reminder_status"]
          time_of_day: string
          updated_at: string
          use_custom_message: boolean
          weekday: number
        }
        Insert: {
          created_at?: string
          custom_message?: string | null
          id?: string
          last_run_at?: string | null
          next_run_at?: string
          organization_id: string
          seller_id: string
          status?: Database["public"]["Enums"]["payment_reminder_status"]
          time_of_day: string
          updated_at?: string
          use_custom_message?: boolean
          weekday: number
        }
        Update: {
          created_at?: string
          custom_message?: string | null
          id?: string
          last_run_at?: string | null
          next_run_at?: string
          organization_id?: string
          seller_id?: string
          status?: Database["public"]["Enums"]["payment_reminder_status"]
          time_of_day?: string
          updated_at?: string
          use_custom_message?: boolean
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "seller_payment_reminders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_payment_reminders_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
      settlement_closings: {
        Row: {
          cause: Database["public"]["Enums"]["settlement_close_cause"]
          cause_id: string | null
          closed_at: string
          closed_by: string
          counterpart_id: string | null
          figures: Json
          fingerprint: string
          id: string
          organization_id: string
          raffle_id: string
          seller_id: string
          version: number
        }
        Insert: {
          cause: Database["public"]["Enums"]["settlement_close_cause"]
          cause_id?: string | null
          closed_at?: string
          closed_by: string
          counterpart_id?: string | null
          figures: Json
          fingerprint: string
          id?: string
          organization_id: string
          raffle_id: string
          seller_id: string
          version: number
        }
        Update: {
          cause?: Database["public"]["Enums"]["settlement_close_cause"]
          cause_id?: string | null
          closed_at?: string
          closed_by?: string
          counterpart_id?: string | null
          figures?: Json
          fingerprint?: string
          id?: string
          organization_id?: string
          raffle_id?: string
          seller_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "settlement_closings_closed_by_fkey"
            columns: ["closed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settlement_closings_counterpart_org_fk"
            columns: ["counterpart_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_closings_counterpart_org_fk"
            columns: ["counterpart_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_org_member_list"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_closings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settlement_closings_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_closings_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_closings_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_closings_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_org_member_list"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
      settlement_prize_payments: {
        Row: {
          amount: number
          confirmed_at: string
          confirmed_by: string
          id: string
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          match_id: string
          organization_id: string
          paid_on: string
          payer: Database["public"]["Enums"]["settlement_prize_payer"]
          payer_id: string | null
          prize_id: string
          raffle_id: string
          request_id: string
          result_id: string
          ticket_id: string
          ticket_seller_id: string
          value_was_pending: boolean
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        Insert: {
          amount: number
          confirmed_at?: string
          confirmed_by: string
          id?: string
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          match_id: string
          organization_id: string
          paid_on: string
          payer: Database["public"]["Enums"]["settlement_prize_payer"]
          payer_id?: string | null
          prize_id: string
          raffle_id: string
          request_id: string
          result_id: string
          ticket_id: string
          ticket_seller_id: string
          value_was_pending: boolean
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          amount?: number
          confirmed_at?: string
          confirmed_by?: string
          id?: string
          match_field?: Database["public"]["Enums"]["lottery_match_field"]
          match_id?: string
          organization_id?: string
          paid_on?: string
          payer?: Database["public"]["Enums"]["settlement_prize_payer"]
          payer_id?: string | null
          prize_id?: string
          raffle_id?: string
          request_id?: string
          result_id?: string
          ticket_id?: string
          ticket_seller_id?: string
          value_was_pending?: boolean
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "settlement_prize_payments_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settlement_prize_payments_match_fk"
            columns: [
              "match_id",
              "result_id",
              "organization_id",
              "raffle_id",
              "match_field",
            ]
            isOneToOne: false
            referencedRelation: "lottery_ticket_matches"
            referencedColumns: [
              "id",
              "result_id",
              "organization_id",
              "raffle_id",
              "match_field",
            ]
          },
          {
            foreignKeyName: "settlement_prize_payments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settlement_prize_payments_payer_org_fk"
            columns: ["payer_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_prize_payments_payer_org_fk"
            columns: ["payer_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_org_member_list"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_prize_payments_prize_fk"
            columns: ["prize_id", "raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffle_prizes"
            referencedColumns: ["id", "raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_prize_payments_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_prize_payments_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_seller_ticket_list"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_prize_payments_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_ticket_balances"
            referencedColumns: ["ticket_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_prize_payments_ticket_seller_org_fk"
            columns: ["ticket_seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_prize_payments_ticket_seller_org_fk"
            columns: ["ticket_seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_org_member_list"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_prize_payments_voided_by_fkey"
            columns: ["voided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      settlement_transfers: {
        Row: {
          amount: number
          balance_after: number
          balance_before: number
          confirmed_at: string
          confirmed_by: string
          counterpart_id: string | null
          id: string
          kind: Database["public"]["Enums"]["settlement_transfer_kind"]
          organization_id: string
          raffle_id: string
          received_on: string
          request_id: string
          seller_id: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        Insert: {
          amount: number
          balance_after: number
          balance_before: number
          confirmed_at?: string
          confirmed_by: string
          counterpart_id?: string | null
          id?: string
          kind: Database["public"]["Enums"]["settlement_transfer_kind"]
          organization_id: string
          raffle_id: string
          received_on: string
          request_id: string
          seller_id: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          amount?: number
          balance_after?: number
          balance_before?: number
          confirmed_at?: string
          confirmed_by?: string
          counterpart_id?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["settlement_transfer_kind"]
          organization_id?: string
          raffle_id?: string
          received_on?: string
          request_id?: string
          seller_id?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "settlement_transfers_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settlement_transfers_counterpart_org_fk"
            columns: ["counterpart_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_transfers_counterpart_org_fk"
            columns: ["counterpart_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_org_member_list"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_transfers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settlement_transfers_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_transfers_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_transfers_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_transfers_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_org_member_list"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "settlement_transfers_voided_by_fkey"
            columns: ["voided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_generation_runs: {
        Row: {
          completed_at: string | null
          created_at: string
          created_by: string
          created_count: number
          daily_from: string
          daily_to: string
          existing_count: number
          existing_generated_count: number
          id: string
          organization_id: string
          processed_count: number
          raffle_id: string
          request_id: string
          status: string
          total_count: number
          updated_at: string
          weekly_from: string | null
          weekly_to: string | null
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          created_by: string
          created_count?: number
          daily_from: string
          daily_to: string
          existing_count?: number
          existing_generated_count?: number
          id?: string
          organization_id: string
          processed_count?: number
          raffle_id: string
          request_id: string
          status?: string
          total_count: number
          updated_at?: string
          weekly_from?: string | null
          weekly_to?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          created_by?: string
          created_count?: number
          daily_from?: string
          daily_to?: string
          existing_count?: number
          existing_generated_count?: number
          id?: string
          organization_id?: string
          processed_count?: number
          raffle_id?: string
          request_id?: string
          status?: string
          total_count?: number
          updated_at?: string
          weekly_from?: string | null
          weekly_to?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_generation_runs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_generation_runs_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
        ]
      }
      ticket_holds: {
        Row: {
          end_reason: string | null
          ended_at: string | null
          expires_at: string
          extended_at: string | null
          id: string
          kind: string
          organization_id: string
          raffle_id: string
          request_id: string
          seller_id: string
          started_at: string
          ticket_id: string
        }
        Insert: {
          end_reason?: string | null
          ended_at?: string | null
          expires_at: string
          extended_at?: string | null
          id?: string
          kind?: string
          organization_id: string
          raffle_id: string
          request_id: string
          seller_id: string
          started_at?: string
          ticket_id: string
        }
        Update: {
          end_reason?: string | null
          ended_at?: string | null
          expires_at?: string
          extended_at?: string | null
          id?: string
          kind?: string
          organization_id?: string
          raffle_id?: string
          request_id?: string
          seller_id?: string
          started_at?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_holds_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "ticket_holds_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "ticket_holds_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "ticket_holds_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_org_member_list"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "ticket_holds_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "ticket_holds_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_seller_ticket_list"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "ticket_holds_ticket_org_fk"
            columns: ["ticket_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_ticket_balances"
            referencedColumns: ["ticket_id", "organization_id"]
          },
        ]
      }
      tickets: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          assigned_at: string | null
          base_price: number | null
          cancel_reason: string | null
          cancelled_at: string | null
          clearance_receipt_assumed_delivered: boolean
          clearance_receipt_delivered_at: string | null
          client_id: string | null
          created_at: string
          created_by: string
          daily_number: string | null
          generation_run_id: string | null
          id: string
          internal_code: string
          inventory_status: Database["public"]["Enums"]["ticket_inventory_status"]
          number_group_count: number
          organization_id: string
          original_seller_id: string | null
          contact_seller_id: string | null
          paid_amount: number
          payment_status:
            | Database["public"]["Enums"]["ticket_payment_status"]
            | null
          raffle_id: string
          sale_date: string | null
          sale_price: number | null
          seller_id: string | null
          sold_from_hold: boolean
          updated_at: string
          weekly_number: string | null
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          assigned_at?: string | null
          base_price?: number | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          clearance_receipt_assumed_delivered?: boolean
          clearance_receipt_delivered_at?: string | null
          client_id?: string | null
          created_at?: string
          created_by: string
          daily_number?: string | null
          generation_run_id?: string | null
          id?: string
          internal_code?: string
          inventory_status?: Database["public"]["Enums"]["ticket_inventory_status"]
          number_group_count?: number
          organization_id: string
          original_seller_id?: string | null
          contact_seller_id?: string | null
          paid_amount?: number
          payment_status?:
            | Database["public"]["Enums"]["ticket_payment_status"]
            | null
          raffle_id: string
          sale_date?: string | null
          sale_price?: number | null
          seller_id?: string | null
          sold_from_hold?: boolean
          updated_at?: string
          weekly_number?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          assigned_at?: string | null
          base_price?: number | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          clearance_receipt_assumed_delivered?: boolean
          clearance_receipt_delivered_at?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string
          daily_number?: string | null
          generation_run_id?: string | null
          id?: string
          internal_code?: string
          inventory_status?: Database["public"]["Enums"]["ticket_inventory_status"]
          number_group_count?: number
          organization_id?: string
          original_seller_id?: string | null
          contact_seller_id?: string | null
          paid_amount?: number
          payment_status?:
            | Database["public"]["Enums"]["ticket_payment_status"]
            | null
          raffle_id?: string
          sale_date?: string | null
          sale_price?: number | null
          seller_id?: string | null
          sold_from_hold?: boolean
          updated_at?: string
          weekly_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tickets_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_generation_run_fk"
            columns: ["generation_run_id", "raffle_id"]
            isOneToOne: false
            referencedRelation: "ticket_generation_runs"
            referencedColumns: ["id", "raffle_id"]
          },
          {
            foreignKeyName: "tickets_client_org_fk"
            columns: ["client_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_client_org_fk"
            columns: ["client_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "seller_id"]
          },
          {
            foreignKeyName: "tickets_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "seller_id"]
          },
          {
            foreignKeyName: "tickets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
    }
    Views: {
      v_org_member_list: {
        Row: {
          account_active: boolean | null
          activated_at: string | null
          alias: string | null
          commission_model:
            | Database["public"]["Enums"]["commission_model"]
            | null
          created_at: string | null
          email: string | null
          fixed_commission_amount: number | null
          full_name: string | null
          membership_id: string | null
          organization_id: string | null
          parent_seller_id: string | null
          parent_seller_name: string | null
          phone: string | null
          profile_id: string | null
          role: Database["public"]["Enums"]["app_role"] | null
          team_size: number | null
        }
        Relationships: [
          {
            foreignKeyName: "memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_parent_seller_fk"
            columns: ["parent_seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "memberships_parent_seller_fk"
            columns: ["parent_seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_org_member_list"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "memberships_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      v_seller_ticket_list: {
        Row: {
          clearance_receipt_assumed_delivered: boolean | null
          clearance_receipt_delivered_at: string | null
          client_id: string | null
          client_name: string | null
          created_at: string | null
          daily_number: string | null
          id: string | null
          internal_code: string | null
          inventory_status:
            | Database["public"]["Enums"]["ticket_inventory_status"]
            | null
          organization_id: string | null
          paid_amount: number | null
          paid_ratio: number | null
          payment_status:
            | Database["public"]["Enums"]["ticket_payment_status"]
            | null
          pending_amount: number | null
          raffle_id: string | null
          raffle_name: string | null
          raffle_short_code: string | null
          sale_date: string | null
          sale_price: number | null
          seller_id: string | null
          seller_name: string | null
          weekly_number: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tickets_client_org_fk"
            columns: ["client_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_client_org_fk"
            columns: ["client_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "seller_id"]
          },
          {
            foreignKeyName: "tickets_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "seller_id"]
          },
          {
            foreignKeyName: "tickets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_org_member_list"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
      v_client_balances: {
        Row: {
          alias: string | null
          archived_at: string | null
          client_id: string | null
          email: string | null
          name: string | null
          organization_id: string | null
          pending_amount: number | null
          phone: string | null
          search_text: string | null
          seller_id: string | null
          tickets_count: number | null
          total_paid: number | null
          total_purchased: number | null
        }
        Relationships: [
          {
            foreignKeyName: "clients_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clients_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
      v_payment_history: {
        Row: {
          allocations: Json | null
          client_id: string | null
          client_name: string | null
          created_at: string | null
          created_by: string | null
          created_by_name: string | null
          is_active: boolean | null
          notes: string | null
          organization_id: string | null
          payment_date: string | null
          payment_id: string | null
          payment_method: Database["public"]["Enums"]["payment_method"] | null
          seller_id: string | null
          seller_name: string | null
          total_amount: number | null
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
          voided_by_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_client_org_fk"
            columns: ["client_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "payments_client_org_fk"
            columns: ["client_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "organization_id"]
          },
          {
            foreignKeyName: "payments_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "seller_id"]
          },
          {
            foreignKeyName: "payments_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "seller_id"]
          },
          {
            foreignKeyName: "payments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
          {
            foreignKeyName: "payments_voided_by_fkey"
            columns: ["voided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      v_raffle_summary: {
        Row: {
          allow_seller_ticket_creation: boolean | null
          collected_before_handover: number | null
          end_date: string | null
          name: string | null
          organization_id: string | null
          pending_amount: number | null
          raffle_id: string | null
          short_code: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["raffle_status"] | null
          ticket_price: number | null
          tickets_assigned: number | null
          tickets_available: number | null
          tickets_cancelled: number | null
          tickets_paid: number | null
          tickets_partial: number | null
          tickets_pending_approval: number | null
          tickets_total: number | null
          tickets_unpaid: number | null
          total_collected: number | null
          total_sold: number | null
        }
        Relationships: [
          {
            foreignKeyName: "raffles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      v_seller_summary: {
        Row: {
          collected_before_handover: number | null
          organization_id: string | null
          pending_amount: number | null
          raffle_id: string | null
          seller_id: string | null
          tickets_assigned: number | null
          tickets_available: number | null
          tickets_cancelled: number | null
          tickets_draft: number | null
          tickets_paid: number | null
          tickets_partial: number | null
          tickets_pending_approval: number | null
          tickets_total: number | null
          tickets_unpaid: number | null
          total_collected: number | null
          total_sold: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tickets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
      v_ticket_balances: {
        Row: {
          assigned_at: string | null
          client_id: string | null
          created_at: string | null
          daily_number: string | null
          internal_code: string | null
          inventory_status:
            | Database["public"]["Enums"]["ticket_inventory_status"]
            | null
          organization_id: string | null
          paid_amount: number | null
          payment_status:
            | Database["public"]["Enums"]["ticket_payment_status"]
            | null
          pending_amount: number | null
          raffle_id: string | null
          sale_date: string | null
          sale_price: number | null
          seller_id: string | null
          ticket_id: string | null
          weekly_number: string | null
        }
        Insert: {
          assigned_at?: string | null
          client_id?: string | null
          created_at?: string | null
          daily_number?: string | null
          internal_code?: string | null
          inventory_status?:
            | Database["public"]["Enums"]["ticket_inventory_status"]
            | null
          organization_id?: string | null
          paid_amount?: number | null
          payment_status?:
            | Database["public"]["Enums"]["ticket_payment_status"]
            | null
          pending_amount?: never
          raffle_id?: string | null
          sale_date?: string | null
          sale_price?: number | null
          seller_id?: string | null
          ticket_id?: string | null
          weekly_number?: string | null
        }
        Update: {
          assigned_at?: string | null
          client_id?: string | null
          created_at?: string | null
          daily_number?: string | null
          internal_code?: string | null
          inventory_status?:
            | Database["public"]["Enums"]["ticket_inventory_status"]
            | null
          organization_id?: string | null
          paid_amount?: number | null
          payment_status?:
            | Database["public"]["Enums"]["ticket_payment_status"]
            | null
          pending_amount?: never
          raffle_id?: string | null
          sale_date?: string | null
          sale_price?: number | null
          seller_id?: string | null
          ticket_id?: string | null
          weekly_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tickets_client_org_fk"
            columns: ["client_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_client_org_fk"
            columns: ["client_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id", "seller_id"]
          },
          {
            foreignKeyName: "tickets_client_seller_fk"
            columns: ["client_id", "seller_id"]
            isOneToOne: false
            referencedRelation: "v_client_balances"
            referencedColumns: ["client_id", "seller_id"]
          },
          {
            foreignKeyName: "tickets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "raffles"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_raffle_org_fk"
            columns: ["raffle_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "v_raffle_summary"
            referencedColumns: ["raffle_id", "organization_id"]
          },
          {
            foreignKeyName: "tickets_seller_org_fk"
            columns: ["seller_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["profile_id", "organization_id"]
          },
        ]
      }
    }
    Functions: {
      admin_assign_inventory_tickets: {
        Args: { p_seller_id: string; p_ticket_ids: string[] }
        Returns: Json
      }
      admin_list_raffles: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_sort_column?: string
          p_sort_direction?: string
        }
        Returns: {
          allow_seller_ticket_creation: boolean
          closed_at: string
          created_at: string
          description: string
          end_date: string
          id: string
          name: string
          prize_mode: string
          short_code: string
          start_date: string
          status: Database["public"]["Enums"]["raffle_status"]
          ticket_price: number
          tickets_assigned: number
          tickets_available: number
          tickets_cancelled: number
          tickets_draft: number
          tickets_not_paid: number
          tickets_paid: number
          tickets_pending_approval: number
          tickets_total: number
          total_count: number
        }[]
      }
      admin_list_sellers: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_raffle_id?: string
          p_sort_column?: string
          p_sort_direction?: string
        }
        Returns: {
          account_active: boolean
          activated_at: string
          alias: string
          commission_model: Database["public"]["Enums"]["commission_model"]
          created_at: string
          email: string
          fixed_commission_amount: number
          full_name: string
          membership_id: string
          parent_seller_id: string
          parent_seller_name: string
          phone: string
          profile_id: string
          role: Database["public"]["Enums"]["app_role"]
          team_size: number
          tickets_assigned: number
          tickets_available: number
          tickets_cancelled: number
          tickets_draft: number
          tickets_not_paid: number
          tickets_paid: number
          tickets_pending_approval: number
          tickets_total: number
          total_count: number
        }[]
      }
      admin_audit_log: {
        Args: {
          p_entity_id?: string
          p_entity_type?: string
          p_limit?: number
          p_offset?: number
        }
        Returns: {
          action: string
          actor_profile_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: number
          new_values: Json | null
          old_values: Json | null
          organization_id: string
        }[]
      }
      admin_audit_redact: {
        Args: { p_entity_type: string; p_values: Json }
        Returns: Json
      }
      admin_list_tickets: {
        Args: {
          p_custody?: string
          p_inventory_status?: Database["public"]["Enums"]["ticket_inventory_status"]
          p_limit?: number
          p_offset?: number
          p_payment_state?: string
          p_raffle_id?: string
          p_search?: string
          p_seller_id?: string
          p_sort_column?: string
          p_sort_direction?: string
          p_ticket_ids?: string[]
        }
        Returns: {
          clearance_state: string | null
          daily_number: string | null
          held_by: string | null
          hold_expires_at: string | null
          id: string
          inventory_status: Database["public"]["Enums"]["ticket_inventory_status"]
          payment_state: string | null
          raffle_id: string
          raffle_name: string | null
          raffle_short_code: string | null
          seller_id: string | null
          total_count: number
          weekly_number: string | null
        }[]
      }
      admin_lottery_matches: {
        Args: { p_result_ids: string[] }
        Returns: {
          assignment_status: Database["public"]["Enums"]["lottery_assignment_status"]
          daily_number: string | null
          matched_number: string
          raffle_name: string
          result_id: string
          ticket_id: string
          weekly_number: string | null
        }[]
      }
      admin_prize_award_sellers: {
        Args: never
        Returns: {
          seller_id: string
          seller_name: string | null
        }[]
      }
      admin_prize_award_totals: {
        Args: {
          p_from?: string
          p_raffle_id?: string
          p_seller_id?: string
          p_to?: string
        }
        Returns: {
          clients_count: number
          known_amount: number
          prizes_count: number
          value_pending_count: number
        }[]
      }
      admin_prize_awards: {
        Args: {
          p_from?: string
          p_limit?: number
          p_offset?: number
          p_raffle_id?: string
          p_seller_id?: string
          p_to?: string
        }
        Returns: {
          award_key: string
          daily_number: string | null
          draw_number: string
          known_amount: number | null
          lottery_code: Database["public"]["Enums"]["lottery_code"]
          matched_number: string
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"] | null
          reward_options: Json | null
          numbers_changed: boolean
          origin: string
          prize_category: Database["public"]["Enums"]["raffle_prize_category"] | null
          prize_digits: Database["public"]["Enums"]["raffle_prize_digits"] | null
          prize_title: string
          raffle_id: string
          raffle_name: string
          raffle_short_code: string
          reference_date: string
          result_conflict: boolean
          seller_id: string
          seller_name: string | null
          ticket_id: string
          total_count: number
          value_pending: boolean
          weekly_number: string | null
          winning_number: string | null
        }[]
      }
      admin_process_ticket_generation: {
        Args: { p_processed_count: number; p_run_id: string }
        Returns: {
          created_count: number
          daily_from: string
          daily_to: string
          existing_count: number
          existing_generated_count: number
          outcome: string
          processed_count: number
          raffle_id: string
          run_id: string
          status: string
          total_count: number
          weekly_from: string | null
          weekly_to: string | null
        }[]
      }
      admin_raffle_nonconforming_tickets: {
        Args: { p_limit?: number; p_offset?: number; p_raffle_id: string }
        Returns: {
          daily_number: string | null
          internal_code: string
          inventory_status: Database["public"]["Enums"]["ticket_inventory_status"]
          problem: string
          ticket_id: string
          total_count: number
          weekly_number: string | null
        }[]
      }
      admin_recover_inventory_tickets: {
        Args: { p_ticket_ids: string[] }
        Returns: Json
      }
      admin_start_ticket_generation: {
        Args: {
          p_daily_from: string
          p_daily_to: string
          p_raffle_id: string
          p_request_id: string
          p_weekly_from: string
          p_weekly_to: string
        }
        Returns: {
          created_count: number
          daily_from: string
          daily_to: string
          existing_count: number
          existing_generated_count: number
          outcome: string
          processed_count: number
          raffle_id: string
          run_id: string
          status: string
          total_count: number
          weekly_from: string | null
          weekly_to: string | null
        }[]
      }
      admin_ticket_bulk_eligibility: {
        Args: { p_ticket_ids: string[] }
        Returns: {
          can_approve: boolean
          can_assign_to_seller: boolean
          can_cancel: boolean
          can_change_seller: boolean
          can_delete: boolean
          can_recover: boolean
          daily_number: string | null
          held_by: string | null
          inventory_status: Database["public"]["Enums"]["ticket_inventory_status"]
          raffle_active: boolean
          raffle_id: string
          seller_id: string | null
          ticket_id: string
          weekly_number: string | null
        }[]
      }
      admin_ticket_detail: {
        Args: { p_ticket_id: string }
        Returns: {
          approved_at: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          clearance_delivered_at: string | null
          clearance_state: string | null
          created_at: string
          daily_number: string | null
          generation_run_id: string | null
          held_by: string | null
          hold_expires_at: string | null
          hold_extended: boolean
          id: string
          internal_code: string
          inventory_status: Database["public"]["Enums"]["ticket_inventory_status"]
          payment_state: string | null
          raffle_id: string
          raffle_name: string
          raffle_short_code: string
          raffle_status: Database["public"]["Enums"]["raffle_status"]
          sale_date: string | null
          seller_id: string | null
          weekly_number: string | null
        }[]
      }
      admin_ticket_generation_existing: {
        Args: { p_limit?: number; p_offset?: number; p_run_id: string }
        Returns: {
          daily_number: string
          inventory_status: Database["public"]["Enums"]["ticket_inventory_status"]
          other_generation: boolean
          ticket_id: string
          total_count: number
          weekly_number: string
        }[]
      }
      admin_ticket_generation_preview: {
        Args: {
          p_daily_from: string
          p_daily_to: string
          p_raffle_id: string
          p_weekly_from: string
          p_weekly_to: string
        }
        Returns: {
          existing_count: number
          existing_generated_count: number
          in_progress_run_id: string | null
          total_count: number
        }[]
      }
      admin_ticket_generation_runs: {
        Args: { p_limit?: number; p_raffle_id?: string; p_run_id?: string }
        Returns: {
          completed_at: string | null
          created_at: string
          created_by_name: string | null
          created_count: number
          daily_from: string
          daily_to: string
          existing_count: number
          existing_generated_count: number
          id: string
          processed_count: number
          raffle_id: string
          raffle_name: string
          raffle_short_code: string
          status: string
          total_count: number
          weekly_from: string | null
          weekly_to: string | null
        }[]
      }
      admin_ticket_inventory: {
        Args: { p_raffle_id?: string }
        Returns: {
          raffle_id: string
          seller_id: string | null
          tickets_assigned: number
          tickets_available: number
          tickets_cancelled: number
          tickets_draft: number
          tickets_held: number
          tickets_not_paid: number
          tickets_paid: number
          tickets_pending_approval: number
          tickets_total: number
        }[]
      }
      admin_update_ticket_numbers: {
        Args: {
          p_daily_number: string
          p_ticket_id: string
          p_weekly_number: string
        }
        Returns: undefined
      }
      app_capability_catalog: { Args: never; Returns: string[] }
      app_feature_enabled: { Args: { p_key: string }; Returns: boolean }
      app_role_default_capabilities: {
        Args: { p_role: Database["public"]["Enums"]["app_role"] }
        Returns: string[]
      }
      approve_tickets: { Args: { p_ticket_ids: string[] }; Returns: number }
      archive_raffle_prize: {
        Args: { p_expected_version_id: string; p_prize_id: string }
        Returns: {
          prize_id: string
          version_id: string
          version_number: number
        }[]
      }
      archive_seller_payment_account: {
        Args: { p_id: string }
        Returns: {
          account_number: string | null
          account_type: Database["public"]["Enums"]["bank_account_type"] | null
          archived_at: string | null
          bank_name: string | null
          created_at: string
          holder_name: string
          id: string
          identifier: string | null
          kind: Database["public"]["Enums"]["payment_account_kind"]
          label: string | null
          organization_id: string
          phone: string | null
          seller_id: string
          sort_order: number | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "seller_payment_accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      assign_ticket: {
        Args: { p_client_id: string; p_sale_date?: string; p_ticket_id: string }
        Returns: undefined
      }
      assign_ticket_row: {
        Args: {
          p_client_id: string
          p_sale_date?: string
          p_sale_price?: number
          p_ticket_id: string
        }
        Returns: undefined
      }
      bulk_assign_tickets: {
        Args: {
          p_client_id: string
          p_sale_date?: string
          p_sale_price?: number
          p_ticket_ids: string[]
        }
        Returns: number
      }
      bulk_cancel_tickets: {
        Args: { p_reason: string; p_ticket_ids: string[] }
        Returns: number
      }
      bulk_change_ticket_seller: {
        Args: { p_seller_id: string; p_ticket_ids: string[] }
        Returns: number
      }
      bulk_create_tickets: {
        Args: { p_raffle_id: string; p_rows: Json; p_seller_id: string }
        Returns: Json
      }
      bulk_delete_tickets: {
        Args: { p_reason: string; p_ticket_ids: string[] }
        Returns: number
      }
      buyer_account_for_user: {
        Args: { p_uid: string }
        Returns: {
          auth_user_id: string
          created_at: string
          email: string
          full_name: string
          id: string
          origin: string
          phone_country: string
          phone_e164: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "buyer_accounts"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      buyer_activate_account: {
        Args: {
          p_full_name: string
          p_marketing?: boolean
          p_phone: string
          p_phone_country: string
          p_privacy_version: string
          p_terms_version: string
        }
        Returns: string
      }
      buyer_assert_account_data: {
        Args: {
          p_full_name: string
          p_phone: string
          p_phone_country: string
          p_privacy_version: string
          p_terms_version: string
        }
        Returns: undefined
      }
      buyer_cancel_request: {
        Args: { p_request_id: string }
        Returns: {
          outcome: string
          released_count: number
        }[]
      }
      buyer_cart_add: {
        Args: { p_daily: string; p_slug: string; p_weekly?: string }
        Returns: {
          cart_id: string
          item_id: string
          outcome: string
        }[]
      }
      buyer_cart_add_for: {
        Args: {
          p_buyer_id: string
          p_daily: string
          p_slug: string
          p_weekly: string
        }
        Returns: {
          cart_id: string
          item_id: string
          outcome: string
        }[]
      }
      buyer_cart_item_list: {
        Args: { p_cart_id: string; p_limit?: number; p_offset?: number }
        Returns: {
          added_at: string
          availability: string
          daily_number: string
          item_id: string
          total_count: number
          weekly_number: string
        }[]
      }
      buyer_cart_list: {
        Args: { p_cart_id?: string }
        Returns: {
          available_count: number
          cart_id: string
          catalog_open: boolean
          catalog_slug: string
          first_group_digits: number
          first_group_name: string
          item_count: number
          number_group_count: number
          organization_name: string
          raffle_name: string
          reservation_minutes: number
          second_group_digits: number
          second_group_name: string
          seller_alias: string
          seller_name: string
          seller_whatsapp: string
          ticket_price: number
          updated_at: string
        }[]
      }
      buyer_cart_marks: {
        Args: { p_numbers: Json; p_slug: string }
        Returns: {
          cart_count: number
          daily_number: string
          weekly_number: string
        }[]
      }
      buyer_cart_merge: {
        Args: { p_items: Json }
        Returns: {
          item_index: number
          outcome: string
        }[]
      }
      buyer_cart_merge_for_new_account: {
        Args: { p_auth_user_id: string; p_items: Json }
        Returns: {
          item_index: number
          outcome: string
        }[]
      }
      buyer_cart_merge_max_items: { Args: never; Returns: number }
      buyer_cart_remove: { Args: { p_item_ids: string[] }; Returns: number }
      buyer_cart_remove_numbers: {
        Args: { p_daily: string; p_slug: string; p_weekly?: string }
        Returns: number
      }
      buyer_cart_remove_unavailable: {
        Args: { p_cart_id: string }
        Returns: number
      }
      buyer_catalog_open: {
        Args: { p_org: string; p_raffle: string; p_seller: string }
        Returns: boolean
      }
      buyer_catalogs: {
        Args: never
        Returns: {
          catalog_slug: string
          organization_name: string
          raffle_name: string
          seller_alias: string
          seller_id: string
          seller_name: string
        }[]
      }
      buyer_claim_phone: { Args: { p_account: string }; Returns: undefined }
      buyer_consent_version: { Args: { p_document: string }; Returns: string }
      buyer_declare_installment: {
        Args: { p_purchase_id: string; p_report_key: string }
        Returns: {
          declared_at: string
          outcome: string
        }[]
      }
      buyer_declare_payment: {
        Args: { p_report_key: string; p_request_id: string }
        Returns: {
          outcome: string
          payment_declared_at: string
          review_due_at: string
        }[]
      }
      buyer_filter_options: {
        Args: never
        Returns: {
          detail: string
          id: string
          kind: string
          label: string
        }[]
      }
      buyer_link_proposals: {
        Args: never
        Returns: {
          link_id: string
          organization_name: string
          phone_matches: boolean
          proposed_at: string
          seller_alias: string
          seller_name: string
          ticket_count: number
        }[]
      }
      buyer_login_email_for_phone: {
        Args: { p_phone: string }
        Returns: string
      }
      buyer_name_problem: { Args: { p_name: string }; Returns: string }
      buyer_notify_request: {
        Args: { p_request_id: string }
        Returns: undefined
      }
      buyer_operation_max_lines: { Args: never; Returns: number }
      buyer_payable_accounts: {
        Args: { p_purchase_id?: string; p_request_id?: string }
        Returns: {
          account_number: string
          account_type: Database["public"]["Enums"]["bank_account_type"]
          bank_name: string
          holder_name: string
          identifier: string
          kind: Database["public"]["Enums"]["payment_account_kind"]
          phone: string
          sort_order: number
        }[]
      }
      buyer_payment_policy: { Args: never; Returns: string }
      buyer_payment_problem: {
        Args: { p_amount: number; p_policy: string; p_sale_price: number }
        Returns: string
      }
      buyer_phone_problem: { Args: { p_phone: string }; Returns: string }
      buyer_portal_require_enabled: { Args: never; Returns: undefined }
      buyer_profile: {
        Args: never
        Returns: {
          account_id: string
          created_at: string
          email: string
          full_name: string
          has_internal_access: boolean
          marketing_accepted: boolean
          phone_country: string
          phone_e164: string
          phone_in_conflict: boolean
          phone_login_enabled: boolean
          privacy_version: string
          terms_version: string
        }[]
      }
      buyer_mark_notifications_read: {
        Args: { p_ids?: string[] }
        Returns: number
      }
      buyer_notification_feed: {
        Args: { p_limit?: number }
        Returns: {
          created_at: string
          data: Json
          entity_id: string
          entity_type: string
          id: string
          kind: string
          read_at: string | null
          unread_count: number
        }[]
      }
      buyer_notifications_unread_count: { Args: never; Returns: number }
      buyer_purchase_resolutions: {
        Args: { p_request_id: string }
        Returns: {
          at: string
          line_id: string
          state: string
        }[]
      }
      buyer_purchase_progress: {
        Args: { p_request_id: string }
        Returns: {
          attention_reason: string | null
          can_cancel: boolean
          can_declare: boolean
          cancelled_by: string
          catalog_open: boolean
          payment_declared_at: string
          pending_count: number
          pending_value: number
          review_due_at: string
          server_now: string
          stage: string
        }[]
      }
      buyer_purchase_report: {
        Args: { p_purchase_id: string }
        Returns: {
          declared_at: string
        }[]
      }
      buyer_purchases_in_process: {
        Args: never
        Returns: {
          assigned_count: number
          cancelled_by: string
          closed_at: string
          expires_at: string
          line_count: number
          organization_name: string
          payment_declared_at: string
          pending_count: number
          raffle_id: string
          raffle_name: string
          reference: string
          request_id: string
          review_due_at: string
          seller_alias: string
          seller_id: string
          seller_name: string
          server_now: string
          stage: string
          submitted_at: string
          ticket_price: number
        }[]
      }
      buyer_record_consents: {
        Args: { p_account: string; p_marketing: boolean; p_source: string }
        Returns: undefined
      }
      buyer_register_account: {
        Args: {
          p_auth_user_id: string
          p_full_name: string
          p_marketing?: boolean
          p_phone: string
          p_phone_country: string
          p_privacy_version: string
          p_terms_version: string
        }
        Returns: string
      }
      buyer_request_detail: {
        Args: { p_request_id: string }
        Returns: {
          assigned_count: number
          catalog_slug: string
          expires_at: string
          first_group_digits: number
          first_group_name: string
          line_count: number
          number_group_count: number
          organization_name: string
          raffle_name: string
          reference: string
          request_id: string
          reservation_minutes: number
          reserved_count: number
          returned_count: number
          second_group_digits: number
          second_group_name: string
          seller_alias: string
          seller_name: string
          seller_whatsapp: string
          server_now: string
          state: string
          submitted_at: string
          ticket_price: number
        }[]
      }
      buyer_request_line_list: {
        Args: { p_limit?: number; p_offset?: number; p_request_id: string }
        Returns: {
          daily_number: string
          line_id: string
          purchase_id: string
          status: string
          total_count: number
          weekly_number: string
        }[]
      }
      buyer_request_line_payments: {
        Args: { p_request_id: string }
        Returns: {
          line_id: string
          paid_amount: number
          payment_status: string
          purchase_id: string
          sale_price: number
        }[]
      }
      buyer_request_max_lines: { Args: never; Returns: number }
      buyer_request_new_reference: { Args: never; Returns: string }
      buyer_request_payment_accounts: {
        Args: { p_request_id: string }
        Returns: {
          account_number: string
          account_type: Database["public"]["Enums"]["bank_account_type"]
          bank_name: string
          holder_name: string
          identifier: string
          kind: Database["public"]["Enums"]["payment_account_kind"]
          phone: string
          sort_order: number
        }[]
      }
      buyer_request_state: {
        Args: {
          p_assigned_count: number
          p_expires_at: string
          p_line_count: number
          p_returned_count: number
        }
        Returns: string
      }
      buyer_requests_list: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_raffle_id?: string
          p_seller_id?: string
          p_state?: string
        }
        Returns: {
          assigned_count: number
          expires_at: string
          line_count: number
          organization_name: string
          raffle_id: string
          raffle_name: string
          reference: string
          request_id: string
          returned_count: number
          seller_alias: string
          seller_id: string
          seller_name: string
          server_now: string
          state: string
          submitted_at: string
          total_count: number
        }[]
      }
      buyer_reservation_default_minutes: { Args: never; Returns: number }
      buyer_reservation_policy: {
        Args: { p_raffle_id: string }
        Returns: {
          auto_extension_enabled: boolean
          duration_minutes: number
          extension_minutes: number
          is_default: boolean
          max_extensions: number
        }[]
      }
      buyer_respond_link: {
        Args: { p_accept: boolean; p_link_id: string }
        Returns: string
      }
      buyer_session_state: {
        Args: never
        Returns: {
          email_confirmed: boolean
          has_account: boolean
          has_internal_access: boolean
          portal_enabled: boolean
        }[]
      }
      buyer_set_marketing_consent: {
        Args: { p_accepted: boolean }
        Returns: undefined
      }
      buyer_submit_cart: {
        Args: { p_cart_id: string; p_request_key: string }
        Returns: {
          expires_at: string
          line_count: number
          outcome: string
          reference: string
          remaining_count: number
          request_id: string
          server_now: string
          unavailable_items: Json
        }[]
      }
      buyer_ticket_detail: {
        Args: { p_purchase_id: string }
        Returns: {
          daily_number: string
          end_reason: string
          ended_at: string
          first_group_digits: number
          first_group_name: string
          is_current: boolean
          number_group_count: number
          organization_name: string
          paid_amount: number
          payment_status: string
          pending_amount: number
          purchase_id: string
          raffle_name: string
          raffle_status: Database["public"]["Enums"]["raffle_status"]
          request_id: string
          request_reference: string
          sale_date: string
          sale_price: number
          second_group_digits: number
          second_group_name: string
          seller_alias: string
          seller_name: string
          seller_whatsapp: string
          source: string
          started_at: string
          weekly_number: string
        }[]
      }
      buyer_ticket_matches: {
        Args: { p_purchase_id: string }
        Returns: {
          draw_number: string
          in_conflict: boolean
          lottery_code: Database["public"]["Enums"]["lottery_code"]
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          matched_number: string
          prize_digits: Database["public"]["Enums"]["raffle_prize_digits"]
          prize_title: string
          reference_date: string
          winning_number: string
        }[]
      }
      buyer_ticket_numbers_label: {
        Args: { p_daily: string; p_weekly: string }
        Returns: string
      }
      buyer_ticket_payments: {
        Args: { p_purchase_id: string }
        Returns: {
          amount: number
          is_voided: boolean
          payment_date: string
          payment_method: Database["public"]["Enums"]["payment_method"]
          recorded_at: string
        }[]
      }
      buyer_tickets: {
        Args: {
          p_current?: string
          p_limit?: number
          p_offset?: number
          p_payment_status?: string
          p_raffle_id?: string
          p_seller_id?: string
        }
        Returns: {
          daily_number: string
          end_reason: string
          ended_at: string
          first_group_digits: number
          first_group_name: string
          is_current: boolean
          number_group_count: number
          organization_name: string
          paid_amount: number
          payment_status: string
          pending_amount: number
          purchase_id: string
          raffle_id: string
          raffle_name: string
          sale_date: string
          sale_price: number
          second_group_digits: number
          second_group_name: string
          seller_alias: string
          seller_id: string
          seller_name: string
          total_count: number
          weekly_number: string
        }[]
      }
      buyer_tickets_summary: {
        Args: never
        Returns: {
          confirmed_count: number
          pending_amount: number
        }[]
      }
      buyer_update_profile: {
        Args: { p_full_name: string; p_phone: string; p_phone_country: string }
        Returns: undefined
      }
      buyer_write_audit: {
        Args: {
          p_action: string
          p_entity_id: string
          p_entity_type: string
          p_new: Json
          p_org: string
        }
        Returns: undefined
      }
      buyer_write_event: {
        Args: { p_account: string; p_action: string; p_new: Json; p_old: Json }
        Returns: undefined
      }
      cancel_ticket: {
        Args: { p_reason: string; p_ticket_id: string }
        Returns: undefined
      }
      cancel_ticket_row: {
        Args: { p_reason: string; p_ticket_id: string }
        Returns: undefined
      }
      claim_push_outbox: {
        Args: { p_limit?: number }
        Returns: {
          attempts: number
          auth: string
          endpoint: string
          notification_id: string
          outbox_id: string
          owner_epoch: number
          p256dh: string
          payload: Json
          subscription_id: string
        }[]
      }
      commission_agreement_floor: {
        Args: {
          p_fixed: number
          p_list: string
          p_mode: Database["public"]["Enums"]["commission_agreement_mode"]
          p_price: number
        }
        Returns: number
      }
      commission_agreement_max: {
        Args: {
          p_fixed: number
          p_list: string
          p_mode: Database["public"]["Enums"]["commission_agreement_mode"]
          p_price: number
        }
        Returns: number
      }
      commission_agreement_problems: {
        Args: never
        Returns: {
          detail: string
          organization_id: string
          parent_id: string
          problem: string
          raffle_id: string
          seller_id: string
        }[]
      }
      commission_agreement_rate: {
        Args: {
          p_count: number
          p_fixed: number
          p_list: string
          p_mode: Database["public"]["Enums"]["commission_agreement_mode"]
          p_price: number
        }
        Returns: number
      }
      commission_create_tier_list: {
        Args: {
          p_created_by: string
          p_kind: Database["public"]["Enums"]["commission_tier_list_kind"]
          p_organization_id: string
          p_owner: string
          p_tiers: Json
        }
        Returns: string
      }
      commission_current_template: {
        Args: { p_organization_id: string }
        Returns: string
      }
      commission_direct_agreement_json: {
        Args: {
          p_fixed: number
          p_list: string
          p_mode: Database["public"]["Enums"]["commission_agreement_mode"]
        }
        Returns: Json
      }
      commission_discount_problem: {
        Args: {
          p_fixed: number
          p_list: string
          p_mode: Database["public"]["Enums"]["commission_agreement_mode"]
          p_organization_id: string
          p_seller_id: string
        }
        Returns: string
      }
      commission_effective_agreement: {
        Args: { p_organization_id: string; p_seller_id: string }
        Returns: Record<string, unknown>
      }
      commission_floor_rate: {
        Args: {
          p_organization_id: string
          p_raffle_id: string
          p_seller_id: string
        }
        Returns: number
      }
      commission_half_raffle_violation: {
        Args: {
          p_child_fixed: number
          p_child_id: string
          p_child_list: string
          p_child_mode: Database["public"]["Enums"]["commission_agreement_mode"]
          p_price: number
          p_raffle_id: string
          p_status: Database["public"]["Enums"]["raffle_status"]
        }
        Returns: {
          at_count: number
          child_rate: number
          parent_rate: number
        }[]
      }
      commission_list_json: { Args: { p_list: string }; Returns: Json }
      commission_pair_problem: {
        Args: {
          p_actor: string
          p_child_fixed: number
          p_child_id: string
          p_child_list: string
          p_child_mode: Database["public"]["Enums"]["commission_agreement_mode"]
          p_organization_id: string
          p_parent_fixed: number
          p_parent_id: string
          p_parent_list: string
          p_parent_mode: Database["public"]["Enums"]["commission_agreement_mode"]
          p_side: string
        }
        Returns: string
      }
      commission_pair_problem_detail: {
        Args: {
          p_child_fixed: number
          p_child_id: string
          p_child_list: string
          p_child_mode: Database["public"]["Enums"]["commission_agreement_mode"]
          p_organization_id: string
          p_parent_fixed: number
          p_parent_list: string
          p_parent_mode: Database["public"]["Enums"]["commission_agreement_mode"]
        }
        Returns: {
          at_count: number
          child_rate: number
          parent_rate: number
          raffle_id: string
          raffle_name: string
          raffle_price: number
        }[]
      }
      commission_pair_violation: {
        Args: {
          p_child_fixed: number
          p_child_list: string
          p_child_mode: Database["public"]["Enums"]["commission_agreement_mode"]
          p_parent_fixed: number
          p_parent_list: string
          p_parent_mode: Database["public"]["Enums"]["commission_agreement_mode"]
        }
        Returns: {
          at_count: number
          child_rate: number
          parent_rate: number
        }[]
      }
      commission_parent_cap: {
        Args: {
          p_child_id: string
          p_organization_id: string
          p_parent_fixed: number
          p_parent_list: string
          p_parent_mode: Database["public"]["Enums"]["commission_agreement_mode"]
        }
        Returns: number
      }
      commission_person_name: {
        Args: { p_profile_id: string }
        Returns: string
      }
      commission_rate_for_seller: {
        Args: {
          p_count: number
          p_organization_id: string
          p_raffle_id: string
          p_seller_id: string
        }
        Returns: number
      }
      commission_resolve_tier_list: {
        Args: {
          p_created_by: string
          p_current_list: string
          p_organization_id: string
          p_seller_id: string
          p_tiers: Json
        }
        Returns: string
      }
      commission_summary: {
        Args: { p_raffle_id?: string }
        Returns: {
          by_tiers: boolean
          earned: number
          next_min_tickets: number
          next_rate: number
          pay_model: string
          projected_earned: number
          raffle_id: string
          rate: number
          seller_id: string
          team_earned: number
          team_tickets_paid: number
          tickets_paid: number
          tickets_to_next: number
          tier_tickets_paid: number
        }[]
      }
      commission_team_lock: { Args: { p_head_id: string }; Returns: undefined }
      commission_team_mode: {
        Args: { p_model: Database["public"]["Enums"]["commission_model"] }
        Returns: Database["public"]["Enums"]["commission_agreement_mode"]
      }
      commission_tiers_normalized: { Args: { p_tiers: Json }; Returns: Json }
      commission_tiers_problem: { Args: { p_tiers: Json }; Returns: string }
      confirm_lottery_result: {
        Args: {
          p_draw_number: string
          p_evidence?: Json
          p_fetched_at?: string
          p_lottery_code: Database["public"]["Enums"]["lottery_code"]
          p_official_date?: string
          p_published_at?: string
          p_series?: string
          p_source_content_hash?: string
          p_source_kind?: string
          p_source_url?: string
          p_winning_number: string
        }
        Returns: Json
      }
      create_payment: {
        Args: {
          p_allocations: Json
          p_client_id: string
          p_notes?: string
          p_payment_date?: string
          p_payment_method?: Database["public"]["Enums"]["payment_method"]
          p_total_amount: number
        }
        Returns: string
      }
      create_payment_reminder: {
        Args: {
          p_custom_message?: string
          p_time_of_day: string
          p_use_custom_message?: boolean
          p_weekday: number
        }
        Returns: {
          created_at: string
          custom_message: string | null
          id: string
          last_run_at: string | null
          next_run_at: string
          organization_id: string
          seller_id: string
          status: Database["public"]["Enums"]["payment_reminder_status"]
          time_of_day: string
          updated_at: string
          use_custom_message: boolean
          weekday: number
        }
        SetofOptions: {
          from: "*"
          to: "seller_payment_reminders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_raffle_prize: {
        Args: {
          p_category: Database["public"]["Enums"]["raffle_prize_category"]
          p_conditions?: string
          p_digits?: Database["public"]["Enums"]["raffle_prize_digits"]
          p_number_field: Database["public"]["Enums"]["lottery_match_field"]
          p_raffle_id: string
          p_reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"]
          p_reward_options: Json
          p_rules: Json
          p_title: string
        }
        Returns: {
          prize_id: string
          version_id: string
          version_number: number
        }[]
      }
      create_seller_payment_account: {
        Args: {
          p_account_number?: string
          p_account_type?: Database["public"]["Enums"]["bank_account_type"]
          p_bank_name?: string
          p_holder_name: string
          p_identifier?: string
          p_kind: Database["public"]["Enums"]["payment_account_kind"]
          p_label?: string
          p_phone?: string
        }
        Returns: {
          account_number: string | null
          account_type: Database["public"]["Enums"]["bank_account_type"] | null
          archived_at: string | null
          bank_name: string | null
          created_at: string
          holder_name: string
          id: string
          identifier: string | null
          kind: Database["public"]["Enums"]["payment_account_kind"]
          label: string | null
          organization_id: string
          phone: string | null
          seller_id: string
          sort_order: number | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "seller_payment_accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_buyer_account_id: { Args: never; Returns: string }
      current_org_ids: { Args: never; Returns: string[] }
      current_profile_id: { Args: never; Returns: string }
      current_profile_leads_team: { Args: { p_org: string }; Returns: boolean }
      current_staff_org_ids: { Args: never; Returns: string[] }
      current_team_seller_ids: { Args: never; Returns: string[] }
      delete_buyer_push_subscription: {
        Args: { p_endpoint: string }
        Returns: boolean
      }
      delete_push_subscription: {
        Args: { p_endpoint: string }
        Returns: boolean
      }
      extend_ticket_hold: {
        Args: { p_hold_id: string }
        Returns: {
          expires_at: string
          extended: boolean
          hold_id: string
          outcome: string
        }[]
      }
      format_cop: { Args: { p_amount: number }; Returns: string }
      format_count: { Args: { p_value: number }; Returns: string }
      has_org_capability: {
        Args: { p_capability: string; p_org: string }
        Returns: boolean
      }
      has_org_role: {
        Args: {
          p_org: string
          p_roles: Database["public"]["Enums"]["app_role"][]
        }
        Returns: boolean
      }
      import_tickets_with_clients: {
        Args: { p_raffle_id: string; p_rows: Json; p_seller_id: string }
        Returns: Json
      }
      inherited_ticket_shares: {
        Args: { p_raffle_id: string }
        Returns: {
          inherited_earned: number
          inherited_tickets: number
          parent_seller_id: string
          seller_id: string
        }[]
      }
      is_org_staff: { Args: { p_org: string }; Returns: boolean }
      lock_ticket_batch: { Args: { p_ticket_ids: string[] }; Returns: string[] }
      log_ticket_import: {
        Args: {
          p_inserted: number
          p_raffle_id: string
          p_requested: number
          p_seller_id: string
          p_skipped: number
          p_source: string
        }
        Returns: undefined
      }
      lottery_for_weekday: {
        Args: { p_weekday: number }
        Returns: Database["public"]["Enums"]["lottery_code"]
      }
      lottery_nominal_weekday: {
        Args: { p_code: Database["public"]["Enums"]["lottery_code"] }
        Returns: number
      }
      member_deactivation_blockers: {
        Args: { p_organization_id: string; p_profile_id: string }
        Returns: {
          awaiting_payment: number
          can_suspend: boolean
          installment_reports: number
          is_active: boolean
          payment_review: number
          settlement_open: number
        }[]
      }
      mark_profile_activated: { Args: never; Returns: undefined }
      mark_push_outbox_failed: {
        Args: { p_id: string; p_reason: string; p_retryable?: boolean }
        Returns: undefined
      }
      mark_push_outbox_sent: { Args: { p_id: string }; Returns: undefined }
      mark_push_subscription_sent: {
        Args: { p_endpoint: string }
        Returns: undefined
      }
      mark_reminder_occurrence_attended: {
        Args: { p_id: string }
        Returns: {
          attended_at: string | null
          id: string
          notification_id: string | null
          organization_id: string
          processed_at: string
          reminder_id: string
          scheduled_for: string
          seller_id: string
          status: Database["public"]["Enums"]["reminder_occurrence_status"]
        }
        SetofOptions: {
          from: "*"
          to: "payment_reminder_occurrences"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      match_lottery_result: { Args: { p_result_id: string }; Returns: Json }
      match_ticket_import_clients: {
        Args: { p_clients: Json; p_raffle_id: string; p_seller_id: string }
        Returns: {
          archived_at: string
          client_id: string
          client_key: string
          name: string
          phone: string
        }[]
      }
      max_active_payment_reminders: { Args: never; Returns: number }
      next_reminder_run_at: {
        Args: { p_from?: string; p_time: string; p_weekday: number }
        Returns: string
      }
      notify_lottery_schedule_changes: {
        Args: { p_now?: string }
        Returns: Json
      }
      notify_profiles: {
        Args: {
          p_actor?: string
          p_data?: Json
          p_entity_id?: string
          p_entity_type?: string
          p_kind: string
          p_organization_id: string
          p_recipients: string[]
        }
        Returns: undefined
      }
      org_staff_profile_ids: { Args: { p_org: string }; Returns: string[] }
      payment_account_identifier_problem: {
        Args: {
          p_kind: Database["public"]["Enums"]["payment_account_kind"]
          p_value: string
        }
        Returns: string
      }
      payment_account_identifier_trim: {
        Args: { p_value: string }
        Returns: string
      }
      payment_reminder_grace: { Args: never; Returns: string }
      process_due_payment_reminders: {
        Args: { p_limit?: number }
        Returns: number
      }
      process_due_payment_reviews: { Args: never; Returns: number }
      promo_client_tickets: {
        Args: {
          p_client: string
          p_org: string
          p_raffle: string
          p_seller: string
        }
        Returns: {
          daily_number: string
          ordinal: number
          ticket_id: string
          total_count: number
          weekly_number: string
        }[]
      }
      promo_managed_raffle: {
        Args: { p_raffle_id: string }
        Returns: {
          allow_seller_ticket_creation: boolean
          closed_at: string | null
          created_at: string
          created_by: string
          currency: string
          description: string | null
          end_date: string
          first_group_digits: number
          first_group_name: string
          id: string
          name: string
          number_group_count: number
          organization_id: string
          prize_mode: Database["public"]["Enums"]["raffle_prize_mode"]
          second_group_digits: number | null
          second_group_name: string | null
          short_code: string
          start_date: string
          status: Database["public"]["Enums"]["raffle_status"]
          ticket_counter: number
          ticket_price: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "raffles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      promo_managed_version: {
        Args: { p_version_id: string }
        Returns: {
          based_on_version_id: string | null
          created_at: string
          created_by: string | null
          daily_asset_id: string | null
          daily_label: string
          id: string
          kicker: string
          layout: string
          locked_at: string | null
          main_asset_id: string | null
          organization_id: string
          raffle_id: string
          request_key: string
          updated_at: string
          updated_by: string | null
          version_number: number
          weekly_asset_id: string | null
          weekly_label: string
        }
        SetofOptions: {
          from: "*"
          to: "raffle_promo_versions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      promo_raffle_categories: {
        Args: { p_raffle_id: string }
        Returns: {
          daily_count: number
          has_main: boolean
          weekly_count: number
        }[]
      }
      promo_render_payload: { Args: { p_version_id: string }; Returns: Json }
      promo_require_editable_raffle: {
        Args: { p_raffle: Database["public"]["Tables"]["raffles"]["Row"] }
        Returns: undefined
      }
      promo_text_problem: {
        Args: { p_field: string; p_value: string }
        Returns: string
      }
      public_catalog_membership: {
        Args: { p_slug: string }
        Returns: {
          alias: string
          full_name: string
          organization_id: string
          profile_id: string
          raffle_id: string
          raffle_name: string
          ticket_price: number
          whatsapp_number: string
        }[]
      }
      public_catalog_seller: {
        Args: { p_slug: string }
        Returns: {
          available_count: number
          first_group_digits: number
          first_group_name: string
          number_group_count: number
          raffle_name: string
          second_group_digits: number | null
          second_group_name: string | null
          seller_alias: string
          seller_name: string
          taken_count: number
          ticket_price: number
          whatsapp_number: string
        }[]
      }
      public_catalog_tickets: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_slug: string
        }
        Returns: {
          daily_number: string
          weekly_number: string
        }[]
      }
      publish_raffle_prize_version: {
        Args: {
          p_category: Database["public"]["Enums"]["raffle_prize_category"]
          p_conditions?: string
          p_digits: Database["public"]["Enums"]["raffle_prize_digits"]
          p_expected_version_id: string
          p_number_field: Database["public"]["Enums"]["lottery_match_field"]
          p_prize_id: string
          p_reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"]
          p_reward_options: Json
          p_rules: Json
          p_title: string
        }
        Returns: {
          prize_id: string
          version_id: string
          version_number: number
        }[]
      }
      push_claim_timeout: { Args: never; Returns: string }
      push_delivery_check: {
        Args: {
          p_outbox_id: string
          p_owner_epoch: number
          p_subscription_id: string
        }
        Returns: boolean
      }
      push_max_attempts: { Args: never; Returns: number }
      push_retry_delay: { Args: { p_attempts: number }; Returns: string }
      raffle_hold_policy: {
        Args: { p_raffle_id: string }
        Returns: {
          duration_minutes: number
          is_default: boolean
          max_active_per_seller: number
        }[]
      }
      raffle_hold_settings_for: {
        Args: { p_raffle_id: string }
        Returns: {
          can_manage: boolean
          duration_minutes: number
          extension_minutes: number
          is_default: boolean
          max_active_per_seller: number
          raffle_id: string
        }[]
      }
      raffle_payment_review_minutes_for: {
        Args: { p_raffle_id: string }
        Returns: {
          can_manage: boolean
          is_default: boolean
          raffle_id: string
          review_minutes: number
        }[]
      }
      raffle_prize_applicable_version: {
        Args: { p_cutoff: string; p_prize_id: string }
        Returns: string
      }
      raffle_prize_audit_values: {
        Args: {
          p_change: string
          p_material: boolean
          p_notified: number
          p_version: Database["public"]["Tables"]["raffle_prize_versions"]["Row"]
        }
        Returns: Json
      }
      raffle_prize_clean_fields: {
        Args: {
          p_category: Database["public"]["Enums"]["raffle_prize_category"]
          p_conditions: string
          p_digits: Database["public"]["Enums"]["raffle_prize_digits"]
          p_number_field: Database["public"]["Enums"]["lottery_match_field"]
          p_title: string
        }
        Returns: Record<string, unknown>
      }
      raffle_prize_cutoff_problem: {
        Args: { p_version_ids: string[] }
        Returns: string
      }
      raffle_prize_draw_cutoff: {
        Args: {
          p_schedule: Database["public"]["Tables"]["lottery_draw_schedules"]["Row"]
        }
        Returns: string
      }
      raffle_prize_draw_mode: {
        Args: {
          p_raffle_id: string
          p_schedule: Database["public"]["Tables"]["lottery_draw_schedules"]["Row"]
        }
        Returns: Database["public"]["Enums"]["raffle_prize_mode"]
      }
      raffle_prize_draw_prizes: {
        Args: {
          p_cutoff: string
          p_lottery: Database["public"]["Enums"]["lottery_code"]
          p_raffle_ids: string[]
          p_reference_date: string
        }
        Returns: {
          digits: Database["public"]["Enums"]["raffle_prize_digits"]
          number_field: Database["public"]["Enums"]["lottery_match_field"]
          organization_id: string
          prize_id: string
          raffle_id: string
          version_id: string
        }[]
      }
      raffle_prize_history: {
        Args: { p_limit?: number; p_offset?: number; p_prize_id: string }
        Returns: {
          category: Database["public"]["Enums"]["raffle_prize_category"]
          change: string
          conditions: string
          digits: Database["public"]["Enums"]["raffle_prize_digits"]
          ends_on: string
          number_field: Database["public"]["Enums"]["lottery_match_field"]
          previous_version_id: string
          published_at: string
          published_by: string
          published_by_name: string
          reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"]
          reward_options: Json
          rules: Json
          starts_on: string
          status: Database["public"]["Enums"]["raffle_prize_status"]
          title: string
          total_count: number
          version_id: string
          version_number: number
        }[]
      }
      raffle_prize_insert_version: {
        Args: {
          p_actor: string
          p_category: Database["public"]["Enums"]["raffle_prize_category"]
          p_conditions: string
          p_digits: Database["public"]["Enums"]["raffle_prize_digits"]
          p_number_field: Database["public"]["Enums"]["lottery_match_field"]
          p_organization_id: string
          p_previous_id: string
          p_prize_id: string
          p_raffle_id: string
          p_reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"]
          p_reward_options: Json
          p_rules: Json
          p_status: Database["public"]["Enums"]["raffle_prize_status"]
          p_title: string
          p_version_id: string
          p_version_number: number
        }
        Returns: {
          category: Database["public"]["Enums"]["raffle_prize_category"]
          conditions: string | null
          digits: Database["public"]["Enums"]["raffle_prize_digits"]
          id: string
          number_field: Database["public"]["Enums"]["lottery_match_field"]
          organization_id: string
          previous_version_id: string | null
          prize_id: string
          published_at: string
          published_by: string | null
          raffle_id: string
          reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"]
          status: Database["public"]["Enums"]["raffle_prize_status"]
          title: string
          version_number: number
        }
        SetofOptions: {
          from: "*"
          to: "raffle_prize_versions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      raffle_prize_is_material: {
        Args: { p_new_version_id: string; p_old_version_id: string }
        Returns: boolean
      }
      raffle_prize_lock: { Args: { p_raffle_id: string }; Returns: undefined }
      raffle_prize_lottery_label: {
        Args: { p_code: Database["public"]["Enums"]["lottery_code"] }
        Returns: string
      }
      raffle_prize_manageable_raffle: {
        Args: { p_raffle_id: string }
        Returns: {
          allow_seller_ticket_creation: boolean
          closed_at: string | null
          created_at: string
          created_by: string
          currency: string
          description: string | null
          end_date: string
          id: string
          name: string
          organization_id: string
          prize_mode: Database["public"]["Enums"]["raffle_prize_mode"]
          short_code: string
          start_date: string
          status: Database["public"]["Enums"]["raffle_status"]
          ticket_counter: number
          ticket_price: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "raffles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      raffle_prize_normalized_reward: {
        Args: {
          p_options: Json
          p_reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"]
        }
        Returns: Json
      }
      raffle_prize_normalized_rules: {
        Args: {
          p_raffle: Database["public"]["Tables"]["raffles"]["Row"]
          p_rules: Json
        }
        Returns: Json
      }
      raffle_prize_notify: {
        Args: {
          p_actor: string
          p_change: string
          p_organization_id: string
          p_prize_id: string
          p_raffle_id: string
          p_raffle_name: string
          p_title: string
          p_version_id: string
          p_version_number: number
        }
        Returns: number
      }
      raffle_prize_raffle_status_phrase: {
        Args: { p_status: Database["public"]["Enums"]["raffle_status"] }
        Returns: string
      }
      raffle_prize_reward_json: {
        Args: { p_version_id: string }
        Returns: Json
      }
      raffle_prize_rule_covers_weekdays: {
        Args: { p_end: string; p_start: string; p_weekdays: number[] }
        Returns: boolean
      }
      raffle_prize_rule_dates: {
        Args: { p_version_id: string }
        Returns: {
          lottery_code: Database["public"]["Enums"]["lottery_code"]
          reference_date: string
        }[]
      }
      raffle_prize_rules_json: { Args: { p_version_id: string }; Returns: Json }
      raffle_prize_transition_apply: {
        Args: {
          p_expected_end_date: string
          p_expected_name: string
          p_expected_start_date: string
          p_expected_status: Database["public"]["Enums"]["raffle_status"]
          p_organization_id: string
          p_prizes: Json
          p_raffle_id: string
        }
        Returns: Json
      }
      raffle_prize_transition_check_window: {
        Args: {
          p_instant: string
          p_raffle: Database["public"]["Tables"]["raffles"]["Row"]
        }
        Returns: undefined
      }
      raffle_prize_transition_configuration: {
        Args: {
          p_prizes: Json
          p_raffle: Database["public"]["Tables"]["raffles"]["Row"]
        }
        Returns: Json
      }
      raffle_prize_transition_draw_mode: {
        Args: {
          p_effective_at: string
          p_schedule: Database["public"]["Tables"]["lottery_draw_schedules"]["Row"]
        }
        Returns: Database["public"]["Enums"]["raffle_prize_mode"]
      }
      raffle_prize_transition_legacy_summary: {
        Args: {
          p_instant: string
          p_raffle: Database["public"]["Tables"]["raffles"]["Row"]
        }
        Returns: Json
      }
      raffle_prize_transition_open: {
        Args: { p_raffle_id: string }
        Returns: boolean
      }
      raffle_prize_transition_played_occurrence: {
        Args: { p_instant: string; p_version_id: string }
        Returns: {
          lottery_code: Database["public"]["Enums"]["lottery_code"]
          reference_date: string
        }[]
      }
      raffle_prize_transition_window_draws: {
        Args: {
          p_instant: string
          p_raffle: Database["public"]["Tables"]["raffles"]["Row"]
        }
        Returns: {
          confirmed: boolean
          draw_number: string
          lottery_code: Database["public"]["Enums"]["lottery_code"]
          mode: Database["public"]["Enums"]["raffle_prize_mode"]
          reference_date: string
          week_started: boolean
        }[]
      }
      raffle_prize_validity: {
        Args: { p_version_id: string }
        Returns: {
          ends_on: string
          starts_on: string
        }[]
      }
      raffle_prize_version_problem: {
        Args: { p_end: string; p_start: string; p_version_id: string }
        Returns: string
      }
      raffle_prize_versions_at: {
        Args: { p_cutoff: string; p_prize_ids: string[] }
        Returns: {
          prize_id: string
          version_id: string
        }[]
      }
      raffle_prize_weekdays_valid: {
        Args: { p_weekdays: number[] }
        Returns: boolean
      }
      raffle_public_reservation_settings_for: {
        Args: { p_raffle_id: string }
        Returns: {
          auto_extension_enabled: boolean
          can_manage: boolean
          duration_minutes: number
          extension_minutes: number
          is_default: boolean
          max_extensions: number
          raffle_id: string
        }[]
      }
      raffle_status_word: {
        Args: { p_status: Database["public"]["Enums"]["raffle_status"] }
        Returns: string
      }
      reassign_ticket_client: {
        Args: {
          p_expected_client_id: string
          p_new_client_id: string
          p_reason: string
          p_ticket_id: string
        }
        Returns: string
      }
      recalc_seller_commission: {
        Args: {
          p_movement?: Database["public"]["Enums"]["commission_movement"]
          p_organization_id: string
          p_raffle_id: string
          p_seller_id: string
          p_team_source?: string
          p_ticket_id?: string
        }
        Returns: undefined
      }
      prize_award_coverage: {
        Args: Record<PropertyKey, never>
        Returns: {
          covered_from: string | null
          covered_to: string | null
          history_start: string
          pending_draws: number
          pending_from: string | null
          pending_to: string | null
        }[]
      }
      prize_award_history_start: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      recalc_ticket_paid_amount: {
        Args: { p_ticket_id: string }
        Returns: undefined
      }
      record_declared_prize_awards: {
        Args: {
          p_apply?: boolean
          p_awards: Json
          p_basis: string
          p_organization_id: string
        }
        Returns: {
          amount: number | null
          daily_number: string | null
          in_kind_description: string | null
          lottery_code: string | null
          matched_number: string | null
          outcome: string
          prize_title: string | null
          problem: string | null
          reference_date: string | null
          weekly_number: string | null
        }[]
      }
      record_lottery_observations: {
        Args: { p_observations: Json; p_schedule_id: string }
        Returns: Json
      }
      register_payment: {
        Args: {
          p_allocations: Json
          p_client_id: string
          p_confirm_new?: boolean
          p_notes?: string
          p_operation_id: string
          p_payment_date?: string
          p_payment_method?: Database["public"]["Enums"]["payment_method"]
          p_total_amount: number
        }
        Returns: string
      }
      release_lottery_sync_lock: {
        Args: { p_holder: string }
        Returns: boolean
      }
      release_push_endpoint: { Args: { p_endpoint: string }; Returns: string }
      release_ticket_client: {
        Args: {
          p_expected_client_id: string
          p_reason: string
          p_ticket_id: string
        }
        Returns: string
      }
      reorder_raffle_prizes: {
        Args: { p_prize_ids: string[]; p_raffle_id: string }
        Returns: {
          position: number
          prize_id: string
        }[]
      }
      reorder_seller_payment_accounts: {
        Args: { p_ids: string[] }
        Returns: {
          account_number: string | null
          account_type: Database["public"]["Enums"]["bank_account_type"] | null
          archived_at: string | null
          bank_name: string | null
          created_at: string
          holder_name: string
          id: string
          identifier: string | null
          kind: Database["public"]["Enums"]["payment_account_kind"]
          label: string | null
          organization_id: string
          phone: string | null
          seller_id: string
          sort_order: number | null
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "seller_payment_accounts"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      report_payment_totals: {
        Args: {
          p_date_from?: string
          p_date_to?: string
          p_method?: Database["public"]["Enums"]["payment_method"]
          p_seller_id?: string
          p_status?: string
        }
        Returns: {
          active_amount: number
          active_count: number
          payments_count: number
          total_amount: number
          voided_amount: number
          voided_count: number
        }[]
      }
      report_payments_by_day: {
        Args: {
          p_date_from?: string
          p_date_to?: string
          p_method?: Database["public"]["Enums"]["payment_method"]
          p_seller_id?: string
          p_status?: string
        }
        Returns: {
          active_amount: number
          payment_date: string
          payments_count: number
          total_amount: number
          voided_amount: number
        }[]
      }
      report_sales_totals: {
        Args: {
          p_date_from: string
          p_date_to: string
        }
        Returns: {
          paid_amount: number
          pending_amount: number
          tickets_count: number
          total_sold: number
        }[]
      }
      require_auth: { Args: never; Returns: string }
      require_buyer: {
        Args: never
        Returns: {
          auth_user_id: string
          created_at: string
          email: string
          full_name: string
          id: string
          origin: string
          phone_country: string
          phone_e164: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "buyer_accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      require_seller_org: { Args: never; Returns: string }
      restore_raffle_prize: {
        Args: { p_expected_version_id: string; p_prize_id: string }
        Returns: {
          prize_id: string
          version_id: string
          version_number: number
        }[]
      }
      restore_seller_payment_account: {
        Args: { p_id: string }
        Returns: {
          account_number: string | null
          account_type: Database["public"]["Enums"]["bank_account_type"] | null
          archived_at: string | null
          bank_name: string | null
          created_at: string
          holder_name: string
          id: string
          identifier: string | null
          kind: Database["public"]["Enums"]["payment_account_kind"]
          label: string | null
          organization_id: string
          phone: string | null
          seller_id: string
          sort_order: number | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "seller_payment_accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      return_ticket_hold: {
        Args: { p_hold_id: string }
        Returns: {
          hold_id: string
          outcome: string
          ticket_id: string
        }[]
      }
      revoke_push_subscription: {
        Args: { p_endpoint: string; p_reason: string }
        Returns: boolean
      }
      save_commission_template: {
        Args: { p_organization_id: string; p_tiers: Json }
        Returns: {
          changed: boolean
          list_id: string
          template_version: number
        }[]
      }
      search_normalize: { Args: { value: string }; Returns: string }
      seller_buyer_request_clients: {
        Args: { p_request_id: string }
        Returns: {
          activated_at: string
          client_id: string
          client_name: string
          client_phone: string
        }[]
      }
      seller_buyer_request_detail: {
        Args: { p_request_id: string }
        Returns: {
          assigned_count: number
          buyer_email: string
          buyer_name: string
          buyer_phone: string
          client_id: string
          client_link_status: string
          client_name: string
          expires_at: string
          first_group_digits: number
          first_group_name: string
          line_count: number
          min_sale_price: number
          number_group_count: number
          raffle_id: string
          raffle_name: string
          raffle_status: Database["public"]["Enums"]["raffle_status"]
          reference: string
          request_id: string
          reservation_minutes: number
          reserved_count: number
          returned_count: number
          second_group_digits: number
          second_group_name: string
          server_now: string
          state: string
          submitted_at: string
          suggested_client_id: string
          suggested_client_name: string
          ticket_price: number
        }[]
      }
      seller_buyer_request_lines: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_request_id: string
          p_status?: string
        }
        Returns: {
          can_assign: boolean
          daily_number: string
          line_id: string
          received_amount: number
          resolved_at: string
          sale_price: number
          status: string
          ticket_id: string
          total_count: number
          weekly_number: string
        }[]
      }
      seller_buyer_requests: {
        Args: {
          p_from?: string
          p_limit?: number
          p_offset?: number
          p_raffle_id?: string
          p_search?: string
          p_state?: string
          p_to?: string
        }
        Returns: {
          assigned_count: number
          buyer_name: string
          expires_at: string
          line_count: number
          raffle_id: string
          raffle_name: string
          reference: string
          request_id: string
          returned_count: number
          server_now: string
          state: string
          submitted_at: string
          total_count: number
        }[]
      }
      seller_buyer_requests_open_count: { Args: never; Returns: number }
      seller_client_portal_status: {
        Args: { p_client_id: string }
        Returns: string | null
      }
      seller_contact_tickets: {
        Args: { p_client_id?: string }
        Returns: {
          clearance_receipt_assumed_delivered: boolean
          clearance_receipt_delivered_at: string
          client_id: string
          daily_number: string
          number_group_count: number
          raffle_id: string
          raffle_name: string
          ticket_id: string
          weekly_number: string
        }[]
      }
      seller_handover_apply: {
        Args: {
          p_groups: string[]
          p_manual_authorized?: boolean
          p_operation_id: string
          p_organization_id: string
          p_seller_id: string
          p_to_seller_id: string
        }
        Returns: Json
      }
      seller_handover_overview: {
        Args: {
          p_groups?: string[]
          p_manual_authorized?: boolean
          p_organization_id: string
          p_seller_id: string
          p_to_seller_id?: string
        }
        Returns: Json
      }
      seller_handover_protected: {
        Args: { p_organization_id: string; p_seller_id: string }
        Returns: {
          declared_at: string
          item_id: string
          kind: string
          numbers: string
          raffle_name: string
          reference: string
          refund_pending: boolean
          stage: string
          ticket_count: number
          ticket_total: number
        }[]
      }
      seller_handover_resolve: {
        Args: {
          p_amount?: number
          p_decision: string
          p_item_id: string
          p_kind: string
          p_no_money_confirmed?: boolean
          p_note?: string
          p_operation_id: string
          p_organization_id: string
          p_payment_date?: string
          p_payment_method?: Database["public"]["Enums"]["payment_method"]
          p_seller_id: string
        }
        Returns: Json
      }
      seller_inherited_tickets: {
        Args: { p_client_id?: string }
        Returns: {
          client_id: string
          paid_before: number
          ticket_id: string
        }[]
      }
      seller_prize_award_totals: {
        Args: {
          p_client_id?: string
          p_from?: string
          p_raffle_id?: string
          p_to?: string
        }
        Returns: {
          clients_count: number
          known_amount: number
          prizes_count: number
          value_pending_count: number
        }[]
      }
      seller_prize_awards: {
        Args: {
          p_client_id?: string
          p_from?: string
          p_limit?: number
          p_offset?: number
          p_raffle_id?: string
          p_to?: string
        }
        Returns: {
          award_key: string
          client_id: string | null
          client_name: string | null
          daily_number: string | null
          draw_number: string
          known_amount: number | null
          lottery_code: Database["public"]["Enums"]["lottery_code"]
          matched_number: string
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"] | null
          reward_options: Json | null
          numbers_changed: boolean
          origin: string
          prize_category: Database["public"]["Enums"]["raffle_prize_category"] | null
          prize_digits: Database["public"]["Enums"]["raffle_prize_digits"] | null
          prize_title: string
          raffle_id: string
          raffle_name: string
          reference_date: string
          result_conflict: boolean
          ticket_id: string
          total_count: number
          value_pending: boolean
          weekly_number: string | null
          winning_number: string | null
        }[]
      }
      search_tickets: {
        Args: {
          p_client_id?: string
          p_inventory_status?: Database["public"]["Enums"]["ticket_inventory_status"]
          p_limit?: number
          p_offset?: number
          p_payment_status?: Database["public"]["Enums"]["ticket_payment_status"]
          p_raffle_id?: string
          p_search: string
          p_seller_id?: string
          p_sort_column?: string
          p_sort_direction?: string
        }
        Returns: {
          clearance_receipt_assumed_delivered: boolean
          clearance_receipt_delivered_at: string | null
          client_id: string
          client_name: string
          created_at: string
          daily_number: string
          id: string
          internal_code: string
          inventory_status: Database["public"]["Enums"]["ticket_inventory_status"]
          paid_amount: number
          payment_status: Database["public"]["Enums"]["ticket_payment_status"]
          raffle_id: string
          raffle_name: string
          raffle_short_code: string
          sale_date: string
          sale_price: number
          seller_id: string
          total_count: number
          weekly_number: string
        }[]
      }
      sell_ticket_hold: {
        Args: {
          p_client_id: string
          p_hold_id: string
          p_sale_date?: string
          p_sale_price?: number
        }
        Returns: string
      }
      seller_inventory_summary: {
        Args: never
        Returns: {
          duration_minutes: number
          extension_minutes: number
          free_count: number
          max_active_per_seller: number
          my_active_holds: number
          raffle_id: string
          raffle_name: string
          raffle_short_code: string
          ticket_price: number
        }[]
      }
      seller_inventory_tickets: {
        Args: {
          p_daily?: string
          p_limit?: number
          p_offset?: number
          p_only_free?: boolean
          p_raffle_id: string
          p_weekly?: string
        }
        Returns: {
          availability: string
          daily_number: string
          hold_expires_at: string | null
          hold_id: string | null
          ticket_id: string | null
          total_count: number
          weekly_number: string
        }[]
      }
      seller_flag_buyer_request: {
        Args: { p_reason?: string; p_request_id: string }
        Returns: { outcome: string; review_due_at: string | null }[]
      }
      seller_installment_reports: {
        Args: { p_limit?: number }
        Returns: {
          client_id: string | null
          client_name: string | null
          daily_number: string
          declared_at: string
          group_count: number
          pending_amount: number
          purchase_id: string
          raffle_name: string
          report_id: string
          ticket_id: string
          weekly_number: string | null
        }[]
      }
      seller_pending_sales: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: {
          assigned_count: number
          attention_reason: string | null
          buyer_name: string
          expires_at: string
          line_count: number
          payment_declared_at: string | null
          pending_count: number
          pending_value: number
          raffle_id: string
          raffle_name: string
          reference: string
          request_id: string
          review_due_at: string | null
          server_now: string
          stage: string
          submitted_at: string
          total_count: number
        }[]
      }
      seller_pending_sales_count: {
        Args: never
        Returns: {
          awaiting_buyer: number
          installment_reports: number
          needs_action: number
        }[]
      }
      seller_resolve_without_sale: {
        Args: {
          p_accounts_reviewed?: boolean
          p_evidence?: string
          p_kind: string
          p_line_id: string
          p_no_money?: boolean
          p_operation_id: string
          p_reason: string
          p_request_id: string
        }
        Returns: {
          outcome: string
          pending_count: number
          returned_count: number
        }[]
      }
      seller_process_buyer_request: {
        Args: {
          p_client_id?: string
          p_client_mode?: string
          p_lines: Json
          p_operation_id: string
          p_payment_date?: string
          p_payment_method?: Database["public"]["Enums"]["payment_method"]
          p_payment_notes?: string
          p_request_id: string
        }
        Returns: {
          assigned_count: number
          client_id: string
          outcome: string
          payment_id: string
          pending_count: number
          received_total: number
          returned_count: number
        }[]
      }
      seller_purchase_resolutions: {
        Args: { p_request_id: string }
        Returns: {
          created_at: string
          is_open: boolean
          kind: string
          line_id: string
          reason: string
          refund_evidence: string | null
        }[]
      }
      seller_purchase_progress: {
        Args: { p_request_id: string }
        Returns: {
          attention_reason: string | null
          can_flag: boolean
          cancelled_by: string | null
          payment_declared_at: string | null
          pending_count: number
          pending_value: number
          review_due_at: string | null
          server_now: string
          stage: string
        }[]
      }
      seller_recent_closed_sales: {
        Args: { p_limit?: number }
        Returns: {
          buyer_name: string
          cancelled_by: string | null
          closed_at: string
          line_count: number
          raffle_name: string
          reference: string
          request_id: string
          stage: string
        }[]
      }
      seller_promo_client_raffles: {
        Args: { p_client_id: string }
        Returns: {
          has_template: boolean
          raffle_id: string
          raffle_name: string
          short_code: string
          ticket_count: number
        }[]
      }
      seller_promo_poster_input: {
        Args: { p_client_id: string; p_raffle_id: string }
        Returns: Json
      }
      seller_settlement_account: {
        Args: { p_member_id?: string; p_raffle_id: string }
        Returns: {
          awards: number
          awards_unpaid: number
          balance: number
          changed_after_close: boolean
          closed_at: string
          closed_by_name: string
          closing_figures: Json
          closing_version: number
          collected: number
          counterpart_id: string
          counterpart_name: string
          delivered: number
          figures: Json
          fingerprint: string
          holder_earned: number
          holder_rate: number
          holder_team_earned: number
          members: number
          members_earned: number
          other_movements: number
          own_tickets_paid: number
          own_tickets_sold: number
          owner_share: number
          partial_paid: number
          payments_orphaned: number
          prizes_paid: number
          refunded: number
          seller_id: string
          seller_name: string
          status: Database["public"]["Enums"]["settlement_account_status"]
          team_tickets_paid: number
          tickets_active: number
          tickets_paid: number
          tickets_sold: number
          total_due: number
        }[]
      }
      seller_settlement_prizes: {
        Args: { p_member_id?: string; p_raffle_id: string }
        Returns: {
          amount: number
          award_missing: boolean
          can_record: boolean
          client_name: string
          confirmed_at: string
          confirmed_by_name: string
          daily_number: string
          draw_number: string
          known_amount: number
          lottery_code: Database["public"]["Enums"]["lottery_code"]
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          match_id: string
          numbers_changed: boolean
          own_ticket: boolean
          paid_on: string
          payer: Database["public"]["Enums"]["settlement_prize_payer"]
          payer_id: string
          payer_name: string
          payment_id: string
          prize_category: Database["public"]["Enums"]["raffle_prize_category"]
          prize_id: string
          prize_title: string
          reference_date: string
          result_conflict: boolean
          reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"]
          reward_options: Json
          ticket_seller_id: string
          ticket_seller_name: string
          value_pending: boolean
          value_was_pending: boolean
          weekly_number: string
        }[]
      }
      seller_settlement_team: {
        Args: { p_raffle_id: string }
        Returns: {
          awards_unpaid: number
          balance: number
          changed_after_close: boolean
          delivered: number
          member_active: boolean
          member_id: string
          member_name: string
          refunded: number
          status: Database["public"]["Enums"]["settlement_account_status"]
          tickets_paid: number
          tickets_sold: number
          total_due: number
        }[]
      }
      seller_settlement_transfers: {
        Args: { p_member_id?: string; p_raffle_id: string }
        Returns: {
          amount: number
          can_void: boolean
          confirmed_at: string
          confirmed_by_name: string
          counterpart_id: string
          counterpart_name: string
          kind: Database["public"]["Enums"]["settlement_transfer_kind"]
          received_on: string
          seller_id: string
          seller_name: string
          transfer_id: string
          void_reason: string
          voided_at: string
          voided_by_name: string
        }[]
      }
      seller_ticket_holds: {
        Args: { p_raffle_id?: string }
        Returns: {
          base_price: number
          daily_number: string
          expires_at: string
          extended: boolean
          hold_id: string
          min_sale_price: number
          raffle_id: string
          server_now: string
          started_at: string
          ticket_id: string
          weekly_number: string
        }[]
      }
      seller_ticket_reservations: {
        Args: { p_ticket_ids: string[] }
        Returns: {
          expires_at: string
          reference: string
          request_id: string
          ticket_id: string
        }[]
      }
      set_app_feature_flag: {
        Args: { p_enabled: boolean; p_key: string }
        Returns: boolean
      }
      set_payment_reminder_status: {
        Args: {
          p_id: string
          p_status: Database["public"]["Enums"]["payment_reminder_status"]
        }
        Returns: {
          created_at: string
          custom_message: string | null
          id: string
          last_run_at: string | null
          next_run_at: string
          organization_id: string
          seller_id: string
          status: Database["public"]["Enums"]["payment_reminder_status"]
          time_of_day: string
          updated_at: string
          use_custom_message: boolean
          weekday: number
        }
        SetofOptions: {
          from: "*"
          to: "seller_payment_reminders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_raffle_hold_settings: {
        Args: {
          p_duration_minutes: number
          p_max_active_per_seller: number
          p_raffle_id: string
        }
        Returns: {
          can_manage: boolean
          duration_minutes: number
          extension_minutes: number
          is_default: boolean
          max_active_per_seller: number
          raffle_id: string
        }[]
      }
      set_raffle_payment_review_minutes: {
        Args: { p_raffle_id: string; p_review_minutes: number }
        Returns: {
          can_manage: boolean
          is_default: boolean
          raffle_id: string
          review_minutes: number
        }[]
      }
      set_raffle_public_reservation_settings: {
        Args: {
          p_duration_minutes: number
          p_extension_minutes?: number
          p_max_extensions?: number
          p_raffle_id: string
        }
        Returns: {
          auto_extension_enabled: boolean
          can_manage: boolean
          duration_minutes: number
          extension_minutes: number
          is_default: boolean
          max_extensions: number
          raffle_id: string
        }[]
      }
      set_seller_weekly_results_message: {
        Args: { p_custom_message?: string; p_use_custom_message: boolean }
        Returns: {
          weekly_results_custom_message: string | null
          weekly_results_use_custom_message: boolean
        }[]
      }
      set_seller_whatsapp_settings: {
        Args: {
          p_custom_message?: string | null
          p_group_url: string | null
          p_use_custom_message: boolean
        }
        Returns: {
          whatsapp_custom_message: string | null
          whatsapp_group_url: string | null
          whatsapp_use_custom_message: boolean
        }[]
      }
      set_ticket_clearance_delivery: {
        Args: {
          p_delivered: boolean
          p_expected_delivered_at?: string | null
          p_ticket_id: string
        }
        Returns: {
          clearance_receipt_assumed_delivered: boolean
          clearance_receipt_delivered_at: string | null
        }[]
      }
      settlement_account_rows: {
        Args: { p_org: string; p_raffle: string }
        Returns: {
          awards: number
          awards_blocked: number
          awards_unpaid: number
          balance: number
          changed_after_close: boolean
          closed_at: string
          closed_by_name: string
          closing_figures: Json
          closing_version: number
          collected: number
          counterpart_id: string
          counterpart_name: string
          delivered: number
          figures: Json
          fingerprint: string
          holder_active: boolean
          holder_earned: number
          holder_id: string
          holder_name: string
          holder_partial_paid: number
          holder_rate: number
          holder_role: Database["public"]["Enums"]["app_role"]
          holder_team_earned: number
          holder_tickets_sold: number
          members: number
          members_earned: number
          other_movements: number
          own_tickets_paid: number
          owner_gain: number
          owner_share: number
          payments_orphaned: number
          prize_cost: number
          prize_cost_org: number
          prizes_paid: number
          refunded: number
          status: Database["public"]["Enums"]["settlement_account_status"]
          team_tickets_paid: number
          tickets_active: number
          tickets_paid: number
          tickets_sold: number
          total_due: number
        }[]
      }
      settlement_award_rows: {
        Args: { p_org: string; p_raffle: string }
        Returns: {
          account_holder_id: string
          amount: number
          award_missing: boolean
          award_origin: string
          client_id: string
          confirmed_at: string
          confirmed_by: string
          confirmed_by_name: string
          daily_number: string
          draw_number: string
          known_amount: number
          lottery_code: Database["public"]["Enums"]["lottery_code"]
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          match_id: string
          numbers_changed: boolean
          paid_on: string
          payer: Database["public"]["Enums"]["settlement_prize_payer"]
          payer_holder_id: string
          payer_id: string
          payer_name: string
          payment_id: string
          prize_category: Database["public"]["Enums"]["raffle_prize_category"]
          prize_id: string
          prize_title: string
          reference_date: string
          result_conflict: boolean
          result_id: string
          reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"]
          reward_options: Json
          ticket_id: string
          ticket_seller_id: string
          ticket_seller_name: string
          value_pending: boolean
          value_was_pending: boolean
          weekly_number: string
        }[]
      }
      settlement_confirm_close: {
        Args: {
          p_fingerprint: string
          p_raffle_id: string
          p_seller_id: string
        }
        Returns: string
      }
      settlement_lock: {
        Args: { p_holder: string; p_raffle: string }
        Returns: undefined
      }
      settlement_payer_problem: {
        Args: {
          p_org: string
          p_parent: string
          p_payer: Database["public"]["Enums"]["settlement_prize_payer"]
          p_payer_id: string
          p_ticket_seller: string
        }
        Returns: string
      }
      settlement_record_prize_payment: {
        Args: {
          p_amount?: number
          p_match_id: string
          p_paid_on: string
          p_payer: Database["public"]["Enums"]["settlement_prize_payer"]
          p_payer_id?: string
          p_prize_id: string
          p_raffle_id: string
          p_request_id: string
        }
        Returns: {
          closed: boolean
          outcome: string
          payment_id: string
        }[]
      }
      settlement_record_transfer: {
        Args: {
          p_amount: number
          p_expected_balance: number
          p_kind: Database["public"]["Enums"]["settlement_transfer_kind"]
          p_raffle_id: string
          p_received_on: string
          p_request_id: string
          p_seller_id: string
        }
        Returns: {
          balance_after: number
          balance_before: number
          closed: boolean
          current_balance: number
          outcome: string
          transfer_id: string
        }[]
      }
      settlement_seller_figures: {
        Args: { p_org: string; p_raffle: string }
        Returns: {
          awards: number
          awards_blocked: number
          awards_unpaid: number
          back_heads: number
          back_org: number
          back_parent: number
          collected: number
          earned: number
          got_members: number
          paid_members: number
          parent_id: string
          partial_paid: number
          payments_orphaned: number
          prize_cost: number
          prize_cost_org: number
          prizes_paid: number
          rate: number
          seller_active: boolean
          seller_id: string
          seller_name: string
          seller_role: Database["public"]["Enums"]["app_role"]
          sent_heads: number
          sent_org: number
          sent_parent: number
          team_earned: number
          tickets_active: number
          tickets_paid: number
          tickets_sold: number
        }[]
      }
      settlement_try_close: {
        Args: {
          p_cause: Database["public"]["Enums"]["settlement_close_cause"]
          p_cause_id: string
          p_counterpart: string
          p_holder: string
          p_org: string
          p_raffle: string
        }
        Returns: boolean
      }
      settlement_void_prize_payment: {
        Args: { p_payment_id: string; p_reason: string }
        Returns: undefined
      }
      settlement_void_transfer: {
        Args: { p_reason: string; p_transfer_id: string }
        Returns: undefined
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      staff_create_seller_membership: {
        Args: {
          p_fixed_amount?: number
          p_mode: Database["public"]["Enums"]["commission_agreement_mode"]
          p_organization_id: string
          p_profile_id: string
          p_tiers?: Json
        }
        Returns: string
      }
      staff_promo_activate_version: {
        Args: { p_expected_active_id: string | null; p_version_id: string }
        Returns: {
          changed: boolean
          version_id: string
          version_number: number
        }[]
      }
      staff_promo_clear_asset: {
        Args: { p_slot: string; p_version_id: string }
        Returns: undefined
      }
      staff_promo_create_version: {
        Args: {
          p_raffle_id: string
          p_request_key: string
          p_source_version_id: string | null
        }
        Returns: {
          created: boolean
          version_id: string
          version_number: number
        }[]
      }
      staff_promo_preview_input: {
        Args: { p_version_id: string }
        Returns: Json
      }
      staff_promo_raffle: {
        Args: { p_raffle_id: string }
        Returns: {
          active_version_id: string | null
          daily_prize_count: number
          first_group_digits: number
          first_group_name: string
          has_main_prize: boolean
          number_group_count: number
          prize_mode: Database["public"]["Enums"]["raffle_prize_mode"]
          raffle_id: string
          raffle_name: string
          second_group_digits: number | null
          second_group_name: string | null
          short_code: string
          status: Database["public"]["Enums"]["raffle_status"]
          weekly_prize_count: number
        }[]
      }
      staff_promo_store_asset: {
        Args: {
          p_data_base64: string
          p_mime_type: string
          p_slot: string
          p_version_id: string
        }
        Returns: string
      }
      staff_promo_update_texts: {
        Args: {
          p_daily_label: string
          p_kicker: string
          p_version_id: string
          p_weekly_label: string
        }
        Returns: undefined
      }
      staff_promo_versions: {
        Args: { p_raffle_id: string }
        Returns: {
          activated_at: string | null
          based_on_version_number: number | null
          created_at: string
          daily_label: string
          has_daily_asset: boolean
          has_main_asset: boolean
          has_weekly_asset: boolean
          is_active: boolean
          kicker: string
          layout: string
          locked_at: string | null
          updated_at: string
          version_id: string
          version_number: number
          weekly_label: string
        }[]
      }
      staff_set_seller_agreement: {
        Args: {
          p_fixed_amount?: number
          p_mode: Database["public"]["Enums"]["commission_agreement_mode"]
          p_seller_id: string
          p_tiers?: Json
        }
        Returns: {
          changed: boolean
          raffles_recalculated: number
        }[]
      }
      staff_settlement_account: {
        Args: { p_raffle_id: string; p_seller_id: string }
        Returns: {
          awards: number
          awards_blocked: number
          awards_unpaid: number
          balance: number
          changed_after_close: boolean
          closed_at: string
          closed_by_name: string
          closing_figures: Json
          closing_version: number
          collected: number
          delivered: number
          figures: Json
          fingerprint: string
          holder_earned: number
          holder_team_earned: number
          members: number
          members_earned: number
          other_movements: number
          own_tickets_paid: number
          owner_gain: number
          owner_share: number
          payments_orphaned: number
          prize_cost: number
          prize_cost_org: number
          prizes_paid: number
          refunded: number
          seller_active: boolean
          seller_id: string
          seller_name: string
          seller_role: Database["public"]["Enums"]["app_role"]
          status: Database["public"]["Enums"]["settlement_account_status"]
          team_tickets_paid: number
          tickets_active: number
          tickets_paid: number
          tickets_sold: number
          total_due: number
        }[]
      }
      staff_settlement_accounts: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_raffle_id: string
          p_search?: string
          p_status?: string
        }
        Returns: {
          balance: number
          changed_after_close: boolean
          delivered: number
          members: number
          seller_active: boolean
          seller_id: string
          seller_name: string
          seller_role: Database["public"]["Enums"]["app_role"]
          status: Database["public"]["Enums"]["settlement_account_status"]
          tickets_paid: number
          tickets_sold: number
          total_count: number
        }[]
      }
      staff_settlement_overview: {
        Args: { p_raffle_id: string }
        Returns: {
          accounts: number
          changed_accounts: number
          closed_accounts: number
          in_favor_accounts: number
          in_favor_total: number
          missing_info_accounts: number
          pending_accounts: number
          pending_total: number
          received_total: number
          refunded_total: number
        }[]
      }
      staff_settlement_prizes: {
        Args: { p_raffle_id: string; p_seller_id: string }
        Returns: {
          amount: number
          award_missing: boolean
          can_record: boolean
          confirmed_at: string
          confirmed_by_name: string
          daily_number: string
          draw_number: string
          in_account: boolean
          known_amount: number
          lottery_code: Database["public"]["Enums"]["lottery_code"]
          match_field: Database["public"]["Enums"]["lottery_match_field"]
          match_id: string
          numbers_changed: boolean
          paid_on: string
          parent_id: string
          parent_name: string
          payer: Database["public"]["Enums"]["settlement_prize_payer"]
          payer_id: string
          payer_in_account: boolean
          payer_name: string
          payment_id: string
          prize_category: Database["public"]["Enums"]["raffle_prize_category"]
          prize_id: string
          prize_title: string
          reference_date: string
          result_conflict: boolean
          reward_mode: Database["public"]["Enums"]["raffle_prize_reward_mode"]
          reward_options: Json
          ticket_seller_id: string
          ticket_seller_name: string
          value_pending: boolean
          value_was_pending: boolean
          weekly_number: string
        }[]
      }
      staff_settlement_transfers: {
        Args: { p_raffle_id: string; p_seller_id: string }
        Returns: {
          amount: number
          balance_after: number
          balance_before: number
          confirmed_at: string
          confirmed_by_name: string
          kind: Database["public"]["Enums"]["settlement_transfer_kind"]
          received_on: string
          seller_id: string
          seller_name: string
          transfer_id: string
          void_reason: string
          voided_at: string
          voided_by_name: string
        }[]
      }
      suspend_member: {
        Args: { p_organization_id: string; p_profile_id: string; p_reason: string }
        Returns: {
          cancelled_requests: number
          installment_reports: number
          payment_review: number
        }[]
      }
      sync_lottery_schedules: {
        Args: { p_draws: Json; p_source: Json }
        Returns: Json
      }
      take_ticket_hold: {
        Args: { p_request_id: string; p_ticket_id: string }
        Returns: {
          active_count: number
          daily_number: string
          expires_at: string
          extended: boolean
          hold_id: string
          is_active: boolean
          max_active: number
          outcome: string
          started_at: string
          ticket_id: string
          weekly_number: string
        }[]
      }
      taken_ticket_combinations: {
        Args: { p_combos: Json; p_raffle_id: string }
        Returns: {
          daily_number: string
          weekly_number: string
        }[]
      }
      team_commission_limits: {
        Args: { p_organization_id: string }
        Returns: {
          max_fixed: number
          template_list_id: string
          template_problem: string
        }[]
      }
      team_confirm_email_change: {
        Args: {
          p_member_id: string
          p_new_email: string
          p_previous_email: string
        }
        Returns: undefined
      }
      team_delete_member: { Args: { p_member_id: string }; Returns: undefined }
      team_member_guard: { Args: { p_member_id: string }; Returns: string }
      team_member_sales: {
        Args: { p_limit?: number; p_member_id: string }
        Returns: {
          assigned_at: string
          daily_number: string
          paid_amount: number
          payment_status: Database["public"]["Enums"]["ticket_payment_status"]
          sale_date: string
          sale_price: number
          ticket_id: string
          weekly_number: string
        }[]
      }
      team_sales_summary: {
        Args: { p_raffle_id?: string }
        Returns: {
          pending_amount: number
          seller_id: string
          tickets_assigned: number
          tickets_paid: number
          tickets_total: number
          total_collected: number
          total_sold: number
        }[]
      }
      team_set_commission_model: {
        Args: {
          p_amount?: number
          p_member_id: string
          p_model: Database["public"]["Enums"]["commission_model"]
        }
        Returns: undefined
      }
      team_update_member: {
        Args: {
          p_alias: string
          p_email?: string
          p_full_name: string
          p_member_id: string
          p_phone: string
        }
        Returns: {
          previous_email: string
          rotate_invitation: boolean
        }[]
      }
      ticket_bulk_eligibility: {
        Args: { p_ticket_ids: string[] }
        Returns: {
          base_price: number
          can_approve: boolean
          can_assign: boolean
          can_cancel: boolean
          can_change_seller: boolean
          can_delete: boolean
          daily_number: string
          has_active_payments: boolean
          has_client: boolean
          has_payments: boolean
          inventory_status: Database["public"]["Enums"]["ticket_inventory_status"]
          min_sale_price: number
          raffle_active: boolean
          raffle_id: string
          seller_id: string
          ticket_id: string
          weekly_number: string
        }[]
      }
      ticket_generation_chunk_size: { Args: never; Returns: number }
      ticket_generation_max: { Args: never; Returns: number }
      ticket_generation_range_problem: {
        Args: { p_from: string; p_to: string }
        Returns: string | null
      }
      ticket_hold_close_expired: {
        Args: { p_ticket_id: string }
        Returns: number
      }
      ticket_hold_default_max_active: { Args: never; Returns: number }
      ticket_hold_default_minutes: { Args: never; Returns: number }
      ticket_hold_extension_minutes: { Args: never; Returns: number }
      ticket_hold_is_active: { Args: { p_ticket_id: string }; Returns: boolean }
      ticket_import_name_key: { Args: { value: string }; Returns: string }
      ticket_import_phone_key: { Args: { value: string }; Returns: string }
      ticket_internal_code_capacity: { Args: never; Returns: number }
      ticket_paid_before_handover: {
        Args: { p_ticket_id: string }
        Returns: number
      }
      ticket_sale_price_limits: {
        Args: { p_ticket_id: string }
        Returns: {
          base_price: number
          min_sale_price: number
        }[]
      }
      today_bogota: { Args: never; Returns: string }
      transition_raffle_prize_mode: {
        Args: {
          p_apply?: boolean
          p_expected_end_date: string
          p_expected_name: string
          p_expected_start_date: string
          p_expected_status: Database["public"]["Enums"]["raffle_status"]
          p_organization_id: string
          p_prizes: Json
          p_raffle_id: string
        }
        Returns: Json
      }
      try_acquire_lottery_sync_lock: {
        Args: { p_holder: string; p_stale_minutes?: number }
        Returns: boolean
      }
      update_payment_allocation: {
        Args: {
          p_amount: number
          p_expected_amount: number
          p_payment_id: string
          p_ticket_id: string
        }
        Returns: string
      }
      update_payment_reminder: {
        Args: {
          p_custom_message?: string
          p_id: string
          p_time_of_day: string
          p_use_custom_message?: boolean
          p_weekday: number
        }
        Returns: {
          created_at: string
          custom_message: string | null
          id: string
          last_run_at: string | null
          next_run_at: string
          organization_id: string
          seller_id: string
          status: Database["public"]["Enums"]["payment_reminder_status"]
          time_of_day: string
          updated_at: string
          use_custom_message: boolean
          weekday: number
        }
        SetofOptions: {
          from: "*"
          to: "seller_payment_reminders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_seller_payment_account: {
        Args: {
          p_account_number?: string
          p_account_type?: Database["public"]["Enums"]["bank_account_type"]
          p_bank_name?: string
          p_holder_name: string
          p_id: string
          p_identifier?: string
          p_label?: string
          p_phone?: string
        }
        Returns: {
          account_number: string | null
          account_type: Database["public"]["Enums"]["bank_account_type"] | null
          archived_at: string | null
          bank_name: string | null
          created_at: string
          holder_name: string
          id: string
          identifier: string | null
          kind: Database["public"]["Enums"]["payment_account_kind"]
          label: string | null
          organization_id: string
          phone: string | null
          seller_id: string
          sort_order: number | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "seller_payment_accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_ticket_sale_price: {
        Args: {
          p_expected_sale_price: number
          p_sale_price: number
          p_ticket_id: string
        }
        Returns: string
      }
      upsert_buyer_push_subscription: {
        Args: {
          p_auth: string
          p_endpoint: string
          p_p256dh: string
          p_user_agent?: string
        }
        Returns: string
      }
      upsert_push_subscription: {
        Args: {
          p_auth: string
          p_endpoint: string
          p_p256dh: string
          p_user_agent?: string
        }
        Returns: {
          auth: string
          created_at: string
          endpoint: string
          failure_count: number
          id: string
          last_failure_at: string | null
          last_success_at: string | null
          p256dh: string
          profile_id: string
          revoked_at: string | null
          revoked_reason: string | null
          success_count: number
          updated_at: string
          user_agent: string | null
        }
        SetofOptions: {
          from: "*"
          to: "push_subscriptions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      void_payment: {
        Args: { p_payment_id: string; p_reason: string }
        Returns: undefined
      }
      wake_push_dispatcher: { Args: never; Returns: undefined }
      write_audit_log: {
        Args: {
          p_action: string
          p_entity_id: string
          p_entity_type: string
          p_new_values?: Json
          p_old_values?: Json
          p_organization_id: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "owner" | "admin" | "seller"
      bank_account_type: "savings" | "checking"
      commission_agreement_mode: "half_price" | "fixed_per_ticket" | "tiered"
      commission_model: "tiered" | "fixed_per_ticket"
      commission_movement:
        | "sale"
        | "sale_reverted"
        | "tier_adjustment"
        | "seller_change"
        | "initial_balance"
        | "discount"
      commission_tier_list_kind: "template" | "custom"
      lottery_assignment_status: "sold" | "available" | "late_assignment"
      lottery_code:
        | "cundinamarca"
        | "cruz_roja"
        | "meta"
        | "bogota"
        | "medellin"
        | "boyaca"
      lottery_match_field: "daily_number" | "weekly_number"
      lottery_result_validation_status:
        | "pending"
        | "confirmed"
        | "rejected"
        | "conflict"
      lottery_schedule_change_reason:
        | "holiday"
        | "official_change"
        | "force_majeure"
        | "unknown"
      lottery_schedule_status:
        | "scheduled"
        | "rescheduled_later"
        | "rescheduled_earlier"
        | "suspended"
        | "cancelled"
        | "completed"
        | "schedule_unverified"
        | "schedule_conflict"
      lottery_sync_kind: "schedule" | "results"
      lottery_sync_outcome: "success" | "partial" | "failed" | "skipped"
      payment_account_kind: "nequi" | "daviplata" | "bank" | "breb" | "other"
      payment_method: "cash" | "transfer" | "other"
      payment_reminder_status: "active" | "paused" | "archived"
      push_outbox_status: "queued" | "sending" | "sent" | "failed"
      raffle_prize_category: "main" | "daily" | "weekly" | "special"
      raffle_prize_digits: "four" | "last_three" | "last_two"
      raffle_prize_lottery_mode: "corresponding" | "fixed"
      raffle_prize_mode: "legacy" | "configurable"
      raffle_prize_reward_mode: "fixed" | "winner_choice"
      raffle_prize_status: "active" | "archived"
      raffle_status: "draft" | "active" | "closed" | "cancelled"
      reminder_occurrence_status: "pending" | "attended" | "missed"
      settlement_account_status:
        | "no_activity"
        | "missing_info"
        | "pending"
        | "partial"
        | "in_favor"
        | "to_close"
        | "closed"
      settlement_close_cause: "transfer" | "prize_payment" | "manual"
      settlement_prize_payer: "seller" | "organization"
      settlement_transfer_kind: "delivery" | "refund"
      ticket_inventory_status:
        | "draft"
        | "pending_approval"
        | "available"
        | "assigned"
        | "cancelled"
      ticket_payment_status: "unpaid" | "partial" | "paid"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      app_role: ["owner", "admin", "seller"],
      bank_account_type: ["savings", "checking"],
      commission_agreement_mode: ["half_price", "fixed_per_ticket", "tiered"],
      commission_model: ["tiered", "fixed_per_ticket"],
      commission_movement: [
        "sale",
        "sale_reverted",
        "tier_adjustment",
        "seller_change",
        "initial_balance",
        "discount",
      ],
      commission_tier_list_kind: ["template", "custom"],
      lottery_assignment_status: ["sold", "available", "late_assignment"],
      lottery_code: [
        "cundinamarca",
        "cruz_roja",
        "meta",
        "bogota",
        "medellin",
        "boyaca",
      ],
      lottery_match_field: ["daily_number", "weekly_number"],
      lottery_result_validation_status: [
        "pending",
        "confirmed",
        "rejected",
        "conflict",
      ],
      lottery_schedule_change_reason: [
        "holiday",
        "official_change",
        "force_majeure",
        "unknown",
      ],
      lottery_schedule_status: [
        "scheduled",
        "rescheduled_later",
        "rescheduled_earlier",
        "suspended",
        "cancelled",
        "completed",
        "schedule_unverified",
        "schedule_conflict",
      ],
      lottery_sync_kind: ["schedule", "results"],
      lottery_sync_outcome: ["success", "partial", "failed", "skipped"],
      payment_account_kind: ["nequi", "daviplata", "bank", "breb", "other"],
      payment_method: ["cash", "transfer", "other"],
      payment_reminder_status: ["active", "paused", "archived"],
      push_outbox_status: ["queued", "sending", "sent", "failed"],
      raffle_prize_category: ["main", "daily", "weekly", "special"],
      raffle_prize_digits: ["four", "last_three", "last_two"],
      raffle_prize_lottery_mode: ["corresponding", "fixed"],
      raffle_prize_mode: ["legacy", "configurable"],
      raffle_prize_reward_mode: ["fixed", "winner_choice"],
      raffle_prize_status: ["active", "archived"],
      raffle_status: ["draft", "active", "closed", "cancelled"],
      reminder_occurrence_status: ["pending", "attended", "missed"],
      settlement_account_status: [
        "no_activity",
        "missing_info",
        "pending",
        "partial",
        "in_favor",
        "to_close",
        "closed",
      ],
      settlement_close_cause: ["transfer", "prize_payment", "manual"],
      settlement_prize_payer: ["seller", "organization"],
      settlement_transfer_kind: ["delivery", "refund"],
      ticket_inventory_status: [
        "draft",
        "pending_approval",
        "available",
        "assigned",
        "cancelled",
      ],
      ticket_payment_status: ["unpaid", "partial", "paid"],
    },
  },
} as const

