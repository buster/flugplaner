import { expect } from '@playwright/test';
import { Given, When, Then } from '@cucumber/cucumber';

const SEGMENTS = [
  { airline: 'Qatar Airways', flightNumber: 'QR82', origin: 'BER', destination: 'DOH', departureDate: '2027-04-06', departureTime: '21:40', arrivalDate: '2027-04-07', arrivalTime: '04:55', price: '430' },
  { airline: 'Qatar Airways', flightNumber: 'QR84', origin: 'DOH', destination: 'BKK', departureDate: '2027-04-09', departureTime: '10:00', arrivalDate: '2027-04-09', arrivalTime: '20:40', price: '390' },
  { airline: 'Emirates', flightNumber: 'EK48', origin: 'BER', destination: 'DXB', departureDate: '2027-04-06', departureTime: '22:00', arrivalDate: '2027-04-07', arrivalTime: '06:00', price: '520' },
  { airline: 'Emirates', flightNumber: 'EK372', origin: 'DXB', destination: 'BKK', departureDate: '2027-04-08', departureTime: '22:00', arrivalDate: '2027-04-09', arrivalTime: '07:00', price: '470' },
  { airline: 'Qatar Airways', flightNumber: 'QR831', origin: 'BKK', destination: 'DOH', departureDate: '2027-04-23', departureTime: '19:00', arrivalDate: '2027-04-23', arrivalTime: '22:00', price: '300' },
  { airline: 'Qatar Airways', flightNumber: 'QR80', origin: 'DOH', destination: 'BER', departureDate: '2027-04-26', departureTime: '02:00', arrivalDate: '2027-04-26', arrivalTime: '07:30', price: '350' },
  { airline: 'Emirates', flightNumber: 'EK375', origin: 'BKK', destination: 'DXB', departureDate: '2027-04-23', departureTime: '18:00', arrivalDate: '2027-04-23', arrivalTime: '23:30', price: '320' },
  { airline: 'Emirates', flightNumber: 'EK47', origin: 'DXB', destination: 'BER', departureDate: '2027-04-26', departureTime: '02:00', arrivalDate: '2027-04-26', arrivalTime: '07:00', price: '360' },
];

async function createPlan(page) {
  await page.goto('/plans/new');
  await page.getByLabel('Name des Reiseplans').fill('Fruehjahr 2027');
  await page.getByLabel('Startort').selectOption('BER');
  await page.getByLabel('Frueheste Hinreise').fill('2027-03-20');
  await page.getByLabel('Spaeteste Rueckkehr').fill('2027-04-28');
  await page.getByLabel('Personenzahl').fill('4');
  await page.getByLabel('Zielkandidaten').selectOption(['BKK']);
  await Promise.all([
    page.waitForURL(/\/plans\/[0-9a-f-]+$/),
    page.getByRole('button', { name: 'Reiseplan speichern' }).click(),
  ]);
  return page.url();
}

async function approveStopovers(page) {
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

async function createSegment(page, segment) {
  await page.goto('/segments');
  await page.getByLabel('Airline').fill(segment.airline);
  await page.getByLabel('Flugnummer').fill(segment.flightNumber);
  await page.getByLabel('Startort').selectOption(segment.origin);
  await page.getByLabel('Zielflughafen').selectOption(segment.destination);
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

Given(
  'ein Reiseplan mit freigegebenen Stopovers und acht Flugsegmenten existiert',
  async function () {
    const planUrl = await createPlan(this.page);
    await approveStopovers(this.page);
    for (const segment of SEGMENTS) {
      await createSegment(this.page, segment);
    }
    this.planUrl = planUrl;
    await this.page.goto(planUrl);
  },
);

When(
  'der Urlaubsplaner den Routenvergleich nach Familienpreis sortiert',
  async function () {
    if (this.page.url().includes('/compare')) {
      return;
    }
    await Promise.all([
      this.page.waitForURL(/\/plans\/[0-9a-f-]+\/compare/),
      this.page.getByRole('link', { name: 'Routen vergleichen' }).click(),
    ]);
  },
);

When(
  'der Urlaubsplaner den Routenvergleich nach Gesamtbewertung sortiert',
  async function () {
    if (!this.page.url().includes('/compare')) {
      await Promise.all([
        this.page.waitForURL(/\/plans\/[0-9a-f-]+\/compare/),
        this.page.getByRole('link', { name: 'Routen vergleichen' }).click(),
      ]);
    }
    await Promise.all([
      this.page.waitForURL(/sort=score/),
      this.page.getByRole('link', { name: 'Nach Gesamtbewertung sortieren' }).click(),
    ]);
  },
);

Then(
  'steht die Route ueber Doha hin und Dubai zurueck an erster Stelle',
  async function () {
    const first = this.page.locator('main table tbody tr').first();
    await expect(first.getByRole('cell').nth(1)).toHaveText('DOH');
    await expect(first.getByRole('cell').nth(2)).toHaveText('DXB');
    await expect(first).toContainText('6000 EUR');
  },
);

Then(
  'steht die Route ueber Dubai hin und Doha zurueck an erster Stelle',
  async function () {
    const first = this.page.locator('main table tbody tr').first();
    await expect(first.getByRole('cell').nth(1)).toHaveText('DXB');
    await expect(first.getByRole('cell').nth(2)).toHaveText('DOH');
    await expect(first).toContainText('100 Prozent');
  },
);
