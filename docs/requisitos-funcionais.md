## Registros anteriores da Sprint 7

Favoritos e avaliações foram adicionados localmente com identificação por empresa e cliente. As regras verificam autoria, papel, empresa ativa, nota inteira de 1 a 5 e comentário de até 500 caracteres. Avaliações são opiniões, não compras verificadas. O perfil exibe até 100 comentários; média e contagem usam agregação, e a lista de favoritos limita-se a 100 empresas. A busca faz uma agregação por empresa, com impacto potencial na cota.

O teste de regras sociais no emulador passou, incluindo autoria, nota inválida, campos extras e empresa inativa. No navegador desktop, favorito e avaliação foram criados, persistiram após recarga, a nota foi editada e os registros de teste removidos. Testes mobile e outros cenários permanecem pendentes. Passaram 17 testes unitários, integração de cadastro/login e teste de regras sociais; lint e build foram executados.

**Estado atual.** A arquitetura Spark foi implementada localmente. O corte de produção segue a [sprint de segurança](sprint-correcao-seguranca-firestore.md) e o [roteiro de publicação](plano-implantacao-mvp.md).

---

# Revisão de escopo e rastreabilidade — 14/11/2026

RF-01 a RF-27 permanecem válidos, com classificação individual e evidência em [relatorio-final-mvp.md](relatorio-final-mvp.md). Implementação não equivale à validação completa ou à publicação em produção.

Requisitos complementares do MVP executado:

- RF-28: permitir explorar empresas sem login, com filtros, busca, ordenação e paginação de 12.
- RF-29: exibir perfil público por slug e eventos ordenados por data, com três imagens por página no desktop e acesso à galeria completa.
- RF-30: permitir montar e editar o carrinho público, com itens agrupados por empresa. Exigir sessão com perfil cliente para abrir o WhatsApp de cada empresa, após revalidar os itens publicados e seus preços. Login e cadastro iniciados pelo carrinho devolvem o cliente à revisão, onde ele confirma a abertura. O envio da mensagem é manual.
- RF-31: permitir solicitar recuperação de senha.
- RF-32: permitir localização manual e persistência da escolha.
- RF-33: permitir geolocalização mediante permissão e consulta reversa.
- RF-34: proteger documentos administrativos e servir projeções públicas sem campos privados.

Esclarecimentos: cadastro de cliente não exige endereço; remover imagem significa desvincular sua referência, sem destruição física no Cloudinary; availability registra datas administrativas, sem reserva automática; mensagem de WhatsApp é preenchida automaticamente, mas enviada manualmente; avaliações e métricas completas não estão no MVP atual. Funcionalidades presentes sem execução completa estão explicitadas no relatório.


---

## Registro anterior (histórico)

# Requisitos Funcionais

## Autenticação

RF-01: O sistema deve permitir cadastro de clientes.

RF-02: O sistema deve permitir cadastro de empresas.

RF-03: O sistema deve permitir autenticação utilizando Firebase Authentication.

RF-04: O sistema deve permitir logout do usuário autenticado.

---

## Perfil da Empresa

RF-05: O sistema deve permitir edição das informações da empresa.

RF-06: O sistema deve permitir atualização das categorias vinculadas à empresa.

RF-07: O sistema deve permitir atualização dos dados de contato da empresa.

RF-08: O sistema deve permitir upload da imagem de perfil da empresa.

RF-09: O sistema deve permitir upload da imagem de capa da empresa.

RF-10: O sistema deve gerar automaticamente um slug único para cada empresa.

---

## Galeria

RF-11: O sistema deve permitir publicação de imagens na galeria da empresa.

RF-12: O sistema deve permitir exclusão de imagens da galeria da empresa.

RF-13: O sistema deve exibir a galeria institucional da empresa.

---

## Produtos e Serviços

RF-14: O sistema deve permitir cadastro de produtos e serviços.

RF-15: O sistema deve permitir edição de produtos e serviços.

RF-16: O sistema deve permitir exclusão de produtos e serviços.

RF-17: O sistema deve permitir ativação e desativação de produtos e serviços.

RF-18: O sistema deve permitir pesquisa de produtos e serviços.

RF-19: O sistema deve permitir cadastro de imagens para produtos e serviços.

RF-20: O sistema deve permitir configuração de datas indisponíveis para reserva.

---

## Dashboard

RF-21: O sistema deve apresentar um painel administrativo para empresas.

RF-22: O sistema deve exibir indicadores relacionados aos produtos cadastrados.

RF-23: O sistema deve exibir indicadores relacionados à galeria da empresa.

RF-24: O sistema deve exibir indicadores relacionados às avaliações recebidas.

RF-25: O sistema deve exibir indicadores relacionados às categorias vinculadas à empresa.

RF-26: O sistema deve permitir que clientes entrem em contato com empresas através de redirecionamento para o WhatsApp.

RF-27: O sistema deve gerar automaticamente uma mensagem contendo informações do produto ou serviço selecionado.
