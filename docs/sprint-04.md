Sprint 4 — Gestão Empresarial e Catálogo

## Objetivo

Concluir a área administrativa destinada às empresas cadastradas na plataforma IParty, permitindo o gerenciamento completo do perfil empresarial, produtos, serviços e portfólio visual.

---

# Funcionalidades Implementadas

## Dashboard da Empresa

Foi desenvolvido um painel administrativo exclusivo para empresas.

O dashboard apresenta:

* Quantidade de produtos e serviços cadastrados;
* Quantidade de imagens publicadas na galeria;
* Avaliação média recebida;
* Quantidade de categorias vinculadas ao perfil.

Também foi preparada a estrutura para futuras métricas da plataforma:

* Visualizações do perfil;
* Cliques no WhatsApp;
* Solicitações de orçamento;
* Visualizações de produtos.

**Ajuste complementar de finalização do MVP.** A inspeção do painel confirmou que os cartões de cliques no WhatsApp, visualizações do perfil e solicitações de orçamento apenas liam campos legados e exibiam zero na ausência deles. Como a coleta e a persistência desses eventos ficaram fora do escopo consolidado, a linha de cartões foi removida. O painel mantém os indicadores de produtos, galeria, avaliações e categorias. O orçamento continua pelo WhatsApp, e os campos legados foram preservados.

O ajuste integra a consolidação da branch de desenvolvimento com as melhorias de navegação pública, interface de autenticação, favoritos, avaliações e roteiros de validação. As imagens originais, exportações e credenciais utilizadas nos testes permanecem locais. [Roteiro de validação](validacao-local.md)

Passaram ESLint, build de produção, 12 testes unitários, 2 testes offline do povoamento, 5 testes de regras, 5 testes de integração e 12 testes no Chrome no ambiente local. As jornadas desktop e móvel confirmaram a ausência dos cartões e a preservação das avaliações e das ações do painel. A preparação da mensagem do WhatsApp foi exercitada com dados sintéticos.

---

## Perfil da Empresa

Foi implementado o gerenciamento completo das informações da empresa.

Dados editáveis:

* Nome da empresa;
* Telefone;
* WhatsApp;
* Categorias;
* Endereço;
* Descrição;
* Instagram;
* Website.

---

## Upload de Logo

Foi implementado o envio e atualização da imagem de perfil da empresa.

Características:

* Armazenamento em nuvem utilizando Cloudinary;
* Persistência da URL no Cloud Firestore;
* Atualização em tempo real da interface.

---

## Upload de Capa

Foi implementado o envio e atualização da imagem de capa da empresa.

Características:

* Armazenamento em nuvem utilizando Cloudinary;
* Persistência da URL no Cloud Firestore;
* Exibição na página de perfil.

---

## Sistema de Slug

Foi implementado um mecanismo automático de geração de slug.

Exemplos:

* buffet-do-ze
* decoracoes-festas

Em casos de duplicidade:

* buffet-do-ze-2
* buffet-do-ze-3

O slug será utilizado nas páginas públicas da plataforma.

---

## Galeria da Empresa

Foi desenvolvida uma galeria institucional para publicação de fotos dos eventos realizados.

Funcionalidades:

* Upload múltiplo de imagens;
* Exclusão de imagens;
* Visualização em grade responsiva;
* Armazenamento no Cloudinary;
* Persistência dos metadados no Firestore.

---

## CRUD de Produtos e Serviços

Foi concluído o gerenciamento completo de produtos e serviços.

Funcionalidades:

* Cadastro;
* Listagem;
* Pesquisa;
* Edição;
* Exclusão;
* Ativação;
* Desativação.

Campos disponíveis:

* Título;
* Descrição;
* Categorias;
* Informações de preço;
* Observações comerciais;
* Imagens;
* Datas indisponíveis;
* Status de publicação.

---

## Sistema de Disponibilidade

Foi implementado um mecanismo de datas indisponíveis para produtos e serviços que dependem de reserva.

A empresa pode cadastrar datas bloqueadas para impedir futuras contratações nesses períodos.

---

## Validação de Dados

Todos os formulários passaram a utilizar validações baseadas na biblioteca Zod.

Objetivos:

* Garantir integridade dos dados;
* Evitar persistência de informações inválidas;
* Melhorar a experiência do usuário.

---

# Artefatos Gerados

## Front-end

* CompanyDashboard
* CompanyProfile
* CompanyGallery
* CreateProduct
* EditProduct
* CompanyHeader

## Serviços

* companyService
* productService
* cloudinaryService

## Hooks

* useCompany
* useProducts

## Validações

* companySchema
* productSchema

---

# Resultado da Sprint

Ao final da Sprint 04 a plataforma passou a possuir uma área administrativa completa para empresas, permitindo gerenciamento de perfil, portfólio visual e catálogo de produtos e serviços, preparando a aplicação para a implementação das páginas públicas do marketplace.
