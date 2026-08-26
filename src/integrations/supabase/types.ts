export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15";
  };
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string;
          actor_name: string | null;
          created_at: string;
          detail: string | null;
          entity: string;
          entity_id: string | null;
          id: string;
          user_id: string | null;
        };
        Insert: {
          action: string;
          actor_name?: string | null;
          created_at?: string;
          detail?: string | null;
          entity: string;
          entity_id?: string | null;
          id?: string;
          user_id?: string | null;
        };
        Update: {
          action?: string;
          actor_name?: string | null;
          created_at?: string;
          detail?: string | null;
          entity?: string;
          entity_id?: string | null;
          id?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      applicants: {
        Row: {
          cover_letter: string | null;
          created_at: string;
          cv_url: string | null;
          documents: Json | null;
          email: string;
          full_name: string;
          id: string;
          job_id: string | null;
          linkedin_url: string | null;
          notes: string | null;
          phone: string | null;
          rating: number | null;
          stage: Database["public"]["Enums"]["applicant_stage"];
          updated_at: string;
          years_experience: number | null;
        };
        Insert: {
          cover_letter?: string | null;
          created_at?: string;
          cv_url?: string | null;
          documents?: Json | null;
          email: string;
          full_name: string;
          id?: string;
          job_id?: string | null;
          linkedin_url?: string | null;
          notes?: string | null;
          phone?: string | null;
          rating?: number | null;
          stage?: Database["public"]["Enums"]["applicant_stage"];
          updated_at?: string;
          years_experience?: number | null;
        };
        Update: {
          cover_letter?: string | null;
          created_at?: string;
          cv_url?: string | null;
          documents?: Json | null;
          email?: string;
          full_name?: string;
          id?: string;
          job_id?: string | null;
          linkedin_url?: string | null;
          notes?: string | null;
          phone?: string | null;
          rating?: number | null;
          stage?: Database["public"]["Enums"]["applicant_stage"];
          updated_at?: string;
          years_experience?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "applicants_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
        ];
      };
      articles: {
        Row: {
          author: string;
          author_id: string | null;
          category: string;
          content: string;
          created_at: string;
          excerpt: string;
          id: string;
          image_url: string | null;
          published_at: string;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at: string;
          views: number;
        };
        Insert: {
          author?: string;
          author_id?: string | null;
          category?: string;
          content?: string;
          created_at?: string;
          excerpt?: string;
          id?: string;
          image_url?: string | null;
          published_at?: string;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at?: string;
          views?: number;
        };
        Update: {
          author?: string;
          author_id?: string | null;
          category?: string;
          content?: string;
          created_at?: string;
          excerpt?: string;
          id?: string;
          image_url?: string | null;
          published_at?: string;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          title?: string;
          updated_at?: string;
          views?: number;
        };
        Relationships: [];
      };
      banners: {
        Row: {
          created_at: string;
          cta_label: string | null;
          cta_url: string | null;
          id: string;
          image_url: string | null;
          is_active: boolean;
          sort_order: number;
          subtitle: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          cta_label?: string | null;
          cta_url?: string | null;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          sort_order?: number;
          subtitle?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          cta_label?: string | null;
          cta_url?: string | null;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          sort_order?: number;
          subtitle?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      contacts: {
        Row: {
          company: string | null;
          created_at: string;
          email: string;
          handled_by: string | null;
          id: string;
          internal_note: string | null;
          message: string;
          name: string;
          phone: string | null;
          status: Database["public"]["Enums"]["contact_status"];
          subject: string;
          updated_at: string;
        };
        Insert: {
          company?: string | null;
          created_at?: string;
          email: string;
          handled_by?: string | null;
          id?: string;
          internal_note?: string | null;
          message: string;
          name: string;
          phone?: string | null;
          status?: Database["public"]["Enums"]["contact_status"];
          subject?: string;
          updated_at?: string;
        };
        Update: {
          company?: string | null;
          created_at?: string;
          email?: string;
          handled_by?: string | null;
          id?: string;
          internal_note?: string | null;
          message?: string;
          name?: string;
          phone?: string | null;
          status?: Database["public"]["Enums"]["contact_status"];
          subject?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      jobs: {
        Row: {
          closes_at: string | null;
          created_at: string;
          department: string;
          description: string;
          document_instructions: string | null;
          employment_type: string;
          id: string;
          location: string;
          posted_at: string;
          requirements: string;
          required_documents: Json | null;
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at: string;
        };
        Insert: {
          closes_at?: string | null;
          created_at?: string;
          department?: string;
          description?: string;
          document_instructions?: string | null;
          employment_type?: string;
          id?: string;
          location?: string;
          posted_at?: string;
          requirements?: string;
          required_documents?: Json | null;
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at?: string;
        };
        Update: {
          closes_at?: string | null;
          created_at?: string;
          department?: string;
          description?: string;
          document_instructions?: string | null;
          employment_type?: string;
          id?: string;
          location?: string;
          posted_at?: string;
          requirements?: string;
          required_documents?: Json | null;
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      media: {
        Row: {
          alt_text: string | null;
          created_at: string;
          file_name: string;
          file_path: string;
          folder: string;
          id: string;
          mime_type: string | null;
          public_url: string;
          size_bytes: number | null;
          updated_at: string;
          uploaded_by: string | null;
        };
        Insert: {
          alt_text?: string | null;
          created_at?: string;
          file_name: string;
          file_path: string;
          folder?: string;
          id?: string;
          mime_type?: string | null;
          public_url: string;
          size_bytes?: number | null;
          updated_at?: string;
          uploaded_by?: string | null;
        };
        Update: {
          alt_text?: string | null;
          created_at?: string;
          file_name?: string;
          file_path?: string;
          folder?: string;
          id?: string;
          mime_type?: string | null;
          public_url?: string;
          size_bytes?: number | null;
          updated_at?: string;
          uploaded_by?: string | null;
        };
        Relationships: [];
      };
      partners: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          logo_url: string | null;
          name: string;
          sort_order: number;
          updated_at: string;
          website_url: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          logo_url?: string | null;
          name: string;
          sort_order?: number;
          updated_at?: string;
          website_url?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          logo_url?: string | null;
          name?: string;
          sort_order?: number;
          updated_at?: string;
          website_url?: string | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          full_name: string;
          id: string;
          is_active: boolean;
          job_title: string | null;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          full_name?: string;
          id: string;
          is_active?: boolean;
          job_title?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          is_active?: boolean;
          job_title?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          category: string;
          client: string | null;
          created_at: string;
          description: string;
          featured: boolean;
          gallery: string[];
          id: string;
          image_url: string | null;
          location: string | null;
          name: string;
          scope: string | null;
          slug: string;
          sort_order: number;
          status: Database["public"]["Enums"]["content_status"];
          updated_at: string;
          value: string | null;
          year: number | null;
        };
        Insert: {
          category?: string;
          client?: string | null;
          created_at?: string;
          description?: string;
          featured?: boolean;
          gallery?: string[];
          id?: string;
          image_url?: string | null;
          location?: string | null;
          name: string;
          scope?: string | null;
          slug: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
          value?: string | null;
          year?: number | null;
        };
        Update: {
          category?: string;
          client?: string | null;
          created_at?: string;
          description?: string;
          featured?: boolean;
          gallery?: string[];
          id?: string;
          image_url?: string | null;
          location?: string | null;
          name?: string;
          scope?: string | null;
          slug?: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
          value?: string | null;
          year?: number | null;
        };
        Relationships: [];
      };
      seo_meta: {
        Row: {
          created_at: string;
          description: string;
          id: string;
          keywords: string | null;
          no_index: boolean;
          og_image_url: string | null;
          path: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string;
          id?: string;
          keywords?: string | null;
          no_index?: boolean;
          og_image_url?: string | null;
          path: string;
          title?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string;
          id?: string;
          keywords?: string | null;
          no_index?: boolean;
          og_image_url?: string | null;
          path?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      services: {
        Row: {
          capabilities: string[];
          created_at: string;
          description: string;
          icon: string | null;
          id: string;
          image_url: string | null;
          short_description: string;
          slug: string;
          sort_order: number;
          status: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at: string;
        };
        Insert: {
          capabilities?: string[];
          created_at?: string;
          description?: string;
          icon?: string | null;
          id?: string;
          image_url?: string | null;
          short_description?: string;
          slug: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at?: string;
        };
        Update: {
          capabilities?: string[];
          created_at?: string;
          description?: string;
          icon?: string | null;
          id?: string;
          image_url?: string | null;
          short_description?: string;
          slug?: string;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          key: string;
          updated_at: string;
          value: Json;
        };
        Insert: {
          key: string;
          updated_at?: string;
          value?: Json;
        };
        Update: {
          key?: string;
          updated_at?: string;
          value?: Json;
        };
        Relationships: [];
      };
      testimonials: {
        Row: {
          avatar_url: string | null;
          company: string | null;
          created_at: string;
          id: string;
          name: string;
          quote: string;
          role: string | null;
          sort_order: number;
          status: Database["public"]["Enums"]["content_status"];
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          company?: string | null;
          created_at?: string;
          id?: string;
          name: string;
          quote: string;
          role?: string | null;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          company?: string | null;
          created_at?: string;
          id?: string;
          name?: string;
          quote?: string;
          role?: string | null;
          sort_order?: number;
          status?: Database["public"]["Enums"]["content_status"];
          updated_at?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      can_manage_content: { Args: { _user_id: string }; Returns: boolean };
      can_manage_hr: { Args: { _user_id: string }; Returns: boolean };
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][];
          _user_id: string;
        };
        Returns: boolean;
      };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      is_admin: { Args: { _user_id: string }; Returns: boolean };
      is_staff: { Args: { _user_id: string }; Returns: boolean };
      get_users_with_roles: {
        Args: Record<PropertyKey, never>;
        Returns: {
          user_id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
          last_sign_in_at: string | null;
          email_confirmed_at: string | null;
          role: Database["public"]["Enums"]["app_role"] | null;
          role_assigned_at: string | null;
        }[];
      };
      update_user_profile: {
        Args: { _user_id: string; _full_name?: string; _avatar_url?: string };
        Returns: Json;
      };
      update_user_role: {
        Args: { _user_id: string; _new_role: string };
        Returns: Json;
      };
    };
    Enums: {
      app_role: "super_admin" | "admin" | "editor" | "hr" | "marketing";
      applicant_stage: "new" | "screening" | "interview" | "offer" | "hired" | "rejected";
      contact_status: "new" | "in_progress" | "resolved" | "spam";
      content_status: "draft" | "published" | "archived";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["super_admin", "admin", "editor", "hr", "marketing"],
      applicant_stage: ["new", "screening", "interview", "offer", "hired", "rejected"],
      contact_status: ["new", "in_progress", "resolved", "spam"],
      content_status: ["draft", "published", "archived"],
    },
  },
} as const;
