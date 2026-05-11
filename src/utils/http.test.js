import { describe, it, expect } from "vitest";
import { ApiRequestError, supportMessage } from "./http.js";

describe("ApiRequestError", () => {
  it("should be an instance of Error", () => {
    const error = new ApiRequestError("Test error");
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("ApiRequestError");
  });

  it("should set properties from opts", () => {
    const opts = {
      code: "TEST_CODE",
      requestId: "test-id",
      status: 400,
      detail: "Test detail",
      retryAfterMs: 1000,
    };
    const error = new ApiRequestError("Test error", opts);
    expect(error.message).toBe("Test error");
    expect(error.code).toBe(opts.code);
    expect(error.requestId).toBe(opts.requestId);
    expect(error.status).toBe(opts.status);
    expect(error.detail).toBe(opts.detail);
    expect(error.retryAfterMs).toBe(opts.retryAfterMs);
  });

  it("should use default values when opts is not provided", () => {
    const error = new ApiRequestError("Test error");
    expect(error.code).toBe("UNKNOWN_ERROR");
    expect(error.requestId).toBe("");
    expect(error.status).toBe(0);
    expect(error.detail).toBe("");
    expect(error.retryAfterMs).toBe(0);
  });

  it("should use default values when opts is incomplete", () => {
    const error = new ApiRequestError("Test error", { code: "ONLY_CODE" });
    expect(error.code).toBe("ONLY_CODE");
    expect(error.requestId).toBe("");
    expect(error.status).toBe(0);
  });
});

describe("supportMessage", () => {
  it("should handle ApiRequestError with basic message", () => {
    const error = new ApiRequestError("Failed to fetch", { code: null }); // avoid UNKNOWN_ERROR code to keep it simple
    expect(supportMessage(error)).toBe("Failed to fetch");
  });

  it("should handle ApiRequestError with metadata", () => {
    const error = new ApiRequestError("Failed", { code: "ERR1", requestId: "req1" });
    expect(supportMessage(error)).toBe("Failed (code: ERR1, request: req1)");
  });

  it("should handle ApiRequestError with status 429 and retryAfterMs", () => {
    const error = new ApiRequestError("Too many requests", {
      status: 429,
      retryAfterMs: 5000,
      code: null
    });
    // retrySeconds = Math.ceil(5000 / 1000) = 5
    // message contains "request" but not "rate" (case insensitive check)
    expect(supportMessage(error)).toBe("Rate limit exceeded. Try again in 5s.");
  });

  it("should handle ApiRequestError with status 429 and no retryAfterMs", () => {
    const error = new ApiRequestError("Too many requests", {
      status: 429,
      code: null
    });
    expect(supportMessage(error)).toBe("Rate limit exceeded. Please wait a moment and try again.");
  });

  it("should NOT replace message with rate limit note if message contains 'rate'", () => {
    const error = new ApiRequestError("Rate limit hit", {
      status: 429,
      code: null
    });
    expect(supportMessage(error)).toBe("Rate limit hit");
  });

  it("should use fallback for ApiRequestError with no message and no other info", () => {
    const error = new ApiRequestError("", { code: null });
    expect(supportMessage(error, "Fallback message")).toBe("Fallback message");
  });

  it("should handle regular Error objects", () => {
    const error = new Error("Regular error");
    expect(supportMessage(error)).toBe("Regular error");
  });

  it("should use fallback for generic objects or null", () => {
    expect(supportMessage(null, "Global fallback")).toBe("Global fallback");
    expect(supportMessage({}, "Global fallback")).toBe("Global fallback");
  });
});
