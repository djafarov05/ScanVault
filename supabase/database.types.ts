export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          language: string | null;
          currency: string | null;
          app_mode: 'offline' | 'online';
          ai_categorization_enabled: boolean;
          onboarding_complete: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          language?: string | null;
          currency?: string | null;
          app_mode?: 'offline' | 'online';
          ai_categorization_enabled?: boolean;
          onboarding_complete?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          language?: string | null;
          currency?: string | null;
          app_mode?: 'offline' | 'online';
          ai_categorization_enabled?: boolean;
          onboarding_complete?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'profiles_id_fkey';
            columns: ['id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };

      expenses: {
        Row: {
          id: string;
          user_id: string;
          amount: number;
          description: string;
          category: string;
          expense_date: string;
          currency_code: string;
          created_by_ai: boolean;
          metadata: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          amount: number;
          description?: string;
          category?: string;
          expense_date?: string;
          currency_code?: string;
          created_by_ai?: boolean;
          metadata?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          amount?: number;
          description?: string;
          category?: string;
          expense_date?: string;
          currency_code?: string;
          created_by_ai?: boolean;
          metadata?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'expenses_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };

      saved_codes: {
        Row: {
          id: string;
          user_id: string;
          data: string;
          label: string | null;
          category: string | null;
          type: 'qr' | 'barcode';
          code_format: string | null;
          date_scanned: string | null;
          created_by_ai: boolean;
          metadata: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          data: string;
          label?: string | null;
          category?: string | null;
          type?: 'qr' | 'barcode';
          code_format?: string | null;
          date_scanned?: string | null;
          created_by_ai?: boolean;
          metadata?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          data?: string;
          label?: string | null;
          category?: string | null;
          type?: 'qr' | 'barcode';
          code_format?: string | null;
          date_scanned?: string | null;
          created_by_ai?: boolean;
          metadata?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'saved_codes_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
    };

    Views: Record<string, never>;
    Functions: Record<string, never>;

    Enums: {
      saved_code_type: 'qr' | 'barcode';
    };

    CompositeTypes: Record<string, never>;
  };
};
