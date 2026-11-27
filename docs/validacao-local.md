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

## Regressão de navegação e carregamento de rotas

| Caso e classificação | Comportamento esperado e falha observada | Evidência, causa e correção |
|---|---|---|
| NAV-01 — regressão de publicação | Navegação interna para Favoritos e recuperação de falha sem perda da sessão. O Chrome exibiu tela branca e erro de tipo MIME ao tentar importar a rota. | Antes do ajuste, `/assets/Favorites-C182CY8N.js` devolvia HTTP 200 com o HTML da SPA e cache de uma hora. O chunk vigente devolvia JavaScript. Uma sessão pode continuar usando o grafo do build anterior enquanto o rewrite amplo substitui o arquivo ausente pelo HTML. As rotas continuam usando `React.lazy` e `Suspense` e agora têm uma tela de recuperação com atualização manual. A falha no módulo auxiliar do perfil também usa a tela de recuperação. |
| NAV-02 — navegação por perfil | O logo deve abrir a Landing Page para o visitante, a exploração para o cliente e o painel para a empresa. | Links fixos para `/` em cabeçalhos públicos e de cliente ignoravam o perfil. O componente compartilhado usa o AuthContext, aguarda a restauração da sessão e navega pelo React Router. O cabeçalho empresarial usa a mesma regra. |
| NAV-03 — usabilidade de conta | O controle de perfil do cliente deve abrir ações úteis por clique, toque e teclado. | O ícone apontava para a página inicial do cliente, que também pode ser a página atual, e o roteador não possui uma tela cadastral de cliente. **Meu perfil** agora abre opções de exploração, carrinho e saída. Escape fecha o menu e devolve o foco. |
| NAV-04 — acesso direto a Favoritos | Um cliente autenticado deve abrir Favoritos pelo cabeçalho em desktop e mobile. | O acesso dependia do menu geral ou do perfil público. O atalho com coração abre a rota protegida existente e aparece somente para o perfil cliente. |

No Hosting, a SPA recebe rewrite em caminhos de navegação sem extensão. O HTML solicita revalidação, os arquivos com hash recebem cache imutável e os JS e CSS ausentes recebem 404. O Emulador do Hosting confirmou os status e cabeçalhos para a raiz, rotas diretas e arquivos. Para esta transição, o pacote inclui também os arquivos com hash do release imediatamente anterior, conferidos com o Hosting antes do build. Uma aba que já esteja em uma versão mais antiga e sem a tela de recuperação pode precisar de uma atualização manual. [Firebase Hosting](https://firebase.google.com/docs/hosting/full-config) · [Vite](https://vite.dev/guide/build.html)

A suíte `tests/navigation.browser.test.js` cobre os três perfis, fluxos internos, acessos diretos e restauração de sessão. Também injeta uma resposta HTML no chunk de Favoritos e no módulo do perfil para validar a recuperação e a ausência de recarregamento automático. Para o teste de publicação em sessão aberta, mantenha um cliente autenticado no build anterior e abra Favoritos na mesma aba após a troca de release. Use apenas contas sintéticas em produção.

**Resultado local de NAV-01 a NAV-04.** Aprovados no Chrome com a localização sintética e Firebase Emulator. As quatro verificações de navegação passaram, assim como as dez regressões de Landing Page e autenticação, os 12 testes unitários, cinco testes de regras e um teste de cadastro de cliente. ESLint e build de produção passaram.

**Resultado em produção de NAV-01 a NAV-04.** Aprovados no Chrome desktop e mobile no release de Hosting `355b19e7d087ab2c`, gerado a partir do commit `f198761`. Os quatro testes passaram com contas sintéticas, com gravações do cliente bloqueadas no teste. Confirmei login, logout, retorno à exploração, painel empresarial, Favoritos, Meu perfil e restauração da sessão após atualizar. Os dois cenários de falha simulada confirmaram a recuperação manual.

Em uma aba real autenticada antes da publicação, o navegador manteve `index-BV1DEo0s.js`, carregou o chunk anterior de Favoritos com status 200 e abriu a lista sem recarregar. O novo HTML passou a apontar para `index-CIEajMO0.js`. Foram conferidos por hash 79 arquivos e 12 rotas responderam com o HTML revalidável. O chunk originalmente reportado, `Favorites-C182CY8N.js`, e um CSS inexistente retornaram 404 em produção. O teste da aba anterior registrou zero service workers. Os relatórios técnicos ficam fora do Git em `.tools/iparty-nav-open-tab-report.json` e `.tools/iparty-nav-hosting-report.json`.

## Massa sintética para o Capítulo 5 do TCC

O povoamento `tcc5-v1` é uma atividade complementar de preparação dos testes. Ele usa as coleções atuais, com `catalogVersion: 1`, empresas ativas identificadas pelo UID, slugs no formato `empresa~<uid>`, produtos vinculados por `companyId` e chaves sociais `<companyId>_<uid>`. Dados administrativos ficam em `companies/{uid}/private/profile` e `products/{id}/private/details`. A montagem usa as categorias vigentes e os schemas de cadastro e produto. Os e-mails usam `example.test` e os dados de contato, CEP e CNPJ são marcadores fictícios. Os contatos comerciais usam DDD 00. Evite tentar contato pelo WhatsApp.

| Recurso | Quantidade |
|---|---:|
| Contas do Authentication | 16, com 10 empresas e 6 clientes |
| Perfis em `users` | 16 |
| Documentos públicos de empresas e respectivos perfis privados | 10 + 10 |
| Documentos públicos de produtos e respectivos detalhes privados | 30 + 30 |
| Avaliações e favoritos | 30 + 12 |
| Total de documentos Firestore | **138** |
| Arquivos de imagem distintos preparados | **19** |

### Imagens e associações

Os originais estavam diretamente em `docs/seed-assests/`. A preparação aceita `-AssetsDir` e tenta também `seed-assets/` na raiz. Foram identificados 14 ícones de perfil, incluindo a grafia `Pefil`, e 11 fotos. Os nomes dos ícones descrevem o tema, então a associação usa o título do arquivo e a inspeção visual. Selecionamos 9 ícones e as 10 fotos distintas. O ícone de som foi reutilizado para DJ e música ao vivo. A cópia de Bertelli com sufixo `(1)` possui o mesmo SHA-256 da foto selecionada. A imagem original da tenda excedia 5 MiB.

As cópias são JPEG, com até 480 px no maior lado dos ícones e até 1600 px no maior lado das fotos. Somaram 2.871.348 bytes nesta execução, com maior arquivo de 428.992 bytes. Os originais continuam na pasta de origem. Os nomes completos, produtos, imagens individuais e notas estão em [seed-tcc5-data.mjs](../scripts/seed-tcc5-data.mjs). `node scripts/seed-tcc5.mjs --media-plan` lista os nomes originais associados a cada identificador abaixo.

| Empresa | Cidade / UF | Ícone de perfil | Capa horizontal | Fotos da galeria | Avaliações / média |
|---|---|---|---|---|---|
| Encanto Eventos | Curitiba / PR | arco | floral | floral, tenda, jardim | 6 / 4,7 |
| Sabor & Festa | Curitiba / PR | buffet | buffet | buffet, mesa, doces | 5 / 4,0 |
| Doce Celebração | Curitiba / PR | bolo | doces | doces, mesa | 4 / 4,8 |
| Flash Momentos | Curitiba / PR | foto | tenda | tenda, jardim, floral | 4 / 3,5 |
| DJ Vibe Eventos | Curitiba / PR | musica | dj | dj, banda | 3 / 4,7 |
| Jardim Encantado | Curitiba / PR | infantil | doces | doces, jardim, tenda | 3 / 4,0 |
| Espaço Bella Festa | Londrina / PR | salao | salao | salao, tenda, jardim | 2 / 4,5 |
| Drinks & Cia | Londrina / PR | bar | bar | bar, mesa | 2 / 3,5 |
| Harmonia Musical | Florianópolis / SC | musica | banda | banda, dj, tenda | 1 / 5,0 |
| Celebre Cerimonial | São Paulo / SP | festa | tenda | tenda, floral, salao | 0 / sem média |

### Execução local

1. Inicie Auth e Firestore com `scripts/start-emulators.ps1` e o frontend em outro terminal com `npm run dev:emulator`.
2. Gere as imagens e, em um terminal dedicado, inicie o servidor local.

   ```powershell
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/prepare-seed-tcc5-media.ps1
   node scripts/seed-tcc5.mjs --serve-media
   ```

3. Defina a senha sintética de, no mínimo, 12 caracteres na variável de ambiente `IPARTY_SEED_PASSWORD`. Para a massa criada nesta execução, o valor foi gerado e guardado localmente em `.tools/tcc5-v1-synthetic-password.local`, fora do versionamento. Para carregar o valor existente no terminal sem imprimi-lo, use `$env:IPARTY_SEED_PASSWORD = [IO.File]::ReadAllText((Join-Path (Get-Location) '.tools/tcc5-v1-synthetic-password.local'))`. O e-mail de exemplo do primeiro perfil cliente é `tcc5-v1-cliente-1@iparty.example.test`.

   ```powershell
   node scripts/seed-tcc5.mjs
   node scripts/seed-tcc5.mjs --apply --project demo-iparty-rules
   node scripts/seed-tcc5.mjs --verify --project demo-iparty-rules
   node --test tests/seed-tcc5.browser.test.js
   ```

O teste de navegador usa Chrome e o Playwright instalado localmente em `.tools/node_modules/playwright` ou indicado por `IPARTY_PLAYWRIGHT_MODULE`. Ele bloqueia conexões externas. A interface pode ser aberta em `http://127.0.0.1:5173/explorar`. Selecione **Curitiba – PR** para começar com seis empresas do cenário.

O script exige os hosts locais e o projeto demo. Ele verifica contas por UID e e-mail, slugs e conteúdo dos documentos antes de escrever. As gravações no Firestore usam criação condicional em lote. A segunda execução criou **zero contas e zero documentos**, e `--verify` confirmou os 138 documentos, as 16 contas e as 19 respostas locais de imagem. Os recibos dos recursos efetivamente criados ficam em `.tools/tcc5-v1-receipts.ndjson`. O arquivo de mídia, os recibos e a exportação do emulador são artefatos locais.

### Resultados locais

| Verificação | Resultado |
|---|---|
| Povoamento e repetição | 16 contas e 138 documentos criados na primeira execução. Zero novas contas ou documentos na segunda. O projeto alternativo foi rejeitado. |
| Integridade da mídia | SHA-256, tipo JPEG e tamanho conferidos em 19 arquivos. As dez capas usam imagens horizontais. |
| Chrome desktop e Firebase Emulator | Pesquisa por nome sem acento, filtro Buffet, troca de Curitiba para Londrina, ordenação entre empresas com e sem cinco avaliações, perfis públicos, média e contagem, perfil sem avaliações, imagens decodificadas, galerias e produtos de três empresas, carrinho com dois fornecedores e favoritos após login sintético. A jornada passou sem abrir WhatsApp. |
| Regras, testes e build | 5 testes de regras no emulador, 12 testes unitários, lint e build aprovados. O Admin SDK grava a massa local, e a leitura pelo navegador e a bateria de regras verificam o acesso pelo cliente separadamente. |

Capturas locais para revisão do Capítulo 5 em `.tools/tcc5-v1-catalogo.png`, `.tools/tcc5-v1-perfil.png` e `.tools/tcc5-v1-avaliacoes.png`. A inspeção visual abrangeu desktop. A massa tem notas de 3 a 5, incluindo empresas com uma avaliação, empresas com cinco ou mais e uma sem avaliações. As bordas de notas 1 e 2 podem ser exercitadas em [testes das regras sociais](../tests/social.rules.test.js).

A exportação do Auth e Firestore ficou em `.tools/tcc5-v1-emulator`. A CLI gerou os arquivos, e a renomeação final retornou `EPERM`. A cópia foi conferida por SHA-256. A restauração foi exercitada depois, na instância isolada descrita a seguir.

### Restauração conferida

A exportação foi importada em `demo-iparty-tcc5-restore`, com Firestore em `127.0.0.1:8180`, Auth em `127.0.0.1:9199` e hub em `127.0.0.1:4411`. O catálogo original permaneceu em `demo-iparty-rules`. Foi usado um `firebase.json` temporário em `.tools/tcc5-v1-restore/`, com cópias locais das regras e dos índices do repositório.

- Os seis arquivos da exportação têm o mesmo SHA-256 dos arquivos que a CLI gravou originalmente. A verificação conferiu a igualdade da exportação durante as leituras.
- A instância restaurada contém exatamente **138 documentos** do manifesto e **16 contas**. Foram conferidos campos públicos e privados, UIDs, slugs, vínculos de produtos, 30 avaliações, 12 favoritos e as 19 referências de mídia. O login de uma conta cliente sintética funcionou no Auth restaurado.
- Os hashes canônicos de documentos e contas da origem e do restaurado coincidem. A comparação inclui os campos `createdAt` e `updatedAt` dos documentos. Os metadados internos do Firestore recebem novas datas na importação e ficam fora desse hash. As datas de criação das contas foram cruzadas com a exportação e com os recibos.
- O relatório local ficou em `.tools/tcc5-v1-restore-report.json`. Os hashes dos documentos, das contas e da exportação começam respectivamente com `ee186cfe2b63`, `253eeab28f26` e `def691cb78aa`.

Para reproduzir, deixe o emulador de origem em execução e capture seus hashes uma vez. Inicie uma segunda instância com os endereços isolados acima e `--import .tools/tcc5-v1-emulator`. A configuração temporária utilizada e o relatório ficam em `.tools/`.

```powershell
node scripts/verify-seed-tcc5-restore.mjs --capture-source
node scripts/verify-seed-tcc5-restore.mjs
```

O primeiro comando cria `.tools/tcc5-v1-source-digests.json` com exclusividade. A verificação isolada pode ser repetida com esse arquivo, inclusive sem o emulador de origem em execução. A alternativa para montar uma nova massa é aplicar o script local sobre um emulador vazio.

### Preparação para a futura execução publicada

O destino proposto é `iparty-2c098`, banco `(default)`. O executor local rejeita esse destino, e a exportação do emulador é apenas para restauração local.

**Associação final.** Mantêm-se as associações da tabela local, com uma mudança apenas na prévia publicada. DJ Vibe Eventos mantém `perfil-musica.jpg` e Harmonia Musical usa `foto-banda.jpg` como imagem de perfil, além de manter essa foto como capa. São os mesmos 19 JPEGs. A prévia valida perfil, capa horizontal e galeria para cada empresa, além de imagens para os 30 produtos. A lista exata de arquivos, dimensões e hashes consta de `.tools/tcc5-v1-media/manifest.json` e da prévia.

#### Upload Cloudinary, após autorização para mídia

1. Confirmar a conta autorizada, o direito de uso das imagens e o modo de pastas. Inspecionar possíveis colisões dos IDs `iparty/tcc5-v1/<id>` antes dos uploads. Usar entrega pública do tipo `image/upload`, a marca `iparty-tcc5-v1` e sobrescrita desativada. Em pastas dinâmicas, usar `asset_folder=iparty/tcc5-v1` e o ID completo. Em pastas fixas, usar `folder=iparty/tcc5-v1` e o ID curto, de modo que o ID retornado fique completo. [Referência de upload do Cloudinary](https://cloudinary.com/documentation/image_upload_api_reference)
2. Enviar os 19 JPEGs preparados por uma operação administrativa autorizada. Manter os originais entregues pelo CDN sem parâmetros de transformação, para permitir a conferência do SHA-256 dos bytes retornados. Guardar em arquivo local da pasta `.tools/` o manifesto com chaves `folder`, `cloudName` e `assets`. Cada item de `assets` contém `id`, `publicId`, `assetId`, `secureUrl` e `sha256` do JPEG local. Os três campos de identidade e URL vêm da resposta de upload. [Identificação de assets no Cloudinary](https://cloudinary.com/documentation/upload_parameters)
3. O frontend atual usa `VITE_CLOUDINARY_CLOUD_NAME` e `VITE_CLOUDINARY_UPLOAD_PRESET` no formulário de upload. Ele aceita JPEG, PNG, WebP e GIF até 5 MiB. Os perfis e produtos exibem as URLs gravadas no Firestore. O modo de pasta, o preset e as cotas da conta remota ainda precisam de confirmação. Nenhum valor de configuração remoto foi consultado nesta preparação. [Serviço de mídia do IParty](../src/services/media/cloudinaryService.js)

#### Prévia, leitura remota e aplicação autorizada

O [executor separado](../scripts/seed-tcc5-published.mjs) exige o projeto e o banco explícitos. Em `--preview` só consulta os arquivos locais. Sem manifesto Cloudinary, o resultado é um rascunho com referências HTTPS fictícias que o executor rejeita em modos remotos. Com o manifesto real, revise os 16 UIDs e os 138 caminhos, associações e valores antes de aprovar o hash. A prévia offline já foi gerada em `.tools/tcc5-v1-published-draft.json`.

Passaram os dois [testes offline da prévia](../tests/seed-tcc5-published.test.js), o lint e o build. Os testes conferiram o inventário, os avatares, a rejeição de destino ou URL incompatível e o bloqueio de operações remotas sem autorização. A leitura de conflitos, os uploads e as gravações no ambiente publicado seguem pendentes de autorização.

```powershell
node scripts/seed-tcc5-published.mjs --preview --project iparty-2c098 --database '(default)'
```

Depois dos uploads autorizados, acrescente `--cloudinary-manifest .tools/tcc5-v1-cloudinary.json` ao comando de prévia. Use o `sha256` dessa saída em `--reviewed-preview`. Os modos remotos também exigem `--confirm-project iparty-2c098` e `--authorization-file`. A autorização é um JSON local preenchido pelo responsável somente após aprovação. Ele contém exatamente `operation`, `project`, `database`, `seed` e `previewSha256`. Os valores de destino são `iparty-2c098`, `(default)` e `tcc5-v1`. Para `operation: "apply"`, inclua também `preflightSha256`.

| Operação futura | Parâmetros específicos e condições |
|---|---|
| `--preflight` | Autorização específica de leitura do Auth e Firestore e de conferência das URLs Cloudinary. Além dos parâmetros comuns, passe o manifesto e o hash da prévia. Salve a saída JSON como `.tools/tcc5-v1-preflight.json`. Bloqueia colisões de UID, e-mail, caminho ou slug e confere acesso HTTPS, tipo, tamanho e hash dos 19 JPEGs. |
| `--apply` | Autorização de criação após revisar a prévia e a leitura remota, com `--preflight-file`, `--reviewed-preflight` e `--passwords-file`. A pré-verificação vale por 30 minutos. O arquivo protegido de senhas é um JSON local com uma senha sintética única por UID, de ao menos 16 caracteres. O executor reconsulta conflitos e mídia antes de criar e recusa um recibo já existente. |
| `--cleanup-preview` | Autorização separada de leitura para conferir o recibo em produção. Exige os mesmos parâmetros comuns e a operação correspondente no arquivo de autorização. Gera uma lista seletiva sem apagar recursos. A eventual exclusão depende de aprovação separada após revisar o resultado. |

Exemplos para os terminais das respectivas etapas autorizadas. Preencha os hashes e prepare o arquivo de autorização específico antes de usar cada comando.

```powershell
$targetArgs = @('--project', 'iparty-2c098', '--database', '(default)', '--confirm-project', 'iparty-2c098')
$mediaArgs = @('--cloudinary-manifest', '.tools/tcc5-v1-cloudinary.json', '--reviewed-preview', $hashDaPrevia)

node scripts/seed-tcc5-published.mjs --preflight @targetArgs @mediaArgs --authorization-file .tools/tcc5-v1-authorize-preflight.json |
    Out-File -Encoding utf8 .tools/tcc5-v1-preflight.json

node scripts/seed-tcc5-published.mjs --apply @targetArgs @mediaArgs --authorization-file .tools/tcc5-v1-authorize-apply.json `
    --preflight-file .tools/tcc5-v1-preflight.json --reviewed-preflight $hashDoPreflight --passwords-file .tools/tcc5-v1-passwords.json

node scripts/seed-tcc5-published.mjs --cleanup-preview @targetArgs @mediaArgs --authorization-file .tools/tcc5-v1-authorize-cleanup-preview.json
```

Para salvar a saída no Windows PowerShell, configure a leitura do stdout com `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)` e passe a saída para `Out-File -Encoding utf8`. O executor lê o JSON também com BOM. Mantenha as autorizações, senhas, manifestos de produção e recibos fora do versionamento.

Uma aplicação sem conflitos prevê **16 criações de Auth, 138 criações Firestore e 19 uploads Cloudinary**. A pré-verificação, a repetição antes de escrever e a conferência posterior totalizam cerca de 414 consultas pontuais Firestore, além das consultas de slugs, do Auth, das imagens e das verificações finais. Confirme as cotas do ambiente, os índices vigentes e o backup antes da autorização de escrita. Os comandos administrativos usam ADC com permissões adequadas. O Admin SDK ultrapassa as regras de cliente, portanto mantenha a verificação de perfis públicos e de acesso privado separada. [Administração de usuários Firebase](https://firebase.google.com/docs/auth/admin/manage-users)

As gravações Firestore usam criação em lote, e as contas são criadas sem sobrescrever UIDs ou e-mails. A aplicação grava intenções e confirmações em `.tools/tcc5-v1-published-receipt.ndjson`. Auth e Firestore podem terminar em estados diferentes se a operação cair entre eles. Preserve o recibo, reconcilie pendências antes de qualquer nova aplicação e mantenha a massa marcada como fictícia enquanto estiver pública.

#### Resultado do upload e da pré-verificação de 27/11/2026

- Cloudinary: 19 JPEGs enviados pela biblioteca autenticada para `iparty/tcc5-v1`. A pasta exibiu 19 ativos e todos os arquivos responderam por HTTPS com tipo JPEG e SHA-256 iguais ao manifesto local. Os IDs públicos, IDs dos ativos, URLs e hashes foram registrados em `.tools/tcc5-v1-cloudinary.json`.
- Firebase: o `--preflight` retornou `ready: true` às 12h08 (UTC−3) para o projeto `iparty-2c098`, banco `(default)`. Foram encontrados zero conflitos de conta por UID ou e-mail, zero caminhos de documento ocupados e zero slugs em conflito. A prévia e o resultado ficaram em `.tools/tcc5-v1-published-preview.json` e `.tools/tcc5-v1-preflight.json`.
- A prévia prevê 16 contas e 138 documentos: 16 perfis de usuário, 10 empresas e 10 documentos privados, 30 produtos e 30 documentos privados, 30 avaliações e 12 favoritos. A etapa executada envolveu apenas leituras no Firebase.
- O resultado vale por 30 minutos e reflete o estado no momento da consulta. O executor revalida conflitos e mídia antes de qualquer criação, que depende de autorização separada.

#### Povoamento publicado e validação em 27/11/2026

- O preflight reexecutado às 12h20 (UTC−3) retornou `ready: true` para `iparty-2c098`, banco `(default)`. A verificação confirmou o mesmo hash da prévia aprovada, os 19 JPEGs por HTTPS e SHA-256 e zero conflitos de UID, e-mail, caminho ou slug.
- O `--apply` autorizado iniciou às 12h21. O executor criou e releu 16 contas do Firebase Authentication (10 empresas e 6 clientes) e 138 documentos do Firestore. Os 138 documentos são 16 perfis de usuário, 10 empresas e 10 documentos privados, 30 produtos e 30 documentos privados, 30 avaliações e 12 favoritos. A releitura conferiu os campos e vínculos com o manifesto. O recibo registrou 16 UIDs, 138 caminhos e a confirmação final, sem operação parcial.
- No Chrome, a jornada publicada passou em 18 verificações. As dez empresas apareceram em quatro localidades e foram conferidos os filtros de localização e categoria, a pesquisa sem acento e a ordenação por avaliação. Os dez perfis exibiram logo, capa, galeria (27 referências exibidas), os 30 produtos com as respectivas imagens e os estados de avaliações esperados. O carrinho manteve dois produtos de fornecedores diferentes após recarga.
- Duas contas sintéticas fizeram login em sessões independentes. Em cada sessão, foram conferidos a lista e o estado dos favoritos, além do carregamento da própria avaliação no formulário. A validação em navegador usou somente leitura desses registros e não abriu o WhatsApp.
- Recibo e evidências locais ignorados pelo Git em `.tools/tcc5-v1-published-receipt.ndjson`, `.tools/tcc5-v1-preflight-revalidated.json`, `.tools/tcc5-v1-published-browser-report-final.json` e `.tools/tcc5-v1-published-browser-report-client2.json`. [IParty publicado](https://iparty-2c098.web.app/)

#### Conferência pós-publicação e limpeza seletiva

- Confirmar 16 contas e 138 documentos do manifesto. Revisar a leitura pública dos 10 perfis, 30 produtos, notas e contagens. Conferir logotipo, capa, galeria e imagens de produto pelas URLs HTTPS no Hosting. Conferir a ausência de contatos administrativos nos documentos públicos e negar leitura de subcoleções privadas como visitante.
- Exercitar no navegador pesquisa, localização e categoria, perfis com e sem avaliações, favoritos com conta sintética e carrinho com dois fornecedores. Interromper o caminho antes de qualquer contato comercial. Guardar evidências com identificação de ambiente e cenário.
- Para limpeza, cruzar cada recibo com os metadados atuais e revisar vínculos externos à massa. O modo de prévia aborta em caso de alterações, recibo incompleto, documentos fora do recibo ou relacionamentos públicos ou privados adicionais. Após autorização separada, a exclusão seletiva deve priorizar avaliações, favoritos e subcoleções registradas antes dos respectivos documentos raiz, perfis `users` e contas confirmadas. Retirar os assets Cloudinary por `assetId` somente após confirmar que ficaram sem referências. Uma limpeza integral prevê até 138 exclusões Firestore, 16 de Auth e 19 de mídia. O executor entrega a prévia e deixa as exclusões para uma operação autorizada à parte.
