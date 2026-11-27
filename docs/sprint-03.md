# Sprint 03 - Segurança e Estrutura de Domínio

## Objetivo

Implementar mecanismos de segurança, validação de dados e organização arquitetural.

## Backlog

- AuthContext
- AuthGuard
- Controle por papel
- Zod
- Tratamento de erros
- Hook useCompany
- Evolução do modelo Company
- Refatorar o AuthContext.
- Separar dados de autenticação e dados de perfil.
- Implementar proteção de rotas privadas.
- Implementar controle de acesso por perfil.
- Adicionar validação de formulários com Zod.
- Criar camada centralizada de tratamento de erros.
- Criar hook para gerenciamento dos dados da empresa.
- Evoluir o modelo de dados da empresa.
- Permitir múltiplas categorias por empresa.
- Implementar tela de edição do perfil da empresa.
- Implementar dashboard inicial da empresa.
- Atualizar regras de segurança do Firestore.

## Implementação

Foi criado o AuthContext responsável pelo gerenciamento da sessão autenticada.

Foi criado o AuthGuard para proteção de rotas privadas.

O sistema passou a utilizar validação de entrada através da biblioteca Zod.

Foi criada uma camada centralizada de tratamento de erros.

Foi criado o hook useCompany para abstração do acesso aos dados empresariais.

O modelo de empresas foi evoluído para permitir múltiplas categorias de atuação.

## Arquivos Criados

### Context

- contexts/AuthContext.jsx

### Segurança

- routes/guards/AuthGuard.jsx

### Hooks

- hooks/useCompany.js

### Schemas

- schemas/authSchema.js
- schemas/clientSchema.js
- schemas/companySchema.js

### Tratamento de erros

- utils/errors/handleFirebaseError.js

### Constantes

- constants/companyCategories.js

## Arquivos Alterados

- Login.jsx
- RegisterClient.jsx
- RegisterCompany.jsx
- companyService.js

## Evolução da implementação da sprint 3

### AuthContext
O AuthContext foi refatorado para separar os dados do Firebase Authentication (`authUser`) dos dados complementares armazenados no Firestore (`userData`). Essa separação evita misturar dados de autenticação com dados de domínio.

### AuthGuard
Foi criado o AuthGuard para validar autenticação e perfil de acesso antes de liberar rotas privadas, como `/empresa/dashboard` e `/empresa/perfil`.

### Zod
Foram criados schemas de validação para login, cadastro de cliente, cadastro de empresa e atualização do perfil empresarial.

### Tratamento de erros
Foi criada uma camada para traduzir erros técnicos do Firebase em mensagens amigáveis.

### useCompany
Foi criado o hook `useCompany`, responsável por buscar e atualizar dados da empresa autenticada.

### Modelagem Company
A empresa passou a permitir múltiplas categorias:
```js
categories: ["buffet", "decoracao", "doces-bolos"]
```

Também foram preparados campos para descrição, redes sociais, imagens, galeria e avaliações.

### Perfil da Empresa
Foi implementada a tela administrativa de perfil da empresa, com edição de nome, categorias, descrição, endereço, telefone, WhatsApp, Instagram e website.

### Dashboard da Empresa
O dashboard deixou de ser apenas uma tela de teste e passou a exibir resumo do perfil, status de completude e atalhos para funcionalidades.

### Firestore Rules
Foram revisadas as regras de segurança:
```js
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow create: if request.auth != null && request.auth.uid == userId;
      allow read, update, delete: if request.auth != null && request.auth.uid == userId;
    }

    match /companies/{companyId} {
      allow read: if true;
      allow create, update, delete: if request.auth != null && request.auth.uid == companyId;
    }
  }
}
```

## Arquivos Criados
- `src/routes/guards/AuthGuard.jsx`
- `src/hooks/useCompany.js`
- `src/utils/errors/handleFirebaseError.js`
- `src/schemas/authSchema.js`
- `src/schemas/clientSchema.js`
- `src/schemas/companySchema.js`
- `src/utils/constants/companyCategories.js`
- `src/pages/company/CompanyProfile.jsx`

## Arquivos Alterados
- `src/contexts/AuthContext.jsx`
- `src/routes/AppRoutes.jsx`
- `src/pages/public/Login.jsx`
- `src/pages/public/RegisterClient.jsx`
- `src/pages/public/RegisterCompany.jsx`
- `src/pages/company/CompanyDashboard.jsx`
- `src/services/companies/companyService.js`
- `src/services/users/userService.js`
- Regras do Cloud Firestore.

## Resultado
Ao final da Sprint 03, o sistema passou a possuir uma base arquitetural mais consistente, com separação clara entre páginas, hooks, serviços, schemas, contexto de autenticação e regras de segurança. A área da empresa passou a contar com dashboard e edição de perfil.