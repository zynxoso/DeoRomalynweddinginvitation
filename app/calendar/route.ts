import { wedding } from "@/config/wedding";
const escape = (value: string) => value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
export function GET() {
  const date = wedding.date.replaceAll("-", "");
  const start = new Date(wedding.startsAt).toISOString().replace(/[-:]/g, "").replace(".000", "");
  const content = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Deo and Romalyn//Wedding Invitation//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT", `UID:deo-romalyn-${date}@wedding-invitation`, "DTSTAMP:20261204T000000Z",
    `DTSTART:${start}`,
    `SUMMARY:${escape(`${wedding.names.first} & ${wedding.names.second}'s wedding`)}`,
    `LOCATION:${escape(`${wedding.ceremony.hall}, ${wedding.ceremony.name}`)}`,
    `DESCRIPTION:${escape(`Wedding officiant: ${wedding.ceremony.officiant}. Reception: ${wedding.reception.name}.`)}`,
    "TRANSP:TRANSPARENT", "END:VEVENT", "END:VCALENDAR", ""
  ].join("\r\n");
  return new Response(content, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="deo-and-romalyn.ics"' } });
}
