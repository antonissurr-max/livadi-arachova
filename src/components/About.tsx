import { useEffect, useId, useRef, useState } from "react";
import { amenities, formatPhoneDisplay, phoneHref, rooms, site } from "../site";
import type { PageId } from "../types";

type StayWord = { kind: "stay"; open: string; close?: string };
type GoWord = { kind: "go"; open: string };
type ComeWord = { kind: "come"; close: string };
type Word = StayWord | GoWord | ComeWord;

type VerseRow = {
  id: string;
  openRow: number;
  closeRow: number;
  openOnly?: boolean;
  words: Word[];
};

const verseRows: VerseRow[] = [
  {
    id: "family",
    openRow: 0,
    closeRow: 0,
    words: [
      { kind: "go", open: "We are\u00A0" },
      { kind: "stay", open: "a\u00A0", close: "A\u00A0" },
      { kind: "stay", open: "family" },
    ],
  },
  {
    id: "loves",
    openRow: 1,
    closeRow: 1,
    words: [
      { kind: "stay", open: "that loves\u00A0" },
      { kind: "go", open: "to create" },
      { kind: "come", close: "people" },
    ],
  },
  {
    id: "moments",
    openRow: 2,
    closeRow: 1,
    openOnly: true,
    words: [{ kind: "stay", open: "beautiful moments" }],
  },
  {
    id: "everyone",
    openRow: 3,
    closeRow: 1,
    openOnly: true,
    words: [{ kind: "stay", open: "for everyone" }],
  },
  {
    id: "stays",
    openRow: 4,
    closeRow: 1,
    openOnly: true,
    words: [{ kind: "stay", open: "who stays with us" }],
  },
];

function VerseWord({ word, revealed }: { word: Word; revealed: boolean }) {
  if (word.kind === "stay") {
    const same = !word.close || word.close === word.open;
    if (same) {
      return <span className="about-verse__word about-verse__word--stay">{word.open}</span>;
    }
    return (
      <span className="about-verse__word about-verse__word--stay">
        <span className="about-verse__swap about-verse__swap--open">{word.open}</span>
        <span className="about-verse__swap about-verse__swap--close">{word.close}</span>
      </span>
    );
  }

  if (word.kind === "go") {
    return <span className="about-verse__word about-verse__word--go">{word.open}</span>;
  }

  return (
    <span className="about-verse__word about-verse__word--come" aria-hidden={!revealed}>
      {word.close}
    </span>
  );
}

function ContactPhoneModal({
  phone,
  onClose,
}: {
  phone: string;
  onClose: () => void;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  const display = formatPhoneDisplay(phone);
  const href = phoneHref(phone);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function copyNumber() {
    const text = href || phone;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="about-contact"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className="about-contact__panel"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="about-contact__kicker" id={titleId}>
          Contact
        </p>
        <p className="about-contact__number">{display}</p>
        <div className="about-contact__actions">
          <button type="button" onClick={copyNumber}>
            {copied ? "Copied" : "Copy"}
          </button>
          <a href={`tel:${href}`}>Call</a>
        </div>
        <button
          ref={closeRef}
          type="button"
          className="about-contact__dismiss"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
}

export function About({
  onClose,
  onGo,
}: {
  onClose: () => void;
  onGo: (id: PageId) => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="about-layer" role="dialog" aria-modal="true" aria-label="About">
      <button className="about-layer__close" type="button" onClick={onClose}>
        Close
      </button>

      <div className={`about-layer__center ${revealed ? "is-revealed" : ""}`}>
        <h2 className="about-layer__title">
          <span className="about-verse" aria-live="polite">
            {verseRows.map((row) => (
              <span
                key={row.id}
                className={`about-verse__row${row.openOnly ? " about-verse__row--open-only" : ""}`}
                style={{
                  ["--row-open" as string]: String(row.openRow),
                  ["--row-close" as string]: String(row.closeRow),
                }}
              >
                {row.words.map((word, i) => (
                  <VerseWord key={`${row.id}-${i}`} word={word} revealed={revealed} />
                ))}
              </span>
            ))}
          </span>
        </h2>

        <p className="about-layer__sub">
          A stone house in the mountains — room for slow mornings and good company.
        </p>

        <ul className="about-layer__links">
          <li>
            <button type="button" onClick={() => onGo("photos")}>
              Photos ↗
            </button>
          </li>
          <li>
            <button type="button" onClick={() => onGo("amenities")}>
              Amenities ↗
            </button>
          </li>
          <li>
            <button type="button" onClick={() => onGo("map")}>
              Map ↗
            </button>
          </li>
          <li>
            <button type="button" onClick={() => onGo("book")}>
              Book ↗
            </button>
          </li>
          {site.email ? (
            <li>
              <a href={`mailto:${site.email}`}>Email ↗</a>
            </li>
          ) : null}
          {site.phone ? (
            <li>
              <button type="button" onClick={() => setContactOpen(true)}>
                Contact us ↗
              </button>
            </li>
          ) : null}
        </ul>

        <button
          type="button"
          className="about-layer__dot"
          onClick={() => setRevealed((on) => !on)}
          aria-label={revealed ? "Show full message" : "Reveal shorter message"}
          aria-pressed={revealed}
        />
      </div>

      {contactOpen && site.phone ? (
        <ContactPhoneModal phone={site.phone} onClose={() => setContactOpen(false)} />
      ) : null}
    </div>
  );
}

/** Compact list used inside Amenities work page */
export function AmenitiesList() {
  return (
    <div className="about about--compact">
      <h3 className="about__sub">Παροχές</h3>
      <ol className="facts facts--on-dark">
        {rooms.map((room, i) => (
          <li key={`${room.name}-${i}`}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            {room.name} — {room.detail}
          </li>
        ))}
      </ol>
      <ul className="facts facts--plain facts--on-dark">
        {amenities.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
