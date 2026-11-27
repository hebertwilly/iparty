# Relatório final de validação local do MVP IParty

Data: 14/11/2026. Projeto TCC2 — UTFPR. Este relatório é a referência de estado atual; os registros datados das sprints e auditorias anteriores são históricos.

## Resultado executivo

O MVP possui implementação local dos fluxos essenciais, correções de segurança e funcionamento, testes automatizados aprovados e evidências reais de navegação em desktop e em larguras mobile. **Não está implantado nem validado em produção.** Também não houve aprovação completa dos fluxos visuais de upload e exclusão por diálogo.

É possível avançar à escrita acadêmica usando os resultados locais aqui delimitados. Não descrever a segurança de produção, o Cloudinary real ou jornadas visuais incompletas como concluídos. A demonstração dos fluxos validados é viável nos emuladores; antes da apresentação final, concluir os testes manuais pendentes e decidir a implantação.

## Resumo técnico

- SPA React 19, Vite 8, JavaScript/JSX, Tailwind CSS 4, React Router e schemas Zod.
- Firebase Authentication, Cloud Firestore, Security Rules e Cloud Functions v2. Runtime validado: Node 22.23.5. Região local explicitada nas três Functions: us-central1; máximo de 10 instâncias configurado, sem publicação.
- Organização preservada em pages, components, hooks, contexts, services, routes, schemas, utils e firebase. AuthProvider e CartProvider compartilham sessão e seleção. O carrinho existente foi evoluído, sem implementação paralela.
- Coleções administrativas: users, companies e products. Projeções: publicCompanies e publicProducts. Reservas internas: slugReservations. IDs públicos coincidem com os documentos de origem.
- Cloudinary para mídia em produção; ViaCEP para endereço; geolocalização do navegador e BigDataCloud para geocodificação reversa; WhatsApp por link com mensagem preenchida, sem envio automático.
- No modo emulador, Auth/Firestore/Functions usam exclusivamente demo-iparty-rules e loopback. O upload usa uma simulação HTTP Postman local. Não há conexão de escrita com Cloudinary real nesse modo.

## Classificação dos requisitos

As classificações abaixo indicam o ambiente e a evidência disponíveis. “Implementado e validado” refere-se aos cenários locais executados, sem estender a conclusão ao Firebase publicado.

| Requisito | Classificação | Evidência / limite |
| --- | --- | --- |
| RF-01 — Cadastro de cliente | Implementado e validado | Navegador criou conta sem endereço e abriu dashboard; regras e sessão verificadas. |
| RF-02 — Cadastro de empresa | Implementado e validado | Navegador, duas categorias, ViaCEP e callable local; reserva de slug. |
| RF-03 — Autenticação | Implementado e validado | Service real: login positivo e senha incorreta; sessão recarregada no navegador após cadastro. Login existente pela tela ainda merece repetição manual. |
| RF-04 — Logout | Implementado e validado | Menu do cliente no navegador e service real; não houve repetição completa do botão empresarial. |
| RF-05 — Edição de perfil | Implementado e validado | Descrição salva e mantida após recarga; regras do proprietário. |
| RF-06 — Categorias empresariais | Implementado e validado | Duas categorias no cadastro e no painel; persistência confirmada. |
| RF-07 — Contatos empresariais | Implementado sem validação completa | Persistência e publicação seletiva testadas; conferir número comercial real antes do corte. |
| RF-08 — Upload de logo | Implementado sem validação completa | Service real com mock HTTP e persistência no emulador; seletor de arquivos e Cloudinary real pendentes. |
| RF-09 — Upload de capa | Implementado sem validação completa | Mesmo limite de RF-08. |
| RF-10 — Slug único | Implementado e validado | Callable, idempotência, concorrência de dois cadastros, reservas e colisão de migração. Dados reais pendentes. |
| RF-11 — Publicar imagens na galeria | Implementado sem validação completa | Transações e projeção testadas pelos services; upload visual pendente. |
| RF-12 — Remover imagem da galeria | Implementado sem validação completa | Services e teste de imagem legada aprovados; diálogo no navegador ficou sem resultado observável após timeout. |
| RF-13 — Galeria pública | Implementado e validado | Navegador exibiu URLs legadas/objetos, galeria completa e ordenação recente. |
| RF-14 — Criar produto/serviço | Implementado sem validação completa | Service real com upload simulado, regras e projeção passaram; formulário exige imagem e seu seletor permaneceu bloqueado. |
| RF-15 — Editar produto | Implementado e validado | Preço alterado de 500 para 650 na interface e conferido no perfil público. |
| RF-16 — Excluir produto | Implementado sem validação completa | Service real, regras e remoção da projeção aprovados; confirmação visual ainda pendente. |
| RF-17 — Ativar/desativar produto | Implementado e validado | Interface alternou status e perfil público refletiu remoção/republicação. |
| RF-18 — Pesquisa administrativa de produtos | Implementado sem validação completa | Campo mobile incluído e renderizado; busca por texto ainda requer repetição visual após a correção. |
| RF-19 — Imagens de produtos | Implementado sem validação completa | Upload HTTP simulado e persistência testados; Cloudinary real e seletor visual pendentes. |
| RF-20 — Datas indisponíveis | Implementado sem validação completa | Formulário/schema existentes; não houve jornada visual completa de datas. Não há reserva automática. |
| RF-21 — Dashboard empresarial | Implementado e validado | Navegador após cadastro; acessos por papel e navegação. |
| RF-22 — Indicadores de produtos | Implementado sem validação completa | Consulta implementada; painel observado com zero, sem validar todas as contagens após CRUD. |
| RF-23 — Indicadores de galeria | Implementado sem validação completa | Mesmo limite de RF-22. |
| RF-24 — Indicador de avaliações | Implementado sem validação completa | Exibe valores armazenados; não existe cadastro/coleta de avaliações nesta entrega. |
| RF-25 — Indicador de categorias | Implementado e validado | Dashboard exibiu duas categorias após cadastro. |
| RF-26 — Contato via WhatsApp | Implementado e validado | Navegação real para página do WhatsApp com número de fixture e mensagem; nenhum envio. Viewport mobile não equivale a aparelho físico. |
| RF-27 — Mensagem por produto/serviço | Implementado e validado | Quantidade, acentos, encoding e separação de duas empresas; testes unitários e navegador. |
| RF-28 — Home pública | Implementado e validado | Acesso sem login, cidade persistida, categoria (14 para 7), pesquisa, A–Z/Z–A, paginação de 12 e cards. Ordenação por avaliação não exercitada integralmente. |
| RF-29 — Perfil por slug e últimos eventos | Implementado e validado | Nome, descrição, cidade/UF, catálogo, galeria; três imagens por página e três páginas no desktop; uma por página no mobile. Casos inexistente/inativo não tiveram toda a jornada visual. |
| RF-30 — Carrinho sem login | Implementado e validado | Duas empresas, quantidade, persistência, remoção, vazio, alteração de preço e produto desativado; revisão novamente antes de abrir WhatsApp. |
| RF-31 — Recuperação de senha | Implementado e validado | Tela e solicitação no Auth Emulator; entrega de email e redefinição real não foram executadas. |
| RF-32 — Localização manual | Implementado e validado | Curitiba/PR e persistência após recarga; indisponibilidade de armazenamento tratada no código. |
| RF-33 — Geolocalização automática | Implementado sem validação completa | Código presente; não houve obtenção real das coordenadas nem validação do provedor reverso nesta execução. |
| RF-34 — Separação de dados privados/públicos | Implementado sem validação completa | Regras, Functions e consultas testadas localmente. Produção, migração real e corte das flags pendentes. |

Avaliações completas, pagamentos, chat interno, reservas automáticas, histórico de pedidos e coleta de métricas de conversão: **não implementados** no escopo atual. Campos numéricos preparados não comprovam coleta de métricas. Página individual de produto não foi adicionada; a seleção ocorre no perfil da empresa.

## Correções realizadas

1. Recuperação de senha com rota funcional; fallback para rota desconhecida; link empresarial do rodapé corrigido.
2. Cadastro atualiza o perfil da sessão antes de abrir a área protegida. Respostas antigas de autenticação e de consultas por proprietário são descartadas. Logout foi disponibilizado no menu do cliente.
3. Lint configurado por ambiente, sem varrer ferramentas, dependências, backups ou distribuição. Imports sem uso removidos, contexto/hook separados e efeitos/memoização corrigidos sem desabilitar regras indiscriminadamente.
4. Perfil empresarial usa rascunho derivado do documento: atualização de mídia não apaga edição de texto em andamento. Componentes de formulário usam labels associados a campos; grupos de botões deixam de estar dentro de labels.
5. Cidade/UF passaram do service ao perfil público. Galeria tolera entradas inválidas, preserva datas ISO/Timestamp e ordena do mais recente ao mais antigo. Logo/capa administrativos também aceitam URL legada.
6. Remover mídia por chave indefinida não é mais permitido. Remoção de uma URL legada conserva as demais imagens; operações continuam transacionais.
7. Carrinho usa leituras do servidor, mostra preços atuais e exige nova revisão quando título/preço mudam. O aviso persiste após a atualização; há repetição em caso de erro de consulta. Produtos desativados ou removidos bloqueiam o grupo.
8. Regras de leitura direta do carrinho verificam o estado administrativo atual de empresa/produto, sem expor esses documentos. A callable limita entradas, rejeita nome sem slug e ignora campos protegidos enviados pelo cliente.
9. Cabeçalho empresarial preserva logo no mobile. Ações do catálogo, antes cortadas, agora ficam visíveis; busca mobile, controles de galeria touch e tratamento de falhas de ações foram acrescentados.
10. Upload central valida tipo/tamanho, timeout e formato de resposta. Simulação HTTP local permite verificar multipart e falha sem escrever no Cloudinary real.
11. Backup da migração preserva tipos Firestore, tem manifesto SHA-256 e validação de projeto. Reversão restaura somente projeções/reservas e exige backup preventivo. Não altera fontes nem imagens.

## Qualidade: execução final

| Verificação | Resultado |
| --- | --- |
| ESLint completo com max-warnings=0 | Aprovado, sem erros ou avisos |
| Unitários: carrinho, galeria, projeções, backup | 13/13 |
| Security Rules no Firestore Emulator | 7/7 |
| Functions: gatilhos, callable, cadastros concorrentes | 3/3 |
| Migração, idempotência, reversão e colisão | 1/1 |
| Upload real do service contra mock HTTP | 1/1 |
| Jornada dos services reais do frontend | 1/1 |
| Total de testes automatizados | **26/26**, sem falhas ou testes pulados |
| Build Vite | Aprovado; aviso de chunk JS de aproximadamente 1 MB |

A jornada adicional executou register/login/logout reais do service, senha incorreta, callable de empresa, upload multipart simulado, logo, capa, inclusão/remoção de imagem legada, criação/edição/ativação/desativação/exclusão de produto, consulta pública por filtros e negativa de leitura administrativa após logout. Substituiu apenas a fronteira de configuração do Vite pelo app de teste; não simulou os services de domínio.

Logs locais estão em docs/evidencias e são ignorados pelo Git por poderem conter dados de fixtures. O resumo JSON e os hashes dos arquivos testados acompanham a evidência. Os avisos de MetadataLookupWarning não impediram os testes; as negativas PERMISSION_DENIED são cenários esperados das regras. Node 22 foi usado nos testes finais e no processo de Functions, resolvendo a divergência anterior com Node 24.

## Testes visuais e evidências

Foram consultados os protótipos existentes de Home e perfil. A navegação real ocorreu em Chrome com viewports desktop e mobile de 390 px; o cadastro de cliente também foi inspecionado em 320 px. Preservada a identidade preta/dourada e a composição existente. As medições realizadas não indicaram rolagem horizontal nas telas verificadas; isso não cobre todas as combinações de texto/dados.

- [Perfil desktop](evidencias/perfil-desktop.jpg): capa, identidade, eventos, catálogo e galeria.
- [Home mobile](evidencias/home-mobile.jpg): localização e categorias.
- [Carrinho mobile](evidencias/carrinho-mobile.jpg): revisão por empresa.
- [Preço atualizado](evidencias/preco-atualizado.jpg): novo valor e bloqueio até revisão.
- [Item desativado](evidencias/item-desativado.jpg): solicitação bloqueada.
- [WhatsApp preenchido](evidencias/whatsapp-preenchido.jpg): destino e mensagem da fixture, sem envio.
- [Catálogo empresarial mobile](evidencias/catalogo-empresa-mobile.jpg): ações acessíveis após correção.

Limitações observadas: a extensão recusou setFiles mesmo após o usuário informar que habilitou o acesso a arquivos; a inspeção de chrome://extensions foi bloqueada pela política do navegador. Nenhuma tentativa de contornar essa restrição foi feita. Depois do diálogo de exclusão da imagem de teste, a integração passou a apresentar timeout, inclusive ao consultar o estado. Portanto, o resultado dessa exclusão visual **não foi confirmado**. O navegador não é considerado aprovado para uploads, todos os diálogos ou todas as jornadas. As leituras de console nos pontos verificados não mostraram erros de aplicação; não houve aprovação global do console após todas as mudanças.

## Segurança e Firebase real

Project ID local configurado: iparty-2c098. A abertura do Console desse projeto retornou “o projeto não existe ou você não tem permissão para listar apps no projeto”. A CLI local também informou ausência de autenticação. Assim, o ID **não foi confirmado no Console**, e não foi possível auditar regras, documentos legados, índices, Functions, região do banco, faturamento ou projeções publicadas.

Nenhuma regra, Function, índice, cobrança ou documento real foi alterado. Não foi produzido backup real. As flags de produção não foram ativadas. Sem VITE_PUBLIC_PROJECTIONS e VITE_SECURE_COMPANY_CREATE, os fluxos legados continuam existentes; não são uma autorização para publicar regras restritas isoladamente.

Proteções locais demonstradas: papel imutável, empresa/produto vinculados ao titular, companyId protegido, visitante/cliente sem dados administrativos, escrita pública negada, reservas protegidas, callable com UID/email do token, convergência das projeções e bloqueio da leitura direta quando a origem é desativada/excluída. A listagem pública é uma projeção eventual; pode permanecer visualmente antiga até o trigger executar. Na solicitação, leituras diretas e nova revisão reduzem essa janela, sem constituir reserva ou garantia transacional de disponibilidade futura.

Simulação de migração: quatro alterações em fixture isolada (criações e remoção de projeção antiga), aplicação, repetição com zero alterações e restauração do estado anterior. Fontes administrativas permaneceram iguais. Colisão de slug bloqueou escrita. Backups e relatórios ficaram em backups/migration-* com nomes de projeto demo; não contêm dados de produção.

O JSON de backup cobre as seis coleções de primeiro nível utilizadas pelo MVP, sem prometer subcoleções, contas do Authentication ou arquivos Cloudinary. Um backup real abrangente requer inventário/exportação gerenciada, política de acesso e restauração ensaiada. Consulte o [plano de implantação](plano-implantacao-mvp.md).

## Entrega, bloqueios e prontidão

Obrigatórios antes de declarar a conclusão técnica total:

1. Restabelecer leitura do projeto real e confirmar a identidade do projeto; revisar dados legados, contatos, slugs e índices.
2. Concluir os testes visuais de upload, criação com imagem, exclusões e login existente; testar geolocalização e datas. Validar Cloudinary real num ambiente de teste apropriado, incluindo limites do preset unsigned.
3. Aprovar e executar o plano único de infraestrutura, backup, Functions/índices, migração, regras e frontend. Validar positivos e negativos no ambiente publicado.
4. Registrar evidência de pós-implantação e atualizar a classificação das funcionalidades somente após execução.

Limitações aceitas do escopo: WhatsApp manual; orçamento sem pagamento/reserva; seleção no perfil; métricas e avaliações completas fora do MVP; sincronização eventual; filtros/paginação de apresentação com consulta atual em memória; otimização do bundle ainda pendente. A ausência de índice no emulador não comprova sua presença em produção.

Para atualizar o TCC2, usar este relatório, a modelagem, a arquitetura e as sprints revisadas, distinguindo evidência local, simulação e produção. Não houve alteração da monografia no FastFormat, publicação remota ou commit que misturasse as alterações preexistentes do usuário.
