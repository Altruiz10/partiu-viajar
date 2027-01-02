# Partiu Viajar

App web para planejar viagens deslizando lugares: escolha a cidade, deslize o que quer conhecer e receba um roteiro por dia, com horários estimados e mapa.

- Cidades do mundo todo, com dados da Wikidata, da Wikipédia e do Wikimedia Commons
- Inglês, português e espanhol
- Viagens guardadas só no aparelho, sem conta e sem medir o uso
- Instalável, e a viagem salva abre sem internet
- Para o Brasil: guia "Antes de viajar" e "Mostrar ao motorista"; a rota do dia no Google Maps vale para qualquer país

Ainda não está publicado.

## Rodar

Precisa do Node 22 ou mais novo.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run check      # código, tipos, testes das regras e montagem
npm run test:e2e   # testes no navegador; antes da primeira vez: npx playwright install chromium
```

## Como foi construído

Do zero, com o [GitHub Spec Kit](https://github.com/github/spec-kit) e o Claude Code. Cada etapa tem um documento e um pull request:

| Etapa | Onde |
|---|---|
| Constituição: as regras do projeto | [constitution.md](.specify/memory/constitution.md) |
| Especificação: o que o app faz | [spec.md](specs/001-planejar-viagem/spec.md) |
| Plano: como fazer | [plan.md](specs/001-planejar-viagem/plan.md) |
| Tarefas | [tasks.md](specs/001-planejar-viagem/tasks.md) |
| Diário, com comandos, decisões e tropeços | [diario.md](docs/caso/diario.md) |
| Revisão de código e segurança | [revisao.md](docs/caso/revisao.md) |
| Validação, com o que falta conferir | [validacao.md](docs/caso/validacao.md) |

O código é novo. Os lugares, dicas e fotos de Rio, São Paulo, Paris e Nova York vieram da primeira versão do app.

## Créditos

Autor e licença de cada foto do catálogo e as fontes dos dados estão no app, em "Créditos e fontes". Mapas © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright).
