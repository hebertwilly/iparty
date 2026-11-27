## Sprint 7 — andamento local, arquitetura Spark incompleta

Favoritos e avaliações foram adicionados localmente com identificação por empresa e cliente. As regras verificam autoria, papel, empresa ativa, nota inteira de 1 a 5 e comentário de até 500 caracteres. Avaliações são opiniões, não compras verificadas. O perfil exibe até 100 comentários; média e contagem usam agregação, e a lista de favoritos limita-se a 100 empresas. A busca faz uma agregação por empresa, com impacto potencial na cota.

O teste de regras sociais no emulador passou, incluindo autoria, nota inválida, campos extras e empresa inativa. No navegador desktop, favorito e avaliação foram criados, persistiram após recarga, a nota foi editada e os registros de teste removidos. Testes mobile e outros cenários permanecem pendentes. Passaram 17 testes unitários, integração de cadastro/login e teste de regras sociais; lint e build foram executados.

**Publicação não está pronta:** o cadastro empresarial e a sincronização das projeções ainda dependem de Functions. companies contém CNPJ e dados administrativos; products contém notas e agenda. Não abrir leitura integral dessas coleções sem migração e separação dos campos. Permanecem a arquitetura Spark, reserva segura de slugs, migração, testes completos e plano de corte gratuito. O timeout functions/deadline-exceeded anterior não foi resolvido. Regras sociais são locais e não foram publicadas; as regras atuais de produção ainda expõem documentos administrativos.

---

## Atualização efetiva — 16/11/2026

**Decisão registrada em 16/11/2026:** produção adiada pelo usuário, sem upgrade do Spark e sem mudanças remotas de regras, preset, dados ou Hosting. Geolocalização real autorizada e concluída no Chrome, com cidade/UF persistidas após recarga; coordenadas não registradas.

Esta seção prevalece sobre os registros históricos abaixo. Consulte [relatório final](relatorio-final-mvp.md) e [plano consolidado](plano-implantacao-mvp.md).

Home/perfil mantiveram identidade preta/dourada. Empresa inexistente/inativa, erro controlado e recuperação foram observados no Chrome. Adicionado retorno à exploração e feedback acessível de carregamento. Busca administrativa mobile e agenda persistida passaram. Páginas sob demanda reduziram maior JS de ~1.005,67 para 432,37 kB. Cloudinary Test real validou cinco uploads pelos services; seletor do navegador ainda bloqueado. Firebase real confirmado em iparty-2c098, Spark, São Paulo; regras atuais continuam expondo documentos administrativos. Produção depende de aprovação e do corte coordenado, sem deploy realizado.

---

# Revisão validada da Sprint 5 — 14/11/2026

O estado atual substitui as conclusões antigas de ausência de navegador ou regras locais. Home e perfil foram executados no Chrome com fixtures do emulador, comparados aos protótipos existentes e registrados em docs/evidencias.

- Confirmados: navegação pública por slug, filtros, pesquisa, A–Z/Z–A, paginação de 12, localização persistida, categorias, capa/logo, descrição e galeria. No desktop: três imagens por página, três páginas de últimos eventos; no mobile, uma por página.
- Corrigidos: cidade/UF ausentes do retorno público, tolerância a mídia legada/nula, preservação de Timestamp na projeção, cabeçalhos e ações mobile, rótulos de formulário e feedback de carregamento/erro.
- Publicação/desativação de produto foi conferida na interface e no perfil; regras e gatilhos passaram com Node 22. O Firebase real não foi confirmado: Console sem acesso ao projeto candidato e CLI não autenticada.
- Upload visual, todos os casos de perfil inexistente/inativo e ordenação por avaliação ainda não têm validação completa. Resultados e classificações em [relatorio-final-mvp.md](relatorio-final-mvp.md); ativação real em [plano-implantacao-mvp.md](plano-implantacao-mvp.md).


---

## Registro anterior (histórico)

# Sprint 5 — perfil público das empresas

> Continuidade em 11/11/2026: o perfil público agora permite adicionar produtos ao carrinho e acessar a revisão. A Home foi exposta em `/explorar` para visitantes sem login, preservando layout e filtros. O protótipo foi consultado como referência; a integração do Chrome permaneceu indisponível, então layout e cliques em desktop/mobile ainda exigem validação real. As consultas legadas continuam condicionadas às regras implantadas até o corte das projeções.

> Revisão de 11/11/2026: as seções datadas de 10/11 são registro histórico. A regra local foi corrigida para logo/capa no formato real de upload, e a galeria agora usa transações. O Firebase publicado segue sem validação: a integração do navegador falhou antes de acessar o Console. Build e testes locais devem ser lidos separadamente da situação de produção.

Nesta revisão passaram 5 testes unitários, 6 suítes de regras, 2 testes de Functions e o build. A inicialização das Functions precisou de `FUNCTIONS_DISCOVERY_TIMEOUT=60000` devido ao tempo de descoberta de 10 segundos nesta máquina. O lint geral ainda falha em arquivos fora da correção. A Sprint 6 foi registrada em [sprint-06.md](sprint-06.md).

## Implementado

- Rota pública `/empresas/:slug`, sem `AuthGuard`, com consulta por slug restrita a empresas ativas.
- Header existente, capa, logo, nome, avaliação disponível, categorias, descrição, acesso à galeria completa, carrossel de últimos eventos e listagem de produtos e serviços ativos. A pesquisa do header filtra os produtos mostrados nesta página.
- Cards da Home e empresas do carrossel principal abrem o perfil público quando existe slug.
- Produtos ativos são consultados com `getProductsByCompany(companyId, { activeOnly: true })`; a chamada administrativa sem essa opção mantém o comportamento anterior.
- Mídias aceitam o formato atual `{ url, publicId }` e URLs simples legadas.

## Ordem da galeria

O upload administrativo grava `createdAt` como string ISO. As imagens com data válida são exibidas da mais recente à mais antiga. Em empate, prevalece a última posição no array. Imagens antigas sem data válida ficam depois das datadas, em ordem inversa à posição no array, porque o fluxo administrativo adiciona novas imagens ao fim. Essa posição é apenas um fallback de inserção e não comprova a data real de imagens legadas.

O carrossel usa no máximo nove imagens: três por página no desktop e uma por página no mobile. O acesso à galeria completa mostra todas as imagens disponíveis.

## Pendências e limites

- À época da implementação do perfil, o repositório não continha arquivo de regras do Firestore; ainda é necessário validar as permissões reais antes de disponibilizar a rota em produção. No fluxo legado, as consultas públicas leem documentos administrativos no navegador. Embora a página só renderize campos públicos, o documento de empresa retornado pela consulta também contém CNPJ, contato e endereço completo. A separação em projeções públicas foi preparada posteriormente, mas ainda não foi ativada ou migrada em produção.
- Validar visualmente com empresas e produtos reais em larguras desktop e mobile, incluindo capas, logos, descrição longa e galerias com imagens legadas.
- Esta etapa não inclui carrinho, avaliações novas ou envio de mensagens.

## Correções da Home e navegação

- Referências visuais consultadas: `docs/prototypes/client-home.png.png` e `docs/prototypes/company-public-profile.png`. A Home mantém header preto com logo existente, pesquisa e ícones dourados, localização logo abaixo, destaque com indicadores, categorias em cápsulas horizontais e listagem compacta de três colunas no desktop. Os ícones de Buffet, Decoração e DJ usam os SVG existentes. Ordenação, filtros, busca e paginação foram preservados.
- Causa verificada no código: tanto `CompanyCard` como `FeaturedCompanies` só criavam um `Link` quando `company.slug` existia. Assim, documentos ativos sem slug eram exibidos sem navegação. Agora o card inteiro é o próprio link quando há slug real; o destaque também envolve toda a área visual em um link. Sem slug, o componente exibe um aviso e não produz URL inválida. O código de criação já grava slug e o de edição preenche slug ausente, mas documentos legados podem continuar sem ele até serem corrigidos na origem.
- A rota `/empresas/:slug` é pública, lê `slug` com `useParams` e usa `getActiveCompanyBySlug`, que consulta `companies` por slug e `isActive == true`. O perfil mantém estados de carregamento, erro e não encontrado e busca produtos ativos usando o ID do documento encontrado. O layout de capa, identidade, últimos eventos, produtos/serviços e galeria foi preservado.
- `npm.cmd run build` passou. O Vite confirmou a resolução dos imports; emitiu apenas aviso de bundle acima de 500 kB. O lint dos arquivos da Home e perfil passou após os ajustes. O lint do repositório completo ainda falha em arquivos de outras áreas.
- O navegador integrado estava indisponível (`The browser access host is unavailable`). Portanto, cliques reais, teclado, resultado da consulta ao Firestore, rota inexistente e comparação visual em desktop/mobile não foram testados em execução. Não houve alteração em dados reais do Firestore.

## Auditoria de segurança das consultas públicas — 10/11/2026

- Revisão estática registrada em [auditoria-seguranca.md](auditoria-seguranca.md). Foram analisados mapa do projeto, services, schemas, autenticação, Home e perfil público. Nenhum código, dado do Firestore ou regra de segurança foi alterado nesta auditoria.
- Não há arquivo de regras do Firestore no repositório, nem acesso às regras implantadas nesta etapa. As permissões efetivas de visitantes, clientes e empresas **continuam não verificadas**.
- A Home recebe documentos completos de `companies`; o perfil e os produtos públicos reduzem campos apenas depois de receber documentos completos no navegador. Se a leitura for permitida pelas regras, campos privados desses documentos podem ser obtidos por quem faz a consulta. A separação de documentos públicos e privados segue pendente.
- A proteção de escrita por proprietário, papel e campo não foi comprovada. Permanecem pendentes regras versionadas e testes de leitura, criação, atualização e exclusão com contas de cada perfil.
- A verificação de unicidade do slug consulta `companies` sem filtro de publicação; resolver esse fluxo sem ampliar o acesso público à coleção privada é uma pendência.
- Antes do carrinho: confirmar e testar as regras implantadas, separar dados públicos/privados de empresas e produtos, proteger escritas e papéis, e validar as consultas públicas e a reserva de slug. Nenhum desses pontos foi declarado corrigido.

## Preparação da arquitetura segura — 10/11/2026

- Arquitetura e sequência de ativação em [arquitetura-seguranca.md](arquitetura-seguranca.md). Foram preparados localmente `firestore.rules`, índices, configuração do emulador, Functions de projeção, criação transacional de empresa/slug e migração com modo de simulação, backup e relatório.
- A Home e o perfil podem usar `publicCompanies` e `publicProducts` quando `VITE_PUBLIC_PROJECTIONS=true`. O cadastro usa a Function quando `VITE_SECURE_COMPANY_CREATE=true`. Sem essas chaves, os fluxos legados seguem ativos até o corte coordenado.
- Executados: `npm.cmd run build` com sucesso e cinco testes unitários de projeção com sucesso. A tentativa de testes de Security Rules falhou antes de avaliar regras (`ECONNREFUSED 127.0.0.1:8080`), porque o emulador não estava em execução. Testes de regras e gatilhos no Emulator Suite continuam pendentes por ausência de JDK compatível e Firebase CLI local.
- Pendentes: validar regras com emulador e regras implantadas, testar fluxos completos, corrigir dados legados, aprovar faturamento/infraestrutura se necessário, fazer backup externo, migrar projeções, publicar Functions/regras/índices e ativar as chaves. Nenhuma dessas etapas foi executada no Firebase real.

## Validação dos emuladores — 10/11/2026

- Ambiente: Java 8 do sistema e `JAVA_HOME` vazio; Temurin JDK 21.0.13+9 portátil e Firebase CLI 15.35.0 instalados apenas em `.tools`. Firestore Emulator v1.22.0, Auth e Functions iniciados com `--project demo-iparty-rules`; nenhuma conexão operacional com dados reais.
- Passaram: 5 testes unitários das projeções, 6 suítes de Security Rules, 2 testes de Functions e `npm.cmd run build`. As regras cobriram visitante, cliente, proprietário, outra empresa, cadastro, leituras/escritas negadas, proteção de identificadores e filtros públicos. As Functions cobriram reserva atômica de slug, publicação, remoção, republicação, exclusão e mudanças rápidas.
- Migração **somente no emulador**: simulação com 3 mudanças previstas, aplicação com 3 e repetição idempotente com 0. Backups e relatórios locais foram gravados em `backups/`, ignorado pelo Git.
- Falhas intermediárias corrigidas: asserção que esperava erro em inglês no teste callable e fixture persistida entre execuções de regras. Os testes foram reexecutados e passaram. `PERMISSION_DENIED` para ações proibidas era esperado; avisos de metadados do Admin SDK não foram fatais.
- Pendentes para ativação: comparar regras com as implantadas, testar dados legados e índices reais, validar Functions com Node 22 (emulador usou Node 24), fazer backup externo, obter aprovações de infraestrutura/faturamento/publicação, planejar corte e executar migração real somente após autorização. A segurança de produção continua **não verificada**.

## Navegação pública a partir da Landing Page — 27/11/2026

A [melhoria complementar da Sprint 01](sprint-01.md#melhoria-complementar-da-landing-page--27112026) tornou a exploração sem cadastro a ação principal da página inicial. O cabeçalho, o hero, a seção de categorias e o rodapé encaminham o visitante para a rota pública existente `/explorar` (RF-28). O retorno usa o logotipo que já aponta para `/`.

O ajuste foi feito na Landing Page. Os arquivos, o roteiro e os resultados da validação ficam no registro da Sprint 01. O vínculo entre as duas sprints documenta o percurso do visitante para o Capítulo 4.

A [recuperação visual do cabeçalho na Sprint 01](sprint-01.md#recuperação-da-identidade-visual-do-cabeçalho-e-do-hero--27112026) manteve “Explorar empresas” apontando para `/explorar`, tanto na barra de desktop quanto no menu móvel.
