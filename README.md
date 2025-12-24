# Groq AI Interface

A modern, beautiful web interface for interacting with Groq's lightning-fast AI models.

## Features

- 🚀 **Fast AI Responses** - Powered by Groq's high-performance inference
- 🎨 **Modern UI** - Beautiful, responsive design
- 🤖 **Multiple Models** - Support for various Groq models (Llama, Mixtral, Gemma)
- ⚙️ **Customizable** - Adjust temperature and max tokens
- 💬 **Chat Interface** - Natural conversation flow
- 📱 **Responsive** - Works on desktop and mobile

## Setup

### Local Development

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure API Key**
   - Create a `.env` file in the root directory
   - Get your Groq API key from [Groq Console](https://console.groq.com/keys)
   - Add your API key to `.env`:
     ```
     GROQ_API_KEY=your_api_key_here
     ```

3. **Start the Server**
   ```bash
   npm start
   ```

4. **Open in Browser**
   - Navigate to `http://localhost:3000`
   - Start chatting with Groq AI!

### Deploy to Netlify

This app is ready to deploy to Netlify! See [NETLIFY_DEPLOY.md](./NETLIFY_DEPLOY.md) for detailed deployment instructions.

**Quick Deploy:**
1. Push your code to GitHub/GitLab/Bitbucket
2. Connect your repo to Netlify
3. Set `GROQ_API_KEY` environment variable in Netlify
4. Deploy!

The app uses Netlify serverless functions for the API endpoints.

## Available Models

- **Llama 3.1 70B Versatile** - Most capable model
- **Llama 3.1 8B Instant** - Fast and efficient
- **Llama 3 70B** - High performance
- **Llama 3 8B** - Balanced performance
- **Mixtral 8x7B** - Mixture of experts
- **Gemma 7B** - Google Gemma model

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/chat` - Send chat messages
- `GET /api/models` - Get available models

## Usage

1. Select a model from the dropdown
2. Adjust temperature (0-2) for creativity control
3. Set max tokens for response length
4. Type your message and press Enter or click Send
5. View the AI response in the chat

## Technologies

- **Backend**: Node.js, Express
- **Frontend**: HTML, CSS, JavaScript
- **AI**: Groq SDK

## License

MIT

