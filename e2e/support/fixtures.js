export const AIRPORT_LABELS = {
  BER: 'Berlin (BER)',
  MIA: 'Miami (MIA)',
  BKK: 'Bangkok (BKK)',
  AKL: 'Auckland (AKL)',
  DOH: 'Doha (DOH)',
  DXB: 'Dubai (DXB)',
};

export function airportText(code) {
  return AIRPORT_LABELS[code] ?? code;
}

export const SEGMENTS = [
  { airline: 'Qatar Airways', flightNumber: 'QR82', origin: 'BER', destination: 'DOH', departureDate: '2027-04-06', departureTime: '21:40', arrivalDate: '2027-04-07', arrivalTime: '04:55', price: '430' },
  { airline: 'Qatar Airways', flightNumber: 'QR84', origin: 'DOH', destination: 'BKK', departureDate: '2027-04-09', departureTime: '10:00', arrivalDate: '2027-04-09', arrivalTime: '20:40', price: '390' },
  { airline: 'Emirates', flightNumber: 'EK48', origin: 'BER', destination: 'DXB', departureDate: '2027-04-06', departureTime: '22:00', arrivalDate: '2027-04-07', arrivalTime: '06:00', price: '520' },
  { airline: 'Emirates', flightNumber: 'EK372', origin: 'DXB', destination: 'BKK', departureDate: '2027-04-08', departureTime: '22:00', arrivalDate: '2027-04-09', arrivalTime: '07:00', price: '470' },
  { airline: 'Qatar Airways', flightNumber: 'QR831', origin: 'BKK', destination: 'DOH', departureDate: '2027-04-23', departureTime: '19:00', arrivalDate: '2027-04-23', arrivalTime: '22:00', price: '300' },
  { airline: 'Qatar Airways', flightNumber: 'QR80', origin: 'DOH', destination: 'BER', departureDate: '2027-04-26', departureTime: '02:00', arrivalDate: '2027-04-26', arrivalTime: '07:30', price: '350' },
  { airline: 'Emirates', flightNumber: 'EK375', origin: 'BKK', destination: 'DXB', departureDate: '2027-04-23', departureTime: '18:00', arrivalDate: '2027-04-23', arrivalTime: '23:30', price: '320' },
  { airline: 'Emirates', flightNumber: 'EK47', origin: 'DXB', destination: 'BER', departureDate: '2027-04-26', departureTime: '02:00', arrivalDate: '2027-04-26', arrivalTime: '07:00', price: '360' },
];

export async function createPlan(page) {
  await page.goto('/plans/new');
  await page.getByLabel('Name des Reiseplans').fill('Fruehjahr 2027');
  await page.getByLabel('Startort').fill(airportText('BER'));
  await page.getByLabel('Frueheste Hinreise').fill('2027-03-20');
  await page.getByLabel('Spaeteste Rueckkehr').fill('2027-04-28');
  await page.getByLabel('Personenzahl').fill('4');
  await page.getByLabel('Zielkandidaten').fill(airportText('BKK'));
  await Promise.all([
    page.waitForURL(/\/plans\/[0-9a-f-]+$/),
    page.getByRole('button', { name: 'Reiseplan speichern' }).click(),
  ]);
  return page.url();
}

export async function approveStopovers(page, planUrl) {
  await page.goto('/connections');
  await page
    .getByLabel('Verbindungen')
    .fill(
      'BER-DOH; Qatar Airways\nDOH-BKK; Qatar Airways\nBER-DXB; Emirates\nDXB-BKK; Emirates',
    );
  await page.getByRole('button', { name: 'Verbindungen speichern' }).click();
  await page.goto(planUrl);
  const card = page.locator('.card', { hasText: 'Bangkok (BKK)' });
  await Promise.all([
    page.waitForURL(/\/plans\/[0-9a-f-]+\/stopovers\/BKK$/),
    card.getByRole('link', { name: 'Stopovers waehlen' }).click(),
  ]);
  await page.getByRole('checkbox', { name: 'Doha (DOH)' }).check();
  await page.getByRole('checkbox', { name: 'Dubai (DXB)' }).check();
  await Promise.all([
    page.waitForURL(/\/plans\/[0-9a-f-]+$/),
    page.getByRole('button', { name: 'Stopover speichern' }).click(),
  ]);
}

export async function createSegment(page, segment) {
  await page.goto('/segments');
  await page.getByLabel('Airline').fill(segment.airline);
  await page.getByLabel('Flugnummer').fill(segment.flightNumber);
  await page.getByLabel('Startort').fill(airportText(segment.origin));
  await page.getByLabel('Zielflughafen').fill(airportText(segment.destination));
  await page.getByLabel('Abflugdatum').fill(segment.departureDate);
  await page.getByLabel('Abflugzeit').fill(segment.departureTime);
  await page.getByLabel('Ankunftsdatum').fill(segment.arrivalDate);
  await page.getByLabel('Ankunftszeit').fill(segment.arrivalTime);
  await page.getByLabel('Preis', { exact: true }).fill(segment.price);
  await page.getByLabel('Waehrung').fill('EUR');
  await Promise.all([
    page.waitForURL(/\/segments$/),
    page.getByRole('button', { name: 'Flugsegment speichern' }).click(),
  ]);
}

export async function seedComparison(page) {
  const planUrl = await createPlan(page);
  await approveStopovers(page, planUrl);
  for (const segment of SEGMENTS) {
    await createSegment(page, segment);
  }
  await page.goto(planUrl);
  return planUrl;
}

export async function saveFirstRoute(page) {
  await Promise.all([
    page.waitForURL(/\/plans\/[0-9a-f-]+\/compare/),
    page.getByRole('link', { name: 'Routen vergleichen' }).click(),
  ]);
  const firstRow = page.locator('main table tbody tr').first();
  await Promise.all([
    page.waitForURL(/\/plans\/[0-9a-f-]+\/routes\/[0-9a-f-]+$/),
    firstRow.getByRole('button', { name: 'Route speichern' }).click(),
  ]);
  return page.url();
}
