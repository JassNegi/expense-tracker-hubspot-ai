# Expense Tracker with HubSpot & AI Agent

A modern expense tracking application with HubSpot CRM integration and AI-powered features built using Cursor IDE.

## Features

- 📊 **Expense Tracking**: Add, edit, delete, and categorize expenses
- 🤖 **AI Agent**: Automatic expense categorization and intelligent insights
- 🔗 **HubSpot Integration**: Sync contacts and companies with HubSpot CRM
- 📈 **Analytics Dashboard**: Visual charts and expense summaries
- 💡 **Smart Recommendations**: AI-powered expense optimization suggestions
- 🎨 **Modern UI**: Beautiful, responsive design

## Tech Stack

- **Frontend**: React, Material-UI, Chart.js
- **Backend**: Node.js, Express
- **Database**: SQLite (can be easily switched to PostgreSQL/MySQL)
- **AI**: OpenAI API (or compatible)
- **CRM**: HubSpot API

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- HubSpot API key (get from HubSpot Developer Portal)
- OpenAI API key (or compatible AI service)

### Installation

1. Install dependencies:
```bash
npm run install-all
```

2. Configure environment variables:
```bash
cp server/.env.example server/.env
```

Edit `server/.env` and add your API keys:
```
HUBSPOT_API_KEY=your_hubspot_api_key
OPENAI_API_KEY=your_openai_api_key
PORT=5000
```

3. Start the development servers:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Project Structure

```
expense-tracker/
├── client/          # React frontend
├── server/          # Node.js backend
├── package.json     # Root package.json
└── README.md        # This file
```

## API Endpoints

### Expenses
- `GET /api/expenses` - Get all expenses
- `POST /api/expenses` - Create new expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### HubSpot Integration
- `GET /api/hubspot/contacts` - Get HubSpot contacts
- `POST /api/hubspot/contacts` - Create HubSpot contact
- `GET /api/hubspot/companies` - Get HubSpot companies

### AI Features
- `POST /api/ai/categorize` - Categorize expense using AI
- `GET /api/ai/insights` - Get expense insights
- `POST /api/ai/recommendations` - Get AI recommendations

## Demo Features Showcase

1. **Expense Management**: Add expenses with amount, category, date, and description
2. **AI Categorization**: Automatically categorize expenses using AI
3. **HubSpot Sync**: Link expenses to HubSpot contacts/companies
4. **Analytics**: View spending trends and category breakdowns
5. **Smart Insights**: Get AI-generated insights about your spending patterns

## License

MIT
