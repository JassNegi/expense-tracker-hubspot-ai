import React, { useState } from 'react';
import {
  Paper,
  TextField,
  Button,
  Box,
  Typography,
  MenuItem,
  Grid,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Add, AutoAwesome } from '@mui/icons-material';
import { createExpense, categorizeExpense } from '../services/api';
import { format } from 'date-fns';

const CATEGORIES = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Healthcare',
  'Education',
  'Travel',
  'Other',
];

function ExpenseForm({ onExpenseAdded }) {
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  });
  const [loading, setLoading] = useState(false);
  const [aiCategorizing, setAiCategorizing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAICategorize = async () => {
    if (!formData.description) {
      setMessage({ type: 'warning', text: 'Please enter a description first' });
      return;
    }

    try {
      setAiCategorizing(true);
      const result = await categorizeExpense(formData.description, formData.amount);
      setFormData({
        ...formData,
        category: result.category || formData.category,
      });
      setMessage({
        type: 'success',
        text: `AI categorized as: ${result.category} (${(result.confidence * 100).toFixed(0)}% confidence)`,
      });
    } catch (error) {
      console.error('AI categorization error:', error);
      setMessage({
        type: 'info',
        text: 'AI categorization unavailable. Please select category manually.',
      });
    } finally {
      setAiCategorizing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.amount || !formData.category || !formData.date) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      return;
    }

    try {
      setLoading(true);
      await createExpense({
        ...formData,
        amount: parseFloat(formData.amount),
      });
      setFormData({
        amount: '',
        category: '',
        description: '',
        date: format(new Date(), 'yyyy-MM-dd'),
      });
      setMessage({ type: 'success', text: 'Expense added successfully!' });
      onExpenseAdded();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Error creating expense:', error);
      setMessage({ type: 'error', text: 'Failed to add expense. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper sx={{ p: 4 }}>
      <Typography variant="h5" gutterBottom>
        Add New Expense
      </Typography>

      {message.text && (
        <Alert severity={message.type} sx={{ mb: 3 }}>
          {message.text}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Amount"
              name="amount"
              type="number"
              value={formData.amount}
              onChange={handleChange}
              required
              inputProps={{ step: '0.01', min: '0' }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              required
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              multiline
              rows={2}
              placeholder="e.g., Lunch at restaurant, Uber ride, etc."
            />
          </Grid>

          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              select
              label="Category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              {CATEGORIES.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} md={4}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={aiCategorizing ? <CircularProgress size={20} /> : <AutoAwesome />}
              onClick={handleAICategorize}
              disabled={aiCategorizing || !formData.description}
              sx={{ height: '56px' }}
            >
              {aiCategorizing ? 'Categorizing...' : 'AI Categorize'}
            </Button>
          </Grid>

          <Grid item xs={12}>
            <Box display="flex" justifyContent="flex-end" gap={2}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Add />}
                disabled={loading}
                size="large"
              >
                {loading ? 'Adding...' : 'Add Expense'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Paper>
  );
}

export default ExpenseForm;
