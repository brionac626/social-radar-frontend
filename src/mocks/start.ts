import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";
let pending: Promise<unknown> | undefined;
export function start() {
  return (pending ??= setupWorker(...handlers).start({
    onUnhandledFrame: "bypass",
  }));
}
