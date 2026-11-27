> Registro histórico. Veja o [mapa atual](../../PROJECT_MAP.md).

## Sprint 7 — andamento local, arquitetura Spark incompleta

Favoritos e avaliações foram adicionados localmente com identificação por empresa e cliente. As regras verificam autoria, papel, empresa ativa, nota inteira de 1 a 5 e comentário de até 500 caracteres. Avaliações são opiniões, não compras verificadas. O perfil exibe até 100 comentários; média e contagem usam agregação, e a lista de favoritos limita-se a 100 empresas. A busca faz uma agregação por empresa, com impacto potencial na cota.

O teste de regras sociais no emulador passou, incluindo autoria, nota inválida, campos extras e empresa inativa. No navegador desktop, favorito e avaliação foram criados, persistiram após recarga, a nota foi editada e os registros de teste removidos. Testes mobile e outros cenários permanecem pendentes. Passaram 17 testes unitários, integração de cadastro/login e teste de regras sociais; lint e build foram executados.

**Publicação não está pronta:** o cadastro empresarial e a sincronização das projeções ainda dependem de Functions. companies contém CNPJ e dados administrativos; products contém notas e agenda. Não abrir leitura integral dessas coleções sem migração e separação dos campos. Permanecem a arquitetura Spark, reserva segura de slugs, migração, testes completos e plano de corte gratuito. O timeout functions/deadline-exceeded anterior não foi resolvido. Regras sociais são locais e não foram publicadas; as regras atuais de produção ainda expõem documentos administrativos.

---

## Atualização do cadastro de clientes

O cadastro solicita nome completo, e-mail, senha e confirmação; telefone é opcional. Novos perfis não coletam CPF nem endereço. A localização de busca é independente do cadastro e permite cidade/UF ou geolocalização consentida. Perfis legados podem conter CPF e exigem avaliação posterior; nenhum dado de produção foi excluído. As regras ajustadas são locais e sua publicação exige aprovação.

# Mapa atualizado — 16/11/2026

**Decisão registrada em 16/11/2026:** produção adiada pelo usuário, sem upgrade do Spark e sem mudanças remotas de regras, preset, dados ou Hosting. Geolocalização real autorizada e concluída no Chrome, com cidade/UF persistidas após recarga; coordenadas não registradas.

Estado atual em [relatório final](../relatorio-final-mvp.md); implantação real pendente em [plano consolidado](../plano-implantacao-mvp.md). Os registros abaixo são históricos.

- src/firebase/app.js, auth.js e config.js separam inicialização/Auth dos módulos de dados. src/routes/AppRoutes.jsx carrega páginas sob demanda; AuthContext importa perfil sob demanda.
- src/components/common/ConfirmDialog.jsx é usado por CompanyProducts/CompanyGallery para exclusões; CompanyPublicProfile tem retorno à exploração e repetição de consulta; LocationSelector informa o destino das coordenadas.
- functions/index.js: Node 22, southamerica-east1, três Functions, triggers com retry e guard para companyId inválido. projections.js filtra tipos públicos e mantém somente campos autorizados.
- functions/legacy-slugs.js, repair-legacy-slugs.mjs, legacy-slugs.test.js, legacy-migration.integration.test.js; backup-firestore.mjs, backup-recursive.integration.test.js; validate-production-snapshot.mjs (offline) e visual-emulator.mjs (somente emulador).
- scripts/audit-production-readonly.mjs: inventário/backup parcial sem escrita real. scripts/build-secure.mjs: build com ambas as flags seguras, sem deploy. firebase.json: Hosting dist/SPA preparado; firebase.maintenance.json e deployment/: manutenção coordenada preparada.
- scripts/validate-local.ps1 executa 30 testes locais + lint/build; test:services tem modo opt-in IPARTY_REAL_MEDIA_TEST=1 para cinco uploads reais no Cloudinary Test. dev:emulator mantém HTTP local por padrão; IPARTY_REAL_MEDIA=1 é exceção explícita para mídia real com Firebase emulado.
- docs/evidencias/2026-11-16 contém resumo sanitizado, inventário, compatibilidade offline, registro dos cinco assets e capturas. Backups privados continuam ignorados. Não houve deploy, migração ou push.

---

# Mapa atualizado — 14/11/2026

Referência de estado: [docs/relatorio-final-mvp.md](../relatorio-final-mvp.md). Rotas públicas incluem /, /login, /recuperar-senha, /cadastro/cliente, /cadastro/empresa, /explorar, /empresas/:slug e /carrinho, mais fallback de página desconhecida. Rotas privadas de cliente/empresa foram preservadas.

Arquivos acrescentados nesta revisão: src/pages/public/ForgotPassword.jsx; src/contexts/authContext.js; src/hooks/useAuth.js; src/components/common/FormGroup.jsx; src/utils/gallery.js; functions/backup.js, restore-public.mjs, backup.test.js, migration.integration.test.js, registration.integration.test.js, services.integration.test.js, media.integration.test.js e seed-demo.mjs; scripts/dev-emulator.mjs, start-emulators.ps1 e validate-local.ps1; contrato/mock/simulação sob postman/; docs/validacao-local.md, plano-implantacao-mvp.md, relatorio-final-mvp.md e evidências.

AuthProvider continua em contexts/AuthContext.jsx; useAuth foi movido para hooks/useAuth.js e usa contexts/authContext.js. CartProvider/cartContext/useCart continuam responsáveis pelo carrinho. Galeria compartilha ordenação e remoção de mídia legada em utils/gallery.js. Logo/capa públicos não recebem metadados privados.

Comandos atuais: dev:emulator inicia frontend exclusivamente nos emuladores com ambas as flags seguras; test:unit cobre carrinho/galeria/projeções/backup; test:rules, test:functions, test:migration, test:upload e test:services cobrem integrações. scripts/validate-local.ps1 executa a bateria principal e build. A jornada dos services foi executada separadamente e tem log próprio.

O modo emulador de upload chama somente http://127.0.0.1:4010/cloudinary; produção mantém Cloudinary. Arquivos .env*, ferramentas e backups ficam ignorados. Não houve publicação real. As listas detalhadas abaixo refletem revisões anteriores; os acréscimos acima devem ser considerados ao consultar a árvore.


---

## Registro anterior (histórico)

# Mapa real do projeto IParty

## Sprint 6 — seleção e carrinho local (11/11/2026)

`src/main.jsx` monta `CartProvider` junto de `AuthProvider`. `src/contexts/cartContext.js`, `CartProvider.jsx` e `src/hooks/useCart.js` guardam no navegador apenas IDs e quantidades. `src/utils/cart.js` valida o estado local, agrupa itens, normaliza o número brasileiro e monta a URL e a mensagem do WhatsApp. `src/services/cart/cartService.js` injeta as consultas a empresas/produtos ativos na resolução dos grupos. `src/pages/public/CartPage.jsx` apresenta a revisão e abre o WhatsApp após nova consulta. `tests/cart.test.js` verifica o estado, agrupamento, indisponibilidade e URL.

Rotas públicas novas: `/explorar` reutiliza `ClientHome.jsx`; `/carrinho` usa `CartPage.jsx`. O perfil `/empresas/:slug` oferece adicionar cada produto ativo; `ClientHeader.jsx` mostra total e abre o carrinho. A landing page aponta para `/explorar`. `companyService.js` exporta também `getActiveCompanyById`; `productService.js`, `getActiveProductById`. A projeção `publicCompanies/{uid}` inclui agora `contactWhatsapp`, número comercial normalizado destinado às solicitações de orçamento. Esse campo e os documentos legados precisam de revisão antes de publicação real. O envio da mensagem permanece manual no WhatsApp.

## Revisão de 11/11/2026

`firestore.rules` agora aceita logo/capa como string ou `{ url, publicId }`, alinhando a edição empresarial com o upload. `companyService.js` grava inclusões e remoções de imagens da galeria em transações. A configuração local `.env` aponta para `iparty-2c098`, mas o Console não pôde ser inspecionado; regras, dados, Functions, índices e faturamento reais continuam desconhecidos. A publicação e a migração requerem autorização específica.

## Preparação de segurança local (10/11/2026)

Além da árvore de `src` abaixo, o repositório agora contém `firestore.rules`, `firestore.indexes.json`, `firebase.json`, `functions/index.js`, `functions/projections.js`, `functions/migrate-public.mjs` e testes. `docs/arquitetura-seguranca.md` descreve o modelo e a ordem de ativação. Esses arquivos **não foram publicados** no Firebase.

`companies`, `products` e `users` permanecem administrativos. Functions preparadas projetam empresas e produtos ativos para `publicCompanies/{uid}` e `publicProducts/{productId}` e reservam slugs em `slugReservations/{slug}`. Os IDs dos documentos públicos coincidem com os originais. O frontend usa as coleções públicas somente com `VITE_PUBLIC_PROJECTIONS=true`; o cadastro usa a Function transacional somente com `VITE_SECURE_COMPANY_CREATE=true`. Por padrão, ambas as chaves estão desligadas para preservar o fluxo existente até migração, testes e corte coordenado.

Este mapa registra os arquivos presentes em `src` e as importações e rotas verificadas no repositório.

## Árvore de `src`

```text
src/
├── App.css
├── App.jsx
├── index.css
├── main.jsx
├── assets/
│   ├── hero.png
│   ├── react.svg
│   ├── vite.svg
│   └── images/
│       ├── category-buffet.svg
│       ├── category-decoration.svg
│       ├── category-dj.svg
│       ├── company-section.jpg
│       ├── hero-party.jpg
│       └── logo.png
├── components/
│   ├── client/
│   │   ├── CategoryFilter.jsx
│   │   ├── ClientHeader.jsx
│   │   ├── CompanyCard.jsx
│   │   ├── FeaturedCompanies.jsx
│   │   └── LocationSelector.jsx
│   ├── common/
│   │   ├── Input.jsx
│   │   └── SectionTitle.jsx
│   ├── landing/
│   │   ├── CategoriesSection.jsx
│   │   ├── HeroSection.jsx
│   │   ├── HowItWorksSection.jsx
│   │   └── PartnerCtaSection.jsx
│   └── layout/
│       ├── CompanyHeader.jsx
│       ├── Footer.jsx
│       └── Navbar.jsx
├── contexts/
│   └── AuthContext.jsx
├── firebase/
│   └── config.js
├── hooks/
│   ├── useCompany.js
│   ├── useLocation.js
│   └── useProducts.js
├── pages/
│   ├── client/
│   │   └── ClientHome.jsx
│   ├── company/
│   │   ├── CompanyDashboard.jsx
│   │   ├── CompanyGallery.jsx
│   │   ├── CompanyProducts.jsx
│   │   ├── CompanyProfile.jsx
│   │   ├── CreateProduct.jsx
│   │   └── EditProduct.jsx
│   └── public/
│       ├── CompanyPublicProfile.jsx
│       ├── LandingPage.jsx
│       ├── Login.jsx
│       ├── RegisterClient.jsx
│       └── RegisterCompany.jsx
├── routes/
│   ├── AppRoutes.jsx
│   └── guards/
│       └── AuthGuard.jsx
├── schemas/
│   ├── authSchema.js
│   ├── clientSchema.js
│   ├── companySchema.js
│   └── productSchema.js
├── services/
│   ├── auth/
│   │   └── authService.js
│   ├── cep/
│   │   └── cepService.js
│   ├── companies/
│   │   └── companyService.js
│   ├── location/
│   │   └── locationService.js
│   ├── media/
│   │   └── cloudinaryService.js
│   ├── products/
│   │   └── productService.js
│   └── users/
│       └── userService.js
└── utils/
    ├── mediaUrl.js
    ├── constants/
    │   ├── companyCategories.js
    │   └── mediaLimits.js
    └── errors/
        └── handleFirebaseError.js
```

## Entrada, rotas e páginas

`src/main.jsx` monta `App` dentro de `AuthProvider`. `src/App.jsx` renderiza `src/routes/AppRoutes.jsx`. `AppRoutes.jsx` usa `BrowserRouter`, `Routes` e `Route`. As rotas privadas passam por `src/routes/guards/AuthGuard.jsx` com o papel indicado.

| Rota | Página em `src/pages` | Papel |
| --- | --- | --- |
| `/` | `public/LandingPage.jsx` | Pública |
| `/login` | `public/Login.jsx` | Pública |
| `/cadastro/cliente` | `public/RegisterClient.jsx` | Pública |
| `/cadastro/empresa` | `public/RegisterCompany.jsx` | Pública |
| `/empresas/:slug` | `public/CompanyPublicProfile.jsx` | Pública |
| `/cliente/dashboard` | `client/ClientHome.jsx` | `client` |
| `/empresa/dashboard` | `company/CompanyDashboard.jsx` | `company` |
| `/empresa/perfil` | `company/CompanyProfile.jsx` | `company` |
| `/empresa/produtos` | `company/CompanyProducts.jsx` | `company` |
| `/empresa/produtos/novo` | `company/CreateProduct.jsx` | `company` |
| `/empresa/galeria` | `company/CompanyGallery.jsx` | `company` |
| `/empresa/produtos/:productId/editar` | `company/EditProduct.jsx` | `company` |

Os componentes React reutilizáveis ficam em `src/components/client`, `src/components/common`, `src/components/landing` e `src/components/layout`, conforme a árvore. A autenticação compartilhada está em `src/contexts/AuthContext.jsx`, que exporta `AuthProvider` e `useAuth`. Os hooks estão em `src/hooks/useCompany.js` (`useCompany`), `src/hooks/useLocation.js` (`useLocation`) e `src/hooks/useProducts.js` (`useProducts`).

## Firebase e services

`src/firebase/config.js` inicializa o Firebase usando variáveis `import.meta.env.VITE_FIREBASE_*` e exporta `auth`, `db`, `storage` e o app como exportação padrão.

| Service | Funções exportadas |
| --- | --- |
| `src/services/auth/authService.js` | `register`, `login`, `forgotPassword`, `logout` |
| `src/services/cep/cepService.js` | `getAddressByCep` |
| `src/services/companies/companyService.js` | `createCompany`, `getCompanyById`, `getActiveCompanyBySlug`, `updateCompany`, `updateCompanyCover`, `updateCompanyLogo`, `addCompanyGalleryImages`, `removeCompanyGalleryImage`, `getActiveCompanies` |
| `src/services/location/locationService.js` | `getCurrentPosition`, `getLocationFromCoordinates`, `getCurrentLocation` |
| `src/services/media/cloudinaryService.js` | `uploadImage` |
| `src/services/products/productService.js` | `createProduct`, `getProductsByCompany`, `getProductById`, `updateProduct`, `deleteProduct`, `toggleProductStatus` |
| `src/services/users/userService.js` | `createClientUser`, `createCompanyUser`, `getUserById` |

## Home do cliente

`src/pages/client/ClientHome.jsx` é a página da rota `/cliente/dashboard`. Ela importa `getActiveCompanies` de `src/services/companies/companyService.js`, `useLocation` de `src/hooks/useLocation.js` e o componente `src/components/client/LocationSelector.jsx`. O hook `useLocation` importa `getCurrentLocation` de `src/services/location/locationService.js`. O service de empresas importa `db` de `src/firebase/config.js`. `LocationSelector.jsx` recebe estado e funções do hook por propriedades da `ClientHome.jsx`; não importa o hook nem o service diretamente.

```text
AppRoutes.jsx → ClientHome.jsx
                  ├── LocationSelector.jsx (propriedades)
                  ├── useLocation.js → locationService.js
                  └── companyService.js → firebase/config.js
```

Imports reais entre esses arquivos:

```js
// src/pages/client/ClientHome.jsx
import { getActiveCompanies } from "../../services/companies/companyService";
import { useLocation } from "../../hooks/useLocation";
import LocationSelector from "../../components/client/LocationSelector";

// src/hooks/useLocation.js
import { getCurrentLocation } from "../services/location/locationService";

// src/services/companies/companyService.js
import { db } from "../../firebase/config";

// src/routes/AppRoutes.jsx
import ClientHome from "../pages/client/ClientHome";
```

## Perfil público da empresa

`src/pages/public/CompanyPublicProfile.jsx` atende `/empresas/:slug` sem `AuthGuard`. Usa `ClientHeader`, consulta `getActiveCompanyBySlug` e carrega produtos ativos por `getProductsByCompany(companyId, { activeOnly: true })`. Os cards de `CompanyCard.jsx` e o carrossel `FeaturedCompanies.jsx` levam a essa rota. `src/utils/mediaUrl.js` lê mídias salvas como URL simples ou como objeto `{ url, publicId }`.

As consultas administrativas de produtos continuam usando `getProductsByCompany(companyId)` sem alteração de comportamento.

## Padrão de imports encontrado

Os arquivos em `src` usam caminhos relativos (`./` e `../`) para módulos locais; a maioria dos imports de JavaScript/JSX omite a extensão, embora `src/main.jsx` use `.jsx` explicitamente. Pacotes externos são importados pelo nome do pacote. A grafia dos diretórios e arquivos deve coincidir exatamente, inclusive maiúsculas e minúsculas: o service de empresas está em `services/companies`, no plural.

Outros exemplos existentes:

```js
// src/pages/public/LandingPage.jsx: página → componentes
import Navbar from "../../components/layout/Navbar";
import HeroSection from "../../components/landing/HeroSection";

// src/pages/company/CompanyDashboard.jsx: página → hooks e componente
import { useCompany } from "../../hooks/useCompany";
import CompanyHeader from "../../components/layout/CompanyHeader";

// src/hooks/useLocation.js: hook → service
import { getCurrentLocation } from "../services/location/locationService";
```
