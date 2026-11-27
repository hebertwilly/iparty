# Validação local

Use Node 22.12 ou superior e JDK 21. Instale as dependências do projeto com `npm ci`. Para o roteiro PowerShell, instale a CLI do Firebase na pasta local de ferramentas com `npm install --prefix .tools firebase-tools` e execute em um terminal:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/start-emulators.ps1
```

Em outro terminal, inicie a simulação de mídia:

```powershell
postman simulation run postman/simulations/iparty-upload.sim.yaml --port 4010 --output ndjson --no-history
```

Com os três serviços prontos, execute:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/validate-local.ps1
```

O roteiro executa lint, unitários, regras, cadastro de cliente, jornada empresarial e carrinho, upload simulado, migração/backup e build. A aplicação interativa pode ser aberta com `npm run dev:emulator`. As integrações exigem hosts de loopback e usam projetos demo. O upload padrão envia dados ao mock em `127.0.0.1:4010`.

Para verificar offline um backup existente sem alterá-lo, execute `node scripts/validate-production-snapshot.mjs <diretório> <projeto>`. Essa verificação avalia os documentos do snapshot. A validação dos papéis exige um inventário Firestore atual e está no roteiro de publicação.
