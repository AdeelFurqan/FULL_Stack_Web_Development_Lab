const configuredUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const API_URL = configuredUrl.replace(/\/$/, '').replace(/\/api$/, '');

export async function apiRequest(path, { method = 'GET', body, role = 'customer' } = {}) {
  const response = await fetch(`${API_URL}/api${path.startsWith('/') ? path : `/${path}`}`, {
    method,
    headers: {
      Authorization: 'Bearer demo-token',
      'x-user-role': role,
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof data === 'string'
      ? data
      : Array.isArray(data.message)
        ? data.message.join(', ')
        : data.message;
    throw new Error(message || `Request failed (${response.status})`);
  }

  return data;
}
