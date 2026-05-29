-- MySQL Database Script 
CREATE DATABASE IF NOT EXISTS CAS; 
USE CAS; 
CREATE TABLE IF NOT EXISTS users ( 
    id INT PRIMARY KEY AUTO_INCREMENT, 
    username VARCHAR(50) UNIQUE NOT NULL, 
    password VARCHAR(255) NOT NULL, 
    role VARCHAR(20) DEFAULT 'admin', 
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP 
); 
CREATE TABLE IF NOT EXISTS Patient ( 
    patientId VARCHAR(10) PRIMARY KEY, 
    names VARCHAR(100) NOT NULL, 
    phone VARCHAR(15) NOT NULL, 
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP 
); 
CREATE TABLE IF NOT EXISTS Doctor ( 
    doctorId VARCHAR(10) PRIMARY KEY, 
    specialty VARCHAR(100) NOT NULL, 
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP 
); 
CREATE TABLE IF NOT EXISTS Appointment ( 
    appointmentId INT PRIMARY KEY AUTO_INCREMENT, 
    patientId VARCHAR(10) NOT NULL, 
    doctorId VARCHAR(10) NOT NULL, 
    date DATETIME NOT NULL, 
    status ENUM('Scheduled', 'Completed', 'Cancelled') DEFAULT 'Scheduled', 
    diagnosis TEXT, 
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 
    FOREIGN KEY (patientId) REFERENCES Patient(patientId) ON DELETE CASCADE, 
    FOREIGN KEY (doctorId) REFERENCES Doctor(doctorId) ON DELETE CASCADE, 
    UNIQUE KEY unique_doctor_time (doctorId, date) 
); 
CREATE TABLE IF NOT EXISTS Payment ( 
    paymentId INT PRIMARY KEY AUTO_INCREMENT, 
    appointmentId INT NOT NULL, 
    amount DECIMAL(10,2) NOT NULL, 
    paymentDate DATE NOT NULL, 
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 
    FOREIGN KEY (appointmentId) REFERENCES Appointment(appointmentId) ON DELETE CASCADE 
); 
INSERT INTO Doctor (doctorId, specialty) VALUES 
('D001', 'General Medicine'), 
('D002', 'Pediatrics'), 
('D003', 'Cardiology'), 
('D004', 'Dermatology'); 
INSERT INTO Patient (patientId, names, phone) VALUES 
('P001', 'Alice Uwase', '0788000001'), 
('P002', 'Bob Niyomugabo', '0788000002'), 
('P003', 'Claire Mukamana', '0788000003'); 
INSERT INTO Appointment (patientId, doctorId, date, status, diagnosis) VALUES 
('P001', 'D001', '2025-06-15 09:00:00', 'Scheduled', 'Fever'); 
INSERT INTO Payment (appointmentId, amount, paymentDate) VALUES 
(1, 15000, '2025-06-10'); 
