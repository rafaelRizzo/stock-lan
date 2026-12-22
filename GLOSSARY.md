# Stock LAN

Controle de estoque, vendas e caixa de uma operação que compra matéria-prima e produtos, vende à vista ou a prazo e acompanha o que tem a receber.

## Language

### Estoque

**Produto**:
Item que a operação compra, vende ou os dois. É **Matéria-prima**, produto acabado ou ambos.
_Avoid_: mercadoria, artigo

**Matéria-prima**:
**Produto** usado internamente, que não pode ser vendido diretamente e por isso dispensa preço de venda.
_Avoid_: insumo

**Lote**:
Quantidade de um **Produto** que entrou em uma data, com seu próprio preço de compra e saldo. A saída consome sempre o lote de compra mais antigo.
_Avoid_: entrada, remessa

**Movimentação de estoque**:
Registro de uma quantidade que entrou, saiu, foi ajustada ou foi estornada em um **Lote**.
_Avoid_: movimentação (sozinha, confunde com **Movimentação de caixa**)

**Fornecedor**:
De quem um **Lote** foi comprado.
_Avoid_: revendedor

**Tipo de quantidade**:
Unidade em que um **Lote** é contado.
_Avoid_: medida

### Venda

**Venda**:
Saída de um ou mais **Produtos** para um cliente, com um total e uma situação: pendente, paga, **Cortesia**, **A prazo** ou cancelada.
_Avoid_: pedido

**Cortesia**:
**Venda** que baixa o estoque e não será cobrada.
_Avoid_: grátis, brinde

**Venda a prazo**:
**Venda** ainda não quitada, ligada a um **Devedor**.
_Avoid_: fiado

**Devedor**:
Pessoa cadastrada que compra **A prazo**. O nome do cliente escrito na **Venda** é só texto e não cria um devedor.
_Avoid_: cliente

**Pagamento**:
Valor abatido de uma **Venda**, em uma forma de pagamento. A soma dos pagamentos nunca passa do total da venda.
_Avoid_: baixa

**Valor recebido**:
Quantia em dinheiro que o cliente entregou no ato da **Venda**. Pode ser maior que o total e não é o **Pagamento**.
_Avoid_: valor pago

**Troco**:
Diferença entre o **Valor recebido** e o total da **Venda**, devolvida ao cliente na hora.

### Financeiro

**Movimentação de caixa**:
Depósito ou retirada de dinheiro no **Caixa**, avulsa ou originada de um **Pagamento**, de uma **Despesa** ou da compra de um **Lote**.
_Avoid_: lançamento

**Caixa**:
Saldo da operação: depósitos menos retiradas.

**Despesa**:
Conta a pagar com valor e vencimento.
_Avoid_: gasto

**Modelo de despesa**:
Base de uma **Despesa** que se repete toda semana, mês ou ano.
_Avoid_: despesa fixa

**Contas a receber**:
O que falta receber das **Vendas a prazo**, já descontados os **Pagamentos** parciais.
_Avoid_: dívidas
