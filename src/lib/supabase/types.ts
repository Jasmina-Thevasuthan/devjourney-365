export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: { extensions?: Json; operationName?: string; query?: string; variables?: Json };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      assignment_submissions: {
        Row: {
          created_at: string;
          day_number: number;
          demo_url: string | null;
          feedback: string | null;
          github_url: string | null;
          graded_at: string | null;
          id: string;
          score: number | null;
          screenshot_paths: NonNullable<Json>;
          status: string;
          submission_notes: string | null;
          submitted_at: string | null;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day_number: number;
          demo_url?: string | null;
          feedback?: string | null;
          github_url?: string | null;
          graded_at?: string | null;
          id?: string;
          score?: number | null;
          screenshot_paths?: NonNullable<Json>;
          status?: string;
          submission_notes?: string | null;
          submitted_at?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          day_number?: number;
          demo_url?: string | null;
          feedback?: string | null;
          github_url?: string | null;
          graded_at?: string | null;
          id?: string;
          score?: number | null;
          screenshot_paths?: NonNullable<Json>;
          status?: string;
          submission_notes?: string | null;
          submitted_at?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "assignment_submissions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      curriculum_days: {
        Row: {
          assignment_description: string;
          assignment_title: string;
          completion_criteria: NonNullable<Json>;
          concepts: NonNullable<Json>;
          created_at: string;
          day_number: number;
          day_type: string;
          deliverable: string;
          difficulty: string;
          estimated_minutes: number;
          exercises: NonNullable<Json>;
          objectives: NonNullable<Json>;
          phase_number: number;
          prerequisites: NonNullable<Json>;
          resources: NonNullable<Json>;
          self_assessment_questions: NonNullable<Json>;
          subtopic: string | null;
          tasks: NonNullable<Json>;
          topic: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          assignment_description: string;
          assignment_title: string;
          completion_criteria?: NonNullable<Json>;
          concepts?: NonNullable<Json>;
          created_at?: string;
          day_number: number;
          day_type: string;
          deliverable: string;
          difficulty: string;
          estimated_minutes: number;
          exercises?: NonNullable<Json>;
          objectives?: NonNullable<Json>;
          phase_number: number;
          prerequisites?: NonNullable<Json>;
          resources?: NonNullable<Json>;
          self_assessment_questions?: NonNullable<Json>;
          subtopic?: string | null;
          tasks?: NonNullable<Json>;
          topic: string;
          updated_at?: string;
        };
        Update: {
          assignment_description?: string;
          assignment_title?: string;
          completion_criteria?: NonNullable<Json>;
          concepts?: NonNullable<Json>;
          created_at?: string;
          day_number?: number;
          day_type?: string;
          deliverable?: string;
          difficulty?: string;
          estimated_minutes?: number;
          exercises?: NonNullable<Json>;
          objectives?: NonNullable<Json>;
          phase_number?: number;
          prerequisites?: NonNullable<Json>;
          resources?: NonNullable<Json>;
          self_assessment_questions?: NonNullable<Json>;
          subtopic?: string | null;
          tasks?: NonNullable<Json>;
          topic?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      daily_progress: {
        Row: {
          actual_minutes: number;
          blockers: string | null;
          completed_at: string | null;
          completed_exercise_indices: NonNullable<Json>;
          completed_task_indices: NonNullable<Json>;
          confidence_rating: number | null;
          created_at: string;
          day_number: number;
          github_url: string | null;
          id: string;
          notes: string | null;
          screenshot_paths: NonNullable<Json>;
          status: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          actual_minutes?: number;
          blockers?: string | null;
          completed_at?: string | null;
          completed_exercise_indices?: NonNullable<Json>;
          completed_task_indices?: NonNullable<Json>;
          confidence_rating?: number | null;
          created_at?: string;
          day_number: number;
          github_url?: string | null;
          id?: string;
          notes?: string | null;
          screenshot_paths?: NonNullable<Json>;
          status?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          actual_minutes?: number;
          blockers?: string | null;
          completed_at?: string | null;
          completed_exercise_indices?: NonNullable<Json>;
          completed_task_indices?: NonNullable<Json>;
          confidence_rating?: number | null;
          created_at?: string;
          day_number?: number;
          github_url?: string | null;
          id?: string;
          notes?: string | null;
          screenshot_paths?: NonNullable<Json>;
          status?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "daily_progress_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      github_repos: {
        Row: {
          branch: string | null;
          commit_url: string | null;
          created_at: string;
          deployment_url: string | null;
          description: string | null;
          id: string;
          linked_project_id: string | null;
          pr_url: string | null;
          readme_complete: boolean;
          repo_name: string;
          repo_url: string | null;
          screenshot_paths: NonNullable<Json>;
          status: string;
          tests_complete: boolean;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          branch?: string | null;
          commit_url?: string | null;
          created_at?: string;
          deployment_url?: string | null;
          description?: string | null;
          id?: string;
          linked_project_id?: string | null;
          pr_url?: string | null;
          readme_complete?: boolean;
          repo_name: string;
          repo_url?: string | null;
          screenshot_paths?: NonNullable<Json>;
          status?: string;
          tests_complete?: boolean;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          branch?: string | null;
          commit_url?: string | null;
          created_at?: string;
          deployment_url?: string | null;
          description?: string | null;
          id?: string;
          linked_project_id?: string | null;
          pr_url?: string | null;
          readme_complete?: boolean;
          repo_name?: string;
          repo_url?: string | null;
          screenshot_paths?: NonNullable<Json>;
          status?: string;
          tests_complete?: boolean;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "github_repos_linked_project_id_fkey";
            columns: ["linked_project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "github_repos_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      learning_journal: {
        Row: {
          ai_assistance: string | null;
          challenges: string | null;
          confidence_score: number | null;
          created_at: string;
          day_number: number;
          id: string;
          independent_work: string | null;
          key_concepts: string | null;
          mistakes: string | null;
          notes: string | null;
          solutions: string | null;
          tomorrow_plan: string | null;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          ai_assistance?: string | null;
          challenges?: string | null;
          confidence_score?: number | null;
          created_at?: string;
          day_number: number;
          id?: string;
          independent_work?: string | null;
          key_concepts?: string | null;
          mistakes?: string | null;
          notes?: string | null;
          solutions?: string | null;
          tomorrow_plan?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          ai_assistance?: string | null;
          challenges?: string | null;
          confidence_score?: number | null;
          created_at?: string;
          day_number?: number;
          id?: string;
          independent_work?: string | null;
          key_concepts?: string | null;
          mistakes?: string | null;
          notes?: string | null;
          solutions?: string | null;
          tomorrow_plan?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "learning_journal_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      learning_sessions: {
        Row: {
          created_at: string;
          day_number: number;
          ended_at: string | null;
          id: string;
          started_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day_number: number;
          ended_at?: string | null;
          id?: string;
          started_at: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          day_number?: number;
          ended_at?: string | null;
          id?: string;
          started_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "learning_sessions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      linkedin_posts: {
        Row: {
          created_at: string;
          draft_content: string | null;
          engagement_notes: string | null;
          id: string;
          image_paths: NonNullable<Json>;
          published_at: string | null;
          published_url: string | null;
          status: string;
          updated_at: string;
          user_id: string;
          week_number: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          draft_content?: string | null;
          engagement_notes?: string | null;
          id?: string;
          image_paths?: NonNullable<Json>;
          published_at?: string | null;
          published_url?: string | null;
          status?: string;
          updated_at?: string;
          user_id: string;
          week_number: number;
        };
        Update: {
          created_at?: string;
          draft_content?: string | null;
          engagement_notes?: string | null;
          id?: string;
          image_paths?: NonNullable<Json>;
          published_at?: string | null;
          published_url?: string | null;
          status?: string;
          updated_at?: string;
          user_id?: string;
          week_number?: number;
        };
        Relationships: [
          {
            foreignKeyName: "linkedin_posts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          daily_target_minutes: number;
          display_name: string;
          id: string;
          start_date: string;
          theme: string;
          timezone: string;
          updated_at: string;
          weekly_target_minutes: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          daily_target_minutes?: number;
          display_name?: string;
          id: string;
          start_date?: string;
          theme?: string;
          timezone?: string;
          updated_at?: string;
          weekly_target_minutes?: number;
        };
        Update: {
          created_at?: string;
          daily_target_minutes?: number;
          display_name?: string;
          id?: string;
          start_date?: string;
          theme?: string;
          timezone?: string;
          updated_at?: string;
          weekly_target_minutes?: number;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          created_at: string;
          demo_url: string | null;
          description: string | null;
          features: NonNullable<Json>;
          github_url: string | null;
          id: string;
          linked_day_number: number | null;
          milestones: NonNullable<Json>;
          problem_statement: string | null;
          requirements: NonNullable<Json>;
          screenshot_paths: NonNullable<Json>;
          start_date: string | null;
          status: string;
          target_completion_date: string | null;
          target_users: string | null;
          tasks: NonNullable<Json>;
          tech_stack: NonNullable<Json>;
          title: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          demo_url?: string | null;
          description?: string | null;
          features?: NonNullable<Json>;
          github_url?: string | null;
          id?: string;
          linked_day_number?: number | null;
          milestones?: NonNullable<Json>;
          problem_statement?: string | null;
          requirements?: NonNullable<Json>;
          screenshot_paths?: NonNullable<Json>;
          start_date?: string | null;
          status?: string;
          target_completion_date?: string | null;
          target_users?: string | null;
          tasks?: NonNullable<Json>;
          tech_stack?: NonNullable<Json>;
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          demo_url?: string | null;
          description?: string | null;
          features?: NonNullable<Json>;
          github_url?: string | null;
          id?: string;
          linked_day_number?: number | null;
          milestones?: NonNullable<Json>;
          problem_statement?: string | null;
          requirements?: NonNullable<Json>;
          screenshot_paths?: NonNullable<Json>;
          start_date?: string | null;
          status?: string;
          target_completion_date?: string | null;
          target_users?: string | null;
          tasks?: NonNullable<Json>;
          tech_stack?: NonNullable<Json>;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      skill_progress: {
        Row: {
          created_at: string;
          evidence_note: string | null;
          id: string;
          level: string;
          skill_key: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          evidence_note?: string | null;
          id?: string;
          level?: string;
          skill_key: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          evidence_note?: string | null;
          id?: string;
          level?: string;
          skill_key?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "skill_progress_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      weekly_reviews: {
        Row: {
          ai_helped_with: string | null;
          built: string | null;
          copied_without_understanding: string | null;
          created_at: string;
          difficult: string | null;
          id: string;
          learned: string | null;
          locked: boolean;
          locked_at: string | null;
          next_week_goals: string | null;
          solved_independently: string | null;
          to_revise: string | null;
          updated_at: string;
          user_id: string;
          week_number: number;
        };
        ComputedFields: never;
        Insert: {
          ai_helped_with?: string | null;
          built?: string | null;
          copied_without_understanding?: string | null;
          created_at?: string;
          difficult?: string | null;
          id?: string;
          learned?: string | null;
          locked?: boolean;
          locked_at?: string | null;
          next_week_goals?: string | null;
          solved_independently?: string | null;
          to_revise?: string | null;
          updated_at?: string;
          user_id: string;
          week_number: number;
        };
        Update: {
          ai_helped_with?: string | null;
          built?: string | null;
          copied_without_understanding?: string | null;
          created_at?: string;
          difficult?: string | null;
          id?: string;
          learned?: string | null;
          locked?: boolean;
          locked_at?: string | null;
          next_week_goals?: string | null;
          solved_independently?: string | null;
          to_revise?: string | null;
          updated_at?: string;
          user_id?: string;
          week_number?: number;
        };
        Relationships: [
          {
            foreignKeyName: "weekly_reviews_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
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
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;
