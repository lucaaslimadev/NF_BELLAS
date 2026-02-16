import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function Configuracoes() {
  const [empresa, setEmpresa] = useState<Record<string, unknown> | null>(null);
  const [configs, setConfigs] = useState<Record<string, string>>({});
  const [certificados, setCertificados] = useState<{ thumbprint: string; subject: string; validTo: string }[]>([]);
  const [formEmpresa, setFormEmpresa] = useState<Record<string, unknown>>({});
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    api.empresa.getFirst().then((e) => {
      setEmpresa(e);
      if (e) setFormEmpresa(e);
    }).catch(() => setEmpresa(null));
    api.configuracoes.getAll().then(setConfigs).catch(() => setConfigs({}));
    api.certificados.list().then(setCertificados).catch(() => setCertificados([]));
  }, []);

  const saveEmpresa = async () => {
    setSalvando(true);
    try {
      if (empresa?.id) {
        await api.empresa.update(Number(empresa.id), formEmpresa);
      } else {
        await api.empresa.create(formEmpresa);
      }
      const e = await api.empresa.getFirst();
      setEmpresa(e);
      if (e) setFormEmpresa(e);
    } catch (e: unknown) {
      alert((e as Error).message);
    } finally {
      setSalvando(false);
    }
  };

  const saveConfigs = async () => {
    setSalvando(true);
    try {
      const updated = await api.configuracoes.setMany(configs);
      setConfigs(updated);
    } catch (e: unknown) {
      alert((e as Error).message);
    } finally {
      setSalvando(false);
    }
  };

  const updateConfig = (key: string, value: string) => {
    setConfigs((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="container">
      <h1 className="page-title">Configurações</h1>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Empresa (emitente)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>CNPJ</label>
            <input
              value={String(formEmpresa.cnpj || '')}
              onChange={(e) => setFormEmpresa({ ...formEmpresa, cnpj: e.target.value.replace(/\D/g, '').slice(0, 14) })}
              placeholder="Apenas números"
            />
          </div>
          <div className="form-group">
            <label>Razão social</label>
            <input value={String(formEmpresa.razao_social || '')} onChange={(e) => setFormEmpresa({ ...formEmpresa, razao_social: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Nome fantasia</label>
            <input value={String(formEmpresa.nome_fantasia || '')} onChange={(e) => setFormEmpresa({ ...formEmpresa, nome_fantasia: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Inscrição Estadual</label>
            <input value={String(formEmpresa.ie || '')} onChange={(e) => setFormEmpresa({ ...formEmpresa, ie: e.target.value })} />
          </div>
          <div className="form-group">
            <label>CRT (1=Simples, 2=Simples excesso, 3=Normal)</label>
            <input type="number" min="1" max="3" value={String(formEmpresa.crt ?? 1)} onChange={(e) => setFormEmpresa({ ...formEmpresa, crt: parseInt(e.target.value, 10) || 1 })} />
          </div>
          <div className="form-group">
            <label>Logradouro</label>
            <input value={String(formEmpresa.logradouro || '')} onChange={(e) => setFormEmpresa({ ...formEmpresa, logradouro: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Número</label>
            <input value={String(formEmpresa.numero || '')} onChange={(e) => setFormEmpresa({ ...formEmpresa, numero: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Bairro</label>
            <input value={String(formEmpresa.bairro || '')} onChange={(e) => setFormEmpresa({ ...formEmpresa, bairro: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Código município (IBGE)</label>
            <input value={String(formEmpresa.cod_municipio || '')} onChange={(e) => setFormEmpresa({ ...formEmpresa, cod_municipio: e.target.value.replace(/\D/g, '').slice(0, 7) })} />
          </div>
          <div className="form-group">
            <label>Nome município</label>
            <input value={String(formEmpresa.nome_municipio || '')} onChange={(e) => setFormEmpresa({ ...formEmpresa, nome_municipio: e.target.value })} />
          </div>
          <div className="form-group">
            <label>UF</label>
            <input value={String(formEmpresa.uf || '')} onChange={(e) => setFormEmpresa({ ...formEmpresa, uf: e.target.value.toUpperCase().slice(0, 2) })} />
          </div>
          <div className="form-group">
            <label>CEP</label>
            <input value={String(formEmpresa.cep || '')} onChange={(e) => setFormEmpresa({ ...formEmpresa, cep: e.target.value.replace(/\D/g, '').slice(0, 8) })} />
          </div>
          <div className="form-group">
            <label>Telefone</label>
            <input value={String(formEmpresa.fone || '')} onChange={(e) => setFormEmpresa({ ...formEmpresa, fone: e.target.value })} />
          </div>
          <div className="form-group">
            <label>E-mail</label>
            <input type="email" value={String(formEmpresa.email || '')} onChange={(e) => setFormEmpresa({ ...formEmpresa, email: e.target.value })} />
          </div>
        </div>
        <button className="btn btn-primary" disabled={salvando} onClick={saveEmpresa}>Salvar empresa</button>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Certificado digital</h2>
        {certificados.length === 0 ? (
          <p>Nenhum certificado listado (no Windows, conecte o token/cartão A3).</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {certificados.map((c) => (
              <li key={c.thumbprint} style={{ marginBottom: '0.5rem' }}>
                <strong>{c.subject}</strong> — Válido até {new Date(c.validTo).toLocaleDateString('pt-BR')}
                <br />
                <code style={{ fontSize: 12 }}>{c.thumbprint}</code>
              </li>
            ))}
          </ul>
        )}
        <p style={{ fontSize: 14, color: '#64748b' }}>O certificado selecionado nas configurações abaixo será usado na emissão.</p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>SEFAZ e ambiente</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Ambiente (1=Produção, 2=Homologação)</label>
            <input
              value={configs.ambiente_sefaz ?? '2'}
              onChange={(e) => updateConfig('ambiente_sefaz', e.target.value)}
              placeholder="2"
            />
          </div>
          <div className="form-group">
            <label>UF padrão</label>
            <input
              value={configs.uf_padrao ?? ''}
              onChange={(e) => updateConfig('uf_padrao', e.target.value.toUpperCase().slice(0, 2))}
              placeholder="SP"
            />
          </div>
          <div className="form-group">
            <label>Thumbprint do certificado (opcional)</label>
            <input
              value={configs.certificado_thumbprint ?? ''}
              onChange={(e) => updateConfig('certificado_thumbprint', e.target.value)}
              placeholder="Deixe em branco para usar o primeiro da lista"
            />
          </div>
        </div>
        <button className="btn btn-primary" disabled={salvando} onClick={saveConfigs}>Salvar configurações</button>
      </div>
    </div>
  );
}
