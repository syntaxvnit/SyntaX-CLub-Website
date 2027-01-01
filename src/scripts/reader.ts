import { pages, type Page } from "../data/issue";
import { escape } from "./library";

const posts = pages["/blogs"].entries!;

export function connections(p: Page) {
  if (p.event) {
    const event = p.event;
    if (!event.startsAt) return "";
    const start = new Date(event.startsAt);
    if (isNaN(+start)) return "";
    const iso = (d: Date) =>
      d
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "");
    const when = (d: Date) =>
      event.startsAt!.length === 10
        ? ";VALUE=DATE:" + iso(d).slice(0, 8)
        : ":" + iso(d);
    const end = event.endsAt ? new Date(event.endsAt) : undefined;
    const data = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//SyntaX VNIT//Events//EN",
      "BEGIN:VEVENT",
      "UID:" + event.slug + "@syntaxvnit",
      "DTSTAMP:" + iso(new Date()),
      "DTSTART" + when(start),
      ...(end && end > start ? ["DTEND" + when(end)] : []),
      "SUMMARY:" + event.title.replace(/([,;\\])/g, "\\$1"),
      "LOCATION:" + event.venue.replace(/([,;\\])/g, "\\$1"),
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n");
    return `<a class="calendar" download="${event.slug}.ics" href="data:text/calendar;charset=utf-8,${encodeURIComponent(data)}">Add to calendar ↗</a>`;
  }
  if (p.section === "/alumni") {
    const stories = posts.filter(e => pages[e.path].post!.author === p.title);
    return stories.map(e => `<a href="${e.path}">${escape(e.title)} ↗</a>`).join("");
  }
  return "";
}
