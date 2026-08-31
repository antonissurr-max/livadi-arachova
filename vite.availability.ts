import type { Connect, Plugin } from "vite";
import { loadEnv } from "vite";
import { airbnbIcalUrl } from "./booking.config";
import { isRangeAvailable, parseIcalBusy, type BusyRange } from "./src/lib/ical";

type Cache = {
  at: number;
  busy: BusyRange[];
  rawUrl: string;
};

let cache: Cache | null = null;
let envIcalUrl = "";
const CACHE_MS = 5 * 60 * 1000;

function resolveIcalUrl() {
  return envIcalUrl || airbnbIcalUrl.trim();
}

async function loadBusy(url: string): Promise<BusyRange[]> {
  if (cache && cache.rawUrl === url && Date.now() - cache.at < CACHE_MS) {
    return cache.busy;
  }

  const res = await fetch(url, {
    headers: { Accept: "text/calendar, text/plain, */*" },
  });
  if (!res.ok) {
    throw new Error(`Calendar fetch failed (${res.status})`);
  }

  const text = await res.text();
  const busy = parseIcalBusy(text);
  cache = { at: Date.now(), busy, rawUrl: url };
  return busy;
}

function sendJson(res: Connect.ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

async function handleAvailability(
  req: Connect.IncomingMessage,
  res: Connect.ServerResponse,
) {
  const host = req.headers.host ?? "localhost";
  const url = new URL(req.url ?? "/", `http://${host}`);
  if (url.pathname !== "/api/availability") return false;

  const icalUrl = resolveIcalUrl();
  if (!icalUrl) {
    sendJson(res, 200, {
      configured: false,
      available: null,
      message: "No Airbnb calendar URL configured yet.",
    });
    return true;
  }

  const checkin = url.searchParams.get("checkin") ?? "";
  const checkout = url.searchParams.get("checkout") ?? "";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkin) || !/^\d{4}-\d{2}-\d{2}$/.test(checkout)) {
    sendJson(res, 400, { configured: true, error: "Invalid dates" });
    return true;
  }

  if (checkout <= checkin) {
    sendJson(res, 400, {
      configured: true,
      error: "Checkout must be after check-in",
    });
    return true;
  }

  try {
    const busy = await loadBusy(icalUrl);
    const available = isRangeAvailable(checkin, checkout, busy);
    sendJson(res, 200, {
      configured: true,
      available,
      checkin,
      checkout,
      busyCount: busy.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Calendar error";
    sendJson(res, 502, { configured: true, error: message });
  }

  return true;
}

function attach(middlewares: Connect.Server) {
  middlewares.use(async (req, res, next) => {
    try {
      if (req.method !== "GET") {
        next();
        return;
      }
      const handled = await handleAvailability(req, res);
      if (!handled) next();
    } catch (err) {
      next(err);
    }
  });
}

/** Serves GET /api/availability?checkin=&checkout= from the Airbnb iCal URL. */
export function availabilityApi(): Plugin {
  return {
    name: "kalivia-availability-api",
    configResolved(config) {
      const env = loadEnv(config.mode, config.root, "");
      envIcalUrl = env.AIRBNB_ICAL_URL?.trim() || "";
    },
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
  };
}
