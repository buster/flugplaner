export interface BerDestination {
  town: string;
  code: string;
  airline: string;
  durationMinutes?: number;
}

const CODE = /^[A-Z]{3}$/;

function parseDuration(text: string): number | undefined {
  const match = /^(\d+):(\d{2})\s*h?$/.exec(text.trim());
  if (!match) {
    return undefined;
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

function cleanAirline(text: string): string {
  return text
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/^,\s*|,\s*$/g, '')
    .trim();
}

function decode(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function cellText(html: string): string {
  return decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

export function parseBerDestinations(html: string): BerDestination[] {
  const destinations: BerDestination[] = [];
  const tables = html.match(/<table[\s\S]*?<\/table>/gi) ?? [];
  for (const table of tables) {
    const rows = table.match(/<tr[\s\S]*?<\/tr>/gi) ?? [];
    for (const row of rows) {
      const cells = [...row.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((match) =>
        cellText(match[1] ?? ''),
      );
      if (cells.length < 4) {
        continue;
      }
      const [town, airports, airlines, time] = cells;
      if (!town || !airports || !airlines) {
        continue;
      }
      if (/^(town|towns|stadt)$/i.test(town)) {
        continue;
      }
      const codes = airports
        .split(/[,\s]+/)
        .map((code) => code.trim().toUpperCase())
        .filter((code) => CODE.test(code));
      const airline = cleanAirline(airlines);
      const durationMinutes = parseDuration(time ?? '');
      for (const code of codes) {
        destinations.push({ town, code, airline, ...(durationMinutes ? { durationMinutes } : {}) });
      }
    }
  }
  return destinations;
}
