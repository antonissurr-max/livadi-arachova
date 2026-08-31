/** Busy night range: start inclusive, end exclusive (iCal DTEND convention). */
export type BusyRange = {
  start: string;
  end: string;
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function toIsoDate(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Parse iCal DATE or UTC/local datetime into YYYY-MM-DD (calendar date). */
export function parseIcalDate(raw: string): string | null {
  const value = raw.trim();
  if (/^\d{8}$/.test(value)) {
    return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
  }
  const m = value.match(/^(\d{4})(\d{2})(\d{2})T/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  return null;
}

function unfoldIcal(text: string) {
  return text.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "");
}

/**
 * Extract busy ranges from an iCal feed (Airbnb blocks / bookings).
 */
export function parseIcalBusy(text: string): BusyRange[] {
  const body = unfoldIcal(text);
  const events = body.split("BEGIN:VEVENT").slice(1);
  const ranges: BusyRange[] = [];

  for (const chunk of events) {
    const block = chunk.split("END:VEVENT")[0] ?? chunk;
    const startLine = block.match(/DTSTART[^:]*:([^\n]+)/i)?.[1];
    const endLine = block.match(/DTEND[^:]*:([^\n]+)/i)?.[1];
    if (!startLine) continue;

    const start = parseIcalDate(startLine);
    if (!start) continue;

    let end = endLine ? parseIcalDate(endLine) : null;
    if (!end) {
      const d = new Date(`${start}T12:00:00`);
      d.setDate(d.getDate() + 1);
      end = toIsoDate(d);
    }

    if (end <= start) {
      const d = new Date(`${start}T12:00:00`);
      d.setDate(d.getDate() + 1);
      end = toIsoDate(d);
    }

    ranges.push({ start, end });
  }

  return ranges.sort((a, b) => a.start.localeCompare(b.start));
}

/** Stay [checkin, checkout) overlaps a busy range. */
export function overlapsBusy(
  checkin: string,
  checkout: string,
  busy: BusyRange[],
): boolean {
  if (!checkin || !checkout || checkout <= checkin) return true;
  return busy.some((b) => checkin < b.end && checkout > b.start);
}

export function isRangeAvailable(
  checkin: string,
  checkout: string,
  busy: BusyRange[],
): boolean {
  return !overlapsBusy(checkin, checkout, busy);
}
