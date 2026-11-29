# Next.js × ASP.NET Core Typing Game

[English](README.md) | **日本語**

Next.js(TypeScript)のフロントエンドと、ASP.NET Core Web API で作った、10秒間のタイピングゲームです。
バックエンドがランダムな単語を返し、フロントエンドで時間内に正しく打てた数を数えます。

| | 技術 |
|---|---|
| frontend | Next.js 13(Pages Router)/ React 18 / TypeScript / axios |
| backend | ASP.NET Core Web API(.NET 7)/ Swagger |

## API(backend)

| メソッド | パス | 内容 |
|---|---|---|
| GET | `/api/game/getword` | ランダムな単語を取得(同じ単語は続けて出ない) |
| POST | `/api/game/checkword` | `{ "typedWord": "..." }` が単語リストにあるかを判定 |

CORS は Next.js の開発サーバー(`http://localhost:3000`)を許可しています。開発時は Swagger UI を開けます。

## 起動方法

```bash
# backend(http://localhost:5298)
cd backend
dotnet run

# frontend(http://localhost:3000)
cd frontend
npm install
npm run dev
```
