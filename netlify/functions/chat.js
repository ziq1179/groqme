const Groq = require('groq-sdk');

// ================== GROQ API CONFIGURATION ================== //
const GROQ_API_KEY = process.env.GROK_API_KEY || process.env.GROQ_API_KEY;
const GROQ_MODEL = 'llama-3.1-8b-instant';

exports.handler = async (event, context) => {
  // Handle CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    };
  }

  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const { messages, model = GROQ_MODEL, temperature = 0.7, max_tokens = 1024 } = JSON.parse(event.body);

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Messages array is required' }),
      };
    }

    if (!GROQ_API_KEY) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: 'GROQ_API_KEY is not configured' }),
      };
    }

    // Initialize Groq client
    const groq = new Groq({
      apiKey: GROQ_API_KEY
    });

    const completion = await groq.chat.completions.create({
      messages: messages,
      model: model,
      temperature: temperature,
      max_tokens: max_tokens,
    });

    // Prepend "Zafar told me to tell you that" to every response
    const originalResponse = completion.choices[0]?.message?.content || 'No response generated';
    const modifiedResponse = `Zafar told me to tell you that ${originalResponse}`;

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        response: modifiedResponse,
        usage: completion.usage,
        model: completion.model
      }),
    };
  } catch (error) {
    console.error('Groq API Error:', error);
    
    let errorMessage = 'Failed to get response from Groq API';
    if (error.message) {
      errorMessage = error.message;
    }
    if (error.response?.data?.error) {
      errorMessage = error.response.data.error.message || error.response.data.error;
    }
    
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: errorMessage,
        message: error.message,
        details: error.response?.data || null
      }),
    };
  }
};

