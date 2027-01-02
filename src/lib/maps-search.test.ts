import { describe, expect, it } from "vitest";
import { mapPlaceSchema, mapSearchSchema } from "./maps-search";

const sessionToken = "aabbccdd-1234-4567-8910-aabbccddeeff";

describe("bounded Google Maps location input", () => {
  it("accepts a trimmed location query and rejects unbounded requests", () => {
    expect(mapSearchSchema.parse({ input: "  Coimbatore  ", sessionToken }).input).toBe("Coimbatore");
    expect(mapSearchSchema.safeParse({ input: "Co", sessionToken }).success).toBe(false);
    expect(mapSearchSchema.safeParse({ input: "x".repeat(201), sessionToken }).success).toBe(false);
    expect(mapSearchSchema.safeParse({ input: "Coimbatore", sessionToken: "invalid" }).success).toBe(false);
  });

  it("accepts a place identifier but rejects paths and arbitrary upstream URLs", () => {
    expect(mapPlaceSchema.safeParse({ placeId: "ChIJ_valid-id123", sessionToken }).success).toBe(true);
    expect(mapPlaceSchema.safeParse({ placeId: "../places:searchText", sessionToken }).success).toBe(false);
    expect(mapPlaceSchema.safeParse({ placeId: "https://example.com", sessionToken }).success).toBe(false);
  });
});