export function logServerFailure(event: string, detail: { status?: number; route?: string; method?: string } = {}) {
  console.error(JSON.stringify({ level: "error", event, ...detail }));
}
