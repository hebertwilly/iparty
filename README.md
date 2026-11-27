# IParty — MVP TCC2 UTFPR

Marketplace de empresas, produtos e serviços para festas e eventos. O frontend React/Vite consulta o Cloud Firestore diretamente. Firebase Authentication identifica clientes e empresas, Cloudinary armazena a mídia e o WhatsApp recebe mensagens abertas manualmente pelo cliente.

A aplicação local usa a configuração Firebase Spark. A publicação das regras, dos índices e do frontend e a migração dos dados legados fazem parte do corte de produção.

- [Correção de segurança e arquitetura](docs/sprint-correcao-seguranca-firestore.md)
- [Execução e testes locais](docs/validacao-local.md)
- [Roteiro de publicação](docs/plano-implantacao-mvp.md)
- [Modelagem](docs/modelagem-banco.md)
- [Mapa do projeto](PROJECT_MAP.md)

## Desenvolvimento

Instale as dependências com `npm ci`. Inicie os emuladores de Authentication e Firestore e execute `npm run dev:emulator`. O projeto `demo-iparty-rules` usa dados locais. O simulador do Cloudinary é necessário para testar uploads locais. Veja os comandos na validação local.
