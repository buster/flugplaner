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

export function parseBerDestinations(html: string): BerDestination[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inCell = false;
  let inTable = false;

  for (let index = 0; index < html.length; index += 1) {
    if (html.startsWith('<table', index)) {
      inTable = true;
      row = [];
      continue;
    }
    if (html.startsWith('</table', index)) {
      inTable = false;
      continue;
    }
    if (html.startsWith('<tr', index)) {
      row = [];
      continue;
    }
    if (html.startsWith('</tr', index)) {
      if (inTable && row.length >= 4) {
        rows.push(row);
      }
      row = [];
      continue;
    }
    if (html.startsWith('<td', index) || html.startsWith('<th', index)) {
      const close = html.indexOf('>', index);
      index = close === -1 ? index : close;
      inCell = true;
      cell = '';
      continue;
    }
    if (html.startsWith('</td', index) || html.startsWith('</th', index)) {
      inCell = false;
      row.push(decode(cell).replace(/\s+/g, ' ').trim());
      continue;
    }
    if (inCell) {
      const nextTag = html.indexOf('<', index);
      if (nextTag === -1) {
        cell += html.slice(index);
        break;
      }
      cell += html.slice(index, nextTag);
      index = nextTag - 1;
    }
  }

  const destinations: BerDestination[] = [];
  for (const cells of rows) {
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
  return destinations;
}
