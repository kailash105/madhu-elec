import type { Promotion } from "./schema";

/** Today's date in India as YYYY-MM-DD, whatever the server's time zone. */
export function todayInIndia(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
}

/** Confirmed offers that are running today. Nothing else may be advertised. */
export function activePromotions(all: Promotion[], today = todayInIndia()) {
  return all.filter(
    (p) => p.confirmed && (!p.validFrom || p.validFrom <= today) && (!p.validUntil || p.validUntil >= today),
  );
}
