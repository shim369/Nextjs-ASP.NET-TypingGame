import { env } from "@/lib/env";

const noStore = { "Cache-Control": "no-store" };

/** Proxies to the ASP.NET Core API so that its address and key never reach the browser. */
export async function GET(request: Request) {
  const previous = new URL(request.url).searchParams.get("previous") ?? "";
  if (!/^[a-z]{0,50}$/.test(previous)) {
    return Response.json({ error: "Invalid previous word" }, { status: 400, headers: noStore });
  }

  try {
    const url = new URL("/api/game/getword", env.backendUrl);
    if (previous) url.searchParams.set("previous", previous);

    const response = await fetch(url, {
      headers: { "X-Api-Key": env.backendApiKey },
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    });
    if (!response.ok) throw new Error(`Backend responded with ${response.status}`);

    const { word } = (await response.json()) as { word: string };
    return Response.json({ word }, { headers: noStore });
  } catch (error) {
    console.error("getword failed:", error);
    return Response.json({ error: "Word service unavailable" }, { status: 502, headers: noStore });
  }
}
