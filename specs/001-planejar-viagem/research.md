# Pesquisa: decisões técnicas do Partiu Viajar

Etapa 0 do `/speckit-plan`. Cada decisão diz o que foi escolhido, por quê e o que ficou de fora.
Testes feitos em 2026-12-31, a partir de um servidor na nuvem, não de um celular em 4G.

## 1. Sem servidor: tudo no aparelho

- **Decisão**: site estático. O navegador faz tudo e guarda as viagens.
- **Motivo**: os dados são da pessoa (princípio IV), o app não tem conta nem dado compartilhado, e hospedar arquivos é grátis e simples.
- **Alternativa descartada**: servidor com banco de dados. Só faria sentido com login ou viagem em grupo, que estão fora do escopo.

## 2. React, TypeScript e Vite

- **Decisão**: React 19.3, TypeScript 6.0 e Vite 8.4, as mesmas ferramentas da primeira versão.
- **Motivo**: a comparação do caso é sobre o método. Trocar também as ferramentas misturaria as duas causas.
- **Alternativas descartadas**: Svelte 5 e Preact 11 geram arquivos menores, mas mudariam duas coisas ao mesmo tempo.
- **Achado**: o TypeScript mais novo é o 7.1, mas o verificador de código `typescript-eslint` 8.79 só aceita versões abaixo da 6.1. Fica o 6.0.3.

## 3. Lugares: Wikidata, Wikipédia e Wikimedia Commons

- **Decisão**: uma consulta à Wikidata por cidade, com lugares em até 15 km (50 km se houver poucos), que tenham foto, ordenados por fama
  (número de Wikipédias com artigo). Depois, nomes e resumos no idioma da pessoa, e autor e licença das fotos.
- **Motivo**: é grátis, mundial, sem chave de acesso e aceita chamada direta do navegador.
- **Teste real**:

| Cidade | Tempo da consulta | Resultados | Turísticos após o filtro de tipos |
|---|---|---|---|
| Lisboa | 0,9 s | 250 | 73 |
| Ouro Preto | 0,6 s | 123 | 78 |
| Tóquio | 1,1 s | 250 | 45 |
| Londres | 2,5 s | 250 | 77 |

  O filtro usou, só para esta medição, a tabela de tipos da primeira versão. O app terá uma tabela própria, gerada de novo.
- **Achado**: sem filtro, a fonte devolve "Portugal", "Lisboa" e "Festival Eurovisão" como lugares. O filtro por tipo é obrigatório.
- **Achado**: de 50 fotos de Lisboa, 4 vieram sem autor e todas com licença. Confirma a regra do FR-040: sem autor, leva à página da foto.
- **Tipos de lugar**: a árvore de tipos (ex.: "museu de arte" é um museu) é calculada por um script, guardada em arquivo e não consultada no aparelho.
- **Alternativas descartadas**: Google Places (pago e exige servidor para esconder a chave) e OpenStreetMap (quase sem fotos).
- **Risco**: serviço público sem garantia. Mitigação: uma consulta por cidade, resultado guardado na viagem, espera indicada pela fonte quando
  ela recusar, e botão "Tentar de novo". A página oficial com os limites de uso não abriu durante a pesquisa; ela será conferida na construção.
- **Conferido na construção (2027-01-01)**: a página de limites continuou sem abrir. Uma mensagem da
  [lista técnica da Wikimedia](https://www.mail-archive.com/wikitech-l@lists.wikimedia.org/msg97211.html), de março de 2026, fala em centenas de chamadas por hora
  para quem não se identifica. Na prática, as APIs da Wikipédia e do Commons recusaram as chamadas do servidor de construção, que divide o endereço de internet com outros,
  e a consulta da Wikidata não. Por isso os nomes passaram a vir da consulta, e o primeiro cartão deixou de depender das APIs.

## 4. Países, estados e cidades: GeoNames

- **Decisão**: lista do GeoNames (CC BY 4.0), pelo pacote `i18n-cities` 1.4, transformada em um arquivo por país e idioma na hora de montar o site.
- **Medição**: 238 países e 138.976 cidades com mais de mil habitantes; 5.635 no Brasil. O maior país (Estados Unidos) ocupa 330 KB comprimido.
- **Achado**: 13 países não têm estados na lista. A tela pula essa escolha (caso de borda da especificação).
- **Alternativa descartada**: carregar a lista inteira, com 2,6 MB comprimidos por idioma.

## 5. Mapa: Leaflet com OpenStreetMap

- **Decisão**: Leaflet 1.9.4 com os blocos públicos do OpenStreetMap. Sem rede, um desenho próprio mostra as paradas numeradas nas posições relativas.
- **Motivo**: grátis e sem chave de acesso.
- **Achado**: a [política de uso](https://operations.osmfoundation.org/policies/tiles/) proíbe uso sem internet e baixar blocos por antecedência, exige crédito
  sempre visível e exige que o site se identifique (cabeçalho `Referer`). Por isso o mapa não é guardado e o crédito não fica sob o painel.
- **Alternativa descartada**: MapLibre com mapa vetorial, que é mais pesado e exige outro fornecedor.

## 6. Guardar viagens: `localStorage`, com um cuidado no iPhone

- **Decisão**: `localStorage`, com versão no registro e validação na leitura.
- **Medição**: uma viagem com 80 lugares ocupa cerca de 72 KB. Cabem dezenas de viagens.
- **Achado importante**: o [Safari apaga](https://webkit.org/tracking-prevention/) os dados de um site que passa 7 dias sem interação. O app instalado na tela
  inicial é exceção. Sem aviso, a pessoa perderia a viagem planejada com antecedência, o que contraria o princípio III.
- **O que muda**: novo requisito FR-046, que avisa quem usa o Safari sem instalar. O app também pede ao navegador armazenamento persistente.
- **Alternativa descartada**: IndexedDB guarda mais, mas é apagado pela mesma regra e complica o código sem necessidade.

## 7. Roteiro: cálculo próprio, sem IA

- **Decisão**: três passos, sempre com o mesmo resultado para a mesma entrada:
  1. escolher quem entra: matches na ordem dos votos, depois sugestões;
  2. agrupar por proximidade, respeitando o limite de paradas por dia;
  3. ordenar cada dia testando todas as ordens possíveis.
- **Motivo**: com 5 paradas são só 120 ordens, e com 8 são 40.320; dá para achar a melhor sem aproximação. Acima de 8 (só por ajuste manual), usa melhoria por trocas.
- **Alternativa descartada**: IA generativa, que custa, exige servidor, pode inventar lugar e não repete o resultado.

## 8. Rota no Google Maps

- **Decisão**: link comum do Google Maps, sem chave, com até 5 pontos por parte.
- **Motivo**: a [documentação](https://developers.google.com/maps/documentation/urls/get-started) aceita 3 paradas intermediárias em navegador de celular
  (9 nos demais) e 2.048 caracteres. Origem + 3 + destino = 5.
- **Exemplo**: 8 paradas viram duas partes, 1 a 5 e 5 a 8.

## 9. Instalação e uso sem internet

- **Decisão**: aplicativo web instalável, com `vite-plugin-pwa` 2.0. Ficam guardados o app, as fontes, os textos, o guia do Brasil e as listas já abertas.
- **Motivo**: um código só para todos os aparelhos, sem loja.
- **Alternativas descartadas**: lojas de aplicativos (custo e revisão) e service worker escrito à mão (fácil de errar na atualização).

## 10. Idiomas

- **Decisão**: um dicionário por idioma, em TypeScript. O inglês é o molde: texto faltando em outro idioma impede a montagem do site.
- **Alternativa descartada**: biblioteca de tradução, uma dependência a mais para três dicionários.

## 11. Testes

- **Decisão**: Vitest para as regras, Playwright para o navegador, `axe-core` para acessibilidade e `fast-check` para as regras do roteiro.
- **Motivo do `fast-check`**: ele inventa centenas de viagens e procura uma em que um match suma. É a forma direta de medir o SC-003.
- **Achado**: o verificador de acessibilidade no código (`eslint-plugin-jsx-a11y`) ainda não aceita o ESLint 10. A checagem fica no navegador, com o `axe-core`.
- **Limite**: verificação automática não encontra todo problema de acessibilidade. Leitor de tela exige teste manual.

## 12. Hospedagem

- **Decisão**: Vercel, em projeto separado da primeira versão, publicado a partir do `main`.
- **Pendência**: o plano gratuito inclui 100 GB de tráfego por mês. O caso pode virar bônus de um livro pago, então é preciso confirmar, antes de
  publicar, se os termos do plano gratuito permitem esse uso. Criar o projeto na Vercel depende do Ruiz.
