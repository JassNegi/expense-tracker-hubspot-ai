import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  Chip,
} from '@mui/material';
import {
  AutoAwesome,
  Insights,
  Lightbulb,
  Psychology,
} from '@mui/icons-material';
import { getAIInsights, getAIRecommendations } from '../services/api';

function AIPanel({ expenses }) {
  const [insights, setInsights] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadInsights = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getAIInsights();
      setInsights(data.insights || []);
    } catch (err) {
      setError('Failed to load AI insights. Make sure OpenAI API key is configured.');
      console.error('AI insights error:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getAIRecommendations();
      setRecommendations(data.recommendations || []);
    } catch (err) {
      setError('Failed to load AI recommendations. Make sure OpenAI API key is configured.');
      console.error('AI recommendations error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (expenses.length > 0) {
      loadInsights();
    }
  }, [expenses]);

  return (
    <Box>
      {error && (
        <Alert severity="info" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* AI Insights */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  <Insights sx={{ mr: 1, verticalAlign: 'middle' }} />
                  AI Insights
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={loadInsights}
                  disabled={loading || expenses.length === 0}
                >
                  Refresh
                </Button>
              </Box>

              {loading ? (
                <Box display="flex" justifyContent="center" py={4}>
                  <CircularProgress />
                </Box>
              ) : insights.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                  {expenses.length === 0
                    ? 'Add some expenses to get AI insights!'
                    : 'No insights available'}
                </Typography>
              ) : (
                <List>
                  {insights.map((insight, index) => (
                    <ListItem key={index}>
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <AutoAwesome fontSize="small" color="primary" />
                            <Typography variant="body1">{insight}</Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* AI Recommendations */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  <Lightbulb sx={{ mr: 1, verticalAlign: 'middle' }} />
                  AI Recommendations
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={loadRecommendations}
                  disabled={loading || expenses.length === 0}
                >
                  Get Recommendations
                </Button>
              </Box>

              {loading ? (
                <Box display="flex" justifyContent="center" py={4}>
                  <CircularProgress />
                </Box>
              ) : recommendations.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                  {expenses.length === 0
                    ? 'Add some expenses to get AI recommendations!'
                    : 'Click "Get Recommendations" to see AI-powered suggestions'}
                </Typography>
              ) : (
                <List>
                  {recommendations.map((rec, index) => (
                    <ListItem key={index}>
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <Psychology fontSize="small" color="secondary" />
                            <Typography variant="body1">{rec}</Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* AI Features Info */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3, bgcolor: 'secondary.light', color: 'white' }}>
            <Typography variant="h6" gutterBottom>
              <AutoAwesome sx={{ mr: 1, verticalAlign: 'middle' }} />
              AI Agent Features
            </Typography>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} md={4}>
                <Chip
                  label="Smart Categorization"
                  sx={{ bgcolor: 'white', color: 'secondary.main', mb: 1 }}
                />
                <Typography variant="body2">
                  Automatically categorize expenses based on descriptions using AI
                </Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Chip
                  label="Expense Insights"
                  sx={{ bgcolor: 'white', color: 'secondary.main', mb: 1 }}
                />
                <Typography variant="body2">
                  Get intelligent insights about your spending patterns and trends
                </Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Chip
                  label="Smart Recommendations"
                  sx={{ bgcolor: 'white', color: 'secondary.main', mb: 1 }}
                />
                <Typography variant="body2">
                  Receive AI-powered recommendations to optimize your expenses
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default AIPanel;
