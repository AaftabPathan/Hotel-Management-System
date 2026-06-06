const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: parseInt(process.env.DB_PORT || '3306'),
};

let pool;

async function initializeDatabase() {
  console.log('Connecting to MySQL server to check/initialize database...');
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    
    // Create database if not exists
    const dbName = process.env.DB_NAME || 'hotel_management';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    console.log(`Database '${dbName}' verified/created.`);
    
    // Switch to database
    await connection.query(`USE \`${dbName}\`;`);

    // Check if tables already exist (e.g. users table)
    const [tables] = await connection.query(`SHOW TABLES LIKE 'users';`);
    
    if (tables.length === 0) {
      console.log('Tables do not exist. Initializing schema...');
      
      // Load and execute schema.sql
      const schemaPath = path.join(__dirname, '../../database/schema.sql');
      if (fs.existsSync(schemaPath)) {
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');
        await executeMultiQuery(connection, schemaSql);
        console.log('Schema initialized successfully.');
      } else {
        console.warn('schema.sql file not found. Skipping auto-initialization.');
      }

      // Load and execute sample_data.sql (if tables created)
      const sampleDataPath = path.join(__dirname, '../../database/sample_data.sql');
      if (fs.existsSync(sampleDataPath)) {
        const sampleSql = fs.readFileSync(sampleDataPath, 'utf8');
        await executeMultiQuery(connection, sampleSql);
        console.log('Sample data seeded successfully.');
      } else {
        console.warn('sample_data.sql file not found. Skipping seeding.');
      }
    } else {
      console.log('Database tables already exist. Skipping schema initialization.');
    }
  } catch (err) {
    console.error('Database initialization failed:', err.message);
  } finally {
    if (connection) await connection.end();
  }

  // Create connection pool for the app to use
  pool = mysql.createPool({
    ...dbConfig,
    database: process.env.DB_NAME || 'hotel_management',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
}

// Helper to execute SQL scripts with multiple statements
async function executeMultiQuery(connection, sqlText) {
  // Simple regex to split by semicolons, ignoring comments and empty lines
  const statements = sqlText
    .split(/;(?=(?:[^']*'[^']*')*[^']*$)/) // split by semicolon not inside single quotes
    .map(stmt => stmt.trim())
    .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

  for (const statement of statements) {
    try {
      await connection.query(statement);
    } catch (err) {
      // Ignore database creation errors if already handled
      if (!statement.toLowerCase().startsWith('create database') && !statement.toLowerCase().startsWith('use')) {
        console.error('Error executing query:', statement.substring(0, 100) + '...');
        console.error('MySQL Error:', err.message);
      }
    }
  }
}

// Wrapper for query execution
async function query(sql, params) {
  if (!pool) {
    throw new Error('Database pool not initialized. Call initializeDatabase first.');
  }
  const [results] = await pool.execute(sql, params);
  return results;
}

module.exports = {
  initializeDatabase,
  query,
  getPool: () => pool
};
