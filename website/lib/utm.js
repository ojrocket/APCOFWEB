const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id'];

export function getStoredUtmParams() {
  if (typeof window === 'undefined') return {};
  try {
    const stored = JSON.parse(window.localStorage.getItem('apcof-utm') || '{}');
    return Object.fromEntries(UTM_KEYS.filter((key) => typeof stored[key] === 'string').map((key) => [key, stored[key]]));
  } catch (error) {
    console.error('Unable to read campaign attribution:', error);
    return {};
  }
}
