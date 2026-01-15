import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Expenses API
export const getExpenses = () => api.get('/expenses').then(res => res.data);
export const getExpense = (id) => api.get(`/expenses/${id}`).then(res => res.data);
export const createExpense = (expense) => api.post('/expenses', expense).then(res => res.data);
export const updateExpense = (id, expense) => api.put(`/expenses/${id}`, expense).then(res => res.data);
export const deleteExpense = (id) => api.delete(`/expenses/${id}`).then(res => res.data);
export const getExpenseStats = () => api.get('/expenses/stats/summary').then(res => res.data);

// HubSpot API
export const getHubSpotContacts = () => api.get('/hubspot/contacts').then(res => res.data);
export const createHubSpotContact = (contact) => api.post('/hubspot/contacts', contact).then(res => res.data);
export const getHubSpotCompanies = () => api.get('/hubspot/companies').then(res => res.data);
export const createHubSpotCompany = (company) => api.post('/hubspot/companies', company).then(res => res.data);
export const getHubSpotContact = (id) => api.get(`/hubspot/contacts/${id}`).then(res => res.data);

// AI API
export const categorizeExpense = (description, amount) => 
  api.post('/ai/categorize', { description, amount }).then(res => res.data);
export const getAIInsights = () => api.get('/ai/insights').then(res => res.data);
export const getAIRecommendations = () => api.post('/ai/recommendations').then(res => res.data);

export default api;
