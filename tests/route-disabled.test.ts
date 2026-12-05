import { afterEach, describe, expect, it } from "vitest";
import { POST } from "../app/api/analyze/route";

const previous = process.env.ANALYSIS_ENABLED;

afterEach(() => {
  if (previous === undefined) delete process.env.ANALYSIS_ENABLED;
  else process.env.ANALYSIS_ENABLED = previous;
});

describe("analysis kill switch", () => {
  for (const value of [undefined, "false", "TRUE"]) {
    it(`fails closed when ANALYSIS_ENABLED is ${String(value)}`, async () => {
      if (value === undefined) delete process.env.ANALYSIS_ENABLED;
      else process.env.ANALYSIS_ENABLED = value;
      const request = new Request("https://example.test/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rejectionText: "secret data should never be read" })
      });
      const response = await POST(request);
      expect(response.status).toBe(503);
      await expect(response.json()).resolves.toMatchObject({
        error: "Analysis is temporarily in sample-only mode."
      });
    });
  }
});
