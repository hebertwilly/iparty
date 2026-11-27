## Sprint 7 — andamento local, arquitetura Spark incompleta

Favoritos e avaliações foram adicionados localmente com identificação por empresa e cliente. As regras verificam autoria, papel, empresa ativa, nota inteira de 1 a 5 e comentário de até 500 caracteres. Avaliações são opiniões, não compras verificadas. O perfil exibe até 100 comentários; média e contagem usam agregação, e a lista de favoritos limita-se a 100 empresas. A busca faz uma agregação por empresa, com impacto potencial na cota.

O teste de regras sociais no emulador passou, incluindo autoria, nota inválida, campos extras e empresa inativa. No navegador desktop, favorito e avaliação foram criados, persistiram após recarga, a nota foi editada e os registros de teste removidos. Testes mobile e outros cenários permanecem pendentes. Passaram 17 testes unitários, integração de cadastro/login e teste de regras sociais; lint e build foram executados.

**Publicação não está pronta:** o cadastro empresarial e a sincronização das projeções ainda dependem de Functions. companies contém CNPJ e dados administrativos; products contém notas e agenda. Não abrir leitura integral dessas coleções sem migração e separação dos campos. Permanecem a arquitetura Spark, reserva segura de slugs, migração, testes completos e plano de corte gratuito. O timeout functions/deadline-exceeded anterior não foi resolvido. Regras sociais são locais e não foram publicadas; as regras atuais de produção ainda expõem documentos administrativos.

---

## Atualização do cadastro de clientes

O cadastro solicita nome completo, e-mail, senha e confirmação; telefone é opcional. Novos perfis não coletam CPF nem endereço. A localização de busca é independente do cadastro e permite cidade/UF ou geolocalização consentida. Perfis legados podem conter CPF e exigem avaliação posterior; nenhum dado de produção foi excluído. As regras ajustadas são locais e sua publicação exige aprovação.

## Atualização efetiva — 16/11/2026

**Decisão registrada em 16/11/2026:** produção adiada pelo usuário, sem upgrade do Spark e sem mudanças remotas de regras, preset, dados ou Hosting. Geolocalização real autorizada e concluída no Chrome, com cidade/UF persistidas após recarga; coordenadas não registradas.

Esta seção prevalece sobre os registros históricos abaixo. Consulte [relatório final](relatorio-final-mvp.md) e [plano consolidado](plano-implantacao-mvp.md).

**Situação crítica real:** leitura anônima comprovada de 2 companies e 1 product com campos privados misturados; regras publicadas também não fixam role nem companyId. users negou leitura anônima. Nenhuma exploração de escrita real foi feita. O Console confirmou Spark; Functions exige Blaze. Há 1 empresa sem slug e nenhuma referência órfã detectada. Backup real parcial verificado, sem users/Auth/subcoleções/mídia.

Localmente, 7 testes de regras e 3 de Functions passaram; projeções rejeitam objetos em campos públicos escalares/listas/createdAt. Gatilhos têm retry e tratam companyId inválido. Backup recursivo e legado foram ensaiados com dados sintéticos, além da compatibilidade offline do snapshot real. Cloudinary unsigned sem allowed formats continua risco de quota; cliente 5 MB não é limite confiável no servidor. Restrição remota proposta, sem alterações de preset. Não declarar segurança de produção concluída.

---

# Estado atual da segurança — 14/11/2026

**Preparação e validação local aprovadas; segurança de produção não concluída.** Os trechos anteriores deste documento são históricos e não devem ser usados como descrição atual do repositório.

- Regras, projeções, reservas, migração e reversão existem e foram testadas. A validação final usou Node 22.23.5 nas Functions, JDK 21 e emuladores locais. Sete testes de regras, três de Functions e testes adicionais passaram; a jornada real dos services confirmou proteção das fontes após logout.
- Leitura direta de projeções usada no carrinho verifica empresa/produto administrativo ativo; leitura de lista é eventual. Escrita pública, mudança de papel/dono/companyId e acesso de outra empresa são negados nos cenários testados.
- Callable valida entrada e identidade, mantém campos protegidos no servidor e reserva slugs concorrentes distintos. Slugs vazios ou apenas hífens são rejeitados.
- Backup da migração tem tipos Firestore, manifesto SHA-256 e validação de projeto. Simulação, aplicação, idempotência, reversão e bloqueio por colisão passaram sem mudar fontes/imagens. O backup de seis coleções não é uma exportação integral de Auth, mídia ou subcoleções.
- Console de iparty-2c098 retornou projeto inexistente/sem permissão; CLI não autenticada. Project ID, documentos legados, regras, índices, plano e Functions **publicados não foram confirmados**. Não há backup real, migração ou deploy nesta execução.
- Região local explicitada: us-central1, Node 22 e maxInstances=10. Validar região/custos/plano antes de publicação. Flags de produção não foram ativadas; o modo emulador força demo-iparty-rules e usa mock de upload local.

As pendências AS-01 a AS-07 continuam abertas para o ambiente real. O plano de corte/reversão está em [plano-implantacao-mvp.md](plano-implantacao-mvp.md); reprodução, fontes e limites em [validacao-local.md](validacao-local.md) e [relatorio-final-mvp.md](relatorio-final-mvp.md).


---

## Registro anterior (histórico)

# Auditoria de segurança — consultas públicas ao Cloud Firestore

> Atualização de 11/11/2026: os parágrafos históricos abaixo descrevem etapas anteriores. O repositório agora contém regras, índices, Functions e testes locais. A segurança efetiva do Firebase real continua sem verificação: o acesso ao navegador conectado falhou antes de identificar a URL da janela. O Project ID `iparty-2c098` foi lido apenas da configuração local `.env`, não confirmado no Console. Não foram consultados documentos, regras, índices, plano nem Functions publicados.

## Correção local de compatibilidade — 11/11/2026

`validCompany` exigia `logoUrl` e `coverImageUrl` como strings, enquanto o upload administrativo salva objetos `{ url, publicId }`. As regras locais agora aceitam os dois formatos; foi acrescentado teste de edição com objetos. A galeria administrativa passou a usar transações para evitar perda de imagens quando duas alterações usam uma leitura antiga. Esses ajustes ainda não foram publicados e não comprovam a compatibilidade de documentos legados reais. A leitura pública permanece condicionada à migração e à ativação coordenada das chaves do frontend.

Validação desta revisão: testes unitários 5/5, regras 6/6, Functions 2/2 e build concluídos. O lint geral segue falhando com 17 erros e 2 avisos fora da correção de segurança. A migração no emulador foi validada em 10/11; nenhuma execução em dados reais foi feita.

Data: 10/11/2026. Escopo: revisão estática de `PROJECT_MAP.md`, `docs/sprint-05.md`, services, schemas, rotas e consumidores de Firestore em `src`, além da busca por regras no repositório. Não houve acesso ao console Firebase, leitura de dados reais, teste com emulador nem alteração de código, dados ou regras.

## Limite da conclusão

Não há `firestore.rules`, `firebase.json` ou outro arquivo de regras de segurança no repositório. Portanto, **não é possível afirmar quais documentos estão de fato acessíveis por visitantes, clientes ou empresas, nem se escritas indevidas são atualmente permitidas**. Os riscos abaixo descrevem o que o código expõe *caso* a regra implantada permita a operação e o que precisa ser verificado no projeto Firebase. A rota protegida por `AuthGuard` e os schemas Zod são controles de interface, não substituem regras no servidor.

O Firestore autoriza leituras por documento: uma regra não oculta campos individuais de um documento permitido. Além disso, regras não filtram resultados de consultas; os filtros da consulta precisam demonstrar que todos os resultados potenciais são autorizados. Referências: [controle de campos](https://firebase.google.com/docs/firestore/security/rules-fields) e [consultas seguras](https://firebase.google.com/docs/firestore/security/rules-query).

## Inventário de coleções e operações

| Caminho | Leitura feita pelo app | Escrita feita pelo app | Acesso efetivo |
| --- | --- | --- | --- |
| `users/{uid}` | `getUserById(uid)` no `AuthContext` após login | `setDoc` no cadastro de cliente ou empresa | Desconhecido sem regras implantadas; deveria ser restrito ao titular e a processos privilegiados |
| `companies/{uid}` | `getCompanyById(uid)` na área empresarial; consultas por `isActive`, slug, cidade, estado e categoria na Home/perfil | `setDoc` no cadastro; `updateDoc` no perfil, capa, logo e galeria | Desconhecido; o fluxo público requer leitura de empresas ativas, e o fluxo privado requer leitura e atualização apenas da própria empresa |
| `products/{id}` | `getProductById(id)` na edição; consulta por `companyId` na área empresarial; consulta por `companyId` e `isActive == true` no perfil público | `addDoc`, `updateDoc` e `deleteDoc` na área empresarial | Desconhecido; visitantes deveriam ver apenas produtos ativos de empresas públicas/ativas, e empresas apenas gerenciar produtos próprios |

Fontes: `src/services/users/userService.js`, `src/services/companies/companyService.js`, `src/services/products/productService.js`, `src/contexts/AuthContext.jsx`, `src/pages/client/ClientHome.jsx` e `src/pages/public/CompanyPublicProfile.jsx`. `docs/modelagem-banco.md` menciona `reviews`, `favorites` e `orders` como futuras; não há acesso a essas coleções nos services atuais. Não se pode inferir que não existam no banco remoto.

## Achados e riscos

### AS-01 — Regras implantadas ausentes da auditoria | Crítico para liberação

Sem as regras publicadas não se verifica quem pode listar, obter, criar, alterar ou excluir documentos. Isso impede confirmar a segurança de CPF, CNPJ, perfis e produtos e também a compatibilidade das consultas públicas. **Não há evidência de que o banco esteja aberto; há ausência de evidência de proteção.** Obter uma cópia das regras efetivas, versioná-las e testá-las no emulador com visitantes, clientes e empresas diferentes antes de publicar ou ampliar as funcionalidades.

### AS-02 — Documento de empresa mistura dados públicos e privados | Alto

`createCompany` grava no mesmo `companies/{uid}` nome, slug, categorias, descrição, imagens e avaliações junto de `cnpj`, `phone`, `whatsapp`, `email`, endereço completo (CEP, rua, número e bairro), `ownerId`, métricas e timestamps. `getActiveCompanies` retorna `...companyDoc.data()` para a Home. `getActiveCompanyBySlug` devolve só campos de apresentação à página, mas primeiro recebe o documento completo no navegador. Se visitantes ou clientes puderem ler esses documentos, poderão receber todos esses campos pela rede ou pelo SDK, mesmo que a interface não os mostre. `gallery` também leva `publicId` ao perfil; não é credencial, mas é metadado operacional desnecessário para exibição.

Separar um documento público enxuto, por exemplo `publicCompanies/{uid}`, de `companies/{uid}` privado. Manter apenas nome, slug, categorias, descrição, cidade/UF, URLs públicas de mídia, avaliação publicada e estado de publicação no documento público. Manter CNPJ, contatos não destinados à publicação, endereço detalhado, métricas e dados de controle no privado. Migrar a Home e o perfil para o documento público, com sincronização confiável e revisão de dados legados. Se telefone ou WhatsApp forem intencionalmente públicos, decidir e documentar isso campo a campo.

### AS-03 — Produtos ativos podem carregar campos administrativos | Alto

`getProductsByCompany(companyId, { activeOnly: true })` consulta documentos completos e só depois remove `pricingNotes`, `availability`, `isActive`, `updatedAt` e outros campos do objeto devolvido ao componente. O campo `media` preserva `publicId`. Se a leitura pública de `products/{id}` for permitida, o cliente recebe os dados originais. `pricingNotes` pode conter condições internas; `availability.unavailableDates` pode revelar agenda operacional. O filtro `isActive == true` não prova, por si só, que a empresa proprietária continua ativa.

Definir quais detalhes são realmente públicos. Preferir `publicProducts/{id}` com título, descrição, categorias, preço publicado, URLs de mídia e `companyId`, sincronizado com o status da empresa; manter notas de preço, agenda completa e metadados administrativos no documento privado. A regra pública deve exigir publicação válida; a regra privada deve validar propriedade. Revisar produtos ativos ligados a empresas inativas.

### AS-04 — Escritas dependem de regras de propriedade e de campos | Alto

Os services recebem `uid`, `companyId` ou `productId` como parâmetros do navegador. `updateCompany` monta uma lista de campos permitidos no JavaScript, mas chamadas diretas ao SDK podem enviar outros campos. `updateProduct`, `toggleProductStatus` e `deleteProduct` operam por ID; a checagem de `companyId` em `EditProduct.jsx` é só de interface. `createProduct` aceita `companyId` informado pelo cliente. Se as regras não verificarem dono, papel e campos alterados, um usuário poderá criar produto para outra empresa, alterar avaliação/status/métricas ou excluir produto alheio.

Nas regras, vincular `companies/{uid}` a `request.auth.uid == uid` e `ownerId` imutável; em `products/{id}`, validar `companyId` na criação e `resource.data.companyId` na atualização/exclusão contra a empresa do usuário. Impedir alteração de `companyId`, `createdAt` e campos de avaliação/controle; usar lista de chaves permitidas e `diff().affectedKeys()`, com validação de tipos e limites. Negar escrita a visitantes e clientes. Se `isActive` da empresa representar aprovação administrativa, não permitir sua mudança pelo proprietário. Testar também exclusão de empresa e produto.

### AS-05 — Papel em `users` é gravado pelo próprio cliente | Alto se regras forem amplas

`createClientUser` e `createCompanyUser` fazem `setDoc(users/{uid})` com `role` definido no navegador. `AuthGuard` lê esse campo para liberar páginas. O cadastro empresarial é público, portanto `role: "company"` não representa aprovação administrativa. Se as regras permitirem atualização irrestrita de `users/{uid}`, um usuário poderá trocar o papel ou dados de outro perfil. Restringir a leitura ao titular; na criação, exigir `request.auth.uid == uid`, papel válido para o fluxo e campos esperados; tornar `role`, `uid` e `createdAt` imutáveis em atualizações comuns. Para qualquer futuro papel privilegiado, usar atribuição confiável no servidor ou claims, nunca somente um campo editável pelo navegador.

### AS-06 — Consulta de unicidade de slug conflita com leitura pública mínima | Médio/alto

`generateUniqueCompanySlug` consulta `companies` apenas por `slug`, sem `isActive == true`, inclusive durante cadastro. Se a regra permitir listar só documentos ativos, a consulta falhará, pois poderia retornar empresas inativas. Liberar a listagem inteira para fazê-la funcionar exporia dados privados. Além disso, a verificação seguida de gravação não garante unicidade sob cadastros concorrentes.

Reservar slugs em documento separado com criação atômica/transação e controle de proprietário, ou atribuí-los em backend confiável. Não ampliar a leitura de `companies` para resolver esse fluxo. Preservar redirecionamentos de slugs antigos na migração, se necessário.

### AS-07 — Consultas públicas e regras ainda não foram verificadas juntas | Médio

A Home, embora em rota `client`, faz `list` de `companies` com `isActive == true` e filtros opcionais de endereço/categoria. O perfil `/empresas/:slug` é aberto a visitantes e consulta `companies` com slug e `isActive == true`, depois `products` com `companyId` e `isActive == true`. Esses filtros são compatíveis, em princípio, com regras públicas baseadas nesses estados, mas a compatibilidade **não foi testada**. Regras de `get` não autorizam `list`; regras que exigirem `limit` também barrarão as consultas atuais, que não usam `limit`. Índices compostos podem ser necessários conforme os filtros, o que é uma condição operacional distinta da permissão.

Após definir os documentos públicos e regras, executar testes com emulador para consultas da Home com e sem filtros, perfil ativo/inativo, produtos ativos/inativos, leitura direta por ID e consultas sem filtros. Exigir falha explícita das leituras não autorizadas. Conferir índices necessários.

## Matriz de autorização recomendada

| Operação | Visitante | Cliente autenticado | Empresa autenticada |
| --- | --- | --- | --- |
| Ler empresas e produtos publicados | Sim, apenas documentos públicos | Igual ao visitante | Igual ao visitante |
| Ler `users/{uid}` | Não | Apenas o próprio | Apenas o próprio |
| Ler dados privados de `companies/{uid}` | Não | Não | Apenas a própria |
| Ler produtos privados/inativos | Não | Não | Apenas os próprios |
| Criar/editar empresa ou produto | Não | Não | Apenas os próprios, nos campos permitidos |
| Excluir produto | Não | Não | Apenas o próprio, conforme política de retenção |
| Alterar papel, dono, avaliações, métricas e aprovação | Não | Não | Não por escrita direta do navegador |

A matriz é uma **recomendação**, não uma descrição das permissões efetivas.

## Ordem de correção antes do carrinho

1. Obter e auditar as regras implantadas; versionar regras e testes de autorização. Bloquear imediatamente qualquer leitura de `users` ou escrita em documentos de terceiros se isso for permitido.
2. Separar documentos públicos de empresas e produtos dos privados, migrar dados e apontar Home/perfil para as coleções públicas. Definir política explícita para contato, endereço, agenda e preços.
3. Implementar regras de propriedade, papel e integridade de campos para `users`, `companies` e `products`, com testes positivos e negativos no emulador.
4. Resolver a reserva de slug sem consulta ampla à coleção privada; validar consultas públicas, produtos de empresas inativas e índices.
5. Só então modelar carrinho/pedidos: dados do comprador e preços negociados exigirão acesso por participantes, estado de pedido protegido e validação confiável de totais.

**Estado:** auditoria documental concluída; todas as correções e validações de regras permanecem pendentes.

## Atualização de implementação local — 10/11/2026

O diagnóstico acima descreve o estado encontrado **antes** da preparação. Nesta etapa foram criados `firestore.rules`, `firebase.json`, `firestore.indexes.json`, `functions/` e [arquitetura-seguranca.md](arquitetura-seguranca.md). O frontend pode consultar `publicCompanies` e `publicProducts` com `VITE_PUBLIC_PROJECTIONS=true`; o cadastro pode usar a Function transacional com `VITE_SECURE_COMPANY_CREATE=true`. As chaves ficam desligadas por padrão para preservar o ambiente atual antes da migração.

**Implementado localmente:** projeções com lista explícita de campos, gatilhos de reconciliação, reserva atômica de slug no cadastro, regras de menor privilégio, rotina de migração com simulação/backup/relatório e testes preparados. **Testado:** build do Vite e testes unitários das projeções. **Pendente:** Emulator Suite, teste dos gatilhos e regras, revisão de dados legados, comparação com regras implantadas, backup externo, migração, deploy e ativação das chaves. Nenhuma permissão ou dado do ambiente real foi verificado ou alterado; a segurança de produção não pode ser declarada concluída.

## Validação local posterior — 10/11/2026

Com Temurin JDK 21 portátil e Firebase CLI 15.35.0 locais, Firestore Emulator v1.22.0, Auth e Functions iniciaram no projeto `demo-iparty-rules`. O `JAVA_HOME` global segue vazio e o Java 8 do sistema não foi removido. Resultados: 5/5 testes unitários, 6/6 suítes de Security Rules, 2/2 testes de Functions e build Vite passaram. Visitante e cliente foram impedidos de ler dados privados; proprietário leu e atualizou apenas dados próprios; outra empresa foi bloqueada; `role`, `ownerId`, `companyId` e coleções públicas resistiram às escritas indevidas testadas. Consultas públicas por cidade, UF, categoria e slug foram autorizadas com `isActive == true`.

Os testes de gatilhos confirmaram projeções sem CNPJ, email, notas, agenda ou `publicId`, remoção na desativação/exclusão, republicação e convergência após mudanças rápidas. A callable exigiu autenticação, ignorou UID/ownerId forjados, manteve idempotência de repetição e reservou slugs distintos para nomes iguais. No emulador, a migração simulou 3 mudanças, aplicou 3 e repetiu com 0 mudanças.

Falhas intermediárias de teste (asserção de mensagem localizada e fixture persistida entre execuções) foram corrigidas e reexecutadas com sucesso. `PERMISSION_DENIED` nos logs corresponde às negativas esperadas; houve avisos não fatais de consulta de metadados do Admin SDK e diferença entre Node 22 solicitado e Node 24 usado pelo emulador. Os limites e comandos estão em [arquitetura-seguranca.md](arquitetura-seguranca.md).

**Risco ainda aberto para produção:** regras implantadas desconhecidas, dados legados não auditados, índices reais não verificados, concorrência real não reproduzida integralmente, Functions ainda não publicadas, migração real não executada e chaves de ativação desligadas. Portanto, AS-01 a AS-07 não estão encerrados para o ambiente real. Nenhuma operação remota foi feita.
