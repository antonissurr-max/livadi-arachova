import { useCallback, useEffect, useState } from "react";
import { About, AmenitiesList } from "./components/About";
import { Booking } from "./components/Booking";
import { Chrome } from "./components/Chrome";
import { Cursor } from "./components/Cursor";
import { Footer } from "./components/Footer";
import { MapPanel } from "./components/MapPanel";
import { Preloader } from "./components/Preloader";
import { WorkShow } from "./components/WorkShow";
import { Works } from "./components/Works";
import { amenityPhotos, photos } from "./site";
import type { PageId, View } from "./types";

export default function App() {
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>({ kind: "index" });

  const goIndex = useCallback(() => setView({ kind: "index" }), []);
  const goPage = useCallback((id: PageId) => setView({ kind: "page", id }), []);

  useEffect(() => {
    document.body.style.overflow = view.kind === "index" ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [view.kind]);

  useEffect(() => {
    if (view.kind !== "about") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") goIndex();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view.kind, goIndex]);

  const stage =
    view.kind === "index"
      ? "is-index"
      : view.kind === "about"
        ? "is-about"
        : "is-work";

  return (
    <div className={`stage ${stage} ${ready ? "is-ready" : ""}`}>
      {!ready && <Preloader onDone={() => setReady(true)} />}
      <Cursor />
      <Chrome view={view} onGo={setView} />
      <Works dimmed={view.kind !== "index"} onOpen={goPage} />

      {view.kind === "about" && (
        <About onClose={goIndex} onGo={goPage} />
      )}

      {view.kind === "page" && view.id === "photos" && (
        <WorkShow id="photos" media={photos} onClose={goIndex} onNavigate={goPage} />
      )}

      {view.kind === "page" && view.id === "amenities" && (
        <WorkShow id="amenities" media={amenityPhotos} onClose={goIndex} onNavigate={goPage}>
          <AmenitiesList />
        </WorkShow>
      )}

      {view.kind === "page" && view.id === "map" && (
        <WorkShow id="map" onClose={goIndex} onNavigate={goPage}>
          <MapPanel />
        </WorkShow>
      )}

      {view.kind === "page" && view.id === "book" && (
        <WorkShow id="book" onClose={goIndex} onNavigate={goPage}>
          <Booking />
        </WorkShow>
      )}

      <Footer />
    </div>
  );
}
