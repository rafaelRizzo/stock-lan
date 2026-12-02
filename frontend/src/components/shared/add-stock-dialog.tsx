import { useEffect, useMemo, useState, type FormEvent } from "react"
import { LoaderCircle } from "lucide-react"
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
import { useAddNoCostStock } from "@/hooks/stock/use-stock-batches"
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
  const [error, setError] = useState<string | null>(null)
  const quantityTypes = useQuantityTypes({ page: 1, limit: 100, status: "ACTIVE" })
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
  useEffect(() => {
    if (product) {
      setQuantity("")
      setQuantityTypeId("")
      setSupplierId("")
      setObs("")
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
    setError(null)
    try {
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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Adicionar estoque</DialogTitle>
          <DialogDescription>
            {product
              ? `Adicione um lote sem custo de compra para ${product.name}.`
              : ""}
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={submit}>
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
            Fornecedor (opcional)
            <SearchableSelect
              className="h-10 w-full rounded-xl border-[#dce3de] bg-background shadow-none dark:border-border"
              items={supplierOptions}
              onValueChange={setSupplierId}
              placeholder="Bonificação, produção própria..."
              value={supplierId}
            />
            <p className="text-xs text-muted-foreground">
              Informe quando o produto veio de um fornecedor de graça
              (bonificação). Deixe em branco para produção própria.
            </p>
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Observação
            <Textarea
              className="min-h-20 rounded-xl border-[#dce3de] bg-background shadow-none dark:border-border"
              onChange={(event) => setObs(event.target.value)}
              placeholder="Opcional"
              value={obs}
            />
          </label>
          {error && <p className="text-sm font-medium text-red-400">{error}</p>}
          <DialogFooter>
            <Button
              className="rounded-xl bg-[#173f31] text-white hover:bg-[#245742]"
              disabled={addStock.isPending}
              type="submit"
            >
              {addStock.isPending && (
                <LoaderCircle className="size-4 animate-spin" />
              )}
              Adicionar estoque
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
