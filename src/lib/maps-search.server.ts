import { setResponseHeader } from "@tanstack/react-start/server";
import type { MapPlace, MapSuggestion } from "./maps-search";

async function mapsRequest(path: string, mask: string, body?: object) {
  const key = process.env["GOOGLE_MAPS_API_KEY"];
  const auth = process.env["LOVABLE_API_KEY"];
  if (!key || !auth) throw new Error("Google Maps location search is not configured. Please browse the listing markers instead.");
  setResponseHeader("Cache-Control", "no-store");
  const response = await fetch(`https://connector-gateway.lovable.dev/google_maps/places/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${auth}`,
      "X-Connection-Api-Key": key,
      "Content-Type": "application/json",
      "X-Goog-FieldMask": mask,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    const errorBody = await response.text();
    console.error(`Google Maps location search failed [${response.status}]: ${errorBody}`);
    if (response.status === 403) {
      let reason: string | undefined;
      try {
        const parsed = JSON.parse(errorBody) as { error?: { details?: Array<{ reason?: string }> } };
        reason = parsed.error?.details?.find((detail) => detail.reason)?.reason;
      } catch { /* The provider may return a non-JSON failure. */ }
      if (reason === "API_KEY_HTTP_REFERRER_BLOCKED") throw new Error("Google Maps server key is website-restricted. The owner must set the server key's application restrictions to None or IP addresses in Google Cloud Console; keep the browser key website-restricted.");
      if (reason === "API_KEY_SERVICE_BLOCKED") throw new Error("The Google Maps server key does not allow Places API (New). The owner must enable it and add it to the server key's allowed APIs in Google Cloud Console.");
      throw new Error("Google Maps denied location search (403). The owner needs to check the Google Maps connection's server-key restrictions.");
    }
    throw new Error(`Google Maps location search is unavailable (${response.status}). You can still browse listing markers.`);
  }
  return response.json() as Promise<unknown>;
}

export async function searchMapLocations(data: { input: string; sessionToken: string }): Promise<MapSuggestion[]> {
  const result = await mapsRequest("places:autocomplete", "suggestions.placePrediction.placeId,suggestions.placePrediction.text.text", {
    ...data,
    locationBias: { circle: { center: { latitude: 11.0168, longitude: 76.9558 }, radius: 50000 } },
  }) as { suggestions?: Array<{ placePrediction?: { placeId?: string; text?: { text?: string } } }> };
  return (result.suggestions ?? []).flatMap(({ placePrediction }) =>
    placePrediction?.placeId && placePrediction.text?.text
      ? [{ placeId: placePrediction.placeId, text: placePrediction.text.text }] : [],
  ).slice(0, 5);
}

export async function getMapLocation(data: { placeId: string; sessionToken: string }): Promise<MapPlace> {
  const result = await mapsRequest(`places/${encodeURIComponent(data.placeId)}?sessionToken=${encodeURIComponent(data.sessionToken)}`, "location,displayName,formattedAddress") as {
    location?: { latitude?: number; longitude?: number };
    displayName?: { text?: string };
    formattedAddress?: string;
  };
  const lat = result.location?.latitude;
  const lng = result.location?.longitude;
  if (lat === undefined || lng === undefined || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) throw new Error("Google Maps did not return a valid location. Please choose another suggestion.");
  return { lat, lng, label: result.formattedAddress || result.displayName?.text || "Selected location" };
}