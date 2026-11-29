const MARKET_CITY = 'Mira-Bhayandar';

/** Return clean, unique locality names from the public Mira-Bhayandar directory. */
export function normalizeLocalityDirectory(rows) {
  if (!Array.isArray(rows)) return [];

  const byNormalizedName = new Map();
  rows.forEach((row) => {
    if (row?.city !== MARKET_CITY || typeof row.name !== 'string') return;
    const name = row.name.trim();
    if (!name) return;
    const key = name.toLocaleLowerCase('en-IN').replace(/\s+/g, ' ');
    if (!byNormalizedName.has(key)) byNormalizedName.set(key, name);
  });

  return [...byNormalizedName.values()].sort((left, right) => left.localeCompare(right, 'en-IN'));
}

/** Fetch only the public locality directory; never requests property or insight data. */
export async function fetchLocalityDirectory(client, signal) {
  if (!client) throw new Error('Supabase locality directory is unavailable.');

  const { data, error } = await client
    .from('localities')
    .select('name,city')
    .eq('city', MARKET_CITY)
    .order('name', { ascending: true })
    .abortSignal(signal);

  if (error) throw error;
  return normalizeLocalityDirectory(data);
}
