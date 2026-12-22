# Release automática a cada merge na main, com versão calculada pelos commits

A release era disparada à mão, com quem publicava escolhendo patch, minor ou major. Agora todo push na `main` (na prática, o merge de uma PR) roda `.github/workflows/release.yml`, que lê os conventional commits desde a última tag, calcula a versão, cria a tag e publica as notas. O modelo é o do crm-callcenter.

| Commit desde a última tag | Versão |
| --- | --- |
| `tipo!:` ou `BREAKING CHANGE:` no corpo | major |
| `feat` | minor |
| `fix`, `perf`, `ui` | patch |
| só `chore`, `docs`, `refactor`, `ci`, `build`, `test`, `style` | nenhuma release |

## Considered Options

- **Só disparo manual** (como era): dependia de alguém lembrar, e o tipo de versão ficava a critério de quem clicava. O disparo manual continua existindo como exceção, para forçar um tipo.
- **semantic-release ou release-please**: resolvem o mesmo, mas trazem dependência e configuração para um cálculo que cabe em um script no próprio workflow.

## Consequences

- A mensagem do commit passa a ter efeito: um `feat` escrito como `chore` não gera release. Commit fora do padrão é ignorado, tanto na versão quanto nas notas.
- Com squash merge, o título da PR precisa seguir o padrão, porque é ele que vira o commit na `main`.
- Os workflows entram em fila (`concurrency`), para dois merges seguidos não calcularem a mesma tag.
- A tag não dispara deploy. O deploy continua sendo o `scripts/auto-deploy.sh`, que acompanha a branch no servidor.
