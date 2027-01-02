import { z } from "zod";

export const mapSearchSchema = z.object({
  input: z.string().trim().min(3).max(200),
  sessionToken: z.string().uuid(),
});

export const mapPlaceSchema = z.object({
  placeId: z.string().min(1).max(200).regex(/^[A-Za-z0-9_-]+$/),
  sessionToken: z.string().uuid(),
});

export type MapSuggestion = { text: string; placeId: string };
export type MapPlace = { lat: number; lng: number; label: string };