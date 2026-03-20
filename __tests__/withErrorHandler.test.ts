import { describe, it, expect, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";
import { withErrorHandler } from "@/lib/api";

function makeRequest(path = "/api/test") {
  return new NextRequest(`http://localhost${path}`, { method: "GET" });
}

function makeCtx(params: Record<string, string> = {}) {
  return { params: Promise.resolve(params) };
}

describe("withErrorHandler", () => {
  it("returns handler result on success", async () => {
    const handler = vi.fn().mockResolvedValue(NextResponse.json({ ok: true }));
    const wrapped = withErrorHandler(handler);
    const res = await wrapped(makeRequest(), makeCtx());
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
  });

  it("catches thrown errors and returns 500", async () => {
    const handler = vi.fn().mockRejectedValue(new Error("boom"));
    const wrapped = withErrorHandler(handler);
    const res = await wrapped(makeRequest(), makeCtx());
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toBe("Internal server error");
  });

  it("catches non-Error throws and returns 500", async () => {
    const handler = vi.fn().mockRejectedValue("string error");
    const wrapped = withErrorHandler(handler);
    const res = await wrapped(makeRequest(), makeCtx());
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toBe("Internal server error");
  });
});
