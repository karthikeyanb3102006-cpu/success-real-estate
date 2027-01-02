import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { mapPlaceSchema, mapSearchSchema } from "./maps-search";

export const mapSuggestionsFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => mapSearchSchema.parse(data))
  .handler(async ({ data }) => {
    const { searchMapLocations } = await import("./maps-search.server");
    return searchMapLocations(data);
  });

export const mapPlaceFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => mapPlaceSchema.parse(data))
  .handler(async ({ data }) => {
    const { getMapLocation } = await import("./maps-search.server");
    return getMapLocation(data);
  });