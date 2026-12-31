import "./globals.css";
import { mode } from "@/lib/mode";
import { AppShell } from "@/components/shell";
export const dynamic = "force-dynamic";
export const metadata = { title: "Social Radar · 社群雷達" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" suppressHydrationWarning>
      <body>
        <AppShell mode={mode()}>{children}</AppShell>
      </body>
    </html>
  );
}
