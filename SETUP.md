# Quick Setup Guide

## Step 1: Install Dependencies

Run this command from the project root:
```bash
npm run install-all
```

This will install dependencies for:
- Root project (concurrently, nodemon)
- Server (Express, SQLite, HubSpot SDK, OpenAI)
- Client (React, Material-UI, Chart.js)

## Step 2: Configure Environment Variables

1. Copy the example environment file:
```bash
cp server/env.example server/.env
```

2. Edit `server/.env` and add your API keys:
```
PORT=5000
HUBSPOT_API_KEY=your_actual_hubspot_api_key
OPENAI_API_KEY=your_actual_openai_api_key
NODE_ENV=development
```

### Getting API Keys:

**HubSpot API Key:**
1. Go to https://app.hubspot.com/
2. Navigate to Settings → Integrations → Private Apps
3. Create a new private app or use an existing one
4. Copy the API key

**OpenAI API Key:**
1. Go to https://platform.openai.com/api-keys
2. Sign up or log in
3. Create a new API key
4. Copy the key

**Note:** The app will work without these keys, but AI features and HubSpot integration will be disabled.

## Step 3: Start the Application

Run both frontend and backend together:
```bash
npm run dev
```

Or start them separately:
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

## Step 4: Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Health Check:** http://localhost:5000/api/health

## Features to Demo

1. **Dashboard Tab**: View expense statistics, charts, and AI insights
2. **Expenses Tab**: View, edit, and delete expenses
3. **Add Expense Tab**: Create new expenses with AI categorization
4. **HubSpot CRM Tab**: View and create HubSpot contacts/companies
5. **AI Insights Tab**: Get AI-powered insights and recommendations

## Troubleshooting

- **Port already in use**: Change PORT in `server/.env`
- **API errors**: Check that API keys are correctly set in `.env`
- **Database errors**: The SQLite database will be created automatically in `server/data/`

## Project Structure

```
expense-tracker/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   └── services/    # API service layer
├── server/              # Node.js backend
│   ├── routes/          # API routes
│   ├── database/        # Database setup
│   └── data/            # SQLite database (auto-created)
└── README.md            # Full documentation
```
