# Prisma fica na linha 6 e nunca em versão canary, beta ou RC

`prisma` e `@prisma/client` ficam na 6.19.3, a última estável da linha 6, mesmo quando os outros pacotes são atualizados. É a camada que toca o banco de produção e roda as migrations no start do container, então não aceita pré-lançamento, e um major dela merece uma mudança própria, com teste contra um banco real.

## Considered Options

- **Prisma 7 estável (7.10.1)**: é o próximo passo natural, mas é um major. Fica para uma PR só dele, fora de uma atualização geral de pacotes.
- **Prisma 8**: em 2026-12-22 a tag `latest` do pacote `prisma` no npm apontava para `8.0.0-rc.46`, e o `@prisma/client` não tinha nenhuma 8 estável.

## Consequences

- Não use `bun update --latest` sem filtro no backend: ele segue a tag `latest` e pode instalar um RC do `prisma`. Atualize os demais pacotes pelo nome.
- `prisma` e `@prisma/client` sobem sempre juntos, na mesma versão.
