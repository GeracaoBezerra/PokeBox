# Cliente React

## Navegação e dados

O Vite entrega uma SPA. main.jsx monta BrowserRouter, os providers de sessão, toast e confirmação e o componente que trata sessão expirada. App.jsx carrega a home diretamente e as outras páginas por importação dinâmica. MainLayout agrupa as páginas com a navegação comum. A rota curinga exibe a página de recurso desconhecido. [Entrada](../frontend/src/main.jsx) · [Árvore de rotas](../frontend/src/App.jsx) · [Layout](../frontend/src/components/MainLayout/MainLayout.jsx)

| Caminho no navegador | O que a página lê ou altera |
|---|---|
| / e /sobre | Destaques do catálogo e apresentação do projeto |
| /login e /register | Formulários públicos de acesso e cadastro. Uma sessão ativa redireciona para o destino guardado ou para a home |
| /catalogo e /cards/:id | Busca paginada com filtros e ordenação; detalhe com dados técnicos, anúncios da carta e ações de coleção e wishlist |
| /marketplace e /marketplace/:id | Vitrine, filtros e detalhe do anúncio. As ações disponíveis dependem da sessão, do papel e do estado do anúncio |
| /u/:username | Perfil de colecionador com coleção pública e consulta a anúncios |
| /colecao | Itens, resumo e filtros pessoais; adicionar, editar, remover e iniciar anúncio |
| /procuro | Wishlist com oportunidades por carta. /wishlist redireciona para /procuro |
| /anuncios | Anúncios próprios, criação e manutenção |
| /propostas | Propostas enviadas e recebidas, filtros de estado, paginação e transição da oferta |
| /trocas | Negociações por lado e estado; confirmar recebimento, recusar ou cancelar conforme o papel |
| /perfil | Consulta e manutenção da própria conta |

As seis últimas áreas exigem sessão. RotaPrivada preserva caminho e query para o retorno após login; sair voluntariamente de uma página protegida leva à home. RotaPublicaSo usa o destino salvo ao concluir o acesso. Todos os controles de propriedade e estado são reavaliados pela API. [Guarda privada](../frontend/src/components/RotaPrivada/RotaPrivada.jsx) · [Guarda de acesso](../frontend/src/components/RotaPublicaSo/RotaPublicaSo.jsx)

## Sessão e cliente HTTP

AuthService encapsula validação, gateway HTTP e armazenamento local. LocalTokenStore usa pokebox.token e LocalUserStore usa pokebox.user. O provider entrega o serviço; useSession assina mudanças com useSyncExternalStore. As páginas importam operações dos módulos de api. A instância Axios usa VITE_API_URL do build ou localhost na porta 3000 e injeta o Bearer no envio. [Composição de autenticação](../frontend/src/auth/createAuthService.js) · [Serviço de sessão](../frontend/src/auth/authService.js) · [Cliente HTTP](../frontend/src/api/http.js)

O interceptor bem-sucedido entrega o envelope JSON. Falha de conexão vira ApiError com status 0; erros HTTP preservam status e details e priorizam a primeira mensagem de validação. Num 401 fora de login/cadastro, o interceptor compara o token usado com o token atual antes de expirar a sessão. Isso evita que uma resposta atrasada encerre um login mais recente.

## Atualização das telas

- useCarregar identifica a consulta por chave e versão, separa primeira carga de recarga e descarta o efeito de respostas depois da desmontagem. useListaPaginada cancela requisições antigas com AbortController, reinicia na troca de filtro e usa hasNextPage para anexar páginas. [Carga simples](../frontend/src/hooks/useCarregar.js) · [Paginação](../frontend/src/hooks/useListaPaginada.js)
- useAcao controla estado ocupado, resultado, erro e toast da mutação. Em propostas e trocas, usePendencias consulta as duas listas PROPOSED, desconsidera ofertas recebidas em espera e calcula quem ainda deve confirmar. Um evento local invalida a contagem após mudanças; a navegação também permite atualizar após um minuto. [Ações](../frontend/src/hooks/useAcao.js) · [Pendências](../frontend/src/hooks/usePendencias.js)
- Na página de carta, a preferência implícita é português. Um 404 nesse idioma dispara nova consulta em inglês. Com idioma explícito, a página respeita a escolha. Uma indisponibilidade de rede segue o caminho de erro da tela. [Detalhe](../frontend/src/pages/card.jsx) · [Seleção de idioma](../frontend/src/utils/idioma.js)
- Componentes de formulário, confirmação e apresentação ficam em components; rótulos, agrupamentos de variantes e projeções de negociação ficam em utils. O estilo combina CSS global, folhas compartilhadas e CSS Modules por componente. [Componentes](../frontend/src/components) · [Transformações](../frontend/src/utils) · [Estilos](../frontend/src/styles)
