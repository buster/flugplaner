import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { When, Then } from '@cucumber/cucumber';

const HEADER = '"id","ident","type","name","latitude_deg","longitude_deg","elevation_ft","continent","iso_country","iso_region","municipality","scheduled_service","icao_code","iata_code","gps_code","local_code","home_link","wikipedia_link","keywords"';

When(
  'die Anwendung die CSV mit einem grossen, einem mittleren und einem geschlossenen Flughafen importiert',
  async function () {
    const csvPath = path.join(this.dataDir, 'import-filter.csv');
    await writeFile(
      csvPath,
      [
        HEADER,
        '1,"TST","large_airport","Test International",10,20,0,"EU","DE","DE-BE","Test City","yes","EDT1","TST","EDT1","TST",,,',
        '2,"TSM","medium_airport","Medium International",11,21,0,"EU","DE","DE-BE","Medium City","yes","EDT2","TSM","EDT2","TSM",,,',
        '3,"TSC","large_airport","Closed",12,22,0,"EU","DE","DE-BE","Closed City","no","EDT3","TSC","EDT3","TSC",,,',
      ].join('\n'),
      'utf8',
    );
    await this.importer.import(csvPath);
  },
);

Then('enthaelt das Verzeichnis nur den grossen planmaessigen Flughafen', function () {
  assert.ok(this.directory.find('TST'));
  assert.equal(this.directory.find('TSM'), undefined);
  assert.equal(this.directory.find('TSC'), undefined);
});

When('die Anwendung eine CSV mit Name, Region, Hoehe und Links importiert', async function () {
  const csvPath = path.join(this.dataDir, 'import-fields.csv');
  await writeFile(
    csvPath,
    [
      HEADER,
      '1,"TST","large_airport","Test International",10,20,123,"EU","DE","DE-BE","Test City","yes","EDT1","TST","EDT1","TST","https://example.org/test","https://example.org/wiki/TST",',
    ].join('\n'),
    'utf8',
  );
  await this.importer.import(csvPath);
});

Then(
  'traegt der Flughafen Test City den Namen {string}, die Region {string} und den Link {string}',
  function (name, region, link) {
    const airport = this.directory.find('TST');
    assert.ok(airport);
    assert.equal(airport.name, name);
    assert.equal(airport.region, region);
    assert.equal(airport.homeLink, link);
    assert.equal(airport.elevationFt, 123);
  },
);

When('die Anwendung eine CSV ohne den bisherigen Hub Doha importiert', async function () {
  const csvPath = path.join(this.dataDir, 'import-hub.csv');
  await writeFile(
    csvPath,
    [
      HEADER,
      '1,"TSA","large_airport","Alpha International",13,23,0,"EU","DE","DE-BE","Alpha City","yes","EDT4","TSA","EDT4","TSA",,,',
    ].join('\n'),
    'utf8',
  );
  await this.importer.import(csvPath);
});

Then('bleibt Doha ein Hub im Verzeichnis', function () {
  const doha = this.directory.find('DOH');
  assert.ok(doha);
  assert.equal(doha.hub, true);
});
