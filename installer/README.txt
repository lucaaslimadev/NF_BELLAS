Como gerar o instalador no Windows
====================================

1. No macOS (ou onde desenvolver):
   - Rode scripts/build-release.sh para gerar a pasta installer/app com backend (dist + public) e iniciar.bat.

2. Copie a pasta do projeto (ou apenas installer/app e installer/NFBellas.iss) para um computador Windows.

3. No Windows:
   - Instale Node.js 20 LTS (https://nodejs.org) se ainda não tiver.
   - Abra um terminal na pasta installer/app/backend e execute:
     npm ci --omit=dev
   - Assim as dependências de produção ficarão em node_modules (necessário para rodar o backend).

4. Instale o Inno Setup (https://jrsoftware.org/isdl.php).

5. Abra o arquivo installer/NFBellas.iss no Inno Setup e clique em Compile.

6. O instalador será gerado em installer/Output/NFBellas_Setup_1.0.0.exe.

7. Distribua o .exe; ao instalar, o usuário terá o atalho "NF-e Bellas" que executa iniciar.bat (inicia o backend e abre o navegador).

Observação: o atalho inicia "node backend/dist/main.js". O Node.js deve estar instalado no PATH do Windows.
