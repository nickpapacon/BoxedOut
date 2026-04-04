# BoxedOut

A Claude-powered chat application with conversation history and a system prompt admin panel.

## Quick start (from repo root)

```bash
npm install        # installs dependencies inside boxedout-chat/
npm run dev        # starts dev server → http://localhost:5173/BoxedOut/
```

Then open **http://localhost:5173/BoxedOut/** and click the ⚙ gear icon to add your Anthropic API key.

## Or from the app directory

```bash
cd boxedout-chat
npm install
npm run dev
```

## Available commands

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Production build → `boxedout-chat/dist/` |
| `npm run preview` | Preview the production build locally |

## Features

- **Chat** — Streaming responses via Claude claude-opus-4-6, markdown rendering, code blocks, copy & regenerate
- **History** — Conversations saved in your browser, grouped by date, searchable
- **Prompt Admin** (`/admin`) — Create, edit, and activate system prompts
- **Settings** — Enter your Anthropic API key (stored locally, never leaves your browser)
