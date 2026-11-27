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