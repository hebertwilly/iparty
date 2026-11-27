# Referência canônica do mapa — 14/11/2026

O mapa atualizado é [../PROJECT_MAP.md](../PROJECT_MAP.md). Este arquivo é mantido como histórico para não duplicar inventários divergentes. O estado validado e as limitações estão em [relatorio-final-mvp.md](relatorio-final-mvp.md).


---

## Registro anterior (histórico)

# Mapa real do projeto IParty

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
| `src/services/companies/companyService.js` | `createCompany`, `getCompanyById`, `updateCompany`, `updateCompanyCover`, `updateCompanyLogo`, `addCompanyGalleryImages`, `removeCompanyGalleryImage`, `getActiveCompanies` |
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
