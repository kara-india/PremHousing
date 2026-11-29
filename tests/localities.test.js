import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifyLocalityScope,
  filterPropertiesByLocality,
  formatLocalityDisplayName,
  formatLocalityShortLabel,
  getPropertyLocalityKey,
  isMappableLocality,
  isValidMiraBhayandarCoordinate,
  LOCALITY_NAMES,
  summarizePropertiesByLocality,
  UNSPECIFIED_LOCALITY_KEY,
} from '../src/lib/localities.js';

test('classifyLocalityScope distinguishes broad, market, neighbourhood, and unspecified labels', () => {
  assert.equal(classifyLocalityScope('Mira Road'), 'broad');
  assert.equal(classifyLocalityScope('  mira road  '), 'broad');
  assert.equal(classifyLocalityScope('Mira Bhayandar'), 'market');
  assert.equal(classifyLocalityScope('Mira-Bhayandar'), 'market');
  assert.equal(classifyLocalityScope('Mira Road East'), 'neighbourhood');
  assert.equal(classifyLocalityScope('Kashimira'), 'neighbourhood');
  assert.equal(classifyLocalityScope(''), 'unspecified');
  assert.equal(classifyLocalityScope('   '), 'unspecified');
  assert.equal(classifyLocalityScope(null), 'unspecified');
  assert.equal(classifyLocalityScope(undefined), 'unspecified');
});

test('isMappableLocality excludes broad, market-wide, and unspecified buckets from pin plotting', () => {
  assert.equal(isMappableLocality('Mira Road'), false);
  assert.equal(isMappableLocality('Mira Bhayandar'), false);
  assert.equal(isMappableLocality(''), false);
  assert.equal(isMappableLocality(UNSPECIFIED_LOCALITY_KEY), false);
  assert.equal(isMappableLocality('Mira Road East'), true);
  assert.equal(isMappableLocality('Bhayandar East'), true);
  assert.equal(isMappableLocality('Kashimira'), true);
});

test('formatLocalityDisplayName and formatLocalityShortLabel surface explicit scope disclosures', () => {
  assert.equal(formatLocalityDisplayName('Mira Road'), 'Mira Road (market-wide / locality unspecified)');
  assert.equal(formatLocalityShortLabel('Mira Road'), 'Mira Road · unspecified');
  assert.equal(formatLocalityDisplayName('Mira Bhayandar'), 'Mira-Bhayandar (market-wide)');
  assert.equal(formatLocalityShortLabel('Mira Bhayandar'), 'Mira-Bhayandar · market-wide');
  assert.equal(formatLocalityDisplayName(''), 'Unspecified locality');
  assert.equal(formatLocalityDisplayName('Mira Road East'), 'Mira Road East');
});

test('summarizePropertiesByLocality counts broad, neighbourhood, zero-inventory, and missing localities accurately', () => {
  const sample = [
    { id: '1', locality: { name: 'Mira Road' } },
    { id: '2', locality: { name: 'Mira Road' } },
    { id: '3', locality: { name: 'Mira Road East' } },
    { id: '4', locality: null },
    { id: '5', locality: { name: '   ' } },
  ];

  const summary = summarizePropertiesByLocality(sample);
  const byKey = new Map(summary.map((entry) => [entry.key, entry]));

  assert.equal(byKey.get('Mira Road').count, 2);
  assert.equal(byKey.get('Mira Road').scope, 'broad');
  assert.equal(byKey.get('Mira Road').mappable, false);

  assert.equal(byKey.get('Mira Road East').count, 1);
  assert.equal(byKey.get('Mira Road East').scope, 'neighbourhood');
  assert.equal(byKey.get('Mira Road East').mappable, false);

  assert.equal(byKey.get('Ketkipada').count, 0);
  assert.equal(byKey.get('Mira Bhayandar').mappable, false);

  assert.equal(byKey.get(UNSPECIFIED_LOCALITY_KEY).count, 2);
  assert.equal(byKey.get(UNSPECIFIED_LOCALITY_KEY).mappable, false);
  assert.equal(byKey.get(UNSPECIFIED_LOCALITY_KEY).name, 'Unspecified locality');

  const withoutMissing = summarizePropertiesByLocality([{ id: '1', locality: { name: 'Kashimira' } }]);
  assert.equal(withoutMissing.some((entry) => entry.key === UNSPECIFIED_LOCALITY_KEY), false);
  assert.equal(withoutMissing.length, LOCALITY_NAMES.length);
});

test('filterPropertiesByLocality and getPropertyLocalityKey handle unspecified and selected localities', () => {
  const sample = [
    { id: 'a', locality: { name: 'Mira Road' } },
    { id: 'b', locality: { name: 'Kashimira' } },
    { id: 'c', locality: null },
  ];

  assert.equal(getPropertyLocalityKey(sample[2]), UNSPECIFIED_LOCALITY_KEY);
  assert.equal(filterPropertiesByLocality(sample, '').length, 3);
  assert.deepEqual(filterPropertiesByLocality(sample, 'Kashimira').map((p) => p.id), ['b']);
  assert.deepEqual(filterPropertiesByLocality(sample, UNSPECIFIED_LOCALITY_KEY).map((p) => p.id), ['c']);
});

test('isValidMiraBhayandarCoordinate rejects missing, NaN, and out-of-bounds coordinates', () => {
  assert.equal(isValidMiraBhayandarCoordinate(72.864, 19.281), true);
  assert.equal(isValidMiraBhayandarCoordinate('72.864', '19.281'), true);
  assert.equal(isValidMiraBhayandarCoordinate(Number.NaN, 19.281), false);
  assert.equal(isValidMiraBhayandarCoordinate(null, 19.281), false);
  assert.equal(isValidMiraBhayandarCoordinate(undefined, undefined), false);
  assert.equal(isValidMiraBhayandarCoordinate(0, 0), false);
  assert.equal(isValidMiraBhayandarCoordinate(77.2, 28.6), false);
});
