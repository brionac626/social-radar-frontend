// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, afterEach, vi } from "vitest";
import { cleanup, render, fireEvent, screen } from "@testing-library/react";
import {
  DataTable,
  StaleDataBanner,
  ErrorState,
} from "../../src/components/overview";
import { ApiError, retry } from "../../src/lib/client";
import { topics } from "../../src/mocks/handlers";
afterEach(cleanup);
describe("dashboard states", () => {
  it("does not confuse unavailable values with zero", () => {
    const { rerender } = render(<DataTable items={[]} />);
    expect(screen.getByText("目前沒有議題")).toBeTruthy();
    rerender(
      <DataTable items={[{ ...topics.items[0], volume: null, authors: 0 }]} />,
    );
    expect(screen.getByText("—")).toBeTruthy();
    expect(screen.getByText("0")).toBeTruthy();
  });
  it("warns before stale data and retries on demand", () => {
    const fn = vi.fn();
    render(
      <>
        <StaleDataBanner />
        <ErrorState retry={fn} />
      </>,
    );
    expect(screen.getByText(/已過期/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button"));
    expect(fn).toHaveBeenCalledOnce();
    expect(retry(0, new ApiError("offline", 503, "down"))).toBe(true);
    expect(retry(1, new Error())).toBe(false);
    expect(retry(0, new ApiError("bad", 400, "bad"))).toBe(false);
  });
});
