# Estoque e negociação

## Coleção, perfil e wishlist

Adicionar um exemplar valida a variante disponível na carta. Mesma pessoa, carta, condição, acabamento e primeira edição identificam o mesmo item; adicionar de novo incrementa a quantidade. A gravação do snapshot de catálogo precede a transação que soma o item e remove o desejo. Editar quantidade trava a linha e considera reservas e unidades anunciadas. Repor um item zerado também limpa a wishlist. A condição fica protegida enquanto houver compromisso de negociação. O perfil público seleciona itens públicos e projeta somente os campos destinados à vitrine. [Serviço de coleção](../backend/src/services/CollectionService.ts) · [Regras de coleção](../backend/src/utils/collectionRules.ts) · [Perfil](../backend/src/services/ProfileService.ts)

A wishlist aceita uma entrada por carta que o usuário ainda não possui em quantidade positiva. As oportunidades contam outros donos distintos com exemplar público e disponível, considerando a situação da conta. Duas variantes do mesmo colecionador contam como uma oportunidade. Receber qualquer variante na troca também remove o desejo. [Serviço de wishlist](../backend/src/services/WishlistService.ts) · [Repositório de coleção](../backend/src/repositories/PrismaCollectionRepository.ts)

## Do anúncio à transferência

| Operação | Verificação e efeito persistido |
|---|---|
| Publicar anúncio | O dono escolhe o item e a quantidade. A soma dos anúncios abertos mais o estoque reservado deve caber na quantidade da coleção. Publicar consome capacidade de anunciar; reservedQuantity continua igual |
| Fazer oferta | O proponente escolhe um anúncio ativo de outra pessoa e envia a quantidade pedida mais 1 a 20 itens próprios distintos, com quantidades positivas. O servidor verifica disponibilidade e limita a uma oferta aberta por pessoa e anúncio. A oferta nasce PROPOSED |
| Aceitar a oferta | Só o dono do anúncio aceita. OfferService trava os itens em ordem, trava a oferta e relê o anúncio. Dentro da mesma transação, grava ACCEPTED e chama TradeOpener, que revalida saldos, cria Trade e TradeItem, reserva dos dois lados, ajusta anúncios e registra os holds |
| Confirmar o primeiro recebimento | POST /trades/:id/accept identifica a parte e grava proposerConfirmedAt ou recipientConfirmedAt. A troca continua PROPOSED e mantém as reservas. A mesma pessoa confirmar novamente gera 409 |
| Confirmar o segundo recebimento | Sob trava, o serviço revalida propriedade e reservas de todas as origens. Para cada movimento faz a baixa, soma ou cria a variante no destino e limpa a wishlist do recebedor. Grava a segunda confirmação, completedAt e status ACCEPTED, e fecha anúncios esgotados elegíveis |
| Desistir antes da conclusão | O proponente cancela; o destinatário recusa. O serviço libera as reservas, registra CANCELED ou REJECTED e usa os holds para recompor os anúncios elegíveis. Uma confirmação isolada ainda permite desistência |

**Exemplo de saldo.** Uma pessoa tem quatro exemplares idênticos, três anunciados e zero reservados. Ao aceitar uma oferta por dois, a coleção ainda tem quatro, a reserva sobe para dois e sobra um no anúncio. Na segunda confirmação, a origem passa a dois exemplares e a reserva volta a zero. Se a troca cair antes disso e o anúncio continuar ativo, a coleção fica com quatro e o anúncio volta a três. [Abertura](../backend/src/services/TradeOpener.ts) · [Confirmação e reversão](../backend/src/services/TradeService.ts)

O fluxo normal já cria a troca no PATCH da oferta. Existe também POST /trades para o proponente abrir uma troca a partir de oferta aceita ainda sem troca. Uma segunda abertura para a mesma oferta gera 409. O nome ACCEPTED tem dois significados no banco: em Offer marca o aceite da proposta; em Trade marca a conclusão da transferência. [Regras de troca](../backend/src/utils/tradeRules.ts) · [Rotas de troca](../backend/src/routes/trade.routes.ts)

## Concorrência, histórico e moderação

- As operações que alteram várias tabelas usam repositórios ligados ao mesmo cliente transacional. lockInOrder deduplica e ordena IDs antes de SELECT FOR UPDATE. A confirmação considera origens e destinos já existentes e relê o estado da troca sob trava. Uma exceção desfaz as escritas daquela transação. [Unidade de trabalho](../backend/src/repositories/PrismaUnitOfWorkFactory.ts) · [Travas](../backend/src/repositories/PrismaCollectionRepository.ts) · [Rollback](../backend/test/integration/tradeRollback.int.test.ts)
- Se todas as unidades de um anúncio ativo entram em troca, ele chega a zero e passa a IN_TRADE. Continua visível no fim da vitrine. Outras ofertas que deixam de caber ficam em espera. Pausar preserva ofertas; fechar ou bloquear cancela as propostas abertas e registra o motivo. O administrador pode desbloquear para PAUSED. Uma troca desfeita respeita fechamento, bloqueio e pausa. [Anúncios](../backend/src/services/ListingService.ts) · [Mudanças com efeito nas ofertas](../backend/src/services/ListingChangeApplier.ts) · [Regras de anúncio](../backend/src/utils/listingRules.ts)
- A reserva de um item corresponde à soma comprometida em trocas abertas. Anunciado em aberto mais reservado deve caber no estoque. A transferência conserva o total de exemplares daquela variante entre os usuários; uma origem pode permanecer cadastrada com quantidade zero. O histórico usa os dados copiados nos itens da oferta e da troca. [Testes de conservação](../backend/test/integration/tradeConservation.int.test.ts) · [Testes de negociação](../backend/test/integration/trades.int.test.ts) · [RN-01 a RN-12](../docs/regras.md)
