USE CAS;

-- Services table
CREATE TABLE IF NOT EXISTS Service (
    serviceId INT PRIMARY KEY AUTO_INCREMENT,
    serviceName VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    estimatedTime INT DEFAULT 30,
    category VARCHAR(50) DEFAULT 'Consultation',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Medicine/Inventory table
CREATE TABLE IF NOT EXISTS Medicine (
    medicineId INT PRIMARY KEY AUTO_INCREMENT,
    medicineName VARCHAR(100) NOT NULL,
    genericName VARCHAR(100),
    category VARCHAR(50) DEFAULT 'Other',
    dosageForm VARCHAR(50) DEFAULT 'Tablet',
    strength VARCHAR(50),
    currentStock INT DEFAULT 0,
    minimumStock INT DEFAULT 10,
    maximumStock INT DEFAULT 500,
    unitPrice DECIMAL(10,2),
    sellingPrice DECIMAL(10,2),
    batchNumber VARCHAR(50),
    expiryDate DATE,
    supplier VARCHAR(100),
    supplierPhone VARCHAR(15),
    storageLocation VARCHAR(100),
    requiresPrescription BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Stock Transaction table
CREATE TABLE IF NOT EXISTS StockTransaction (
    transactionId INT PRIMARY KEY AUTO_INCREMENT,
    medicineId INT NOT NULL,
    quantity INT NOT NULL,
    unitPrice DECIMAL(10,2),
    batchNumber VARCHAR(50),
    expiryDate DATE,
    supplier VARCHAR(100),
    notes TEXT,
    transactionType ENUM('PURCHASE', 'ADJUSTMENT', 'DISPENSE') DEFAULT 'PURCHASE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (medicineId) REFERENCES Medicine(medicineId) ON DELETE CASCADE
);

-- Prescription table
CREATE TABLE IF NOT EXISTS Prescription (
    prescriptionId INT PRIMARY KEY AUTO_INCREMENT,
    prescriptionNumber VARCHAR(20) UNIQUE NOT NULL,
    appointmentId INT NOT NULL,
    patientName VARCHAR(100),
    doctorId VARCHAR(10),
    prescriptionDate DATE,
    status ENUM('PENDING', 'DISPENSED') DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointmentId) REFERENCES Appointment(appointmentId) ON DELETE CASCADE
);

-- Prescription Items table
CREATE TABLE IF NOT EXISTS PrescriptionItem (
    itemId INT PRIMARY KEY AUTO_INCREMENT,
    prescriptionId INT NOT NULL,
    medicineName VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    dosage VARCHAR(100),
    frequency VARCHAR(100),
    duration INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (prescriptionId) REFERENCES Prescription(prescriptionId) ON DELETE CASCADE
);
