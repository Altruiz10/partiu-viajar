# Etapa 5: relatório do `/speckit-analyze`

Leitura cruzada de especificação, plano, tarefas e modelo de dados, feita na primeira versão da lista de tarefas. O comando só lê: as correções
vieram depois, e a última coluna diz o que foi feito.

| ID | Categoria | Gravidade | Onde | Problema | Correção |
|---|---|---|---|---|---|
| F1 | Inconsistência | Alta | FR-014 e cenário 3 da história 5 | Um dia tem no máximo 5 paradas, mas o cenário fala em 8 | FR-014 agora vale para o roteiro gerado; à mão a pessoa pode passar, com aviso de dia cheio |
| F2 | Inconsistência | Alta | Histórias 3 e 5, fase 8 | Dois cenários pedem uso sem internet antes da fase que o constrói | O uso sem internet foi para a história 3 |
| E1 | Cobertura | Alta | data-model.md | 7 campos com regra não eram citados por nenhuma tarefa: categorias, descrição, dica e nome do lugar; destino, lugares e roteiro da viagem | Citações acrescentadas |
| E2 | Cobertura | Média | Casos de borda | "Foto que não carrega" não tinha tarefa | Incluída no cartão e no teste da história 1 |
| D1 | Constituição | Baixa | Princípio VII | Cita a revista, e o caso agora vai para o bônus do livro | Aguarda a decisão do Ruiz sobre o formato |

**Números**: 54 requisitos e critérios (46 FR e 8 SC), 80 tarefas, 100% dos requisitos com ao menos uma tarefa, nenhum problema crítico, nenhuma
duplicação, nenhum princípio violado.
