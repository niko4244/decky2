# DeckCraft V26 Fixed - Project Setup

## Overview
DeckCraft is an AI-powered skateboard deck design generator that creates custom deck artwork using OpenAI's image generation API. The application combines React frontend with a Node.js backend to provide an interactive design experience.

## Recent Changes
- **2025-09-13**: Successfully imported from GitHub and set up for Replit environment
- Created missing `server.mjs` file from documented code
- Configured server to run on port 5000 with proper host settings for Replit
- Fixed Gemini integration (currently disabled due to API limitations)
- Set up deployment configuration for Replit's autoscale platform
- Moved environment file to example format to prevent API key exposure

## Project Architecture
- **Frontend**: React application using CDN-loaded dependencies (React 18, TailwindCSS)
- **Backend**: Node.js HTTP server with custom API endpoints
- **Static Files**: Served from `/static` directory
- **API Endpoints**: `/api/describe` (image analysis) and `/api/generate` (image creation)

### Key Features
- City-themed skateboard deck designs (special Golden, Colorado template)
- Band/music-themed designs
- Custom image upload and styling
- User-provided or server-side API key support
- Download designs as PNG files

### File Structure
```
/
├── server.mjs          # Main Node.js server
├── package.json        # Node.js project configuration
├── .env.local.example  # Environment variables template
├── static/
│   ├── index.html      # Main React application
│   └── app.js          # React components and logic
└── replit.md          # This documentation
```

## User Preferences
- Application requires OpenAI API key for full functionality
- Gemini integration temporarily disabled due to API endpoint limitations
- Users can provide their own API keys via the Settings modal
- Server-side keys can be configured via Replit Secrets

## API Integration Requirements
To use this application, you'll need:
1. An OpenAI API key (for image generation and description)
2. Optional: Gemini API key (currently not functional)

### Setting up API Keys
1. Go to Settings in the application interface
2. Enter your OpenAI API key
3. The key is stored locally in your browser
4. Alternatively, configure server-side keys in Replit Secrets:
   - `OPENAI_API_KEY`
   - `GEMINI_API_KEY` (future use)

## Deployment Status
- **Development**: ✅ Running on port 5000
- **Production**: Configured for Replit autoscale deployment
- **Security**: API keys should be managed through Replit Secrets for production use

## Known Issues
- Browser console shows TailwindCSS CDN warning (development only)
- Minor JavaScript loading error on initial page load (doesn't affect functionality)
- Gemini image generation temporarily disabled

## Next Steps for Users
1. Obtain an OpenAI API key from https://platform.openai.com/
2. Configure the key in the application Settings
3. Start creating custom skateboard deck designs!