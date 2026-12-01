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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      academic_year_transitions: {
        Row: {
          created_at: string
          from_year: string
          graduated_count: number
          id: string
          performed_by: string | null
          promoted_count: number
          teacher_assignments_copied: number
          teacher_students_mapped: number
          to_year: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_year: string
          graduated_count?: number
          id?: string
          performed_by?: string | null
          promoted_count?: number
          teacher_assignments_copied?: number
          teacher_students_mapped?: number
          to_year: string
        }
        Update: {
          created_at?: string
          from_year?: string
          graduated_count?: number
          id?: string
          performed_by?: string | null
          promoted_count?: number
          teacher_assignments_copied?: number
          teacher_students_mapped?: number
          to_year?: string
        }
        Relationships: []
      }
      academic_years: {
        Row: {
          created_at: string
          end_date: string | null
          id: string
          is_current: boolean
          start_date: string | null
          year_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date?: string | null
          id?: string
          is_current?: boolean
          start_date?: string | null
          year_name: string
        }
        Update: {
          created_at?: string
          end_date?: string | null
          id?: string
          is_current?: boolean
          start_date?: string | null
          year_name?: string
        }
        Relationships: []
      }
      accountant_credentials: {
        Row: {
          created_at: string
          full_name: string
          id: string
          password_hash: string
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name: string
          id?: string
          password_hash: string
          username: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          password_hash?: string
          username?: string
        }
        Relationships: []
      }
      admin_credentials: {
        Row: {
          created_at: string | null
          id: string
          password_hash: string
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          password_hash: string
          username: string
        }
        Update: {
          created_at?: string | null
          id?: string
          password_hash?: string
          username?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          academic_year: string | null
          content: string
          created_at: string
          created_by: string
          expires_at: string | null
          id: string
          is_active: boolean
          link_url: string | null
          media_name: string | null
          media_type: string | null
          media_url: string | null
          target_class: string | null
          title: string
          updated_at: string
          visibility_type: string | null
        }
        ComputedFields: never
        Insert: {
          academic_year?: string | null
          content: string
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          link_url?: string | null
          media_name?: string | null
          media_type?: string | null
          media_url?: string | null
          target_class?: string | null
          title: string
          updated_at?: string
          visibility_type?: string | null
        }
        Update: {
          academic_year?: string | null
          content?: string
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          link_url?: string | null
          media_name?: string | null
          media_type?: string | null
          media_url?: string | null
          target_class?: string | null
          title?: string
          updated_at?: string
          visibility_type?: string | null
        }
        Relationships: []
      }
      bulk_sms_campaigns: {
        Row: {
          balance_after: number | null
          created_at: string
          created_by: string | null
          created_by_role: string | null
          failed_count: number
          id: string
          message: string
          sent_count: number
          source: string
          title: string | null
          total_recipients: number
        }
        ComputedFields: never
        Insert: {
          balance_after?: number | null
          created_at?: string
          created_by?: string | null
          created_by_role?: string | null
          failed_count?: number
          id?: string
          message: string
          sent_count?: number
          source?: string
          title?: string | null
          total_recipients?: number
        }
        Update: {
          balance_after?: number | null
          created_at?: string
          created_by?: string | null
          created_by_role?: string | null
          failed_count?: number
          id?: string
          message?: string
          sent_count?: number
          source?: string
          title?: string | null
          total_recipients?: number
        }
        Relationships: []
      }
      bulk_sms_recipients: {
        Row: {
          beem_request_id: string | null
          campaign_id: string
          created_at: string
          delivery_checked_at: string | null
          delivery_status: string | null
          error: string | null
          id: string
          name: string | null
          phone: string
          raw_phone: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          beem_request_id?: string | null
          campaign_id: string
          created_at?: string
          delivery_checked_at?: string | null
          delivery_status?: string | null
          error?: string | null
          id?: string
          name?: string | null
          phone: string
          raw_phone?: string | null
          status?: string
        }
        Update: {
          beem_request_id?: string | null
          campaign_id?: string
          created_at?: string
          delivery_checked_at?: string | null
          delivery_status?: string | null
          error?: string | null
          id?: string
          name?: string | null
          phone?: string
          raw_phone?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "bulk_sms_recipients_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "bulk_sms_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      dorm_allocation_history: {
        Row: {
          academic_year: string
          action: string
          created_at: string
          from_bed: string | null
          from_dormitory: string | null
          from_room: number | null
          id: string
          performed_by: string | null
          reason: string | null
          student_id: string
          to_bed: string | null
          to_dormitory: string | null
          to_room: number | null
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          action: string
          created_at?: string
          from_bed?: string | null
          from_dormitory?: string | null
          from_room?: number | null
          id?: string
          performed_by?: string | null
          reason?: string | null
          student_id: string
          to_bed?: string | null
          to_dormitory?: string | null
          to_room?: number | null
        }
        Update: {
          academic_year?: string
          action?: string
          created_at?: string
          from_bed?: string | null
          from_dormitory?: string | null
          from_room?: number | null
          id?: string
          performed_by?: string | null
          reason?: string | null
          student_id?: string
          to_bed?: string | null
          to_dormitory?: string | null
          to_room?: number | null
        }
        Relationships: []
      }
      dorm_assignments: {
        Row: {
          academic_year: string
          allocated_at: string
          assigned_by: string | null
          bed_id: string
          created_at: string
          dormitory_id: string
          id: string
          notes: string | null
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year?: string
          allocated_at?: string
          assigned_by?: string | null
          bed_id: string
          created_at?: string
          dormitory_id: string
          id?: string
          notes?: string | null
          student_id: string
          updated_at?: string
        }
        Update: {
          academic_year?: string
          allocated_at?: string
          assigned_by?: string | null
          bed_id?: string
          created_at?: string
          dormitory_id?: string
          id?: string
          notes?: string | null
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dorm_assignments_bed_id_fkey"
            columns: ["bed_id"]
            isOneToOne: false
            referencedRelation: "dorm_beds"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dorm_assignments_dormitory_id_fkey"
            columns: ["dormitory_id"]
            isOneToOne: false
            referencedRelation: "dormitories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dorm_assignments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      dorm_beds: {
        Row: {
          bed_code: string | null
          bed_number: number
          bed_position: string
          bunk_number: number | null
          created_at: string
          dormitory_id: string
          id: string
          partition: string | null
          room_number: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          bed_code?: string | null
          bed_number: number
          bed_position?: string
          bunk_number?: number | null
          created_at?: string
          dormitory_id: string
          id?: string
          partition?: string | null
          room_number?: number | null
          status?: string
        }
        Update: {
          bed_code?: string | null
          bed_number?: number
          bed_position?: string
          bunk_number?: number | null
          created_at?: string
          dormitory_id?: string
          id?: string
          partition?: string | null
          room_number?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "dorm_beds_dormitory_id_fkey"
            columns: ["dormitory_id"]
            isOneToOne: false
            referencedRelation: "dormitories"
            referencedColumns: ["id"]
          },
        ]
      }
      dorm_waiting_list: {
        Row: {
          academic_year: string
          added_by: string | null
          created_at: string
          id: string
          priority: number
          reason: string | null
          status: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          added_by?: string | null
          created_at?: string
          id?: string
          priority?: number
          reason?: string | null
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          academic_year?: string
          added_by?: string | null
          created_at?: string
          id?: string
          priority?: number
          reason?: string | null
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dorm_waiting_list_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      dormitories: {
        Row: {
          bed_type: string
          beds_per_room: number
          capacity: number
          code: string | null
          created_at: string
          gender: string
          id: string
          is_active: boolean
          name: string
          notes: string | null
          partitions_enabled: boolean
          room_count: number
          section: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bed_type?: string
          beds_per_room?: number
          capacity?: number
          code?: string | null
          created_at?: string
          gender?: string
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          partitions_enabled?: boolean
          room_count?: number
          section?: string
          updated_at?: string
        }
        Update: {
          bed_type?: string
          beds_per_room?: number
          capacity?: number
          code?: string | null
          created_at?: string
          gender?: string
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          partitions_enabled?: boolean
          room_count?: number
          section?: string
          updated_at?: string
        }
        Relationships: []
      }
      family_group_installments: {
        Row: {
          academic_year: string
          amount: number
          created_at: string
          due_date: string
          family_group_id: string
          id: string
          installment_number: number
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          amount?: number
          created_at?: string
          due_date: string
          family_group_id: string
          id?: string
          installment_number: number
        }
        Update: {
          academic_year?: string
          amount?: number
          created_at?: string
          due_date?: string
          family_group_id?: string
          id?: string
          installment_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "family_group_installments_family_group_id_fkey"
            columns: ["family_group_id"]
            isOneToOne: false
            referencedRelation: "family_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      family_group_members: {
        Row: {
          academic_year: string
          created_at: string
          family_group_id: string
          id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          academic_year?: string
          created_at?: string
          family_group_id: string
          id?: string
          student_id: string
        }
        Update: {
          academic_year?: string
          created_at?: string
          family_group_id?: string
          id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_group_members_family_group_id_fkey"
            columns: ["family_group_id"]
            isOneToOne: false
            referencedRelation: "family_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_group_members_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      family_groups: {
        Row: {
          academic_year: string
          created_at: string
          id: string
          notes: string | null
          parent_name: string
          parent_phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          created_at?: string
          id?: string
          notes?: string | null
          parent_name: string
          parent_phone?: string | null
          updated_at?: string
        }
        Update: {
          academic_year?: string
          created_at?: string
          id?: string
          notes?: string | null
          parent_name?: string
          parent_phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      fee_installments: {
        Row: {
          academic_year: string
          amount: number
          boarding_type: string
          class: string
          created_at: string
          due_date: string
          id: string
          installment_number: number
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          amount?: number
          boarding_type?: string
          class: string
          created_at?: string
          due_date: string
          id?: string
          installment_number: number
        }
        Update: {
          academic_year?: string
          amount?: number
          boarding_type?: string
          class?: string
          created_at?: string
          due_date?: string
          id?: string
          installment_number?: number
        }
        Relationships: []
      }
      fee_payments: {
        Row: {
          academic_year: string
          amount: number
          created_at: string
          id: string
          notes: string | null
          payment_date: string
          payment_method: string | null
          receipt_number: string | null
          recorded_by: string | null
          student_id: string
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          amount: number
          created_at?: string
          id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string | null
          receipt_number?: string | null
          recorded_by?: string | null
          student_id: string
          term: string
          updated_at?: string
        }
        Update: {
          academic_year?: string
          amount?: number
          created_at?: string
          id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string | null
          receipt_number?: string | null
          recorded_by?: string | null
          student_id?: string
          term?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fee_payments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_structure: {
        Row: {
          academic_year: string
          boarding_fee: number | null
          boarding_type: string | null
          class: string
          created_at: string
          id: string
          other_fees: number | null
          term: string
          total_fee: number
          tuition_fee: number
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          boarding_fee?: number | null
          boarding_type?: string | null
          class: string
          created_at?: string
          id?: string
          other_fees?: number | null
          term: string
          total_fee?: number
          tuition_fee?: number
        }
        Update: {
          academic_year?: string
          boarding_fee?: number | null
          boarding_type?: string | null
          class?: string
          created_at?: string
          id?: string
          other_fees?: number | null
          term?: string
          total_fee?: number
          tuition_fee?: number
        }
        Relationships: []
      }
      feedback: {
        Row: {
          created_at: string
          id: string
          message: string
          parent_id: string
          recipient_type: string
          status: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          parent_id: string
          recipient_type?: string
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          parent_id?: string
          recipient_type?: string
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      head_of_school_credentials: {
        Row: {
          created_at: string
          department: Database["public"]["Enums"]["school_section"]
          full_name: string
          id: string
          password_hash: string
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department: Database["public"]["Enums"]["school_section"]
          full_name: string
          id?: string
          password_hash: string
          username: string
        }
        Update: {
          created_at?: string
          department?: Database["public"]["Enums"]["school_section"]
          full_name?: string
          id?: string
          password_hash?: string
          username?: string
        }
        Relationships: []
      }
      marks: {
        Row: {
          academic_year: string
          class: string
          created_at: string
          exam: number
          grade: string
          id: string
          stream: string | null
          student_id: string
          subject_id: string
          teacher_id: string | null
          term: string
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          class: string
          created_at?: string
          exam?: number
          grade?: string
          id?: string
          stream?: string | null
          student_id: string
          subject_id: string
          teacher_id?: string | null
          term: string
          total?: number
          updated_at?: string
        }
        Update: {
          academic_year?: string
          class?: string
          created_at?: string
          exam?: number
          grade?: string
          id?: string
          stream?: string | null
          student_id?: string
          subject_id?: string
          teacher_id?: string | null
          term?: string
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marks_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marks_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marks_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marks_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      marks_entry_windows: {
        Row: {
          academic_year: string
          class: string
          closed_at: string | null
          created_at: string
          exam_date: string | null
          id: string
          is_open: boolean
          notes: string | null
          opened_at: string | null
          opened_by: string | null
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          class: string
          closed_at?: string | null
          created_at?: string
          exam_date?: string | null
          id?: string
          is_open?: boolean
          notes?: string | null
          opened_at?: string | null
          opened_by?: string | null
          term: string
          updated_at?: string
        }
        Update: {
          academic_year?: string
          class?: string
          closed_at?: string | null
          created_at?: string
          exam_date?: string | null
          id?: string
          is_open?: boolean
          notes?: string | null
          opened_at?: string | null
          opened_by?: string | null
          term?: string
          updated_at?: string
        }
        Relationships: []
      }
      marks_unlock_requests: {
        Row: {
          academic_year: string
          admin_note: string | null
          class: string
          created_at: string
          current_marks: number | null
          id: string
          reason: string | null
          status: string
          stream: string | null
          student_id: string | null
          student_name: string | null
          subject_id: string
          subject_name: string
          teacher_id: string
          teacher_name: string
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          admin_note?: string | null
          class: string
          created_at?: string
          current_marks?: number | null
          id?: string
          reason?: string | null
          status?: string
          stream?: string | null
          student_id?: string | null
          student_name?: string | null
          subject_id: string
          subject_name: string
          teacher_id: string
          teacher_name: string
          term: string
          updated_at?: string
        }
        Update: {
          academic_year?: string
          admin_note?: string | null
          class?: string
          created_at?: string
          current_marks?: number | null
          id?: string
          reason?: string | null
          status?: string
          stream?: string | null
          student_id?: string | null
          student_name?: string | null
          subject_id?: string
          subject_name?: string
          teacher_id?: string
          teacher_name?: string
          term?: string
          updated_at?: string
        }
        Relationships: []
      }
      parent_login_events: {
        Row: {
          class: string
          created_at: string
          id: string
          logged_in_at: string
          month_key: string
          parent_id: string | null
          parent_name: string | null
          roll_number: string | null
          stream: string | null
          student_id: string | null
          student_name: string
        }
        ComputedFields: never
        Insert: {
          class: string
          created_at?: string
          id?: string
          logged_in_at?: string
          month_key: string
          parent_id?: string | null
          parent_name?: string | null
          roll_number?: string | null
          stream?: string | null
          student_id?: string | null
          student_name: string
        }
        Update: {
          class?: string
          created_at?: string
          id?: string
          logged_in_at?: string
          month_key?: string
          parent_id?: string | null
          parent_name?: string | null
          roll_number?: string | null
          stream?: string | null
          student_id?: string | null
          student_name?: string
        }
        Relationships: []
      }
      parent_progress_demo_accounts: {
        Row: {
          academic_year: string
          created_at: string
          marks: NonNullable<Json>
          password_hash: string
          releases: NonNullable<Json>
          student_id: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          created_at?: string
          marks: NonNullable<Json>
          password_hash: string
          releases: NonNullable<Json>
          student_id: string
        }
        Update: {
          academic_year?: string
          created_at?: string
          marks?: NonNullable<Json>
          password_hash?: string
          releases?: NonNullable<Json>
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "parent_progress_demo_accounts_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      parents: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          phone?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name: string
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          last_used_at: string
          p256dh: string
          user_agent: string | null
          user_identifier: string | null
          user_role: string | null
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          last_used_at?: string
          p256dh: string
          user_agent?: string | null
          user_identifier?: string | null
          user_role?: string | null
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_used_at?: string
          p256dh?: string
          user_agent?: string | null
          user_identifier?: string | null
          user_role?: string | null
        }
        Relationships: []
      }
      result_release_statuses: {
        Row: {
          academic_year: string
          approved_at: string | null
          approved_by: string | null
          approved_by_admin: boolean
          class_name: string
          created_at: string
          id: string
          is_complete: boolean
          notes: string | null
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          approved_at?: string | null
          approved_by?: string | null
          approved_by_admin?: boolean
          class_name: string
          created_at?: string
          id?: string
          is_complete?: boolean
          notes?: string | null
          term: string
          updated_at?: string
        }
        Update: {
          academic_year?: string
          approved_at?: string | null
          approved_by?: string | null
          approved_by_admin?: boolean
          class_name?: string
          created_at?: string
          id?: string
          is_complete?: boolean
          notes?: string | null
          term?: string
          updated_at?: string
        }
        Relationships: []
      }
      secretary_credentials: {
        Row: {
          created_at: string | null
          full_name: string
          id: string
          password_hash: string
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          full_name: string
          id?: string
          password_hash: string
          username: string
        }
        Update: {
          created_at?: string | null
          full_name?: string
          id?: string
          password_hash?: string
          username?: string
        }
        Relationships: []
      }
      sms_notifications_log: {
        Row: {
          beem_request_id: string | null
          created_at: string
          error: string | null
          id: string
          message: string
          notification_type: string
          recipient_phone: string
          reference_key: string
          status: string
        }
        ComputedFields: never
        Insert: {
          beem_request_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          message: string
          notification_type: string
          recipient_phone: string
          reference_key: string
          status?: string
        }
        Update: {
          beem_request_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          message?: string
          notification_type?: string
          recipient_phone?: string
          reference_key?: string
          status?: string
        }
        Relationships: []
      }
      sms_topups: {
        Row: {
          amount: number
          callback_payload: Json | null
          created_at: string
          created_by: string | null
          created_by_role: string | null
          id: string
          msisdn: string | null
          paid_at: string | null
          reference: string
          secure_token: string | null
          status: string
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          callback_payload?: Json | null
          created_at?: string
          created_by?: string | null
          created_by_role?: string | null
          id?: string
          msisdn?: string | null
          paid_at?: string | null
          reference: string
          secure_token?: string | null
          status?: string
          transaction_id: string
        }
        Update: {
          amount?: number
          callback_payload?: Json | null
          created_at?: string
          created_by?: string | null
          created_by_role?: string | null
          id?: string
          msisdn?: string | null
          paid_at?: string | null
          reference?: string
          secure_token?: string | null
          status?: string
          transaction_id?: string
        }
        Relationships: []
      }
      sso_used_jtis: {
        Row: {
          expires_at: string
          jti: string
          used_at: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          jti: string
          used_at?: string
        }
        Update: {
          expires_at?: string
          jti?: string
          used_at?: string
        }
        Relationships: []
      }
      student_custom_installments: {
        Row: {
          academic_year: string
          amount: number
          created_at: string
          due_date: string
          id: string
          installment_number: number
          notes: string | null
          student_id: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          amount?: number
          created_at?: string
          due_date: string
          id?: string
          installment_number: number
          notes?: string | null
          student_id: string
        }
        Update: {
          academic_year?: string
          amount?: number
          created_at?: string
          due_date?: string
          id?: string
          installment_number?: number
          notes?: string | null
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_custom_installments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_debt_history: {
        Row: {
          academic_year: string
          amount_paid: number
          cleared_at: string | null
          cleared_by: string | null
          created_at: string
          id: string
          is_cleared: boolean
          notes: string | null
          original_amount: number
          outstanding_balance: number
          student_id: string
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          amount_paid?: number
          cleared_at?: string | null
          cleared_by?: string | null
          created_at?: string
          id?: string
          is_cleared?: boolean
          notes?: string | null
          original_amount?: number
          outstanding_balance?: number
          student_id: string
          term: string
          updated_at?: string
        }
        Update: {
          academic_year?: string
          amount_paid?: number
          cleared_at?: string | null
          cleared_by?: string | null
          created_at?: string
          id?: string
          is_cleared?: boolean
          notes?: string | null
          original_amount?: number
          outstanding_balance?: number
          student_id?: string
          term?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_debt_history_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          admission_date: string
          avatar_url: string | null
          boarding_type: string | null
          class: string
          created_at: string
          custom_fee: number | null
          date_of_birth: string | null
          discount_notes: string | null
          external_id: string | null
          full_name: string
          gender: string | null
          graduated_at: string | null
          graduated_year: string | null
          id: string
          is_graduated: boolean
          parent_id: string | null
          parent_name: string | null
          parent_phone: string | null
          roll_number: string
          source: string
          stream: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admission_date?: string
          avatar_url?: string | null
          boarding_type?: string | null
          class: string
          created_at?: string
          custom_fee?: number | null
          date_of_birth?: string | null
          discount_notes?: string | null
          external_id?: string | null
          full_name: string
          gender?: string | null
          graduated_at?: string | null
          graduated_year?: string | null
          id?: string
          is_graduated?: boolean
          parent_id?: string | null
          parent_name?: string | null
          parent_phone?: string | null
          roll_number: string
          source?: string
          stream?: string | null
          updated_at?: string
        }
        Update: {
          admission_date?: string
          avatar_url?: string | null
          boarding_type?: string | null
          class?: string
          created_at?: string
          custom_fee?: number | null
          date_of_birth?: string | null
          discount_notes?: string | null
          external_id?: string | null
          full_name?: string
          gender?: string | null
          graduated_at?: string | null
          graduated_year?: string | null
          id?: string
          is_graduated?: boolean
          parent_id?: string | null
          parent_name?: string | null
          parent_phone?: string | null
          roll_number?: string
          source?: string
          stream?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_parent"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "parents"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          code: string
          created_at: string
          id: string
          max_marks: number
          name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          max_marks?: number
          name: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          max_marks?: number
          name?: string
        }
        Relationships: []
      }
      system_alerts: {
        Row: {
          alert_type: string
          created_at: string
          id: string
          is_read: boolean
          message: string
          metadata: Json | null
          severity: string
          target_roles: string[]
          title: string
        }
        ComputedFields: never
        Insert: {
          alert_type: string
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          metadata?: Json | null
          severity?: string
          target_roles?: string[]
          title: string
        }
        Update: {
          alert_type?: string
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          metadata?: Json | null
          severity?: string
          target_roles?: string[]
          title?: string
        }
        Relationships: []
      }
      teacher_assignments: {
        Row: {
          academic_year: string
          class: string
          created_at: string
          id: string
          stream: string | null
          subject_id: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          academic_year?: string
          class: string
          created_at?: string
          id?: string
          stream?: string | null
          subject_id: string
          teacher_id: string
        }
        Update: {
          academic_year?: string
          class?: string
          created_at?: string
          id?: string
          stream?: string | null
          subject_id?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_assignments_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_assignments_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_assignments_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_class_students: {
        Row: {
          academic_year: string
          class: string
          created_at: string
          id: string
          stream: string | null
          student_id: string
          subject_id: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          academic_year?: string
          class: string
          created_at?: string
          id?: string
          stream?: string | null
          student_id: string
          subject_id: string
          teacher_id: string
        }
        Update: {
          academic_year?: string
          class?: string
          created_at?: string
          id?: string
          stream?: string | null
          student_id?: string
          subject_id?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_class_students_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_class_students_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_class_students_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_class_students_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teachers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      teachers: {
        Row: {
          classes: string[]
          created_at: string
          email: string
          full_name: string
          id: string
          password_hash: string | null
          subjects: string[]
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          classes?: string[]
          created_at?: string
          email: string
          full_name: string
          id?: string
          password_hash?: string | null
          subjects?: string[]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          classes?: string[]
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          password_hash?: string | null
          subjects?: string[]
          updated_at?: string
          user_id?: string | null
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
        ComputedFields: never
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
      voice_campaigns: {
        Row: {
          audio_mime: string | null
          audio_path: string | null
          balance_after: number | null
          created_at: string
          created_by: string | null
          created_by_role: string | null
          failed_count: number
          id: string
          seconds_used: number
          sent_count: number
          source: string
          title: string | null
          total_recipients: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audio_mime?: string | null
          audio_path?: string | null
          balance_after?: number | null
          created_at?: string
          created_by?: string | null
          created_by_role?: string | null
          failed_count?: number
          id?: string
          seconds_used?: number
          sent_count?: number
          source?: string
          title?: string | null
          total_recipients?: number
          updated_at?: string
        }
        Update: {
          audio_mime?: string | null
          audio_path?: string | null
          balance_after?: number | null
          created_at?: string
          created_by?: string | null
          created_by_role?: string | null
          failed_count?: number
          id?: string
          seconds_used?: number
          sent_count?: number
          source?: string
          title?: string | null
          total_recipients?: number
          updated_at?: string
        }
        Relationships: []
      }
      voice_credit_ledger: {
        Row: {
          campaign_id: string | null
          created_at: string
          created_by: string | null
          id: string
          reason: string
          reference: string | null
          seconds_delta: number
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          reason: string
          reference?: string | null
          seconds_delta: number
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          reason?: string
          reference?: string | null
          seconds_delta?: number
        }
        Relationships: [
          {
            foreignKeyName: "voice_credit_ledger_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "voice_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      voice_recipients: {
        Row: {
          campaign_id: string
          created_at: string
          delivery_checked_at: string | null
          delivery_status: string | null
          duration_seconds: number | null
          error: string | null
          id: string
          name: string | null
          phone: string
          provider_call_id: string | null
          raw_phone: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          delivery_checked_at?: string | null
          delivery_status?: string | null
          duration_seconds?: number | null
          error?: string | null
          id?: string
          name?: string | null
          phone: string
          provider_call_id?: string | null
          raw_phone?: string | null
          status?: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          delivery_checked_at?: string | null
          delivery_status?: string | null
          duration_seconds?: number | null
          error?: string | null
          id?: string
          name?: string | null
          phone?: string
          provider_call_id?: string | null
          raw_phone?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "voice_recipients_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "voice_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_approver_access: {
        Row: {
          id: number
          token: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          token?: string
        }
        Update: {
          id?: number
          token?: string
        }
        Relationships: []
      }
      wa_credit_balances: {
        Row: {
          balance: number
          updated_at: string
          user_id: string
          user_name: string | null
          user_role: string | null
        }
        ComputedFields: never
        Insert: {
          balance?: number
          updated_at?: string
          user_id: string
          user_name?: string | null
          user_role?: string | null
        }
        Update: {
          balance?: number
          updated_at?: string
          user_id?: string
          user_name?: string | null
          user_role?: string | null
        }
        Relationships: []
      }
      wa_credit_purchases: {
        Row: {
          amount_tzs: number
          created_at: string
          credits: number
          decided_at: string | null
          id: string
          status: string
          user_id: string
          user_name: string | null
          user_role: string | null
        }
        ComputedFields: never
        Insert: {
          amount_tzs?: number
          created_at?: string
          credits?: number
          decided_at?: string | null
          id?: string
          status?: string
          user_id: string
          user_name?: string | null
          user_role?: string | null
        }
        Update: {
          amount_tzs?: number
          created_at?: string
          credits?: number
          decided_at?: string | null
          id?: string
          status?: string
          user_id?: string
          user_name?: string | null
          user_role?: string | null
        }
        Relationships: []
      }
      wa_credit_usage: {
        Row: {
          created_at: string
          credits: number
          id: string
          numbers: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits: number
          id?: string
          numbers: number
          user_id: string
        }
        Update: {
          created_at?: string
          credits?: number
          id?: string
          numbers?: number
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      accountant_credentials_public: {
        Row: {
          created_at: string | null
          full_name: string | null
          id: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          username?: string | null
        }
        Update: {
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          username?: string | null
        }
        Relationships: []
      }
      admin_credentials_public: {
        Row: {
          created_at: string | null
          id: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          username?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          username?: string | null
        }
        Relationships: []
      }
      head_of_school_credentials_public: {
        Row: {
          created_at: string | null
          department: Database["public"]["Enums"]["school_section"] | null
          full_name: string | null
          id: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          department?: Database["public"]["Enums"]["school_section"] | null
          full_name?: string | null
          id?: string | null
          username?: string | null
        }
        Update: {
          created_at?: string | null
          department?: Database["public"]["Enums"]["school_section"] | null
          full_name?: string | null
          id?: string | null
          username?: string | null
        }
        Relationships: []
      }
      secretary_credentials_public: {
        Row: {
          created_at: string | null
          full_name: string | null
          id: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          username?: string | null
        }
        Update: {
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          username?: string | null
        }
        Relationships: []
      }
      teachers_public: {
        Row: {
          classes: string[] | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string | null
          subjects: string[] | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          classes?: string[] | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string | null
          subjects?: string[] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          classes?: string[] | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string | null
          subjects?: string[] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      normalize_marks_streams: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      recalc_dorm_rooms: { Args: { _dormitory_id: string }; Returns: undefined }
      student_section: { Args: { _class: string }; Returns: string }
      wa_approve_purchase: { Args: { _id: string }; Returns: boolean }
      wa_consume_credits: {
        Args: { _numbers: number; _user_id: string }
        Returns: number
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "teacher"
        | "parent"
        | "secretary"
        | "accountant"
        | "head_nursery"
        | "head_primary"
        | "head_secondary"
      school_section: "nursery" | "primary" | "secondary"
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
      app_role: [
        "admin",
        "teacher",
        "parent",
        "secretary",
        "accountant",
        "head_nursery",
        "head_primary",
        "head_secondary",
      ],
      school_section: ["nursery", "primary", "secondary"],
    },
  },
} as const
