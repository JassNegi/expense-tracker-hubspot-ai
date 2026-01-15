const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, '../data/expenses.db');

let db = null;

function initDatabase() {
  db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
      console.error('Error opening database:', err.message);
      return;
    }
    console.log('✅ Connected to SQLite database');
    createTables();
  });
}

function createTables() {
  const expensesTable = `
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      date TEXT NOT NULL,
      hubspot_contact_id TEXT,
      hubspot_company_id TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `;

  db.run(expensesTable, (err) => {
    if (err) {
      console.error('Error creating expenses table:', err.message);
    } else {
      console.log('✅ Expenses table ready');
    }
  });
}

function getDb() {
  if (!db) {
    initDatabase();
  }
  return db;
}

module.exports = { initDatabase, getDb };
