# Build e Instalador para Windows

## 1. Build do projeto (cross-platform, no macOS)

### 1.1 Backend

```bash
cd backend
npm ci
npm run build
```

**Nota:** O pacote `sqlite3` usa compilação nativa. No Windows o `npm ci` costuma usar prebuilds. No macOS, se falhar, instale as ferramentas de build (`xcode-select --install`) ou rode o build no Windows.

- Saída: `backend/dist/`
- O banco SQLite será criado em tempo de execução (ex.: `backend/data/nfe_bellas.db`).

### 1.2 Frontend

```bash
cd frontend
npm ci
npm run build
```

- Saída: `frontend/dist/` (Vite)
- Copiar conteúdo de `frontend/dist/` para `backend/public/` para o backend servir o SPA em produção:

```bash
# Na raiz do projeto
rm -rf backend/public/*
cp -r frontend/dist/* backend/public/
```

### 1.3 Dependências de produção (backend)

Na pasta do instalador Windows, incluir:

- `backend/dist/`
- `backend/node_modules/` (apenas produção: `npm ci --omit=dev` no backend)
- `backend/public/` (frontend já buildado)
- `package.json` e `package-lock.json` do backend
- Arquivo `.env.example` ou configuração padrão (porta 3000, caminho do banco)

Não é obrigatório empacotar o Node.js se o instalador instalar o Node ou o usuário já tiver. Caso contrário, usar Node portable na pasta do app ou ferramenta tipo `pkg` para gerar um executável único.

---

## 2. Estrutura para o instalador

Criar uma pasta (ex.: `release/` ou `installer/app/`) com a estrutura que será copiada para `C:\Program Files\NFBellas`:

```
NFBellas/
├── backend/
│   ├── dist/
│   ├── node_modules/   # só produção
│   ├── public/         # frontend buildado
│   ├── package.json
│   └── package-lock.json
├── data/               # opcional; pode ser criada em tempo de execução
├── iniciar.bat
├── node.exe            # opcional: Node portable 20 LTS x64 Windows
└── (logs futuros na pasta data/)
```

---

## 3. Script de inicialização (iniciar.bat)

Conteúdo sugerido para `iniciar.bat` (Windows):

```bat
@echo off
title NF-e Bellas
cd /d "%~dp0"

REM Usar Node portable na pasta ou Node do sistema
set NODE_EXE=node
if exist "node.exe" set NODE_EXE=%~dp0node.exe

REM Pasta do backend
cd backend

REM Iniciar servidor
start /B "" "%NODE_EXE%" dist/main.js

REM Aguardar servidor subir
timeout /t 3 /nobreak > nul

REM Abrir navegador
start http://localhost:3000

cd /d "%~dp0"
```

Ajustes possíveis: trocar porta (ex.: 3001) via variável de ambiente ou arquivo de config; usar `node dist/main.js` sem `start /B` se quiser manter a janela do console aberta e visível.

---

## 4. Inno Setup — script de instalação

### 4.1 Instalação do Inno Setup

- Download: [https://jrsoftware.org/isdl.php](https://jrsoftware.org/isdl.php)
- Instalar no Windows (usado para gerar o instalador; o script pode ser editado no macOS).

### 4.2 Exemplo de script (NFBellas.iss)

Ver arquivo `installer/NFBellas.iss` neste repositório. O script deve:

- Definir nome do aplicativo, versão, editor, URL (se houver).
- Especificar a pasta de origem (onde estarão `backend/`, `iniciar.bat`, etc.) e a pasta de destino `{pf}\NFBellas` ou `{localappdata}\NFBellas`.
- Copiar todos os arquivos e subpastas (backend com dist, node_modules, public, iniciar.bat, node portable se for o caso).
- Criar atalho na área de trabalho para `iniciar.bat`.
- Criar atalho no Menu Iniciar (Programas > NF-e Bellas).
- Registrar o desinstalador (Inno Setup faz isso automaticamente).
- Opcional: criar pasta `data` na primeira execução (pode ser feita pelo app) ou definir permissões.

### 4.3 Compilar o instalador

- No Windows: abrir `installer/NFBellas.iss` no Inno Setup e clicar em Compile.
- Saída: `installer/Output/NFBellas_Setup_1.0.0.exe` (ou nome/versão definidos no script).

---

## 5. Processo completo (resumo)

1. **No macOS (desenvolvimento)**  
   - `backend`: `npm run build`  
   - `frontend`: `npm run build`  
   - Copiar `frontend/dist/*` para `backend/public/`  
   - No backend: `npm ci --omit=dev` (em pasta de release) para gerar `node_modules` de produção.

2. **Montar pasta de release**  
   - Colocar backend (dist, node_modules produção, public), `iniciar.bat`, e opcionalmente Node portable, na pasta que o Inno Setup usa como origem.

3. **No Windows**  
   - Abrir o script Inno Setup e compilar.  
   - Testar o instalador e o atalho (iniciar.bat → backend → navegador).

4. **Entrega**  
   - Distribuir o `.exe` do instalador; o usuário instala e usa o atalho "NF-e Bellas" conforme o [Guia de Execução no Windows](GUIA_EXECUCAO_WINDOWS.md).
