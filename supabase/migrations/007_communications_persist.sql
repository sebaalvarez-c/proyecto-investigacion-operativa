-- Migration: persist communications (currently only in-memory)
CREATE TABLE IF NOT EXISTS communications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  emergency_id UUID REFERENCES emergencies(id) ON DELETE SET NULL,
  from_role VARCHAR(20) NOT NULL,
  text TEXT,
  is_audio BOOLEAN DEFAULT FALSE,
  ambulance_code VARCHAR(50),
  recipient_email VARCHAR(200),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_communications_emergency_id ON communications(emergency_id);

ALTER TABLE communications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on communications" ON communications
  FOR ALL USING (true);
