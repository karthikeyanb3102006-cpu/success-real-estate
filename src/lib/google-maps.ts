/// <reference types="google.maps" />

let loaderPromise: Promise<typeof google.maps> | null = null;

declare global {
  interface Window {
    __successMapsReady?: () => void;
    gm_authFailure?: () => void;
  }
}


export function loadGoogleMaps(): Promise<typeof google.maps> {
  if (typeof window === "undefined") return Promise.reject(new Error("Maps require a browser"));
  if (typeof window.google?.maps?.Map === "function") return Promise.resolve(window.google.maps);
  if (loaderPromise) return loaderPromise;

  const key = import.meta.env['VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY'];
  const channel = import.meta.env['VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID'];

  if (!key) return Promise.reject(new Error("Google Maps is awaiting its browser key. You can still browse all listings."));

  loaderPromise = new Promise<typeof google.maps>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = (message: string) => {
      clearTimeout(timeout);
      script.remove();
      delete window.__successMapsReady;
      reject(new Error(message));
    };
    const timeout = setTimeout(() => fail("Google Maps did not finish loading. Please check your connection and try again."), 20000);
    window.gm_authFailure = () => {
      window.dispatchEvent(new Event("success-maps-auth-error"));
      fail("Google Maps could not authorize this website. The owner needs to check its Google Maps connection.");
    };
    window.__successMapsReady = () => {
      if (typeof window.google?.maps?.Map !== "function") {
        fail("Google Maps could not initialize. Please try again.");
        return;
      }
      clearTimeout(timeout);
      delete window.__successMapsReady;
      resolve(window.google.maps);
    };
    const params = new URLSearchParams({ key, loading: "async", callback: "__successMapsReady", language: "en", region: "IN" });
    if (channel) params.set("channel", channel);
    script.src = `https://maps.googleapis.com/maps/api/js?${params}`;
    script.async = true;
    script.onerror = () => fail("Google Maps could not be downloaded. Please check your connection and try again.");
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    loaderPromise = null;
    throw error;
  });

  return loaderPromise;
}

export const MAP_STYLE_LUXE: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#121212" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#121212" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9a8f76" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1f1f1f" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#6f6752" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0b0b0b" }] },
  { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#161616" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
];
