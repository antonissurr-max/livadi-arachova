import { airbnbIcalUrl } from "../booking.config";
import {
  isRangeAvailable,
  parseIcalBusy,
  type BusyRange,
} from "../src/lib/ical";

export const config = { runtime: "edge" };

type Cache = { at: number; busy: BusyRange[]; rawUrl: string };

declare global {
  // eslint-disable-next-line no-var
  var __kaliviaBusyCache: Cache | undefined;
}

const CACHE_MS = 5 * 60 * 1000;

async function loadBusy(url: string): Promise<BusyRange[]> {
  const hit = globalThis.__kaliviaBusyCache;
  if (hit && hit.rawUrl === url && Date.now() - hit.at < CACHE_MS) {
    return hit.busy;
  }

  const res = await fetch(url, {
    headers: { Accept: "text/calendar, text/plain, */*" },
  });
  if (!res.ok) throw new Error(`Calendar fetch failed (${res.status})`);

  const busy = parseIcalBusy(await res.text());
  globalThis.__kaliviaBusyCache = { at: Date.now(), busy, rawUrl: url };
  return busy;
}

export default async function handler(req: Request) {
  if (req.method !== "GET") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  const url = new URL(req.url);
  const ical =
    (typeof process !== "undefined" && process.env.AIRBNB_ICAL_URL?.trim()) ||
    airbnbIcalUrl.trim();

  if (!ical) {
    return Response.json({
      configured: false,
      available: null,
      message: "No Airbnb calendar URL configured yet.",
    });
  }

  const checkin = url.searchParams.get("checkin") ?? "";
  const checkout = url.searchParams.get("checkout") ?? "";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkin) || !/^\d{4}-\d{2}-\d{2}$/.test(checkout)) {
    return Response.json(
      { configured: true, error: "Invalid dates" },
      { status: 400 },
    );
  }

  if (checkout <= checkin) {
    return Response.json(
      { configured: true, error: "Checkout must be after check-in" },
      { status: 400 },
    );
  }

  try {
    const busy = await loadBusy(ical);
    return Response.json({
      configured: true,
      available: isRangeAvailable(checkin, checkout, busy),
      checkin,
      checkout,
      busyCount: busy.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Calendar error";
    return Response.json({ configured: true, error: message }, { status: 502 });
  }
}
