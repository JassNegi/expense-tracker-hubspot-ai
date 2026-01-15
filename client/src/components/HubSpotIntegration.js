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
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import {
  Add,
  Business,
  Person,
  Link as LinkIcon,
} from '@mui/icons-material';
import {
  getHubSpotContacts,
  createHubSpotContact,
  getHubSpotCompanies,
  createHubSpotCompany,
} from '../services/api';

function HubSpotIntegration() {
  const [contacts, setContacts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [contactDialog, setContactDialog] = useState(false);
  const [companyDialog, setCompanyDialog] = useState(false);
  const [contactForm, setContactForm] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    company: '',
  });
  const [companyForm, setCompanyForm] = useState({
    name: '',
    domain: '',
    industry: '',
  });

  useEffect(() => {
    loadHubSpotData();
  }, []);

  const loadHubSpotData = async () => {
    try {
      setLoading(true);
      setError('');
      const [contactsData, companiesData] = await Promise.all([
        getHubSpotContacts().catch(() => ({ results: [] })),
        getHubSpotCompanies().catch(() => ({ results: [] })),
      ]);
      setContacts(contactsData.results || []);
      setCompanies(companiesData.results || []);
    } catch (err) {
      setError('Failed to load HubSpot data. Make sure HubSpot API key is configured.');
      console.error('HubSpot error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContact = async () => {
    try {
      await createHubSpotContact(contactForm);
      setContactDialog(false);
      setContactForm({ email: '', firstName: '', lastName: '', phone: '', company: '' });
      loadHubSpotData();
    } catch (err) {
      alert('Failed to create contact: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleCreateCompany = async () => {
    try {
      await createHubSpotCompany(companyForm);
      setCompanyDialog(false);
      setCompanyForm({ name: '', domain: '', industry: '' });
      loadHubSpotData();
    } catch (err) {
      alert('Failed to create company: ' + (err.response?.data?.message || err.message));
    }
  };

  if (loading && contacts.length === 0 && companies.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Contacts Section */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  <Person sx={{ mr: 1, verticalAlign: 'middle' }} />
                  HubSpot Contacts
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<Add />}
                  onClick={() => setContactDialog(true)}
                >
                  Add Contact
                </Button>
              </Box>

              {contacts.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                  No contacts found. Add one to get started!
                </Typography>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Name</TableCell>
                        <TableCell>Email</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {contacts.slice(0, 5).map((contact) => (
                        <TableRow key={contact.id}>
                          <TableCell>
                            {contact.properties?.firstname || ''} {contact.properties?.lastname || ''}
                          </TableCell>
                          <TableCell>{contact.properties?.email || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Companies Section */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  <Business sx={{ mr: 1, verticalAlign: 'middle' }} />
                  HubSpot Companies
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<Add />}
                  onClick={() => setCompanyDialog(true)}
                >
                  Add Company
                </Button>
              </Box>

              {companies.length === 0 ? (
                <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                  No companies found. Add one to get started!
                </Typography>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Name</TableCell>
                        <TableCell>Domain</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {companies.slice(0, 5).map((company) => (
                        <TableRow key={company.id}>
                          <TableCell>{company.properties?.name || '-'}</TableCell>
                          <TableCell>{company.properties?.domain || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Info Card */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3, bgcolor: 'info.light', color: 'white' }}>
            <Typography variant="h6" gutterBottom>
              <LinkIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              HubSpot Integration
            </Typography>
            <Typography variant="body2">
              Connect your expenses to HubSpot contacts and companies. This integration allows you to
              track business expenses associated with specific clients or companies in your CRM.
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Create Contact Dialog */}
      <Dialog open={contactDialog} onClose={() => setContactDialog(false)}>
        <DialogTitle>Create HubSpot Contact</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, minWidth: 400 }}>
            <TextField
              label="Email"
              value={contactForm.email}
              onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
              required
            />
            <TextField
              label="First Name"
              value={contactForm.firstName}
              onChange={(e) => setContactForm({ ...contactForm, firstName: e.target.value })}
            />
            <TextField
              label="Last Name"
              value={contactForm.lastName}
              onChange={(e) => setContactForm({ ...contactForm, lastName: e.target.value })}
            />
            <TextField
              label="Phone"
              value={contactForm.phone}
              onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
            />
            <TextField
              label="Company"
              value={contactForm.company}
              onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setContactDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateContact} variant="contained">
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Company Dialog */}
      <Dialog open={companyDialog} onClose={() => setCompanyDialog(false)}>
        <DialogTitle>Create HubSpot Company</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, minWidth: 400 }}>
            <TextField
              label="Company Name"
              value={companyForm.name}
              onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
              required
            />
            <TextField
              label="Domain"
              value={companyForm.domain}
              onChange={(e) => setCompanyForm({ ...companyForm, domain: e.target.value })}
            />
            <TextField
              label="Industry"
              value={companyForm.industry}
              onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCompanyDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateCompany} variant="contained">
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default HubSpotIntegration;
