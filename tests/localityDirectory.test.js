import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchLocalityDirectory, normalizeLocalityDirectory } from '../src/lib/localityDirectory.js';

const row = (name, city = 'Mira-Bhayandar') => ({ name, city });

test('normalizeLocalityDirectory returns sorted unique, trimmed market localities', () => {
  const result = normalizeLocalityDirectory([
    row(' Kashimira '),
    row('Mira Road'),
    row('kashimira'),
    row('Other place', 'Mumbai'),
    row('   '),
    { city: 'Mira-Bhayandar', name: null },
  ]);

  assert.deepEqual(result, ['Kashimira', 'Mira Road']);
});

test('normalizeLocalityDirectory treats absent or malformed rows as an empty directory', () => {
  assert.deepEqual(normalizeLocalityDirectory(null), []);
  assert.deepEqual(normalizeLocalityDirectory({ name: 'Mira Road' }), []);
});

test('fetchLocalityDirectory requests only the Mira-Bhayandar locality directory', async () => {
  const calls = [];
  const records = [row('Kashimira'), row('Mira Road')];
  const query = {
    select(columns) { calls.push(['select', columns]); return this; },
    eq(column, value) { calls.push(['eq', column, value]); return this; },
    order(column, options) { calls.push(['order', column, options]); return this; },
    abortSignal(signal) { calls.push(['abortSignal', signal]); return Promise.resolve({ data: records, error: null }); },
  };
  const client = { from(table) { calls.push(['from', table]); return query; } };
  const signal = new AbortController().signal;

  const result = await fetchLocalityDirectory(client, signal);

  assert.deepEqual(result, ['Kashimira', 'Mira Road']);
  assert.deepEqual(calls, [
    ['from', 'localities'],
    ['select', 'name,city'],
    ['eq', 'city', 'Mira-Bhayandar'],
    ['order', 'name', { ascending: true }],
    ['abortSignal', signal],
  ]);
});

test('fetchLocalityDirectory surfaces query failures without hiding them', async () => {
  const error = new Error('query denied');
  const query = {
    select() { return this; },
    eq() { return this; },
    order() { return this; },
    abortSignal() { return Promise.resolve({ data: null, error }); },
  };
  const client = { from() { return query; } };

  await assert.rejects(fetchLocalityDirectory(client), error);
});
