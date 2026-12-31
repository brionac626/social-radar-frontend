"use client";
import { useState, createContext, useRef } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider, useTheme } from "next-themes";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Layers,
  TriangleAlert,
  History,
  Bookmark,
  Search,
  Settings,
  Activity,
  Menu,
  PanelLeftClose,
  Moon,
  Sun,
  Monitor,
  X,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "./ui/button";
import type { Mode } from "../lib/mode";
export const ModeContext = createContext<Mode>("hybrid");
const nav = [
  ["總覽", LayoutDashboard, "/"],
  ["熱門議題", ChartNoAxesCombined],
  ["跨平台分析", Layers],
  ["異常事件", TriangleAlert],
  ["歷史紀錄", History],
  ["關注清單", Bookmark],
  ["搜尋", Search],
  ["系統設定", Settings],
  ["服務狀態", Activity, "/system"],
] as const;
function ThemeSwitcher() {
  const { setTheme, theme } = useTheme();
  return (
    <div className="themes">
      {(
        [
          ["dark", Moon, "深色"],
          ["light", Sun, "淺色"],
          ["system", Monitor, "跟隨系統"],
        ] as const
      ).map(([key, Icon, title]) => (
        <Button
          variant="ghost"
          suppressHydrationWarning
          aria-label={title}
          title={title}
          key={key}
          aria-pressed={theme === key}
          onClick={() => setTheme(key)}
        >
          <Icon size={16} />
        </Button>
      ))}
    </div>
  );
}
export function AppShell({
  mode,
  children,
}: {
  mode: Mode;
  children: React.ReactNode;
}) {
  const [client] = useState(() => new QueryClient());
  const [width, setWidth] = useState("");
  const drawer = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const sidebar = (
    <>
      <div className="brand">
        <svg
          viewBox="0 0 40 40"
          width="36"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.7"
          aria-hidden
        >
          <circle cx="20" cy="20" r="17" strokeDasharray="88 20" />
          <circle cx="20" cy="20" r="10" strokeDasharray="50 14" />
          <path d="M20 20 34 6" />
          <circle cx="20" cy="20" r="2" />
        </svg>
        <span>Social Radar</span>
      </div>
      <nav>
        {nav.map(([name, Icon, url], i) => (
          <div key={name}>
            {[0, 5, 7].includes(i) && (
              <small>{i === 0 ? "工作區" : i === 5 ? "個人" : "系統"}</small>
            )}
            {url ? (
              <Link
                title={name}
                aria-label={name}
                href={url}
                aria-current={url === path ? "page" : undefined}
                onClick={() => drawer.current?.close()}
              >
                <Icon />
                <span>{name}</span>
              </Link>
            ) : (
              <button title={name + " · 開發中"} disabled>
                <Icon />
                <span>{name}</span>
              </button>
            )}
          </div>
        ))}
      </nav>
      <footer>
        <span>v0.1.0-dev　·　個人版</span>
      </footer>
    </>
  );
  return (
    <ThemeProvider attribute="class" defaultTheme="dark">
      <QueryClientProvider client={client}>
        <ModeContext.Provider value={mode}>
          <div className={"app " + width}>
            <aside>{sidebar}</aside>
            <dialog ref={drawer} aria-label="主選單">
              <Button
                variant="ghost"
                aria-label="關閉選單"
                className="absolute right-2 top-4"
                onClick={() => drawer.current?.close()}
              >
                <X />
              </Button>
              {sidebar}
            </dialog>
            <div className="workspace">
              <header>
                <Button
                  variant="ghost"
                  className="mobile"
                  aria-label="開啟選單"
                  onClick={() => drawer.current?.showModal()}
                >
                  <Menu />
                </Button>
                <Button
                  variant="ghost"
                  className="desktop"
                  aria-label="切換側欄"
                  onClick={() =>
                    setWidth(
                      (width ? width === "wide" : window.innerWidth >= 1024)
                        ? "narrow"
                        : "wide",
                    )
                  }
                >
                  <PanelLeftClose size={19} />
                </Button>
                <Link href="/">工作區</Link>
                <ChevronRight size={15} />
                {path === "/" ? "總覽" : "服務狀態"}
                <ThemeSwitcher />
              </header>
              <main>{children}</main>
            </div>
          </div>
        </ModeContext.Provider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
