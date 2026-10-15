"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

type Position = { lat: number; lng: number };
type Props = { position: Position; setPosition: (position: Position) => void };

export default function MapPicker({ position, setPosition }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const callback = useRef(setPosition);
  useEffect(() => { callback.current = setPosition; }, [setPosition]);

  useEffect(() => {
    if (!container.current) return;
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token) return;
    mapboxgl.accessToken = token;
    const map = new mapboxgl.Map({ container: container.current, style: "mapbox://styles/mapbox/streets-v12", center: [position.lng, position.lat], zoom: 12 });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl(), "top-right");
    const marker = new mapboxgl.Marker({ draggable: true, color: "#2563eb" }).setLngLat([position.lng, position.lat]).addTo(map);
    markerRef.current = marker;
    marker.on("dragend", () => { const c = marker.getLngLat(); callback.current({ lat: c.lat, lng: c.lng }); });
    map.on("click", (e) => { const p = { lat: e.lngLat.lat, lng: e.lngLat.lng }; marker.setLngLat([p.lng, p.lat]); callback.current(p); });
    return () => { map.remove(); mapRef.current = null; markerRef.current = null; };
    // Hanya inisialisasi satu kali; perubahan pusat ditangani efek berikut.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!Number.isFinite(position.lat) || !Number.isFinite(position.lng)) return;
    markerRef.current?.setLngLat([position.lng, position.lat]);
    mapRef.current?.flyTo({ center: [position.lng, position.lat], zoom: 15, essential: true });
  }, [position.lat, position.lng]);

  return <div ref={container} className="w-full h-[330px] overflow-hidden rounded-xl border" />;
}
