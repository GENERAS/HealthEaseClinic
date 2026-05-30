USE CAS;

-- Add hasPrescription column to Appointment table
ALTER TABLE Appointment
  ADD COLUMN IF NOT EXISTS hasPrescription BOOLEAN DEFAULT FALSE;
