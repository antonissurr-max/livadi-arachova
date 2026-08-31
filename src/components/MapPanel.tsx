import { mapsEmbedSrc, site } from "../site";

export function MapPanel() {
  return (
    <div className="map-block">
      <div className="map-block__side">
        <ul className="facts facts--on-dark map-block__facts">
          {site.nearby.map((item, i) => (
            <li key={item.place}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {item.place} — {item.detail}
            </li>
          ))}
        </ul>

        <a
          className="btn btn--ghost-light"
          href={site.mapsUrl}
          target="_blank"
          rel="noreferrer"
        >
          Άνοιγμα στο Maps ↗
        </a>
      </div>

      <div className="map map--show">
        <iframe
          title="Χάρτης — Λιβάδι Αράχωβας"
          src={mapsEmbedSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </div>
  );
}
