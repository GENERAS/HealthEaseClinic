const express = require('express');
const cors = require('cors');
const db = require('./db');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use(routes);

// Test database connection and initialize default admin
async function initializeDatabase() {
    try {
        // Test connection
        await db.query('SELECT 1');
        console.log('✅ Database connected successfully');
        
        // Check if users table exists and create default admin
        const [tables] = await db.query("SHOW TABLES LIKE 'users'");
        if (tables.length === 0) {
            console.log('⚠️ Users table not found, please run database.sql first');
        } else {
            const [users] = await db.query('SELECT * FROM users WHERE username = ?', ['admin']);
            if (users.length === 0) {
                const bcrypt = require('bcrypt');
                const hashedPassword = await bcrypt.hash('admin123', 10);
                await db.query('INSERT INTO users (username, password) VALUES (?, ?)', ['admin', hashedPassword]);
                console.log('✅ Default admin user created: admin / admin123');
            }
        }
        
        // Auto-create pharmacy/medicine tables if missing
        const [medTables] = await db.query("SHOW TABLES LIKE 'Medicine'");
        if (medTables.length === 0) {
            console.log('📦 Creating Medicine/Pharmacy tables...');
            await db.query(`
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
                )
            `);
            await db.query(`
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
                )
            `);
            await db.query(`
                CREATE TABLE IF NOT EXISTS Service (
                    serviceId INT PRIMARY KEY AUTO_INCREMENT,
                    serviceName VARCHAR(100) NOT NULL,
                    description TEXT,
                    price DECIMAL(10,2) NOT NULL,
                    estimatedTime INT DEFAULT 30,
                    category VARCHAR(50) DEFAULT 'Consultation',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);
            await db.query(`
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
                )
            `);
            await db.query(`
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
                )
            `);
            console.log('✅ Pharmacy tables created');
        }

        // Add hasPrescription column if missing
        try {
            await db.query("ALTER TABLE Appointment ADD COLUMN hasPrescription BOOLEAN DEFAULT FALSE");
        } catch (colErr) {
            // Column already exists - ignore
        }

        // Clean up Prescription table - remove unwanted patientId FK if present
        try {
            await db.query("ALTER TABLE Prescription DROP FOREIGN KEY prescription_ibfk_2");
        } catch (colErr) { /* ignore - FK may not exist */ }
        try {
            await db.query("ALTER TABLE Prescription DROP COLUMN patientId");
        } catch (colErr) { /* ignore - column may not exist */ }

        // Ensure Medicine table has all required columns (fix previous schema)
        try { await db.query("ALTER TABLE Medicine ADD COLUMN medicineName VARCHAR(100)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN genericName VARCHAR(100)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN category VARCHAR(50) DEFAULT 'Other'"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN dosageForm VARCHAR(50) DEFAULT 'Tablet'"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN strength VARCHAR(50)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN currentStock INT DEFAULT 0"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN minimumStock INT DEFAULT 10"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN maximumStock INT DEFAULT 500"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN unitPrice DECIMAL(10,2)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN sellingPrice DECIMAL(10,2)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN batchNumber VARCHAR(50)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN expiryDate DATE"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN supplier VARCHAR(100)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN supplierPhone VARCHAR(15)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN storageLocation VARCHAR(100)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN requiresPrescription BOOLEAN DEFAULT TRUE"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Medicine ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP"); } catch (colErr) { /* ignore */ }

        // Clean up PrescriptionItem table - remove unwanted medicineId FK, add medicineName
        try { await db.query("ALTER TABLE PrescriptionItem DROP FOREIGN KEY prescriptionitem_ibfk_2"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE PrescriptionItem DROP COLUMN medicineId"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE PrescriptionItem ADD COLUMN medicineName VARCHAR(100)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE PrescriptionItem ADD COLUMN quantity INT"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE PrescriptionItem ADD COLUMN dosage VARCHAR(100)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE PrescriptionItem ADD COLUMN frequency VARCHAR(100)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE PrescriptionItem ADD COLUMN duration INT"); } catch (colErr) { /* ignore */ }

        // Ensure StockTransaction table has required columns
        try { await db.query("ALTER TABLE StockTransaction ADD COLUMN medicineId INT"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE StockTransaction ADD COLUMN quantity INT"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE StockTransaction ADD COLUMN unitPrice DECIMAL(10,2)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE StockTransaction ADD COLUMN batchNumber VARCHAR(50)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE StockTransaction ADD COLUMN expiryDate DATE"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE StockTransaction ADD COLUMN supplier VARCHAR(100)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE StockTransaction ADD COLUMN notes TEXT"); } catch (colErr) { /* ignore */ }

        // Ensure Service table has required columns
        try { await db.query("ALTER TABLE Service ADD COLUMN serviceName VARCHAR(100)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Service ADD COLUMN description TEXT"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Service ADD COLUMN price DECIMAL(10,2)"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Service ADD COLUMN estimatedTime INT DEFAULT 30"); } catch (colErr) { /* ignore */ }
        try { await db.query("ALTER TABLE Service ADD COLUMN category VARCHAR(50) DEFAULT 'Consultation'"); } catch (colErr) { /* ignore */ }

        // Ensure Prescription table has all required columns
        try {
            await db.query("ALTER TABLE Prescription ADD COLUMN patientName VARCHAR(100)");
        } catch (colErr) { /* ignore */ }
        try {
            await db.query("ALTER TABLE Prescription ADD COLUMN doctorId VARCHAR(10)");
        } catch (colErr) { /* ignore */ }
        try {
            await db.query("ALTER TABLE Prescription ADD COLUMN prescriptionDate DATE");
        } catch (colErr) { /* ignore */ }
        try {
            await db.query("ALTER TABLE Prescription ADD COLUMN status ENUM('PENDING', 'DISPENSED') DEFAULT 'PENDING'");
        } catch (colErr) { /* ignore */ }

        console.log('🎉 Server ready to handle requests');
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        console.log('\n⚠️ Please ensure:');
        console.log('1. MySQL is running');
        console.log('2. Database "CAS" exists');
        console.log('3. Run database.sql to create tables');
    }
}

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`🔗 API available at http://localhost:${PORT}/api`);
    initializeDatabase();
});