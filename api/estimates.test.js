import { afterEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import handler from "./estimates.js";

vi.mock("axios", () => ({
  default: {
    request: vi.fn(),
  },
}));

function makeReq(address) {
  return {
    method: "GET",
    query: { address },
    headers: {},
    socket: { remoteAddress: `127.0.0.${Math.floor(Math.random() * 200) + 1}` },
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

afterEach(() => {
  vi.clearAllMocks();
  delete process.env.RAPIDAPI_KEY;
  delete process.env.HUD_USER_API_KEY;
  delete process.env.CENSUS_API_KEY;
});

describe("estimates country guard", () => {
  it("rejects Canadian-looking addresses before upstream API work", async () => {
    const res = makeRes();

    await handler(makeReq("123 King St W, Toronto, ON M5V 1J2, Canada"), res);

    expect(res.statusCode).toBe(400);
    expect(res.body?.code).toBe("UNSUPPORTED_COUNTRY");
    expect(res.body?.error).toMatch(/U\.S\. addresses only/i);
  });
});

describe("estimates rent evidence", () => {
  it("returns a rent evidence band from RapidAPI rent signals without HUD or Census keys", async () => {
    process.env.RAPIDAPI_KEY = "rapid-test-key";
    axios.request.mockResolvedValue({
      data: {
        props: [
          {
            address: "123 Main St, Austin, TX 78701",
            bedrooms: 3,
            bathrooms: 2,
            livingArea: 1450,
            homeType: "SINGLE_FAMILY",
            rentZestimate: 2200,
            zestimate: 360000,
          },
          {
            address: "127 Main St, Austin, TX 78701",
            bedrooms: 3,
            bathrooms: 2,
            livingArea: 1500,
            homeType: "SINGLE_FAMILY",
            rentZestimate: 2300,
          },
          {
            address: "131 Main St, Austin, TX 78701",
            bedrooms: 3,
            bathrooms: 2,
            livingArea: 1390,
            homeType: "SINGLE_FAMILY",
            rentZestimate: 2100,
          },
        ],
      },
    });
    const res = makeRes();

    await handler(makeReq("123 Main St, Austin, TX 78701"), res);

    expect(res.statusCode).toBe(200);
    expect(res.body?.rentEvidence).toMatchObject({
      suggestedRent: expect.any(Number),
      rentLow: expect.any(Number),
      rentMid: expect.any(Number),
      rentHigh: expect.any(Number),
      confidenceLevel: expect.stringMatching(/High|Medium|Low/),
      compsUsed: expect.any(Number),
      compsAvailable: 3,
    });
    expect(res.body?.estRent).toBe(res.body?.rentEvidence?.suggestedRent);
    expect(res.body?.rentEvidence?.benchmarks).toMatchObject({ hud: null, census: null });
  });
});
