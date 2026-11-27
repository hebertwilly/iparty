# Sprint de Correção — Autenticação na Finalização do Carrinho

**Data da implementação e da validação local:** 24/11/2026
**Referência:** [Sprint 6 — carrinho e contato por WhatsApp](sprint-06.md).

## Contexto e justificativa

A Sprint 6 disponibilizou a exploração do marketplace, a seleção de itens de diferentes empresas e a abertura do WhatsApp com uma mensagem de orçamento preenchida. O visitante podia realizar todas essas etapas sem autenticação. A correção introduziu o perfil de cliente como condição para prosseguir ao WhatsApp pelo carrinho, mantendo o acesso público ao catálogo e a possibilidade de preparar a seleção antes de criar uma conta.

## Objetivo

Exigir uma sessão autenticada de cliente na confirmação da solicitação de orçamento. A seleção deve sobreviver à passagem pelo login ou cadastro e ficar disponível para revisão antes da abertura manual do WhatsApp.

## Comportamento anterior e implementado

| Etapa | Antes da correção | Após a correção |
| --- | --- | --- |
| Navegação e seleção | Landing Page, busca, filtros, perfis, galerias, catálogo e carrinho acessíveis ao visitante. | As mesmas etapas continuam públicas. O visitante pode alterar quantidades e remover itens no carrinho. |
| Solicitação | Um visitante podia abrir o WhatsApp de um grupo com itens publicados e contato válido. | Um visitante recebe orientação para entrar ou cadastrar-se como cliente. Uma conta empresarial recebe a orientação de sair da conta atual e entrar como cliente. |
| Retorno da autenticação | O cliente seguia ao painel pelas telas de login e cadastro. | Quando a autenticação começou no carrinho, o cliente retorna a `/carrinho` com a seleção preservada. A abertura exige nova confirmação na empresa escolhida. O login de empresa segue para o painel empresarial. |
| Mensagem | O carrinho preparava um texto por empresa, com envio manual no WhatsApp. | A geração por empresa e o envio manual foram preservados. |

## Requisitos funcionais e rastreabilidade

A tabela segue a identificação e a redação da [matriz de requisitos do repositório](requisitos-funcionais.md). Os códigos RF09, RF10, RF16 e RF23 correspondem a RF-09, RF-10, RF-16 e RF-23 nessa matriz.

| Requisito | Relação com a correção |
| --- | --- |
| **RF-30 — Carrinho local por empresa** | Alterado diretamente. O carrinho continua público e editável. A abertura do WhatsApp exige sessão de cliente, revalidação dos itens e confirmação explícita. |
| **RF-01 e RF-03 — Cadastro de clientes e autenticação Firebase** | Os fluxos existentes passaram a aceitar o retorno ao carrinho quando iniciados por ele. |
| **RF-26 e RF-27 — Contato via WhatsApp e geração de mensagem** | O RF-26 passa a exigir perfil de cliente no carrinho. O RF-27 preserva a geração de uma mensagem por empresa, com os itens selecionados. |
| **RF-28 e RF-29 — Exploração e perfil públicos** | A navegação, os filtros e o acesso ao perfil continuam disponíveis antes do login. |
| **RF-31 — Recuperação de senha** | O link de volta ao login preserva a intenção de retornar ao carrinho. |
| **RF-09 — Upload da imagem de capa** | O upload de capa fica fora do escopo da correção. A jornada automatizada de serviços exercitou o upload com o simulador local. |
| **RF-10 — Geração de slug único** | O slug existente identifica o perfil no link da empresa. A correção reutiliza o slug. Os testes unitários e de integração contemplaram regressão de colisões e de cadastro concorrente. |
| **RF-16 — Exclusão de produtos e serviços** | A exclusão administrativa fica fora do escopo da correção. A revalidação do carrinho trata itens removidos como indisponíveis. Os testes de carrinho e de serviços verificaram essa relação. |
| **RF-23 — Indicadores da galeria** | O cálculo e a apresentação dos indicadores ficam fora do escopo da correção. A regressão verificou o acesso ao painel e à galeria pública. A contagem histórica pertence à Sprint 6. |

## Regras de negócio e implementação

- O [AuthContext](../src/contexts/AuthContext.jsx) expõe a identidade Firebase, o perfil carregado e o estado da sessão pelo [useAuth](../src/hooks/useAuth.js). A ação aguarda o carregamento e exige o papel `client` com UID correspondente ao usuário atual do Firebase. O perfil `company` continua sujeito às rotas administrativas existentes.
- O parâmetro `retorno=carrinho` indica uma rota interna fixa. Login, cadastro de cliente e recuperação de senha propagam essa intenção nos links pertinentes. O cadastro utiliza os serviços existentes para criar a conta e o perfil e atualizar a sessão. A opção **Voltar ao carrinho** permite cancelar a autenticação.
- O [CartProvider](../src/contexts/CartProvider.jsx) permanece montado acima das rotas. Ele mantém a seleção em memória durante a navegação e salva `companyId`, `productId` e `quantity` no `localStorage`. A restauração sanitiza os dados e elimina linhas duplicadas pelo par empresa/produto. O carrinho mantém os limites existentes de 100 linhas e 99 unidades por linha e consulta novamente nomes, preços e contatos.
- O [serviço de carrinho](../src/services/cart/cartService.js) resolve os itens publicados por empresa. Depois da confirmação, a página revalida o grupo escolhido e verifica novamente o UID e a validade da tentativa antes do redirecionamento. Produto indisponível, mudança de título ou preço e contato inválido impedem a abertura imediata.
- O [utilitário de carrinho](../src/utils/cart.js) normaliza o número comercial e monta o endereço `wa.me` com texto codificado. A mensagem cita somente os itens e as quantidades da empresa selecionada, inclui o link do perfil e pede informações sobre disponibilidade e valores. A ação se encerra no redirecionamento. O cliente revisa e envia o texto no WhatsApp.

### Arquivos da implementação

| Arquivo | Alteração |
| --- | --- |
| [CartPage.jsx](../src/pages/public/CartPage.jsx) | Validação da sessão no clique e após a consulta, orientação ao visitante e bloqueio para conta empresarial. |
| [Login.jsx](../src/pages/public/Login.jsx) | Retorno ao carrinho para cliente, link de cancelamento e propagação do retorno ao cadastro e à recuperação. |
| [RegisterClient.jsx](../src/pages/public/RegisterClient.jsx) | Retorno após criar conta e carregar perfil, com links para login e carrinho. |
| [ForgotPassword.jsx](../src/pages/public/ForgotPassword.jsx) | Preservação do retorno no link para o login. |
| [cartCheckout.js](../src/utils/cartCheckout.js) | Regra do perfil exigido e reconhecimento da intenção de retorno. |
| [cart-checkout.test.js](../tests/cart-checkout.test.js) e [validate-local.ps1](../scripts/validate-local.ps1) | Testes de perfil, retorno fixo, restauração e separação das mensagens, incluídos na bateria local. |

Os hooks `useAuth` e `useCart`, o `AuthContext`, o `CartProvider`, o `AuthGuard` e os serviços de autenticação, usuário e carrinho foram reutilizados nesta correção.

## Validação local em 24/11/2026

| Comando executado | Resultado |
| --- | --- |
| `npm.cmd test` | 11 testes aprovados. |
| `npm.cmd run test:unit` | 20 testes aprovados, incluindo os 11 do comando acima. A seleção de testes do script de validação também passou com Node 22, com 20 testes aprovados. |
| `npm.cmd run lint` | Concluído com código de saída 0. |
| `npm.cmd run build` | Build do Vite concluído com código de saída 0. |
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/start-emulators.ps1` | Firebase Authentication, Firestore e Functions iniciados para os testes locais. |
| `postman simulation run postman/simulations/iparty-upload.sim.yaml --port 4010 --output ndjson --no-history` | Simulador local de upload iniciado. As suítes de upload e serviços, que inicialmente falharam sem esse serviço, passaram na repetição. O simulador registrou respostas 200 e 400 nas chamadas de upload. |
| `npm.cmd run dev:emulator` e `node .tools/checkout-smoke.cjs` | A aplicação iniciou com Firebase emulado. O roteiro local passou no Chrome desktop e com viewport móvel de 390 × 844 px. |

As suítes de integração foram executadas individualmente com `node --test <arquivo>`, usando o executável local do Node 22 e os emuladores. A simulação de upload foi habilitada para a bateria.

| Arquivo de teste | Testes aprovados |
| --- | ---: |
| [firestore.rules.test.js](../functions/firestore.rules.test.js) | 7 |
| [social.rules.test.js](../functions/social.rules.test.js) | 1 |
| [client-registration.integration.test.js](../functions/client-registration.integration.test.js) | 1 |
| [services.integration.test.js](../functions/services.integration.test.js) | 1 |
| [media.integration.test.js](../functions/media.integration.test.js) | 1 |
| [functions.integration.test.js](../functions/functions.integration.test.js) | 1 |
| [functions.callable.test.js](../functions/functions.callable.test.js) | 1 |
| [registration.integration.test.js](../functions/registration.integration.test.js) | 1 |
| [migration.integration.test.js](../functions/migration.integration.test.js) | 1 |
| [legacy-migration.integration.test.js](../functions/legacy-migration.integration.test.js) | 1 |
| [backup-recursive.integration.test.js](../functions/backup-recursive.integration.test.js) | 1 |
| **Total** | **17** |

No navegador, o roteiro passou pela Landing Page, busca, filtros de categoria e localização, perfil, galeria e adição de itens ao carrinho. Verificou o acesso direto e a recarga, a orientação ao visitante, o cancelamento do login e a preservação de duas linhas com quantidades 2 e 1. O login foi exercitado no desktop e o cadastro no viewport móvel. Em ambos, o carrinho foi restaurado e a abertura exigiu novo clique. O roteiro interceptou as URLs do WhatsApp e conferiu o destinatário e o texto de cada empresa. No desktop, também verificou favoritos, criação de avaliação, acesso ao painel empresarial e bloqueio de acesso indevido entre perfis.

### Arquivos de evidência

- [Sprint 6](sprint-06.md) e [matriz de requisitos](requisitos-funcionais.md), usados para a comparação histórica e a rastreabilidade.
- [Testes da correção](../tests/cart-checkout.test.js), [testes do carrinho](../tests/cart.test.js) e arquivos das suítes de integração indicados acima.
- `.tools/checkout-smoke.cjs` contém o roteiro de navegador usado na validação. Os arquivos `.tools/*.test.js.log` registram o resultado das suítes de integração e `.tools/checkout-upload-simulation.log` registra as respostas do simulador. Esses arquivos são evidências locais em diretório ignorado pelo Git.
- [Contexto da simulação de upload](../postman/simulations/iparty-upload.context.yaml) registra as respostas verificadas e os limites do mock.

## Limitações e pendências

- A verificação de perfil vale para a ação do carrinho na aplicação. O teste interceptou o redirecionamento para conferir a URL, com validação do aplicativo nativo e do envio real fora do escopo.
- A validação móvel usou viewport e toque emulados no Chrome. O teste em dispositivo físico permanece pendente.
- A persistência entre recargas depende do armazenamento do navegador. Quando o `localStorage` está indisponível, o carrinho permanece em memória enquanto a aplicação está aberta.
- A validação ocorreu com dados de teste e Firebase emulado. A confirmação do comportamento em produção permanece pendente de uma etapa de publicação e validação próprias.

## Seções da monografia a atualizar

| Seção ou conteúdo | Atualização a incorporar |
| --- | --- |
| Requisitos funcionais e regras de negócio | Registrar a mudança do RF-30 e sua relação com RF-01, RF-03, RF-26 e RF-27. Manter o significado de RF09, RF10, RF16 e RF23 conforme a matriz. |
| Casos de uso, fluxos ou diagramas de atividade | Representar a jornada pública, a decisão por perfil, o retorno após login ou cadastro, a revisão e a abertura por empresa. |
| Arquitetura e implementação | Descrever a integração Firebase Authentication e AuthContext, o retorno fixo e a persistência local dos identificadores e quantidades. |
| Desenvolvimento e histórico das sprints | Referenciar este registro complementar à Sprint 6 com a identificação adotada para a correção. |
| Testes, resultados e limitações | Registrar os comandos, os resultados e a distinção entre navegador com viewport móvel, emuladores, simulação de upload e validação em produção. |
