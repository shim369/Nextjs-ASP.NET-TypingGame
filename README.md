# Next.js × ASP.NET Core Typing Game

**English** | [日本語](README.ja.md)

A 10-second typing game with a Next.js (TypeScript) frontend and an ASP.NET Core Web API backend.
The backend serves random words, and the frontend counts how many you type correctly before time runs out.

| | Stack |
|---|---|
| frontend | Next.js 13 (Pages Router) / React 18 / TypeScript / axios |
| backend | ASP.NET Core Web API (.NET 7) / Swagger |

## API (backend)

| Method | Path | Description |
|---|---|---|
| GET | `/api/game/getword` | Get a random word (never the same word twice in a row) |
| POST | `/api/game/checkword` | Check whether `{ "typedWord": "..." }` is in the word list |

CORS allows the Next.js dev server (`http://localhost:3000`). Swagger UI is available in development.

## Getting started

```bash
# backend (http://localhost:5298)
cd backend
dotnet run

# frontend (http://localhost:3000)
cd frontend
npm install
npm run dev
```
