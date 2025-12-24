exports.handler = async (event, context) => {
  // Handle CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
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

  // Only allow GET
  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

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

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ models }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Failed to fetch models' }),
    };
  }
};

