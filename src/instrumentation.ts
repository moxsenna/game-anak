import type { Instrumentation } from "next";
import { logServerFailure } from "@/lib/production-log";

export const onRequestError: Instrumentation.onRequestError = (_error, request, context) => {
  logServerFailure("next_request_error", { method: request.method, route: context.routePath });
};
