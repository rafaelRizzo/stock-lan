# O troco é calculado na tela da venda e não é gravado

Em venda paga em dinheiro, o operador informa o valor recebido e a tela mostra o troco. Esses dois valores não vão para a API: o pagamento e a entrada no caixa continuam sendo o total da venda. O dinheiro que fica no caixa é o total, porque o troco sai na mesma hora, então gravar o valor recebido como pagamento deixaria o saldo errado.

## Considered Options

- **Gravar valor recebido e troco no pagamento**: permitiria consultar depois ou imprimir no comprovante, ao custo de coluna nova e migration. Ninguém pediu essa consulta. Se for preciso, entram como campos informativos, sem mudar o valor do pagamento.

## Consequences

- Ao reabrir uma venda para editar, o valor recebido aparece vazio.
- Valor recebido menor que o total bloqueia o registro só na tela. A API não conhece esse valor e não valida.
- Valor recebido vazio é aceito e significa que o cliente pagou o valor exato.
