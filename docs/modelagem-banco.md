# Modelagem do Firestore

| Caminho | Campos e uso | Acesso |
| --- | --- | --- |
| `users/{uid}` | UID, papel `client` ou `company`, nome, e-mail, telefone opcional para cliente e timestamps. Cadastros de cliente dispensam CPF e endereço. | Leitura do titular. Atualização limitada aos campos cadastrais permitidos. |
| `companies/{uid}` | `uid`, `ownerId`, versão de catálogo, nome, slug, categorias, cidade/UF, WhatsApp comercial, descrição, redes, URLs de mídia, galeria, atividade e timestamps. | Catálogo ativo público. Gerenciamento pelo proprietário. |
| `companies/{uid}/private/profile` | CNPJ, e-mail, telefone administrativo, endereço completo e campos históricos preservados na migração. | Proprietário da empresa. |
| `products/{id}` | `companyId`, versão de catálogo, título, descrição, categorias, preço publicado, URLs de mídia, atividade e timestamps. | Produto ativo de empresa publicada. Proprietário gerencia registros da própria empresa. |
| `products/{id}/private/details` | Notas de preço, rótulo administrativo do preço, agenda e metadados históricos. | Proprietário da empresa vinculada. |
| `favorites/{companyId_uid}` | UID do cliente, empresa e data de criação. | Titular. |
| `reviews/{companyId_uid}` | UID do autor, empresa, nota de 1 a 5, comentário e data de atualização. | Leitura pública e escrita do autor elegível. |

A migração preserva IDs, vínculos e slugs válidos existentes. Os novos perfis e legados sem slug usam `empresa~<uid>`. As URLs públicas identificam os arquivos de mídia; os identificadores legados ficam no documento privado. O carrinho guarda IDs e quantidades no navegador.
