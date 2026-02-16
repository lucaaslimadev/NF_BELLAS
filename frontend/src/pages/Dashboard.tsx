import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';

export default function Dashboard() {
  const [empresa, setEmpresa] = useState<Record<string, unknown> | null>(null);
  const [notas, setNotas] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    api.empresa.getFirst().then(setEmpresa).catch(() => setEmpresa(null));
    api.nfe.list({ limit: 10 }).then(setNotas).catch(() => setNotas([]));
  }, []);

  return (
    <div className="container">
      <h1 className="page-title">Início</h1>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Empresa</h2>
        {empresa ? (
          <p>
            <strong>{String(empresa.razao_social)}</strong> — CNPJ {String(empresa.cnpj)}
            <br />
            <Link to="/configuracoes">Configurações</Link>
          </p>
        ) : (
          <p>
            Nenhuma empresa cadastrada. <Link to="/configuracoes">Cadastrar em Configurações</Link>.
          </p>
        )}
      </div>
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Últimas NF-e</h2>
        {notas.length === 0 ? (
          <p>Nenhuma nota emitida ainda. <Link to="/emitir">Emitir NF-e</Link>.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Série</th>
                  <th>Data</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {notas.map((n: Record<string, unknown>) => (
                  <tr key={String(n.id)}>
                    <td>{n.numero}</td>
                    <td>{n.serie}</td>
                    <td>{n.data_emissao ? new Date(String(n.data_emissao)).toLocaleDateString('pt-BR') : '-'}</td>
                    <td>
                      <span className={`badge badge-${statusBadge(String(n.status))}`}>{String(n.status)}</span>
                    </td>
                    <td>
                      <Link to={`/notas?id=${n.id}`}>Ver</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function statusBadge(s: string): string {
  if (s === 'autorizada') return 'success';
  if (s === 'rejeitada' || s === 'cancelada') return 'danger';
  if (s === 'rascunho') return 'info';
  return 'warning';
}
