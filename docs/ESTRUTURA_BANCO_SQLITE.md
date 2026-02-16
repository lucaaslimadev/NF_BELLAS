# Estrutura do Banco de Dados SQLite

## Arquivo do banco
- **Nome**: `nfe_bellas.db`
- **Local padrão**: mesma pasta do executável/backend ou subpasta `data/`
- **Backup**: cópia do arquivo `.db` é suficiente

---

## Tabelas

### empresa
Dados da empresa emissora (única no sistema).

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | INTEGER PK | Identificador |
| razao_social | TEXT | Razão social |
| nome_fantasia | TEXT | Nome fantasia |
| cnpj | TEXT UNIQUE | CNPJ (apenas números) |
| ie | TEXT | Inscrição Estadual |
| ie_st | TEXT | IE ST (se aplicável) |
| crt | INTEGER | Código de Regime Tributário (1, 2, 3) |
| logradouro | TEXT | Endereço |
| numero | TEXT | Número |
| complemento | TEXT | Complemento |
| bairro | TEXT | Bairro |
| cod_municipio | TEXT | Código IBGE do município |
| nome_municipio | TEXT | Nome do município |
| uf | TEXT | UF (2 caracteres) |
| cep | TEXT | CEP |
| cod_pais | TEXT | Código país (105 = Brasil) |
| nome_pais | TEXT | Nome país |
| fone | TEXT | Telefone |
| email | TEXT | E-mail |
| csc_id | TEXT | ID do CSC (Token) |
| csc | TEXT | Token CSC (para NFC-e se necessário) |
| created_at | DATETIME | Criação |
| updated_at | DATETIME | Atualização |

---

### clientes
Destinatários das NF-e.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | INTEGER PK | Identificador |
| tipo_pessoa | TEXT | 'F' ou 'J' |
| cnpj_cpf | TEXT | CNPJ ou CPF (apenas números) |
| razao_social | TEXT | Razão social ou nome |
| ie | TEXT | Inscrição Estadual (opcional) |
| ie_st | TEXT | IE ST (opcional) |
| logradouro | TEXT | Endereço |
| numero | TEXT | Número |
| complemento | TEXT | Complemento |
| bairro | TEXT | Bairro |
| cod_municipio | TEXT | Código IBGE |
| nome_municipio | TEXT | Nome município |
| uf | TEXT | UF |
| cep | TEXT | CEP |
| cod_pais | TEXT | Código país |
| nome_pais | TEXT | Nome país |
| fone | TEXT | Telefone |
| email | TEXT | E-mail (obrigatório para NF-e) |
| created_at | DATETIME | Criação |
| updated_at | DATETIME | Atualização |

---

### produtos
Produtos e serviços para composição dos itens da NF-e.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | INTEGER PK | Identificador |
| codigo | TEXT | Código interno |
| descricao | TEXT | Descrição |
| ncm | TEXT | NCM (8 dígitos) |
| unidade | TEXT | UN, PCT, etc. |
| valor_unitario | DECIMAL(15,4) | Valor unitário |
| cfop | TEXT | CFOP padrão (ex: 5102) |
| cest | TEXT | CEST (se aplicável) |
| origem | INTEGER | Origem da mercadoria (0-8) |
| cst_icms | TEXT | CST ICMS |
| csosn | TEXT | CSOSN (Simples Nacional) |
| aliquota_icms | DECIMAL(5,2) | Alíquota ICMS |
| cst_ipi | TEXT | CST IPI (se aplicável) |
| cst_pis | TEXT | CST PIS |
| aliquota_pis | DECIMAL(5,4) | Alíquota PIS |
| cst_cofins | TEXT | CST COFINS |
| aliquota_cofins | DECIMAL(5,4) | Alíquota COFINS |
| ativo | INTEGER | 1 ativo, 0 inativo |
| created_at | DATETIME | Criação |
| updated_at | DATETIME | Atualização |

---

### nfe
Cabeçalho da Nota Fiscal Eletrônica.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | INTEGER PK | Identificador |
| id_empresa | INTEGER FK | Referência empresa |
| id_cliente | INTEGER FK | Referência cliente |
| chave | TEXT UNIQUE | Chave de 44 dígitos (após autorização) |
| serie | INTEGER | Série (1-999) |
| numero | INTEGER | Número da NF-e |
| data_emissao | DATETIME | Data/hora emissão |
| data_saida | DATETIME | Data/hora saída (pode ser = emissão) |
| tipo_operacao | TEXT | 0=Entrada, 1=Saída |
| tipo_nf | TEXT | 0=Normal, 1=Complementar, etc. |
| finalidade | TEXT | 1=Normal, 2=Complementar, 3=Ajuste, 4=Devolução |
| natureza_operacao | TEXT | Descrição natureza |
| status | TEXT | rascunho, enviada, autorizada, rejeitada, cancelada, denegada |
| protocolo | TEXT | Número do protocolo de autorização |
| data_autorizacao | DATETIME | Data/hora autorização |
| xml_enviado | TEXT | XML enviado à SEFAZ |
| xml_autorizado | TEXT | XML completo autorizado (retorno SEFAZ) |
| motivo_rejeicao | TEXT | Mensagem em caso de rejeição |
| motivo_cancelamento | TEXT | Motivo do cancelamento (se cancelada) |
| valor_produtos | DECIMAL(15,2) | Soma dos itens |
| valor_total | DECIMAL(15,2) | Valor total da NF |
| created_at | DATETIME | Criação |
| updated_at | DATETIME | Atualização |

---

### nfe_itens
Itens de cada NF-e.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | INTEGER PK | Identificador |
| id_nfe | INTEGER FK | Referência nfe |
| id_produto | INTEGER FK | Referência produto (pode ser null se informado manual) |
| numero_item | INTEGER | Ordem do item (1, 2, 3...) |
| codigo | TEXT | Código do produto |
| descricao | TEXT | Descrição |
| ncm | TEXT | NCM |
| cfop | TEXT | CFOP |
| unidade | TEXT | Unidade |
| quantidade | DECIMAL(15,4) | Quantidade |
| valor_unitario | DECIMAL(15,4) | Valor unitário |
| valor_total | DECIMAL(15,2) | Valor total do item |
| cest | TEXT | CEST |
| origem | INTEGER | Origem |
| cst_icms | TEXT | CST ICMS |
| csosn | TEXT | CSOSN |
| aliquota_icms | DECIMAL(5,2) | Alíquota ICMS |
| valor_icms | DECIMAL(15,2) | Valor ICMS |
| cst_pis | TEXT | CST PIS |
| aliquota_pis | DECIMAL(5,4) | Alíquota PIS |
| valor_pis | DECIMAL(15,2) | Valor PIS |
| cst_cofins | TEXT | CST COFINS |
| aliquota_cofins | DECIMAL(5,4) | Alíquota COFINS |
| valor_cofins | DECIMAL(15,2) | Valor COFINS |
| created_at | DATETIME | Criação |

---

### configuracoes
Configurações gerais (chave/valor).

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | INTEGER PK | Identificador |
| chave | TEXT UNIQUE | Ex: ambiente_sefaz, uf_padrao, ultimo_numero_nfe, certificado_thumbprint |
| valor | TEXT | Valor (string; números e JSON em string) |
| updated_at | DATETIME | Atualização |

---

### logs
Log de eventos e erros.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | INTEGER PK | Identificador |
| nivel | TEXT | info, warn, error |
| modulo | TEXT | Nome do módulo/serviço |
| mensagem | TEXT | Mensagem resumida |
| detalhes | TEXT | JSON ou texto longo (stack, payload) |
| created_at | DATETIME | Data/hora |

---

### historico_transmissao
Histórico de envios à SEFAZ (uma linha por tentativa).

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | INTEGER PK | Identificador |
| id_nfe | INTEGER FK | Referência nfe |
| data_hora | DATETIME | Data/hora do envio |
| sucesso | INTEGER | 0 ou 1 |
| codigo_resposta | TEXT | Código retornado SEFAZ |
| mensagem_resposta | TEXT | Mensagem retornada |
| protocolo | TEXT | Número protocolo (se sucesso) |
| created_at | DATETIME | Criação |

---

## Índices recomendados

- `clientes(cnpj_cpf)`
- `produtos(codigo)`, `produtos(ativo)`
- `nfe(chave)`, `nfe(status)`, `nfe(id_empresa)`, `nfe(data_emissao)`
- `nfe_itens(id_nfe)`
- `logs(created_at)`, `logs(nivel)`
- `historico_transmissao(id_nfe)`
