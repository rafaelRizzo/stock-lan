import type { ReactNode } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"

// Recuo de 4px por dentro e margem negativa por fora: o viewport corta o que passa da borda
// (anel de foco, borda de campo), e o alinhamento com o cabeçalho não muda.
export function DialogScrollArea({ children }: { children: ReactNode }) {
  return (
    <div className="-m-1 grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)]">
      <ScrollArea className="min-h-0 min-w-0">
        <div className="p-1">{children}</div>
      </ScrollArea>
    </div>
  )
}
