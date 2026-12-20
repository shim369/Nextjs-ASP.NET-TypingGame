# TYPE/10 — Next.js × ASP.NET Core Typing Game

**English** | [日本語](README.ja.md)

A 10-second typing game with a Next.js (TypeScript) frontend and an ASP.NET Core Web API backend.
The backend serves random words, and the frontend counts how many you type correctly before time runs out.

![Top page](docs/screenshots/hero.png)

| Playing | Result |
|---|---|
| ![Game in progress](docs/screenshots/play.png) | ![Result panel](docs/screenshots/result.png) |

<details>
<summary>Mobile</summary>

<img src="docs/screenshots/mobile.png" alt="Mobile layout" width="300">

</details>

| | Stack |
|---|---|
| frontend | Next.js 16 (App Router) / React 19 / TypeScript 6 / Vitest |
| backend | ASP.NET Core Web API (.NET 11) / OpenAPI + Scalar / xUnit v3 |

## Getting started

Requires Node.js 22+, the .NET 11 SDK and `openssl`.

```bash
# once: create backend/.env and frontend/.env.local with a random shared key
./scripts/setup-env.sh

# backend (http://localhost:5298, API reference at /scalar)
cd backend
dotnet run

# frontend (http://localhost:3000), in another terminal
cd frontend
npm install
npm run dev
```

If the backend is not running, the game still works with a small built-in word list.

## How it works

```
Browser ── /api/game/getword ──▶ Next.js server ── X-Api-Key ──▶ ASP.NET Core API
```

The browser only talks to Next.js. The API address and key stay on the server.

### API (backend)

Every `/api` request needs the `X-Api-Key` header.

| Method | Path | Description |
|---|---|---|
| GET | `/api/game/getword?previous=apple` | Get a random word other than `previous` (optional) |
| POST | `/api/game/checkword` | Check whether `{ "typedWord": "..." }` is in the word list (not used by the frontend) |
| GET | `/health` | Health check, no key needed |

## Environment variables

`.env` files are ignored by git. Only the `.env.example` templates are committed.

| File | Variable | Description |
|---|---|---|
| `backend/.env` | `API_KEY` | Shared secret, 32+ characters. The API does not start without it |
| | `CORS_ALLOWED_ORIGINS` | Browser origins allowed to call the API directly. Empty by default |
| | `RATE_LIMIT_PER_MINUTE` | Requests per minute per client address (default 600). All players share the Next.js server's address |
| | `AllowedHosts` | Host names the API answers to |
| `frontend/.env.local` | `BACKEND_URL` | Address of the API |
| | `BACKEND_API_KEY` | Same value as `API_KEY` |

In production, set these as real environment variables. They take priority over `backend/.env`.

## Security

- API key compared in constant time, rate limiting, 4 KB body limit, input validation
- Content-Security-Policy with a per-request nonce, plus HSTS, `nosniff`, frame and permissions headers
- Fonts are self-hosted by `next/font`, so pages make no third-party requests

## Tests

```bash
dotnet test --solution TypingGame.slnx

cd frontend
npm run lint && npm run typecheck && npm test
```

GitHub Actions runs the same checks on every push to `master` and on pull requests.

## Animations

Lottie files in `frontend/public/lottie` play automatically. `confetti-burst.json` is included.
Add `keyboard-glow.json` to replace the SVG keyboard on the top page.
