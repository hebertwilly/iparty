# Sprint 01 - Estrutura Inicial e Landing Page

## Objetivo

Construir a estrutura inicial da aplicação e disponibilizar uma página pública para apresentação da plataforma.

## Backlog

- Landing Page
- Navegação inicial
- Estrutura React
- Configuração do projeto

## Implementação

Foi criado o projeto utilizando ReactJS e Vite.

A Landing Page foi desenvolvida para apresentar a proposta da plataforma IParty e permitir que usuários realizem o cadastro como cliente ou empresa.

## Arquivos Criados

- pages/public/LandingPage.jsx
- rotas públicas
- componentes visuais iniciais

## Resultado

A aplicação passou a possuir uma interface pública funcional para apresentação da plataforma.

## Melhoria complementar da Landing Page — 27/11/2026

O ajuste modernizou a entrada em `/` e tornou explícito que visitantes podem consultar o catálogo sem cadastro. A mudança atende à navegação pública de RF-28 e à responsividade de RNF-06, com vínculo ao [registro de navegação da Sprint 05](sprint-05.md#navegação-pública-a-partir-da-landing-page--27112026).

- **Interface.** O hero usa a fotografia existente, título com hierarquia responsiva e destaque dourado para “Explorar empresas”. O cadastro empresarial aparece como ação secundária. A página reorganiza categorias, etapas para pedir orçamento, benefícios para fornecedores e links do rodapé. Mantém o logotipo e a identidade preta e dourada.
- **Movimento.** A abertura do hero usa CSS. Um `IntersectionObserver` aciona a revelação única de seções e cards com entradas verticais, laterais e intervalos escalonados. Observadores também atualizam o cabeçalho e a seção ativa. O conteúdo começa visível sem observação, e `prefers-reduced-motion` suprime animações, transições e rolagem suave. A foto abaixo do hero usa carregamento sob demanda.
- **Navegação e teclado.** Os CTAs usam a rota pública existente `/explorar`. O cabeçalho mantém acesso a login e cadastro, e o logotipo do catálogo leva a `/`. O menu móvel tem controle de expansão, fecha com Escape e devolve o foco ao botão. A página oferece um link para pular direto ao conteúdo e contornos de foco nos controles.

**Arquivos.** `src/pages/public/LandingPage.jsx`, `src/pages/public/landing.css`, os quatro componentes em `src/components/landing/`, `src/components/layout/Navbar.jsx`, `src/components/layout/Footer.jsx`, `src/index.css`, `index.html` e [landing.browser.test.js](../tests/landing.browser.test.js).

### Validação local

| Verificação | Resultado |
|---|---|
| Chrome desktop (1440 × 900), tablet (820 × 1180) e celular (390 × 844) | CTAs de exploração, retorno pelo logotipo, links de autenticação e cadastro, menu por toque, foco visível e Escape. |
| Chrome desktop | Revelação progressiva, deslocamentos laterais, intervalos entre os cards, mudança e retorno do estado do cabeçalho, seção ativa e salto rápido na página. |
| Chrome com movimento reduzido e com o observador indisponível | Animações e rolagem suave desativadas pela preferência. Seções legíveis na ausência do observador. |
| Visita anônima ao catálogo com Firebase Emulator | A consulta somente de leitura retornou o estado vazio esperado para uma região sintética. |
| Inspeção visual no Chrome | Composição conferida nos três tamanhos e em largura adicional de 320 px. Sem rolagem horizontal. O CTA principal respondeu à passagem do ponteiro em desktop. |
| Resultado das suítes | 5 verificações no navegador e 12 testes unitários aprovados. Lint e build aprovados. |

Para repetir as cinco verificações de navegador, inicie o [ambiente local](validacao-local.md), abra o frontend com `npm run dev:emulator` na porta 5173 e execute `node --test tests/landing.browser.test.js`. O teste usa Chrome e Playwright. O Playwright pode ser instalado em `.tools` com `npm install --prefix .tools playwright` ou indicado por `IPARTY_PLAYWRIGHT_MODULE`.

As mudanças de composição, hierarquia, navegação e movimento são evidências para o Capítulo 4. A verificação em aparelho físico e em produção fica pendente.

### Recuperação da identidade visual do cabeçalho e do hero — 27/11/2026

A comparação com `c799d41`, a versão no Git anterior à modernização, orientou a restauração da barra fixa, posicionada a 8 px do topo, com altura mínima de 66 px, largura máxima de 1290 px e cantos de 16 px. O cabeçalho mantém o degradê grafite–dourado e o desfoque translúcido ao rolar. Login e cadastro voltaram a aparecer em grupos de cliente e empresa no desktop. O menu móvel mantém o foco, o fechamento com Escape e o acesso à [exploração pública da Sprint 05](sprint-05.md#navegação-pública-a-partir-da-landing-page--27112026).

O destaque “evento.” do H1 usa novamente o degradê branco, champanhe e dourado recortado nas letras. A tipografia do hero, as animações de entrada e revelação e a preferência por movimento reduzido seguem na versão modernizada.

**Arquivos.** `src/components/layout/Navbar.jsx`, `src/pages/public/LandingPage.jsx`, `src/pages/public/landing.css` e [landing.browser.test.js](../tests/landing.browser.test.js).

**Validação local.** Cinco verificações no Chrome passaram, incluindo desktop, tablet e celular, a geometria e transparência da barra durante a rolagem, o degradê recortado no H1, o catálogo acessível sem login e a preferência por movimento reduzido. Passaram também 12 testes unitários, lint e build. A inspeção em aparelho físico e em produção segue pendente.

### Padronização dos botões de acesso — 27/11/2026

Os controles de autenticação do cabeçalho receberam o acabamento em gradiente dourado ou contorno escuro usado nos botões da Landing Page. As variantes são consistentes entre desktop e menu móvel. Os links de texto continuam no mesmo lugar e ganharam feedback de foco e hover. O link público “Explorar empresas” mantém o destino `/explorar`. A barra fixa, a transparência e os ícones foram preservados. Este ajuste complementa a [padronização de login e cadastro da Sprint 02](sprint-02.md#padronização-visual-dos-botões--27112026).

O [teste no Chrome](../tests/auth-buttons.browser.test.js) conferiu as variantes, os rótulos, o ícone do cadastro empresarial no desktop e a navegação pública no menu móvel e no desktop.

### Landing Page atualizada no Hosting — 27/11/2026

A versão `5b9b1133a7fc008e` colocou no ar a Landing Page modernizada. O Chrome confirmou o hero, os títulos com degradê e o acesso direto à exploração pública. O [registro técnico da publicação](sprint-correcao-seguranca-firestore.md#atualização-exclusiva-do-hosting--27112026) reúne o identificador do build, os testes locais e as verificações em produção.
