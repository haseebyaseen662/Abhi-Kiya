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
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          role: string;
          display_name: string;
          phone?: string | null;
          city?: string;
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
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
