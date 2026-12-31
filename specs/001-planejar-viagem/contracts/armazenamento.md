# Contrato: dados guardados no aparelho

| Chave no `localStorage` | Conteúdo |
|---|---|
| `partiu-viajar:v1:viagens` | lista de ids, da mais recente para a mais antiga |
| `partiu-viajar:v1:viagem:<id>` | uma Viagem, conforme o [modelo de dados](../data-model.md) |
| `partiu-viajar:v1:idioma` | `en`, `pt` ou `es` |
| `partiu-viajar:v1:aviso-instalar` | data em que a pessoa tocou em "Agora não" |

- Cada viagem fica em um registro próprio: uma corrompida não afeta as outras.
- Toda leitura é validada campo a campo. Registro inválido é descartado, e o app avisa que uma viagem não pôde ser aberta.
- Sem espaço ou com armazenamento bloqueado, o app continua em memória e avisa que a viagem some ao fechar.
- As chaves têm nome próprio e não se misturam com as da primeira versão.
