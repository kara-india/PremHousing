export const LOCALITY_NAMES = [
  'Mira Road',
  'Mira Road East',
  'Mira Road West',
  'Bhayandar East',
  'Kashimira',
  'Ketkipada',
  'Mira Bhayandar',
];

export const UNSPECIFIED_LOCALITY_KEY = '__unspecified__';

const DEFAULT_LOCALITY_DIRECTORY = LOCALITY_NAMES.filter((name) =>
  !['Mira Road', 'Mira Bhayandar'].includes(name),
);

const MIRA_BHAYANDAR_LON_RANGE = [72.65, 73.03];
const MIRA_BHAYANDAR_LAT_RANGE = [19.08, 19.48];

/**
 * Classify a locality label into a geographic specificity scope.
 * Broad and market-level labels remain distinct. A non-broad name is a
 * neighbourhood candidate only when it comes from the supplied locality
 * directory; names from property text alone remain unverified.
 */
export function classifyLocalityScope(name, localityDirectory = DEFAULT_LOCALITY_DIRECTORY) {
  const trimmed = typeof name === 'string' ? name.trim() : '';
  if (!trimmed || trimmed === UNSPECIFIED_LOCALITY_KEY) return 'unspecified';
  const normalized = trimmed.toLowerCase().replace(/\s+/g, ' ');
  if (normalized === 'mira road') return 'broad';
  if (normalized === 'mira bhayandar' || normalized === 'mira-bhayandar') return 'market';
  const knownNames = new Set(localityDirectory.map((value) => value.toLowerCase().replace(/\s+/g, ' ')));
  return knownNames.has(normalized) ? 'neighbourhood' : 'unverified';
}

export function isMappableLocality(name, localityDirectory = DEFAULT_LOCALITY_DIRECTORY) {
  return classifyLocalityScope(name, localityDirectory) === 'neighbourhood';
}

export function formatLocalityDisplayName(name) {
  const scope = classifyLocalityScope(name);
  if (scope === 'unspecified') return 'Unspecified locality';
  if (scope === 'broad') return 'Mira Road (market-wide / locality unspecified)';
  if (scope === 'market') return 'Mira-Bhayandar (market-wide)';
  return name.trim();
}

export function formatLocalityShortLabel(name) {
  const scope = classifyLocalityScope(name);
  if (scope === 'unspecified') return 'Unspecified locality';
  if (scope === 'broad') return 'Mira Road · unspecified';
  if (scope === 'market') return 'Mira-Bhayandar · market-wide';
  return name.trim();
}

export function getPropertyLocalityKey(property) {
  const trimmed = typeof property?.locality?.name === 'string' ? property.locality.name.trim() : '';
  return trimmed || UNSPECIFIED_LOCALITY_KEY;
}

export function summarizePropertiesByLocality(properties = [], baseNames = LOCALITY_NAMES) {
  const counts = new Map();
  properties.forEach((property) => {
    const key = getPropertyLocalityKey(property);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });

  const orderedKeys = [...new Set([...baseNames, ...counts.keys()])].filter(
    (key) => key !== UNSPECIFIED_LOCALITY_KEY,
  );
  if (counts.has(UNSPECIFIED_LOCALITY_KEY)) {
    orderedKeys.push(UNSPECIFIED_LOCALITY_KEY);
  }

  return orderedKeys.map((key) => {
    const scope = classifyLocalityScope(key, baseNames);
    const displayBase = key === UNSPECIFIED_LOCALITY_KEY ? 'Unspecified locality' : key;
    return {
      key,
      name: displayBase,
      label: formatLocalityDisplayName(key),
      shortLabel: formatLocalityShortLabel(key),
      scope,
      // Coordinates and their verification metadata are carried separately.
      // A locality name alone never authorizes a map point.
      mappable: false,
      count: counts.get(key) ?? 0,
    };
  });
}

export function filterPropertiesByLocality(properties = [], selectedKey = '') {
  if (!selectedKey) return properties;
  return properties.filter((property) => getPropertyLocalityKey(property) === selectedKey);
}

export function isValidMiraBhayandarCoordinate(longitude, latitude) {
  const lon = Number(longitude);
  const lat = Number(latitude);
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return false;
  return (
    lon >= MIRA_BHAYANDAR_LON_RANGE[0]
    && lon <= MIRA_BHAYANDAR_LON_RANGE[1]
    && lat >= MIRA_BHAYANDAR_LAT_RANGE[0]
    && lat <= MIRA_BHAYANDAR_LAT_RANGE[1]
  );
}

/**
 * Keep only explicitly reviewed locality points. A location name and an
 * in-region coordinate are not sufficient proof that the point represents it.
 */
export function getVerifiedLocalityPoints(localities = [], localityDirectory) {
  const knownLocalities = localityDirectory ?? DEFAULT_LOCALITY_DIRECTORY;
  return localities.flatMap((locality) => {
    if (!locality || typeof locality.name !== 'string' || !locality.name.trim()) return [];
    // Never trust a caller-supplied scope alone: the label must also exist in
    // the separately supplied directory of known locality records.
    if (!isMappableLocality(locality.name, knownLocalities)) return [];
    if (locality.coordinateVerified !== true) return [];
    if (typeof locality.coordinateSource !== 'string' || !locality.coordinateSource.trim()) return [];
    if (!isValidMiraBhayandarCoordinate(locality.longitude, locality.latitude)) return [];
    return [{
      name: locality.name.trim(),
      count: Number(locality.count) || 0,
      longitude: Number(locality.longitude),
      latitude: Number(locality.latitude),
      coordinateSource: locality.coordinateSource.trim(),
    }];
  });
}
