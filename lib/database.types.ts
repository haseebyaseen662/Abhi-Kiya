export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        {
          id: string;
          role: string;
          display_name: string;
          phone: string | null;
          city: string;
          center_id: string | null;
          guide_enabled: boolean;
          seeker_enabled: boolean;
          active_view: string;
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          role: string;
          display_name: string;
          phone?: string | null;
          city?: string;
          center_id?: string | null;
          guide_enabled?: boolean;
          seeker_enabled?: boolean;
          active_view?: string;
          created_at?: string;
          updated_at?: string;
        }
      >;
      service_centers: Table<
        {
          id: string;
          office: string;
          branch: string;
          city: string;
          created_at: string;
        },
        {
          id?: string;
          office: string;
          branch: string;
          city?: string;
          created_at?: string;
        }
      >;
      services: Table<
        {
          id: string;
          center_id: string;
          name: string;
          created_at: string;
        },
        {
          id?: string;
          center_id: string;
          name: string;
          created_at?: string;
        }
      >;
      guide_visits: Table<
        {
          id: string;
          guide_id: string;
          service_id: string;
          visited_at: string;
          tip: string;
          status: string;
          evidence_note: string;
          evidence_path: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          guide_id: string;
          service_id: string;
          visited_at: string;
          tip?: string;
          status?: string;
          evidence_note?: string;
          evidence_path?: string | null;
          created_at?: string;
          updated_at?: string;
        }
      >;
      public_guide_visits: Table<
        {
          id: string;
          guide_id: string;
          guide_name: string;
          city: string;
          service_name: string;
          office: string;
          branch: string;
          visited_at: string;
          tip: string;
          created_at: string;
          checklist_count: number;
          rating: number;
          rating_count: number;
        },
        Record<string, never>
      >;
      checklist_items: Table<
        {
          id: string;
          visit_id: string;
          label: string;
          position: number;
          created_at: string;
        },
        {
          id?: string;
          visit_id: string;
          label: string;
          position: number;
          created_at?: string;
        }
      >;
      bookings: Table<
        {
          id: string;
          seeker_id: string;
          visit_id: string;
          amount_pkr: number;
          guide_share_pkr: number;
          platform_fee_pkr: number;
          protection_pkr: number;
          payment_state: string;
          payment_tracker: string | null;
          paid_at: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          seeker_id: string;
          visit_id: string;
          amount_pkr?: number;
          guide_share_pkr?: number;
          platform_fee_pkr?: number;
          protection_pkr?: number;
          payment_state?: string;
          payment_tracker?: string | null;
          paid_at?: string | null;
          created_at?: string;
          updated_at?: string;
        }
      >;
      chat_messages: Table<
        {
          id: string;
          booking_id: string;
          sender_id: string;
          body: string;
          kind: string;
          checklist_payload: Json | null;
          created_at: string;
        },
        {
          id?: string;
          booking_id: string;
          sender_id: string;
          body: string;
          kind?: string;
          checklist_payload?: Json | null;
          created_at?: string;
        }
      >;
      ratings: Table<
        {
          id: string;
          booking_id: string;
          seeker_id: string;
          score: number;
          review: string;
          created_at: string;
        },
        {
          id?: string;
          booking_id: string;
          seeker_id: string;
          score: number;
          review?: string;
          created_at?: string;
        }
      >;
      protection_claims: Table<
        {
          id: string;
          booking_id: string;
          seeker_id: string;
          claim_type: string;
          details: string;
          status: string;
          refund_pkr: number;
          reviewed_at: string | null;
          created_at: string;
        },
        {
          id?: string;
          booking_id: string;
          seeker_id: string;
          claim_type?: string;
          details: string;
          status?: string;
          refund_pkr?: number;
          reviewed_at?: string | null;
          created_at?: string;
        }
      >;
      withdrawal_requests: Table<
        {
          id: string;
          guide_id: string;
          amount_pkr: number;
          payout_method: string;
          payout_details: string;
          status: string;
          reviewed_at: string | null;
          created_at: string;
        },
        {
          id?: string;
          guide_id: string;
          amount_pkr: number;
          payout_method: string;
          payout_details: string;
          status?: string;
          reviewed_at?: string | null;
          created_at?: string;
        }
      >;
      notifications: Table<
        {
          id: string;
          user_id: string;
          title: string;
          body: string;
          read_at: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          title: string;
          body: string;
          read_at?: string | null;
          created_at?: string;
        },
        {
          read_at?: string | null;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      submit_guide_visit: {
        Args: { service_uuid: string; visit_time: string; visit_tip: string; checklist: string[] };
        Returns: string;
      };
      publish_guide_visit: {
        Args: { visit_uuid: string };
        Returns: undefined;
      };
      confirm_booking_payment: {
        Args: { tracker: string };
        Returns: undefined;
      };
      submit_guide_withdrawal: {
        Args: { p_amount_pkr: number; p_payout_method: string; p_payout_details: string };
        Returns: { id: string; amount_pkr: number; status: string; created_at: string }[];
      };
      enable_guide_profile: {
        Args: Record<string, never>;
        Returns: undefined;
      };
      set_active_view: {
        Args: { next_view: string };
        Returns: undefined;
      };
    };
  };
};
