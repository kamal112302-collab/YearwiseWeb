import { useEffect, useRef } from "react";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

type Area = { name: string; lat: number; lng: number; side: "left" | "right" };

export const serviceAreaPins: Area[] = [
  { name: "Current River", lat: 48.462, lng: -89.19, side: "right" },
  { name: "McIntyre", lat: 48.43, lng: -89.268, side: "left" },
  { name: "Intercity", lat: 48.406, lng: -89.238, side: "right" },
  { name: "Northwood", lat: 48.398, lng: -89.282, side: "left" },
  { name: "Westfort", lat: 48.37, lng: -89.292, side: "left" },
  { name: "Neebing", lat: 48.318, lng: -89.35, side: "left" },
  { name: "Murillo", lat: 48.415, lng: -89.48, side: "left" },
  { name: "Kakabeka Falls", lat: 48.403, lng: -89.625, side: "left" },
  { name: "Shuniah", lat: 48.51, lng: -89.06, side: "right" },
];

const colors = {
  land: "#f4f8ee",
  water: "#cfe2ef",
  green: "#e2eed6",
  residential: "#edf2e6",
};

function pinElement(area: Area) {
  const el = document.createElement("div");
  el.className = `flex items-center gap-1.5 ${area.side === "left" ? "flex-row-reverse" : ""}`;
  el.innerHTML = `<span class="block size-3.5 shrink-0 rounded-full border-2 border-white bg-brand-green shadow-md"></span><span class="whitespace-nowrap rounded-full max-sm:hidden bg-white px-2.5 py-1 text-xs font-semibold text-brand-navy shadow-md ring-1 ring-brand-navy/10">${area.name}</span>`;
  return el;
}

export function ServiceAreaMap({ className = "" }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("maplibre-gl").Map | undefined;
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return;

    const start = () =>
      Promise.all([import("maplibre-gl"), import("maplibre-gl/dist/maplibre-gl.css")]).then(([{ Map, Marker, NavigationControl, LngLatBounds, setWorkerUrl }]) => {
      if (cancelled || !containerRef.current) return;
      setWorkerUrl(workerUrl);
      const bounds = new LngLatBounds();
      for (const area of serviceAreaPins) bounds.extend([area.lng, area.lat]);

      const narrow = window.matchMedia("(max-width: 639px)").matches;
      map = new Map({
        container: containerRef.current,
        style: "https://tiles.openfreemap.org/styles/positron",
        bounds,
        fitBoundsOptions: {
          padding: narrow
            ? { top: 40, bottom: 40, left: 30, right: 30 }
            : { top: 50, bottom: 50, left: 150, right: 120 },
        },
        cooperativeGestures: true,
        dragRotate: false,
        pitchWithRotate: false,
        attributionControl: { compact: true },
      });
      map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
      map.touchZoomRotate.disableRotation();

      map.on("load", () => {
        if (!map) return;
        const paint: [string, "background-color" | "fill-color", string][] = [
          ["background", "background-color", colors.land],
          ["water", "fill-color", colors.water],
          ["park", "fill-color", colors.green],
          ["landcover_wood", "fill-color", colors.green],
          ["landuse_residential", "fill-color", colors.residential],
        ];
        for (const [layer, prop, value] of paint) {
          if (map.getLayer(layer)) map.setPaintProperty(layer, prop, value);
        }
        for (const layer of ["label_other", "label_village", "label_town", "label_city", "label_city_capital"]) {
          if (map.getLayer(layer)) map.setLayoutProperty(layer, "visibility", "none");
        }
      });

      for (const area of serviceAreaPins) {
        new Marker({
          element: pinElement(area),
          anchor: area.side === "left" ? "right" : "left",
          offset: [area.side === "left" ? 7 : -7, 0],
        })
          .setLngLat([area.lng, area.lat])
          .addTo(map);
      }
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void start();
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(container);

    return () => {
      cancelled = true;
      observer.disconnect();
      map?.remove();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`Map of the Thunder Bay areas Yearwise serves: ${serviceAreaPins.map((a) => a.name).join(", ")}`}
      className={`relative z-0 bg-brand-surface ${className}`}
    />
  );
}
