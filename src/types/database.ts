
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "attendance": {
                  Row: {
                    "created_at": string,"date": string,"id": string,"marked_by": string | null,"status": Database["public"]['Enums']["attendance_status"],"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"date": string,"id"?: string,"marked_by"?: string | null,"status": Database["public"]['Enums']["attendance_status"],"student_id": string
                  }
                  Update: {
                    "created_at"?: string,"date"?: string,"id"?: string,"marked_by"?: string | null,"status"?: Database["public"]['Enums']["attendance_status"],"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "attendance_marked_by_fkey"
      columns: ["marked_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attendance_marked_by_fkey"
      columns: ["marked_by"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "attendance_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"classes": {
                  Row: {
                    "class_teacher_id": string | null,"created_at": string,"grade": number,"id": string,"name": string,"section": string,"timetable_image_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "class_teacher_id"?: string | null,"created_at"?: string,"grade": number,"id"?: string,"name": string,"section"?: string,"timetable_image_url"?: string | null
                  }
                  Update: {
                    "class_teacher_id"?: string | null,"created_at"?: string,"grade"?: number,"id"?: string,"name"?: string,"section"?: string,"timetable_image_url"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "classes_class_teacher_id_fkey"
      columns: ["class_teacher_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "classes_class_teacher_id_fkey"
      columns: ["class_teacher_id"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    }
                  ]
                },"events": {
                  Row: {
                    "created_at": string,"description": string,"end_date": string,"id": string,"start_date": string,"title": string,"type": Database["public"]['Enums']["event_type"]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string,"end_date": string,"id"?: string,"start_date": string,"title": string,"type"?: Database["public"]['Enums']["event_type"]
                  }
                  Update: {
                    "created_at"?: string,"description"?: string,"end_date"?: string,"id"?: string,"start_date"?: string,"title"?: string,"type"?: Database["public"]['Enums']["event_type"]
                  }
                  Relationships: [
                    
                  ]
                },"exams": {
                  Row: {
                    "class_id": string,"created_at": string,"exam_date": string | null,"id": string,"name": string,"published_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "class_id": string,"created_at"?: string,"exam_date"?: string | null,"id"?: string,"name": string,"published_at"?: string | null
                  }
                  Update: {
                    "class_id"?: string,"created_at"?: string,"exam_date"?: string | null,"id"?: string,"name"?: string,"published_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "exams_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    }
                  ]
                },"fee_items": {
                  Row: {
                    "academic_year": string,"amount": number,"class_id": string,"created_at": string,"due_date": string,"id": string,"student_id": string | null,"term": string,"type": Database["public"]['Enums']["fee_type"]
                  }
                  ComputedFields: never
                  Insert: {
                    "academic_year": string,"amount": number,"class_id": string,"created_at"?: string,"due_date": string,"id"?: string,"student_id"?: string | null,"term": string,"type"?: Database["public"]['Enums']["fee_type"]
                  }
                  Update: {
                    "academic_year"?: string,"amount"?: number,"class_id"?: string,"created_at"?: string,"due_date"?: string,"id"?: string,"student_id"?: string | null,"term"?: string,"type"?: Database["public"]['Enums']["fee_type"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "fee_items_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fee_items_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"fee_payment_claims": {
                  Row: {
                    "academic_year": string,"amount": number,"created_at": string,"id": string,"review_note": string | null,"reviewed_at": string | null,"reviewed_by": string | null,"status": Database["public"]['Enums']["claim_status"],"student_id": string,"submitted_by": string | null,"term": string,"utr": string
                  }
                  ComputedFields: never
                  Insert: {
                    "academic_year": string,"amount": number,"created_at"?: string,"id"?: string,"review_note"?: string | null,"reviewed_at"?: string | null,"reviewed_by"?: string | null,"status"?: Database["public"]['Enums']["claim_status"],"student_id": string,"submitted_by"?: string | null,"term": string,"utr": string
                  }
                  Update: {
                    "academic_year"?: string,"amount"?: number,"created_at"?: string,"id"?: string,"review_note"?: string | null,"reviewed_at"?: string | null,"reviewed_by"?: string | null,"status"?: Database["public"]['Enums']["claim_status"],"student_id"?: string,"submitted_by"?: string | null,"term"?: string,"utr"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fee_payment_claims_reviewed_by_fkey"
      columns: ["reviewed_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fee_payment_claims_reviewed_by_fkey"
      columns: ["reviewed_by"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fee_payment_claims_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fee_payment_claims_submitted_by_fkey"
      columns: ["submitted_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fee_payment_claims_submitted_by_fkey"
      columns: ["submitted_by"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    }
                  ]
                },"fee_payments": {
                  Row: {
                    "amount_paid": number,"created_at": string,"fee_item_id": string,"id": string,"mode": Database["public"]['Enums']["payment_mode"],"note": string | null,"paid_on": string,"receipt_no": string,"recorded_by": string | null,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_paid": number,"created_at"?: string,"fee_item_id": string,"id"?: string,"mode": Database["public"]['Enums']["payment_mode"],"note"?: string | null,"paid_on"?: string,"receipt_no"?: string,"recorded_by"?: string | null,"student_id": string
                  }
                  Update: {
                    "amount_paid"?: number,"created_at"?: string,"fee_item_id"?: string,"id"?: string,"mode"?: Database["public"]['Enums']["payment_mode"],"note"?: string | null,"paid_on"?: string,"receipt_no"?: string,"recorded_by"?: string | null,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fee_payments_fee_item_id_fkey"
      columns: ["fee_item_id"]
isOneToOne: false
      referencedRelation: "fee_items"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fee_payments_recorded_by_fkey"
      columns: ["recorded_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fee_payments_recorded_by_fkey"
      columns: ["recorded_by"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fee_payments_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"homework": {
                  Row: {
                    "attachment_url": string | null,"class_id": string,"created_at": string,"created_by": string | null,"details": string,"due_date": string,"id": string,"subject_id": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attachment_url"?: string | null,"class_id": string,"created_at"?: string,"created_by"?: string | null,"details"?: string,"due_date": string,"id"?: string,"subject_id": string,"title": string
                  }
                  Update: {
                    "attachment_url"?: string | null,"class_id"?: string,"created_at"?: string,"created_by"?: string | null,"details"?: string,"due_date"?: string,"id"?: string,"subject_id"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "homework_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "homework_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "homework_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "homework_subject_id_class_id_fkey"
      columns: ["subject_id","class_id"]
isOneToOne: false
      referencedRelation: "subjects"
      referencedColumns: ["id","class_id"]
    }
                  ]
                },"leave_cancellations": {
                  Row: {
                    "cancelled_by": string | null,"created_at": string,"date": string,"note": string,"request_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cancelled_by"?: string | null,"created_at"?: string,"date": string,"note"?: string,"request_id": string
                  }
                  Update: {
                    "cancelled_by"?: string | null,"created_at"?: string,"date"?: string,"note"?: string,"request_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "leave_cancellations_cancelled_by_fkey"
      columns: ["cancelled_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leave_cancellations_cancelled_by_fkey"
      columns: ["cancelled_by"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leave_cancellations_request_id_fkey"
      columns: ["request_id"]
isOneToOne: false
      referencedRelation: "leave_requests"
      referencedColumns: ["id"]
    }
                  ]
                },"leave_requests": {
                  Row: {
                    "created_at": string,"decided_at": string | null,"decided_by": string | null,"decision_note": string | null,"from_date": string,"id": string,"reason": string,"requested_by": string | null,"status": Database["public"]['Enums']["leave_status"],"student_id": string,"to_date": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"decided_at"?: string | null,"decided_by"?: string | null,"decision_note"?: string | null,"from_date": string,"id"?: string,"reason": string,"requested_by"?: string | null,"status"?: Database["public"]['Enums']["leave_status"],"student_id": string,"to_date": string
                  }
                  Update: {
                    "created_at"?: string,"decided_at"?: string | null,"decided_by"?: string | null,"decision_note"?: string | null,"from_date"?: string,"id"?: string,"reason"?: string,"requested_by"?: string | null,"status"?: Database["public"]['Enums']["leave_status"],"student_id"?: string,"to_date"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "leave_requests_decided_by_fkey"
      columns: ["decided_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leave_requests_decided_by_fkey"
      columns: ["decided_by"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leave_requests_requested_by_fkey"
      columns: ["requested_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leave_requests_requested_by_fkey"
      columns: ["requested_by"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "leave_requests_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"mark_submissions": {
                  Row: {
                    "decided_at": string | null,"decided_by": string | null,"decision_note": string | null,"exam_id": string,"status": Database["public"]['Enums']["marks_status"],"subject_id": string,"submitted_at": string,"submitted_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "decided_at"?: string | null,"decided_by"?: string | null,"decision_note"?: string | null,"exam_id": string,"status": Database["public"]['Enums']["marks_status"],"subject_id": string,"submitted_at"?: string,"submitted_by"?: string | null
                  }
                  Update: {
                    "decided_at"?: string | null,"decided_by"?: string | null,"decision_note"?: string | null,"exam_id"?: string,"status"?: Database["public"]['Enums']["marks_status"],"subject_id"?: string,"submitted_at"?: string,"submitted_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "mark_submissions_decided_by_fkey"
      columns: ["decided_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mark_submissions_decided_by_fkey"
      columns: ["decided_by"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mark_submissions_exam_id_fkey"
      columns: ["exam_id"]
isOneToOne: false
      referencedRelation: "exams"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mark_submissions_subject_id_fkey"
      columns: ["subject_id"]
isOneToOne: false
      referencedRelation: "subjects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mark_submissions_submitted_by_fkey"
      columns: ["submitted_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "mark_submissions_submitted_by_fkey"
      columns: ["submitted_by"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    }
                  ]
                },"marks": {
                  Row: {
                    "created_at": string,"entered_by": string | null,"exam_id": string,"grade": string | null,"id": string,"marks_obtained": number | null,"max_marks": number,"remarks": string | null,"student_id": string,"subject_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"entered_by"?: string | null,"exam_id": string,"grade"?: string | null,"id"?: string,"marks_obtained"?: number | null,"max_marks"?: number,"remarks"?: string | null,"student_id": string,"subject_id": string
                  }
                  Update: {
                    "created_at"?: string,"entered_by"?: string | null,"exam_id"?: string,"grade"?: string | null,"id"?: string,"marks_obtained"?: number | null,"max_marks"?: number,"remarks"?: string | null,"student_id"?: string,"subject_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "marks_entered_by_fkey"
      columns: ["entered_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "marks_entered_by_fkey"
      columns: ["entered_by"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "marks_exam_id_fkey"
      columns: ["exam_id"]
isOneToOne: false
      referencedRelation: "exams"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "marks_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "marks_subject_id_fkey"
      columns: ["subject_id"]
isOneToOne: false
      referencedRelation: "subjects"
      referencedColumns: ["id"]
    }
                  ]
                },"notices": {
                  Row: {
                    "attachment_url": string | null,"audience": Database["public"]['Enums']["notice_audience"],"body": string,"class_id": string | null,"created_at": string,"created_by": string | null,"id": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attachment_url"?: string | null,"audience"?: Database["public"]['Enums']["notice_audience"],"body"?: string,"class_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"title": string
                  }
                  Update: {
                    "attachment_url"?: string | null,"audience"?: Database["public"]['Enums']["notice_audience"],"body"?: string,"class_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notices_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notices_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notices_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    }
                  ]
                },"parent_students": {
                  Row: {
                    "parent_id": string,"relation": string,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "parent_id": string,"relation"?: string,"student_id": string
                  }
                  Update: {
                    "parent_id"?: string,"relation"?: string,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "parent_students_parent_id_fkey"
      columns: ["parent_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "parent_students_parent_id_fkey"
      columns: ["parent_id"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "parent_students_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"full_name": string,"id": string,"phone": string,"role": Database["public"]['Enums']["user_role"]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"full_name": string,"id": string,"phone": string,"role": Database["public"]['Enums']["user_role"]
                  }
                  Update: {
                    "created_at"?: string,"full_name"?: string,"id"?: string,"phone"?: string,"role"?: Database["public"]['Enums']["user_role"]
                  }
                  Relationships: [
                    
                  ]
                },"push_tokens": {
                  Row: {
                    "created_at": string,"id": string,"platform": string | null,"profile_id": string,"token": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"platform"?: string | null,"profile_id"?: string,"token": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"platform"?: string | null,"profile_id"?: string,"token"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "push_tokens_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "push_tokens_profile_id_fkey"
      columns: ["profile_id"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    }
                  ]
                },"report_cards": {
                  Row: {
                    "created_at": string,"exam_id": string,"id": string,"pdf_url": string,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"exam_id": string,"id"?: string,"pdf_url": string,"student_id": string
                  }
                  Update: {
                    "created_at"?: string,"exam_id"?: string,"id"?: string,"pdf_url"?: string,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "report_cards_exam_id_fkey"
      columns: ["exam_id"]
isOneToOne: false
      referencedRelation: "exams"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "report_cards_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "students"
      referencedColumns: ["id"]
    }
                  ]
                },"school": {
                  Row: {
                    "academic_year": string,"address": string | null,"created_at": string,"id": number,"logo_url": string | null,"name": string,"phone": string | null,"short_name": string,"upi_id": string | null,"upi_name": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "academic_year": string,"address"?: string | null,"created_at"?: string,"id"?: number,"logo_url"?: string | null,"name": string,"phone"?: string | null,"short_name": string,"upi_id"?: string | null,"upi_name"?: string | null
                  }
                  Update: {
                    "academic_year"?: string,"address"?: string | null,"created_at"?: string,"id"?: number,"logo_url"?: string | null,"name"?: string,"phone"?: string | null,"short_name"?: string,"upi_id"?: string | null,"upi_name"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"students": {
                  Row: {
                    "admission_no": string,"class_id": string,"created_at": string,"dob": string | null,"full_name": string,"id": string,"is_active": boolean,"photo_url": string | null,"roll_no": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "admission_no": string,"class_id": string,"created_at"?: string,"dob"?: string | null,"full_name": string,"id"?: string,"is_active"?: boolean,"photo_url"?: string | null,"roll_no"?: number | null
                  }
                  Update: {
                    "admission_no"?: string,"class_id"?: string,"created_at"?: string,"dob"?: string | null,"full_name"?: string,"id"?: string,"is_active"?: boolean,"photo_url"?: string | null,"roll_no"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "students_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    }
                  ]
                },"subjects": {
                  Row: {
                    "class_id": string,"created_at": string,"id": string,"name": string,"teacher_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "class_id": string,"created_at"?: string,"id"?: string,"name": string,"teacher_id"?: string | null
                  }
                  Update: {
                    "class_id"?: string,"created_at"?: string,"id"?: string,"name"?: string,"teacher_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "subjects_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "subjects_teacher_id_fkey"
      columns: ["teacher_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "subjects_teacher_id_fkey"
      columns: ["teacher_id"]
isOneToOne: false
      referencedRelation: "staff_names"
      referencedColumns: ["id"]
    }
                  ]
                },"timetables": {
                  Row: {
                    "class_id": string,"day_of_week": number,"end_time": string,"id": string,"period": number,"start_time": string,"subject_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "class_id": string,"day_of_week": number,"end_time": string,"id"?: string,"period": number,"start_time": string,"subject_id": string
                  }
                  Update: {
                    "class_id"?: string,"day_of_week"?: number,"end_time"?: string,"id"?: string,"period"?: number,"start_time"?: string,"subject_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "timetables_class_id_fkey"
      columns: ["class_id"]
isOneToOne: false
      referencedRelation: "classes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "timetables_subject_id_class_id_fkey"
      columns: ["subject_id","class_id"]
isOneToOne: false
      referencedRelation: "subjects"
      referencedColumns: ["id","class_id"]
    }
                  ]
                }
          }
          Views: {
            "staff_names": {
                  Row: {
                    "full_name": string,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                           "full_name"?: string | null,"id"?: string | null
                         }
                        Update: {
                           "full_name"?: string | null,"id"?: string | null
                         }
                        Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "can_enter_marks":
{ Args: { "p_exam_id": string,"p_student_id": string,"p_subject_id": string }; Returns: boolean
                           },
"can_review_fee_claims":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"cancel_leave_day":
{ Args: { "p_date": string,"p_note": string,"p_request_id": string }; Returns: undefined
                           },
"confirm_fee_claim":
{ Args: { "p_claim_id": string }; Returns: undefined
                           },
"decide_leave":
{ Args: { "p_approve": boolean,"p_note": string,"p_request_id": string }; Returns: undefined
                           },
"decide_marks":
{ Args: { "p_approve": boolean,"p_exam_id": string,"p_note": string,"p_subject_id": string }; Returns: undefined
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_class_teacher":
{ Args: { "p_class_id": string }; Returns: boolean
                           },
"is_class_teacher_of_student":
{ Args: { "p_student_id": string }; Returns: boolean
                           },
"is_exam_published":
{ Args: { "p_exam_id": string }; Returns: boolean
                           },
"is_member":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_parent_in_class":
{ Args: { "p_class_id": string }; Returns: boolean
                           },
"is_parent_of_student":
{ Args: { "p_student_id": string }; Returns: boolean
                           },
"is_subject_teacher":
{ Args: { "p_subject_id": string }; Returns: boolean
                           },
"is_teacher_of_class":
{ Args: { "p_class_id": string }; Returns: boolean
                           },
"is_teacher_of_student":
{ Args: { "p_student_id": string }; Returns: boolean
                           },
"on_approved_leave":
{ Args: { "p_date": string,"p_student_id": string }; Returns: boolean
                           },
"publish_exam_if_complete":
{ Args: { "p_exam_id": string }; Returns: undefined
                           },
"reject_fee_claim":
{ Args: { "p_claim_id": string,"p_note": string }; Returns: undefined
                           },
"storage_path_class_id":
{ Args: { "p_name": string }; Returns: string
                           },
"submit_marks":
{ Args: { "p_exam_id": string,"p_subject_id": string }; Returns: Database["public"]['Enums']["marks_status"]
                           },
"today_ist":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"withdraw_leave":
{ Args: { "p_request_id": string }; Returns: undefined
                           }
          }
          Enums: {
            "attendance_status": "present"|"absent"|"leave","claim_status": "pending"|"confirmed"|"rejected","event_type": "holiday"|"exam"|"event"|"ptm","fee_type": "tuition"|"transport"|"books"|"exam"|"other","leave_status": "pending"|"approved"|"rejected"|"withdrawn","marks_status": "submitted"|"approved"|"returned","notice_audience": "all"|"class","payment_mode": "cash"|"upi"|"card"|"cheque"|"bank_transfer","user_role": "admin"|"teacher"|"parent"|"alumni"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "attendance_status": ["present", "absent", "leave"],"claim_status": ["pending", "confirmed", "rejected"],"event_type": ["holiday", "exam", "event", "ptm"],"fee_type": ["tuition", "transport", "books", "exam", "other"],"leave_status": ["pending", "approved", "rejected", "withdrawn"],"marks_status": ["submitted", "approved", "returned"],"notice_audience": ["all", "class"],"payment_mode": ["cash", "upi", "card", "cheque", "bank_transfer"],"user_role": ["admin", "teacher", "parent", "alumni"]
          }
        }
} as const
