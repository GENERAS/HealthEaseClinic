USE CAS;

-- Add queue-related columns to Appointment table
ALTER TABLE Appointment 
  ADD COLUMN IF NOT EXISTS checkedInAt DATETIME DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS startedAt DATETIME DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS completedAt DATETIME DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS queueNumber INT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS estimatedWaitTime INT DEFAULT NULL;

-- Modify Appointment status enum to include new statuses
-- (MySQL requires full ALTER for ENUM - this is safe if column exists)
ALTER TABLE Appointment 
  MODIFY COLUMN status ENUM('Scheduled', 'Checked-In', 'With-Doctor', 'Completed', 'Cancelled', 'No-Show') DEFAULT 'Scheduled';

-- Queue table
CREATE TABLE IF NOT EXISTS Queue (
    queueId INT PRIMARY KEY AUTO_INCREMENT,
    appointmentId INT NOT NULL,
    position INT NOT NULL,
    status ENUM('Waiting', 'Called', 'In-Progress', 'Completed', 'Skipped') DEFAULT 'Waiting',
    estimatedWaitTime INT DEFAULT 0,
    calledAt DATETIME DEFAULT NULL,
    startedAt DATETIME DEFAULT NULL,
    completedAt DATETIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointmentId) REFERENCES Appointment(appointmentId) ON DELETE CASCADE
);
