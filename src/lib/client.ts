import createClient from "openapi-fetch";
import type { paths } from "../types/api";
import type { Mode } from "./mode";
export class ApiError extends Error {
  constructor(
    public code: string,
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function get<T extends "/api/v1/health" | "/api/v1/topics">(
  path: T,
  mode: Mode,
) {
  if (mode === "mock") await (await import("../mocks/start")).start();
  const client = createClient<paths>({ baseUrl: window.location.origin });
  const response =
    path === "/api/v1/health"
      ? await client.GET("/api/v1/health", {
          signal: AbortSignal.timeout(5000),
        })
      : await client.GET("/api/v1/topics", {
          signal: AbortSignal.timeout(5000),
        });
  if (response.error)
    throw new ApiError(
      response.error.code,
      response.response.status,
      response.error.message,
    );
  return response.data as paths[T]["get"] extends {
    responses: { 200: { content: { "application/json": infer R } } };
  }
    ? R
    : never;
}
export const retry = (count: number, error: Error) =>
  count < 1 && (!(error instanceof ApiError) || error.status >= 500);
