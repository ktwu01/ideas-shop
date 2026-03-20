import { NextRequest, NextResponse } from "next/server";

type RouteContext = { params: Promise<Record<string, string>> };
type RouteHandler = (req: NextRequest, ctx: RouteContext) => Promise<NextResponse | Response>;

/**
 * Wraps an API route handler with consistent error handling and structured logging.
 * All API routes should use this wrapper.
 */
export function withErrorHandler(handler: RouteHandler): RouteHandler {
  return async (req, ctx) => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "api_error",
          path: req.nextUrl.pathname,
          method: req.method,
          error: err instanceof Error ? err.message : String(err),
          stack: err instanceof Error ? err.stack?.split("\n")[1]?.trim() : undefined,
          timestamp: new Date().toISOString(),
        })
      );
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
  };
}
