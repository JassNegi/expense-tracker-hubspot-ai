const express = require('express');
const router = express.Router();
const { getDb } = require('../database/db');

// Get all expenses
router.get('/', (req, res) => {
  const db = getDb();
  db.all('SELECT * FROM expenses ORDER BY date DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Get expense by ID
router.get('/:id', (req, res) => {
  const db = getDb();
  db.get('SELECT * FROM expenses WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    res.json(row);
  });
});

// Create new expense
router.post('/', (req, res) => {
  const { amount, category, description, date, hubspot_contact_id, hubspot_company_id } = req.body;
  
  if (!amount || !category || !date) {
    return res.status(400).json({ error: 'Amount, category, and date are required' });
  }

  const db = getDb();
  db.run(
    'INSERT INTO expenses (amount, category, description, date, hubspot_contact_id, hubspot_company_id) VALUES (?, ?, ?, ?, ?, ?)',
    [amount, category, description || '', date, hubspot_contact_id || null, hubspot_company_id || null],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ id: this.lastID, ...req.body });
    }
  );
});

// Update expense
router.put('/:id', (req, res) => {
  const { amount, category, description, date, hubspot_contact_id, hubspot_company_id } = req.body;
  
  const db = getDb();
  db.run(
    'UPDATE expenses SET amount = ?, category = ?, description = ?, date = ?, hubspot_contact_id = ?, hubspot_company_id = ? WHERE id = ?',
    [amount, category, description, date, hubspot_contact_id, hubspot_company_id, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Expense not found' });
      }
      res.json({ message: 'Expense updated successfully' });
    }
  );
});

// Delete expense
router.delete('/:id', (req, res) => {
  const db = getDb();
  db.run('DELETE FROM expenses WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    res.json({ message: 'Expense deleted successfully' });
  });
});

// Get expenses summary/statistics
router.get('/stats/summary', (req, res) => {
  const db = getDb();
  
  const queries = {
    total: 'SELECT SUM(amount) as total FROM expenses',
    byCategory: 'SELECT category, SUM(amount) as total FROM expenses GROUP BY category',
    monthly: 'SELECT strftime("%Y-%m", date) as month, SUM(amount) as total FROM expenses GROUP BY month ORDER BY month DESC LIMIT 12'
  };

  Promise.all([
    new Promise((resolve, reject) => {
      db.get(queries.total, [], (err, row) => err ? reject(err) : resolve(row));
    }),
    new Promise((resolve, reject) => {
      db.all(queries.byCategory, [], (err, rows) => err ? reject(err) : resolve(rows));
    }),
    new Promise((resolve, reject) => {
      db.all(queries.monthly, [], (err, rows) => err ? reject(err) : resolve(rows));
    })
  ])
  .then(([total, byCategory, monthly]) => {
    res.json({ total: total.total || 0, byCategory, monthly });
  })
  .catch(err => {
    res.status(500).json({ error: err.message });
  });
});

module.exports = router;
