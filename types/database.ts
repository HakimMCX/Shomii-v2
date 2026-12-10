/**
 * Database types for the Shomii Supabase schema.
 *
 * Kept in the same shape as `supabase gen types typescript` output, so you can
 * replace this file with generated types at any time:
 *   npx supabase gen types typescript --project-id <ref> > types/database.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Timestamps = { created_at: string; updated_at: string };

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "12";
  };
  public: {
    Tables: {
      profiles: {
        Row: { id: string; full_name: string | null; role: "admin" | "user" } & Timestamps;
        Insert: {
          id: string;
          full_name?: string | null;
          role?: "admin" | "user";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          role?: "admin" | "user";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          image_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          name: string;
          slug: string;
          short_description: string | null;
          description: string | null;
          price: number | null;
          original_price: number | null;
          currency: string;
          category_id: string | null;
          main_image: string | null;
          images: Json;
          merchant_name: string | null;
          affiliate_url: string | null;
          affiliate_status: "active" | "inactive";
          pros: Json;
          cons: Json;
          specifications: Json;
          recommendation: string | null;
          is_featured: boolean;
          status: "draft" | "published";
          published_at: string | null;
          click_count: number;
        } & Timestamps;
        Insert: {
          id?: string;
          name: string;
          slug: string;
          short_description?: string | null;
          description?: string | null;
          price?: number | null;
          original_price?: number | null;
          currency?: string;
          category_id?: string | null;
          main_image?: string | null;
          images?: Json;
          merchant_name?: string | null;
          affiliate_url?: string | null;
          affiliate_status?: "active" | "inactive";
          pros?: Json;
          cons?: Json;
          specifications?: Json;
          recommendation?: string | null;
          is_featured?: boolean;
          status?: "draft" | "published";
          published_at?: string | null;
          click_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          short_description?: string | null;
          description?: string | null;
          price?: number | null;
          original_price?: number | null;
          currency?: string;
          category_id?: string | null;
          main_image?: string | null;
          images?: Json;
          merchant_name?: string | null;
          affiliate_url?: string | null;
          affiliate_status?: "active" | "inactive";
          pros?: Json;
          cons?: Json;
          specifications?: Json;
          recommendation?: string | null;
          is_featured?: boolean;
          status?: "draft" | "published";
          published_at?: string | null;
          click_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      collections: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string | null;
          cover_image: string | null;
          status: "draft" | "published";
          is_featured: boolean;
        } & Timestamps;
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description?: string | null;
          cover_image?: string | null;
          status?: "draft" | "published";
          is_featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          cover_image?: string | null;
          status?: "draft" | "published";
          is_featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      collection_products: {
        Row: {
          id: string;
          collection_id: string;
          product_id: string;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          collection_id: string;
          product_id: string;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          collection_id?: string;
          product_id?: string;
          display_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "collection_products_collection_id_fkey";
            columns: ["collection_id"];
            isOneToOne: false;
            referencedRelation: "collections";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collection_products_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_clicks: {
        Row: {
          id: number;
          product_id: string;
          clicked_at: string;
          referrer: string | null;
          device_type: "mobile" | "tablet" | "desktop" | "unknown" | null;
        };
        Insert: {
          id?: never;
          product_id: string;
          clicked_at?: string;
          referrer?: string | null;
          device_type?: "mobile" | "tablet" | "desktop" | "unknown" | null;
        };
        Update: {
          id?: never;
          product_id?: string;
          clicked_at?: string;
          referrer?: string | null;
          device_type?: "mobile" | "tablet" | "desktop" | "unknown" | null;
        };
        Relationships: [
          {
            foreignKeyName: "product_clicks_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      site_settings: {
        Row: {
          id: number;
          site_name: string;
          tagline: string | null;
          logo_url: string | null;
          contact_email: string | null;
          updated_at: string;
        };
        Insert: {
          id?: number;
          site_name?: string;
          tagline?: string | null;
          logo_url?: string | null;
          contact_email?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: number;
          site_name?: string;
          tagline?: string | null;
          logo_url?: string | null;
          contact_email?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      contact_messages: {
        Row: {
          id: string;
          name: string;
          email: string;
          subject: string;
          message: string;
          status: "new" | "read" | "archived";
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          subject: string;
          message: string;
          status?: "new" | "read" | "archived";
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          subject?: string;
          message?: string;
          status?: "new" | "read" | "archived";
          created_at?: string;
        };
        Relationships: [];
      };
      newsletter_subscribers: {
        Row: { id: string; email: string; created_at: string };
        Insert: { id?: string; email: string; created_at?: string };
        Update: { id?: string; email?: string; created_at?: string };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_admin: { Args: never; Returns: boolean };
      set_collection_products: {
        Args: { p_collection_id: string; p_product_ids: string[] };
        Returns: undefined;
      };
      click_summary: {
        Args: never;
        Returns: { total: number; today: number; this_week: number; this_month: number }[];
      };
      click_trend: {
        Args: { p_unit: string; p_points: number };
        Returns: { bucket: string; clicks: number }[];
      };
      clicks_by_device: {
        Args: { p_since?: string | null };
        Returns: { device_type: string; clicks: number }[];
      };
      clicks_by_category: {
        Args: { p_since?: string | null };
        Returns: { category_id: string | null; category_name: string; clicks: number }[];
      };
      top_clicked_products: {
        Args: { p_since?: string | null; p_limit?: number };
        Returns: {
          product_id: string;
          name: string;
          slug: string;
          main_image: string | null;
          merchant_name: string | null;
          affiliate_status: string;
          clicks: number;
        }[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicSchema = Database["public"];
export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"];
