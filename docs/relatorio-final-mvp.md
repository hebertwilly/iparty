## Registros anteriores da Sprint 7

Favoritos e avaliações foram adicionados localmente com identificação por empresa e cliente. As regras verificam autoria, papel, empresa ativa, nota inteira de 1 a 5 e comentário de até 500 caracteres. Avaliações são opiniões, não compras verificadas. O perfil exibe até 100 comentários; média e contagem usam agregação, e a lista de favoritos limita-se a 100 empresas. A busca faz uma agregação por empresa, com impacto potencial na cota.

O teste de regras sociais no emulador passou, incluindo autoria, nota inválida, campos extras e empresa inativa. No navegador desktop, favorito e avaliação foram criados, persistiram após recarga, a nota foi editada e os registros de teste removidos. Testes mobile e outros cenários permanecem pendentes. Passaram 17 testes unitários, integração de cadastro/login e teste de regras sociais; lint e build foram executados.

**Estado na data da revisão.** A arquitetura Spark foi implementada localmente. O corte de produção segue a [sprint de segurança](sprint-correcao-seguranca-firestore.md) e o [roteiro de publicação](plano-implantacao-mvp.md).

---

Validação desta alteração: 17 testes unitários, 7 testes de regras e 1 integração de cadastro/login passaram no emulador; lint e build passaram. O navegador confirmou cadastro sem CPF/telefone, sessão após recarga e login. A tentativa da jornada empresarial ampliada terminou com functions/deadline-exceeded; a regressão empresarial completa não foi confirmada nesta execução. As regras alteradas continuam locais e documentos legados de produção não foram modificados.

## Atualização do cadastro de clientes

O cadastro solicita nome completo, e-mail, senha e confirmação; telefone é opcional. Novos perfis não coletam CPF nem endereço. A localização de busca é independente do cadastro e permite cidade/UF ou geolocalização consentida. Perfis legados podem conter CPF e exigem avaliação posterior; nenhum dado de produção foi excluído. As regras ajustadas são locais e sua publicação exige aprovação.

# Relatório final de validação técnica do IParty

Atualizado em **16/11/2026** — TCC2 UTFPR. Este relatório registra a validação dessa data; a execução de 14/11 foi preservada em [histórico](historico/relatorio-final-mvp-2026-11-14.md). Não houve alteração da monografia no FastFormat nem publicação Git remota.

## Resultado executivo

Correções locais concluídas e verificadas: **30/30 testes locais**, **1/1 jornada adicional com Cloudinary real**, ESLint sem avisos e build aprovado. Maior chunk JS caiu de aproximadamente **1.005,67 kB para 432,37 kB** (redução de 57%; gzip de 289,97 para 136,37 kB). Nenhum chunk JS passou de 500 kB no build final.

**O Firebase de produção permanece inseguro e sem implantação da arquitetura preparada.** O projeto real foi confirmado e inspecionado, mas deploy, migração, alteração de preset e ativação de faturamento foram mantidos pendentes por decisão explícita do usuário, que escolheu permanecer no Spark. O [plano consolidado](plano-implantacao-mvp.md) continua preparado, sem autorização de execução. O MVP está demonstrável localmente; não declarar encerramento integral da segurança em produção.

Cloudinary real validado pelos services, com cinco arquivos identificados no ambiente Test e todas as gravações de documentos no Firebase emulado. O seletor de arquivos do navegador continua bloqueado pela extensão; upload pelo formulário não foi aprovado visualmente. Geolocalização real autorizada e validada no Chrome, com retorno de cidade/UF pelo BigDataCloud e persistência após recarga; nenhuma coordenada foi registrada nas evidências.

Evidências locais: detecção real (`evidencias/2026-11-16/geolocation-real.jpg`) e persistência após recarga (`evidencias/2026-11-16/geolocation-persisted.jpg`). Os originais ficam no acervo local. Trata-se de uma jornada manual adicional; a contagem automatizada permanece 30 testes locais + 1 jornada Cloudinary.

## A. Firebase real e segurança

| Item | Constatação de 16/11 |
| --- | --- |
| Conta/projeto | Conta operacional do projeto `PROJETO_FIREBASE`, correspondente à configuração local |
| Firestore | Banco (default), southamerica-east1 / São Paulo |
| Faturamento | Spark, sem upgrade executado; Console informa que Functions exige Blaze |
| Authentication | E-mail e senha habilitados. O ambiente local e os domínios padrão do Firebase estavam autorizados |
| Functions reais | Console exige upgrade; nenhuma lista de Functions disponível. Nenhuma Function publicada nesta execução |
| Índices | Um índice composto products/companyId asc + createdAt desc ativado; seis índices públicos adicionais preparados localmente |
| Regras publicadas | Leitura integral pública de companies/products; papel de users não protegido contra atualização; companyId de produto não é imutável |
| Teste anônimo real | Consulta retornou 2 empresas e 1 produto; users e coleções públicas/internas retornaram permission-denied |
| Legado real | 1 empresa sem slug; 0 slugs duplicados/inválidos, 0 divergências owner/UID e 0 produtos órfãos detectados no snapshot |
| Hosting | O site Firebase Hosting do projeto exibiu “Site Not Found”. A primeira publicação foi preparada e permanecia pendente |

Não foram feitas tentativas de explorar escrita indevida em dados reais. As sete verificações positivas/negativas de regras ocorreram no emulador: visitante/cliente/proprietário, papel e IDs imutáveis, escrita pública negada, ownership, cadastro e bloqueio de itens indisponíveis. Os gatilhos e a callable também passaram localmente. Esses resultados não comprovam proteção publicada.

O backup real capturado é **parcial**, restrito às duas coleções atualmente legíveis de forma anônima. Está ignorado pelo Git em backups/production-readonly-2026-11-16, com manifesto SHA-256 validado. Não contém users, Auth, subcoleções ou originais Cloudinary. Não foi usado dado real em teste destrutivo.

O snapshot foi validado **offline**, sem escrita remota: após planejar um slug ausente, produziu 2 projeções empresariais e 1 de produto, preservando IDs, relacionamentos e URLs de mídia e excluindo campos privados. O snapshot original permaneceu idêntico. O plano privado de reparo está em backups/production-plan-2026-11-16; é apenas simulação. A migração real não ocorreu.

Novo backup recursivo autenticado preparado em scripts/backup-firestore.mjs; o teste com dados sintéticos descobriu subcoleção sob ancestral ausente e restaurou Timestamp, GeoPoint, bytes e referência. Requer credencial oficial e congelamento de gravações para snapshot consistente; não exporta Auth ou mídia externa. O plano exige cobrir essas lacunas antes do corte.

## B. Cloudinary

- Ambiente Cloudinary `CLOUDINARY_TESTE` (**Test**), no plano Free e abaixo da cota antes dos testes. O plano foi mantido.
- O `PRESET_TESTE` era **unsigned**, com sobrescrita desativada, IDs automáticos e pasta configurada. Os formatos permitidos e as transformações não estavam configurados. A pasta definida pelo preset prevaleceu sobre a subpasta solicitada pelo teste.
- **Cinco uploads reais**, cada um com 2.956 bytes: logo, capa, galeria, produto e imagem substituta. Os services reais salvaram referências no emulador e as projeções refletiram logo/capa/galeria/produto atualizado. A remoção da referência da galeria foi conferida no documento e na projeção.
- Arquivos TXT e imagem acima de 5 MB foram rejeitados no cliente. Falha HTTP e falha de transporte injetada foram verificadas no teste local. Não se alegou simular uma queda do Cloudinary real.
- Nenhum arquivo preexistente foi excluído. Os cinco novos arquivos continuam na conta para rastreabilidade: registro dos assets (`evidencias/2026-11-16/cloudinary-test-assets.json`). Remover uma referência da galeria **não exclui o arquivo Cloudinary**.
- Restrições remotas de formatos dependem de aprovação. Validação MIME e limite 5 MB do frontend são contornáveis por clientes externos. O serviço não oferece limite por preset; unsigned continua sujeito a abuso de quota. Upload assinado por backend permanece evolução para operação pública sustentada.

## C. Correções e jornadas do sistema

1. Rotas de páginas passaram a usar lazy/Suspense, com feedback de carregamento. Inicialização Firebase dividida em app/auth/config; o perfil do usuário é importado sob demanda, preservando a sessão. Landing anônima deixa de carregar Firestore/Functions de imediato.
2. Functions e callable cliente alinhadas a southamerica-east1. Triggers com retry:true reconciliam o estado atual. Produto com companyId malformado é ocultado sem gerar repetição interminável por referência inválida.
3. Projeções filtram objetos em campos públicos escalares/categorias e aceitam somente tipos de data apropriados em createdAt, evitando transportar objetos administrativos para a publicação.
4. Exclusões de produto e galeria usam diálogo acessível no próprio aplicativo, com foco inicial em Cancelar, bloqueio enquanto processa e identidade preta/dourada. Cancelamento e confirmação foram observados no Chrome.
5. Perfil inexistente/inativo tem retorno à exploração. Falha de consulta mostra mensagem e Tentar novamente; teste controlado negou acesso apenas no emulador, restaurou as regras locais e conferiu recuperação.
6. A localização informa o envio de coordenadas ao BigDataCloud antes da permissão. O usuário autorizou o teste real. Após conceder “Permitir desta vez” no Chrome, a detecção retornou cidade/UF e persistiu após recarga. A tentativa anterior, ainda sem permissão concedida, exibiu timeout tratado. As coordenadas foram usadas pelo navegador/provedor conforme consentimento e não foram registradas em logs ou documentos.

### Interface efetivamente executada em 16/11

| Jornada | Resultado / limite |
| --- | --- |
| Login empresarial existente | Aprovado com conta sintética previamente cadastrada; dashboard abriu com sessão e indicadores |
| Logout empresarial | Aprovado; retornou à tela de login |
| Pesquisa administrativa mobile | Termo inexistente mostrou vazio; “Buffet” retornou o produto; largura efetiva medida 390 px, sem overflow nesse estado |
| Datas indisponíveis | Incluída 26/12/2026, salva, reaberta; removida e substituída por 31/12/2026; persistência conferida ao reabrir. O seletor automatizado precisou de edição por teclado para emitir mudança |
| Excluir produto | Cancelar preservou o anúncio; confirmar removeu e mostrou catálogo vazio; perfil público deixou de listar o produto |
| Excluir imagem da galeria | Confirmação reduziu 10 para 9 imagens; dashboard e perfil público refletiram a redução |
| Empresa inexistente/inativa | Ambas ocultas com “Empresa não encontrada” e link de exploração |
| Carregamento/erro/recuperação | Fallback de rota observado; permission-denied induzido no emulador produziu erro tratado; Tentar novamente recuperou o perfil após restaurar regras |
| Carrinho/WhatsApp | Duas empresas, quantidade 2+1 persistida após recarga e mensagens separadas; URL abriu WhatsApp com telefone de fixture e texto legível, sem envio |
| Busca pública | Pesquisa “Empresa Demo 02” filtrou para uma empresa no DOM; testes anteriores de categorias/paginação foram preservados |
| Upload visual logo/capa/galeria/produto | **Pendente**: fileChooser.setFiles bloqueado pela permissão de arquivos da extensão Chrome, apesar da habilitação informada pelo usuário. Não contornado |
| Cloudinary real pelos services | Aprovado, conforme seção B; não equivale ao upload visual pelo formulário |
| Geolocalização real | **Aprovada manualmente** no Chrome: permissão temporária, cidade/UF detectadas pelo fluxo BigDataCloud e persistência após recarga. O filtro de demonstração anterior foi restabelecido ao final |

As capturas e a medição efetiva desta sessão confirmam a interface mobile de 390 px. A tentativa de aplicar override 320 px não mudou innerWidth de forma verificável; não é registrada como validação nova de 320 px. Evidências anteriores desktop/320/390 permanecem no histórico, sem generalização a aparelho físico. Identidade e composição foram comparadas com os protótipos disponíveis na validação anterior e preservadas nas alterações atuais. Não houve erro de execução inesperado nos fluxos normais observados; permission-denied do cenário induzido é esperado.

### Situação dos requisitos

RF-01 a RF-06, RF-10, RF-13, RF-15 a RF-18, RF-20, RF-21, RF-25 a RF-32: implementados e validados nos cenários locais descritos neste relatório e no histórico. RF-10 inclui compatibilidade offline com o legado real, sem migração de produção. RF-22/RF-23 tiveram contagens 1→0 produto e 10→9 imagens conferidas; não são métricas de conversão. RF-24 exibe avaliação armazenada, sem fluxo de criação de avaliações.

RF-07: persistência e publicação seletiva locais aprovadas; revisar telefone comercial real antes do corte. RF-08/RF-09/RF-11/RF-14/RF-19: services com Cloudinary real aprovados; seleção/upload pelo formulário permanecem sem validação visual completa. RF-12: exclusão de referência validada visualmente; não há exclusão do arquivo remoto. RF-33: geolocalização real implementada e validada manualmente, com consentimento e persistência. RF-34: arquitetura local validada; segurança publicada pendente.

Pagamentos, chat interno, envio automático WhatsApp, reservas automáticas, histórico de pedidos e coleta de avaliações/conversões não foram implementados. Datas indisponíveis não constituem um sistema de reservas. Página individual de produto não integra esta entrega; seleção ocorre no perfil empresarial.

## D. Qualidade e evidências

| Verificação | Resultado |
| --- | --- |
| ESLint completo, --max-warnings=0 | Aprovado |
| Unitários: carrinho, galeria, projeções, backup e slugs | 15/15 |
| Security Rules | 7/7 |
| Functions: callable, gatilhos e concorrência | 3/3 |
| Migração/reversão, legado e backup recursivo | 3/3 |
| Upload HTTP local, tipo/tamanho e transporte | 1/1 |
| Services reais com Firebase emulado e upload simulado | 1/1 |
| Total da bateria local | **30/30** |
| Jornada opt-in com Cloudinary Test real | **1/1** adicional, cinco uploads |
| Build padrão e build com flags seguras | Aprovados; maior JS 432,37 kB; sem aviso >500 kB |

Runtime Node 22.23.5, JDK 21, Auth/Firestore/Functions em loopback. Os avisos MetadataLookupWarning dos testes Admin não impediram execução; negativas de acesso fazem parte dos cenários esperados. Logs ficam ignorados pelo Git. Resumo com hashes dos logs (`evidencias/2026-11-16/validation-summary.json`) e compatibilidade offline (`evidencias/2026-11-16/legacy-compatibility.json`) contêm apenas contagens/resultados, sem documentos privados.

Capturas preservadas no acervo local: diálogo de produto (`evidencias/2026-11-16/confirmacao-exclusao-produto-mobile.jpg`), diálogo da galeria (`evidencias/2026-11-16/confirmacao-galeria-mobile.jpg`), busca administrativa (`evidencias/2026-11-16/produtos-busca-mobile.jpg`), agenda (`evidencias/2026-11-16/datas-indisponiveis-mobile.jpg`), empresa inativa (`evidencias/2026-11-16/empresa-inativa-mobile.jpg`), erro controlado (`evidencias/2026-11-16/perfil-erro-controlado-mobile.jpg`), carrinho (`evidencias/2026-11-16/carrinho-duas-empresas-mobile.jpg`), WhatsApp sem envio (`evidencias/2026-11-16/whatsapp-mensagem-teste.jpg`), regras reais (`evidencias/2026-11-16/firebase-published-rules.jpg`) e preset (`evidencias/2026-11-16/cloudinary-preset.jpg`).

### Reprodução

Iniciar scripts/start-emulators.ps1 e a simulação HTTP Postman local descrita em docs/validacao-local.md; executar scripts/validate-local.ps1 com Node 22. Esse runner agora inclui a jornada de services e os três ensaios de migração/backup. npm run dev:emulator usa somente Firebase emulado e upload HTTP local por padrão.

Na validação de 16/11, uma execução opt-in usou o Cloudinary Test e criou cinco novos assets. Essa jornada permanece registrada como evidência histórica. Os comandos atuais `npm run dev:emulator` e `npm run test:services` usam apenas os emuladores locais e a simulação HTTP de upload. O build usa `npm run build`.

## E. Prontidão para o TCC2 e pendências

Há evidências suficientes para escrever implementação, arquitetura e resultados **locais**, além do ensaio externo de Cloudinary. O MVP não deve ser descrito como totalmente finalizado em produção. O usuário decidiu manter produção pendente e permanecer no Spark. Autenticação oficial CLI/Admin, backup abrangente, eventual Blaze, corte coordenado e testes reais de permissões só serão executados se essa decisão for revista expressamente. Permanecem os testes visuais de seleção/upload; a geolocalização real foi concluída. A configuração unsigned precisa da restrição proposta e do registro explícito de seu risco residual.

Nenhum commit foi misturado ao trabalho preexistente extenso do usuário; histórico e alterações foram preservados. Não houve push. Decisão explícita registrada: manter produção pendente e Spark; teste de geolocalização autorizado e concluído. Nenhuma mudança remota de configuração foi feita.
