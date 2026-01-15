import React, { useState, useEffect } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  CircularProgress,
  Card,
  CardContent,
} from '@mui/material';
import {
  TrendingUp,
  Category,
  AttachMoney,
  Insights,
} from '@mui/icons-material';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from 'chart.js';
import { getExpenseStats, getAIInsights } from '../services/api';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

function Dashboard({ expenses, loading }) {
  const [stats, setStats] = useState(null);
  const [insights, setInsights] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [expenses]);

  const loadDashboardData = async () => {
    try {
      setLoadingStats(true);
      const [statsData, insightsData] = await Promise.all([
        getExpenseStats(),
        getAIInsights(),
      ]);
      setStats(statsData);
      setInsights(insightsData.insights || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  if (loading || loadingStats) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  const categoryData = stats?.byCategory || [];
  const monthlyData = stats?.monthly || [];

  const doughnutData = {
    labels: categoryData.map(item => item.category),
    datasets: [
      {
        data: categoryData.map(item => item.total),
        backgroundColor: [
          '#1976d2',
          '#dc004e',
          '#ed6c02',
          '#2e7d32',
          '#9c27b0',
          '#0288d1',
          '#d32f2f',
          '#f57c00',
        ],
      },
    ],
  };

  const barData = {
    labels: monthlyData.map(item => item.month),
    datasets: [
      {
        label: 'Monthly Spending',
        data: monthlyData.map(item => item.total),
        backgroundColor: '#1976d2',
      },
    ],
  };

  return (
    <Grid container spacing={3}>
      {/* Summary Cards */}
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" mb={1}>
              <AttachMoney color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">Total</Typography>
            </Box>
            <Typography variant="h4" color="primary">
              ${stats?.total?.toFixed(2) || '0.00'}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" mb={1}>
              <Category color="secondary" sx={{ mr: 1 }} />
              <Typography variant="h6">Categories</Typography>
            </Box>
            <Typography variant="h4" color="secondary">
              {categoryData.length}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" mb={1}>
              <TrendingUp color="success" sx={{ mr: 1 }} />
              <Typography variant="h6">Expenses</Typography>
            </Box>
            <Typography variant="h4" color="success.main">
              {expenses.length}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" mb={1}>
              <Insights color="warning" sx={{ mr: 1 }} />
              <Typography variant="h6">Avg/Expense</Typography>
            </Box>
            <Typography variant="h4" color="warning.main">
              ${expenses.length > 0 
                ? (stats?.total / expenses.length).toFixed(2) 
                : '0.00'}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Charts */}
      <Grid item xs={12} md={6}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Spending by Category
          </Typography>
          {categoryData.length > 0 ? (
            <Box sx={{ height: 300 }}>
              <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
            </Box>
          ) : (
            <Typography color="text.secondary" align="center" sx={{ mt: 4 }}>
              No category data available
            </Typography>
          )}
        </Paper>
      </Grid>

      <Grid item xs={12} md={6}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Monthly Trends
          </Typography>
          {monthlyData.length > 0 ? (
            <Box sx={{ height: 300 }}>
              <Bar data={barData} options={{ maintainAspectRatio: false }} />
            </Box>
          ) : (
            <Typography color="text.secondary" align="center" sx={{ mt: 4 }}>
              No monthly data available
            </Typography>
          )}
        </Paper>
      </Grid>

      {/* AI Insights */}
      {insights.length > 0 && (
        <Grid item xs={12}>
          <Paper sx={{ p: 3, bgcolor: 'primary.light', color: 'white' }}>
            <Typography variant="h6" gutterBottom>
              🤖 AI Insights
            </Typography>
            {insights.map((insight, index) => (
              <Typography key={index} variant="body1" sx={{ mb: 1 }}>
                • {insight}
              </Typography>
            ))}
          </Paper>
        </Grid>
      )}
    </Grid>
  );
}

export default Dashboard;
