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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_prompts: {
        Row: {
          created_at: string
          descripcion: string | null
          id: string
          key: string
          model: string
          system_prompt: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          descripcion?: string | null
          id?: string
          key: string
          model?: string
          system_prompt: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          id?: string
          key?: string
          model?: string
          system_prompt?: string
          updated_at?: string
        }
        Relationships: []
      }
      approvals: {
        Row: {
          accion: string
          autor_id: string | null
          autor_nombre: string | null
          comentario: string | null
          created_at: string
          deliverable_id: string
          id: string
        }
        Insert: {
          accion: string
          autor_id?: string | null
          autor_nombre?: string | null
          comentario?: string | null
          created_at?: string
          deliverable_id: string
          id?: string
        }
        Update: {
          accion?: string
          autor_id?: string | null
          autor_nombre?: string | null
          comentario?: string | null
          created_at?: string
          deliverable_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "approvals_deliverable_id_fkey"
            columns: ["deliverable_id"]
            isOneToOne: false
            referencedRelation: "deliverables"
            referencedColumns: ["id"]
          },
        ]
      }
      deliverable_templates: {
        Row: {
          bloques: Json
          created_at: string
          descripcion: string | null
          id: string
          nombre: string
          tipo: string
          updated_at: string
        }
        Insert: {
          bloques?: Json
          created_at?: string
          descripcion?: string | null
          id?: string
          nombre: string
          tipo: string
          updated_at?: string
        }
        Update: {
          bloques?: Json
          created_at?: string
          descripcion?: string | null
          id?: string
          nombre?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: []
      }
      deliverables: {
        Row: {
          aprobado_por: string | null
          bloques: Json
          creado_por: string | null
          created_at: string
          estado: Database["public"]["Enums"]["deliverable_status"]
          event_ids: string[]
          fecha_evento_fin: string | null
          fecha_evento_inicio: string | null
          id: string
          nombre: string
          regiones: string[]
          sectores: string[]
          tipo: Database["public"]["Enums"]["deliverable_type"]
          ultima_edicion: string
          updated_at: string
        }
        Insert: {
          aprobado_por?: string | null
          bloques?: Json
          creado_por?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["deliverable_status"]
          event_ids?: string[]
          fecha_evento_fin?: string | null
          fecha_evento_inicio?: string | null
          id?: string
          nombre: string
          regiones?: string[]
          sectores?: string[]
          tipo: Database["public"]["Enums"]["deliverable_type"]
          ultima_edicion?: string
          updated_at?: string
        }
        Update: {
          aprobado_por?: string | null
          bloques?: Json
          creado_por?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["deliverable_status"]
          event_ids?: string[]
          fecha_evento_fin?: string | null
          fecha_evento_inicio?: string | null
          id?: string
          nombre?: string
          regiones?: string[]
          sectores?: string[]
          tipo?: Database["public"]["Enums"]["deliverable_type"]
          ultima_edicion?: string
          updated_at?: string
        }
        Relationships: []
      }
      deliveries: {
        Row: {
          asunto: string | null
          deliverable_id: string
          email: string
          error: string | null
          estado: string
          fecha: string
          id: string
          message_id: string | null
          subscriber_id: string | null
        }
        Insert: {
          asunto?: string | null
          deliverable_id: string
          email: string
          error?: string | null
          estado?: string
          fecha?: string
          id?: string
          message_id?: string | null
          subscriber_id?: string | null
        }
        Update: {
          asunto?: string | null
          deliverable_id?: string
          email?: string
          error?: string | null
          estado?: string
          fecha?: string
          id?: string
          message_id?: string | null
          subscriber_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_deliverable_id_fkey"
            columns: ["deliverable_id"]
            isOneToOne: false
            referencedRelation: "deliverables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          analisis: Json
          corredores: string[]
          created_at: string
          estado: string
          fecha_deteccion: string
          fecha_evento: string
          fuentes: Json
          id: string
          impacto_transversal: string | null
          prioridad: Database["public"]["Enums"]["priority_level"]
          raw_news_id: string | null
          region: string | null
          resumen: string | null
          sectores_expuestos: string[]
          tipo_evento: string | null
          titulo: string
          updated_at: string
          zonas: string[]
        }
        Insert: {
          analisis?: Json
          corredores?: string[]
          created_at?: string
          estado?: string
          fecha_deteccion?: string
          fecha_evento?: string
          fuentes?: Json
          id?: string
          impacto_transversal?: string | null
          prioridad: Database["public"]["Enums"]["priority_level"]
          raw_news_id?: string | null
          region?: string | null
          resumen?: string | null
          sectores_expuestos?: string[]
          tipo_evento?: string | null
          titulo: string
          updated_at?: string
          zonas?: string[]
        }
        Update: {
          analisis?: Json
          corredores?: string[]
          created_at?: string
          estado?: string
          fecha_deteccion?: string
          fecha_evento?: string
          fuentes?: Json
          id?: string
          impacto_transversal?: string | null
          prioridad?: Database["public"]["Enums"]["priority_level"]
          raw_news_id?: string | null
          region?: string | null
          resumen?: string | null
          sectores_expuestos?: string[]
          tipo_evento?: string | null
          titulo?: string
          updated_at?: string
          zonas?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "events_raw_news_id_fkey"
            columns: ["raw_news_id"]
            isOneToOne: false
            referencedRelation: "raw_news"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          cargo: string | null
          created_at: string
          email: string | null
          empresa: string | null
          id: string
          nombre: string | null
          updated_at: string
        }
        Insert: {
          cargo?: string | null
          created_at?: string
          email?: string | null
          empresa?: string | null
          id: string
          nombre?: string | null
          updated_at?: string
        }
        Update: {
          cargo?: string | null
          created_at?: string
          email?: string | null
          empresa?: string | null
          id?: string
          nombre?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      raw_news: {
        Row: {
          created_at: string
          estado: Database["public"]["Enums"]["raw_news_status"]
          hash: string
          id: string
          motivo_descartado: string | null
          publicado_en: string | null
          raw_content: string | null
          source_id: string | null
          titulo: string
          updated_at: string
          url: string | null
        }
        Insert: {
          created_at?: string
          estado?: Database["public"]["Enums"]["raw_news_status"]
          hash: string
          id?: string
          motivo_descartado?: string | null
          publicado_en?: string | null
          raw_content?: string | null
          source_id?: string | null
          titulo: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          created_at?: string
          estado?: Database["public"]["Enums"]["raw_news_status"]
          hash?: string
          id?: string
          motivo_descartado?: string | null
          publicado_en?: string | null
          raw_content?: string | null
          source_id?: string | null
          titulo?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "raw_news_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      sources: {
        Row: {
          activa: boolean
          cobertura: string[]
          created_at: string
          frecuencia_min: number
          id: string
          metodo: Database["public"]["Enums"]["source_method"]
          nombre: string
          regla_activacion: Database["public"]["Enums"]["priority_level"][]
          tipo: string
          ultima_lectura: string | null
          updated_at: string
          url: string
        }
        Insert: {
          activa?: boolean
          cobertura?: string[]
          created_at?: string
          frecuencia_min?: number
          id?: string
          metodo?: Database["public"]["Enums"]["source_method"]
          nombre: string
          regla_activacion?: Database["public"]["Enums"]["priority_level"][]
          tipo: string
          ultima_lectura?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          activa?: boolean
          cobertura?: string[]
          created_at?: string
          frecuencia_min?: number
          id?: string
          metodo?: Database["public"]["Enums"]["source_method"]
          nombre?: string
          regla_activacion?: Database["public"]["Enums"]["priority_level"][]
          tipo?: string
          ultima_lectura?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      subscribers: {
        Row: {
          activo: boolean
          cargo: string | null
          celular: string | null
          created_at: string
          email: string
          empresa: string | null
          id: string
          nombre: string
          regiones: string[]
          sectores: string[]
          updated_at: string
          zona: string | null
        }
        Insert: {
          activo?: boolean
          cargo?: string | null
          celular?: string | null
          created_at?: string
          email: string
          empresa?: string | null
          id?: string
          nombre: string
          regiones?: string[]
          sectores?: string[]
          updated_at?: string
          zona?: string | null
        }
        Update: {
          activo?: boolean
          cargo?: string | null
          celular?: string | null
          created_at?: string
          email?: string
          empresa?: string | null
          id?: string
          nombre?: string
          regiones?: string[]
          sectores?: string[]
          updated_at?: string
          zona?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
    }
    Enums: {
      app_role: "admin" | "gerencia" | "suscriptor"
      deliverable_status:
        | "en_edicion"
        | "en_revision"
        | "cambios_solicitados"
        | "aprobado"
        | "enviado"
        | "archivado"
      deliverable_type: "alerta" | "radar" | "semanal" | "mensual"
      priority_level: "P1" | "P2" | "P3" | "P4"
      raw_news_status:
        | "pendiente_clasificacion"
        | "clasificado"
        | "descartado"
        | "error"
      source_method: "rss" | "scrape" | "manual"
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
      app_role: ["admin", "gerencia", "suscriptor"],
      deliverable_status: [
        "en_edicion",
        "en_revision",
        "cambios_solicitados",
        "aprobado",
        "enviado",
        "archivado",
      ],
      deliverable_type: ["alerta", "radar", "semanal", "mensual"],
      priority_level: ["P1", "P2", "P3", "P4"],
      raw_news_status: [
        "pendiente_clasificacion",
        "clasificado",
        "descartado",
        "error",
      ],
      source_method: ["rss", "scrape", "manual"],
    },
  },
} as const
