import { mode } from "@/lib/mode";
export const dynamic = "force-dynamic";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ endpoint: string }> },
) {
  const { endpoint } = await params;
  if (!["health", "topics"].includes(endpoint))
    return Response.json(
      { code: "NOT_FOUND", message: "找不到資源" },
      { status: 404 },
    );
  const m = mode();
  if (m === "mock" || (m === "live" && endpoint === "topics"))
    return Response.json(
      { code: "DISABLED", message: "資料尚未啟用" },
      { status: 404 },
    );
  const host =
    endpoint === "health"
      ? (process.env.API_URL ?? "http://127.0.0.1:8000")
      : (process.env.MOCK_URL ?? "http://127.0.0.1:4010");
  try {
    const response = await fetch(host + "/api/v1/" + endpoint, {
      cache: "no-store",
      signal: AbortSignal.timeout(4500),
    });
    return Response.json(await response.json(), { status: response.status });
  } catch {
    return Response.json(
      { code: "UPSTREAM_OFFLINE", message: "服務暫時無法連線" },
      { status: 502 },
    );
  }
}
