-- Migration: patient records linked to emergencies
CREATE TABLE IF NOT EXISTS patient_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  emergency_id UUID NOT NULL REFERENCES emergencies(id) ON DELETE CASCADE,
  full_name VARCHAR(200),
  age INTEGER,
  triage_level VARCHAR(20) NOT NULL DEFAULT 'MODERADO',
  condition_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patient_records_emergency_id ON patient_records(emergency_id);

ALTER TABLE patient_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on patient_records" ON patient_records
  FOR ALL USING (true);
