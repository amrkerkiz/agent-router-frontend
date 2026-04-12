import { afterEach, describe, expect, it, vi } from "vitest";
import { routeTask } from "@/lib/api";

describe("api client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("surfaces structured FastAPI validation details", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            detail: [{ loc: ["body", "task"], msg: "Field required" }],
          }),
          {
            status: 422,
            headers: { "content-type": "application/json" },
          },
        ),
      ),
    );

    await expect(routeTask({ task: "" })).rejects.toThrow("Field required");
  });
});
