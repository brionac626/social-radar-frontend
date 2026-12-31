"use client";
import { useContext, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Server,
  Database,
  RefreshCw,
  ArrowUpRight,
  Radio,
  ChartNoAxesCombined,
} from "lucide-react";
import Link from "next/link";
import { get, ApiError, retry } from "../lib/client";
import { ModeContext } from "./shell";
import { Button } from "./ui/button";
import type { components } from "../types/api";

export function EmptyState({ text = "目前沒有議題" }) {
  return <p className="notice">{text}</p>;
}
export function LoadingSkeleton() {
  return (
    <div role="status" className="notice animate-pulse">
      正在讀取…
    </div>
  );
}
export function ErrorState({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="notice">
      暫時無法取得資料　
      <Button variant="ghost" onClick={retry}>
        重試
      </Button>
    </div>
  );
}
export function StaleDataBanner() {
  return (
    <p role="status" className="notice warn">
      資料已過期，以下保留上次結果。
    </p>
  );
}
function MockDataBadge() {
  return <span className="mock">模擬資料</span>;
}
export function DataTable({
  items,
}: {
  items: components["schemas"]["getTopics"]["items"];
}) {
  if (!items.length) return <EmptyState />;
  return (
    <table>
      <thead>
        <tr>
          <th>議題</th>
          <th>聲量</th>
          <th>參與帳號</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item, i) => (
          <tr key={item.id}>
            <td>
              <b>{String(i + 1).padStart(2, "0")}</b>
              {item.title}
            </td>
            <td title={item.reason ?? ""}>{item.volume ?? "—"}</td>
            <td title={item.reason ?? ""}>{item.authors ?? "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
function Topics() {
  const mode = useContext(ModeContext);
  const q = useQuery({
    queryKey: ["topics", mode],
    queryFn: () => get("/api/v1/topics", mode),
    retry,
    staleTime: 60000,
    enabled: mode !== "live",
  });
  if (mode === "live") return <EmptyState text="議題收集尚未啟用" />;
  return (
    <section>
      <h2>
        <ChartNoAxesCombined />
        熱門議題預覽
        <MockDataBadge />
      </h2>
      {q.data ? (
        <>
          {q.isStale && <StaleDataBanner />}
          <DataTable items={q.data.items} />
        </>
      ) : (
        q.isPending && <LoadingSkeleton />
      )}
      {q.isError && <ErrorState retry={() => q.refetch()} />}
      <p className="footnote">此處使用合成樣本，PTT 與 Threads 尚未啟用。</p>
    </section>
  );
}
function MetricCard({ name, ok }: { name: string; ok?: boolean }) {
  const Icon = name === "API 服務" ? Server : Database;
  return (
    <section className="metric">
      <Icon />
      <div>
        {name}
        <strong className={ok === undefined ? "" : ok ? "good" : "warn"}>
          {ok === undefined ? "未確認" : ok ? "● 正常" : "● 無法連線"}
        </strong>
      </div>
    </section>
  );
}
export function Overview({ system = false }: { system?: boolean }) {
  const mode = useContext(ModeContext);
  const q = useQuery({
    queryKey: ["health", mode],
    queryFn: () => get("/api/v1/health", mode),
    retry,
    refetchInterval: 30000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: "always",
    staleTime: 60000,
  });
  const [now, setNow] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const dbError =
    q.error instanceof ApiError && q.error.code === "DATABASE_UNAVAILABLE";
  const stale = !!q.data && now - q.dataUpdatedAt > 60000;
  const api = q.isError ? dbError : q.data ? true : undefined;
  const db = q.isError ? (dbError ? false : undefined) : q.data?.ready;
  return (
    <>
      <div className="hero">
        <div className="eyebrow">
          <Radio size={16} /> SOCIAL RADAR　 /　{mode.toUpperCase()}
        </div>
        <h1>{system ? "服務狀態" : "即時輿情總覽"}</h1>
        <p>
          {system
            ? "檢查後端連線與資料庫就緒狀態。"
            : "掌握社群熱門議題與討論變化。"}
        </p>
      </div>
      <div className="row">
        <h2>系統概況 {mode === "mock" && <MockDataBadge />}</h2>
        {system ? (
          <Button
            variant="ghost"
            disabled={q.isFetching}
            onClick={() => q.refetch()}
          >
            <RefreshCw size={15} />
            重新檢查
          </Button>
        ) : (
          <Link href="/system">
            查看服務狀態 <ArrowUpRight size={16} />
          </Link>
        )}
      </div>
      {stale && <StaleDataBanner />}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MetricCard name="API 服務" ok={api} />
        <MetricCard name="資料庫" ok={db} />
      </div>
      <p className="stamp" aria-live="polite">
        最後成功檢查　
        {q.dataUpdatedAt
          ? new Date(q.dataUpdatedAt).toLocaleString("zh-TW", {
              timeZone: "Asia/Taipei",
            })
          : "—"}
        　·　每 30 秒更新
      </p>
      {q.isError && <ErrorState retry={() => q.refetch()} />}
      {system ? (
        <section>
          <h2>連線資訊</h2>
          <p className="notice">
            GET /api/v1/health　·　{mode === "mock" ? "MSW 模擬" : "FastAPI"}
            <br />
            最近錯誤　{q.error?.message ?? "無"}
            <br />
            社群資料收集　尚未啟用
          </p>
        </section>
      ) : (
        <Topics />
      )}
    </>
  );
}
