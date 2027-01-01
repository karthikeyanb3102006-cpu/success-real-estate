import { describe, expect, it, vi } from "vitest";

// Keep the real router/cache implementation, without loading page modules.
vi.mock("../routeTree.gen", async () => {
  const { createRootRoute } = await import("@tanstack/react-router");
  return { routeTree: createRootRoute() };
});

import { getRouter } from "../router";

describe("initial property data", () => {
  it("keeps the server's property and photo snapshot on browser hydration", async () => {
    const listings = [{
      id: "published-property",
      images: [{ url: "https://example.com/photo?token=initial", alt: "Property photo" }],
    }];
    const server = getRouter();
    server.options.context.queryClient.setQueryData(["properties"], listings);
    const state = await server.options.dehydrate?.();
    if (!state) throw new Error("Missing initial query snapshot");

    const browser = getRouter();
    await browser.options.hydrate?.(state);

    expect(browser.options.context.queryClient.getQueryData(["properties"])).toEqual(listings);
    server.options.context.queryClient.clear();
    browser.options.context.queryClient.clear();
  });
});