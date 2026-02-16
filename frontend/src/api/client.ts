const BASE = '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || 'Erro na requisição');
  }
  return res.json();
}

export const api = {
  empresa: {
    getFirst: () => request<Record<string, unknown> | null>('/empresa'),
    get: (id: number) => request<Record<string, unknown>>(`/empresa/${id}`),
    create: (body: Record<string, unknown>) => request<Record<string, unknown>>('/empresa', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: number, body: Record<string, unknown>) => request<Record<string, unknown>>(`/empresa/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  },
  clientes: {
    list: () => request<Record<string, unknown>[]>('/clientes'),
    get: (id: number) => request<Record<string, unknown>>(`/clientes/${id}`),
    create: (body: Record<string, unknown>) => request<Record<string, unknown>>('/clientes', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: number, body: Record<string, unknown>) => request<Record<string, unknown>>(`/clientes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: number) => request<void>(`/clientes/${id}`, { method: 'DELETE' }),
  },
  produtos: {
    list: (todos?: boolean) => request<Record<string, unknown>[]>(`/produtos${todos ? '?todos=1' : ''}`),
    get: (id: number) => request<Record<string, unknown>>(`/produtos/${id}`),
    create: (body: Record<string, unknown>) => request<Record<string, unknown>>('/produtos', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: number, body: Record<string, unknown>) => request<Record<string, unknown>>(`/produtos/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: number) => request<void>(`/produtos/${id}`, { method: 'DELETE' }),
  },
  configuracoes: {
    getAll: () => request<Record<string, string>>('/configuracoes'),
    setMany: (body: Record<string, string>) => request<Record<string, string>>('/configuracoes', { method: 'PUT', body: JSON.stringify(body) }),
  },
  certificados: {
    list: () => request<{ thumbprint: string; subject: string; validFrom: string; validTo: string }[]>('/certificados'),
  },
  nfe: {
    list: (params?: { status?: string; limit?: number }) => {
      const q = new URLSearchParams();
      if (params?.status) q.set('status', params.status);
      if (params?.limit) q.set('limit', String(params.limit));
      return request<Record<string, unknown>[]>(`/nfe?${q}`);
    },
    get: (id: number) => request<Record<string, unknown>>(`/nfe/${id}`),
    criarRascunho: (body: Record<string, unknown>) => request<Record<string, unknown>>('/nfe/rascunho', { method: 'POST', body: JSON.stringify(body) }),
    emitir: (id: number, certificadoThumbprint?: string) =>
      request<{ nfe: Record<string, unknown>; protocolo?: string; mensagem?: string }>(`/nfe/${id}/emitir`, {
        method: 'POST',
        body: JSON.stringify({ certificadoThumbprint: certificadoThumbprint || undefined }),
      }),
    cancelar: (id: number, justificativa: string) =>
      request<Record<string, unknown>>(`/nfe/${id}/cancelar`, { method: 'POST', body: JSON.stringify({ justificativa }) }),
    getXml: (id: number, tipo: 'enviado' | 'autorizado') => request<{ xml: string }>(`/nfe/${id}/xml/${tipo}`),
  },
};
