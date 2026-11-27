# Sprint de segurança e arquitetura — correção Spark

O cadastro anterior dependia de uma callable para concluir a empresa e de gatilhos para sincronizar cópias públicas. Essa cadeia exigia Blaze quando publicada e introduzia defasagem entre a edição e o catálogo. O aplicativo agora usa Authentication, Firestore e Cloudinary com frontend React no fluxo Spark. [Requisitos de plano para Cloud Functions](https://firebase.google.com/docs/functions/faq-and-troubleshooting)

## Implementação

- Catálogo direto em `companies` e `products`. O filtro `catalogVersion == 1` protege dados de registros anteriores enquanto aguardam separação. A regra também exige estado ativo e empresa publicada para exibir um produto.
- CNPJ, e-mail, telefone administrativo, endereço completo, indicadores históricos, notas de preço e agenda ficam em documentos privados do proprietário. URLs de imagens ficam no catálogo. O contato de orçamento é o WhatsApp comercial público. Firestore avalia leitura por documento completo. [Documentação do Firestore](https://firebase.google.com/docs/firestore/security/rules-fields)
- A empresa nasce junto com o perfil e os dados privados em uma transação, com slug único pelo UID. O usuário pode retomar um cadastro incompleto ao autenticar a mesma conta. As regras impedem alterações em `role`, `ownerId`, `uid`, `companyId` e `catalogVersion` e bloqueiam escritas fora da própria empresa. O carrinho continua revalidando catálogo e sessão antes de abrir WhatsApp. Favoritos e avaliações mantêm a verificação de autoria.
- Removidos o código de Functions, scripts de projeção e restauração de cópias, flags de frontend, configuração de emulador de Functions e pacote `firebase-functions`. O SDK Admin é dependência de desenvolvimento para migração, backup e testes.
- A migração preparada preserva os documentos, IDs, vínculos, URLs e campos históricos. [Roteiro de publicação](plano-implantacao-mvp.md) · [Modelagem](modelagem-banco.md)

## Testes executados

O roteiro local executou lint, build e **20 testes aprovados**, distribuídos em 12 unitários, 3 de regras, 1 de cadastro/login de cliente, 1 de jornada empresarial com carrinho, 1 de upload simulado e 2 de migração/backup. As regras foram exercitadas com visitantes, clientes e donos de empresas, incluindo isolamento, campos imutáveis e galeria com 30 imagens. A jornada validou preço atualizado, vínculo dos itens e link de WhatsApp após autenticação de cliente. A checagem offline de um snapshot parcial local de novembro de 2026 avaliou 2 empresas e 1 produto. As validações utilizaram dados sintéticos no emulador ou a cópia local do snapshot.

No Chrome em viewport desktop e móvel, a revisão no navegador passou por busca e filtros, galeria, carrinho persistente, login ou cadastro de cliente e abertura de links separados por empresa. No desktop, também conferiu favoritos, avaliações e bloqueio de orçamento para a conta empresarial. Os destinos do WhatsApp foram interceptados localmente.

## Migração em produção — 26/11/2026

- A migração autorizada no Firestore `(default)` do projeto `iparty-2c098` converteu **2 empresas e 1 produto**. A simulação posterior, executada sem `--apply`, retornou **zero empresas e zero produtos pendentes**.
- O SHA‑256 do backup anterior à migração foi validado. A comparação campo a campo entre o estado esperado a partir desse backup e o banco após a migração confirmou **11 documentos**, sem divergências. Os 8 IDs originais foram preservados. As duas empresas e o produto passaram ao formato de catálogo com `catalogVersion: 1`, os cinco perfis de usuário permaneceram idênticos e foram criados dois documentos `companies/{id}/private/profile` e um `products/{id}/private/details`.
- As duas empresas mantiveram `uid` e `ownerId` vinculados aos respectivos documentos em `users`, ambos com papel `company`. O produto manteve seu `companyId` e a empresa correspondente existe.
- O ruleset temporário de manutenção foi confirmado como ativo após a migração. A validação dos documentos usou leitura administrativa durante a janela de manutenção.

## Verificações antes da publicação definitiva

- Os dez índices do catálogo no banco `(default)` de `iparty-2c098` foram confirmados como `READY`. A nova simulação da migração retornou zero empresas e zero produtos pendentes.
- O `firebase.json` aponta para `firestore.rules` e para o diretório `dist/` no site `iparty-2c098`. Os três testes das regras definitivas passaram no Firebase Emulator. O lint e o build passaram, e o bundle foi conferido para o projeto `iparty-2c098` e o modelo `catalogVersion: 1`.

## Publicação e validação em produção — 26/11/2026

- A Firebase CLI local publicou `firestore.rules` no Firestore `(default)` de `iparty-2c098` e depois publicou o frontend no [Firebase Hosting](https://iparty-2c098.web.app). A Firebase Rules API confirmou que o ruleset ativo `3c25f6c1-5ab7-40e9-98d9-aedc717ec146` corresponde exatamente ao arquivo definitivo. O HTML de `/` e `/explorar` e os dois recursos de entrada servidos pelo Hosting coincidiram com `dist/`.
- No Chrome como visitante, a busca por SP mostrou as 2 empresas ativas e o perfil visitado exibiu o produto ativo. O carrinho manteve o item, a quantidade e o preço após nova navegação. A solicitação de orçamento exigiu autenticação e exibiu os links de login e cadastro com `retorno=carrinho`. O domínio do Hosting consta na configuração autorizada do Firebase Authentication.
- As consultas públicas do Firestore retornaram as 2 empresas e o produto, sem campos administrativos nos documentos públicos verificados. Cinco tentativas anônimas de leitura de perfis privados e documentos de usuário retornaram `PERMISSION_DENIED`.
- Passaram 12 testes unitários e 5 testes no Firebase Emulator. O emulador validou cadastro e login de cliente e empresa, gerenciamento empresarial, bloqueio de alteração de `role` e de gravações entre empresas, permissões de favoritos e avaliações, carrinho autenticado e URL do WhatsApp. A jornada empresarial recebeu HTTP 200 do mock de upload. Login com conta real, gravações dos fluxos autenticados e envio de mensagem permaneceram fora dos testes em produção.
- Na validação inicial, a lista de avaliações e a contagem isolada responderam com HTTP 200. A consulta que calcula contagem e média de `rating` por `companyId` retornou `FAILED_PRECONDITION` por falta de índice composto em `reviews`, o que acionou o erro da seção de favoritos e avaliações no perfil público. [Consultas de agregação do Firestore](https://firebase.google.com/docs/firestore/query-data/aggregation-queries)

## Correção do índice de avaliações

- O índice solicitado pelo Firestore foi adicionado a `firestore.indexes.json` e publicado no banco `(default)` de `iparty-2c098`. Usa escopo `COLLECTION` em `reviews`, com `companyId ASCENDING`, `rating ASCENDING` e `__name__ ASCENDING` implícito. O índice `CICAgOi3kJAJ` e os dez anteriores estão `READY`.
- O primeiro teste após o estado `READY` ainda retornou `FAILED_PRECONDITION`. Na nova consulta, a agregação pública retornou HTTP 200 para as duas empresas ativas. Cada consulta retornou zero avaliações e média nula, em concordância com a listagem vazia.
- O componente publicado prevê o texto “Esta empresa ainda não tem avaliações.” para esse retorno. A conferência visual após a correção ficou pendente porque a ferramenta de navegação encerrou a sessão sem conseguir confirmar a URL no Windows. A exibição de uma média numérica não foi testada em produção porque os perfis consultados não têm avaliações.

## Preparação do versionamento — 27/11/2026

- O `.gitignore` passou a excluir o `docs.rar` da raiz e o cache de publicação do Firebase em `.firebase/`. As regras também cobrem exportações do banco, arquivos de conta de serviço e ADC, formatos comuns de backup e sessões e históricos locais. Os modelos de ambiente, as configurações reproduzíveis do Firebase e do Postman, o código, os testes, os scripts e a documentação continuam disponíveis para versionamento.
- A verificação por `git check-ignore` confirmou 41 caminhos excluídos e 29 preservados. Nenhum arquivo rastreado correspondeu às regras de exclusão e o índice do Git estava vazio. Os backups estão fora do conjunto elegível para inclusão normal, e o ADC padrão do Google Cloud está fora do repositório, sem configuração de caminho alternativo nesta sessão.
- Antes de preparar um commit, revisar os contatos operacionais em `relatorio-final-mvp.md` e `historico/plano-implantacao-projecoes.md`, além das capturas e inventários em `evidencias/`, especialmente os de consoles, geolocalização e WhatsApp. Esses materiais podem exigir anonimização. Os registros históricos foram preservados.
- Na preparação para o repositório público, o relatório final e o plano histórico passaram a usar identificadores genéricos para a conta operacional, o projeto e a configuração de mídia. As datas, decisões técnicas, resultados, limitações e referências ao acervo local foram preservados.
- O `.env.example` documenta as dez variáveis usadas pelo frontend com valores fictícios. O exemplo habilita o Firebase Emulator no desenvolvimento e mantém desativado o teste com mídia externa.
- A pasta `evidencias/` ficou com cinco arquivos revisados elegíveis para versionamento. Capturas, inventários brutos, logs e o snapshot das regras antigas continuam no acervo local. A sprint histórica da proposta de projeções fica no acervo até a revisão da referência ao snapshot. O preparo do commit foi mantido para uma etapa posterior.
- `historico/arquitetura-seguranca-projecoes.md` permanece no acervo local para revisão dos caminhos de perfil registrados no documento.
- Os comandos `dev:emulator` e `test:services` do `package.json` foram preservados. O inicializador e o teste de integração agora usam Firebase Emulator e upload simulado em loopback. Os identificadores do ambiente externo foram retirados desses arquivos, e o ensaio anterior com Cloudinary Test permanece registrado no relatório histórico.
- A cópia limpa exportada do índice instalou as dependências com `npm ci` a partir do registro público e usou apenas os valores fictícios do `.env.example`. `dev:emulator` serviu a aplicação por HTTP em loopback com a mídia externa desabilitada. Lint e build passaram, assim como 12 testes unitários, 3 de regras, 1 de cadastro, 1 de upload e 1 de integração dos serviços. A validação não executou migração. As três ocorrências de espaços em branco no diff preparado foram corrigidas.

## Atualização exclusiva do Hosting — 27/11/2026

- O site confirmado pela Firebase CLI foi `iparty-2c098`. O `firebase.json` publica `dist/` e redireciona as rotas da SPA para `/index.html` por rewrite. As sete variáveis públicas necessárias ao Firebase e ao Cloudinary corresponderam ao build de produção. A variável local de Storage estava sem uso. A inspeção dos 46 artefatos conferiu os módulos de 14 rotas e não encontrou código administrativo, testes, mídia do seed, configuração de emulador ou credenciais privadas nos arquivos examinados. [Configuração do Firebase Hosting](https://firebase.google.com/docs/hosting/full-config)
- Passaram lint, build, 12 testes unitários, 5 testes de regras no Firebase Emulator e 13 testes no Chrome em ambiente local. A bateria de navegador cobriu a Landing Page, formulários, exploração, mídia, catálogo, carrinho, favoritos, avaliações, acesso e indicadores do painel empresarial.
- A Firebase CLI publicou exclusivamente o Hosting com `deploy --only hosting --project iparty-2c098 --non-interactive --json`. A versão confirmada é `5b9b1133a7fc008e`. A publicação usou a árvore de trabalho local sobre `c799d41`, com entrada `index-DFBu937Y.js` e SHA-256 do conjunto `ed5d8c01dccb2683ddbd9be43d79b50d8f431b2cf31e1f6b832d43ebfc020782`. Não houve publicação de regras, índices ou Functions, nem modificações em Auth ou Firestore.
- Todas as 46 respostas de arquivos coincidiram por hash com `dist/` e sete caminhos públicos retornaram o HTML da aplicação diretamente. No Chrome como visitante, a Landing Page atualizada abriu, o CTA levou a `/explorar`, a seleção de SP mostrou duas empresas, ambos os perfis abriram e a consulta de avaliações exibiu o estado vazio. Um produto persistiu no carrinho, e a solicitação de orçamento apresentou o login. Login, recuperação e os dois cadastros renderizaram por acesso direto. Favoritos e painel empresarial redirecionaram visitantes para login. Nenhuma falha de JavaScript, CSS ou imagem foi registrada nessa jornada. As operações autenticadas foram exercitadas no emulador. [IParty publicado](https://iparty-2c098.web.app/)

## Alterações na monografia

- Atualizar o diagrama de arquitetura e o fluxo de cadastro para representar React → Firebase Authentication/Firestore, Cloudinary para mídia e envio manual no WhatsApp.
- Atualizar o modelo de dados e o dicionário com as subcoleções privadas, a política de publicação, a imutabilidade de papéis e vínculos e a identificação de favoritos e avaliações.
- Substituir a proposta de sincronização por Functions pelo acesso direto com validação nas regras e gravação atômica. Documentar a migração como operação de transição.
- Registrar o plano Spark, a validação no emulador, o uso de upload simulado e a distinção entre a validação local e o corte real.

O histórico da abordagem anterior está preservado no acervo local em `historico/sprint-seguranca-projecoes.md`.

### Arquivos da entrega

| Área | Arquivos alterados ou adicionados |
| --- | --- |
| Firebase e dependências | `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `package.json`, `package-lock.json`, `.env.emulator` local |
| Frontend | `src/firebase/{app,config}.js`, `src/services/companies/companyService.js`, `src/services/products/productService.js`, `src/services/users/userService.js`, `src/pages/public/RegisterCompany.jsx`, `src/pages/company/{CompanyProducts,EditProduct}.jsx`, `src/schemas/productSchema.js` |
| Scripts | `scripts/{audit-production-readonly,backup-firestore,dev-emulator,migrate-catalog,validate-production-snapshot}.mjs`, `scripts/{backup,catalog-migration}.js`, `scripts/{start-emulators,validate-local}.ps1` |
| Testes | `tests/{backup,firestore.rules,social.rules}.test.js`, `tests/{backup-recursive,catalog-migration,client-registration,media,services}.integration.test.js` |
| Documentação | `README.md`, `PROJECT_MAP.md`, `docs/{arquitetura,arquitetura-seguranca,modelagem-banco,plano-implantacao-mvp,relatorio-final-mvp,requisitos-funcionais,sprint-07,sprint-correcao-seguranca-firestore,validacao-local}.md` e registros da abordagem anterior em `docs/historico/` |

A pasta `functions/` e `scripts/build-secure.mjs` foram removidos. A pasta antiga continha `index.js`, `package.json`, `package-lock.json`, `projections.js`, `migrate-public.mjs`, `restore-public.mjs`, `legacy-slugs.js`, `repair-legacy-slugs.mjs`, `seed-demo.mjs`, `visual-emulator.mjs` e os testes de callable, gatilhos, projeções, cadastro via callable e migração do modelo de cópias. As ferramentas de backup e verificação offline e as suítes ainda aplicáveis foram movidas para `scripts/` e `tests/`.
