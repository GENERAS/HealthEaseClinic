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

module.exports = router;