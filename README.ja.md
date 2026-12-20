# TYPE/10 — Next.js × ASP.NET Core Typing Game

[English](README.md) | **日本語**

Next.js(TypeScript)のフロントエンドと、ASP.NET Core Web API で作った、10秒間のタイピングゲームです。
バックエンドがランダムな単語を返し、フロントエンドで時間内に正しく打てた数を数えます。

![トップページ](docs/screenshots/hero.png)

| プレイ中 | 結果 |
|---|---|
| ![プレイ中の画面](docs/screenshots/play.png) | ![結果画面](docs/screenshots/result.png) |

<details>
<summary>モバイル表示</summary>

<img src="docs/screenshots/mobile.png" alt="モバイル表示" width="300">

</details>

| | 技術 |
|---|---|
| frontend | Next.js 16(App Router)/ React 19 / TypeScript 6 / Vitest |
| backend | ASP.NET Core Web API(.NET 11)/ OpenAPI + Scalar / xUnit v3 |

## 起動方法

Node.js 22 以上、.NET 11 SDK、`openssl` が必要です。

```bash
# 初回のみ: ランダムな共有キー入りの backend/.env と frontend/.env.local を作成
./scripts/setup-env.sh

# backend(http://localhost:5298、APIリファレンスは /scalar)
cd backend
dotnet run

# frontend(http://localhost:3000)。別のターミナルで実行
cd frontend
npm install
npm run dev
```

バックエンドが起動していなくても、内蔵の単語リストで遊べます。

## しくみ

```
ブラウザ ── /api/game/getword ──▶ Next.js サーバー ── X-Api-Key ──▶ ASP.NET Core API
```

ブラウザが通信する相手は Next.js だけです。API の URL とキーはサーバーの外に出ません。

### API(backend)

`/api` へのリクエストには `X-Api-Key` ヘッダーが必要です。

| メソッド | パス | 内容 |
|---|---|---|
| GET | `/api/game/getword?previous=apple` | `previous`(省略可)以外のランダムな単語を取得 |
| POST | `/api/game/checkword` | `{ "typedWord": "..." }` が単語リストにあるかを判定(フロントエンドでは未使用) |
| GET | `/health` | ヘルスチェック(キー不要) |

## 環境変数

`.env` は git の管理対象外です。コミットするのはひな形の `.env.example` だけです。

| ファイル | 変数 | 内容 |
|---|---|---|
| `backend/.env` | `API_KEY` | 共有キー(32文字以上)。未設定だと API は起動しません |
| | `CORS_ALLOWED_ORIGINS` | ブラウザから API を直接呼べるオリジン。初期値は空 |
| | `RATE_LIMIT_PER_MINUTE` | 接続元アドレスごとの1分あたりの上限(初期値 600)。全プレイヤーが Next.js サーバーのアドレスを共有します |
| | `AllowedHosts` | API が応答するホスト名 |
| `frontend/.env.local` | `BACKEND_URL` | API の URL |
| | `BACKEND_API_KEY` | `API_KEY` と同じ値 |

本番では通常の環境変数として設定してください。`backend/.env` より優先されます。

## セキュリティ

- API キーの定数時間比較、レート制限、4KB のボディ上限、入力検証
- リクエストごとの nonce を使う Content-Security-Policy と、HSTS・`nosniff`・フレーム・権限の各ヘッダー
- フォントは `next/font` で自己ホストするため、ページから外部への通信はありません

## テスト

```bash
dotnet test --solution TypingGame.slnx

cd frontend
npm run lint && npm run typecheck && npm test
```

`master` への push とプルリクエストのたびに、GitHub Actions が同じチェックを実行します。

## アニメーション

`frontend/public/lottie` の Lottie ファイルは自動で再生されます。`confetti-burst.json` は同梱済みです。
`keyboard-glow.json` を置くと、トップページの SVG キーボードと差し替わります。
