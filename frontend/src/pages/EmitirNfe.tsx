import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';

type Item = {
  id_produto?: number;
  codigo: string;
  descricao: string;
  ncm: string;
  cfop: string;
  unidade: string;
  quantidade: number;
  valor_unitario: number;
  valor_total?: number;
  cst_icms?: string;
  csosn?: string;
  aliquota_icms?: number;
  valor_icms?: number;
  cst_pis?: string;
  aliquota_pis?: number;
  valor_pis?: number;
  cst_cofins?: string;
  aliquota_cofins?: number;
  valor_cofins?: number;
};

export default function EmitirNfe() {
  const navigate = useNavigate();
  const [empresa, setEmpresa] = useState<Record<string, unknown> | null>(null);
  const [clientes, setClientes] = useState<Record<string, unknown>[]>([]);
  const [produtos, setProdutos] = useState<Record<string, unknown>[]>([]);
  const [certificados, setCertificados] = useState<{ thumbprint: string; subject: string }[]>([]);
  const [idCliente, setIdCliente] = useState<number | ''>('');
  const [naturezaOperacao, setNaturezaOperacao] = useState('Venda de mercadoria');
  const [numero, setNumero] = useState('');
  const [itens, setItens] = useState<Item[]>([]);
  const [produtoParaAdicionar, setProdutoParaAdicionar] = useState<string>('');
  const [qtdParaAdicionar, setQtdParaAdicionar] = useState('1');
  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    api.empresa.getFirst().then(setEmpresa).catch(() => setEmpresa(null));
    api.clientes.list().then(setClientes).catch(() => setClientes([]));
    api.produtos.list().then(setProdutos).catch(() => setProdutos([]));
    api.certificados.list().then((c) => setCertificados(c)).catch(() => setCertificados([]));
  }, []);

  const addItem = (p: Record<string, unknown>) => {
    const qtd = parseFloat(qtdParaAdicionar) || 1;
    const vUnit = Number(p.valor_unitario) || 0;
    const vTotal = qtd * vUnit;
    setItens((prev) => [
      ...prev,
      {
        id_produto: Number(p.id),
        codigo: String(p.codigo),
        descricao: String(p.descricao),
        ncm: String(p.ncm),
        cfop: String(p.cfop || '5102'),
        unidade: String(p.unidade || 'UN'),
        quantidade: qtd,
        valor_unitario: vUnit,
        valor_total: vTotal,
        cst_icms: String(p.cst_icms || '00'),
        aliquota_icms: Number(p.aliquota_icms) || 0,
        valor_icms: (Number(p.aliquota_icms) / 100) * vTotal || 0,
        cst_pis: String(p.cst_pis || '01'),
        aliquota_pis: Number(p.aliquota_pis) || 0,
        valor_pis: (Number(p.aliquota_pis) / 100) * vTotal || 0,
        cst_cofins: String(p.cst_cofins || '01'),
        aliquota_cofins: Number(p.aliquota_cofins) || 0,
        valor_cofins: (Number(p.aliquota_cofins) / 100) * vTotal || 0,
      },
    ]);
    setProdutoParaAdicionar('');
    setQtdParaAdicionar('1');
  };

  const removeItem = (index: number) => setItens((prev) => prev.filter((_, i) => i !== index));

  const criarRascunho = async () => {
    if (!empresa?.id || !idCliente || !numero || itens.length === 0) {
      setMensagem('Preencha empresa, cliente, número e pelo menos um item.');
      return;
    }
    setLoading(true);
    setMensagem('');
    try {
      const body = {
        id_empresa: Number(empresa.id),
        id_cliente: Number(idCliente),
        natureza_operacao: naturezaOperacao,
        numero: parseInt(numero, 10),
        serie: 1,
        itens,
      };
      const nfe = await api.nfe.criarRascunho(body);
      setMensagem('Rascunho criado. Deseja enviar para a SEFAZ agora?');
      setNumero('');
      setItens([]);
      const enviar = confirm('Rascunho criado. Enviar para SEFAZ agora?');
      if (enviar && nfe.id) {
        const thumb = certificados.length > 0 ? certificados[0].thumbprint : undefined;
        const res = await api.nfe.emitir(Number(nfe.id), thumb);
        if (res.protocolo) {
          setMensagem('NF-e autorizada. Protocolo: ' + res.protocolo);
          navigate('/notas');
        } else if (res.mensagem) setMensagem('Rejeição: ' + res.mensagem);
      }
    } catch (e: unknown) {
      setMensagem((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const produtoSelecionado = produtos.find((p) => String(p.id) === produtoParaAdicionar);

  return (
    <div className="container">
      <h1 className="page-title">Emitir NF-e</h1>
      {!empresa && <p className="card">Cadastre a empresa em Configurações antes de emitir.</p>}
      <div className="card">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Cliente</label>
            <select value={idCliente} onChange={(e) => setIdCliente(e.target.value ? Number(e.target.value) : '')}>
              <option value="">Selecione</option>
              {clientes.map((c) => (
                <option key={String(c.id)} value={c.id}>{String(c.razao_social)}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Número da NF-e</label>
            <input type="number" value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="Ex: 1" />
          </div>
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Natureza da operação</label>
            <input value={naturezaOperacao} onChange={(e) => setNaturezaOperacao(e.target.value)} />
          </div>
        </div>
      </div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Itens</h3>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <select
            value={produtoParaAdicionar}
            onChange={(e) => setProdutoParaAdicionar(e.target.value)}
            style={{ width: 300 }}
          >
            <option value="">Selecione um produto</option>
            {produtos.map((p) => (
              <option key={String(p.id)} value={String(p.id)}>{String(p.codigo)} - {String(p.descricao)}</option>
            ))}
          </select>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={qtdParaAdicionar}
            onChange={(e) => setQtdParaAdicionar(e.target.value)}
            style={{ width: 80 }}
            placeholder="Qtd"
          />
          <button
            className="btn btn-primary"
            disabled={!produtoSelecionado}
            onClick={() => produtoSelecionado && addItem(produtoSelecionado)}
          >
            Adicionar
          </button>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Descrição</th>
                <th>Qtd</th>
                <th>Valor unit.</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item, i) => (
                <tr key={i}>
                  <td>{item.codigo}</td>
                  <td>{item.descricao}</td>
                  <td>{item.quantidade}</td>
                  <td>{item.valor_unitario.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                  <td>{(item.valor_total ?? item.quantidade * item.valor_unitario).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                  <td><button className="btn btn-secondary" onClick={() => removeItem(i)}>Remover</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: '1rem' }}>
          Total: {itens.reduce((s, i) => s + (i.valor_total ?? i.quantidade * i.valor_unitario), 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </p>
        <button className="btn btn-primary" disabled={loading || !empresa} onClick={criarRascunho}>
          {loading ? 'Enviando...' : 'Criar rascunho e enviar'}
        </button>
      </div>
      {mensagem && <div className="card" style={{ background: '#fef3c7' }}>{mensagem}</div>}
    </div>
  );
}
