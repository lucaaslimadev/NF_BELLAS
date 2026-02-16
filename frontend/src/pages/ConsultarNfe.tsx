import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client';

export default function ConsultarNfe() {
  const [searchParams] = useSearchParams();
  const idFromUrl = searchParams.get('id');
  const [list, setList] = useState<Record<string, unknown>[]>([]);
  const [detalhe, setDetalhe] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelando, setCancelando] = useState(false);
  const [xml, setXml] = useState<string | null>(null);
  const [justificativa, setJustificativa] = useState('');

  const load = () => {
    setLoading(true);
    api.nfe.list().then(setList).finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  useEffect(() => {
    if (idFromUrl) {
      api.nfe.get(Number(idFromUrl)).then(setDetalhe).catch(() => setDetalhe(null));
    } else {
      setDetalhe(null);
    }
  }, [idFromUrl]);

  const verXml = async (id: number, tipo: 'enviado' | 'autorizado') => {
    const res = await api.nfe.getXml(id, tipo);
    setXml(res.xml);
  };

  const cancelar = async () => {
    if (!detalhe?.id || !justificativa.trim()) {
      alert('Informe a justificativa (mín. 15 caracteres).');
      return;
    }
    setCancelando(true);
    try {
      await api.nfe.cancelar(Number(detalhe.id), justificativa.trim());
      setDetalhe(null);
      setJustificativa('');
      load();
    } catch (e: unknown) {
      alert((e as Error).message);
    } finally {
      setCancelando(false);
    }
  };

  const statusBadge = (s: string) => {
    if (s === 'autorizada') return 'badge-success';
    if (s === 'rejeitada' || s === 'cancelada') return 'badge-danger';
    if (s === 'rascunho') return 'badge-info';
    return 'badge-warning';
  };

  return (
    <div className="container">
      <h1 className="page-title">Consultar NF-e</h1>
      <div className="table-wrapper">
        {loading ? (
          <p>Carregando...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Número</th>
                <th>Série</th>
                <th>Data</th>
                <th>Cliente</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {list.map((n) => (
                <tr key={String(n.id)}>
                  <td>{n.numero}</td>
                  <td>{n.serie}</td>
                  <td>{n.data_emissao ? new Date(String(n.data_emissao)).toLocaleDateString('pt-BR') : '-'}</td>
                  <td>{(n.cliente as Record<string, unknown>)?.razao_social ?? '-'}</td>
                  <td>{Number(n.valor_total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                  <td><span className={`badge ${statusBadge(String(n.status))}`}>{String(n.status)}</span></td>
                  <td>
                    <button className="btn btn-secondary" style={{ marginRight: 4 }} onClick={() => setDetalhe(n)}>Ver</button>
                    {n.chave && (
                      <>
                        <button className="btn btn-secondary" style={{ marginRight: 4 }} onClick={() => verXml(Number(n.id), 'autorizado')}>XML</button>
                        {n.status === 'autorizada' && (
                          <button className="btn btn-danger" onClick={() => { setDetalhe(n); setJustificativa(''); }}>Cancelar</button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {detalhe && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h2 style={{ marginTop: 0 }}>Detalhe da NF-e #{detalhe.numero}</h2>
          <p><strong>Status:</strong> <span className={`badge ${statusBadge(String(detalhe.status))}`}>{String(detalhe.status)}</span></p>
          {detalhe.protocolo && <p><strong>Protocolo:</strong> {String(detalhe.protocolo)}</p>}
          {detalhe.chave && <p><strong>Chave:</strong> {String(detalhe.chave)}</p>}
          {detalhe.motivo_rejeicao && <p><strong>Motivo rejeição:</strong> {String(detalhe.motivo_rejeicao)}</p>}
          <div style={{ marginTop: '1rem' }}>
            <button className="btn btn-secondary" onClick={() => verXml(Number(detalhe.id), 'enviado')}>XML Enviado</button>
            <button className="btn btn-secondary" style={{ marginLeft: 8 }} onClick={() => verXml(Number(detalhe.id), 'autorizado')}>XML Autorizado</button>
          </div>
          {detalhe.status === 'autorizada' && (
            <div style={{ marginTop: '1rem' }}>
              <div className="form-group">
                <label>Justificativa cancelamento (mín. 15 caracteres)</label>
                <input value={justificativa} onChange={(e) => setJustificativa(e.target.value)} placeholder="Motivo do cancelamento" />
              </div>
              <button className="btn btn-danger" disabled={cancelando || justificativa.trim().length < 15} onClick={cancelar}>
                {cancelando ? 'Cancelando...' : 'Cancelar NF-e'}
              </button>
            </div>
          )}
          <button className="btn btn-secondary" style={{ marginLeft: 8 }} onClick={() => setDetalhe(null)}>Fechar</button>
        </div>
      )}
      {xml && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h3 style={{ marginTop: 0 }}>XML</h3>
          <pre style={{ background: '#f1f5f9', padding: '1rem', overflow: 'auto', maxHeight: 400, fontSize: 12 }}>{xml}</pre>
          <button className="btn btn-secondary" onClick={() => setXml(null)}>Fechar</button>
        </div>
      )}
    </div>
  );
}
