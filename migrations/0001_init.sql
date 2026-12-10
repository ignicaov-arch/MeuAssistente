-- MeuAssistente D1 Initial Schema (23 tables)
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  token_version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT,
  whatsapp TEXT,
  profile_type TEXT NOT NULL DEFAULT 'profissional',
  course TEXT,
  institution TEXT,
  profession TEXT,
  council_sigla TEXT,
  council_uf TEXT,
  council_number TEXT,
  clinic_name TEXT,
  clinic_logo_key TEXT,
  gcal_ics_url TEXT,
  calendar_feed_token TEXT UNIQUE NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS patients (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  birth_date TEXT,
  email TEXT,
  notes TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_patients_user_name ON patients(user_id, name);

CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  patient_id TEXT REFERENCES patients(id) ON DELETE SET NULL,
  patient_name TEXT NOT NULL,
  patient_phone TEXT,
  appointment_date TEXT NOT NULL,
  appointment_time TEXT NOT NULL,
  procedure_name TEXT NOT NULL,
  amount_cents INTEGER NOT NULL DEFAULT 0 CHECK (amount_cents >= 0),
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled',
  cash_flow_entry_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_appointments_user_date ON appointments(user_id, appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_cash_flow_id ON appointments(cash_flow_entry_id);

CREATE TABLE IF NOT EXISTS fixed_costs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_fixed_costs_user ON fixed_costs(user_id, created_at);

CREATE TABLE IF NOT EXISTS card_fees (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  installments INTEGER NOT NULL CHECK (installments >= 1 AND installments <= 24),
  fee_bps INTEGER NOT NULL CHECK (fee_bps >= 0 AND fee_bps <= 5000),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_card_fees_user_inst ON card_fees(user_id, installments);

CREATE TABLE IF NOT EXISTS saved_procedures (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  duration_min INTEGER NOT NULL,
  hours_per_day REAL NOT NULL,
  days_per_month INTEGER NOT NULL,
  occupancy_pct REAL NOT NULL,
  profit_margin_pct REAL NOT NULL,
  materials_json TEXT NOT NULL,
  total_cost_cents INTEGER NOT NULL CHECK (total_cost_cents >= 0),
  suggested_price_cents INTEGER NOT NULL CHECK (suggested_price_cents >= 0),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_saved_procedures_user ON saved_procedures(user_id, created_at);

CREATE TABLE IF NOT EXISTS monthly_goals (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  month_key TEXT NOT NULL,
  goal_cents INTEGER NOT NULL CHECK (goal_cents >= 0),
  PRIMARY KEY (user_id, month_key)
);

CREATE TABLE IF NOT EXISTS cash_flow_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('income', 'expense')),
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Procedimento',
  payment_method TEXT NOT NULL DEFAULT 'Pix',
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  entry_date TEXT NOT NULL,
  appointment_id TEXT REFERENCES appointments(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_cash_flow_user_date ON cash_flow_entries(user_id, entry_date);
CREATE INDEX IF NOT EXISTS idx_cash_flow_appointment_id ON cash_flow_entries(appointment_id);

CREATE TABLE IF NOT EXISTS open_vials (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  brand TEXT NOT NULL,
  vial_units INTEGER NOT NULL,
  standard_units INTEGER NOT NULL,
  remaining_units REAL NOT NULL,
  dilution_mode TEXT NOT NULL,
  saline_ml REAL NOT NULL,
  batch_code TEXT,
  expiry_label TEXT,
  opened_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  usage_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_open_vials_user_status ON open_vials(user_id, status);

CREATE TABLE IF NOT EXISTS fridge_devices (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  thermometer_type TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_fridge_devices_user ON fridge_devices(user_id, created_at);

CREATE TABLE IF NOT EXISTS fridge_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  fridge_id TEXT NOT NULL REFERENCES fridge_devices(id) ON DELETE CASCADE,
  temp_current REAL NOT NULL,
  temp_min REAL NOT NULL,
  temp_max REAL NOT NULL,
  alert_flag INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  recorded_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_fridge_logs_user_fridge ON fridge_logs(user_id, fridge_id, recorded_at);
CREATE INDEX IF NOT EXISTS idx_fridge_logs_fridge_id ON fridge_logs(fridge_id);

CREATE TABLE IF NOT EXISTS anamneses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  patient_id TEXT REFERENCES patients(id) ON DELETE SET NULL,
  patient_name TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  alerts_json TEXT NOT NULL,
  opportunities_json TEXT NOT NULL,
  image_social_authorized INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_anamneses_user ON anamneses(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_anamneses_patient_id ON anamneses(patient_id);

CREATE TABLE IF NOT EXISTS application_maps (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  patient_id TEXT REFERENCES patients(id) ON DELETE SET NULL,
  patient_name TEXT NOT NULL,
  syringe_type TEXT NOT NULL,
  dilution_mode TEXT NOT NULL,
  total_units REAL NOT NULL,
  points_json TEXT NOT NULL,
  brand TEXT,
  batch_code TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_application_maps_user ON application_maps(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_application_maps_patient_id ON application_maps(patient_id);

CREATE TABLE IF NOT EXISTS clinic_procedures (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 0,
  price_cents INTEGER NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
  is_custom INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_clinic_procedures_user_cat ON clinic_procedures(user_id, category);

CREATE TABLE IF NOT EXISTS ticket_combos (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  main_procedure TEXT NOT NULL,
  patient_profile TEXT NOT NULL,
  goal TEXT NOT NULL,
  result_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ticket_combos_user ON ticket_combos(user_id, created_at);

CREATE TABLE IF NOT EXISTS trusted_links (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  badge TEXT NOT NULL,
  url TEXT NOT NULL,
  notes TEXT,
  is_broken INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_trusted_links_user_cat ON trusted_links(user_id, category);

CREATE TABLE IF NOT EXISTS support_tickets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'media',
  status TEXT NOT NULL DEFAULT 'aberto',
  trusted_link_id TEXT REFERENCES trusted_links(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_support_tickets_user_status ON support_tickets(user_id, status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_link_id ON support_tickets(trusted_link_id);

CREATE TABLE IF NOT EXISTS support_messages (
  id TEXT PRIMARY KEY,
  ticket_id TEXT NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_support_messages_ticket ON support_messages(ticket_id, created_at);

CREATE TABLE IF NOT EXISTS lead_forms (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  schema_json TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_lead_forms_user_active ON lead_forms(user_id, active);

CREATE TABLE IF NOT EXISTS lead_submissions (
  id TEXT PRIMARY KEY,
  form_id TEXT NOT NULL REFERENCES lead_forms(id) ON DELETE CASCADE,
  owner_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lead_name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  state_uf TEXT NOT NULL,
  profession TEXT NOT NULL,
  main_difficulty TEXT NOT NULL,
  desired_offer TEXT NOT NULL,
  funnel_stage TEXT NOT NULL DEFAULT 'novo',
  answers_json TEXT NOT NULL,
  lgpd_consent_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  first_contact_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_lead_submissions_owner_stage ON lead_submissions(owner_user_id, funnel_stage);
CREATE INDEX IF NOT EXISTS idx_lead_submissions_form_id ON lead_submissions(form_id, created_at);

CREATE TABLE IF NOT EXISTS consent_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_ref TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  categories_json TEXT NOT NULL,
  consented_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_consent_logs_user ON consent_logs(user_id, consented_at);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id, created_at);
