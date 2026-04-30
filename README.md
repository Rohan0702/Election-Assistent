# Election Assistant

A Next.js application that helps users understand election processes in a neutral, factual way. The app includes an AI chat assistant, a basic voter eligibility checker, an election timeline, and a searchable glossary of election terms.

## Features

- Neutral election-process chat powered by Google Gemini, with static fallback responses when an API key is not configured.
- Auth0 authentication routes for login and signup.
- MongoDB-backed users, chat sessions, and messages when database and Auth0 settings are available.
- Optional Upstash Redis rate limiting for API routes.
- Voting eligibility checker for basic readiness guidance.
- Searchable election glossary and timeline pages.
- Guardrails that avoid political opinions, candidate recommendations, and voter-influence answers.

## Tech Stack

- Next.js 14 App Router
- React 18
- TypeScript
- Tailwind CSS
- Auth0 Next.js SDK
- Google Generative AI SDK
- MongoDB with Mongoose
- Upstash Redis rate limiting
- Zustand, Framer Motion, Lucide React

## Project Structure

```text
app/                  Next.js routes and layouts
app/api/chat/         Chat API endpoint
components/chat/      Chat UI components
lib/                  Gemini, MongoDB, sanitization, and validation helpers
models/               Mongoose models
store/                Client state store
public/               Static assets
```

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Environment Variables

Create a `.env.local` file in the project root when you want full API, auth, persistence, and rate-limit behavior.

```env
GOOGLE_API_KEY=your_google_gemini_api_key
# or
GEMINI_API_KEY=your_google_gemini_api_key

MONGODB_URI=your_mongodb_connection_string

AUTH0_SECRET=your_auth0_secret
AUTH0_BASE_URL=http://localhost:3000
AUTH0_ISSUER_BASE_URL=https://your-tenant.auth0.com
AUTH0_CLIENT_ID=your_auth0_client_id
AUTH0_CLIENT_SECRET=your_auth0_client_secret

UPSTASH_REDIS_REST_URL=your_upstash_redis_rest_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token
```

Notes:

- If Gemini is not configured, the chat API returns built-in static election-process responses.
- If Auth0 or MongoDB is not configured, chat still works in stateless mode.
- If Upstash Redis is not configured, rate limiting is skipped.

## Available Scripts

```bash
npm run dev      # Start the local development server
npm run build    # Create a production build
npm run start    # Start the production server
npm run lint     # Run ESLint
```

## Main Routes

- `/` - Election timeline dashboard
- `/ask` - Election AI chat
- `/eligibility` - Voting eligibility checker
- `/glossary` - Election term glossary
- `/api/chat` - Chat API endpoint
- `/api/auth/*` - Auth0 authentication routes

## Safety Behavior

The assistant is designed to explain election procedures, voter registration, polling, counting, and civic participation. It should not endorse candidates, compare parties, recommend who to vote for, or provide content that could support election interference or voter suppression.
