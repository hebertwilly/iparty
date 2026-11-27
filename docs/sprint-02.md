# Sprint 02 - Autenticação e Cadastro de Usuários

## Objetivo

Implementar autenticação e cadastro de usuários utilizando Firebase Authentication e Cloud Firestore.

## Backlog

- Login
- Logout
- Cadastro Cliente
- Cadastro Empresa
- Integração ViaCEP
- Persistência de sessão

## Implementação

Foi configurado o Firebase Authentication para gerenciamento de credenciais.

Foram implementadas telas de cadastro para clientes e empresas.

O cadastro empresarial foi integrado ao serviço ViaCEP para preenchimento automático do endereço.

Foi implementada persistência de sessão através do Firebase Authentication.

## Arquivos Criados

### Authentication

- services/auth/authService.js

### Users

- services/users/userService.js

### Companies

- services/companies/companyService.js

### Pages

- pages/public/Login.jsx
- pages/public/RegisterClient.jsx
- pages/public/RegisterCompany.jsx

### CEP

- services/cep/cepService.js

## Arquivos Alterados

- AppRoutes.jsx

## Resultado

Usuários clientes e empresas conseguem criar contas e autenticar-se na plataforma.

## Padronização visual dos botões — 27/11/2026

Os botões de envio em login e cadastros adotaram o gradiente dourado, o formato circular nas extremidades e o foco visível da Landing Page. Os links “Entrar” apresentados como botões nos cadastros receberam a versão de contorno. Durante o envio, os formulários mantêm os rótulos existentes e sinalizam o estado desabilitado pela cor e pelo cursor. O ajuste preserva campos, tamanhos dos controles, ordem dos elementos, destinos e integração dos formulários. [Ajuste do cabeçalho na Sprint 01](sprint-01.md#padronização-dos-botões-de-acesso--27112026)

**Arquivos.** `src/index.css`, `src/components/layout/Navbar.jsx`, `src/pages/public/landing.css`, `src/pages/public/Login.jsx`, `src/pages/public/RegisterClient.jsx`, `src/pages/public/RegisterCompany.jsx` e [teste dos botões no navegador](../tests/auth-buttons.browser.test.js).

**Validação local.** Quatro verificações no Chrome cobriram cabeçalho, login e os dois cadastros. Os formulários mantiveram as alturas dos botões, os textos de envio, o foco de teclado, o bloqueio durante o envio e a reativação após uma resposta de erro simulada. O navegador interceptou as solicitações de autenticação e CEP com respostas sintéticas. Passaram também os 12 testes unitários, o lint e o build.

### Correção de escopo — 27/11/2026

O estilo dos botões de envio de login e cadastro foi restaurado conforme as classes anteriores. A padronização visual se aplica aos links de navegação dos cabeçalhos do login e dos cadastros de cliente e empresa. Eles usam o gradiente dourado ou o contorno escuro da Landing Page, com foco visível e espaçamento adaptado ao móvel. Os rótulos e destinos foram preservados, incluindo o retorno ao carrinho. A Landing Page permaneceu como registrada na [Sprint 01](sprint-01.md#padronização-dos-botões-de-acesso--27112026).

**Validação local.** A comparação com o Git confirmou que os três formulários voltaram ao código visual anterior. Cinco verificações no Chrome passaram, incluindo links e foco no desktop e no viewport móvel e o envio com respostas simuladas. Os cabeçalhos foram inspecionados em desktop e em larguras móveis de 390 px e 320 px. Passaram também 12 testes unitários, lint e build. [Teste no navegador](../tests/auth-buttons.browser.test.js)
