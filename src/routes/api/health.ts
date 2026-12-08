import { createFileRoute } from "@tanstack/react-router";

const HEALTH_HEADERS = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
} as const;

/** GET /api/health: lightweight readiness probe. */
export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: () =>
        new Response(JSON.stringify({ status: "ok" }), {
          status: 200,
          headers: HEALTH_HEADERS,
        }),
    },
  },
});
