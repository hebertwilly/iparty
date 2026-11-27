# Arquitetura e segurança

- O catálogo filtra `catalogVersion == 1` e `isActive == true`. A listagem pública de produtos também restringe `companyId` a uma empresa publicada. O filtro de versão exclui documentos legados que ainda carregam campos privados.
- Dados administrativos ficam em `companies/{uid}/private/profile` e `products/{id}/private/details`. A leitura depende do papel empresarial e do vínculo de propriedade. O documento público da empresa inclui apenas cidade e UF do endereço. O WhatsApp comercial é público e o número administrativo permanece privado.
- Novas empresas usam o próprio UID como ID. O cadastro grava usuário, catálogo e dados privados em uma transação. As regras usam `getAfter()` para validar o conjunto antes de confirmar a gravação. Um cliente cadastrado tem papel imutável.
- As regras exigem propriedade para gerenciar produtos, fixam `companyId` e mantêm os registros públicos e privados juntos nas operações de criação e exclusão da aplicação.
- Favoritos são privados por cliente. Avaliações públicas são opiniões enviadas por clientes identificados pelo sistema, com autoria protegida e agregações calculadas sob consulta.
- O checkout revalida o catálogo no servidor do Firestore, verifica a sessão de cliente e monta um link por empresa. O cliente envia manualmente a mensagem no WhatsApp.

O [arquivo de regras](../firestore.rules) é a referência executável. Leituras retornam documentos completos e consultas precisam provar as condições de acesso. [Controle de acesso aos campos](https://firebase.google.com/docs/firestore/security/rules-fields) · [Consultas e regras](https://firebase.google.com/docs/firestore/security/rules-query)
