import { useMemo, useState } from "react"
import NovoLancamentoModal from "./NovoLancamentoModal"
import { useFinance } from "../context/FinanceContext"
import MonthYearPicker from "./MonthYearPicker"

function monthLabel(monthKey) {
  const [y, m] = monthKey.split("-")
  const d = new Date(Number(y), Number(m) - 1, 1)
  return d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
}

export default function Header({ title }) {
  const [openNovo, setOpenNovo] = useState(false)
  const [openPicker, setOpenPicker] = useState(false)

  const { mesSelecionado, setMesSelecionado } = useFinance()

  // label bonitinho (Primeira letra maiúscula)
  const mesLabel = useMemo(() => {
    const s = monthLabel(mesSelecionado)
    return s.charAt(0).toUpperCase() + s.slice(1)
  }, [mesSelecionado])

  return (
    <>
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 md:px-8">
        <h1 className="text-base md:text-lg font-semibold text-gray-900">{title}</h1>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpenNovo(true)}
            className="px-3 py-2 rounded-lg text-sm bg-gray-900 text-white hover:bg-black"
          >
            + Novo
          </button>

          {/* ✅ Troca do select: abre o picker */}
          <button
            type="button"
            onClick={() => setOpenPicker(true)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            title="Selecionar mês"
          >
            {mesLabel}
          </button>

          <div className="w-8 h-8 rounded-full bg-gray-200" />
        </div>
      </header>

      <NovoLancamentoModal open={openNovo} onClose={() => setOpenNovo(false)} />

      <MonthYearPicker
        open={openPicker}
        onClose={() => setOpenPicker(false)}
        valueMonthKey={mesSelecionado}
        onChangeMonthKey={setMesSelecionado}
      />
    </>
  )
}