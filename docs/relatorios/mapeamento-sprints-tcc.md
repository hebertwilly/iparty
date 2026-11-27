# Mapeamento das sprints do IParty para a monografia

## 1. Quadro consolidado das sprints

O levantamento utiliza a documentação existente do projeto. A numeração segue os registros das sprints executadas. As datas indicadas na seção cronológica correspondem a revisões, correções ou validações registradas. Os documentos das Sprints 01 a 04 não informam datas de início e término suficientes para datá-las individualmente.

A situação foi atribuída ao escopo de cada sprint, cruzando o relato de implementação com evidências posteriores. **Concluída** indica que a entrega principal teve implementação e validação documentadas dentro do escopo indicado. **Parcialmente concluída** indica que parte da entrega tem evidência, com lacunas de implementação ou validação ainda relevantes. **Em andamento** corresponde à sprint com entregas registradas e validações ainda abertas no seu próprio escopo.

| Sprint | Planejamento e entrega efetiva | Evidência decisiva | Situação documental |
|---|---|---|---|
| **01 — Estrutura Inicial e Landing Page** | Estrutura React/Vite, página institucional e navegação pública inicial. | Interface funcional descrita na Sprint 01 e landing exercitada na jornada posterior de navegador. | **Concluída** no escopo inicial. |
| **02 — Autenticação e Cadastro de Usuários** | Cadastro de cliente e empresa, login, logout, sessão e consulta de endereço por CEP. | Cadastro, perfil e autenticação exercitados localmente nas integrações e na jornada de navegador registrada. | **Concluída** no escopo básico. Recuperação de senha e retomada de falhas são evoluções posteriores. |
| **03 — Segurança e Estrutura de Domínio** | Contexto e guarda de rotas, separação entre identidade e perfil, Zod, tratamento de erros e base da área empresarial. | Validações posteriores exercitaram perfis e escritas proibidas. A proteção atual do catálogo foi concluída em correção complementar. | **Concluída** no escopo de base. |
| **04 — Gestão Empresarial e Catálogo** | Perfil, mídia, galeria, slug, produtos e serviços, agenda administrativa e indicadores. | CRUD e persistência exercitados. Os registros ainda distinguem upload pelo serviço de upload pelo formulário e apontam lacunas na validação dos indicadores. | **Parcialmente concluída**. |
| **05 — Perfil Público das Empresas** | Perfil por slug, portfólio, catálogo público e evolução da Home com busca, filtros e localização. | A navegação pública foi exercitada. A ordenação com avaliações foi tratada na retomada da Sprint 07. Parte da regressão visual de borda permanece aberta. | **Parcialmente concluída**. |
| **06 — Carrinho e Contato por WhatsApp** | Seleção no perfil empresarial, carrinho local por empresa, revisão de disponibilidade e preço, mensagem e redirecionamento. | Testes de carrinho, jornada com duas empresas e validação posterior da autenticação para concluir o orçamento. | **Concluída** até o redirecionamento pela aplicação, no escopo documentado. |
| **07 — Sistema de Avaliações** | Avaliações, contagem e média, com favoritos incluídos na execução. | Regras no emulador e jornadas com dados sintéticos no Chrome em desktop e viewport móvel. | **Concluída no escopo local validado**. |

A **Sprint 8 — Solicitação de Orçamentos** consta no backlog histórico como previsão de solicitações persistidas, histórico, painel e métricas de conversão. A documentação consultada não registra sua execução como sprint numerada. O contato manual por WhatsApp pertence à Sprint 06. [Backlog](../backlog.md) · [Levantamento de pendências](pendencias-desenvolvimento-tcc.md)

## 2. Descrição das sprints

### Sprint 01 — Estrutura Inicial e Landing Page

- **Objetivo e planejamento.** Estabelecer a estrutura inicial do projeto e apresentar o IParty em uma página pública. O backlog previa configuração React/Vite, página institucional e navegação.
- **Implementação e atividades.** Criação da landing, componentes visuais iniciais e rotas públicas com acesso aos cadastros. O cadastro funcional ficou para a Sprint 02. A navegação para o marketplace público foi ampliada nas Sprints 05 e 06.
- **Requisitos relacionados.** RNF-01 como base tecnológica. A landing antecede as jornadas de RF-01 a RF-03 e a exploração de RF-28, que foram tratadas em outras sprints. A matriz vigente não reserva um RF exclusivo para a página institucional.
- **Evidência e situação.** A Sprint 01 registra a interface funcional. A jornada posterior de navegador iniciou na landing e seguiu pela exploração. **Concluída** no escopo inicial. Não foi identificada pendência específica da landing que impeça esse encerramento. [Sprint 01](../sprint-01.md) · [Correção do carrinho](../sprint-correcao-autenticacao-finalizacao-carrinho.md)

### Sprint 02 — Autenticação e Cadastro de Usuários

- **Objetivo e planejamento.** Implementar cadastro e autenticação de cliente e empresa com Firebase Authentication e Cloud Firestore, incluindo logout, persistência de sessão e ViaCEP.
- **Implementação e atividades.** Criação dos serviços de autenticação e perfis, telas de cadastro, login, integração de CEP para o formulário empresarial e atualização das rotas.
- **Requisitos relacionados.** RF-01 a RF-04 e RNF-02, RNF-03 e RNF-05. ViaCEP auxilia o cadastro empresarial de RF-02 e a edição de perfil que foi ampliada depois em RF-05.
- **Evidência e situação.** A documentação posterior registra cadastro, leitura de perfil, login, logout e sessão após recarga em cenários locais. **Concluída** no fluxo básico. A jornada completa de recuperação de senha e o cenário de falha entre criar a conta e gravar o perfil de cliente ainda pedem evidência reproduzível. O RF-31 foi incluído posteriormente. [Sprint 02](../sprint-02.md) · [Relatório final do MVP](../relatorio-final-mvp.md) · [Levantamento de pendências](pendencias-desenvolvimento-tcc.md)

### Sprint 03 — Segurança e Estrutura de Domínio

- **Objetivo e planejamento.** Separar identidade de perfil, restringir rotas por papel, validar formulários, tratar erros e estabelecer a base administrativa da empresa.
- **Implementação e atividades.** Refatoração do AuthContext, criação do AuthGuard, schemas Zod, tratamento de erros e hook de empresa. Foram incorporadas múltiplas categorias, edição inicial de perfil e painel com resumo, completude e atalhos. A sprint também registra uma versão inicial das regras Firestore.
- **Requisitos relacionados.** RF-01 a RF-04 na organização da autenticação, RF-05 a RF-07 e RF-21 na base empresarial, RNF-07, RNF-08, RNF-12 e RNF-13. Esse trabalho preparou controles retomados no RF-34.
- **Evidência e situação.** As regressões posteriores cobriram autenticação, restrições entre perfis e negação de escritas indevidas. **Concluída** no escopo de base. As regras reproduzidas no documento da Sprint 03 são históricas e antecedem a separação público/privado e os testes da correção Spark. [Sprint 03](../sprint-03.md) · [Correção do carrinho](../sprint-correcao-autenticacao-finalizacao-carrinho.md) · [Correção Spark](../sprint-correcao-seguranca-firestore.md)

### Sprint 04 — Gestão Empresarial e Catálogo

- **Objetivo e planejamento.** Consolidar a área autenticada de empresa com edição de perfil, logo, capa, galeria, slug, gestão de produtos e serviços e indicadores.
- **Implementação e atividades.** Formulários empresariais e de produtos, integração de mídia com Cloudinary, persistência de referências no Firestore, busca e mudanças de status, exclusão e agenda de datas indisponíveis. O painel recebeu indicadores e uma estrutura para métricas futuras. No ajuste complementar de finalização do MVP, os três cartões sem coleta foram retirados. A regra original de slug com sufixos foi substituída posteriormente pelo formato derivado do UID para novos cadastros.
- **Requisitos relacionados.** RF-05 a RF-25. RNF-06 a RNF-13 no escopo de interface, validação, mídia e integridade.
- **Evidência e situação.** O relatório registra busca administrativa, persistência de agenda e confirmações de exclusão. Há evidência de contagem de produtos e fotos após remoção, de upload pelos serviços em Cloudinary Test e de integração pelo mock na bateria posterior. **Parcialmente concluída**. Ainda falta validação completa de seleção e envio pelos formulários, de bordas da agenda e de parte da apresentação dos indicadores. Datas indisponíveis continuam administrativas. A retirada de uma foto desvincula sua referência. Métricas de visualizações, cliques e solicitações foram previstas, com coleta sem evidência de entrega. [Sprint 04](../sprint-04.md) · [Sprint 06](../sprint-06.md) · [Relatório final do MVP](../relatorio-final-mvp.md) · [Levantamento de pendências](pendencias-desenvolvimento-tcc.md)

### Sprint 05 — Perfil Público das Empresas

- **Objetivo e planejamento.** Expor perfil por slug, capa, logo, descrição, categorias, portfólio e produtos. O backlog histórico também previa WhatsApp e registro de visualizações e cliques.
- **Implementação e atividades.** Perfil público com galeria e catálogo ativo, Home pública com busca, filtros, ordenação e paginação. O registro de 11/11 associa a exposição de exploração pública e a adição de itens à continuidade com a Sprint 06. Localização manual e geolocalização foram consolidadas em revisões posteriores. A inspeção registrada em 10/11 motivou a separação de dados do catálogo.
- **Requisitos relacionados.** RF-28, RF-29, RF-32 e RF-33. Reutiliza RF-10 e RF-13, cruza RF-17, RF-18 e RF-26 e motivou a proteção definida em RF-34. RNF-06 na interface e RNF-12 e RNF-13 na evolução do acesso aos dados.
- **Evidência e situação.** Os registros de 14/11 e 16/11 descrevem navegação no Chrome, perfis ativos ou indisponíveis, recuperação de erro e geolocalização com consentimento e persistência após recarga. O registro de implantação posteriormente documentou catálogo público no Hosting. **Parcialmente concluída**. A retomada da Sprint 07 cobre a ordenação com avaliações. Permanecem regressões visuais de borda. Visualizações e cliques constam do planejamento histórico e permanecem sem coleta documentada no MVP. [Sprint 05](../sprint-05.md) · [Sprint 07](../sprint-07.md#retomada-de-27112026) · [Backlog](../backlog.md) · [Correção Spark](../sprint-correcao-seguranca-firestore.md)

### Sprint 06 — Carrinho e Contato por WhatsApp

- **Objetivo e planejamento.** O backlog previa uma página individual de produtos e serviços com informações comerciais e solicitação via WhatsApp. A entrega efetiva concentrou seleção e orçamento no perfil da empresa e no carrinho.
- **Implementação e atividades.** Carrinho público com IDs e quantidades persistidos, grupos por empresa e revalidação de disponibilidade e preço. Geração de uma mensagem por empresa e abertura manual. Em 24/11, uma correção complementar passou a exigir sessão com perfil cliente para abrir o WhatsApp pelo carrinho, preservando seleção e retorno à revisão após login ou cadastro.
- **Requisitos relacionados.** RF-26, RF-27 e RF-30. A correção envolve RF-01, RF-03 e RF-31 e mantém a navegação de RF-28 e RF-29. RNF-06, RNF-07 e RNF-13 nas jornadas responsivas, na validação da seleção e na conferência dos vínculos.
- **Evidência e situação.** Os registros descrevem duas empresas, persistência após recarga, remoção de itens e bloqueio de produtos indisponíveis. A correção registra navegador desktop e viewport móvel com URLs do WhatsApp interceptadas. O registro de publicação confirma o carrinho e o encaminhamento de um visitante para autenticação. **Concluída** até o redirecionamento da aplicação no escopo validado. Dispositivo físico e abertura no aplicativo nativo permanecem sem evidência equivalente. Envio automático, pedido persistido e reserva automática ficam fora do MVP documentado. [Sprint 06](../sprint-06.md) · [Correção do carrinho](../sprint-correcao-autenticacao-finalizacao-carrinho.md) · [Correção Spark](../sprint-correcao-seguranca-firestore.md)

### Sprint 07 — Sistema de Avaliações

- **Objetivo e planejamento.** Permitir cadastrar e exibir avaliações e apresentar média e quantidade. Favoritos foram incorporados no desenvolvimento.
- **Implementação e atividades.** Identificação por cliente e empresa, controles de autoria, empresa ativa, nota inteira de 1 a 5 e limite do comentário. Listagem, média e contagem integram o perfil, o painel e a exploração conforme o fluxo. As avaliações são apresentadas como opiniões.
- **Requisitos relacionados.** RF-24 no painel, RF-28 na ordenação e RF-34 na autoria e no acesso. RNF-06, RNF-07, RNF-12 e RNF-13. A matriz vigente não atribui um RF próprio às operações sociais de criação de avaliações e favoritos.
- **Evidência e situação.** Na retomada de 27/11, os testes com duas contas cliente verificaram persistência e isolamento de favoritos, autoria, criação, edição e exclusão de avaliações, limites de entrada, média e contagem no perfil e no painel, ordenação e recuperação de falha de agregação. **Concluída no escopo local validado**, em desktop e viewport móvel. O registro anterior em produção abrange somente o cenário vazio, com HTTP 200 e média nula. Aparelho físico e validação após futura publicação permanecem abertos. [Sprint 07](../sprint-07.md#retomada-de-27112026) · [Correção do índice](../sprint-correcao-seguranca-firestore.md#correção-do-índice-de-avaliações) · [Levantamento de pendências](pendencias-desenvolvimento-tcc.md)

## 3. Correspondência com os requisitos vigentes

| Requisitos | Distribuição e evolução |
|---|---|
| **RF-01 a RF-04** | A Sprint 01 fornece a entrada pública. A Sprint 02 entrega cadastro e autenticação. A Sprint 03 organiza sessão, papéis e validação. A correção da Sprint 06 acrescenta retorno ao carrinho a RF-01 e RF-03. |
| **RF-05 a RF-10** | A Sprint 03 inicia perfil e categorias. A Sprint 04 amplia edição, contato, mídia e slug. A Sprint 05 consome o slug no perfil público. A correção Spark atualiza a geração e a integridade do slug. |
| **RF-11 a RF-20** | A Sprint 04 concentra galeria, mídia de produtos, CRUD e agenda. A Sprint 05 disponibiliza a exibição pública e reutiliza o estado de publicação. A Sprint 06 depende desse estado para revalidar itens. |
| **RF-21 a RF-25** | O painel começa na Sprint 03, amplia os indicadores na Sprint 04 e recebe a evolução social da Sprint 07. Os indicadores de produto e galeria foram conferidos em revisões posteriores. Para RF-24, a retomada da Sprint 07 comprovou média e contagem com avaliações sintéticas e distinguiu o caso vazio. |
| **RF-26 e RF-27** | O backlog da Sprint 05 prevê contato e o plano original da Sprint 06 prevê orçamento em página de produto. A Sprint 06 efetiva entrega esse fluxo pelo carrinho. A correção de autenticação acrescenta a exigência de perfil cliente na confirmação. |
| **RF-28 a RF-34** | A revisão de escopo os formaliza como requisitos complementares. RF-28 e RF-29 se materializam no catálogo público das Sprints 05 e 06. RF-30 pertence à Sprint 06 e à sua correção. RF-31 retoma a autenticação. RF-32 e RF-33 acompanham a exploração. RF-34 atravessa as Sprints 03, 05 e 07 e se concretiza no modelo da correção Spark. |
| **RNF-01 a RNF-05** | React e estilos da aplicação sustentam a interface a partir da fase inicial. Authentication, Firestore e BaaS estruturam a Sprint 02 e permanecem na arquitetura Spark. |
| **RNF-06** | Responsividade atravessa landing, gestão empresarial, catálogo, checkout e seção social. A documentação distingue layout em viewport móvel de teste em dispositivo físico. |
| **RNF-07, RNF-08, RNF-12 e RNF-13** | Validação e integridade começam na Sprint 03, estendem-se aos formulários e relacionamentos da Sprint 04 e aos fluxos de carrinho e avaliações das Sprints 06 e 07. A correção Spark reforça as restrições de campos, propriedade e separação de documentos. Persistem lacunas de validação de domínio e recuperação parcial do cadastro. |
| **RNF-09 a RNF-11** | Cloudinary e slug integram a Sprint 04 e são usados nas páginas públicas da Sprint 05. A separação dos documentos e a geração atual de slug foram registradas na correção Spark. |
| **RNF-14** | O uso de serviços gerenciados está documentado. Capacidade sob carga e consumo de cota com volume representativo permanecem sem evidência suficiente. |

[Requisitos funcionais](../requisitos-funcionais.md) · [Requisitos não funcionais](../requisitos-nao-funcionais) · [Arquitetura](../arquitetura.md) · [Modelagem](../modelagem-banco.md)

**Divergências documentais a preservar na redação.**

- RF09, RF10, RF16 e RF23 aparecem sem hífen em partes do registro de correção, que os vincula explicitamente a **RF-09, RF-10, RF-16 e RF-23**. Os significados são upload da capa, slug único, exclusão de produtos e indicadores da galeria. São referências de regressão ou de dependência da correção, com alvo principal em RF-30.
- RF-34 conserva a palavra “projeções” na matriz. O objetivo funcional vigente é impedir a exposição de campos privados. A solução final usa documentos raiz de catálogo e subcoleções privadas. A proposta com coleções de cópias sincronizadas pertence ao histórico.
- O backlog identifica a Sprint 06 pelo plano de página individual. O documento de execução a identifica pelo carrinho e contato via WhatsApp. Os cabeçalhos sobre a Sprint 07 reproduzidos nas Sprints 05 e 06 são retrospectivas. A numeração original permanece intacta.
- O arquivo de requisitos não funcionais existente é **requisitos-nao-funcionais**, sem extensão. A referência documental utiliza o nome do arquivo disponível.

[Correção do carrinho](../sprint-correcao-autenticacao-finalizacao-carrinho.md) · [Matriz funcional](../requisitos-funcionais.md) · [Backlog](../backlog.md) · [Correção Spark](../sprint-correcao-seguranca-firestore.md)

## 4. Síntese cronológica das mudanças no planejamento

| Período ou marco documentado | Mudança e registro |
|---|---|
| **Sprints 01 a 04** | A base React/Vite evoluiu para Firebase Authentication e Firestore, controle por perfil, Zod e gestão empresarial com Cloudinary. O catálogo administrativo precedeu a exploração pública. [Sprint 01](../sprint-01.md) · [Sprint 02](../sprint-02.md) · [Sprint 03](../sprint-03.md) · [Sprint 04](../sprint-04.md) |
| **10 a 11/11/2026** | A abertura de perfis públicos evidenciou a necessidade de separar campos administrativos. Foram preparados controles e uma proposta de projeções com Functions. A continuidade já registra exploração pública e seleção de produtos no perfil, conduzindo ao carrinho. [Sprint 05](../sprint-05.md) · [Sprint 06](../sprint-06.md) |
| **14 e 16/11/2026** | A revisão de escopo consolidou RF-28 a RF-34 e confirmou a Sprint 06 como carrinho. Os registros de navegador avançaram em perfil, histórico de erros, busca administrativa, agenda, carrinho e geolocalização. O teste de Cloudinary pelos serviços coexistiu com a pendência de upload pelo formulário. A publicação em produção ainda estava adiada naquela data. [Requisitos](../requisitos-funcionais.md) · [Backlog](../backlog.md) · [Relatório final do MVP](../relatorio-final-mvp.md) |
| **24/11/2026** | A correção complementar passou a exigir cliente autenticado para prosseguir ao WhatsApp pelo carrinho. Sessão, persistência, retorno fixo e nova confirmação foram exercitados localmente. [Correção do carrinho](../sprint-correcao-autenticacao-finalizacao-carrinho.md) |
| **Correção Spark e publicação de 26/11/2026** | A proposta dependente de Functions e Blaze foi substituída por acesso direto ao Firestore, transação de cadastro e separação público/privado. A sprint complementar registra migração conferida, publicação das regras e do frontend e validação pública. A falha da consulta agregada motivou o índice de avaliações. O registro posterior indica 11 índices prontos e agregação HTTP 200 no caso vazio. [Plano histórico de projeções](../historico/plano-implantacao-projecoes.md) · [Correção Spark](../sprint-correcao-seguranca-firestore.md) |
| **Retomada da Sprint 07 em 27/11/2026** | Correção da ordenação e da mensagem de erro da média, tratamento independente de falhas no perfil e no painel e melhoria da lista de favoritos para empresas indisponíveis. A intervenção pertence à Sprint 07 e mantém a numeração existente. [Retomada da Sprint 07](../sprint-07.md#retomada-de-27112026) |
| **27/11/2026** | A preparação do repositório público preservou o acervo original local, adotou configuração fictícia para reprodução e fixou o uso de emuladores e mock nos testes correspondentes. O registro menciona instalação limpa, lint, build e 18 testes aprovados. [Correção Spark](../sprint-correcao-seguranca-firestore.md#preparação-do-versionamento--27112026) |

A autenticação do carrinho, a mudança para Spark, a migração, a publicação, o índice adicional e a preparação do versionamento são **atividades complementares**. Seus registros dão rastreabilidade ao desenvolvimento sem alterar a numeração das sprints.

## 5. Pendências e estado atual

| Pendência documentada | Vínculo |
|---|---|
| Evidência ponta a ponta de seleção, envio, persistência e visualização de mídia pelo formulário atual. Os testes de serviço e de mock cobrem outra parte do fluxo. | Sprint 04, RF-08, RF-09, RF-11, RF-14 e RF-19. |
| Validar bordas de agenda, distinguir dados vazios de erros de carregamento no painel e conferir exibição dos indicadores ainda sem cobertura suficiente. | Sprint 04, RF-20, RF-21, RF-24 e RF-25. |
| Verificar recuperação completa de senha, retomada de cadastro interrompido e publicação inicial do contato comercial. | Sprints 02 e 04 e correção do carrinho, RF-01, RF-07, RF-30 e RF-31. |
| Repetir o fluxo social em aparelho físico e, quando houver autorização para publicação, conferir a versão publicada. A média, a contagem, a ordenação e a regressão social já têm evidências no navegador local. | Sprint 07, RF-24, RF-28 e RNF-06. |
| Ampliar evidências de usabilidade em dispositivo físico, teclado e foco, além de cenários de erro de localização, armazenamento e transição ao WhatsApp. | Sprints 05 a 07, RF-26 a RF-33 e RNF-06. |
| Documentar resultados de consultas sob volume representativo e limites da validação de entradas e integridade. | Correção Spark, RF-28, RF-34 e RNF-12 a RNF-14. |

O relatório de 16/11, a correção de 24/11 e as baterias Spark descrevem momentos e conjuntos diferentes. A correção Spark registra **20 testes** no roteiro com migração/backup emulado e **18 testes** na reprodução limpa posterior, sem a execução de migração nessa reprodução. Os totais devem permanecer vinculados à respectiva bateria. Os registros de navegador local, emulador, mock de upload, Cloudinary Test e ambiente publicado devem ser identificados pelo ambiente em que ocorreu cada verificação. [Relatório final do MVP](../relatorio-final-mvp.md) · [Correção do carrinho](../sprint-correcao-autenticacao-finalizacao-carrinho.md) · [Correção Spark](../sprint-correcao-seguranca-firestore.md) · [Levantamento de pendências](pendencias-desenvolvimento-tcc.md)

## 6. Quadro sugerido para a monografia

| Sprint | Objetivo | Principais funcionalidades previstas | Situação atual |
|---|---|---|---|
| **01 — Estrutura inicial** | Estabelecer a aplicação e sua entrada pública. | Configuração React/Vite, landing page e navegação inicial. | **Concluída**. |
| **02 — Autenticação e cadastro** | Identificar e cadastrar clientes e empresas. | Cadastro, login, logout, sessão e preenchimento por CEP. | **Concluída** no fluxo básico. |
| **03 — Segurança e domínio** | Estruturar acesso por perfil, validação e gestão inicial. | Contexto e guarda de rotas, schemas, erros, perfil e painel inicial. | **Concluída** no escopo de base. |
| **04 — Gestão empresarial e catálogo** | Disponibilizar a manutenção do perfil e do catálogo. | Perfil, mídia, galeria, slug, produtos, agenda e indicadores. | **Parcialmente concluída**. |
| **05 — Perfil público da empresa** | Permitir a descoberta e a consulta pública de empresas. | Perfil por slug, portfólio, produtos e exploração com filtros. | **Parcialmente concluída**. |
| **06 — Carrinho e WhatsApp** | Preparar a solicitação de orçamento por empresa. | Seleção de itens, revisão, revalidação, mensagem e contato por WhatsApp. | **Concluída** até o redirecionamento no escopo validado. |
| **07 — Sistema de avaliações** | Permitir a participação dos clientes e apresentar avaliações. | Avaliações, média e contagem. Favoritos foram incorporados na execução. | **Concluída no escopo local validado**. |

A redação do quadro pode apresentar a Sprint 06 pelo escopo efetivamente executado e registrar em texto que a página individual de produto fazia parte do planejamento inicial. Favoritos podem ser citados como ampliação registrada da Sprint 07. A Sprint 8 permanece como previsão do backlog.

## 7. Referências documentais

- **Registros numerados** — [Sprint 01](../sprint-01.md), [Sprint 02](../sprint-02.md), [Sprint 03](../sprint-03.md), [Sprint 04](../sprint-04.md), [Sprint 05](../sprint-05.md), [Sprint 06](../sprint-06.md) e [Sprint 07](../sprint-07.md).
- **Escopo e rastreabilidade** — [Backlog](../backlog.md), [Requisitos funcionais](../requisitos-funcionais.md) e [Requisitos não funcionais](../requisitos-nao-funcionais).
- **Correções e transição arquitetural** — [Autenticação na finalização do carrinho](../sprint-correcao-autenticacao-finalizacao-carrinho.md), [Correção Spark](../sprint-correcao-seguranca-firestore.md), [Plano histórico de projeções](../historico/plano-implantacao-projecoes.md), [Arquitetura](../arquitetura.md) e [Modelagem do banco](../modelagem-banco.md).
- **Validação e síntese técnica já existente** — [Relatório final do MVP](../relatorio-final-mvp.md), [Validação local](../validacao-local.md), [Arquitetura e segurança](arquitetura-seguranca-tcc.md) e [Pendências do desenvolvimento](pendencias-desenvolvimento-tcc.md).
