const express = require('express');
const router = express.Router();
const OpenAI = require('openai');
const { getDb } = require('../database/db');

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

let openai = null;
if (OPENAI_API_KEY) {
  openai = new OpenAI({ apiKey: OPENAI_API_KEY });
}

// Categorize expense using AI
router.post('/categorize', async (req, res) => {
  if (!openai) {
    return res.status(503).json({ 
      error: 'AI service not configured',
      fallback: 'Please configure OPENAI_API_KEY in .env file'
    });
  }

  try {
    const { description, amount } = req.body;

    if (!description) {
      return res.status(400).json({ error: 'Description is required' });
    }

    const prompt = `Categorize this expense based on the description: "${description}" (Amount: $${amount || 'N/A'})

Return ONLY a JSON object with this exact format:
{
  "category": "one of: Food, Transportation, Entertainment, Shopping, Bills, Healthcare, Education, Travel, Other",
  "confidence": 0.0-1.0,
  "reasoning": "brief explanation"
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are an expense categorization assistant. Always respond with valid JSON only.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 150
    });

    const responseText = completion.choices[0].message.content.trim();
    let result;
    
    try {
      // Try to parse JSON from response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      result = JSON.parse(jsonMatch ? jsonMatch[0] : responseText);
    } catch (parseError) {
      // Fallback categorization
      result = {
        category: categorizeFallback(description),
        confidence: 0.5,
        reasoning: 'Fallback categorization used'
      };
    }

    res.json(result);
  } catch (error) {
    console.error('AI categorization error:', error);
    // Fallback to rule-based categorization
    const fallback = categorizeFallback(req.body.description || '');
    res.json({
      category: fallback,
      confidence: 0.5,
      reasoning: 'Fallback categorization (AI service unavailable)'
    });
  }
});

// Get expense insights
router.get('/insights', async (req, res) => {
  const db = getDb();
  
  db.all('SELECT * FROM expenses ORDER BY date DESC LIMIT 50', [], async (err, expenses) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (expenses.length === 0) {
      return res.json({ insights: ['No expenses found. Start tracking your expenses!'] });
    }

    // Calculate basic statistics
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const avg = total / expenses.length;
    const byCategory = {};
    
    expenses.forEach(exp => {
      byCategory[exp.category] = (byCategory[exp.category] || 0) + exp.amount;
    });

    const topCategory = Object.entries(byCategory)
      .sort((a, b) => b[1] - a[1])[0];

    // Generate AI insights if available
    let aiInsights = [];
    if (openai && expenses.length > 5) {
      try {
        const prompt = `Analyze these expense patterns and provide 3-5 actionable insights:

Total expenses: $${total.toFixed(2)}
Average expense: $${avg.toFixed(2)}
Top category: ${topCategory[0]} ($${topCategory[1].toFixed(2)})
Number of expenses: ${expenses.length}

Recent expenses:
${expenses.slice(0, 10).map(e => `- $${e.amount} for ${e.description || e.category} on ${e.date}`).join('\n')}

Provide concise, actionable insights (one sentence each).`;

        const completion = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are a financial advisor providing expense insights.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 200
        });

        aiInsights = completion.choices[0].message.content
          .split('\n')
          .filter(line => line.trim().length > 0)
          .slice(0, 5);
      } catch (error) {
        console.error('AI insights error:', error);
      }
    }

    // Fallback insights
    const fallbackInsights = [
      `You've spent a total of $${total.toFixed(2)} across ${expenses.length} expenses`,
      `Your average expense is $${avg.toFixed(2)}`,
      `Top spending category: ${topCategory[0]} ($${topCategory[1].toFixed(2)})`,
      `Consider reviewing expenses in ${topCategory[0]} category for potential savings`
    ];

    res.json({
      insights: aiInsights.length > 0 ? aiInsights : fallbackInsights,
      statistics: {
        total,
        average: avg,
        count: expenses.length,
        topCategory: topCategory[0],
        topCategoryAmount: topCategory[1]
      }
    });
  });
});

// Get AI recommendations
router.post('/recommendations', async (req, res) => {
  const db = getDb();
  
  db.all('SELECT * FROM expenses ORDER BY date DESC', [], async (err, expenses) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (expenses.length === 0) {
      return res.json({ recommendations: ['Start tracking your expenses to get personalized recommendations!'] });
    }

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const byCategory = {};
    
    expenses.forEach(exp => {
      byCategory[exp.category] = (byCategory[exp.category] || 0) + exp.amount;
    });

    let recommendations = [];

    if (openai) {
      try {
        const prompt = `Based on these expense patterns, provide 3-5 specific, actionable recommendations to optimize spending:

Total: $${total.toFixed(2)}
Categories: ${Object.entries(byCategory).map(([cat, amt]) => `${cat}: $${amt.toFixed(2)}`).join(', ')}
Recent expenses: ${expenses.slice(0, 5).map(e => `$${e.amount} - ${e.description || e.category}`).join(', ')}

Provide practical, specific recommendations.`;

        const completion = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are a financial advisor providing expense optimization recommendations.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 250
        });

        recommendations = completion.choices[0].message.content
          .split('\n')
          .filter(line => line.trim().length > 0 && !line.match(/^\d+\./))
          .slice(0, 5);
      } catch (error) {
        console.error('AI recommendations error:', error);
      }
    }

    // Fallback recommendations
    if (recommendations.length === 0) {
      const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];
      recommendations = [
        `Review your ${topCategory[0]} expenses - they account for $${topCategory[1].toFixed(2)}`,
        'Set monthly budgets for each category to track spending',
        'Consider consolidating similar expenses to identify patterns',
        'Review recurring expenses and cancel unused subscriptions'
      ];
    }

    res.json({ recommendations });
  });
});

// Fallback categorization function
function categorizeFallback(description) {
  const desc = description.toLowerCase();
  
  if (desc.match(/(food|restaurant|grocery|dining|cafe|coffee|meal)/)) return 'Food';
  if (desc.match(/(uber|taxi|gas|fuel|parking|transport|metro|bus)/)) return 'Transportation';
  if (desc.match(/(movie|concert|game|entertainment|netflix|spotify)/)) return 'Entertainment';
  if (desc.match(/(shop|store|amazon|purchase|buy)/)) return 'Shopping';
  if (desc.match(/(bill|utility|electric|water|internet|phone)/)) return 'Bills';
  if (desc.match(/(doctor|hospital|pharmacy|medical|health)/)) return 'Healthcare';
  if (desc.match(/(course|book|education|school|tuition)/)) return 'Education';
  if (desc.match(/(hotel|flight|travel|vacation|trip)/)) return 'Travel';
  
  return 'Other';
}

module.exports = router;
