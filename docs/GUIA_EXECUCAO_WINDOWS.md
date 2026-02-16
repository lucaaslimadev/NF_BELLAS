# Guia de Execução no Windows

Para um **passo a passo detalhado de como testar** (instalar Node, fazer build, cadastros, emissão, consulta), veja **[COMO_TESTAR_NO_WINDOWS.md](COMO_TESTAR_NO_WINDOWS.md)**.

## Requisitos

- **Sistema**: Windows 10 ou 11 (64 bits recomendado)
- **Node.js**: 20 LTS (se não estiver empacotado no instalador)
- **Certificado digital**: A3 (token ou cartão) com driver instalado e suporte a CryptoAPI/CNG no Windows
- **Conexão com internet**: necessária apenas para envio e consulta na SEFAZ
- **Navegador**: Edge, Chrome ou outro (aberto automaticamente pelo sistema)

---

## Instalação

1. Execute o instalador `NFBellas_Setup_x.x.x.exe`.
2. Aceite o contrato de licença e escolha a pasta de instalação (ex.: `C:\Program Files\NFBellas`).
3. Conclua a instalação. Serão criados:
   - Atalho na Área de Trabalho: "NF-e Bellas"
   - Entrada no Menu Iniciar: "NF-e Bellas"
   - Entrada em "Adicionar ou remover programas" para desinstalação

---

## Primeiro uso

1. Conecte o certificado digital A3 (token ou cartão com leitora).
2. Certifique-se de que o driver do certificado está instalado e que o Windows reconhece o dispositivo.
3. Clique no atalho **"NF-e Bellas"**.
4. O script iniciará o servidor e abrirá o navegador em `http://localhost:3000`.
5. Na primeira execução:
   - Acesse **Configurações** e cadastre os dados da **Empresa** (emitente).
   - Em **Configurações > Certificado**, selecione o certificado A3 a ser usado.
   - Defina o **ambiente** (Homologação ou Produção) e a **UF** conforme sua SEFAZ.

---

## Inicialização manual (sem atalho)

Se preferir ou se o atalho falhar:

1. Abra o **Prompt de Comando** ou **PowerShell**.
2. Navegue até a pasta de instalação:
   ```bat
   cd "C:\Program Files\NFBellas"
   ```
3. Execute o script de inicialização:
   ```bat
   iniciar.bat
   ```
   Ou, se tiver Node instalado globalmente:
   ```bat
   node backend\dist\main.js
   ```
   Depois abra no navegador: `http://localhost:3000`.

---

## Uso do certificado A3

- **Seleção**: Em Configurações > Certificado, use a lista de certificados disponíveis no Windows e escolha o certificado da empresa.
- **Validade**: O sistema pode exibir a data de validade; mantenha o certificado renovado para evitar rejeições na SEFAZ.
- **Pin/senha**: O Windows solicitará a senha do token/cartão quando for necessário assinar (na emissão ou no envio).
- **Mais de um certificado**: Se houver vários certificados, escolha sempre o que corresponde ao CNPJ da empresa emissora cadastrada.

---

## Ambiente SEFAZ

- **Homologação**: use para testes; as NF-e não têm valor fiscal.
- **Produção**: use apenas quando estiver tudo validado; as NF-e são válidas perante a SEFAZ.
- A troca é feita em Configurações; o sistema usa as URLs da SEFAZ conforme a UF e o ambiente selecionados.

---

## Encerramento

- Feche a aba/janela do navegador.
- Para encerrar o servidor de forma “limpa”, feche a janela do Prompt de Comando que foi aberta pelo atalho (ou onde você executou `iniciar.bat`). Não é obrigatório encerrar o servidor ao fechar o navegador, mas evita deixar a porta 3000 ocupada.

---

## Troubleshooting

| Problema | Ação sugerida |
|----------|----------------|
| "Porta 3000 já está em uso" | Feche outras instâncias do sistema ou altere a porta nas configurações (e na URL do navegador). |
| Navegador não abre | Abra manualmente e acesse `http://localhost:3000`. |
| Certificado não aparece na lista | Verifique driver do token/cartão; reinicie o PC; teste o certificado no navegador (ex.: site da SEFAZ). |
| Erro ao assinar XML | Confirme que o certificado está conectado e que a senha foi informada quando o Windows solicitou. |
| Rejeição da SEFAZ | Anote o código e a mensagem; consulte o manual da NF-e ou a documentação da SEFAZ para esse código. |
| Sistema lento ao abrir | Na primeira execução o Node pode levar alguns segundos; aguarde antes de abrir o navegador. |

---

## Backup

- O banco de dados é o arquivo `nfe_bellas.db` (na pasta de instalação ou em `data/`).
- Para backup: copie esse arquivo para um pendrive ou rede. Não é necessário parar o sistema para copiar, mas o ideal é fechar o sistema antes para evitar arquivo travado.

---

## Desinstalação

- Painel de Controle > Programas > Desinstalar um programa > **NF-e Bellas** > Desinstalar.
- Ou execute o desinstalador em `C:\Program Files\NFBellas\unins000.exe`.
- Os dados (banco) podem ser mantidos se você não apagar a pasta de instalação manualmente após desinstalar; o instalador pode perguntar se deseja remover também os dados.
