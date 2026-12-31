# Contrato: serviços de fora

O app só conversa com os endereços abaixo. A política de segurança do site bloqueia qualquer outro.

| Serviço | Endereço | Envia | Recebe |
|---|---|---|---|
| Wikidata, busca | `query.wikidata.org/sparql` | localização da cidade e raio | id, localização, foto, fama e tipos |
| Wikidata, textos | `www.wikidata.org/w/api.php` | até 50 ids por chamada | nomes, descrições e título na Wikipédia |
| Wikipédia | `{en,pt,es}.wikipedia.org/w/api.php` | títulos | resumo em texto puro |
| Commons, créditos | `commons.wikimedia.org/w/api.php` | até 50 fotos por chamada | endereço da foto, autor e licença |
| Commons, fotos | `upload.wikimedia.org`, `thumb.wikimedia.org` | pedido da imagem | foto |
| OpenStreetMap | `tile.openstreetmap.org` | área vista | blocos do mapa |

## Regras para todos

- Falha, resposta fora do formato ou demora acima de 20 s vira erro tratado, com "Tentar de novo".
- Se a fonte responder 429, o app espera o tempo do cabeçalho `Retry-After` antes de tentar outra vez.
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
