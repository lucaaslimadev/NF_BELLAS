# Arquitetura do Sistema Emissor de NF-e

## 1. Visão Geral

Sistema de emissão de Nota Fiscal Eletrônica (NF-e) para uso interno de uma única empresa brasileira. Aplicação web local executada em Windows, com backend e frontend servidos em localhost, banco SQLite e integração com certificado digital A3 e SEFAZ.

---

## 2. Arquitetura Detalhada

### 2.1 Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         WINDOWS (Máquina do usuário)                      │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐     HTTP localhost      ┌─────────────────────────────┐ │
│  │  Navegador  │ ◄─────────────────────► │  Backend Node.js (NestJS)   │ │
│  │  (Chrome/   │      :3000 (API)        │  - API REST                  │ │
│  │   Edge)     │      :5173 (dev) ou     │  - Regras fiscais            │ │
│  │             │      :3000 (prod)       │  - Assinatura XML            │ │
│  └─────────────┘                         │  - Comunicação SEFAZ         │ │
│         │                                 └──────────────┬──────────────┘ │
│         │                                                │                │
│         │                                                │                │
│         ▼                                                ▼                │
│  ┌─────────────┐                         ┌─────────────────────────────┐ │
│  │  Frontend   │                         │  SQLite (arquivo .db)        │ │
│  │  React      │                         │  - Empresa, Clientes         │ │
│  │  (SPA)      │                         │  - Produtos, NF-e, Itens     │ │
│  └─────────────┘                         │  - XMLs, Logs, Config       │ │
│                                          └─────────────────────────────┘ │
│                                                         │                │
│                                                         ▼                │
│                                          ┌─────────────────────────────┐ │
│                                          │  Certificado A3 (Windows)   │ │
│                                          │  - CryptoAPI / CNG          │ │
│                                          │  - Token/Cartão conectado   │ │
│                                          └──────────────┬──────────────┘ │
└─────────────────────────────────────────────────────────┼────────────────┘
                                                          │ HTTPS
                                                          ▼
                                               ┌─────────────────────────┐
                                               │  SEFAZ (Ambiente Nacional│
                                               │  ou SVRS por UF)         │
                                               └─────────────────────────┘
```

### 2.2 Camadas da Aplicação

| Camada | Tecnologia | Responsabilidade |
|--------|------------|------------------|
| Apresentação | React 18 + Vite | UI, formulários, listagens, relatórios |
| API | NestJS (Express) | REST, validação, orquestração |
| Negócio | Serviços NestJS | Regras fiscais, geração XML, validações |
| Dados | TypeORM + SQLite | Persistência, migrações |
| Integração | Módulos custom | SEFAZ (SOAP/HTTPS), Certificado A3 |

---

## 3. Tecnologias Utilizadas

### Backend
- **Node.js** 20 LTS (recomendado para Windows)
- **NestJS** – framework modular, injeção de dependência, fácil teste
- **TypeORM** – ORM com suporte nativo a SQLite
- **class-validator / class-transformer** – validação de DTOs
- **xml2js / fast-xml-parser** – manipulação de XML da NF-e
- **node-forge** ou **pkcs11** (via binding Windows) – assinatura com A3 (complementado por serviço nativo ou execução de binário no Windows)

### Frontend
- **React 18** com **TypeScript**
- **Vite** – build e dev server
- **React Router** – rotas SPA
- **React Query (TanStack Query)** – cache e chamadas à API
- **UI**: componente simples (ex.: Radix UI ou Tailwind + componentes próprios) para manter bundle enxuto

### Banco de Dados
- **SQLite 3** – arquivo único (ex.: `nfe_bellas.db`), sem servidor, backup por cópia.

### Ferramentas de Build e Distribuição
- **pkg** ou **nexe** (opcional) – empacotar Node em executável; ou distribuir Node portable + app
- **Inno Setup** – instalador Windows (copiar arquivos, atalhos, desinstalador)
- **Script .bat** – iniciar backend, servir frontend (ou abrir build estático), abrir navegador

---

## 4. Fluxo de Funcionamento

### 4.1 Inicialização (Windows)
1. Usuário executa atalho “NF-e Bellas” (ou script de inicialização).
2. Script inicia o backend Node (`node dist/main.js` ou `node server.js`).
3. Backend sobe na porta 3000 e serve API + (em produção) arquivos estáticos do frontend.
4. Script abre `http://localhost:3000` no navegador padrão.
5. Usuário faz login (se autenticação estiver ativa) e usa o sistema.

### 4.2 Emissão de NF-e
1. Usuário preenche dados da NF-e (destinatário, itens, valores).
2. Frontend envia POST para `/api/nfe/emitir` (ou equivalente).
3. Backend valida dados, busca dados da empresa e do certificado.
4. Backend gera o XML da NF-e conforme manual da NF-e.
5. Backend assina o XML com o certificado A3 (via integração Windows).
6. Backend envia o XML para o webservice da SEFAZ (ambiente homologação ou produção conforme config).
7. Backend recebe protocolo de autorização (ou rejeição), persiste XML + protocolo no SQLite e atualiza status da NF-e.
8. Frontend exibe resultado e permite download do DANFE e do XML.

### 4.3 Offline
- Cadastros, consultas, geração de XML e assinatura funcionam offline.
- Apenas o envio à SEFAZ e consultas de status exigem conexão; falhas de rede são tratadas com mensagens claras e possibilidade de reenvio.

---

## 5. Componentes Principais

### 5.1 Backend (NestJS)

- **AppModule** – raiz, importa todos os módulos.
- **ConfigModule** – configurações (ambiente, caminho do banco, porta, URLs SEFAZ).
- **DatabaseModule** – TypeORM + SQLite, entidades, migrações.
- **EmpresaModule** – CRUD e configurações da empresa emissora.
- **ClienteModule** – cadastro de clientes (destinatários).
- **ProdutoModule** – cadastro de produtos/serviços (NCM, CFOP, etc.).
- **NFeModule** – emissão, consulta, cancelamento, geração de XML, chamada ao serviço SEFAZ.
- **CertificadoModule** – listagem de certificados A3 no Windows e assinatura de XML (abstração para CryptoAPI/CNG ou ferramenta externa).
- **SefazModule** – cliente SOAP/HTTPS para envio e consulta na SEFAZ (por UF e ambiente).
- **AuthModule** – login simples (opcional) com sessão ou JWT local.
- **LogModule** – registro de eventos e erros em tabela e/ou arquivo.

### 5.2 Frontend (React)

- **Layout** – menu lateral ou topo, área de conteúdo.
- **Páginas**: Dashboard, Clientes, Produtos, Emitir NF-e, Consultar NF-e, Cancelar NF-e, Configurações (empresa + certificado).
- **Serviços** – chamadas à API (axios ou fetch) com base URL `http://localhost:3000`.
- **Componentes reutilizáveis** – tabelas, formulários, seleção de certificado, exibição de XML/DANFE.

### 5.3 Integração Certificado A3 (Windows)

- **Estratégia recomendada**: uso de biblioteca que acesse **CryptoAPI (Windows)** ou **CNG** para listar certificados do repositório do usuário/máquina e assinar XML.
- Em Node.js puro não há acesso direto ao repositório de certificados do Windows; opções:
  - **node-capnp** ou bindings nativos (complexo).
  - **Executar ferramenta externa** no Windows (ex.: script PowerShell ou pequeno .exe em C# que usa `X509Certificate2` e assina, recebendo XML via stdin/arquivo e devolvendo assinado).
  - **Serviço Windows local** em C#/.NET que expõe HTTP local e assina; o backend Node chama esse serviço.
- Para desenvolvimento e testes sem A3: modo “mock” que assina com certificado autoassinado ou apenas gera XML sem assinar (apenas homologação interna).

### 5.4 Comunicação com SEFAZ

- **Padrão**: webservices SOAP definidos no manual da NF-e (recepção, consulta, cancelamento, etc.).
- **URLs**: por UF e ambiente (homologação/produção), conforme documentação oficial.
- **Fluxo**: montar envelope SOAP com XML da NF-e assinado → POST HTTPS → tratar resposta (protocolo ou mensagem de rejeição).
- **Bibliotecas**: `axios` para HTTPS; construção do SOAP manual ou com `soap` (npm).
- **Armazenamento**: guardar XML enviado, XML completo autorizado (se houver retorno em corpo) e número do protocolo no SQLite.

---

## 6. Estratégia de Integração com Certificado A3

### 6.1 Opções no Windows

1. **Assinador externo (recomendado para robustez)**  
   - Pequena aplicação .NET (C#) ou executável que:
     - Lista certificados do repositório Windows (CurrentUser/My, LocalMachine).
     - Assina o XML no formato exigido pela NF-e (canonicalization, digest, signature).
   - Backend Node grava XML em arquivo temporário, chama o assinador (ex.: `AssinadorNFe.exe sign --xml arquivo.xml --thumbprint XXX`), lê o XML assinado.
   - Vantagem: uso direto de `X509Certificate2` e APIs oficiais Microsoft.

2. **Serviço HTTP local em C#**  
   - Serviço escutando em `http://127.0.0.1:9999` (apenas localhost).
   - Endpoints: `GET /certificados`, `POST /assinar` (body = XML).
   - Backend Node chama esse serviço para listar certificados e assinar.

3. **Node + node-ffi / node-gyp**  
   - Binding para CryptoAPI/CNG; possível mas trabalhoso e sensível a versões do Node/Windows.

### 6.2 Seleção do certificado

- Backend expõe `GET /api/certificados` (chamando o assinador ou serviço local), retornando lista (thumbprint, nome, validade).
- Frontend exibe combo para o usuário escolher; a escolha (thumbprint ou alias) é enviada nas requisições de emissão e armazenada em configuração.

---

## 7. Estratégia de Comunicação com SEFAZ

- **Documento de referência**: Manual de Orientação do Contribuinte (versão atual no portal da NF-e).
- **Ambientes**: Homologação (testes) e Produção; troca por configuração (banco ou arquivo).
- **Webservices** (exemplos):  
  - NFeRecepcao2, NFeRetRecepcao2 (envio e resultado);  
  - NFeConsultaProtocolo2 (consulta por chave);  
  - NFeInutilizacao2 (inutilização de numeração);  
  - NFeEvento (cancelamento, carta de correção, etc.).
- **Implementação**: um serviço por operação (ex.: `SefazRecepcaoService`, `SefazConsultaService`), usando cliente SOAP/HTTPS, certificado A3 para mTLS (autenticação cliente).
- **Segurança**: uso do mesmo certificado A3 para assinar o XML e para o canal HTTPS (mutual TLS) com a SEFAZ.
- **Tratamento de erros**: códigos de rejeição mapeados; mensagens amigáveis e sugestão de ação; log completo da resposta para suporte.

---

## 8. Estrutura do Banco SQLite

### 8.1 Tabelas Principais

- **empresa** – dados do emitente (razão social, CNPJ, endereço, IE, CRT, CSC, etc.).
- **clientes** – destinatários (CNPJ/CPF, nome, endereço, IE, email, etc.).
- **produtos** – código, descrição, NCM, unidade, valor unitário, CFOP, CST ICMS/IPI, etc.
- **nfe** – cabeçalho da NF-e (chave, série, número, data, status, id_cliente, id_empresa, XML_autorizado, protocolo, motivo_cancelamento, etc.).
- **nfe_itens** – itens da nota (id_nfe, id_produto, quantidade, valor, etc.).
- **configuracoes** – chave/valor (ambiente_sefaz, uf, ultimo_numero_nfe, certificado_thumbprint, etc.).
- **logs** – timestamp, nivel (info/erro), modulo, mensagem, detalhes (JSON ou texto).
- **historico_transmissao** – id_nfe, data_envio, resposta_sefaz, sucesso (boolean).

### 8.2 Relacionamentos

- `nfe.id_cliente` → `clientes.id`
- `nfe.id_empresa` → `empresa.id`
- `nfe_itens.id_nfe` → `nfe.id`
- `nfe_itens.id_produto` → `produtos.id`

(Detalhamento completo no diretório do backend, em entidades TypeORM e migrações.)

---

## 9. Processo de Build para Windows

- Desenvolvimento no macOS: `npm run build` no backend e no frontend (ou build único que gera assets estáticos).
- Backend: `nest build` (ou `tsc`) → saída em `dist/`.
- Frontend: `npm run build` (Vite) → saída em `dist/` ou `build/`; conteúdo copiado para pasta estática do backend (ex.: `backend/public`).
- Testes no Windows: copiar projeto (ou artefato de build) para Windows; instalar Node.js 20 LTS; `npm install --production`; `node dist/main.js` (ou script de start).
- Opcional: usar `pkg` para gerar `nfe-bellas-server.exe` que inclui Node + app, reduzindo dependência de instalação do Node no cliente.

---

## 10. Processo de Empacotamento para Instalador

- **Inno Setup**: script `.iss` que:
  - Define pasta de instalação (ex.: `{pf}\NFBellas` ou `{localappdata}\NFBellas`).
  - Copia pasta do backend (incluindo `node_modules` ou executável pkg), frontend (arquivos estáticos), e opcionalmente Node runtime portable.
  - Cria atalhos (área de trabalho, menu Iniciar).
  - Cria entrada “Adicionar ou remover programas” e desinstalador.
  - Execução pós-instalação: pode registrar extensão de arquivo ou apenas deixar o atalho que executa o script de inicialização (.bat) que sobe o backend e abre o navegador.

---

## 11. Guia de Execução no Windows

- Estará no arquivo **GUIA_EXECUCAO_WINDOWS.md** (instalação, requisitos, primeiro uso, certificado, ambiente SEFAZ, troubleshooting).

---

## 12. Pontos Críticos e Riscos Técnicos

| Risco | Mitigação |
|-------|-----------|
| Acesso ao A3 no Node.js | Usar assinador externo (.NET) ou serviço local; documentar requisitos (Token/cartão + driver no Windows). |
| Alteração de layout/webservices SEFAZ | Manter referência ao manual e versão do schema; versionar módulo SEFAZ; testes de integração em homologação. |
| SQLite em rede | Não é o caso; uso single-user local. Evitar acesso concorrente ao mesmo arquivo (uma instância do app por máquina). |
| Porta 3000 em uso | Configurável por variável de ambiente ou arquivo; mensagem clara se falhar bind. |
| Certificado expirado | Verificar validade ao listar e ao assinar; alertar na UI. |
| Firewall/antivírus | Pode bloquear localhost ou execução do script; documentar exceções. |
| Atualização do sistema | Instalador pode oferecer “repair” ou overlay; backup do SQLite antes de atualizar. |

---

*Documento vivo: atualizar conforme decisões de implementação (ex.: adoção efetiva do assinador .NET ou de outra estratégia para A3).*
