# Guia de validação

Como conferir que o app cumpre a especificação. Os comandos passam a existir na etapa de implementação.

## Preparar

Precisa do Node 22.

```bash
npm ci
npm run dev        # abre em http://localhost:5173
```

## Verificação automática

```bash
npm run check      # verificação de código, testes das regras e montagem do site
npm run test:e2e   # testes no navegador, em tela de celular de 360 px
```

Esperado: tudo passa, sem teste pulado.

## Conferência à mão

| # | O que fazer | O que esperar | Requisitos |
|---|---|---|---|
| 1 | Escolher Brasil, Minas Gerais, Ouro Preto | primeiro cartão em até 10 s, com foto | FR-001 a FR-003, SC-005 |
| 2 | Votar 5 vezes: gesto, botão e teclado; desfazer uma | o lugar desfeito volta ao topo | FR-004, FR-005 |
| 3 | Gerar o roteiro | todo match em um dia ou em "Ficaram de fora" | FR-011, SC-003 |
| 4 | Mover uma parada, reduzir para 1 dia, reabrir o app | nada some | FR-021, FR-023, FR-026 |
| 5 | Trocar EN, PT e ES | votos, ordem e nota iguais | FR-028 a FR-031 |
| 6 | Desligar a internet e reabrir | viagem e guia do Brasil abrem | FR-033, FR-038 |
| 7 | Abrir a rota de um dia com 8 paradas | duas partes que se emendam | FR-034 |
| 8 | Abrir "Mostrar ao motorista" com o app em inglês | nome em português, em letras grandes | FR-035 |
| 9 | Instalar no Android e no iPhone | abre pelo ícone, sem aviso de instalar | FR-036, FR-037 |
| 10 | Fazer o caminho principal com leitor de tela | cada ação é anunciada | FR-041, SC-006 |

Os itens 9 e 10 e o áudio do motorista precisam de aparelho real. O SC-002, dos 2 minutos, precisa de uma pessoa que nunca usou o app.

Formatos e serviços: [modelo de dados](./data-model.md), [armazenamento](./contracts/armazenamento.md) e [fontes externas](./contracts/fontes-externas.md).
