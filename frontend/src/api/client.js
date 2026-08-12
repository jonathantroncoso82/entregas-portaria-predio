// Todas as chamadas usam caminhos relativos /api/...
// O nginx faz proxy de /api/ → http://backend:3000

const BASE = '/api';

async function request(method, path, body) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body !== undefined) {
    options.body = JSON.stringify(body);
  }
  const res = await fetch(`${BASE}${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

// ── Entregas ──────────────────────────────────────────────────────────────────
export const getEntregas = () => request('GET', '/entregas');
export const getEntrega = (id) => request('GET', `/entregas/${id}`);
export const createEntrega = (payload) => request('POST', '/entregas', payload);
export const updateStatusEntrega = (id, status) =>
  request('PATCH', `/entregas/${id}/status`, { status });

// ── Destinatários ─────────────────────────────────────────────────────────────
export const getDestinatarios = () => request('GET', '/destinatarios');
export const createDestinatario = (payload) =>
  request('POST', '/destinatarios', payload);

// ── Entregadores ──────────────────────────────────────────────────────────────
export const getEntregadores = () => request('GET', '/entregadores');
export const createEntregador = (payload) =>
  request('POST', '/entregadores', payload);
