# Revisão de código e segurança (T078, 2027-01-02)

Feita pelo mesmo agente que escreveu o código, lendo todo o `src`. Não substitui a revisão de outra pessoa.

## Corrigidos, com teste

| # | Achado | Consequência | Correção |
|---|---|---|---|
| 1 | Um "%" solto no endereço de uma foto causava erro ao ler o título | Nenhum lugar da cidade recebia resumo e crédito | `src/servicos/lugares.ts` usa o título como veio |
| 2 | Se a tabela de tipos falhasse ao carregar, a falha ficava guardada | "Tentar de novo" só funcionava depois de recarregar a página | A próxima tentativa carrega de novo |
| 3 | Uma viagem alterada no aparelho podia ter qualquer texto como código de lugar, e ele entra na consulta à Wikidata | Consulta estragada; a Wikidata pública só permite leitura | `src/servicos/armazenamento.ts` exige o formato `Q123` |
| 4 | Em Cusco, o primeiro cartão era a própria cidade | Sugestão sem sentido | A busca exclui o item com o código GeoNames da cidade |
| 5 | Ao abrir a lista de países, o foco ia para "Fechar", e não para a busca | Quem usa teclado precisava de mais um passo | O foco vai para a busca |
| 6 | Painéis longos sem botão não rolavam com o teclado | "Mostrar ao motorista" podia ficar cortado | A área do painel recebe foco |
| 7 | Um arquivo de fonte embutido no código era barrado pela política de segurança | Letras de alguns alfabetos sem a fonte do app | Arquivos não são mais embutidos |

Corrigido sem teste próprio: a mensagem de falha da lista de um país podia aparecer, por um instante, ao abrir a de outro (`src/telas/Lista.tsx`).

## Segurança

- `public/_headers` só deixa o app falar com os endereços do [contrato](../../specs/001-planejar-viagem/contracts/fontes-externas.md). Um teste percorre o app e outro confirma que
  chamadas, imagens e código de outro endereço são barrados. Não há cookies nem medição de uso.
- Não há `innerHTML`, `dangerouslySetInnerHTML` nem `eval`. Texto de fora aparece como texto.
- `npm audit --omit=dev`: nenhuma falha conhecida nas bibliotecas que vão para o site.
- Busca por formatos comuns de chave de acesso em todo o histórico do repositório: nada encontrado. O app não usa chave.

## Limite conhecido

Com a mesma viagem aberta em duas abas, a última a gravar vence: uma mudança pode se perder, e uma viagem excluída pode voltar. Não corrigi: pede sincronizar as abas, e a
especificação não trata disso.
