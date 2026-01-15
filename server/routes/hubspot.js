const express = require('express');
const router = express.Router();
const axios = require('axios');

const HUBSPOT_API_KEY = process.env.HUBSPOT_API_KEY;
const HUBSPOT_BASE_URL = 'https://api.hubapi.com';

// Helper function to make HubSpot API calls
async function hubspotRequest(endpoint, method = 'GET', data = null) {
  if (!HUBSPOT_API_KEY) {
    throw new Error('HubSpot API key not configured');
  }

  try {
    const config = {
      method,
      url: `${HUBSPOT_BASE_URL}${endpoint}`,
      headers: {
        'Authorization': `Bearer ${HUBSPOT_API_KEY}`,
        'Content-Type': 'application/json'
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error('HubSpot API Error:', error.response?.data || error.message);
    throw error;
  }
}

// Get all contacts
router.get('/contacts', async (req, res) => {
  try {
    const data = await hubspotRequest('/crm/v3/objects/contacts?limit=100');
    res.json(data);
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to fetch HubSpot contacts',
      message: error.response?.data?.message || error.message 
    });
  }
});

// Create a contact
router.post('/contacts', async (req, res) => {
  try {
    const { email, firstName, lastName, phone, company } = req.body;
    
    const properties = {
      email: email || '',
      firstname: firstName || '',
      lastname: lastName || '',
      phone: phone || '',
      company: company || ''
    };

    const data = await hubspotRequest('/crm/v3/objects/contacts', 'POST', {
      properties
    });

    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to create HubSpot contact',
      message: error.response?.data?.message || error.message 
    });
  }
});

// Get all companies
router.get('/companies', async (req, res) => {
  try {
    const data = await hubspotRequest('/crm/v3/objects/companies?limit=100');
    res.json(data);
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to fetch HubSpot companies',
      message: error.response?.data?.message || error.message 
    });
  }
});

// Create a company
router.post('/companies', async (req, res) => {
  try {
    const { name, domain, industry } = req.body;
    
    const properties = {
      name: name || '',
      domain: domain || '',
      industry: industry || ''
    };

    const data = await hubspotRequest('/crm/v3/objects/companies', 'POST', {
      properties
    });

    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to create HubSpot company',
      message: error.response?.data?.message || error.message 
    });
  }
});

// Get contact by ID
router.get('/contacts/:id', async (req, res) => {
  try {
    const data = await hubspotRequest(`/crm/v3/objects/contacts/${req.params.id}`);
    res.json(data);
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to fetch HubSpot contact',
      message: error.response?.data?.message || error.message 
    });
  }
});

module.exports = router;
