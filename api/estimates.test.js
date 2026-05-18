import { describe, expect, it } from "vitest";
import handler from "./estimates.js";

function makeReq(address) {
  return {
    method: "GET",
    query: { address },
    headers: {},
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

describe("estimates country guard", () => {
  it("rejects Canadian-looking addresses before upstream API work", async () => {
    const res = makeRes();

    await handler(makeReq("123 King St W, Toronto, ON M5V 1J2, Canada"), res);

    expect(res.statusCode).toBe(400);
    expect(res.body?.code).toBe("UNSUPPORTED_COUNTRY");
    expect(res.body?.error).toMatch(/U\.S\. addresses only/i);
  });
});
