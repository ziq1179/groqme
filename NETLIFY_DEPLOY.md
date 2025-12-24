# Deploying to Netlify

This guide will help you deploy your Groq AI Interface to Netlify.

## Prerequisites

1. A Netlify account (sign up at [netlify.com](https://www.netlify.com))
2. Your Groq API key
3. Git repository (GitHub, GitLab, or Bitbucket)

## Deployment Steps

### Option 1: Deploy via Netlify UI (Recommended)

1. **Push your code to GitHub/GitLab/Bitbucket**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Connect to Netlify**
   - Go to [app.netlify.com](https://app.netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect your Git provider and select your repository

3. **Configure Build Settings**
   - Build command: `npm install` (or leave empty)
   - Publish directory: `public`
   - Functions directory: `netlify/functions`

4. **Set Environment Variables**
   - Go to Site settings → Environment variables
   - Add: `GROQ_API_KEY` = `your_groq_api_key_here`
   - (Optional) Add: `GROK_API_KEY` = `your_groq_api_key_here` (for compatibility)

5. **Deploy**
   - Click "Deploy site"
   - Wait for deployment to complete
   - Your site will be live at `https://your-site-name.netlify.app`

### Option 2: Deploy via Netlify CLI

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**
   ```bash
   netlify login
   ```

3. **Initialize and Deploy**
   ```bash
   netlify init
   # Follow the prompts:
   # - Create & configure a new site
   # - Team: Select your team
   # - Site name: (optional, or press enter for random)
   # - Build command: npm install (or leave empty)
   # - Directory to deploy: public
   # - Functions folder: netlify/functions
   ```

4. **Set Environment Variables**
   ```bash
   netlify env:set GROQ_API_KEY "your_groq_api_key_here"
   ```

5. **Deploy**
   ```bash
   netlify deploy --prod
   ```

## Environment Variables

Make sure to set these in Netlify:

- `GROQ_API_KEY` - Your Groq API key (required)
- `GROK_API_KEY` - Alternative name for compatibility (optional)

To set via Netlify UI:
1. Go to Site settings → Environment variables
2. Click "Add variable"
3. Add `GROQ_API_KEY` and your API key value
4. Click "Save"

To set via CLI:
```bash
netlify env:set GROQ_API_KEY "your_api_key"
```

## Project Structure

```
groqapp/
├── netlify/
│   └── functions/
│       ├── chat.js          # Chat API endpoint
│       └── models.js         # Models API endpoint
├── public/
│   ├── index.html
│   ├── app.js
│   ├── styles.css
│   └── _redirects
├── netlify.toml             # Netlify configuration
├── package.json
└── README.md
```

## Testing Locally with Netlify Dev

1. **Install Netlify CLI** (if not already installed)
   ```bash
   npm install -g netlify-cli
   ```

2. **Run Netlify Dev**
   ```bash
   netlify dev
   ```

   This will:
   - Start a local server
   - Run your Netlify functions
   - Simulate the Netlify environment

3. **Access your site**
   - Open `http://localhost:8888` in your browser

## Troubleshooting

### Functions not working
- Check that `netlify/functions` directory exists
- Verify `netlify.toml` has correct function path
- Check Netlify function logs in the dashboard

### Environment variables not working
- Make sure variables are set in Netlify dashboard
- Redeploy after adding environment variables
- Check variable names match exactly (case-sensitive)

### CORS errors
- Functions already include CORS headers
- If issues persist, check browser console for specific errors

### Build fails
- Check Node.js version (should be 18+)
- Verify all dependencies are in `package.json`
- Check build logs in Netlify dashboard

## Custom Domain

1. Go to Site settings → Domain management
2. Click "Add custom domain"
3. Follow the DNS configuration instructions
4. Netlify will provide SSL certificate automatically

## Continuous Deployment

Once connected to Git:
- Every push to your main branch triggers a new deployment
- You can configure branch deploys in Site settings
- Preview deployments are created for pull requests

## Support

- Netlify Docs: https://docs.netlify.com
- Netlify Community: https://community.netlify.com
- Groq API Docs: https://console.groq.com/docs

