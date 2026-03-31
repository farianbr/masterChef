# MasterChef

An AI-powered recipe generator. Enter the ingredients you have on hand and get a structured, ready-to-cook recipe — including prep time, step-by-step instructions, and tips.

## Tech Stack

- **Frontend** — React 19, Vite, Tailwind CSS v4
- **Backend** — Node.js, Express 5
- **AI** — OpenAI-compatible API (configurable endpoint + model)
- **Markdown** — `marked` + `DOMPurify` (client-side sanitization)

## Project Structure

```
├── public/          # Static assets (logo, favicon)
├── server/
│   └── index.js     # Express API server
└── src/
    ├── App.jsx      # Main React component
    ├── index.css    # Tailwind + custom theme tokens
    └── main.jsx     # React entry point
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
AI_URL=your_openai_compatible_base_url
AI_KEY=your_api_key
AI_MODEL=your_model_name
PORT=8787          # optional, defaults to 8787
```

### 3. Run the app

In two separate terminals:

```bash
# Frontend (Vite dev server)
npm run dev

# Backend (Express API)
npm run dev:server
```

## Security Notes

- User input is sanitized client-side with **DOMPurify** before being sent to the API.
- Ingredient input is capped at **500 characters** server-side to prevent abuse.
- Backend error messages are never forwarded to the client — only a generic response is returned, with full errors logged server-side only.
