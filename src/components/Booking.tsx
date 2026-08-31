import { FormEvent, useMemo, useState } from "react";
import { formatPhoneDisplay, phoneHref, site } from "../site";

type Status = "idle" | "sent";
type CheckState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "skipped"; reason: string }
  | { kind: "available" }
  | { kind: "unavailable" }
  | { kind: "error"; message: string };

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function nextDay(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildMessage(data: Record<string, string>) {
  return [
    "Αίτημα κράτησης — Livádi",
    "",
    `Όνομα: ${data.name}`,
    `Email: ${data.email}`,
    `Τηλέφωνο: ${data.phone}`,
    `Άφιξη: ${data.checkin}`,
    `Αναχώρηση: ${data.checkout}`,
    `Άτομα: ${data.guests}`,
    data.notes ? `Σχόλιο: ${data.notes}` : "",
    "",
    "Πληρωμή εκτός site (κατάθεση / IRIS) κατόπιν επιβεβαίωσης.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function Booking() {
  const [status, setStatus] = useState<Status>("idle");
  const [checkin, setCheckin] = useState("");
  const [checkout, setCheckout] = useState("");
  const [check, setCheck] = useState<CheckState>({ kind: "idle" });
  const minCheckin = useMemo(todayIso, []);
  const minCheckout = checkin ? nextDay(checkin) : minCheckin;

  async function checkAvailability() {
    if (!checkin || !checkout) {
      setCheck({ kind: "error", message: "Επίλεξε ημερομηνίες πρώτα." });
      return;
    }
    if (checkout <= checkin) {
      setCheck({ kind: "error", message: "Η αναχώρηση πρέπει να είναι μετά την άφιξη." });
      return;
    }

    setCheck({ kind: "loading" });
    try {
      const res = await fetch(
        `/api/availability?checkin=${encodeURIComponent(checkin)}&checkout=${encodeURIComponent(checkout)}`,
      );
      const data = (await res.json()) as {
        configured?: boolean;
        available?: boolean | null;
        error?: string;
        message?: string;
      };

      if (!res.ok) {
        setCheck({
          kind: "error",
          message: data.error || "Αδυναμία ελέγχου διαθεσιμότητας.",
        });
        return;
      }

      if (!data.configured) {
        setCheck({
          kind: "skipped",
          reason:
            "Το ημερολόγιο Airbnb δεν έχει συνδεθεί ακόμα — στείλε αίτημα και θα επιβεβαιώσουμε χειροκίνητα.",
        });
        return;
      }

      setCheck(
        data.available
          ? { kind: "available" }
          : { kind: "unavailable" },
      );
    } catch {
      setCheck({
        kind: "error",
        message: "Αδυναμία σύνδεσης με το ημερολόγιο. Δοκίμασε ξανά ή επικοινώνησε μαζί μας.",
      });
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      checkin: String(form.get("checkin") ?? checkin),
      checkout: String(form.get("checkout") ?? checkout),
      guests: String(form.get("guests") ?? ""),
      notes: String(form.get("notes") ?? ""),
    };

    const message = buildMessage(data);
    const subject = `Κράτηση ${data.checkin} – ${data.checkout}`;
    const wa = (site.whatsapp || site.phone).replace(/\D/g, "");

    if (wa) {
      const intl = wa.startsWith("30") ? wa : `30${wa}`;
      window.open(
        `https://wa.me/${intl}?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener,noreferrer",
      );
    } else if (site.email) {
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    }

    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <div className="booking">
        <p className="lede lede--on-dark">
          Το αίτημα είναι έτοιμο. Θα επικοινωνήσουμε για επιβεβαίωση και πληρωμή
          (κατάθεση / IRIS).
        </p>
        {site.phone ? (
          <p className="booking__hint">
            Ή κάλεσε στο{" "}
            <a href={`tel:${phoneHref(site.phone)}`}>
              {formatPhoneDisplay(site.phone)}
            </a>
            .
          </p>
        ) : null}
      </div>
    );
  }

  const canRequest =
    check.kind === "available" || check.kind === "skipped";

  return (
    <div className="booking">
      <div className="booking__dates form form--on-dark">
        <div className="form__row">
          <label>
            Άφιξη
            <input
              name="checkin"
              type="date"
              required
              min={minCheckin}
              value={checkin}
              onChange={(e) => {
                setCheckin(e.target.value);
                setCheck({ kind: "idle" });
                if (checkout && e.target.value && checkout <= e.target.value) {
                  setCheckout(nextDay(e.target.value));
                }
              }}
            />
          </label>
          <label>
            Αναχώρηση
            <input
              name="checkout"
              type="date"
              required
              min={minCheckout}
              value={checkout}
              onChange={(e) => {
                setCheckout(e.target.value);
                setCheck({ kind: "idle" });
              }}
            />
          </label>
        </div>

        <button
          className="btn btn--light"
          type="button"
          onClick={checkAvailability}
          disabled={check.kind === "loading" || !checkin || !checkout}
        >
          {check.kind === "loading" ? "Έλεγχος…" : "Έλεγχος διαθεσιμότητας"}
        </button>

        {check.kind === "available" && (
          <p className="booking__status is-ok" role="status">
            Διαθέσιμο για αυτές τις ημερομηνίες. Στείλε αίτημα παρακάτω.
          </p>
        )}
        {check.kind === "unavailable" && (
          <p className="booking__status is-no" role="status">
            Μη διαθέσιμο στις επιλεγμένες ημερομηνίες. Δοκίμασε άλλες ή
            επικοινώνησε μαζί μας.
          </p>
        )}
        {check.kind === "skipped" && (
          <p className="booking__status is-soft" role="status">
            {check.reason}
          </p>
        )}
        {check.kind === "error" && (
          <p className="booking__status is-no" role="status">
            {check.message}
          </p>
        )}
      </div>

      {check.kind === "unavailable" ? (
        <div className="booking__contact-alt">
          {site.phone ? (
            <a className="btn btn--light" href={`tel:${phoneHref(site.phone)}`}>
              Επικοινωνία {formatPhoneDisplay(site.phone)}
            </a>
          ) : null}
        </div>
      ) : (
        <form className="form form--on-dark" onSubmit={onSubmit}>
          <p className="booking__form-label">Αίτημα κράτησης</p>

          <label>
            Άτομα
            <select name="guests" defaultValue="2" required>
              {Array.from({ length: site.sleeps }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>

          <label>
            Ονοματεπώνυμο
            <input name="name" type="text" autoComplete="name" required />
          </label>

          <div className="form__row">
            <label>
              Email
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              Τηλέφωνο
              <input name="phone" type="tel" autoComplete="tel" required />
            </label>
          </div>

          <label>
            Μήνυμα <span className="optional">προαιρετικό</span>
            <textarea name="notes" rows={3} />
          </label>

          <input type="hidden" name="checkin" value={checkin} />
          <input type="hidden" name="checkout" value={checkout} />

          <button
            className="btn btn--light"
            type="submit"
            disabled={!canRequest || !checkin || !checkout}
          >
            Αποστολή αιτήματος
          </button>
        </form>
      )}
    </div>
  );
}
