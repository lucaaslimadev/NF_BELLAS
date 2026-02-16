# NF-e Bellas — Emissor de Nota Fiscal Eletrônica

Sistema local de emissão de NF-e para uso interno de uma única empresa brasileira. Roda em Windows, com certificado digital A3 e comunicação com a SEFAZ.

**Repositório:** [https://github.com/lucaaslimadev/NF_BELLAS](https://github.com/lucaaslimadev/NF_BELLAS)

## Clonar o repositório

```bash
git clone https://github.com/lucaaslimadev/NF_BELLAS.git
cd NF_BELLAS
```

Depois siga as instruções de [Desenvolvimento](#desenvolvimento-macos) ou, no Windows, o guia [Como testar no Windows](docs/COMO_TESTAR_NO_WINDOWS.md).

## Características

- **Local**: execução na máquina do usuário (localhost)
- **Offline**: cadastros e consultas sem internet; conexão apenas para SEFAZ
- **Certificado A3**: token ou cartão conectado ao Windows
- **Banco SQLite**: arquivo único, backup por cópia
- **Stack**: Backend NestJS (Node.js) + Frontend React + SQLite

## Estrutura do repositório

```
NF_BELLAS/
├── backend/          # API NestJS, regras fiscais, SEFAZ, certificado
├── frontend/         # SPA React (Vite)
├── docs/             # Arquitetura, banco, guia Windows
├── installer/        # Scripts Inno Setup e recursos do instalador
├── scripts/          # iniciar.bat, build, etc.
└── README.md
```

## Documentação

| Documento | Conteúdo |
|-----------|----------|
| [docs/ARQUITETURA.md](docs/ARQUITETURA.md) | Arquitetura, componentes, SEFAZ, certificado A3 |
| [docs/ESTRUTURA_BANCO_SQLITE.md](docs/ESTRUTURA_BANCO_SQLITE.md) | Tabelas e campos do SQLite |
| [docs/GUIA_EXECUCAO_WINDOWS.md](docs/GUIA_EXECUCAO_WINDOWS.md) | Instalação e execução no Windows |
| [docs/COMO_TESTAR_NO_WINDOWS.md](docs/COMO_TESTAR_NO_WINDOWS.md) | **Passo a passo para testar no Windows** (pré-requisitos, build, roteiro de testes) |
| [docs/BUILD_E_INSTALADOR.md](docs/BUILD_E_INSTALADOR.md) | Build e empacotamento com Inno Setup |

## Desenvolvimento (macOS)

### Pré-requisitos

- Node.js 20 LTS
- npm ou yarn
- No macOS: para o driver SQLite nativo (`sqlite3`), pode ser necessário ter Xcode Command Line Tools (`xcode-select --install`). Se o `npm install` falhar no backend, teste no Windows onde o prebuild do sqlite3 costuma instalar sem compilação.

### Backend

```bash
cd backend
npm install
npm run build
npm run start
# API em http://localhost:3000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# App em http://localhost:5173 (proxy para API em 3000)
```

### Banco de dados

O SQLite é criado automaticamente na primeira execução do backend (pasta `backend/data/` ou configurável).

## Execução no Windows

1. Instalar via `installer/NFBellas_Setup_x.x.x.exe` (gerado pelo Inno Setup).
2. Conectar certificado A3 e abrir o atalho "NF-e Bellas".
3. O navegador abrirá em `http://localhost:3000`.

Ver [docs/GUIA_EXECUCAO_WINDOWS.md](docs/GUIA_EXECUCAO_WINDOWS.md) para detalhes.

## Licença

Uso interno. Consulte a documentação oficial da NF-e e da SEFAZ para conformidade fiscal.
