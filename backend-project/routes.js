const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('./db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'clinic_secret_key_2025';
const SALT_ROUNDS = 10;

// ==================== AUTHENTICATION ====================

// REGISTER Route (NEW)
router.post('/api/register', async (req, res) => {
    try {
        const { username, password, confirmPassword } = req.body;
        
        // Validation
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }
        
        if (password !== confirmPassword) {
            return res.status(400).json({ error: 'Passwords do not match' });
        }
        
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }
        
        // Check if user exists
        const [existingUsers] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        if (existingUsers.length > 0) {
            return res.status(409).json({ error: 'Username already exists. Please choose another.' });
        }
        
        // Hash password and create user
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        await db.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);
        
        // Auto-login after registration
        const token = jwt.sign({ username: username }, JWT_SECRET, { expiresIn: '24h' });
        
        res.status(201).json({ 
            message: 'Registration successful!', 
            token, 
            username: username 
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Server error during registration' });
    }
});

// LOGIN Route (UPDATED - Better error handling)
router.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }
        
        // Check if user exists
        const [users] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        
        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }
        
        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password);
        
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }
        
        const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, username: user.username, message: 'Login successful!' });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error during login' });
    }
});

// Verify Token Middleware (unchanged)
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'Access denied' });
    }
    
    try {
        const verified = jwt.verify(token, JWT_SECRET);
        req.user = verified;
        next();
    } catch (error) {
        res.status(400).json({ error: 'Invalid token' });
    }
};

// ==================== PATIENT CRUD ====================

// Get all patients
router.get('/api/patients', verifyToken, async (req, res) => {
    try {
        const [patients] = await db.query('SELECT * FROM Patient ORDER BY created_at DESC');
        res.json(patients);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create patient
router.post('/api/patients', verifyToken, async (req, res) => {
    try {
        const { patientId, names, phone } = req.body;
        const [result] = await db.query('INSERT INTO Patient (patientId, names, phone) VALUES (?, ?, ?)', 
            [patientId, names, phone]);
        res.status(201).json({ message: 'Patient created', id: patientId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== DOCTOR CRUD ====================

// Get all doctors
router.get('/api/doctors', verifyToken, async (req, res) => {
    try {
        const [doctors] = await db.query('SELECT * FROM Doctor ORDER BY doctorId');
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create doctor
router.post('/api/doctors', verifyToken, async (req, res) => {
    try {
        const { doctorId, specialty } = req.body;
        const [result] = await db.query('INSERT INTO Doctor (doctorId, specialty) VALUES (?, ?)', 
            [doctorId, specialty]);
        res.status(201).json({ message: 'Doctor created', id: doctorId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== APPOINTMENT CRUD ====================

// Get all appointments with details
router.get('/api/appointments', verifyToken, async (req, res) => {
    try {
        const [appointments] = await db.query(`
            SELECT a.*, p.names as patientName, d.specialty as doctorSpecialty, d.doctorId
            FROM Appointment a
            JOIN Patient p ON a.patientId = p.patientId
            JOIN Doctor d ON a.doctorId = d.doctorId
            ORDER BY a.date DESC
        `);
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Check conflict and create appointment
router.post('/api/appointments', verifyToken, async (req, res) => {
    try {
        const { patientId, doctorId, date, status, diagnosis } = req.body;
        
        // Check for double booking
        const [conflicts] = await db.query(
            'SELECT * FROM Appointment WHERE doctorId = ? AND date = ?',
            [doctorId, date]
        );
        
        if (conflicts.length > 0) {
            const [doctor] = await db.query('SELECT * FROM Doctor WHERE doctorId = ?', [doctorId]);
            return res.status(409).json({ 
                error: `Dr. ${doctor[0]?.doctorId} already has an appointment at this time. Please select another time or doctor.` 
            });
        }
        
        const [result] = await db.query(
            'INSERT INTO Appointment (patientId, doctorId, date, status, diagnosis) VALUES (?, ?, ?, ?, ?)',
            [patientId, doctorId, date, status, diagnosis]
        );
        
        res.status(201).json({ message: 'Appointment created', id: result.insertId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== PAYMENT CRUD (Full CRUD) ====================

// Get all payments with appointment details
router.get('/api/payments', verifyToken, async (req, res) => {
    try {
        const [payments] = await db.query(`
            SELECT p.*, a.patientId, a.doctorId, a.date as appointmentDate
            FROM Payment p
            JOIN Appointment a ON p.appointmentId = a.appointmentId
            ORDER BY p.paymentDate DESC
        `);
        res.json(payments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create payment
router.post('/api/payments', verifyToken, async (req, res) => {
    try {
        const { appointmentId, amount, paymentDate } = req.body;
        const [result] = await db.query(
            'INSERT INTO Payment (appointmentId, amount, paymentDate) VALUES (?, ?, ?)',
            [appointmentId, amount, paymentDate]
        );
        res.status(201).json({ message: 'Payment created', id: result.insertId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update payment
router.put('/api/payments/:id', verifyToken, async (req, res) => {
    try {
        const { amount, paymentDate } = req.body;
        const [result] = await db.query(
            'UPDATE Payment SET amount = ?, paymentDate = ? WHERE paymentId = ?',
            [amount, paymentDate, req.params.id]
        );
        res.json({ message: 'Payment updated' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete payment
router.delete('/api/payments/:id', verifyToken, async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM Payment WHERE paymentId = ?', [req.params.id]);
        res.json({ message: 'Payment deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== REPORTS ====================

// Monthly report
router.get('/api/reports/monthly', verifyToken, async (req, res) => {
    try {
        const { month, year } = req.query;
        const [report] = await db.query(`
            SELECT 
                p.names as patientName,
                d.doctorId as doctorName,
                a.date as appointmentDate,
                a.status,
                a.diagnosis,
                pay.amount as amountPaid,
                pay.paymentDate
            FROM Appointment a
            JOIN Patient p ON a.patientId = p.patientId
            JOIN Doctor d ON a.doctorId = d.doctorId
            LEFT JOIN Payment pay ON a.appointmentId = pay.appointmentId
            WHERE MONTH(a.date) = ? AND YEAR(a.date) = ?
            ORDER BY a.date DESC
        `, [month, year]);
        
        res.json(report);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Dashboard stats
router.get('/api/stats', verifyToken, async (req, res) => {
    try {
        const [patients] = await db.query('SELECT COUNT(*) as count FROM Patient');
        const [doctors] = await db.query('SELECT COUNT(*) as count FROM Doctor');
        const [appointments] = await db.query('SELECT COUNT(*) as count FROM Appointment');
        const [payments] = await db.query('SELECT SUM(amount) as total FROM Payment');
        
        res.json({
            patients: patients[0].count,
            doctors: doctors[0].count,
            appointments: appointments[0].count,
            revenue: payments[0].total || 0
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== QUEUE SYSTEM ====================

// Check-in a patient (appointment must be "Scheduled")
router.post('/api/appointments/:id/checkin', verifyToken, async (req, res) => {
    try {
        const appointmentId = req.params.id;
        
        // Get appointment
        const [appointments] = await db.query(
            'SELECT a.*, p.names as patientName, d.specialty as doctorSpecialty FROM Appointment a JOIN Patient p ON a.patientId = p.patientId JOIN Doctor d ON a.doctorId = d.doctorId WHERE a.appointmentId = ?',
            [appointmentId]
        );
        
        if (appointments.length === 0) {
            return res.status(404).json({ error: 'Appointment not found' });
        }
        
        const appointment = appointments[0];
        
        if (appointment.status !== 'Scheduled') {
            return res.status(400).json({ error: `Cannot check-in. Appointment status is "${appointment.status}"` });
        }
        
        // Get current max queue number for position calculation
        const [currentQueue] = await db.query(
            "SELECT COUNT(*) as count FROM Queue WHERE status IN ('Waiting', 'Called', 'In-Progress')"
        );
        const queuePosition = currentQueue[0].count + 1;
        const estimatedWaitTime = queuePosition * 15; // 15 min per patient
        
        // Update appointment status to Checked-In
        await db.query(
            "UPDATE Appointment SET status = 'Checked-In', checkedInAt = NOW(), queueNumber = ?, estimatedWaitTime = ? WHERE appointmentId = ?",
            [queuePosition, estimatedWaitTime, appointmentId]
        );
        
        // Create queue entry
        const [queueResult] = await db.query(
            'INSERT INTO Queue (appointmentId, position, status, estimatedWaitTime) VALUES (?, ?, ?, ?)',
            [appointmentId, queuePosition, 'Waiting', estimatedWaitTime]
        );
        
        res.json({
            message: 'Patient checked in successfully',
            queueNumber: queuePosition,
            estimatedWaitTime: estimatedWaitTime,
            queueId: queueResult.insertId,
            patientName: appointment.patientName
        });
    } catch (error) {
        console.error('Check-in error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get current queue status
router.get('/api/queue/current', verifyToken, async (req, res) => {
    try {
        // Now serving (In-Progress)
        const [nowServing] = await db.query(`
            SELECT q.*, a.patientId, p.names as patientName, d.specialty as doctorSpecialty
            FROM Queue q
            JOIN Appointment a ON q.appointmentId = a.appointmentId
            JOIN Patient p ON a.patientId = p.patientId
            JOIN Doctor d ON a.doctorId = d.doctorId
            WHERE q.status = 'In-Progress'
            ORDER BY q.position ASC
            LIMIT 1
        `);
        
        // Next in line (first Waiting)
        const [nextInLine] = await db.query(`
            SELECT q.*, a.patientId, p.names as patientName, d.specialty as doctorSpecialty
            FROM Queue q
            JOIN Appointment a ON q.appointmentId = a.appointmentId
            JOIN Patient p ON a.patientId = p.patientId
            JOIN Doctor d ON a.doctorId = d.doctorId
            WHERE q.status = 'Waiting'
            ORDER BY q.position ASC
            LIMIT 1
        `);
        
        // All waiting patients
        const [waiting] = await db.query(`
            SELECT q.*, a.patientId, p.names as patientName, d.specialty as doctorSpecialty
            FROM Queue q
            JOIN Appointment a ON q.appointmentId = a.appointmentId
            JOIN Patient p ON a.patientId = p.patientId
            JOIN Doctor d ON a.doctorId = d.doctorId
            WHERE q.status = 'Waiting'
            ORDER BY q.position ASC
        `);
        
        // Total waiting count
        const [totalWaiting] = await db.query(
            "SELECT COUNT(*) as count FROM Queue WHERE status = 'Waiting'"
        );
        
        res.json({
            nowServing: nowServing.length > 0 ? {
                queueId: nowServing[0].queueId,
                position: nowServing[0].position,
                patientName: nowServing[0].patientName,
                doctorSpecialty: nowServing[0].doctorSpecialty,
                status: nowServing[0].status
            } : null,
            nextInLine: nextInLine.length > 0 ? {
                queueId: nextInLine[0].queueId,
                position: nextInLine[0].position,
                patientName: nextInLine[0].patientName,
                doctorSpecialty: nextInLine[0].doctorSpecialty
            } : null,
            waiting: waiting.map(w => ({
                queueId: w.queueId,
                position: w.position,
                patientName: w.patientName,
                doctorSpecialty: w.doctorSpecialty,
                estimatedWaitTime: w.estimatedWaitTime
            })),
            totalWaiting: totalWaiting[0].count
        });
    } catch (error) {
        console.error('Queue fetch error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Call next patient
router.post('/api/queue/next', verifyToken, async (req, res) => {
    try {
        // Get the first waiting patient
        const [waitingPatients] = await db.query(`
            SELECT q.*, a.patientId, p.names as patientName
            FROM Queue q
            JOIN Appointment a ON q.appointmentId = a.appointmentId
            JOIN Patient p ON a.patientId = p.patientId
            WHERE q.status = 'Waiting'
            ORDER BY q.position ASC
            LIMIT 1
        `);
        
        if (waitingPatients.length === 0) {
            return res.status(404).json({ error: 'No patients in queue' });
        }
        
        const patient = waitingPatients[0];
        
        // Update queue entry: mark previous In-Progress as Completed if any
        await db.query(
            "UPDATE Queue SET status = 'Completed', completedAt = NOW() WHERE status = 'In-Progress'"
        );
        
        // Mark previous With-Doctor appointment as Completed
        await db.query(
            "UPDATE Appointment SET status = 'Completed', completedAt = NOW() WHERE status = 'With-Doctor'"
        );
        
        // Update new patient queue status to Called
        await db.query(
            "UPDATE Queue SET status = 'Called', calledAt = NOW() WHERE queueId = ?",
            [patient.queueId]
        );
        
        // Update appointment status to With-Doctor
        await db.query(
            "UPDATE Appointment SET status = 'With-Doctor', startedAt = NOW() WHERE appointmentId = ?",
            [patient.appointmentId]
        );
        
        res.json({
            message: 'Patient called',
            patient: {
                queueId: patient.queueId,
                position: patient.position,
                patientName: patient.patientName,
                appointmentId: patient.appointmentId
            }
        });
    } catch (error) {
        console.error('Call next error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Mark appointment as No-Show
router.put('/api/appointments/:id/no-show', verifyToken, async (req, res) => {
    try {
        const appointmentId = req.params.id;
        
        const [appointments] = await db.query('SELECT * FROM Appointment WHERE appointmentId = ?', [appointmentId]);
        if (appointments.length === 0) {
            return res.status(404).json({ error: 'Appointment not found' });
        }
        
        // Update appointment status
        await db.query(
            "UPDATE Appointment SET status = 'No-Show' WHERE appointmentId = ?",
            [appointmentId]
        );
        
        // Remove from queue if exists
        await db.query(
            "UPDATE Queue SET status = 'Skipped' WHERE appointmentId = ? AND status IN ('Waiting', 'Called')",
            [appointmentId]
        );
        
        res.json({ message: 'Appointment marked as No-Show' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Complete appointment
router.put('/api/appointments/:id/complete', verifyToken, async (req, res) => {
    try {
        const appointmentId = req.params.id;
        
        const [appointments] = await db.query('SELECT * FROM Appointment WHERE appointmentId = ?', [appointmentId]);
        if (appointments.length === 0) {
            return res.status(404).json({ error: 'Appointment not found' });
        }
        
        await db.query(
            "UPDATE Appointment SET status = 'Completed', completedAt = NOW() WHERE appointmentId = ?",
            [appointmentId]
        );
        
        await db.query(
            "UPDATE Queue SET status = 'Completed', completedAt = NOW() WHERE appointmentId = ? AND status IN ('Called', 'In-Progress')",
            [appointmentId]
        );
        
        res.json({ message: 'Appointment completed' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== SERVICES CRUD ====================

// Get all services
router.get('/api/services', verifyToken, async (req, res) => {
    try {
        const [services] = await db.query('SELECT * FROM Service ORDER BY serviceName');
        res.json({ success: true, data: services });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create service
router.post('/api/services', verifyToken, async (req, res) => {
    try {
        const { serviceName, description, price, estimatedTime, category } = req.body;
        const [result] = await db.query(
            'INSERT INTO Service (serviceName, description, price, estimatedTime, category) VALUES (?, ?, ?, ?, ?)',
            [serviceName, description, price, estimatedTime, category]
        );
        res.status(201).json({ success: true, message: 'Service created successfully', id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update service
router.put('/api/services/:id', verifyToken, async (req, res) => {
    try {
        const { serviceName, description, price, estimatedTime, category } = req.body;
        await db.query(
            'UPDATE Service SET serviceName = ?, description = ?, price = ?, estimatedTime = ?, category = ? WHERE serviceId = ?',
            [serviceName, description, price, estimatedTime, category, req.params.id]
        );
        res.json({ success: true, message: 'Service updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete service
router.delete('/api/services/:id', verifyToken, async (req, res) => {
    try {
        await db.query('DELETE FROM Service WHERE serviceId = ?', [req.params.id]);
        res.json({ success: true, message: 'Service deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== MEDICINE/INVENTORY CRUD ====================

// Get all medicines with alerts
router.get('/api/medicine', verifyToken, async (req, res) => {
    try {
        const [medicines] = await db.query('SELECT * FROM Medicine ORDER BY medicineName');
        const [lowStockCount] = await db.query('SELECT COUNT(*) as count FROM Medicine WHERE currentStock <= minimumStock');
        const [expiringCount] = await db.query('SELECT COUNT(*) as count FROM Medicine WHERE expiryDate IS NOT NULL AND expiryDate <= DATE_ADD(CURDATE(), INTERVAL 90 DAY)');
        res.json({
            success: true,
            data: medicines,
            alerts: {
                lowStock: lowStockCount[0].count,
                expiringSoon: expiringCount[0].count
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create medicine
router.post('/api/medicine', verifyToken, async (req, res) => {
    try {
        const { medicineName, genericName, category, dosageForm, strength, currentStock, minimumStock, maximumStock, unitPrice, sellingPrice, batchNumber, expiryDate, supplier, supplierPhone, storageLocation, requiresPrescription } = req.body;
        const [result] = await db.query(
            'INSERT INTO Medicine (medicineName, genericName, category, dosageForm, strength, currentStock, minimumStock, maximumStock, unitPrice, sellingPrice, batchNumber, expiryDate, supplier, supplierPhone, storageLocation, requiresPrescription) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [medicineName, genericName, category, dosageForm, strength, currentStock, minimumStock, maximumStock, unitPrice, sellingPrice, batchNumber, expiryDate, supplier, supplierPhone, storageLocation, requiresPrescription]
        );
        res.status(201).json({ success: true, message: 'Medicine added successfully', id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update medicine
router.put('/api/medicine/:id', verifyToken, async (req, res) => {
    try {
        const { medicineName, genericName, category, dosageForm, strength, currentStock, minimumStock, maximumStock, unitPrice, sellingPrice, batchNumber, expiryDate, supplier, supplierPhone, storageLocation, requiresPrescription } = req.body;
        await db.query(
            'UPDATE Medicine SET medicineName = ?, genericName = ?, category = ?, dosageForm = ?, strength = ?, currentStock = ?, minimumStock = ?, maximumStock = ?, unitPrice = ?, sellingPrice = ?, batchNumber = ?, expiryDate = ?, supplier = ?, supplierPhone = ?, storageLocation = ?, requiresPrescription = ? WHERE medicineId = ?',
            [medicineName, genericName, category, dosageForm, strength, currentStock, minimumStock, maximumStock, unitPrice, sellingPrice, batchNumber, expiryDate, supplier, supplierPhone, storageLocation, requiresPrescription, req.params.id]
        );
        res.json({ success: true, message: 'Medicine updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete medicine
router.delete('/api/medicine/:id', verifyToken, async (req, res) => {
    try {
        await db.query('DELETE FROM Medicine WHERE medicineId = ?', [req.params.id]);
        res.json({ success: true, message: 'Medicine deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Stock purchase (restock)
router.post('/api/stock/purchase', verifyToken, async (req, res) => {
    try {
        const { medicineId, quantity, unitPrice, batchNumber, expiryDate, supplier, notes } = req.body;
        // Update current stock
        await db.query(
            'UPDATE Medicine SET currentStock = currentStock + ?, unitPrice = COALESCE(?, unitPrice), batchNumber = COALESCE(?, batchNumber), expiryDate = COALESCE(?, expiryDate), supplier = COALESCE(?, supplier) WHERE medicineId = ?',
            [quantity, unitPrice, batchNumber, expiryDate, supplier, medicineId]
        );
        // Record transaction
        await db.query(
            'INSERT INTO StockTransaction (medicineId, quantity, unitPrice, batchNumber, expiryDate, supplier, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [medicineId, quantity, unitPrice, batchNumber, expiryDate, supplier, notes]
        );
        res.json({ success: true, message: 'Stock updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== PRESCRIPTIONS ====================

// Get all prescriptions
router.get('/api/prescriptions', verifyToken, async (req, res) => {
    try {
        const [prescriptions] = await db.query('SELECT * FROM Prescription ORDER BY prescriptionDate DESC');
        res.json({ success: true, data: prescriptions });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get prescription by appointment ID
router.get('/api/prescriptions/appointment/:id', verifyToken, async (req, res) => {
    try {
        const [prescriptions] = await db.query('SELECT * FROM Prescription WHERE appointmentId = ?', [req.params.id]);
        if (prescriptions.length > 0) {
            const [items] = await db.query('SELECT * FROM PrescriptionItem WHERE prescriptionId = ?', [prescriptions[0].prescriptionId]);
            prescriptions[0].items = items;
        }
        res.json({ success: true, data: prescriptions });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Dispense prescription
router.post('/api/prescriptions/:id/dispense', verifyToken, async (req, res) => {
    try {
        const [prescriptions] = await db.query('SELECT * FROM Prescription WHERE prescriptionId = ?', [req.params.id]);
        if (prescriptions.length === 0) {
            return res.status(404).json({ success: false, error: 'Prescription not found' });
        }
        // Get prescription items to reduce stock
        const [items] = await db.query('SELECT * FROM PrescriptionItem WHERE prescriptionId = ?', [req.params.id]);
        for (const item of items) {
            await db.query(
                'UPDATE Medicine SET currentStock = GREATEST(currentStock - ?, 0) WHERE medicineName = ?',
                [item.quantity, item.medicineName]
            );
        }
        await db.query("UPDATE Prescription SET status = 'DISPENSED' WHERE prescriptionId = ?", [req.params.id]);
        res.json({ success: true, message: 'Prescription dispensed successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== INVENTORY SUMMARY (Pharmacy Dashboard) ====================

// Get inventory summary
router.get('/api/inventory/summary', verifyToken, async (req, res) => {
    try {
        const [totalMedicines] = await db.query('SELECT COUNT(*) as count FROM Medicine');
        const [inventoryValue] = await db.query('SELECT COALESCE(SUM(currentStock * sellingPrice), 0) as total FROM Medicine');
        const [lowStockCount] = await db.query('SELECT COUNT(*) as count FROM Medicine WHERE currentStock <= minimumStock');
        const [expiringCount] = await db.query("SELECT COUNT(*) as count FROM Medicine WHERE expiryDate IS NOT NULL AND expiryDate <= DATE_ADD(CURDATE(), INTERVAL 90 DAY)");
        res.json({
            success: true,
            data: {
                totalMedicines: totalMedicines[0].count,
                inventoryValue: inventoryValue[0].total,
                lowStockCount: lowStockCount[0].count,
                expiringCount: expiringCount[0].count
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get low stock items
router.get('/api/inventory/low-stock', verifyToken, async (req, res) => {
    try {
        const [items] = await db.query('SELECT * FROM Medicine WHERE currentStock <= minimumStock ORDER BY currentStock ASC');
        res.json({ success: true, data: items });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get expiring items
router.get('/api/inventory/expiring', verifyToken, async (req, res) => {
    try {
        const [items] = await db.query("SELECT * FROM Medicine WHERE expiryDate IS NOT NULL AND expiryDate <= DATE_ADD(CURDATE(), INTERVAL 90 DAY) ORDER BY expiryDate ASC");
        res.json({ success: true, data: items });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============================================
// DOCTOR PRESCRIBING WORKFLOW - NEW ENDPOINTS
// ============================================

// Create prescription
router.post('/api/prescriptions', verifyToken, async (req, res) => {
    try {
        const { appointmentId, patientName, doctorId, items, notes } = req.body;

        // Generate prescription number
        const [count] = await db.query('SELECT COUNT(*) as cnt FROM Prescription');
        const prescriptionNumber = `RX-${String(count[0].cnt + 1).padStart(4, '0')}`;

        // Create prescription
        const [result] = await db.query(
            'INSERT INTO Prescription (prescriptionNumber, appointmentId, patientName, doctorId, prescriptionDate, status) VALUES (?, ?, ?, ?, CURDATE(), ?)',
            [prescriptionNumber, appointmentId, patientName, doctorId, 'PENDING']
        );

        const prescriptionId = result.insertId;

        // Add prescription items
        for (const item of items) {
            // Get medicine name from ID
            const [medicine] = await db.query(
                'SELECT medicineName FROM Medicine WHERE medicineId = ?',
                [item.medicineId]
            );
            const medicineName = medicine.length > 0 ? medicine[0].medicineName : 'Unknown';

            await db.query(
                'INSERT INTO PrescriptionItem (prescriptionId, medicineName, quantity, dosage, frequency, duration) VALUES (?, ?, ?, ?, ?, ?)',
                [prescriptionId, medicineName, item.quantity, item.dosage, item.frequency, item.duration]
            );
        }

        res.status(201).json({ success: true, message: 'Prescription created', prescriptionId });
    } catch (error) {
        console.error('Create prescription error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Check stock before creating prescription
router.post('/api/prescriptions/check-stock', verifyToken, async (req, res) => {
    try {
        const { items } = req.body;
        const stockIssues = [];

        for (const item of items) {
            if (!item.medicineId) continue;

            const [medicine] = await db.query(
                'SELECT medicineName, currentStock FROM Medicine WHERE medicineId = ?',
                [item.medicineId]
            );

            if (medicine.length > 0 && medicine[0].currentStock < item.quantity) {
                stockIssues.push({
                    medicineName: medicine[0].medicineName,
                    available: medicine[0].currentStock,
                    requested: item.quantity
                });
            }
        }

        if (stockIssues.length > 0) {
            return res.json({ available: false, issues: stockIssues });
        }

        res.json({ available: true });
    } catch (error) {
        console.error('Stock check error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Update appointment hasPrescription flag
router.put('/api/appointments/:id/prescription', verifyToken, async (req, res) => {
    try {
        const { hasPrescription } = req.body;
        await db.query(
            'UPDATE Appointment SET hasPrescription = ? WHERE appointmentId = ?',
            [hasPrescription, req.params.id]
        );
        res.json({ success: true, message: 'Appointment updated' });
    } catch (error) {
        console.error('Update appointment error:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;