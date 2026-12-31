export function mode() {
  const value = process.env.DATA_MODE ?? "hybrid";
  if (value !== "hybrid" && value !== "live" && value !== "mock")
    throw Error("Invalid DATA_MODE");
  return value;
}
export type Mode = ReturnType<typeof mode>;
