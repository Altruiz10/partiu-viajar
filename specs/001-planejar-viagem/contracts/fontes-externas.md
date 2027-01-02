# Contrato: serviços de fora

O app só conversa com os endereços abaixo. A política de segurança do site bloqueia qualquer outro.

| Serviço | Endereço | Envia | Recebe |
|---|---|---|---|
| Wikidata, busca | `query.wikidata.org/sparql` | localização e código GeoNames da cidade, e raio | id, localização, foto, fama e tipos |
| Wikidata, textos | `query.wikidata.org/sparql` | até 80 ids em uma chamada | nomes, descrições curtas e endereço do artigo na Wikipédia |
| Wikipédia | `{en,pt,es}.wikipedia.org/w/api.php` | títulos | resumo em texto puro |
| Commons, créditos | `commons.wikimedia.org/w/api.php` | até 50 fotos por chamada | autor e licença |
| Commons, fotos | `commons.wikimedia.org/wiki/Special:FilePath`, que leva a `upload.wikimedia.org` ou `thumb.wikimedia.org` | pedido da imagem | foto |
| OpenStreetMap | `tile.openstreetmap.org` | área vista | blocos do mapa |

## Regras para todos

- Falha, resposta fora do formato ou demora acima de 20 s vira erro tratado, com "Tentar de novo".
- Se a fonte responder 429, o app espera o tempo do cabeçalho `Retry-After` antes de tentar outra vez, uma única vez e por até 20 s. Parte das recusas da Wikimedia
  chega sem permissão de leitura para sites: o navegador só informa que falhou. Nesse caso, o app espera 3 s.
- O primeiro cartão depende só da Wikidata. Resumo da Wikipédia e crédito das fotos chegam depois, em poucas chamadas, e ficam guardados na viagem.
- Texto recebido é exibido como texto. Autor da foto vem com HTML e é convertido em texto puro.
- Endereço de foto só é aceito com `https` e domínio da Wikimedia.
- Falta de texto ou de crédito não derruba a busca: o lugar aparece com nome original e link para a página da foto.
- Nos testes automáticos, esses serviços são simulados com respostas gravadas.

## Google Maps (link, não chamada)

```text
https://www.google.com/maps/dir/?api=1&origin=LAT,LNG&destination=LAT,LNG&waypoints=LAT,LNG|LAT,LNG|LAT,LNG&travelmode=walking
```

- No máximo 5 pontos por link. A parte seguinte começa no último ponto da anterior.
- `travelmode` é `walking` só quando todos os trechos do dia são a pé; caso contrário, `driving`.
- Dia com uma parada abre a busca do lugar, não uma rota. Dia vazio não tem link.
