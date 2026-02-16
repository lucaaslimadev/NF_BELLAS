import { useEffect, useState } from 'react';
import { api } from '../api/client';

type Cliente = Record<string, unknown>;

export default function Clientes() {
  const [list, setList] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Partial<Cliente> | null>(null);

  const load = () => {
    setLoading(true);
    api.clientes.list().then(setList).finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const save = async () => {
    if (!form) return;
    try {
      if (form.id) await api.clientes.update(Number(form.id), form as Record<string, unknown>);
      else await api.clientes.create(form as Record<string, unknown>);
      setForm(null);
      load();
    } catch (e: unknown) {
      alert((e as Error).message);
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Excluir este cliente?')) return;
    try {
      await api.clientes.delete(id);
      load();
    } catch (e: unknown) {
      alert((e as Error).message);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title">Clientes</h1>
      {form ? (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>{form.id ? 'Editar' : 'Novo'} cliente</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>CNPJ/CPF</label>
              <input
                value={String(form.cnpj_cpf || '')}
                onChange={(e) => setForm({ ...form, cnpj_cpf: e.target.value.replace(/\D/g, '').slice(0, 14) })}
                placeholder="Apenas números"
              />
            </div>
            <div className="form-group">
              <label>Razão social / Nome</label>
              <input
                value={String(form.razao_social || '')}
                onChange={(e) => setForm({ ...form, razao_social: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>E-mail</label>
              <input
                type="email"
                value={String(form.email || '')}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Logradouro</label>
              <input value={String(form.logradouro || '')} onChange={(e) => setForm({ ...form, logradouro: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Número</label>
              <input value={String(form.numero || '')} onChange={(e) => setForm({ ...form, numero: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Bairro</label>
              <input value={String(form.bairro || '')} onChange={(e) => setForm({ ...form, bairro: e.target.value })} />
            </div>
            <div className="form-group">
              <label>CEP</label>
              <input value={String(form.cep || '')} onChange={(e) => setForm({ ...form, cep: e.target.value.replace(/\D/g, '').slice(0, 8) })} />
            </div>
            <div className="form-group">
              <label>Município</label>
              <input value={String(form.nome_municipio || '')} onChange={(e) => setForm({ ...form, nome_municipio: e.target.value })} />
            </div>
            <div className="form-group">
              <label>UF</label>
              <input value={String(form.uf || '')} onChange={(e) => setForm({ ...form, uf: e.target.value.toUpperCase().slice(0, 2) })} />
            </div>
          </div>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-primary" onClick={save}>Salvar</button>
            <button className="btn btn-secondary" onClick={() => setForm(null)}>Cancelar</button>
          </div>
        </div>
      ) : (
        <button className="btn btn-primary" onClick={() => setForm({ tipo_pessoa: 'J' })}>Novo cliente</button>
      )}
      <div className="table-wrapper" style={{ marginTop: '1rem' }}>
        {loading ? (
          <p>Carregando...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>CNPJ/CPF</th>
                <th>Razão social</th>
                <th>E-mail</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={String(c.id)}>
                  <td>{String(c.cnpj_cpf)}</td>
                  <td>{String(c.razao_social)}</td>
                  <td>{String(c.email || '-')}</td>
                  <td>
                    <button className="btn btn-secondary" style={{ marginRight: 4 }} onClick={() => setForm(c)}>Editar</button>
                    <button className="btn btn-danger" onClick={() => remove(Number(c.id))}>Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
