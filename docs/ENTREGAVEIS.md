# Entregáveis do Projeto NF-e Bellas

Resumo do que foi entregue conforme solicitado.

---

## 1. Estrutura completa do projeto

```
NF_BELLAS/
├── backend/                 # API NestJS
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   ├── database/
│   │   ├── empresa/
│   │   ├── cliente/
│   │   ├── produto/
│   │   ├── nfe/
│   │   ├── certificado/
│   │   ├── sefaz/
│   │   ├── configuracao/
│   │   └── log/
│   ├── package.json
│   └── .env.example
├── frontend/                # SPA React (Vite)
│   ├── src/
│   │   ├── App.tsx
│   │   ├── pages/
│   │   ├── components/
│   │   └── api/
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   ├── ARQUITETURA.md
│   ├── ESTRUTURA_BANCO_SQLITE.md
│   ├── GUIA_EXECUCAO_WINDOWS.md
│   ├── BUILD_E_INSTALADOR.md
│   └── ENTREGAVEIS.md
├── installer/
│   ├── NFBellas.iss
│   └── README.txt
├── scripts/
│   ├── iniciar.bat
│   └── build-release.sh
└── README.md
```

---

## 2. Arquitetura detalhada

Documento: **docs/ARQUITETURA.md**

- Diagrama de componentes (navegador, backend, SQLite, certificado A3, SEFAZ)
- Camadas (apresentação, API, negócio, dados, integração)
- Fluxo de inicialização e de emissão de NF-e

---

## 3. Tecnologias utilizadas

- **Backend**: Node.js 20, NestJS, TypeORM, SQLite, class-validator, fast-xml-parser
- **Frontend**: React 18, TypeScript, Vite, React Router
- **Banco**: SQLite (arquivo único)
- **Instalador**: Inno Setup
- **Script de início**: .bat (Windows)

---

## 4. Fluxo de funcionamento

Descrito em **docs/ARQUITETURA.md** (seções 4.1 a 4.3):

- Inicialização no Windows (atalho → backend → navegador)
- Emissão (formulário → API → XML → assinatura A3 → SEFAZ → persistência)
- Uso offline (cadastros e consultas locais; só SEFAZ exige internet)

---

## 5. Componentes principais

- **Backend**: AppModule, ConfigModule, DatabaseModule, EmpresaModule, ClienteModule, ProdutoModule, NfeModule, CertificadoModule, SefazModule, ConfiguracaoModule, LogModule
- **Frontend**: Layout, Dashboard, Clientes, Produtos, Emitir NF-e, Consultar NF-e, Configurações
- **Integração**: CertificadoService (lista/assina), SefazService (envio, consulta, cancelamento)

---

## 6. Estratégia de integração com certificado A3

Documento: **docs/ARQUITETURA.md** (seção 6)

- Listagem de certificados no Windows via PowerShell (Cert:\CurrentUser\My)
- Assinatura: em ambiente não-Windows usa mock; no Windows pode usar assinador externo (ex.: AssinadorNFe.exe) ou serviço local .NET
- Seleção do certificado na tela de Configurações e envio do thumbprint na emissão

---

## 7. Estratégia de comunicação com SEFAZ

Documento: **docs/ARQUITETURA.md** (seção 7) e implementação em **backend/src/sefaz/sefaz.service.ts**

- Envio de lote (Recepcao2), consulta de recibo (RetRecepcao2), consulta por chave, evento de cancelamento
- URLs por ambiente (homologação/produção); hoje com exemplos RS; em produção ajustar por UF conforme manual da NF-e
- Tratamento de códigos de retorno e persistência do XML autorizado

---

## 8. Estrutura do banco SQLite

Documento: **docs/ESTRUTURA_BANCO_SQLITE.md**

- Tabelas: empresa, clientes, produtos, nfe, nfe_itens, configuracoes, logs, historico_transmissao
- Campos e relacionamentos descritos
- Índices recomendados

---

## 9. Processo de build para Windows

Documento: **docs/BUILD_E_INSTALADOR.md**

- Backend: `npm run build` (saída em `dist/`)
- Frontend: `npm run build` (Vite); cópia de `frontend/dist/*` para `backend/public/`
- Script **scripts/build-release.sh** prepara a pasta **installer/app** para o instalador
- No Windows: instalar Node 20 LTS, rodar `npm ci --omit=dev` em `installer/app/backend` antes de gerar o instalador

---

## 10. Processo de empacotamento para instalador

Documento: **docs/BUILD_E_INSTALADOR.md** e **installer/README.txt**

- Inno Setup: script **installer/NFBellas.iss**
- Copia conteúdo de **installer/app** para a pasta de instalação
- Cria atalhos (Área de Trabalho e Menu Iniciar) e desinstalador
- Criação da pasta **data** no pós-instalação (opcional)

---

## 11. Guia de execução no Windows

Documento: **docs/GUIA_EXECUCAO_WINDOWS.md**

- Requisitos (Windows 10/11, Node, certificado A3)
- Instalação via .exe
- Primeiro uso (empresa, certificado, ambiente)
- Inicialização manual e uso do certificado
- Troubleshooting e backup

---

## 12. Pontos críticos e riscos técnicos

Documento: **docs/ARQUITETURA.md** (seção 12)

- Acesso ao A3 no Node (assinador externo ou serviço .NET)
- Alteração de layout/webservices SEFAZ (versionar módulo e testar em homologação)
- Porta 3000 em uso (configurável)
- Certificado expirado (validar e alertar na UI)
- Firewall/antivírus (documentar exceções)

---

Todos os itens solicitados foram cobertos na documentação e no código.
