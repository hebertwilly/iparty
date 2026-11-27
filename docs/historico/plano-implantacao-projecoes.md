> Registro histórico da proposta de projeções, substituída pela [correção Spark](../sprint-correcao-seguranca-firestore.md).

## Rascunho de transição Spark — ainda não executável

A meta atual é manter Spark, sem Functions e sem faturamento. O plano anterior com Blaze permanece abaixo apenas como histórico e não tem autorização. A migração gratuita ainda depende de implementação e validação local completa; não realizar deploy a partir deste rascunho.

1. Inventariar campos reais e obter backup verificável de Firestore, subcoleções, Authentication e mídia, sem registrar dados pessoais na documentação. Preservar o snapshot e ensaiar recuperação isolada.
2. Projetar documentos públicos com listas estritas de campos; mover CNPJ e outros dados privados para documentos restritos ao proprietário e separar notas internas de produtos. Definir tratamento de CPF legado sem exclusão automática.
3. Implementar cadastro empresarial sem Functions e reserva transacional de slug com regras que protejam propriedade, unicidade e escritas parciais. Adaptar CRUD e testar condições de corrida e limites de Security Rules.
4. Ensaiar migração idempotente, integridade de imagens e relacionamentos, regras e índices no Emulator Suite; verificar funções existentes, favoritos, avaliações, carrinho e clientes legados.
5. Preparar manutenção coordenada: congelar escritas, fazer backup final, negar acesso a dados privados legados, migrar, publicar índices e regras seguras e então frontend compatível no Hosting. Não reabrir se qualquer verificação falhar.
6. Testar leitura anônima e acesso de clientes/proprietários em produção somente após autorização específica; conferir cotas Spark e Cloudinary Free.
7. Se ocorrer falha, manter manutenção e restauração compatível com o backup testado; não restabelecer regras públicas que exponham dados privados. Confirmar previamente recuperação de usuários Auth e mídia.

---

## Sprint 7 — andamento local, arquitetura Spark incompleta

Favoritos e avaliações foram adicionados localmente com identificação por empresa e cliente. As regras verificam autoria, papel, empresa ativa, nota inteira de 1 a 5 e comentário de até 500 caracteres. Avaliações são opiniões, não compras verificadas. O perfil exibe até 100 comentários; média e contagem usam agregação, e a lista de favoritos limita-se a 100 empresas. A busca faz uma agregação por empresa, com impacto potencial na cota.

O teste de regras sociais no emulador passou, incluindo autoria, nota inválida, campos extras e empresa inativa. No navegador desktop, favorito e avaliação foram criados, persistiram após recarga, a nota foi editada e os registros de teste removidos. Testes mobile e outros cenários permanecem pendentes. Passaram 17 testes unitários, integração de cadastro/login e teste de regras sociais; lint e build foram executados.

**Publicação não está pronta:** o cadastro empresarial e a sincronização das projeções ainda dependem de Functions. companies contém CNPJ e dados administrativos; products contém notas e agenda. Não abrir leitura integral dessas coleções sem migração e separação dos campos. Permanecem a arquitetura Spark, reserva segura de slugs, migração, testes completos e plano de corte gratuito. O timeout functions/deadline-exceeded anterior não foi resolvido. Regras sociais são locais e não foram publicadas; as regras atuais de produção ainda expõem documentos administrativos.

---

# Plano consolidado de implantação — produção adiada pelo usuário

Atualizado em 16/11/2026. **Nenhum deploy, migração, alteração de regras/preset ou faturamento real foi executado.** A seção 3.4 da solicitação do usuário exige aprovação explícita deste plano antes dessas ações. O acesso autenticado ao Console não substitui essa aprovação nem fornece credenciais à CLI/Admin SDK.

## Decisão explícita do usuário — 16/11/2026

O usuário escolheu **“Manter produção pendente”** e **“Manter Spark por enquanto”**. Portanto, nenhuma publicação, migração, mudança de preset, contratação ou upgrade está autorizada nesta execução. O plano abaixo fica como preparação para eventual retomada; não é uma solicitação de confirmação em aberto. O teste de geolocalização foi autorizado separadamente e concluído no Chrome, sem registros de coordenadas.

## Destino e estado confirmado

- A conta operacional abriu o projeto `PROJETO_FIREBASE`, correspondente à configuração local. Firestore (default), **southamerica-east1 / São Paulo**, plano **Spark**.
- Authentication: e-mail e senha habilitados. O ambiente local e os domínios padrão do Firebase estavam autorizados. A orientação era preservar senhas e domínios.
- Console Functions exige upgrade para Blaze; nenhum conjunto de Functions foi listado. Código preparado para Node 22, região southamerica-east1, maxInstances 10 por função, sem minInstances explícito. A callable do frontend usa a mesma região.
- Regras publicadas permitem leitura anônima integral de companies e products; users só permite acesso ao próprio UID, mas não protege o papel contra atualização. companyId pode ser alterado pelo dono atual de um produto. Regras capturadas em evidencias/2026-11-16/firestore-published.rules.
- Leitura real somente-leitura: **2 companies, 1 product**, uma empresa sem slug; sem duplicidade de slug, divergência de owner/UID ou produto órfão detectados. users e coleções públicas/internas negaram consulta anônima; isso não prova que estejam vazias.
- Um índice composto publicado de products (companyId asc, createdAt desc e nome implícito) está ativado. Arquivo local mantém esse índice e acrescenta **6 índices públicos**; não remover índices existentes.
- O site Firebase Hosting do projeto mostrou “Site Not Found”. A proposta previa a primeira publicação nesse site, com rewrites para SPA. A existência de outra hospedagem ou domínio seria verificada antes do corte.
- Cloudinary `CLOUDINARY_TESTE` (**Test**), no plano Free e abaixo da cota antes do teste. O `PRESET_TESTE` era **unsigned**, com sobrescrita desativada, IDs automáticos não previsíveis e uma pasta de mídia configurada. Formatos permitidos, transformações e controle de acesso estavam vazios. O preset impôs a pasta configurada aos arquivos de teste, apesar da subpasta enviada pelo cliente.

## Custos e autorização financeira

Blaze é pré-requisito para publicar Cloud Functions. O proprietário precisa vincular uma conta de faturamento e concluir pessoalmente qualquer contratação/aceite. A aprovação técnica não autoriza automaticamente essa contratação. Não há garantia de custo zero: execução, leituras/escritas, Eventarc, build/Artifact Registry, tráfego e Hosting podem ser cobrados conforme consumo/região. maxInstances limita escala por função, não o gasto total. Alertas de orçamento não interrompem a cobrança. Definir orçamento/alertas e retenção de artefatos antes do primeiro deploy; não habilitar assinatura paga Cloudinary. Ver [requisitos das Functions](https://firebase.google.com/docs/functions/get-started), [regiões](https://firebase.google.com/docs/functions/locations) e [preços](https://firebase.google.com/pricing).

## Backup obrigatório antes de qualquer escrita

O snapshot existente em backups/production-readonly-2026-11-16 é **parcial**: somente companies/products, SHA-256 validado, sem users/Auth/subcoleções/arquivos Cloudinary. Não é condição suficiente para executar a migração.

1. Obter autenticação oficial Firebase CLI e credencial Admin SDK/ADC com privilégios necessários, sem extrair tokens do navegador nem criar chaves no frontend. CLI ainda não tem sessão de deploy confirmada. Qualquer login interativo fica com o usuário quando necessário.
2. Congelar alterações administrativas durante o snapshot e o corte. Executar functions/backup-firestore.mjs --project PROJETO_FIREBASE --output-dir backups/production-precut-DATA-HORA. A rotina só lê, percorre coleções/subcoleções inclusive ancestrais sem documento e valida manifesto/tipos/contagens. Não é exportação consistente em um único instante; exige congelamento. Se optar por export gerenciado, aprovar previamente bucket/custos.
3. Exportar Authentication por mecanismo oficial autenticado, incluindo os parâmetros necessários para restauração de senhas, armazenado apenas em diretório ignorado e protegido. Inventário simples de usuários não restaura senhas. Não registrar esse conteúdo em evidências versionadas.
4. Inventariar mídia original, URLs/public IDs e preset Cloudinary; manter os arquivos originais existentes e o acesso à conta. Arquivar mídia relevante com acesso restrito ou registrar explicitamente a lacuna. JSON Firestore não contém os arquivos externos.
5. Arquivar regras/índices/configuração e confirmar contagens e checksum após o congelamento. Executar restauração em ambiente isolado antes de prosseguir. Parar se aparecerem dados/campos/conflitos não contemplados no plano revisado.

## Ordem e alcance da implantação proposta

| Etapa | Operação autorizável | Condição de avanço |
| --- | --- | --- |
| 1 | Aprovação técnica, autenticação oficial, ativação de Blaze pelo proprietário e backup acima | Sem backup verificável e aprovação financeira específica, não avançar |
| 2 | Abrir janela de manutenção e executar corte coordenado de página de manutenção + regras temporárias que negam todo acesso SDK de cliente | firebase.maintenance.json e deployment/firestore.maintenance.rules preparados; usuários serão temporariamente impedidos de ler/gravar. Admin SDK permanece privilegiado. Não aplicar regras restritivas isoladamente durante uso normal |
| 3 | Publicar os índices de firestore.indexes.json e aguardar todos prontos | Preservar o índice administrativo já publicado; conferir configurações reais, não aceitar remoções automáticas |
| 4 | Planejar e aplicar **um reparo de slug legado**, após novo backup e conferência de fingerprint | functions/repair-legacy-slugs.mjs simula por padrão; aplicação escreve apenas slug/updatedAt e reserva. Recusa origem alterada e colisão concorrente; não muda imagens/contatos/IDs |
| 5 | Simular e aplicar projeções e reservas com functions/migrate-public.mjs | Esperado no snapshot atual: 2 publicCompanies, 1 publicProduct e 2 reservas. Fonte preservada, salvo o reparo explicitado. Parar em colisão/contagem divergente. Scripts exigem --project, --allow-production e IPARTY_ALLOW_PRODUCTION_MIGRATION=YES além de --apply; flags não substituem aprovação |
| 6 | Publicar **createCompanyProfile**, **syncPublicCompany**, **syncPublicProduct**, Functions v2 Node 22 em southamerica-east1 | Triggers com retry:true, reconciliação idempotente e fontes inválidas ocultas; verificar saúde/logs/retentativas e privilégios do serviço |
| 7 | Restringir formatos do preset Cloudinary `PRESET_TESTE` a jpg,jpeg,png,webp,gif; manter unsigned, overwrite false e IDs automáticos; impedir public ID escolhido pelo cliente se compatível | Revalidar upload e URLs existentes. Não ampliar permissões, excluir mídia ou mudar plano. Essa mudança remota só será executada se incluída expressamente na aprovação |
| 8 | Publicar regras finais + frontend seguro durante a mesma manutenção e reabrir somente após os testes | Build por scripts/build-secure.mjs: VITE_PUBLIC_PROJECTIONS=true, VITE_SECURE_COMPANY_CREATE=true; emulador/mídia de teste false. Configuração final em firebase.json usa dist e rewrites SPA. Manter manutenção se o corte falhar |
| 9 | Testes reais de acesso e fluxos, com contas controladas identificadas | Anônimo/cliente não leem companies/products/users alheios; papel e companyId imutáveis; proprietário consegue CRUD; escrita pública negada; ativos/inativos, criação concorrente, sincronização e consultas com índices reais; visitante explora/perfil/carrinho/WhatsApp, sem enviar mensagem |

As etapas 2 e 8 podem produzir uma breve indisponibilidade. Não existe transação atômica entre regras e Hosting; a janela de manutenção é intencional e deve ser aprovada. Regras de manutenção fecham também clientes antigos/cacheados. Não existe nova janela permissiva para “fazer funcionar”. A exposição administrativa **já existe hoje** nas regras publicadas e não foi corrigida remotamente nesta execução.

## Limites do Cloudinary

Os cinco uploads de teste são logos do próprio projeto (2.956 bytes cada), sem dados pessoais; seus IDs/URLs foram registrados no inventário local `evidencias/2026-11-16/cloudinary-test-assets.json`. Referências foram removidas somente do Firebase emulado. Arquivos no Cloudinary foram mantidos para rastreabilidade; nenhuma exclusão remota faz parte do plano.

O limite de 5 MB e a validação MIME no frontend melhoram a experiência, mas são contornáveis por um cliente externo. Cloudinary não oferece limite de tamanho por upload preset. Restringir formatos reduz a superfície, mas unsigned continua público e sujeito a abuso/consumo de quota. Upload autenticado/assinado por backend é a evolução recomendada para operação pública sustentada; não foi implementado nem alegado como proteção existente. [Documentação oficial dos presets](https://cloudinary.com/documentation/upload_presets).

## Reversão

Manter a página de manutenção e as regras temporárias de negação enquanto corrige ou reverte frontend/Functions. Nunca restaurar as regras permissivas capturadas como medida de disponibilidade. Congelar gravações e drenar/coordenar triggers antes de functions/restore-public.mjs, que restaura somente publicCompanies/publicProducts/slugReservations e exige backup preventivo, checksum/projeto e aprovação. Não apagar reservas criadas após o snapshot; interromper e reconciliar se houver concorrência. O slug legado reparado pode permanecer por ser compatível; restauração desse campo exige operação específica baseada no backup, sem substituir o documento inteiro após novas edições. Backups/Auth/mídia têm recuperação própria; o restaurador público não os cobre.

## Escopo para uma eventual retomada

Confirmar separadamente: **(a)** implantação técnica completa neste projeto, incluindo janela de manutenção, backup, um reparo de slug, migração, três Functions, índices, regras e primeira publicação Hosting; **(b)** habilitação de Blaze e orçamento/alertas pelo proprietário; **(c)** restrição do preset Cloudinary descrita acima. A resposta explícita recebida foi manter produção pendente e Spark. Produção permanece inalterada até nova autorização expressa. Só declarar segurança implantada após os testes reais positivos e negativos da etapa 9.
