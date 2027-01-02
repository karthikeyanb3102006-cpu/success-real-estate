import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/lib/auth";
import { mapPlaceFn, mapSuggestionsFn } from "@/lib/maps-search.functions";
import type { MapSuggestion } from "@/lib/maps-search";

type Props = {
  onSelect: (place: { lat: number; lng: number; label: string }) => void;
  onClear?: () => void;
};

export default function MapSearchBox({ onSelect, onClear }: Props) {
  const [value, setValue] = useState("");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [sessionToken, setSessionToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [selecting, setSelecting] = useState(false);
  const requestRef = useRef(0);
  const selectedRef = useRef("");
  const { user } = useSession();
  const getSuggestions = useServerFn(mapSuggestionsFn);
  const getPlace = useServerFn(mapPlaceFn);

  const { data: suggestions = [], error: searchError, isFetching } = useQuery({
    queryKey: ["map-location-suggestions", user?.id, query, sessionToken],
    queryFn: () => getSuggestions({ data: { input: query, sessionToken } }),
    enabled: Boolean(user && sessionToken && query.length >= 3 && open),
    staleTime: 30000,
    gcTime: 60000,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

  useEffect(() => {
    const q = value.trim();
    setQuery("");
    if (!user || q.length < 3 || value === selectedRef.current) {
      return;
    }
    const timer = setTimeout(() => {
      setSessionToken((current) => current || crypto.randomUUID());
      setQuery(q);
    }, 300);
    return () => clearTimeout(timer);
  }, [value, user?.id]);

  const choose = async (s: MapSuggestion) => {
    const request = ++requestRef.current;
    selectedRef.current = s.text;
    setValue(s.text);
    setOpen(false);
    setError(null);
    setSelecting(true);
    try {
      const place = await getPlace({ data: { placeId: s.placeId, sessionToken } });
      if (request === requestRef.current) onSelect(place);
    } catch (cause) {
      if (request === requestRef.current) setError(cause instanceof Error ? cause.message : "Location search is unavailable. Please try again.");
    } finally {
      if (request === requestRef.current) {
        setSessionToken("");
        setSelecting(false);
      }
    }
  };

  return (
    <div className="absolute left-3 top-3 z-10 w-[min(22rem,calc(100%-1.5rem))]">
      <div className="flex items-center gap-2 rounded-lg border border-gold/40 bg-background/95 px-3 py-2 shadow-lg backdrop-blur">
        <Search className="h-4 w-4 text-gold" />
        <input
          value={value}
          onChange={(e) => {
            requestRef.current++;
            selectedRef.current = "";
            setSelecting(false);
            setError(null);
            setValue(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search a city, area or landmark"
          aria-label="Search location on map"
          className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear location search"
            onClick={() => {
              setValue("");
              setQuery("");
              setSessionToken("");
              setError(null);
              setSelecting(false);
              selectedRef.current = "";
              requestRef.current++;
              setOpen(false);
              onClear?.();
            }}
            className="text-muted-foreground transition hover:text-gold"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {open && query === value.trim() && suggestions.length > 0 && (
        <ul className="mt-1 overflow-hidden rounded-lg border border-gold/30 bg-background/98 shadow-xl backdrop-blur">
          {suggestions.map((s) => (
            <li key={s.placeId}>
              <button
                type="button"
                onClick={() => void choose(s)}
                className="block w-full px-3 py-2 text-left text-sm text-foreground transition hover:bg-gold/10 hover:text-gold"
              >
                {s.text}
              </button>
            </li>
          ))}
        </ul>
      )}
      {value && (!user || error || searchError || selecting || isFetching || (query && suggestions.length === 0)) && (
        <p role="status" className="mt-1 rounded-lg border border-gold/30 bg-background/95 px-3 py-2 text-sm text-muted-foreground">
          {!user ? <Link to="/auth" className="text-gold">Sign in to search locations. Listing markers remain public.</Link>
            : error || searchError?.message || (selecting ? "Finding location…" : isFetching ? "Searching locations…" : "No matching locations. Try a more specific area.")}
        </p>
      )}
    </div>
  );
}
