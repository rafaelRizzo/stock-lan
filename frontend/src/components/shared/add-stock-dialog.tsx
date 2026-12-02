import { useEffect, useMemo, useState, type FormEvent } from "react"
import { LoaderCircle } from "lucide-react"
import { DialogScrollArea } from "@/components/shared/dialog-scroll-area"
import { Button } from "@/components/ui/button"
import { SearchableSelect } from "@/components/shared/searchable-select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useQuantityTypes } from "@/hooks/quantity-types/use-quantity-types"
import {
  useAddNoCostStock,
  useCreateStockBatch,
} from "@/hooks/stock/use-stock-batches"
import { useSuppliers } from "@/hooks/suppliers/use-suppliers"
import { getApiErrorMessage } from "@/lib/http"

export function AddStockDialog({
  onClose,
  product,
}: {
  onClose: () => void
  product: { id: string; name: string } | null
}) {
  const [quantity, setQuantity] = useState("")
  const [quantityTypeId, setQuantityTypeId] = useState("")
  const [supplierId, setSupplierId] = useState("")
  const [obs, setObs] = useState("")
  const [mode, setMode] = useState<"REPLENISH" | "PURCHASE">("REPLENISH")
  const [priceBuy, setPriceBuy] = useState("")
  const [dateBuy, setDateBuy] = useState("")
  const [error, setError] = useState<string | null>(null)
  const quantityTypes = useQuantityTypes({
    page: 1,
    limit: 100,
    status: "ACTIVE",
  })
  const suppliers = useSuppliers({ page: 1, limit: 100, status: "ACTIVE" })
  const supplierOptions = useMemo(
    () =>
      suppliers.data?.data.map((item) => ({
        value: item.id,
        label: item.name,
      })) ?? [],
    [suppliers.data]
  )
  const addStock = useAddNoCostStock()
  const createBatch = useCreateStockBatch()
  const purchase = mode === "PURCHASE"
  const pending = addStock.isPending || createBatch.isPending
  const totalCost =
    Number(quantity.replace(",", ".")) * Number(priceBuy.replace(",", "."))
  useEffect(() => {
    if (product) {
      setQuantity("")
      setQuantityTypeId("")
      setSupplierId("")
      setObs("")
      setMode("REPLENISH")
      setPriceBuy("")
      setDateBuy(new Date().toISOString().slice(0, 10))
      setError(null)
    }
  }, [product])
  useEffect(() => {
    if (!quantityTypeId && quantityTypes.data?.data.length === 1)
      setQuantityTypeId(quantityTypes.data.data[0].id)
  }, [quantityTypes.data, quantityTypeId])
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!product) return
    const value = Number(quantity.replace(",", "."))
    if (!Number.isFinite(value) || value <= 0)
      return setError("Informe uma quantidade válida.")
    if (!quantityTypeId) return setError("Selecione a unidade.")
    const price = Number(priceBuy.replace(",", "."))
    if (purchase) {
      if (!supplierId) return setError("Selecione o fornecedor da compra.")
      if (!Number.isFinite(price) || price <= 0)
        return setError("Informe o preço de compra por unidade.")
      if (!dateBuy) return setError("Informe a data da compra.")
    }
    setError(null)
    try {
      if (purchase)
        await createBatch.mutateAsync({
          productId: product.id,
          supplierId,
          quantityTypeId,
          quantityIn: value,
          priceBuy: price,
          dateBuy: new Date(`${dateBuy}T12:00:00`),
          notifyLimit: false,
          obs: obs.trim() || undefined,
        })
      else
        await addStock.mutateAsync({
          productId: product.id,
          supplierId: supplierId || undefined,
          quantityTypeId,
          quantity: value,
          obs: obs.trim() || undefined,
        })
      onClose()
    } catch (reason) {
      setError(getApiErrorMessage(reason))
    }
  }
  return (
    <Dialog onOpenChange={(open) => !open && onClose()} open={Boolean(product)}>
      <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden! sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Adicionar estoque</DialogTitle>
          <DialogDescription>
            {product
              ? purchase
                ? `Registre uma compra de ${product.name}. O valor sai do caixa.`
                : `Adicione um lote sem custo de compra para ${product.name}.`
              : ""}
          </DialogDescription>
        </DialogHeader>
        <form className="contents" onSubmit={submit}>
          <DialogScrollArea>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["REPLENISH", "Reposição (sem custo)"],
                    ["PURCHASE", "Compra (saída no caixa)"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    className={`h-10 rounded-xl border px-3 text-sm font-medium transition-colors ${
                      mode === value
                        ? "border-transparent bg-primary text-primary-foreground"
                        : "border-[#dce3de] bg-input/50 dark:border-border"
                    }`}
                    key={value}
                    onClick={() => setMode(value)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label className="grid gap-2 text-sm font-medium">
                Quantidade
                <Input
                  className="h-10 rounded-xl border-[#dce3de] bg-background shadow-none dark:border-border"
                  inputMode="decimal"
                  onChange={(event) =>
                    setQuantity(
                      event.target.value
                        .replace(/[^0-9,]/g, "")
                        .replace(/(,.*),/g, "$1")
                    )
                  }
                  placeholder="0"
                  value={quantity}
                />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Unidade
                <Select
                  onValueChange={(value) => setQuantityTypeId(value ?? "")}
                  value={quantityTypeId}
                >
                  <SelectTrigger className="h-10! w-full rounded-xl! border-[#dce3de]! bg-background! shadow-none dark:border-border!">
                    <span>
                      {quantityTypes.data?.data.find(
                        (item) => item.id === quantityTypeId
                      )?.name || "Selecione"}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    {quantityTypes.data?.data.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="grid gap-2 text-sm font-medium">
                {purchase ? "Fornecedor" : "Fornecedor (opcional)"}
                <SearchableSelect
                  className="h-10 w-full rounded-xl border-[#dce3de] bg-background shadow-none dark:border-border"
                  items={supplierOptions}
                  onValueChange={setSupplierId}
                  placeholder="Bonificação, produção própria..."
                  value={supplierId}
                />
                {!purchase && (
                  <p className="text-xs text-muted-foreground">
                    Informe quando o produto veio de um fornecedor de graça
                    (bonificação). Deixe em branco para produção própria.
                  </p>
                )}
              </label>
              {purchase && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-medium">
                    Preço de compra (unidade)
                    <Input
                      className="h-10 rounded-xl border-[#dce3de] bg-background shadow-none dark:border-border"
                      inputMode="decimal"
                      onChange={(event) =>
                        setPriceBuy(
                          event.target.value
                            .replace(/[^0-9,]/g, "")
                            .replace(/(,.*),/g, "$1")
                        )
                      }
                      placeholder="0,00"
                      value={priceBuy}
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-medium">
                    Data da compra
                    <Input
                      className="h-10 rounded-xl border-[#dce3de] bg-background shadow-none dark:border-border"
                      onChange={(event) => setDateBuy(event.target.value)}
                      type="date"
                      value={dateBuy}
                    />
                  </label>
                  {Number.isFinite(totalCost) && totalCost > 0 && (
                    <p className="text-xs text-muted-foreground sm:col-span-2">
                      Saída no caixa: R${" "}
                      {totalCost.toLocaleString("pt-BR", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  )}
                </div>
              )}
              <label className="grid gap-2 text-sm font-medium">
                Observação
                <Textarea
                  className="min-h-20 rounded-xl border-[#dce3de] bg-background shadow-none dark:border-border"
                  onChange={(event) => setObs(event.target.value)}
                  placeholder="Opcional"
                  value={obs}
                />
              </label>
            </div>
          </DialogScrollArea>
          {error && <p className="text-sm font-medium text-red-400">{error}</p>}
          <DialogFooter>
            <Button
              className="rounded-xl bg-[#173f31] text-white hover:bg-[#245742]"
              disabled={pending}
              type="submit"
            >
              {pending && <LoaderCircle className="size-4 animate-spin" />}
              {purchase ? "Registrar compra" : "Adicionar estoque"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
