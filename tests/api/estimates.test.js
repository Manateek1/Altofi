import { afterEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import handler from "../../api/estimates.js";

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

  it("excludes suppressed Census ACS median rent sentinel values", async () => {
    process.env.RAPIDAPI_KEY = "rapid-test-key";
    process.env.CENSUS_API_KEY = "census-test-key";
    axios.request.mockImplementation(async (config) => {
      if (String(config.url).includes("geocoding.geo.census.gov")) {
        return {
          data: {
            result: {
              addressMatches: [
                {
                  matchedAddress: "456 Sentinel Ave, Austin, TX, 78701",
                  geographies: {
                    Counties: [{ STATE: "48", COUNTY: "453", NAME: "Travis County" }],
                    "Census Tracts": [{ STATE: "48", COUNTY: "453", TRACT: "000100", NAME: "Census Tract 1" }],
                  },
                },
              ],
            },
          },
        };
      }
      if (String(config.url).includes("/acs/acs5")) {
        return {
          data: [
            ["NAME", "B25064_001E", "B25003_001E", "B25003_003E", "B25002_001E", "B25002_003E", "B19013_001E", "state", "county", "tract"],
            ["Census Tract 1, Travis County, Texas", "-666666666", "1000", "500", "1100", "100", "-666666666", "48", "453", "000100"],
          ],
        };
      }
      return {
        data: {
          props: [
            {
              address: "456 Sentinel Ave, Austin, TX 78701",
              bedrooms: 3,
              bathrooms: 2,
              livingArea: 1450,
              homeType: "SINGLE_FAMILY",
              rentZestimate: 2200,
              zestimate: 360000,
            },
            {
              address: "458 Sentinel Ave, Austin, TX 78701",
              bedrooms: 3,
              bathrooms: 2,
              livingArea: 1500,
              homeType: "SINGLE_FAMILY",
              rentZestimate: 2300,
            },
            {
              address: "460 Sentinel Ave, Austin, TX 78701",
              bedrooms: 3,
              bathrooms: 2,
              livingArea: 1390,
              homeType: "SINGLE_FAMILY",
              rentZestimate: 2100,
            },
          ],
        },
      };
    });
    const res = makeRes();

    await handler(makeReq("456 Sentinel Ave, Austin, TX 78701"), res);

    expect(res.statusCode).toBe(200);
    expect(res.body?.rentEvidence?.benchmarks?.census).toMatchObject({
      medianGrossRent: null,
      medianHouseholdIncome: null,
      renterSharePct: 50,
      vacancyPct: 9.1,
    });
    expect(res.body?.rentEvidence?.sources).not.toContain("Census ACS area rent context");
    expect(JSON.stringify(res.body)).not.toContain("-666666666");
    expect(res.body?.warnings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "CENSUS_MEDIAN_RENT_UNAVAILABLE" }),
      ]),
    );
  });

  it("does not retry public geography lookup for each optional benchmark", async () => {
    process.env.RAPIDAPI_KEY = "rapid-test-key";
    process.env.CENSUS_API_KEY = "census-test-key";
    process.env.HUD_USER_API_KEY = "hud-test-key";
    let geocoderCalls = 0;
    axios.request.mockImplementation(async (config) => {
      if (String(config.url).includes("geocoding.geo.census.gov")) {
        geocoderCalls += 1;
        return { data: { result: { addressMatches: [] } } };
      }
      if (String(config.url).includes("/acs/acs5") || String(config.url).includes("hudapi")) {
        throw new Error("Benchmark endpoint should not be called without public geography.");
      }
      return {
        data: {
          props: [
            {
              address: "789 Fast Path, Austin, TX 78701",
              bedrooms: 3,
              bathrooms: 2,
              livingArea: 1450,
              homeType: "SINGLE_FAMILY",
              rentZestimate: 2200,
              zestimate: 360000,
            },
          ],
        },
      };
    });
    const res = makeRes();

    await handler(makeReq("789 Fast Path, Austin, TX 78701"), res);

    expect(res.statusCode).toBe(200);
    expect(geocoderCalls).toBe(1);
    expect(res.body?.warnings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ code: "PUBLIC_GEOGRAPHY_UNAVAILABLE" }),
      ]),
    );
  });
});
