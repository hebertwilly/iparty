## Sprint 7 — andamento local, arquitetura Spark incompleta

Favoritos e avaliações foram adicionados localmente com identificação por empresa e cliente. As regras verificam autoria, papel, empresa ativa, nota inteira de 1 a 5 e comentário de até 500 caracteres. Avaliações são opiniões, não compras verificadas. O perfil exibe até 100 comentários; média e contagem usam agregação, e a lista de favoritos limita-se a 100 empresas. A busca faz uma agregação por empresa, com impacto potencial na cota.

O teste de regras sociais no emulador passou, incluindo autoria, nota inválida, campos extras e empresa inativa. No navegador desktop, favorito e avaliação foram criados, persistiram após recarga, a nota foi editada e os registros de teste removidos. Testes mobile e outros cenários permanecem pendentes. Passaram 17 testes unitários, integração de cadastro/login e teste de regras sociais; lint e build foram executados.

**Publicação não está pronta:** o cadastro empresarial e a sincronização das projeções ainda dependem de Functions. companies contém CNPJ e dados administrativos; products contém notas e agenda. Não abrir leitura integral dessas coleções sem migração e separação dos campos. Permanecem a arquitetura Spark, reserva segura de slugs, migração, testes completos e plano de corte gratuito. O timeout functions/deadline-exceeded anterior não foi resolvido. Regras sociais são locais e não foram publicadas; as regras atuais de produção ainda expõem documentos administrativos.

---

## Atualização efetiva — 16/11/2026

**Decisão registrada em 16/11/2026:** produção adiada pelo usuário, sem upgrade do Spark e sem mudanças remotas de regras, preset, dados ou Hosting. Geolocalização real autorizada e concluída no Chrome, com cidade/UF persistidas após recarga; coordenadas não registradas.

Esta seção prevalece sobre os registros históricos abaixo. Consulte [relatório final](relatorio-final-mvp.md) e [plano consolidado](plano-implantacao-mvp.md).

Carrinho repetido no navegador com duas empresas, quantidade 2+1 persistida e WhatsApp aberto com mensagem legível, sem envio. Cancelamento/confirmacão de exclusão de produto e remoção de referência de galeria passaram com diálogo interno. Indicadores refletiram produto 1→0 e fotos 10→9. Regressão final: 30 testes locais + 1 jornada Cloudinary real, lint/build aprovados. Runtime Node 22, Functions/callable agora southamerica-east1. Upload pelo formulário permanece pendente; geolocalização real concluída. Deploy/migração reais adiados pela decisão explícita do usuário.

---

# Revisão validada da Sprint 6 — 14/11/2026

O carrinho existente foi preservado e exercitado sem login no Chrome: duas empresas, quantidade, persistência, remoção, estado vazio, revisão de preço e item desativado. O WhatsApp abriu com mensagem de fixture preenchida, sem envio.

Correções: leituras do servidor no momento da revisão; preços mostrados; alteração de título/preço exige nova revisão com aviso persistente; regras de leitura direta consultam o estado administrativo atual sem expor dados privados; tentativa de produto indisponível bloqueia o grupo; repetição de consulta em caso de erro e busca sem ação removida do header do carrinho.

Na bateria final passaram 13 unitários, 7 testes de regras, 3 de Functions, 1 de migração/reversão, 1 de upload HTTP simulado e 1 jornada dos services reais (26/26), além de lint sem avisos e build. Node 22 validado. O build ainda avisa sobre bundle grande.

O cadastro de cliente não pede endereço; sessão, logout e recuperação de senha também foram corrigidos/validados localmente. Seleção de arquivos pelo navegador e confirmação visual de exclusões ficaram incompletas por falhas da integração. Cloudinary real e produção Firebase continuam pendentes. Não há pagamentos, envio automático, histórico de pedidos ou reservas.

Evidências e limites completos: [relatório final](relatorio-final-mvp.md). Produção exige [aprovação do plano único](plano-implantacao-mvp.md).


---

## Registro anterior (histórico)

# Sprint 6 — carrinho e contato por WhatsApp

## Objetivo

Concluir a seleção pública de produtos e serviços, agrupar itens por empresa e abrir o WhatsApp com uma mensagem de orçamento preenchida para confirmação e envio manual pelo visitante.

## Requisitos e funcionalidades

- Seleção de itens no perfil público, com carrinho acessível sem login.
- Persistência local apenas dos IDs, quantidades e escolhas necessárias, com revalidação de empresa e produto publicados antes de montar a mensagem.
- Agrupamento por empresa e uma conversa de WhatsApp por empresa; não misturar destinos.
- Mensagem legível com itens, quantidades e link da empresa, editável pelo usuário no WhatsApp. Nenhuma API de envio automático.
- Definir de forma explícita como disponibilizar o número comercial para contato, sem publicar contatos administrativos por acidente.
- Preservar o visual da Home e do perfil conforme os protótipos existentes.

## Validação e pendências

- Testar seleção, atualização e remoção de itens; visitante anônimo; produto/empresa desativado após adição; números ausentes ou inválidos; URL e codificação da mensagem; agrupamento com duas empresas; telas mobile e desktop.
- Executar testes integrados no emulador com as projeções públicas ativas e verificar manualmente a abertura do WhatsApp sem envio automático.
- Antes do corte: validar dados reais, índices, regras, Functions e faturamento; aprovar separadamente as publicações e a migração. O carrinho não elimina essas dependências.

## Implementado localmente — 11/11/2026

- A rota pública `/explorar` reutiliza a Home existente sem exigir login; `/carrinho` é pública. A landing page oferece acesso a explorar empresas. A rota privada `/cliente/dashboard` permanece como atalho para clientes autenticados.
- Cada produto ativo no perfil público tem ação de adicionar. O header mostra o total de itens e abre o carrinho.
- `CartProvider` persiste em `localStorage` somente `companyId`, `productId` e quantidade. Limita a 100 linhas e 99 unidades por linha; dados de apresentação e contato não são persistidos.
- O carrinho agrupa por empresa, permite alterar quantidade e remover itens. Consulta novamente empresas e produtos ativos para apresentar a revisão. Produtos removidos/inativos ou de outra empresa aparecem como indisponíveis e bloqueiam a conversa desse grupo.
- Antes de abrir o WhatsApp, o grupo é consultado de novo. Uma mensagem separada por empresa lista os itens e quantidades, aponta para o perfil e pede disponibilidade e valores. A navegação usa `wa.me` com texto codificado; não há API de envio nem envio automático. O usuário confirma manualmente no WhatsApp.
- A projeção pública de empresa contém `contactWhatsapp` com número comercial brasileiro normalizado, destinado a esse contato. CNPJ, email, endereço detalhado, telefone administrativo e metadados de mídia continuam fora da projeção. Cadastro e edição informam que o número de WhatsApp é usado para pedidos de orçamento. Documentos legados e consentimento para publicação do contato devem ser conferidos antes da migração real.
- A identidade preta e dourada foi mantida; a revisão é responsiva por classes de layout existentes. Os protótipos locais da Home e do perfil foram consultados, mas não houve renderização visual no navegador.

## Validação nesta etapa

- `npm.cmd run build`: passou, com aviso de bundle acima de 500 kB.
- `node --test tests/cart.test.js`: 3/3 testes passaram para IDs/quantidades, agrupamento e bloqueio de itens indisponíveis, além de URL/mensagem de WhatsApp.
- `npm.cmd run test:unit --prefix functions`: 5/5 testes de projeção passaram.
- `npm.cmd run test:rules --prefix functions`: 6/6 suítes passaram no emulador.
- `npm.cmd run test:functions --prefix functions`: 2/2 testes passaram no emulador; a projeção agora inclui o contato comercial normalizado.
- ESLint direcionado aos arquivos novos e aos componentes de navegação passou. O lint geral do repositório já apresentava falhas fora deste fluxo.
- `npm.cmd run dev -- --host 127.0.0.1` iniciou em `http://127.0.0.1:5173/`; `/`, `/explorar`, `/carrinho` e `/empresas/exemplo` responderam HTTP 200. Isso confirma apenas o servidor e o fallback de rotas, não a execução React no navegador.
- A integração com o Chrome retornou `The browser access host is unavailable`; nenhum teste visual/funcional em desktop ou mobile foi declarado concluído.

## Pendências para o MVP e publicação

- Testar no navegador com dados de empresas reais ou fixtures do emulador: seleção, duas empresas, quantidade, itens desativados, abertura de `wa.me`, retorno ao carrinho, desktop e mobile. Conferir o resultado visual com os protótipos.
- Conferir no Firebase real regras, índices, Functions, documentos legados, números comerciais e plano. A publicação de projeções, migração, regras e Functions requer autorização específica.
- O corte de `VITE_PUBLIC_PROJECTIONS=true` continua pendente; enquanto desativada, as leituras públicas legadas ainda dependem das regras reais desconhecidas.
