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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          body: string
          created_at: string
          id: string
          is_active: boolean
          link_url: string
          published_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          is_active?: boolean
          link_url?: string
          published_at?: string
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_active?: boolean
          link_url?: string
          published_at?: string
          title?: string
        }
        Relationships: []
      }
      appointment_requests: {
        Row: {
          consent: boolean
          created_at: string
          department_name: string
          doctor_name: string
          email: string | null
          id: string
          patient_name: string
          phone: string
          preferred_date: string | null
          preferred_time: string
          staff_notes: string
          status: string
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          created_at?: string
          department_name?: string
          doctor_name?: string
          email?: string | null
          id?: string
          patient_name: string
          phone: string
          preferred_date?: string | null
          preferred_time?: string
          staff_notes?: string
          status?: string
        }
        Update: {
          consent?: boolean
          created_at?: string
          department_name?: string
          doctor_name?: string
          email?: string | null
          id?: string
          patient_name?: string
          phone?: string
          preferred_date?: string | null
          preferred_time?: string
          staff_notes?: string
          status?: string
        }
        Relationships: []
      }
      articles: {
        Row: {
          author_name: string
          author_role: string
          body: string
          category: string
          created_at: string
          excerpt: string
          id: string
          image_url: string
          is_published: boolean
          published_at: string
          seo_description: string
          seo_title: string
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string
          author_role?: string
          body?: string
          category?: string
          created_at?: string
          excerpt?: string
          id?: string
          image_url?: string
          is_published?: boolean
          published_at?: string
          seo_description?: string
          seo_title?: string
          slug: string
          title: string
        }
        Update: {
          author_name?: string
          author_role?: string
          body?: string
          category?: string
          created_at?: string
          excerpt?: string
          id?: string
          image_url?: string
          is_published?: boolean
          published_at?: string
          seo_description?: string
          seo_title?: string
          slug?: string
          title?: string
        }
        Relationships: []
      }
      checkup_packages: {
        Row: {
          audience: string
          created_at: string
          id: string
          includes: string[]
          is_active: boolean
          name: string
          price_label: string
          slug: string
          sort_order: number
          summary: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          created_at?: string
          id?: string
          includes?: string[]
          is_active?: boolean
          name: string
          price_label?: string
          slug: string
          sort_order?: number
          summary?: string
        }
        Update: {
          audience?: string
          created_at?: string
          id?: string
          includes?: string[]
          is_active?: boolean
          name?: string
          price_label?: string
          slug?: string
          sort_order?: number
          summary?: string
        }
        Relationships: []
      }
      departments: {
        Row: {
          conditions: string[]
          created_at: string
          description: string
          id: string
          image_url: string
          name: string
          seo_description: string
          seo_title: string
          services: string[]
          slug: string
          sort_order: number
          summary: string
          tagline: string
        }
        ComputedFields: never
        Insert: {
          conditions?: string[]
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          name: string
          seo_description?: string
          seo_title?: string
          services?: string[]
          slug: string
          sort_order?: number
          summary?: string
          tagline?: string
        }
        Update: {
          conditions?: string[]
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          name?: string
          seo_description?: string
          seo_title?: string
          services?: string[]
          slug?: string
          sort_order?: number
          summary?: string
          tagline?: string
        }
        Relationships: []
      }
      doctors: {
        Row: {
          availability: string
          bio: string
          created_at: string
          department_id: string | null
          designation: string
          id: string
          image_url: string
          is_active: boolean
          is_demo: boolean
          languages: string[]
          name: string
          qualifications: string
          slug: string
          sort_order: number
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          availability?: string
          bio?: string
          created_at?: string
          department_id?: string | null
          designation?: string
          id?: string
          image_url?: string
          is_active?: boolean
          is_demo?: boolean
          languages?: string[]
          name: string
          qualifications?: string
          slug: string
          sort_order?: number
          years_experience?: number | null
        }
        Update: {
          availability?: string
          bio?: string
          created_at?: string
          department_id?: string | null
          designation?: string
          id?: string
          image_url?: string
          is_active?: boolean
          is_demo?: boolean
          languages?: string[]
          name?: string
          qualifications?: string
          slug?: string
          sort_order?: number
          years_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "doctors_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          about_image_url: string
          address: string
          city: string
          email_general: string
          hero_eyebrow: string
          hero_headline: string
          hero_poster_url: string
          hero_subtext: string
          hero_video_mobile_url: string
          hero_video_url: string
          hospital_name: string
          id: number
          map_query: string
          opd_timings: string
          phone_appointments: string
          phone_emergency: string
          phone_general: string
          seo_description: string
          seo_title: string
          short_name: string
          show_demo_notice: boolean
          social_facebook: string
          social_instagram: string
          social_linkedin: string
          social_youtube: string
          updated_at: string
          whatsapp_number: string
        }
        ComputedFields: never
        Insert: {
          about_image_url?: string
          address: string
          city: string
          email_general: string
          hero_eyebrow: string
          hero_headline: string
          hero_poster_url?: string
          hero_subtext: string
          hero_video_mobile_url?: string
          hero_video_url?: string
          hospital_name: string
          id?: number
          map_query: string
          opd_timings: string
          phone_appointments: string
          phone_emergency: string
          phone_general: string
          seo_description: string
          seo_title: string
          short_name: string
          show_demo_notice?: boolean
          social_facebook?: string
          social_instagram?: string
          social_linkedin?: string
          social_youtube?: string
          updated_at?: string
          whatsapp_number?: string
        }
        Update: {
          about_image_url?: string
          address?: string
          city?: string
          email_general?: string
          hero_eyebrow?: string
          hero_headline?: string
          hero_poster_url?: string
          hero_subtext?: string
          hero_video_mobile_url?: string
          hero_video_url?: string
          hospital_name?: string
          id?: number
          map_query?: string
          opd_timings?: string
          phone_appointments?: string
          phone_emergency?: string
          phone_general?: string
          seo_description?: string
          seo_title?: string
          short_name?: string
          show_demo_notice?: boolean
          social_facebook?: string
          social_instagram?: string
          social_linkedin?: string
          social_youtube?: string
          updated_at?: string
          whatsapp_number?: string
        }
        Relationships: []
      }
      staff_invites: {
        Row: {
          created_at: string
          email: string
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          created_at?: string
          email?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      stats: {
        Row: {
          created_at: string
          id: string
          is_verified: boolean
          label: string
          sort_order: number
          suffix: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_verified?: boolean
          label: string
          sort_order?: number
          suffix?: string
          value?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_verified?: boolean
          label?: string
          sort_order?: number
          suffix?: string
          value?: number
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          attribution: string
          context: string
          created_at: string
          id: string
          is_demo: boolean
          is_published: boolean
          quote: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          attribution?: string
          context?: string
          created_at?: string
          id?: string
          is_demo?: boolean
          is_published?: boolean
          quote: string
          sort_order?: number
        }
        Update: {
          attribution?: string
          context?: string
          created_at?: string
          id?: string
          is_demo?: boolean
          is_published?: boolean
          quote?: string
          sort_order?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          email: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_content_editor: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_front_desk: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "editor" | "front_desk"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "editor", "front_desk"],
    },
  },
} as const
