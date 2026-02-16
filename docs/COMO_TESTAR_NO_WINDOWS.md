# Como testar o NF-e Bellas no Windows

Guia passo a passo para rodar e testar o sistema em um computador Windows (10 ou 11).

---

## 1. Pré-requisitos

### 1.1 Obrigatórios

| Item | Onde obter | Versão sugerida |
|------|------------|------------------|
| **Node.js** | https://nodejs.org (LTS) | 20.x ou 22.x (64 bits) |
| **Git** (opcional) | https://git-scm.com | Qualquer recente |

- Durante a instalação do Node.js, marque a opção **“Add to PATH”**.
- Abra um **novo** Prompt de Comando ou PowerShell após instalar o Node e confira:
  ```cmd
  node -v
  npm -v
  ```
  Devem aparecer a versão do Node (ex.: v20.10.0) e do npm.

### 1.2 Para testar com certificado A3 (opcional)

- Token ou cartão com certificado digital A3.
- Driver do fabricante instalado (SafeID, Safenet, etc.).
- Certificado instalado no repositório do Windows (Current User ou Local Machine).

### 1.3 Para testar envio à SEFAZ (opcional)

- Conexão com a internet.
- Em **homologação** não é obrigatório certificado válido de produção; em **produção** é obrigatório certificado e CNPJ corretos.

---

## 2. Obter o código no Windows

### Opção A – Projeto já copiado (pendrive, rede, etc.)

- Copie a pasta do projeto (ex.: `NF_BELLAS`) para um diretório no Windows, por exemplo:
  - `C:\Projetos\NF_BELLAS`
  - ou `C:\Users\SeuUsuario\Desktop\NF_BELLAS`

Evite caminhos com acentos ou espaços para reduzir problemas (ex.: `C:\Projetos\NF_BELLAS`).

### Opção B – Clonar com Git

```cmd
cd C:\Projetos
git clone <URL_DO_REPOSITORIO> NF_BELLAS
cd NF_BELLAS
```

Substitua `<URL_DO_REPOSITORIO>` pela URL do repositório (ex.: do GitHub).

---

## 3. Instalar dependências e fazer o build

Todos os comandos abaixo devem ser executados no **Prompt de Comando** ou **PowerShell**, na pasta do projeto.

### 3.1 Backend

```cmd
cd C:\Projetos\NF_BELLAS\backend
npm install
npm run build
```

- **npm install**: instala dependências (incluindo compilação do `sqlite3`; no Windows costuma funcionar).
- **npm run build**: gera a pasta `dist` com o código compilado.

Se aparecer erro de compilação do `sqlite3`:

- Instale as **Ferramentas de Build do Visual Studio**: https://visualstudio.microsoft.com/visual-cpp-build-tools/  
  - Na instalação, marque **“Desenvolvimento para desktop com C++”**.
- Depois execute de novo: `npm install` e `npm run build`.

### 3.2 Frontend

```cmd
cd C:\Projetos\NF_BELLAS\frontend
npm install
npm run build
```

- **npm run build** gera a pasta `frontend\dist` com os arquivos da interface.

### 3.3 Servir o frontend pelo backend (modo produção local)

Para o backend responder na mesma porta (3000) tanto a API quanto a tela:

```cmd
cd C:\Projetos\NF_BELLAS
rmdir /s /q backend\public 2>nul
mkdir backend\public
xcopy frontend\dist\* backend\public\ /E /I /Y
```

- A partir daí, ao subir só o backend, a aplicação estará em `http://localhost:3000`.

---

## 4. Iniciar o sistema

### 4.1 Pela pasta do projeto

```cmd
cd C:\Projetos\NF_BELLAS\backend
node dist\main.js
```

- Deixe essa janela aberta (é o servidor).
- Abra o navegador e acesse: **http://localhost:3000**

### 4.2 Usando o script de inicialização

Se existir o arquivo `scripts\iniciar.bat`:

```cmd
cd C:\Projetos\NF_BELLAS
scripts\iniciar.bat
```

- O script deve entrar em `backend`, rodar `node dist\main.js` e (dependendo da versão do script) abrir o navegador.
- Se o navegador não abrir sozinho, acesse manualmente: **http://localhost:3000**.

### 4.3 Conferir se está rodando

- A tela inicial do “NF-e Bellas” deve carregar (menu à esquerda: Início, Clientes, Produtos, Emitir NF-e, etc.).
- No console onde rodou `node dist\main.js` deve aparecer algo como:  
  `NF-e Bellas API rodando em http://localhost:3000`.

---

## 5. Roteiro de testes

Siga na ordem para validar cadastros, configuração e fluxo de NF-e.

### 5.1 Configurações e empresa

1. No menu, clique em **Configurações**.
2. Preencha os dados da **Empresa (emitente)**:
   - CNPJ (apenas números),
   - Razão social,
   - Nome fantasia,
   - Inscrição Estadual (se houver),
   - Endereço completo (logradouro, número, bairro, CEP, município, UF),
   - E-mail e telefone.
3. Clique em **Salvar empresa**.
4. Em **SEFAZ e ambiente**:
   - **Ambiente**: use `2` para **homologação** (recomendado para teste).
   - **UF padrão**: informe a UF da empresa (ex.: SP, MG, RJ).
5. Clique em **Salvar configurações**.

Resultado esperado: mensagem de sucesso ou tela recarregando com os dados salvos; na **Início** deve aparecer o nome da empresa.

### 5.2 Cadastro de cliente

1. Menu **Clientes**.
2. Clique em **Novo cliente**.
3. Preencha:
   - CNPJ ou CPF (apenas números),
   - Razão social ou nome,
   - E-mail (obrigatório para NF-e),
   - Endereço (logradouro, número, bairro, CEP, município, UF).
4. **Salvar**.

Resultado esperado: o cliente aparece na tabela de clientes.

### 5.3 Cadastro de produto

1. Menu **Produtos**.
2. Clique em **Novo produto**.
3. Preencha:
   - Código (ex.: 001),
   - Descrição,
   - NCM (8 dígitos),
   - Unidade (ex.: UN, PCT),
   - Valor unitário,
   - CFOP (ex.: 5102),
   - CST ICMS (ex.: 00),
   - Alíquota ICMS (ex.: 18).
4. **Salvar**.

Resultado esperado: o produto aparece na lista de produtos.

### 5.4 Emitir NF-e (rascunho e envio)

1. Menu **Emitir NF-e**.
2. Selecione o **Cliente**.
3. Informe o **Número da NF-e** (ex.: 1, 2, 3…). Deve ser único na série.
4. Ajuste a **Natureza da operação** (ex.: “Venda de mercadoria”).
5. Em **Itens**:
   - Selecione um **produto** no dropdown,
   - Informe a **quantidade**,
   - Clique em **Adicionar**.
   - Repita para mais itens se quiser.
6. Confira o **total** e clique em **Criar rascunho e enviar**.
7. Se aparecer a pergunta **“Enviar para SEFAZ agora?”**, você pode:
   - Clicar em **OK** para simular o envio (em homologação pode retornar rejeição ou sucesso, conforme ambiente e certificado).
   - Clicar em **Cancelar** para apenas criar o rascunho.

Resultado esperado:

- Pelo menos o **rascunho** é criado e aparece em **Consultar NF-e**.
- Se tiver enviado e o ambiente estiver correto (homologação), pode aparecer **autorizada** ou **rejeitada** (com mensagem da SEFAZ). Em homologação, rejeições são comuns (ex.: certificado, CNPJ, série).

### 5.5 Consultar NF-e

1. Menu **Consultar NF-e**.
2. Verifique a lista: número, série, data, cliente, valor, **status** (rascunho, enviada, autorizada, rejeitada, cancelada).
3. Clique em **Ver** em uma nota para ver detalhes (protocolo, chave, motivo de rejeição se houver).
4. Se a nota estiver **autorizada**, você pode:
   - **XML**: visualizar XML enviado ou autorizado.
   - **Cancelar NF-e**: informar justificativa (mín. 15 caracteres) e confirmar (só faça em homologação/teste).

Resultado esperado: lista e detalhe carregam; XML e cancelamento funcionam conforme permissões da nota.

### 5.6 Certificado digital (quando houver A3)

1. Conecte o **token ou cartão** com certificado A3.
2. Menu **Configurações**.
3. Na seção **Certificado digital**, verifique se aparece pelo menos um certificado (nome, validade, thumbprint).
   - Se não aparecer nenhum: driver do token/cartão ou certificado não instalado no repositório do Windows.
4. Opcionalmente, em **SEFAZ e ambiente**, preencha o **Thumbprint do certificado** com o valor do certificado que deseja usar (senão o sistema pode usar o primeiro da lista).
5. Ao **emitir** uma NF-e e enviar à SEFAZ, o Windows pode pedir a **senha do token/cartão** para assinar.

Resultado esperado: certificados listados; na emissão, solicitação de senha e assinatura (em produção, NF-e autorizada se todos os dados estiverem corretos).

---

## 6. Onde ficam os dados

- **Banco de dados**: arquivo SQLite em  
  `C:\Projetos\NF_BELLAS\backend\data\nfe_bellas.db`  
  (ou no caminho definido por `DATABASE_PATH`, se configurado).
- **Logs**: tabela `logs` no mesmo banco; em desenvolvimento o backend pode exibir erros no console.

Para **backup**: copie o arquivo `nfe_bellas.db` (de preferência com o sistema fechado).

---

## 7. Problemas comuns

| Problema | O que fazer |
|----------|-------------|
| **“Porta 3000 já está em uso”** | Feche outras instâncias do sistema ou outro programa que use a porta 3000. Ou defina outra porta: crie no backend um arquivo `.env` com `PORT=3001` e acesse `http://localhost:3001`. |
| **Página em branco ao abrir localhost:3000** | Confirme que você copiou o conteúdo de `frontend\dist` para `backend\public` (passo 3.3). Suba o backend de novo e recarregue a página. |
| **Erro 404 em /api/…** | O backend não está rodando ou está em outra porta. Confirme que está executando `node dist\main.js` dentro da pasta `backend` e que a URL do navegador usa a mesma porta. |
| **Certificado não aparece em Configurações** | Verifique driver do token/cartão e se o certificado está no repositório do Windows (certmgr.msc → Pessoa Física → Certificados). Reinicie o navegador e a página de Configurações. |
| **Rejeição da SEFAZ ao emitir** | Anote o **código** e a **mensagem** de rejeição. Consulte o manual da NF-e ou a documentação da SEFAZ para esse código. Em homologação, confira ambiente (2), UF e se o certificado/CNPJ estão corretos para o ambiente. |
| **npm install falha no backend (sqlite3)** | Instale as Ferramentas de Build do Visual Studio (C++) e execute de novo `npm install` e `npm run build` no `backend`. |

---

## 8. Resumo rápido (checklist)

- [ ] Node.js 20 LTS instalado e no PATH  
- [ ] Projeto na máquina (cópia ou clone)  
- [ ] `npm install` e `npm run build` no **backend**  
- [ ] `npm install` e `npm run build` no **frontend**  
- [ ] Conteúdo de `frontend\dist` copiado para `backend\public`  
- [ ] Backend iniciado: `node backend\dist\main.js`  
- [ ] Navegador em **http://localhost:3000**  
- [ ] Empresa e configurações salvas  
- [ ] Cliente e produto cadastrados  
- [ ] Teste de emissão (rascunho e, se quiser, envio em homologação)  
- [ ] Consulta de notas e detalhes/XML  

Com isso você tem um roteiro completo para testar o sistema no Windows do início ao fim.
