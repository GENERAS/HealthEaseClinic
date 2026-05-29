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