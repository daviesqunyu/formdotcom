"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";

// Dynamically import to avoid SSR issues
const MapContainer = dynamic(
  async () => (await import("react-leaflet")).MapContainer,
  { ssr: false }
);
const TileLayer = dynamic(
  async () => (await import("react-leaflet")).TileLayer,
  { ssr: false }
);
const Marker = dynamic(
  async () => (await import("react-leaflet")).Marker,
  { ssr: false }
);
const Popup = dynamic(
  async () => (await import("react-leaflet")).Popup,
  { ssr: false }
);

import "leaflet/dist/leaflet.css";
// Defer Leaflet icon configuration to client runtime to avoid SSR "window is not defined"
let leafletReady = false;
async function ensureLeafletIcon() {
  if (leafletReady) return;
  if (typeof window === "undefined") return;
  const L = (await import("leaflet")).default;
  const iconUrl = (await import("leaflet/dist/images/marker-icon.png")).default as string;
  const iconRetinaUrl = (await import("leaflet/dist/images/marker-icon-2x.png")).default as string;
  const shadowUrl = (await import("leaflet/dist/images/marker-shadow.png")).default as string;
  const DefaultIcon = L.icon({
    iconRetinaUrl,
    iconUrl,
    shadowUrl,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });
  (L as any).Marker.prototype.options.icon = DefaultIcon;
  leafletReady = true;
}

export default function MapPage() {
  const center = useMemo(() => ({ lat: -1.286389, lng: 36.817223 }), []); // Nairobi CBD
  const [events, setEvents] = useState<Array<{ id: string; title: string; lat: number; lng: number }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<{ lat: number; lng: number; title: string } | null>(null);

  useEffect(() => {
    ensureLeafletIcon();
    let isCancelled = false;
    (async () => {
      try {
        const { supabase } = await import("@/lib/supabaseClient");
        const { data, error } = await supabase
          .from("events")
          .select("id,title,latitude,longitude")
          .order("created_at", { ascending: false })
          .limit(100);
        if (error) throw error;
        if (!isCancelled) {
          setEvents(
            (data || []).map((e: any) => ({ id: e.id, title: e.title, lat: e.latitude, lng: e.longitude }))
          );
        }
      } catch (e: any) {
        if (!isCancelled) setError(e.message || "Failed to load events");
      }
    })();
    return () => {
      isCancelled = true;
    };
  }, []);

  // Handlers
  const onLocate = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => setLocating(false),
      { enableHighAccuracy: true, maximumAge: 10_000, timeout: 10_000 }
    );
  };

  const onStartCreate = () => {
    setCreating(true);
  };

  const onSubmitCreate = async () => {
    if (!draft) return;
    try {
      const { supabase } = await import("@/lib/supabaseClient");
      const { error } = await supabase.from("events").insert({
        title: draft.title || "Untitled",
        latitude: draft.lat,
        longitude: draft.lng,
      });
      if (error) throw error;
      setCreating(false);
      setDraft(null);
      // refresh list
      const { data } = await supabase
        .from("events")
        .select("id,title,latitude,longitude")
        .order("created_at", { ascending: false })
        .limit(100);
      setEvents((data || []).map((e: any) => ({ id: e.id, title: e.title, lat: e.latitude, lng: e.longitude })));
    } catch (e: any) {
      setError(e.message || "Failed to create event");
    }
  };

  return (
    <div className="h-[calc(100dvh-4rem)] p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xl font-semibold">Form.com Map — Nairobi</div>
        <div className="flex gap-2">
          <button onClick={onLocate} className="px-3 py-1 rounded bg-neutral-900 text-white text-sm">
            {locating ? "Locating..." : "Locate me"}
          </button>
          <button onClick={onStartCreate} className="px-3 py-1 rounded bg-emerald-600 text-white text-sm">
            Create event
          </button>
        </div>
      </div>
      <div className="grid grid-cols-12 gap-3 h-[calc(100%-2rem)]">
        <div className="col-span-9 h-full">
          <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {events.map((evt) => (
          <Marker key={evt.id} position={{ lat: evt.lat, lng: evt.lng }}>
            <Popup>
              <div className="font-medium">{evt.title}</div>
              <div className="text-sm text-neutral-600">Live now</div>
            </Popup>
          </Marker>
        ))}
          {userPos && (
            <Marker position={userPos}>
              <Popup>Your location</Popup>
            </Marker>
          )}
        {error && (
          <div className="absolute left-2 bottom-2 bg-red-600 text-white text-sm px-2 py-1 rounded">
            {error}
          </div>
        )}
          </MapContainer>
        </div>
        <div className="col-span-3 h-full border rounded p-2 overflow-auto">
          <div className="font-medium mb-2">Events</div>
          {events.length === 0 && <div className="text-sm text-neutral-500">No events yet</div>}
          <ul className="space-y-2">
            {events.map((e) => (
              <li key={e.id} className="border rounded p-2">
                <div className="text-sm font-semibold">{e.title}</div>
                <div className="text-xs text-neutral-600">{e.lat.toFixed(5)}, {e.lng.toFixed(5)}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {creating && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded p-4 w-[28rem] max-w-[calc(100%-2rem)]">
            <div className="text-lg font-semibold mb-2">Create event</div>
            <div className="text-sm text-neutral-700 mb-3">Click the map to set a location, then enter a title.</div>
            <div className="flex flex-col gap-2 mb-3">
              <input
                className="border rounded px-2 py-1"
                placeholder="Title"
                value={draft?.title || ""}
                onChange={(e) => setDraft((d) => ({ ...(d || { lat: center.lat, lng: center.lng, title: "" }), title: e.target.value }))}
              />
              <div className="text-xs text-neutral-600">
                {draft ? `Lat: ${draft.lat.toFixed(5)}  Lng: ${draft.lng.toFixed(5)}` : "Pick a spot on the map"}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button className="px-3 py-1 rounded border" onClick={() => { setCreating(false); setDraft(null); }}>Cancel</button>
              <button disabled={!draft?.title || !draft} className="px-3 py-1 rounded bg-emerald-600 text-white disabled:opacity-50" onClick={onSubmitCreate}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


