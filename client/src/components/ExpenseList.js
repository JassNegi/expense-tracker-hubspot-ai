import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Box,
  Typography,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
} from '@mui/material';
import {
  Edit,
  Delete,
  AttachMoney,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { updateExpense, deleteExpense } from '../services/api';

function ExpenseList({ expenses, loading, onExpenseUpdate }) {
  const [editDialog, setEditDialog] = React.useState({ open: false, expense: null });
  const [editForm, setEditForm] = React.useState({});

  const handleEdit = (expense) => {
    setEditForm({
      amount: expense.amount,
      category: expense.category,
      description: expense.description || '',
      date: expense.date,
    });
    setEditDialog({ open: true, expense });
  };

  const handleSaveEdit = async () => {
    try {
      await updateExpense(editDialog.expense.id, editForm);
      setEditDialog({ open: false, expense: null });
      onExpenseUpdate();
    } catch (error) {
      console.error('Error updating expense:', error);
      alert('Failed to update expense');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await deleteExpense(id);
        onExpenseUpdate();
      } catch (error) {
        console.error('Error deleting expense:', error);
        alert('Failed to delete expense');
      }
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      Food: 'primary',
      Transportation: 'secondary',
      Entertainment: 'error',
      Shopping: 'warning',
      Bills: 'info',
      Healthcare: 'success',
      Education: 'default',
      Travel: 'primary',
      Other: 'default',
    };
    return colors[category] || 'default';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (expenses.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <AttachMoney sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          No expenses yet
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Start tracking your expenses by adding one!
        </Typography>
      </Paper>
    );
  }

  return (
    <>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Category</TableCell>
              <TableCell align="right">Amount</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {expenses.map((expense) => (
              <TableRow key={expense.id} hover>
                <TableCell>
                  {format(new Date(expense.date), 'MMM dd, yyyy')}
                </TableCell>
                <TableCell>{expense.description || '-'}</TableCell>
                <TableCell>
                  <Chip
                    label={expense.category}
                    color={getCategoryColor(expense.category)}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body1" fontWeight="bold">
                    ${expense.amount.toFixed(2)}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    onClick={() => handleEdit(expense)}
                    color="primary"
                  >
                    <Edit />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDelete(expense.id)}
                    color="error"
                  >
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Edit Dialog */}
      <Dialog open={editDialog.open} onClose={() => setEditDialog({ open: false, expense: null })}>
        <DialogTitle>Edit Expense</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Amount"
              type="number"
              value={editForm.amount || ''}
              onChange={(e) => setEditForm({ ...editForm, amount: parseFloat(e.target.value) })}
              fullWidth
            />
            <TextField
              label="Category"
              value={editForm.category || ''}
              onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
              fullWidth
              select
              SelectProps={{ native: true }}
            >
              <option value="">Select Category</option>
              <option value="Food">Food</option>
              <option value="Transportation">Transportation</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Shopping">Shopping</option>
              <option value="Bills">Bills</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Education">Education</option>
              <option value="Travel">Travel</option>
              <option value="Other">Other</option>
            </TextField>
            <TextField
              label="Description"
              value={editForm.description || ''}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Date"
              type="date"
              value={editForm.date || ''}
              onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog({ open: false, expense: null })}>
            Cancel
          </Button>
          <Button onClick={handleSaveEdit} variant="contained" color="primary">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default ExpenseList;
