export function apiUrl(path = '') {
  const baseUrl = (process.env.API_URL || 'http://localhost:4000').replace(/\/$/, '');
  if (!path) return baseUrl;
  return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
}
