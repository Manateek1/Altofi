import { describe, expect, it, vi } from "vitest";
import {
  beginRequest,
  getSafeOrigin,
  requireAllowedOrigin,
  sendError,
} from "../../server/request.js";

function makeReq(origin = "") {
  return {
    headers: origin ? { origin } : {},
  };
}

function makeRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(key, value) {
      this.headers[key] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe("API security helpers", () => {
  it("allowlists production, local, and RentMax preview origins only", () => {
    expect(getSafeOrigin(makeReq("https://rentmaxai.com"))).toBe("https://rentmaxai.com");
    expect(getSafeOrigin(makeReq("http://localhost:5173"))).toBe("http://localhost:5173");
    expect(getSafeOrigin(makeReq("https://rentmaxai-git-main.vercel.app"))).toBe("https://rentmaxai-git-main.vercel.app");
    expect(getSafeOrigin(makeReq("https://evil.example"))).toBeNull();
  });

  it("rejects unsafe browser origins and keeps API responses non-cacheable", () => {
    const res = makeRes();
    const ctx = beginRequest(makeReq("https://evil.example"), res, "test");

    expect(requireAllowedOrigin(makeReq("https://evil.example"), res, ctx)).toBe(false);
    expect(res.statusCode).toBe(403);
    expect(res.headers["Cache-Control"]).toBe("no-store, max-age=0");
  });

  it("logs internal error detail without echoing it to clients on 500s", () => {
    const res = makeRes();
    const ctx = beginRequest(makeReq(), res, "test");
    ctx.log = vi.fn();

    sendError(res, ctx, 500, "INTERNAL", "Internal failure.", "provider-secret-detail");

    expect(res.body).toMatchObject({
      ok: false,
      code: "INTERNAL",
      error: "Internal failure.",
    });
    expect(res.body.detail).toBeUndefined();
    expect(ctx.log).toHaveBeenCalledWith(
      "error",
      "Internal failure.",
      expect.objectContaining({ detail: "provider-secret-detail" }),
    );
  });
});
