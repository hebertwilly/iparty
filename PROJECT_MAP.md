# Mapa do IParty

| Área | Local |
| --- | --- |
| Inicialização de Firebase Authentication e Firestore | `src/firebase/` |
| Cadastro e sessão | `src/pages/public/RegisterCompany.jsx`, `src/pages/public/RegisterClient.jsx`, `src/contexts/AuthContext.jsx` |
| Catálogo e gerenciamento | `src/services/companies/companyService.js`, `src/services/products/productService.js`, `src/pages/company/` |
| Busca, filtros e perfil público | `src/pages/client/ClientHome.jsx`, `src/pages/public/CompanyPublicProfile.jsx` |
| Carrinho e WhatsApp | `src/contexts/CartProvider.jsx`, `src/pages/public/CartPage.jsx`, `src/services/cart/` |
| Favoritos e avaliações | `src/services/social/socialService.js`, `src/pages/client/Favorites.jsx` |
| Mídia do Cloudinary | `src/services/media/cloudinaryService.js` |
| Regras, índices e hospedagem SPA | `firestore.rules`, `firestore.indexes.json`, `firebase.json` |
| Verificação e migração dos registros existentes | `scripts/catalog-migration.js`, `scripts/migrate-catalog.mjs`, `tests/` |

[Arquitetura](docs/arquitetura.md) · [Sprint de correção Spark](docs/sprint-correcao-seguranca-firestore.md) · [Mapa histórico](docs/historico/mapa-projecoes.md)
