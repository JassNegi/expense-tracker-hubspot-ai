import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Container, AppBar, Toolbar, Typography, Box, Tabs, Tab } from '@mui/material';
import ExpenseList from './components/ExpenseList';
import ExpenseForm from './components/ExpenseForm';
import Dashboard from './components/Dashboard';
import HubSpotIntegration from './components/HubSpotIntegration';
import AIPanel from './components/AIPanel';
import { getExpenses } from './services/api';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
});

function App() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const data = await getExpenses();
      setExpenses(data);
    } catch (error) {
      console.error('Error loading expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            💰 Expense Tracker
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            HubSpot + AI Agent
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Dashboard" />
            <Tab label="Expenses" />
            <Tab label="Add Expense" />
            <Tab label="HubSpot CRM" />
            <Tab label="AI Insights" />
          </Tabs>
        </Box>

        {tabValue === 0 && (
          <Dashboard expenses={expenses} loading={loading} />
        )}
        {tabValue === 1 && (
          <ExpenseList 
            expenses={expenses} 
            loading={loading} 
            onExpenseUpdate={loadExpenses}
          />
        )}
        {tabValue === 2 && (
          <ExpenseForm onExpenseAdded={loadExpenses} />
        )}
        {tabValue === 3 && (
          <HubSpotIntegration />
        )}
        {tabValue === 4 && (
          <AIPanel expenses={expenses} />
        )}
      </Container>
    </ThemeProvider>
  );
}

export default App;
