export async function request(path: 'auth' | 'data', body?: unknown, admin = false) {
  const response = await fetch('/api/' + path, {
    method: body ? 'POST' : 'GET',
    credentials: 'same-origin',
    signal: AbortSignal.timeout(path === 'auth' ? 20000 : 120000),
    headers: {
      'X-HMIF-Client': 'web',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(admin ? { 'X-HMIF-Admin': '1' } : {}),
    },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error || 'Permintaan gagal.');
    throw Object.assign(error, { status: response.status });
  }
  return result;
}
