import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifyLocalityScope,
  getVerifiedLocalityPoints,
  isMappableLocality,
} from '../src/lib/localities.js';

test('only locality-directory names are neighbourhood candidates', () => {
  assert.equal(classifyLocalityScope('Mira Road'), 'broad');
  assert.equal(classifyLocalityScope('Mira Bhayandar'), 'market');
  assert.equal(classifyLocalityScope('Kashimira'), 'neighbourhood');
  assert.equal(classifyLocalityScope('Unlisted Colony'), 'unverified');
  assert.equal(isMappableLocality('Unlisted Colony'), false);
  assert.equal(isMappableLocality('Kashimira'), true);
  assert.equal(classifyLocalityScope('Unlisted Colony', ['Unlisted Colony']), 'neighbourhood');
});

test('map points require an explicit verified flag, source metadata, and in-area coordinates', () => {
  const points = getVerifiedLocalityPoints([
    { name: 'Kashimira', scope: 'neighbourhood', longitude: 72.86, latitude: 19.28, coordinateVerified: true, coordinateSource: 'owner-reviewed survey' },
    { name: 'Mira Road', scope: 'broad', longitude: 72.86, latitude: 19.28, coordinateVerified: true, coordinateSource: 'owner-reviewed survey' },
    { name: 'Kashimira', scope: 'neighbourhood', longitude: 72.86, latitude: 19.28, coordinateVerified: false, coordinateSource: 'unreviewed import' },
    { name: 'Kashimira', scope: 'neighbourhood', longitude: 72.86, latitude: 19.28, coordinateVerified: true, coordinateSource: '  ' },
    { name: 'Kashimira', scope: 'neighbourhood', longitude: 75.2, latitude: 19.28, coordinateVerified: true, coordinateSource: 'owner-reviewed survey' },
    { name: 'Unlisted Colony', scope: 'unverified', longitude: 72.86, latitude: 19.28, coordinateVerified: true, coordinateSource: 'owner-reviewed survey' },
    { name: 'Invented Place', scope: 'neighbourhood', longitude: 72.86, latitude: 19.28, coordinateVerified: true, coordinateSource: 'owner-reviewed survey' },
  ]);

  assert.deepEqual(points, [{
    name: 'Kashimira',
    count: 0,
    longitude: 72.86,
    latitude: 19.28,
    coordinateSource: 'owner-reviewed survey',
  }]);
});

test('no locality points are returned when coordinates or verification metadata are missing', () => {
  assert.deepEqual(getVerifiedLocalityPoints([
    { name: 'Kashimira', scope: 'neighbourhood' },
    { name: 'Kashimira', scope: 'neighbourhood', longitude: 72.86, latitude: 19.28 },
  ]), []);
});
