export interface Env {
  DB: D1Database;
  KV: KVNamespace;
  AI?: Ai;
  STORAGE?: R2Bucket;
  JWT_SECRET: string;
  ALLOW_OPEN_PREVIEW?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  tokenVersion: number;
}

export interface UserRow {
  id: string; email: string; password_hash: string; name: string;
  role: string; token_version: number; created_at: string;
}

export interface ProfileRow {
  user_id: string; full_name: string | null; whatsapp: string | null;
  profile_type: string; course: string | null; institution: string | null;
  profession: string | null; council_sigla: string | null; council_uf: string | null;
  council_number: string | null; clinic_name: string | null; clinic_logo_key: string | null;
  gcal_ics_url: string | null; calendar_feed_token: string; updated_at: string;
}

export interface PatientRow {
  id: string; user_id: string; name: string; phone: string;
  birth_date: string | null; email: string | null; notes: string | null; created_at: string;
}

export interface AppointmentRow {
  id: string; user_id: string; patient_id: string | null;
  patient_name: string; patient_phone: string | null;
  appointment_date: string; appointment_time: string; procedure_name: string;
  amount_cents: number; notes: string | null; status: string;
  cash_flow_entry_id: string | null; created_at: string;
}

export interface FixedCostRow {
  id: string; user_id: string; name: string; amount_cents: number; created_at: string;
}

export interface CardFeeRow {
  id: string; user_id: string; installments: number; fee_bps: number; created_at: string;
}

export interface SavedProcedureRow {
  id: string; user_id: string; name: string; duration_min: number;
  hours_per_day: number; days_per_month: number; occupancy_pct: number;
  profit_margin_pct: number; materials_json: string;
  total_cost_cents: number; suggested_price_cents: number; created_at: string;
}

export interface CashFlowEntryRow {
  id: string; user_id: string; entry_type: 'income' | 'expense';
  description: string; category: string; payment_method: string;
  amount_cents: number; entry_date: string; appointment_id: string | null; created_at: string;
}

export interface OpenVialRow {
  id: string; user_id: string; brand: string; vial_units: number;
  standard_units: number; remaining_units: number; dilution_mode: string;
  saline_ml: number; batch_code: string | null; expiry_label: string | null;
  opened_at: string; expires_at: string; usage_json: string; status: string; created_at: string;
}

export interface FridgeDeviceRow {
  id: string; user_id: string; name: string; thermometer_type: string; created_at: string;
}

export interface FridgeLogRow {
  id: string; user_id: string; fridge_id: string;
  temp_current: number; temp_min: number; temp_max: number;
  alert_flag: number; notes: string | null; recorded_at: string;
}

export interface AnamnesisRow {
  id: string; user_id: string; patient_id: string | null; patient_name: string;
  payload_json: string; alerts_json: string; opportunities_json: string;
  image_social_authorized: number; created_at: string;
}

export interface ApplicationMapRow {
  id: string; user_id: string; patient_id: string | null; patient_name: string;
  syringe_type: string; dilution_mode: string; total_units: number;
  points_json: string; brand: string | null; batch_code: string | null; created_at: string;
}

export interface ClinicProcedureRow {
  id: string; user_id: string; category: string; name: string;
  enabled: number; price_cents: number; is_custom: number;
}

export interface LeadSubmissionRow {
  id: string; form_id: string; owner_user_id: string; lead_name: string;
  whatsapp: string; state_uf: string; profession: string;
  main_difficulty: string; desired_offer: string; funnel_stage: string;
  answers_json: string; lgpd_consent_at: string; created_at: string; first_contact_at: string | null;
}
