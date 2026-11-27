# Sprint 7 — Sistema de avaliações e favoritos

## Registros anteriores da Sprint 7

Favoritos e avaliações foram adicionados localmente com identificação por empresa e cliente. As regras verificam autoria, papel, empresa ativa, nota inteira de 1 a 5 e comentário de até 500 caracteres. Avaliações são opiniões, não compras verificadas. O perfil exibe até 100 comentários; média e contagem usam agregação, e a lista de favoritos limita-se a 100 empresas. A busca faz uma agregação por empresa, com impacto potencial na cota.

O teste de regras sociais no emulador passou, incluindo autoria, nota inválida, campos extras e empresa inativa. No navegador desktop, favorito e avaliação foram criados, persistiram após recarga, a nota foi editada e os registros de teste removidos. Testes mobile e outros cenários permanecem pendentes. Passaram 17 testes unitários, integração de cadastro/login e teste de regras sociais; lint e build foram executados.

**Estado registrado à época.** A arquitetura Spark foi implementada localmente. O corte de produção segue a [sprint de segurança](sprint-correcao-seguranca-firestore.md) e o [roteiro de publicação](plano-implantacao-mvp.md).

## Retomada de 27/11/2026

### Correções

| Área | Alteração | Arquivo |
|---|---|---|
| Perfil público | Favoritar deixou de recarregar as avaliações. Lista, resumo e avaliação pessoal têm tratamento próprio de falha. Quando a gravação funciona e o resumo falha, a interface permite continuar e recarregar os dados públicos. | [CompanySocial.jsx](../src/components/client/CompanySocial.jsx) |
| Favoritos | A lista diferencia empresa desativada ou removida de falha de consulta. Um favorito pode ser removido mesmo quando a empresa fica indisponível. O estado é vinculado à conta autenticada. | [Favorites.jsx](../src/pages/client/Favorites.jsx) |
| Exploração | Empresas com notas são ordenadas por média dentro de cada grupo. Foi mantida a prioridade para empresas com cinco ou mais avaliações. Quando uma média falha, a exploração sinaliza o erro e oferece nova tentativa. | [ClientHome.jsx](../src/pages/client/ClientHome.jsx) |
| Painel empresarial | O indicador distingue carregamento, ausência de avaliações e falha. A média usa separador decimal em português. | [CompanyDashboard.jsx](../src/pages/company/CompanyDashboard.jsx) |
| Serviço social | As leituras consultam o servidor para que uma consulta indisponível gere erro e possa ser repetida. | [socialService.js](../src/services/social/socialService.js) |

A retomada reutiliza os serviços, as regras, os índices e a modelagem do Firebase Spark. O perfil continua apresentando avaliações como opiniões.

### Evidências e reprodução

| Ambiente | Verificação | Resultado |
|---|---|---|
| Node.js | `npm run test:unit` | 12 testes aprovados. |
| Firestore Emulator | `npm run test:rules` | 5 testes aprovados, 3 sociais. Foram exercitados isolamento dos favoritos, retirada após desativação ou exclusão, papéis e autoria da avaliação, notas inteiras de 1 a 5, limites do comentário de 500 e 501 caracteres e agregações após criação, edição e exclusão. [Testes sociais das regras](../tests/social.rules.test.js) |
| Auth e Firestore Emulator | `npm run test:client` | 1 teste de cadastro e login de cliente aprovado. |
| Auth e Firestore Emulator e mock HTTP | `npm run test:services` | 1 integração de serviços aprovada com o mock local ativo. |
| Mock HTTP do Cloudinary | `npm run test:upload` | 1 teste aprovado. O simulador registrou envio multipart com HTTP 200 e erro injetado com HTTP 400. [Registro da simulação](../postman/simulations/iparty-upload.context.yaml) |
| Chrome local com Auth e Firestore Emulator | `node --test tests/social.browser.test.js` | 2 jornadas aprovadas, desktop (1280 × 900) e viewport móvel (390 × 844). |
| Verificação estática e compilação | `npm run lint` e `npm run build` | Ambos aprovados. |

Para repetir a jornada social, inicie os emuladores de Auth e Firestore conforme o [roteiro local](validacao-local.md) e o frontend com `npm run dev:emulator`, na porta 5173. O teste requer Chrome e Playwright. O Playwright pode ser instalado na pasta local ignorada com `npm install --prefix .tools playwright`. Também é possível indicar um módulo já instalado pela variável `IPARTY_PLAYWRIGHT_MODULE`.

```powershell
$env:FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"
$env:FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099"
node --test tests/social.browser.test.js
```

O [teste de navegador](../tests/social.browser.test.js) exige os hosts locais, usa contas e empresas sintéticas e remove as fixtures ao terminar.

A jornada adiciona e remove favoritos, confirma persistência após recarga e novo login e cobre o estado de empresa desativada ou excluída. Duas contas de cliente criam avaliações com notas distintas e exercitam edição e exclusão. A comparação usou médias de 4,0 e 1,5 com duas avaliações em cada empresa. O perfil público e o painel da empresa com média 4,0 exibiram a contagem correspondente. A Home ordenou pelas médias dentro do grupo com menos de cinco avaliações.

A falha de listagem foi injetada no serviço do navegador. O perfil exibiu o erro e preservou a média e a contagem. A falha HTTP injetada na agregação exibiu aviso no perfil, na exploração e no painel. No perfil, a lista permaneceu visível e ainda foi possível favoritar e editar a avaliação. As novas tentativas recuperaram a média no perfil e na exploração.

### Limites da validação

O Chrome usou dados sintéticos no emulador. A cobertura em viewport móvel verifica o layout e as operações sociais no navegador. Teste em aparelho físico e nova validação no ambiente publicado ficam pendentes. O uso do UID nas avaliações públicas, a medição do catálogo sob carga e as etapas restantes do MVP continuam no [relatório de pendências](relatorios/pendencias-desenvolvimento-tcc.md).

**Situação em 27/11/2026.** Sprint 7 concluída no escopo validado localmente. O Capítulo 3 pode incorporar a retomada ao quadro das sprints. O Capítulo 4 pode descrever os tratamentos de estado e a ordenação. O Capítulo 5 pode relatar os resultados técnicos por ambiente e os limites acima.
