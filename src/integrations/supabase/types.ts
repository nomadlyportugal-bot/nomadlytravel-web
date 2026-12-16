export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_actions: {
        Row: {
          action_type: string
          admin_id: string | null
          created_at: string | null
          details: Json | null
          id: string
          target_user_id: string | null
        }
        Insert: {
          action_type: string
          admin_id?: string | null
          created_at?: string | null
          details?: Json | null
          id?: string
          target_user_id?: string | null
        }
        Update: {
          action_type?: string
          admin_id?: string | null
          created_at?: string | null
          details?: Json | null
          id?: string
          target_user_id?: string | null
        }
        Relationships: []
      }
      booking_options: {
        Row: {
          booking_id: string
          created_at: string | null
          feature_id: string
          id: string
          price_per_day: number
        }
        Insert: {
          booking_id: string
          created_at?: string | null
          feature_id: string
          id?: string
          price_per_day: number
        }
        Update: {
          booking_id?: string
          created_at?: string | null
          feature_id?: string
          id?: string
          price_per_day?: number
        }
        Relationships: [
          {
            foreignKeyName: "booking_options_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_options_feature_id_fkey"
            columns: ["feature_id"]
            isOneToOne: false
            referencedRelation: "campervan_features"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_payments: {
        Row: {
          amount: number
          booking_id: string
          captured_at: string | null
          created_at: string | null
          currency: string
          id: string
          owner_amount: number
          platform_fee: number
          status: string
          stripe_charge_id: string | null
          stripe_payment_intent_id: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          booking_id: string
          captured_at?: string | null
          created_at?: string | null
          currency?: string
          id?: string
          owner_amount: number
          platform_fee: number
          status?: string
          stripe_charge_id?: string | null
          stripe_payment_intent_id: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          booking_id?: string
          captured_at?: string | null
          created_at?: string | null
          currency?: string
          id?: string
          owner_amount?: number
          platform_fee?: number
          status?: string
          stripe_charge_id?: string | null
          stripe_payment_intent_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_reminders: {
        Row: {
          booking_id: string
          id: string
          reminder_type: string
          sent_at: string
        }
        Insert: {
          booking_id: string
          id?: string
          reminder_type: string
          sent_at?: string
        }
        Update: {
          booking_id?: string
          id?: string
          reminder_type?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_reminders_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          campervan_id: string
          created_at: string | null
          end_date: string
          id: string
          insurance_cost: number | null
          insurance_policy_id: string | null
          insurance_status: string | null
          insurance_paid_by_renter: boolean | null
          notes: string | null
          start_date: string
          status: Database["public"]["Enums"]["booking_status"] | null
          total_price: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          campervan_id: string
          created_at?: string | null
          end_date: string
          id?: string
          insurance_cost?: number | null
          insurance_policy_id?: string | null
          insurance_status?: string | null
          insurance_paid_by_renter?: boolean | null
          notes?: string | null
          start_date: string
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_price: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          campervan_id?: string
          created_at?: string | null
          end_date?: string
          id?: string
          insurance_cost?: number | null
          insurance_policy_id?: string | null
          insurance_status?: string | null
          insurance_paid_by_renter?: boolean | null
          notes?: string | null
          start_date?: string
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_price?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans_public"
            referencedColumns: ["id"]
          },
        ]
      }
      campervan_availability: {
        Row: {
          campervan_id: string
          end_date: string
          id: string
          is_available: boolean | null
          start_date: string
        }
        Insert: {
          campervan_id: string
          end_date: string
          id?: string
          is_available?: boolean | null
          start_date: string
        }
        Update: {
          campervan_id?: string
          end_date?: string
          id?: string
          is_available?: boolean | null
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "campervan_availability_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campervan_availability_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans_public"
            referencedColumns: ["id"]
          },
        ]
      }
      campervan_calendar_syncs: {
        Row: {
          campervan_id: string
          created_at: string | null
          error_message: string | null
          ical_url: string
          id: string
          is_active: boolean | null
          last_synced_at: string | null
          name: string
          sync_status: string | null
          updated_at: string | null
        }
        Insert: {
          campervan_id: string
          created_at?: string | null
          error_message?: string | null
          ical_url: string
          id?: string
          is_active?: boolean | null
          last_synced_at?: string | null
          name: string
          sync_status?: string | null
          updated_at?: string | null
        }
        Update: {
          campervan_id?: string
          created_at?: string | null
          error_message?: string | null
          ical_url?: string
          id?: string
          is_active?: boolean | null
          last_synced_at?: string | null
          name?: string
          sync_status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campervan_calendar_syncs_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campervan_calendar_syncs_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans_public"
            referencedColumns: ["id"]
          },
        ]
      }
      campervan_features: {
        Row: {
          campervan_id: string
          created_at: string | null
          feature_name: string
          feature_value: string | null
          icon: string | null
          id: string
          is_paid: boolean | null
          price_per_day: number | null
        }
        Insert: {
          campervan_id: string
          created_at?: string | null
          feature_name: string
          feature_value?: string | null
          icon?: string | null
          id?: string
          is_paid?: boolean | null
          price_per_day?: number | null
        }
        Update: {
          campervan_id?: string
          created_at?: string | null
          feature_name?: string
          feature_value?: string | null
          icon?: string | null
          id?: string
          is_paid?: boolean | null
          price_per_day?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "campervan_features_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campervan_features_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans_public"
            referencedColumns: ["id"]
          },
        ]
      }
      campervan_photos: {
        Row: {
          campervan_id: string
          created_at: string | null
          display_order: number | null
          id: string
          photo_url: string
        }
        Insert: {
          campervan_id: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          photo_url: string
        }
        Update: {
          campervan_id?: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          photo_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "campervan_photos_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campervan_photos_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans_public"
            referencedColumns: ["id"]
          },
        ]
      }
      campervan_pricing_periods: {
        Row: {
          campervan_id: string
          created_at: string | null
          end_date: string
          id: string
          period_name: string
          price_per_day: number
          start_date: string
        }
        Insert: {
          campervan_id: string
          created_at?: string | null
          end_date: string
          id?: string
          period_name: string
          price_per_day: number
          start_date: string
        }
        Update: {
          campervan_id?: string
          created_at?: string | null
          end_date?: string
          id?: string
          period_name?: string
          price_per_day?: number
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "campervan_pricing_periods_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campervan_pricing_periods_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans_public"
            referencedColumns: ["id"]
          },
        ]
      }
      campervan_translations: {
        Row: {
          campervan_id: string
          created_at: string | null
          description: string | null
          id: string
          language: string
          name: string
          updated_at: string | null
        }
        Insert: {
          campervan_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          language: string
          name: string
          updated_at?: string | null
        }
        Update: {
          campervan_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          language?: string
          name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campervan_translations_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campervan_translations_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans_public"
            referencedColumns: ["id"]
          },
        ]
      }
      campervans: {
        Row: {
          brand: string
          capacity: number
          contract_optional: boolean | null
          created_at: string | null
          description: string | null
          ical_export_token: string | null
          id: string
          is_active: boolean | null
          is_electric: boolean | null
          is_showcase: boolean | null
          is_featured: boolean | null
          is_for_sale: boolean | null
          latitude: number | null
          license_plate: string
          location_city: string
          location_country: string | null
          longitude: number | null
          main_photo_url: string | null
          model: string
          name: string
          owner_id: string
          owner_verified: boolean | null
          price_per_day: number
          sale_price: number | null
          terms_accepted_at: string | null
          updated_at: string | null
          uses_platform_insurance: boolean | null
          pass_insurance_cost_to_renter: boolean | null
          video_url: string | null
          slug: string | null
          virtual_tour_url: string | null
          year: number
          external_booking_url: string | null
        }

        Insert: {
          brand: string
          capacity: number
          contract_optional?: boolean | null
          created_at?: string | null
          description?: string | null
          ical_export_token?: string | null
          id?: string
          is_active?: boolean | null
          is_electric?: boolean | null
          is_showcase?: boolean | null
          is_featured?: boolean | null
          is_for_sale?: boolean | null
          latitude?: number | null
          license_plate: string
          location_city: string
          location_country?: string | null
          longitude?: number | null
          main_photo_url?: string | null
          model: string
          name: string
          owner_id: string
          owner_verified?: boolean | null
          price_per_day: number
          sale_price?: number | null
          terms_accepted_at?: string | null
          updated_at?: string | null
          uses_platform_insurance?: boolean | null
          pass_insurance_cost_to_renter?: boolean | null
          video_url?: string | null
          slug?: string | null
          virtual_tour_url?: string | null
          year: number
          external_booking_url?: string | null
        }

        Update: {
          brand?: string
          capacity?: number
          contract_optional?: boolean | null
          created_at?: string | null
          description?: string | null
          ical_export_token?: string | null
          id?: string
          is_active?: boolean | null
          is_electric?: boolean | null
          is_showcase?: boolean | null
          is_featured?: boolean | null
          is_for_sale?: boolean | null
          latitude?: number | null
          license_plate?: string
          location_city?: string
          location_country?: string | null
          longitude?: number | null
          main_photo_url?: string | null
          model?: string
          name?: string
          owner_id?: string
          owner_verified?: boolean | null
          price_per_day?: number
          sale_price?: number | null
          terms_accepted_at?: string | null
          updated_at?: string | null
          uses_platform_insurance?: boolean | null
          pass_insurance_cost_to_renter?: boolean | null
          video_url?: string | null
          slug?: string | null
          virtual_tour_url?: string | null
          year?: number
          external_booking_url?: string | null
        }

        Relationships: []
      }
      check_ins: {
        Row: {
          booking_id: string
          check_in_date: string | null
          created_at: string | null
          equipment_checklist: Json | null
          exterior_condition: Json | null
          fuel_level_start: number | null
          id: string
          interior_condition: Json | null
          mileage_start: number
          performed_by: string | null
          photos_urls: string[] | null
          signature_url: string | null
          vehicle_condition_notes: string | null
        }
        Insert: {
          booking_id: string
          check_in_date?: string | null
          created_at?: string | null
          equipment_checklist?: Json | null
          exterior_condition?: Json | null
          fuel_level_start?: number | null
          id?: string
          interior_condition?: Json | null
          mileage_start: number
          performed_by?: string | null
          photos_urls?: string[] | null
          signature_url?: string | null
          vehicle_condition_notes?: string | null
        }
        Update: {
          booking_id?: string
          check_in_date?: string | null
          created_at?: string | null
          equipment_checklist?: Json | null
          exterior_condition?: Json | null
          fuel_level_start?: number | null
          id?: string
          interior_condition?: Json | null
          mileage_start?: number
          performed_by?: string | null
          photos_urls?: string[] | null
          signature_url?: string | null
          vehicle_condition_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "check_ins_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      check_outs: {
        Row: {
          booking_id: string
          check_out_date: string | null
          created_at: string | null
          damage_description: string | null
          damage_reported: boolean | null
          equipment_checklist: Json | null
          exterior_condition: Json | null
          fuel_level_end: number | null
          id: string
          interior_condition: Json | null
          mileage_end: number
          performed_by: string | null
          photos_urls: string[] | null
          signature_url: string | null
          vehicle_condition_notes: string | null
        }
        Insert: {
          booking_id: string
          check_out_date?: string | null
          created_at?: string | null
          damage_description?: string | null
          damage_reported?: boolean | null
          equipment_checklist?: Json | null
          exterior_condition?: Json | null
          fuel_level_end?: number | null
          id?: string
          interior_condition?: Json | null
          mileage_end: number
          performed_by?: string | null
          photos_urls?: string[] | null
          signature_url?: string | null
          vehicle_condition_notes?: string | null
        }
        Update: {
          booking_id?: string
          check_out_date?: string | null
          created_at?: string | null
          damage_description?: string | null
          damage_reported?: boolean | null
          equipment_checklist?: Json | null
          exterior_condition?: Json | null
          fuel_level_end?: number | null
          id?: string
          interior_condition?: Json | null
          mileage_end?: number
          performed_by?: string | null
          photos_urls?: string[] | null
          signature_url?: string | null
          vehicle_condition_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "check_outs_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      community_posts: {
        Row: {
          author_id: string
          content: string
          created_at: string | null
          id: string
          is_flagged: boolean | null
          is_moderated: boolean | null
          itinerary_id: string | null
          photos_urls: string[] | null
          post_type: Database["public"]["Enums"]["post_type"] | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }

        Insert: {
          author_id: string
          content: string
          created_at?: string | null
          id?: string
          is_flagged?: boolean | null
          is_moderated?: boolean | null
          itinerary_id?: string | null
          photos_urls?: string[] | null
          post_type?: Database["public"]["Enums"]["post_type"] | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }

        Update: {
          author_id?: string
          content?: string
          created_at?: string | null
          id?: string
          is_flagged?: boolean | null
          is_moderated?: boolean | null
          itinerary_id?: string | null
          photos_urls?: string[] | null
          post_type?: Database["public"]["Enums"]["post_type"] | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }

        Relationships: [
          {
            foreignKeyName: "community_posts_itinerary_id_fkey"
            columns: ["itinerary_id"]
            isOneToOne: false
            referencedRelation: "itineraries"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          admin_notes: string | null
          created_at: string | null
          email: string
          id: string
          message: string
          name: string
          replied_at: string | null
          status: string | null
          subject: string
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string | null
          email: string
          id?: string
          message: string
          name: string
          replied_at?: string | null
          status?: string | null
          subject: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string | null
          email?: string
          id?: string
          message?: string
          name?: string
          replied_at?: string | null
          status?: string | null
          subject?: string
        }
        Relationships: []
      }
      contract_templates: {
        Row: {
          country_code: string
          created_at: string | null
          id: string
          is_active: boolean | null
          language: string
          legal_clauses: Json
          mandatory_fields: string[] | null
          template_name: string
          updated_at: string | null
        }
        Insert: {
          country_code: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          language?: string
          legal_clauses?: Json
          mandatory_fields?: string[] | null
          template_name: string
          updated_at?: string | null
        }
        Update: {
          country_code?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          language?: string
          legal_clauses?: Json
          mandatory_fields?: string[] | null
          template_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      conversation_participants: {
        Row: {
          consent_given_at: string | null
          conversation_id: string
          id: string
          joined_at: string
          last_read_at: string | null
          user_id: string
        }
        Insert: {
          consent_given_at?: string | null
          conversation_id: string
          id?: string
          joined_at?: string
          last_read_at?: string | null
          user_id: string
        }
        Update: {
          consent_given_at?: string | null
          conversation_id?: string
          id?: string
          joined_at?: string
          last_read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          last_message_at: string | null
          type: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_message_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      external_blocked_dates: {
        Row: {
          calendar_sync_id: string | null
          campervan_id: string
          created_at: string | null
          end_date: string
          event_summary: string | null
          event_uid: string | null
          id: string
          start_date: string
        }
        Insert: {
          calendar_sync_id?: string | null
          campervan_id: string
          created_at?: string | null
          end_date: string
          event_summary?: string | null
          event_uid?: string | null
          id?: string
          start_date: string
        }
        Update: {
          calendar_sync_id?: string | null
          campervan_id?: string
          created_at?: string | null
          end_date?: string
          event_summary?: string | null
          event_uid?: string | null
          id?: string
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_blocked_dates_calendar_sync_id_fkey"
            columns: ["calendar_sync_id"]
            isOneToOne: false
            referencedRelation: "campervan_calendar_syncs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_blocked_dates_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_blocked_dates_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans_public"
            referencedColumns: ["id"]
          },
        ]
      }
      guides: {
        Row: {
          category: string
          content: string[]
          created_at: string | null
          display_order: number | null
          excerpt: string
          id: string
          image_url: string | null
          is_published: boolean | null
          language: string
          meta_description: string | null
          meta_title: string | null
          read_time: string | null
          slug: string
          tags: string[] | null
          title: string
          updated_at: string | null
        }
        Insert: {
          category: string
          content?: string[]
          created_at?: string | null
          display_order?: number | null
          excerpt: string
          id?: string
          image_url?: string | null
          is_published?: boolean | null
          language?: string
          meta_description?: string | null
          meta_title?: string | null
          read_time?: string | null
          slug: string
          tags?: string[] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          content?: string[]
          created_at?: string | null
          display_order?: number | null
          excerpt?: string
          id?: string
          image_url?: string | null
          is_published?: boolean | null
          read_time?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      invoices: {
        Row: {
          booking_id: string | null
          created_at: string
          currency: string
          customer_address: string | null
          customer_email: string | null
          customer_name: string
          customer_nif: string | null
          id: string
          invoice_number: string
          invoice_type: string
          issued_at: string
          items: Json
          pdf_url: string | null
          status: string
          subtotal: number
          tax_amount: number
          tax_rate: number
          total: number
          updated_at: string
          user_id: string
        }
        Insert: {
          booking_id?: string | null
          created_at?: string
          currency?: string
          customer_address?: string | null
          customer_email?: string | null
          customer_name: string
          customer_nif?: string | null
          id?: string
          invoice_number: string
          invoice_type?: string
          issued_at?: string
          items?: Json
          pdf_url?: string | null
          status?: string
          subtotal: number
          tax_amount: number
          tax_rate?: number
          total: number
          updated_at?: string
          user_id: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          currency?: string
          customer_address?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_nif?: string | null
          id?: string
          invoice_number?: string
          invoice_type?: string
          issued_at?: string
          items?: Json
          pdf_url?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number
          tax_rate?: number
          total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      itineraries: {
        Row: {
          cover_photo_url: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          difficulty: Database["public"]["Enums"]["difficulty_level"] | null
          duration_days: number
          eco_score: number | null
          id: string
          is_featured: boolean | null
          is_public: boolean | null
          slug: string | null
          tags: string[] | null
          title: string
          total_distance_km: number | null
          updated_at: string | null
        }

        Insert: {
          cover_photo_url?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          difficulty?: Database["public"]["Enums"]["difficulty_level"] | null
          duration_days: number
          eco_score?: number | null
          id?: string
          is_featured?: boolean | null
          is_public?: boolean | null
          slug?: string | null
          tags?: string[] | null
          title: string
          total_distance_km?: number | null
          updated_at?: string | null
        }

        Update: {
          cover_photo_url?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          difficulty?: Database["public"]["Enums"]["difficulty_level"] | null
          duration_days?: number
          eco_score?: number | null
          id?: string
          is_featured?: boolean | null
          is_public?: boolean | null
          slug?: string | null
          tags?: string[] | null
          title?: string
          total_distance_km?: number | null
          updated_at?: string | null
        }

        Relationships: []
      }
      itinerary_stops: {
        Row: {
          activities: string[] | null
          created_at: string | null
          description: string | null
          id: string
          itinerary_id: string
          latitude: number
          longitude: number
          photos_urls: string[] | null
          place_name: string
          stop_order: number
          suggested_duration_hours: number | null
        }
        Insert: {
          activities?: string[] | null
          created_at?: string | null
          description?: string | null
          id?: string
          itinerary_id: string
          latitude: number
          longitude: number
          photos_urls?: string[] | null
          place_name: string
          stop_order: number
          suggested_duration_hours?: number | null
        }
        Update: {
          activities?: string[] | null
          created_at?: string | null
          description?: string | null
          id?: string
          itinerary_id?: string
          latitude?: number
          longitude?: number
          photos_urls?: string[] | null
          place_name?: string
          stop_order?: number
          suggested_duration_hours?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "itinerary_stops_itinerary_id_fkey"
            columns: ["itinerary_id"]
            isOneToOne: false
            referencedRelation: "itineraries"
            referencedColumns: ["id"]
          },
        ]
      }
      kids_badges: {
        Row: {
          badge_type: string
          description: string
          element_id: string | null
          emoji: string
          id: string
          name: string
          required_missions: number
        }
        Insert: {
          badge_type?: string
          description: string
          element_id?: string | null
          emoji: string
          id?: string
          name: string
          required_missions?: number
        }
        Update: {
          badge_type?: string
          description?: string
          element_id?: string | null
          emoji?: string
          id?: string
          name?: string
          required_missions?: number
        }
        Relationships: [
          {
            foreignKeyName: "kids_badges_element_id_fkey"
            columns: ["element_id"]
            isOneToOne: false
            referencedRelation: "kids_elements"
            referencedColumns: ["id"]
          },
        ]
      }
      kids_completed_missions: {
        Row: {
          completed_at: string
          id: string
          kid_id: string
          mission_id: string
          note: string | null
          photo_url: string | null
          validated_by: string
          xp_earned: number
        }
        Insert: {
          completed_at?: string
          id?: string
          kid_id: string
          mission_id: string
          note?: string | null
          photo_url?: string | null
          validated_by: string
          xp_earned?: number
        }
        Update: {
          completed_at?: string
          id?: string
          kid_id?: string
          mission_id?: string
          note?: string | null
          photo_url?: string | null
          validated_by?: string
          xp_earned?: number
        }
        Relationships: [
          {
            foreignKeyName: "kids_completed_missions_kid_id_fkey"
            columns: ["kid_id"]
            isOneToOne: false
            referencedRelation: "kids_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kids_completed_missions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "kids_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      kids_daily_missions: {
        Row: {
          assigned_date: string
          completed_at: string | null
          id: string
          is_completed: boolean
          kid_id: string
          mission_id: string
        }
        Insert: {
          assigned_date?: string
          completed_at?: string | null
          id?: string
          is_completed?: boolean
          kid_id: string
          mission_id: string
        }
        Update: {
          assigned_date?: string
          completed_at?: string | null
          id?: string
          is_completed?: boolean
          kid_id?: string
          mission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kids_daily_missions_kid_id_fkey"
            columns: ["kid_id"]
            isOneToOne: false
            referencedRelation: "kids_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kids_daily_missions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "kids_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      kids_earned_badges: {
        Row: {
          badge_id: string
          earned_at: string
          id: string
          kid_id: string
        }
        Insert: {
          badge_id: string
          earned_at?: string
          id?: string
          kid_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string
          id?: string
          kid_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kids_earned_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "kids_badges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kids_earned_badges_kid_id_fkey"
            columns: ["kid_id"]
            isOneToOne: false
            referencedRelation: "kids_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      kids_elements: {
        Row: {
          color: string
          description: string
          display_order: number
          emoji: string
          id: string
          missions_required_per_level: number
          name: string
        }
        Insert: {
          color: string
          description: string
          display_order: number
          emoji: string
          id?: string
          missions_required_per_level?: number
          name: string
        }
        Update: {
          color?: string
          description?: string
          display_order?: number
          emoji?: string
          id?: string
          missions_required_per_level?: number
          name?: string
        }
        Relationships: []
      }
      kids_missions: {
        Row: {
          created_at: string
          description: string
          difficulty: number
          element_id: string
          emoji: string
          environment: string | null
          id: string
          is_secret: boolean
          max_age: number | null
          min_age: number | null
          title: string
          xp_reward: number
        }
        Insert: {
          created_at?: string
          description: string
          difficulty?: number
          element_id: string
          emoji?: string
          environment?: string | null
          id?: string
          is_secret?: boolean
          max_age?: number | null
          min_age?: number | null
          title: string
          xp_reward?: number
        }
        Update: {
          created_at?: string
          description?: string
          difficulty?: number
          element_id?: string
          emoji?: string
          environment?: string | null
          id?: string
          is_secret?: boolean
          max_age?: number | null
          min_age?: number | null
          title?: string
          xp_reward?: number
        }
        Relationships: [
          {
            foreignKeyName: "kids_missions_element_id_fkey"
            columns: ["element_id"]
            isOneToOne: false
            referencedRelation: "kids_elements"
            referencedColumns: ["id"]
          },
        ]
      }
      kids_profiles: {
        Row: {
          age: number
          avatar_emoji: string
          created_at: string
          current_element_id: string | null
          current_level: number
          id: string
          name: string
          parent_id: string
          total_xp: number
          updated_at: string
        }
        Insert: {
          age: number
          avatar_emoji?: string
          created_at?: string
          current_element_id?: string | null
          current_level?: number
          id?: string
          name: string
          parent_id: string
          total_xp?: number
          updated_at?: string
        }
        Update: {
          age?: number
          avatar_emoji?: string
          created_at?: string
          current_element_id?: string | null
          current_level?: number
          id?: string
          name?: string
          parent_id?: string
          total_xp?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kids_profiles_current_element_id_fkey"
            columns: ["current_element_id"]
            isOneToOne: false
            referencedRelation: "kids_elements"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachments: string[] | null
          content: string
          conversation_id: string
          created_at: string
          id: string
          is_read: boolean
          sender_id: string
        }
        Insert: {
          attachments?: string[] | null
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          sender_id: string
        }
        Update: {
          attachments?: string[] | null
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_actions: {
        Row: {
          action: string
          content_id: string
          content_type: string
          created_at: string | null
          id: string
          moderator_id: string
          reason: string | null
        }
        Insert: {
          action: string
          content_id: string
          content_type: string
          created_at?: string | null
          id?: string
          moderator_id: string
          reason?: string | null
        }
        Update: {
          action?: string
          content_id?: string
          content_type?: string
          created_at?: string | null
          id?: string
          moderator_id?: string
          reason?: string | null
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          created_at: string
          email_booking_cancelled: boolean
          email_booking_confirmed: boolean
          email_new_booking: boolean
          email_new_message: boolean
          email_payment_received: boolean
          email_reminders: boolean
          id: string
          inapp_booking_status: boolean
          inapp_mentions: boolean
          inapp_new_booking: boolean
          inapp_new_follower: boolean
          inapp_new_message: boolean
          inapp_post_interactions: boolean
          push_enabled: boolean
          push_new_booking: boolean
          push_new_message: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email_booking_cancelled?: boolean
          email_booking_confirmed?: boolean
          email_new_booking?: boolean
          email_new_message?: boolean
          email_payment_received?: boolean
          email_reminders?: boolean
          id?: string
          inapp_booking_status?: boolean
          inapp_mentions?: boolean
          inapp_new_booking?: boolean
          inapp_new_follower?: boolean
          inapp_new_message?: boolean
          inapp_post_interactions?: boolean
          push_enabled?: boolean
          push_new_booking?: boolean
          push_new_message?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_booking_cancelled?: boolean
          email_booking_confirmed?: boolean
          email_new_booking?: boolean
          email_new_message?: boolean
          email_payment_received?: boolean
          email_reminders?: boolean
          id?: string
          inapp_booking_status?: boolean
          inapp_mentions?: boolean
          inapp_new_booking?: boolean
          inapp_new_follower?: boolean
          inapp_new_message?: boolean
          inapp_post_interactions?: boolean
          push_enabled?: boolean
          push_new_booking?: boolean
          push_new_message?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          content: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          link: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          link?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          link?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      owner_contract_templates: {
        Row: {
          caution_amount: number | null
          created_at: string | null
          custom_terms: string | null
          id: string
          insurance_company: string | null
          insurance_policy_number: string | null
          is_default: boolean | null
          owner_address: string | null
          owner_id: string
          owner_nif: string | null
          template_name: string
          updated_at: string | null
        }
        Insert: {
          caution_amount?: number | null
          created_at?: string | null
          custom_terms?: string | null
          id?: string
          insurance_company?: string | null
          insurance_policy_number?: string | null
          is_default?: boolean | null
          owner_address?: string | null
          owner_id: string
          owner_nif?: string | null
          template_name?: string
          updated_at?: string | null
        }
        Update: {
          caution_amount?: number | null
          created_at?: string | null
          custom_terms?: string | null
          id?: string
          insurance_company?: string | null
          insurance_policy_number?: string | null
          is_default?: boolean | null
          owner_address?: string | null
          owner_id?: string
          owner_nif?: string | null
          template_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      owner_documents: {
        Row: {
          document_type: string
          document_url: string
          id: string
          owner_id: string
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          uploaded_at: string | null
        }
        Insert: {
          document_type: string
          document_url: string
          id?: string
          owner_id: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          uploaded_at?: string | null
        }
        Update: {
          document_type?: string
          document_url?: string
          id?: string
          owner_id?: string
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          uploaded_at?: string | null
        }
        Relationships: []
      }
      owner_reviews: {
        Row: {
          booking_id: string
          comment: string | null
          created_at: string | null
          id: string
          owner_id: string
          rating: number
          reviewer_id: string
        }
        Insert: {
          booking_id: string
          comment?: string | null
          created_at?: string | null
          id?: string
          owner_id: string
          rating: number
          reviewer_id: string
        }
        Update: {
          booking_id?: string
          comment?: string | null
          created_at?: string | null
          id?: string
          owner_id?: string
          rating?: number
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      owner_stripe_accounts: {
        Row: {
          account_status: string
          charges_enabled: boolean | null
          created_at: string | null
          id: string
          onboarding_completed: boolean | null
          owner_id: string
          payouts_enabled: boolean | null
          stripe_account_id: string
          updated_at: string | null
        }
        Insert: {
          account_status?: string
          charges_enabled?: boolean | null
          created_at?: string | null
          id?: string
          onboarding_completed?: boolean | null
          owner_id: string
          payouts_enabled?: boolean | null
          stripe_account_id: string
          updated_at?: string | null
        }
        Update: {
          account_status?: string
          charges_enabled?: boolean | null
          created_at?: string | null
          id?: string
          onboarding_completed?: boolean | null
          owner_id?: string
          payouts_enabled?: boolean | null
          stripe_account_id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      owner_subscriptions: {
        Row: {
          created_at: string | null
          first_booking_completed_at: string | null
          id: string
          owner_id: string
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_ends_at: string | null
          subscription_started_at: string | null
          trial_started_at: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          first_booking_completed_at?: string | null
          id?: string
          owner_id: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_ends_at?: string | null
          subscription_started_at?: string | null
          trial_started_at?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          first_booking_completed_at?: string | null
          id?: string
          owner_id?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_ends_at?: string | null
          subscription_started_at?: string | null
          trial_started_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      owner_transfers: {
        Row: {
          amount: number
          booking_payment_id: string
          created_at: string | null
          currency: string
          failure_reason: string | null
          id: string
          owner_id: string
          scheduled_for: string | null
          status: string
          stripe_transfer_id: string | null
          transferred_at: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          booking_payment_id: string
          created_at?: string | null
          currency?: string
          failure_reason?: string | null
          id?: string
          owner_id: string
          scheduled_for?: string | null
          status?: string
          stripe_transfer_id?: string | null
          transferred_at?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          booking_payment_id?: string
          created_at?: string | null
          currency?: string
          failure_reason?: string | null
          id?: string
          owner_id?: string
          scheduled_for?: string | null
          status?: string
          stripe_transfer_id?: string | null
          transferred_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "owner_transfers_booking_payment_id_fkey"
            columns: ["booking_payment_id"]
            isOneToOne: false
            referencedRelation: "booking_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          booking_id: string
          created_at: string | null
          id: string
          payment_method: Database["public"]["Enums"]["payment_method"]
          status: Database["public"]["Enums"]["payment_status"] | null
          transaction_id: string | null
          user_id: string
        }
        Insert: {
          amount: number
          booking_id: string
          created_at?: string | null
          id?: string
          payment_method: Database["public"]["Enums"]["payment_method"]
          status?: Database["public"]["Enums"]["payment_status"] | null
          transaction_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          booking_id?: string
          created_at?: string | null
          id?: string
          payment_method?: Database["public"]["Enums"]["payment_method"]
          status?: Database["public"]["Enums"]["payment_status"] | null
          transaction_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_stats: {
        Row: {
          average_occupancy_rate: number | null
          average_owner_rating: number | null
          average_price_per_day: number | null
          created_at: string | null
          date: string
          id: string
          total_bookings: number | null
          total_campervans: number | null
          total_revenue_paid: number | null
        }
        Insert: {
          average_occupancy_rate?: number | null
          average_owner_rating?: number | null
          average_price_per_day?: number | null
          created_at?: string | null
          date: string
          id?: string
          total_bookings?: number | null
          total_campervans?: number | null
          total_revenue_paid?: number | null
        }
        Update: {
          average_occupancy_rate?: number | null
          average_owner_rating?: number | null
          average_price_per_day?: number | null
          created_at?: string | null
          date?: string
          id?: string
          total_bookings?: number | null
          total_campervans?: number | null
          total_revenue_paid?: number | null
        }
        Relationships: []
      }
      post_comments: {
        Row: {
          author_id: string
          content: string
          created_at: string | null
          id: string
          is_moderated: boolean | null
          parent_comment_id: string | null
          post_id: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string | null
          id?: string
          is_moderated?: boolean | null
          parent_comment_id?: string | null
          post_id: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string | null
          id?: string
          is_moderated?: boolean | null
          parent_comment_id?: string | null
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          avatar_url: string | null
          bio: string | null
          created_at: string | null
          date_of_birth: string | null
          deleted_at: string | null
          driving_license_country: string | null
          driving_license_expiry: string | null
          driving_license_number: string | null
          email: string | null
          first_name: string | null
          id: string
          is_suspended: boolean | null
          last_name: string | null
          nationality: string | null
          nif: string | null
          phone: string | null
          preferred_currency: string | null
          preferred_language: string | null
          updated_at: string | null
          username: string | null
        }
        Insert: {
          address?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          deleted_at?: string | null
          driving_license_country?: string | null
          driving_license_expiry?: string | null
          driving_license_number?: string | null
          email?: string | null
          first_name?: string | null
          id: string
          is_suspended?: boolean | null
          last_name?: string | null
          nationality?: string | null
          nif?: string | null
          phone?: string | null
          preferred_currency?: string | null
          preferred_language?: string | null
          updated_at?: string | null
          username?: string | null
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          date_of_birth?: string | null
          deleted_at?: string | null
          driving_license_country?: string | null
          driving_license_expiry?: string | null
          driving_license_number?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          is_suspended?: boolean | null
          last_name?: string | null
          nationality?: string | null
          nif?: string | null
          phone?: string | null
          preferred_currency?: string | null
          preferred_language?: string | null
          updated_at?: string | null
          username?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth_key: string
          created_at: string
          endpoint: string
          id: string
          p256dh_key: string
          user_id: string
        }
        Insert: {
          auth_key: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh_key: string
          user_id: string
        }
        Update: {
          auth_key?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh_key?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_clicks: {
        Row: {
          code: string
          created_at: string
          id: string
          landing_path: string | null
          referrer: string | null
          user_agent: string | null
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          landing_path?: string | null
          referrer?: string | null
          user_agent?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          landing_path?: string | null
          referrer?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          code: string
          created_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      refunds: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          payment_id: string
          reason: string | null
          refund_transaction_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          payment_id: string
          reason?: string | null
          refund_transaction_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          payment_id?: string
          reason?: string | null
          refund_transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "refunds_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      rental_contracts: {
        Row: {
          booking_id: string
          caution_amount: number | null
          contract_pdf_url: string | null
          created_at: string | null
          id: string
          insurance_company: string | null
          insurance_policy_number: string | null
          owner_signature: string | null
          owner_signed_at: string | null
          renter_signature: string | null
          renter_signed_at: string | null
          status: Database["public"]["Enums"]["contract_status"] | null
          terms_and_conditions: string
        }
        Insert: {
          booking_id: string
          caution_amount?: number | null
          contract_pdf_url?: string | null
          created_at?: string | null
          id?: string
          insurance_company?: string | null
          insurance_policy_number?: string | null
          owner_signature?: string | null
          owner_signed_at?: string | null
          renter_signature?: string | null
          renter_signed_at?: string | null
          status?: Database["public"]["Enums"]["contract_status"] | null
          terms_and_conditions: string
        }
        Update: {
          booking_id?: string
          caution_amount?: number | null
          contract_pdf_url?: string | null
          created_at?: string | null
          id?: string
          insurance_company?: string | null
          insurance_policy_number?: string | null
          owner_signature?: string | null
          owner_signed_at?: string | null
          renter_signature?: string | null
          renter_signed_at?: string | null
          status?: Database["public"]["Enums"]["contract_status"] | null
          terms_and_conditions?: string
        }
        Relationships: [
          {
            foreignKeyName: "rental_contracts_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      reported_content: {
        Row: {
          content_id: string
          content_type: string
          created_at: string | null
          id: string
          is_reviewed: boolean | null
          reason: string
          reporter_id: string
        }
        Insert: {
          content_id: string
          content_type: string
          created_at?: string | null
          id?: string
          is_reviewed?: boolean | null
          reason: string
          reporter_id: string
        }
        Update: {
          content_id?: string
          content_type?: string
          created_at?: string | null
          id?: string
          is_reviewed?: boolean | null
          reason?: string
          reporter_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          booking_id: string
          campervan_id: string
          comment: string | null
          created_at: string | null
          id: string
          is_verified: boolean | null
          photos_urls: string[] | null
          rating: number
          reviewer_id: string
        }
        Insert: {
          booking_id: string
          campervan_id: string
          comment?: string | null
          created_at?: string | null
          id?: string
          is_verified?: boolean | null
          photos_urls?: string[] | null
          rating: number
          reviewer_id: string
        }
        Update: {
          booking_id?: string
          campervan_id?: string
          comment?: string | null
          created_at?: string | null
          id?: string
          is_verified?: boolean | null
          photos_urls?: string[] | null
          rating?: number
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans_public"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_metadata: {
        Row: {
          canonical_url: string | null
          created_at: string | null
          id: string
          keywords: string[] | null
          meta_description: string
          meta_title: string
          og_image_url: string | null
          page_id: string
          page_type: string
          updated_at: string | null
        }
        Insert: {
          canonical_url?: string | null
          created_at?: string | null
          id?: string
          keywords?: string[] | null
          meta_description: string
          meta_title: string
          og_image_url?: string | null
          page_id: string
          page_type: string
          updated_at?: string | null
        }
        Update: {
          canonical_url?: string | null
          created_at?: string | null
          id?: string
          keywords?: string[] | null
          meta_description?: string
          meta_title?: string
          og_image_url?: string | null
          page_id?: string
          page_type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      share_events: {
        Row: {
          created_at: string
          entity_id: string | null
          entity_type: Database["public"]["Enums"]["share_entity_type"]
          id: string
          platform: Database["public"]["Enums"]["share_platform"]
          url: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          entity_id?: string | null
          entity_type: Database["public"]["Enums"]["share_entity_type"]
          id?: string
          platform: Database["public"]["Enums"]["share_platform"]
          url: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          entity_id?: string | null
          entity_type?: Database["public"]["Enums"]["share_entity_type"]
          id?: string
          platform?: Database["public"]["Enums"]["share_platform"]
          url?: string
          user_id?: string | null
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          created_at: string | null
          description: string
          id: string
          status: Database["public"]["Enums"]["ticket_status"] | null
          subject: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string | null
          description: string
          id?: string
          status?: Database["public"]["Enums"]["ticket_status"] | null
          subject: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string | null
          description?: string
          id?: string
          status?: Database["public"]["Enums"]["ticket_status"] | null
          subject?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      terms_acceptance: {
        Row: {
          accepted_at: string | null
          id: string
          ip_address: unknown
          terms_version: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          accepted_at?: string | null
          id?: string
          ip_address?: unknown
          terms_version?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          id?: string
          ip_address?: unknown
          terms_version?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_analytics: {
        Row: {
          browser: string | null
          created_at: string | null
          device_type: string | null
          id: string
          page_title: string | null
          page_url: string
          referrer: string | null
          session_id: string
          user_id: string | null
          visit_duration: number | null
        }
        Insert: {
          browser?: string | null
          created_at?: string | null
          device_type?: string | null
          id?: string
          page_title?: string | null
          page_url: string
          referrer?: string | null
          session_id: string
          user_id?: string | null
          visit_duration?: number | null
        }
        Update: {
          browser?: string | null
          created_at?: string | null
          device_type?: string | null
          id?: string
          page_title?: string | null
          page_url?: string
          referrer?: string | null
          session_id?: string
          user_id?: string | null
          visit_duration?: number | null
        }
        Relationships: []
      }
      user_badges: {
        Row: {
          badge_category: Database["public"]["Enums"]["badge_category"] | null
          badge_description: string | null
          badge_icon: string | null
          badge_name: string
          badge_type: string
          criteria: Json | null
          earned_at: string | null
          id: string
          is_displayed: boolean | null
          user_id: string
        }
        Insert: {
          badge_category?: Database["public"]["Enums"]["badge_category"] | null
          badge_description?: string | null
          badge_icon?: string | null
          badge_name?: string
          badge_type: string
          criteria?: Json | null
          earned_at?: string | null
          id?: string
          is_displayed?: boolean | null
          user_id: string
        }
        Update: {
          badge_category?: Database["public"]["Enums"]["badge_category"] | null
          badge_description?: string | null
          badge_icon?: string | null
          badge_name?: string
          badge_type?: string
          criteria?: Json | null
          earned_at?: string | null
          id?: string
          is_displayed?: boolean | null
          user_id?: string
        }
        Relationships: []
      }
      user_favorites: {
        Row: {
          campervan_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          campervan_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          campervan_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_favorites_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_favorites_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans_public"
            referencedColumns: ["id"]
          },
        ]
      }
      user_follows: {
        Row: {
          created_at: string | null
          follower_id: string
          following_id: string
          id: string
        }
        Insert: {
          created_at?: string | null
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string | null
          follower_id?: string
          following_id?: string
          id?: string
        }
        Relationships: []
      }
      user_itineraries: {
        Row: {
          completed: boolean | null
          created_at: string | null
          id: string
          is_favorite: boolean | null
          itinerary_id: string
          notes: string | null
          user_id: string
        }
        Insert: {
          completed?: boolean | null
          created_at?: string | null
          id?: string
          is_favorite?: boolean | null
          itinerary_id: string
          notes?: string | null
          user_id: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string | null
          id?: string
          is_favorite?: boolean | null
          itinerary_id?: string
          notes?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_itineraries_itinerary_id_fkey"
            columns: ["itinerary_id"]
            isOneToOne: false
            referencedRelation: "itineraries"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      virtual_tour_hotspots: {
        Row: {
          created_at: string
          description: string | null
          external_url: string | null
          hotspot_type: string
          icon: string | null
          id: string
          pitch: number
          scene_id: string
          target_scene_id: string | null
          title: string | null
          yaw: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          external_url?: string | null
          hotspot_type?: string
          icon?: string | null
          id?: string
          pitch: number
          scene_id: string
          target_scene_id?: string | null
          title?: string | null
          yaw: number
        }
        Update: {
          created_at?: string
          description?: string | null
          external_url?: string | null
          hotspot_type?: string
          icon?: string | null
          id?: string
          pitch?: number
          scene_id?: string
          target_scene_id?: string | null
          title?: string | null
          yaw?: number
        }
        Relationships: [
          {
            foreignKeyName: "virtual_tour_hotspots_scene_id_fkey"
            columns: ["scene_id"]
            isOneToOne: false
            referencedRelation: "virtual_tour_scenes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "virtual_tour_hotspots_target_scene_id_fkey"
            columns: ["target_scene_id"]
            isOneToOne: false
            referencedRelation: "virtual_tour_scenes"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_tour_scenes: {
        Row: {
          created_at: string
          description: string | null
          id: string
          initial_view_heading: number | null
          initial_view_pitch: number | null
          initial_view_zoom: number | null
          photo_url: string
          scene_order: number
          thumbnail_url: string | null
          title: string
          tour_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          initial_view_heading?: number | null
          initial_view_pitch?: number | null
          initial_view_zoom?: number | null
          photo_url: string
          scene_order?: number
          thumbnail_url?: string | null
          title: string
          tour_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          initial_view_heading?: number | null
          initial_view_pitch?: number | null
          initial_view_zoom?: number | null
          photo_url?: string
          scene_order?: number
          thumbnail_url?: string | null
          title?: string
          tour_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "virtual_tour_scenes_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "virtual_tours"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_tours: {
        Row: {
          campervan_id: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          is_featured: boolean | null
          title: string
          updated_at: string
        }
        Insert: {
          campervan_id: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          title?: string
          updated_at?: string
        }
        Update: {
          campervan_id?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "virtual_tours_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "virtual_tours_campervan_id_fkey"
            columns: ["campervan_id"]
            isOneToOne: false
            referencedRelation: "campervans_public"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      campervans_public: {
        Row: {
          brand: string | null
          capacity: number | null
          created_at: string | null
          description: string | null
          id: string | null
          is_active: boolean | null
          is_electric: boolean | null
          is_featured: boolean | null
          latitude: number | null
          location_city: string | null
          location_country: string | null
          longitude: number | null
          main_photo_url: string | null
          model: string | null
          name: string | null
          owner_verified: boolean | null
          price_per_day: number | null
          video_url: string | null
          virtual_tour_url: string | null
          year: number | null
        }
        Insert: {
          brand?: string | null
          capacity?: number | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          is_active?: boolean | null
          is_electric?: boolean | null
          is_featured?: boolean | null
          latitude?: never
          location_city?: string | null
          location_country?: string | null
          longitude?: never
          main_photo_url?: string | null
          model?: string | null
          name?: string | null
          owner_verified?: boolean | null
          price_per_day?: number | null
          video_url?: string | null
          virtual_tour_url?: string | null
          year?: number | null
        }
        Update: {
          brand?: string | null
          capacity?: number | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          is_active?: boolean | null
          is_electric?: boolean | null
          is_featured?: boolean | null
          latitude?: never
          location_city?: string | null
          location_country?: string | null
          longitude?: never
          main_photo_url?: string | null
          model?: string | null
          name?: string | null
          owner_verified?: boolean | null
          price_per_day?: number | null
          video_url?: string | null
          virtual_tour_url?: string | null
          year?: number | null
        }
        Relationships: []
      }
      profiles_public: {
        Row: {
          avatar_url: string | null
          bio: string | null
          first_name: string | null
          id: string | null
          last_name: string | null
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          first_name?: string | null
          id?: string | null
          last_name?: string | null
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          first_name?: string | null
          id?: string | null
          last_name?: string | null
          username?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      ensure_referral_code_for_user: {
        Args: { p_user_id: string }
        Returns: string
      }
      generate_invoice_number: { Args: never; Returns: string }
      generate_referral_code: { Args: never; Returns: string }
      get_booking_renter_details: {
        Args: { booking_id_param: string }
        Returns: {
          address: string
          avatar_url: string
          date_of_birth: string
          driving_license_country: string
          driving_license_expiry: string
          driving_license_number: string
          email: string
          first_name: string
          id: string
          last_name: string
          nationality: string
          nif: string
          phone: string
        }[]
      }
      get_campervan_price: {
        Args: { p_campervan_id: string; p_date: string }
        Returns: number
      }
      get_owner_booking_payments: {
        Args: never
        Returns: {
          amount: number
          booking_id: string
          captured_at: string
          created_at: string
          currency: string
          id: string
          owner_amount: number
          platform_fee: number
          status: string
          updated_at: string
        }[]
      }
      get_owner_invoices: {
        Args: never
        Returns: {
          booking_id: string
          currency: string
          customer_name: string
          id: string
          invoice_number: string
          invoice_type: string
          issued_at: string
          pdf_url: string
          status: string
          subtotal: number
          tax_amount: number
          tax_rate: number
          total: number
        }[]
      }
      get_referrer_by_code: { Args: { p_code: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_campervan_owner: { Args: { _campervan_id: string }; Returns: boolean }
      update_platform_stats: { Args: never; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "owner"
      badge_category: "rental" | "community" | "special"
      booking_status:
      | "pending"
      | "confirmed"
      | "in_progress"
      | "completed"
      | "cancelled"
      contract_status:
      | "draft"
      | "signed"
      | "active"
      | "completed"
      | "terminated"
      difficulty_level: "easy" | "moderate" | "hard"
      payment_method: "card" | "bank_transfer" | "paypal" | "other"
      payment_status: "pending" | "completed" | "failed" | "refunded"
      post_type: "advice" | "experience" | "question" | "photo"
      share_entity_type: "home" | "campervan" | "itinerary" | "community_post"
      share_platform:
      | "copy"
      | "whatsapp"
      | "facebook"
      | "x"
      | "instagram"
      | "native"
      ticket_status: "open" | "in_progress" | "resolved" | "closed"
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
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user", "owner"],
      badge_category: ["rental", "community", "special"],
      booking_status: [
        "pending",
        "confirmed",
        "in_progress",
        "completed",
        "cancelled",
      ],
      contract_status: ["draft", "signed", "active", "completed", "terminated"],
      difficulty_level: ["easy", "moderate", "hard"],
      payment_method: ["card", "bank_transfer", "paypal", "other"],
      payment_status: ["pending", "completed", "failed", "refunded"],
      post_type: ["advice", "experience", "question", "photo"],
      share_entity_type: ["home", "campervan", "itinerary", "community_post"],
      share_platform: [
        "copy",
        "whatsapp",
        "facebook",
        "x",
        "instagram",
        "native",
      ],
      ticket_status: ["open", "in_progress", "resolved", "closed"],
    },
  },
} as const
