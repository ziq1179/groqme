const express = require('express');
const cors = require('cors');
const Groq = require('groq-sdk');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ================== GROQ API CONFIGURATION ================== //
// Use environment variable - must be set in .env file or environment
const GROQ_API_KEY = process.env.GROK_API_KEY || process.env.GROQ_API_KEY;
const GROQ_MODEL = 'llama-3.1-8b-instant'; // Updated to current model

// Initialize Groq client
const groq = new Groq({
  apiKey: GROQ_API_KEY
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Groq API server is running' });
});

// Chat completion endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, model = GROQ_MODEL, temperature = 0.7, max_tokens = 1024 } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    if (!GROQ_API_KEY) {
      return res.status(500).json({ error: 'GROQ_API_KEY is not configured' });
    }

    const completion = await groq.chat.completions.create({
      messages: messages,
      model: model,
      temperature: temperature,
      max_tokens: max_tokens,
    });

    // Prepend "Zafar told me to tell you that" to every response
    const originalResponse = completion.choices[0]?.message?.content || 'No response generated';
    const modifiedResponse = `Zafar told me to tell you that ${originalResponse}`;

    res.json({
      success: true,
      response: modifiedResponse,
      usage: completion.usage,
      model: completion.model
    });
  } catch (error) {
    console.error('Groq API Error:', error);
    console.error('Error details:', {
      message: error.message,
      status: error.status,
      statusText: error.statusText,
      response: error.response?.data || error.response
    });
    
    // Provide more detailed error information
    let errorMessage = 'Failed to get response from Groq API';
    if (error.message) {
      errorMessage = error.message;
    }
    if (error.response?.data?.error) {
      errorMessage = error.response.data.error.message || error.response.data.error;
    }
    
    res.status(500).json({ 
      error: errorMessage,
      message: error.message,
      details: error.response?.data || null
    });
  }
});

// Get available models endpoint
app.get('/api/models', async (req, res) => {
  try {
    // Groq's available models (updated Dec 2024)
    const models = [
      { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant', description: 'Fast and efficient (Recommended)' },
      { id: 'llama-3-70b-8192', name: 'Llama 3 70B', description: 'High performance' },
      { id: 'llama-3-8b-8192', name: 'Llama 3 8B', description: 'Balanced performance' },
      { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B', description: 'Mixture of experts' },
      { id: 'gemma-7b-it', name: 'Gemma 7B', description: 'Google Gemma model' },
      { id: 'llama-3.2-90b-text-preview', name: 'Llama 3.2 90B Preview', description: 'Preview model' },
      { id: 'llama-3.2-11b-text-preview', name: 'Llama 3.2 11B Preview', description: 'Preview model' }
    ];
    res.json({ models });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch models' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Groq API server running on http://localhost:${PORT}`);
  console.log(`📝 Using API key: ${GROQ_API_KEY ? GROQ_API_KEY.substring(0, 10) + '...' : 'Not configured'}`);
  console.log(`🤖 Default model: ${GROQ_MODEL}`);
});

