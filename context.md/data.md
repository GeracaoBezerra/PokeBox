# Dados e catálogo

| Modelo Prisma | Unidade representada e uso |
|---|---|
| User | Identidade, papel, estado da conta e datas de atividade. Username identifica a página pública |
| Card | Snapshot compartilhado da carta salva, com dados de apresentação e referência de preço. Serve coleção, wishlist, vitrine e histórico |
| CollectionItem | Estoque de um usuário por cardId, condition, finish e firstEdition. A chave composta inclui userId; quantity, reservedQuantity e isPublic pertencem ao item |
| WishlistItem | Um desejo por par userId e cardId, independente da variante |
| Listing | Quantidade anunciada de um CollectionItem e estado da publicação. Vários anúncios podem disputar o mesmo saldo |
| Offer e OfferItem | Pedido de unidades do anúncio e itens oferecidos. As linhas preservam carta, variante e quantidade; a referência ao item da coleção pode ficar nula |
| Trade e TradeItem | Uma troca por oferta, duas partes, estado e datas de confirmação. Cada movimento identifica origem, destino, carta, variante e quantidade |
| TradeListingHold | Quanto uma troca retirou de cada anúncio. A chave única por troca e anúncio permite recompor a disponibilidade ao desfazer |
| CardCache | Detalhe completo por cardId e idioma, com data de atualização. Pode existir mesmo para cartas que ninguém possui |
| CatalogCard, CatalogSet e CatalogFilterValue | Índice de pesquisa por idioma, ordem das expansões e valores de filtro. Alimentam navegação, filtros e rankings |

O schema descreve relações, nulabilidade, enums e chaves. As migrations também declaram restrições SQL, incluindo CHECKs e índices especializados. Para reconstruir o banco, use a sequência das migrations. Para saber quem altera cada saldo, siga a unidade de trabalho no fluxo de negociação. [Schema](../backend/prisma/schema.prisma) · [Migrations](../backend/prisma/migrations) · [Dicionário de dados e constraints](../backend/docs/db.md)

## Três caminhos de leitura da carta

1. **Pesquisa.** LocalCatalogFinder tokeniza o texto, identifica nomes de expansões e palavras de cartas, aplica idioma, atributos, ordenação e página no índice local. Sem os dados locais necessários, delega a SmartCardFinder para buscas comuns. Rankings por desejo ou troca dependem de dados locais e podem vir vazios. Os filtros de tipo, raridade e categoria são resolvidos contra os valores do idioma. [Busca local](../backend/src/cards/search/LocalCatalogFinder.ts) · [Consultas e rankings](../backend/src/cards/search/PrismaCatalogSearchStore.ts)
2. **Detalhe.** O cache em memória vale por uma hora. Chamadas simultâneas para o mesmo detalhe compartilham o pedido em andamento. DbCachedCatalog lê o detalhe persistido; após 24 horas, serve a cópia e dispara atualização em segundo plano. Sem cópia, depende do cliente TCGdex, com timeout de oito segundos por tentativa. USE_MOCK seleciona MockCatalog para catálogo e busca. O controller junta os anúncios públicos e, se houver sessão, quantidade possuída, wishlist e anúncios próprios. Essa parte personalizada usa cache HTTP privado e Vary por Authorization. [Montagem dos caches](../backend/src/modules/cards.module.ts) · [Cache persistido](../backend/src/cards/catalog/DbCachedCatalog.ts) · [Cliente remoto](../backend/src/cards/catalog/TcgdexClient.ts)
3. **Carta já salva.** Ao adicionar à coleção ou wishlist, CardService tenta o detalhe em inglês; se a carta não existir nesse idioma, tenta o idioma solicitado quando ele for diferente. O serviço grava ou atualiza Card e passa a referenciar o seu ID oficial. Listar a coleção ou a wishlist lê o snapshot do PostgreSQL. O preço guarda valor, moeda, fonte e data de atualização. [Serviço de cartas](../backend/src/services/CardService.ts) · [Persistência do snapshot](../backend/src/repositories/PrismaCardRepository.ts)

**Sincronização.** O script de catálogo percorre sets de inglês e português, grava o índice, filtros e detalhes e repete lotes que falharam. Por padrão procura os detalhes ausentes; --refresh-details inclui os já gravados. O seed usa arquivos locais para montar uma amostra. Um banco com seed pode, portanto, oferecer pesquisa funcional com menos cartas que o catálogo sincronizado. [Sincronizador](../backend/scripts/sync-catalog.ts) · [Seed](../backend/prisma/seed.ts) · [Workflow de sincronização](../.github/workflows/catalog-sync.yml)
