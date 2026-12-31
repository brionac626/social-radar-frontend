"use client";
import { ErrorState } from "@/components/overview";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <ErrorState retry={reset} />;
}
