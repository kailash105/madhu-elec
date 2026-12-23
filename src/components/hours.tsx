import { site } from "@/lib/content";
import { DAYS } from "@/lib/schema";

const clock = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
};

const range = (days: string[]) => {
  const idx = days.map((d) => DAYS.indexOf(d as (typeof DAYS)[number])).sort((a, b) => a - b);
  const consecutive = idx.every((d, i) => i === 0 || d === idx[i - 1] + 1);
  return consecutive && idx.length > 2 ? `${DAYS[idx[0]]} to ${DAYS[idx[idx.length - 1]]}` : idx.map((d) => DAYS[d]).join(", ");
};

export function Hours() {
  const { hours, hoursNote } = site.business;
  if (!hours.length) return <p>{hoursNote || "Message us for today’s store timings."}</p>;
  return (
    <>
      <dl>
        {hours.map((h) => (
          <div key={h.days.join() + h.opens} className="flex flex-wrap gap-x-2">
            <dt>{range(h.days)}:</dt>
            <dd>
              {clock(h.opens)} to {clock(h.closes)}
            </dd>
          </div>
        ))}
      </dl>
      {hoursNote && <p>{hoursNote}</p>}
    </>
  );
}
