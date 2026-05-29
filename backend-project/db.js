const mysql = require('mysql2');
const dotenv = require('dotenv');

// Load environment variables if .env exists
try {
    dotenv.config();
} catch (error) {
    console.log('No .env file found, using defaults');
}

// Create connection pool with fallback defaults
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'CAS',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const promisePool = pool.promise();

console.log('📦 Database connection pool created');

module.exports = promisePool;