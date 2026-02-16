import { useEffect, useState } from 'react';
import { api } from '../api/client';

type Produto = Record<string, unknown>;

export default function Produtos() {
  const [list, setList] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Partial<Produto> | null>(null);

  const load = () => {
    setLoading(true);
    api.produtos.list().then(setList).finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const save = async () => {
    if (!form) return;
    try {
      if (form.id) await api.produtos.update(Number(form.id), form as Record<string, unknown>);
      else await api.produtos.create(form as Record<string, unknown>);
      setForm(null);
      load();
    } catch (e: unknown) {
      alert((e as Error).message);
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Excluir este produto?')) return;
    try {
      await api.produtos.delete(id);
      load();
    } catch (e: unknown) {
      alert((e as Error).message);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title">Produtos</h1>
      {form ? (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>{form.id ? 'Editar' : 'Novo'} produto</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Código</label>
              <input value={String(form.codigo || '')} onChange={(e) => setForm({ ...form, codigo: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Unidade</label>
              <input value={String(form.unidade || 'UN')} onChange={(e) => setForm({ ...form, unidade: e.target.value })} placeholder="UN" />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Descrição</label>
              <input value={String(form.descricao || '')} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
            </div>
            <div className="form-group">
              <label>NCM</label>
              <input value={String(form.ncm || '')} onChange={(e) => setForm({ ...form, ncm: e.target.value.replace(/\D/g, '').slice(0, 8) })} />
            </div>
            <div className="form-group">
              <label>CFOP</label>
              <input value={String(form.cfop || '5102')} onChange={(e) => setForm({ ...form, cfop: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Valor unitário</label>
              <input type="number" step="0.01" value={String(form.valor_unitario ?? '')} onChange={(e) => setForm({ ...form, valor_unitario: parseFloat(e.target.value) || 0 })} />
            </div>
            <div className="form-group">
              <label>CST ICMS</label>
              <input value={String(form.cst_icms || '00')} onChange={(e) => setForm({ ...form, cst_icms: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Alíquota ICMS %</label>
              <input type="number" step="0.01" value={String(form.aliquota_icms ?? '')} onChange={(e) => setForm({ ...form, aliquota_icms: parseFloat(e.target.value) || 0 })} />
            </div>
          </div>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-primary" onClick={save}>Salvar</button>
            <button className="btn btn-secondary" onClick={() => setForm(null)}>Cancelar</button>
          </div>
        </div>
      ) : (
        <button className="btn btn-primary" onClick={() => setForm({ ativo: 1, unidade: 'UN', cfop: '5102', cst_icms: '00' })}>Novo produto</button>
      )}
      <div className="table-wrapper" style={{ marginTop: '1rem' }}>
        {loading ? (
          <p>Carregando...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Descrição</th>
                <th>NCM</th>
                <th>Unidade</th>
                <th>Valor unit.</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={String(p.id)}>
                  <td>{String(p.codigo)}</td>
                  <td>{String(p.descricao)}</td>
                  <td>{String(p.ncm)}</td>
                  <td>{String(p.unidade)}</td>
                  <td>{Number(p.valor_unitario).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                  <td>
                    <button className="btn btn-secondary" style={{ marginRight: 4 }} onClick={() => setForm(p)}>Editar</button>
                    <button className="btn btn-danger" onClick={() => remove(Number(p.id))}>Excluir</button>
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
