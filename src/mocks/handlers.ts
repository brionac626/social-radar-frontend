import { http, HttpResponse } from "msw/http";
import type { components } from "../types/api";
export const topics: components["schemas"]["getTopics"] = {
  items: ["通勤月票", "科技產業", "交通政策"].map((title, i) => ({
    title,
    id: "t" + i,
    authors: 95 - i * 23,
    volume: 160 - i * 42,
    reason: "合成樣本",
    firstSeen: "2026-01-01T00:00:00Z",
  })),
  page: 1,
  total: 3,
  limit: 20,
};
export const handlers = [
  http.get("*/api/v1/health", () =>
    HttpResponse.json({ status: "ok", ready: true }),
  ),
  http.get("*/api/v1/topics", () => HttpResponse.json(topics)),
];
