# Diário do caso: Partiu refeito com o Spec Kit

Registro do que aconteceu, na ordem, para uso na revista Oficina de IA. Entram também os erros.
Horários em UTC.

## Condições da comparação (ler antes de comparar)
- O primeiro Partiu foi feito **sem** o Spec Kit, mas não sem método: já tinha PRD, regras numeradas, decisões e testes.
- Quem constrói esta versão é o mesmo tipo de agente (Claude), e ele leu a especificação, a arquitetura e uma tela da primeira
  versão antes de começar. Ele parte, portanto, de um problema já entendido. Tempo e número de erros não são comparáveis de forma justa.
- O código-fonte da primeira versão não é copiado. Se algo dela for reaproveitado, este diário diz o quê.

## Etapa 0: instalar (2026-12-31, 16:14)
```bash
uv tool install specify-cli --from "git+https://github.com/github/spec-kit.git@v1.5.1"
specify init partiu-viajar --integration claude --script sh
```
- Versão fixada: 1.5.1. O comando criou `.specify/` (modelos, scripts e constituição em branco) e nove skills em `.claude/skills/`.
- **Tropeço 1:** o agente não tem permissão para criar repositórios na conta do Ruiz (erro 403 do GitHub). O trabalho começou
  em um Git local, e o repositório ficou para o Ruiz criar.
- `specify init` não iniciou o Git. Foi preciso rodar `git init`.

## Pausa (2026-12-31, 16:15)
- O Ruiz decidiu levar esta construção para um projeto separado. O trabalho parou aqui de propósito.
- Feito: instalação do Spec Kit. **Nenhuma etapa do fluxo foi executada ainda**: a constituição continua em branco.
- Próximo passo: `/speckit-constitution`, depois `/speckit-specify`.

## Como retomar
```bash
git clone partiu-viajar.bundle partiu-viajar
cd partiu-viajar
git remote set-url origin https://github.com/Altruiz10/partiu-viajar.git   # depois que o repositório existir
git push -u origin main
```
