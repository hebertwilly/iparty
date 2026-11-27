# Backlog de encerramento — 14/11/2026

As seções antigas abaixo são histórico de planejamento; os rótulos “concluído” anteriores não comprovam validação atual ou segurança de produção.

Implementado localmente: sprints 1 a 6 no escopo atual, incluindo Home/perfil públicos, segurança preparada e carrinho/WhatsApp manual. A Sprint 6 efetiva é carrinho, não uma nova página individual de produto.

Prioridades restantes: restabelecer inspeção do Firebase real; concluir seleção/upload visual e exclusões por diálogo; validar Cloudinary em ambiente próprio; testar geolocalização, datas, login existente e cenários visuais restantes; aprovar e executar implantação/migração; validar o ambiente publicado. Não há autorização de deploy ou faturamento.

26 testes automatizados locais, lint e build passaram. Prontidão e classificação individual em [relatorio-final-mvp.md](relatorio-final-mvp.md). Avaliações completas, pedidos persistidos, pagamentos, chats e reservas permanecem fora desta entrega.


---

## Registro anterior (histórico)

# Backlog Geral do Projeto IParty

## Concluído

### Sprint 1 — Estrutura Inicial e Acesso

* Landing Page
* Navegação pública
* Tela de Login
* Tela de Cadastro Cliente
* Tela de Cadastro Empresa

---

### Sprint 2 — Backend e Persistência

* Firebase Authentication
* Cloud Firestore
* Cadastro de clientes
* Cadastro de empresas
* ViaCEP
* Logout
* Persistência de sessão

---

### Sprint 3 — Arquitetura, Segurança e Base Empresarial

**Status:** Concluída

#### Itens concluídos

* Refatoração do AuthContext
* Implementação do AuthGuard
* Proteção de rotas por perfil
* Validação com Zod
* Tratamento centralizado de erros
* Hook useCompany
* Múltiplas categorias para empresas
* Dashboard inicial da empresa
* Perfil inicial da empresa
* Regras de segurança do Firestore

---

### Sprint 4 — Gestão Empresarial e Catálogo

**Status:** Concluída

#### Itens concluídos

##### Perfil Empresarial

* Edição completa do perfil da empresa
* Upload de logo
* Upload de capa
* Atualização de categorias
* Atualização de dados de contato
* Atualização de endereço
* Atualização de descrição
* Atualização de redes sociais

##### Sistema de Slug

* Geração automática de slug
* Controle de unicidade de slug

##### Galeria Empresarial

* Criação da galeria institucional
* Upload múltiplo de imagens
* Exclusão de imagens
* Integração com Cloudinary
* Persistência no Firestore

##### Produtos e Serviços

* Cadastro de produtos e serviços
* Edição de produtos e serviços
* Exclusão de produtos e serviços
* Ativação e desativação
* Pesquisa de produtos
* Upload de imagens
* Datas indisponíveis
* Controle de disponibilidade

##### Dashboard

* Dashboard empresarial atualizado
* Indicadores de produtos
* Indicadores da galeria
* Indicadores de avaliações
* Indicadores de categorias
* Estrutura para métricas futuras

##### Infraestrutura

* Integração Cloudinary
* Persistência de mídia em nuvem
* Validação com Zod em formulários de produtos

---

## Próximos Backlogs

### Sprint 5 — Página Pública da Empresa

* Buscar empresa por slug
* Página pública da empresa
* Exibir capa da empresa
* Exibir logo da empresa
* Exibir descrição da empresa
* Exibir categorias
* Exibir galeria pública
* Exibir produtos e serviços
* Botão WhatsApp
* Previsão histórica fora do MVP consolidado: registro de visualizações de perfil e de cliques no WhatsApp.

### Sprint 6 — Página Pública de Produtos e Serviços

* Página individual de produto
* Exibição de imagens
* Exibição de disponibilidade
* Exibição de informações comerciais
* Botão solicitar orçamento via WhatsApp
* Mensagem automática contendo dados do produto

### Sprint 7 — Sistema de Avaliações

* Cadastro de avaliações
* Exibição de avaliações
* Média de avaliações
* Quantidade de avaliações

### Sprint 8 — Solicitação de Orçamentos

* Solicitação de orçamento
* Histórico de solicitações
* Dashboard de solicitações para empresas
* Métricas de conversão
