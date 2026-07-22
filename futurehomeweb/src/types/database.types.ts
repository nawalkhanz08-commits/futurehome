export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          phone: string | null
          bio: string | null
          role: 'buyer' | 'agent' | 'admin'
          is_verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          phone?: string | null
          bio?: string | null
          role?: 'buyer' | 'agent' | 'admin'
          is_verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          phone?: string | null
          bio?: string | null
          role?: 'buyer' | 'agent' | 'admin'
          is_verified?: boolean
          updated_at?: string
        }
      }
      properties: {
        Row: {
          id: string
          agent_id: string
          title: string
          description: string
          price: number
          property_type: string
          status: 'active' | 'pending' | 'sold' | 'withdrawn'
          bedrooms: number
          bathrooms: number
          area_sqft: number
          address: string
          city: string
          state: string
          zip_code: string
          latitude: number | null
          longitude: number | null
          year_built: number | null
          parking_spaces: number
          features: string[]
          views_count: number
          cover_image_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          agent_id: string
          title: string
          description: string
          price: number
          property_type: string
          status?: 'active' | 'pending' | 'sold' | 'withdrawn'
          bedrooms: number
          bathrooms: number
          area_sqft: number
          address: string
          city: string
          state: string
          zip_code: string
          latitude?: number | null
          longitude?: number | null
          year_built?: number | null
          parking_spaces?: number
          features?: string[]
          views_count?: number
          cover_image_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          title?: string
          description?: string
          price?: number
          property_type?: string
          status?: 'active' | 'pending' | 'sold' | 'withdrawn'
          bedrooms?: number
          bathrooms?: number
          area_sqft?: number
          address?: string
          city?: string
          state?: string
          zip_code?: string
          latitude?: number | null
          longitude?: number | null
          year_built?: number | null
          parking_spaces?: number
          features?: string[]
          views_count?: number
          cover_image_url?: string | null
          updated_at?: string
        }
      }
      property_images: {
        Row: {
          id: string
          property_id: string
          url: string
          storage_path: string
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          property_id: string
          url: string
          storage_path: string
          order_index?: number
          created_at?: string
        }
        Update: {
          order_index?: number
        }
      }
      favorites: {
        Row: {
          id: string
          user_id: string
          property_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          property_id: string
          created_at?: string
        }
        Update: Record<string, never>
      }
      inquiries: {
        Row: {
          id: string
          buyer_id: string
          property_id: string
          agent_id: string
          message: string
          status: 'new' | 'read' | 'replied' | 'closed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          buyer_id: string
          property_id: string
          agent_id: string
          message: string
          status?: 'new' | 'read' | 'replied' | 'closed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: 'new' | 'read' | 'replied' | 'closed'
          updated_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          title: string
          message: string
          type: 'inquiry' | 'system' | 'update'
          is_read: boolean
          data: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          message: string
          type?: 'inquiry' | 'system' | 'update'
          is_read?: boolean
          data?: Json | null
          created_at?: string
        }
        Update: {
          is_read?: boolean
        }
      }
      products: {
        Row: {
          id: string
          title: string
          description: string
          price: number
          cost_price: number | null
          category: string
          category_id: string | null
          brand: string
          brand_id: string | null
          sku: string | null
          is_available: boolean
          image_url: string | null
          stock_quantity: number | null
          low_stock_threshold: number | null
          specifications: Json | null
          average_rating: number | null
          review_count: number | null
          created_at: string
          updated_at: string | null
        }
        Insert: {
          id?: string
          title: string
          description: string
          price: number
          cost_price?: number | null
          category: string
          category_id?: string | null
          brand: string
          brand_id?: string | null
          sku?: string | null
          is_available?: boolean
          image_url?: string | null
          stock_quantity?: number | null
          low_stock_threshold?: number | null
          specifications?: Json | null
          average_rating?: number | null
          review_count?: number | null
          created_at?: string
          updated_at?: string | null
        }
        Update: {
          id?: string
          title?: string
          description?: string
          price?: number
          cost_price?: number | null
          category?: string
          category_id?: string | null
          brand?: string
          brand_id?: string | null
          sku?: string | null
          is_available?: boolean
          image_url?: string | null
          stock_quantity?: number | null
          low_stock_threshold?: number | null
          specifications?: Json | null
          average_rating?: number | null
          review_count?: number | null
          updated_at?: string | null
        }
      }
      brands: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          logo_url: string | null
          website_url: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          logo_url?: string | null
          website_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          logo_url?: string | null
          website_url?: string | null
          is_active?: boolean
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          image_url: string | null
          parent_id: string | null
          sort_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          image_url?: string | null
          parent_id?: string | null
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          image_url?: string | null
          parent_id?: string | null
          sort_order?: number
          is_active?: boolean
          updated_at?: string
        }
      }
      roles: {
        Row: {
          id: string
          name: string
          description: string | null
          is_system: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          is_system?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          is_system?: boolean
        }
      }
      permissions: {
        Row: {
          id: string
          module: string
          action: string
          description: string | null
        }
        Insert: {
          id?: string
          module: string
          action: string
          description?: string | null
        }
        Update: {
          id?: string
          module?: string
          action?: string
          description?: string | null
        }
      }
      role_permissions: {
        Row: {
          role_id: string
          permission_id: string
        }
        Insert: {
          role_id: string
          permission_id: string
        }
        Update: Record<string, never>
      }
      user_roles: {
        Row: {
          user_id: string
          role_id: string
          assigned_at: string
          assigned_by: string | null
        }
        Insert: {
          user_id: string
          role_id: string
          assigned_at?: string
          assigned_by?: string | null
        }
        Update: Record<string, never>
      }
      coupons: {
        Row: {
          id: string
          code: string
          discount_type: 'percentage' | 'fixed'
          discount_value: number
          min_order_amount: number | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          code: string
          discount_type: 'percentage' | 'fixed'
          discount_value: number
          min_order_amount?: number | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          code?: string
          discount_type?: 'percentage' | 'fixed'
          discount_value?: number
          min_order_amount?: number | null
          is_active?: boolean
          created_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
          subtotal: number
          tax: number
          discount: number
          total: number
          shipping_address: Json
          payment_method: 'jazzcash' | 'easypaisa' | 'cod'
          payment_status: 'pending' | 'paid' | 'failed'
          coupon_code: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
          subtotal: number
          tax?: number
          discount?: number
          total: number
          shipping_address: Json
          payment_method: 'jazzcash' | 'easypaisa' | 'cod'
          payment_status?: 'pending' | 'paid' | 'failed'
          coupon_code?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
          subtotal?: number
          tax?: number
          discount?: number
          total?: number
          shipping_address?: Json
          payment_method?: 'jazzcash' | 'easypaisa' | 'cod'
          payment_status?: 'pending' | 'paid' | 'failed'
          coupon_code?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          quantity: number
          price_at_time: number
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          quantity: number
          price_at_time: number
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string
          quantity?: number
          price_at_time?: number
          created_at?: string
        }
      }
      product_images: {
        Row: {
          id: string
          product_id: string
          url: string
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          url: string
          order_index?: number
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          url?: string
          order_index?: number
          created_at?: string
        }
      }
      product_reviews: {
        Row: {
          id: string
          product_id: string
          user_id: string
          rating: number
          title: string | null
          comment: string | null
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          user_id: string
          rating: number
          title?: string | null
          comment?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          user_id?: string
          rating?: number
          title?: string | null
          comment?: string | null
          created_at?: string
        }
      }
      product_favorites: {
        Row: {
          id: string
          user_id: string
          product_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          product_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          product_id?: string
          created_at?: string
        }
      }
    }
    Views: {
      admin_analytics: {
        Row: {
          total_users: number
          total_orders: number
          total_revenue: number
          active_products: number
          low_stock_count: number
          orders_last_30d: number
          revenue_last_30d: number
        }
      }
    }
    Functions: {
      is_admin: {
        Args: Record<string, never>
        Returns: boolean
      }
      has_permission: {
        Args: { p_module: string; p_action: string }
        Returns: boolean
      }
      get_monthly_revenue: {
        Args: { months_back?: number }
        Returns: { month_label: string; revenue: number; orders_count: number }[]
      }
      get_user_growth: {
        Args: { months_back?: number }
        Returns: { month_label: string; new_users: number }[]
      }
      place_order: {
        Args: {
          p_user_id: string
          p_subtotal: number
          p_tax: number
          p_discount: number
          p_total: number
          p_shipping_address: Json
          p_payment_method: string
          p_coupon_code: string
          p_items: Json
        }
        Returns: string
      }
    }
    Enums: {
      user_role: 'buyer' | 'agent' | 'admin'
      property_status: 'active' | 'pending' | 'sold' | 'withdrawn'
      inquiry_status: 'new' | 'read' | 'replied' | 'closed'
    }
  }
}
