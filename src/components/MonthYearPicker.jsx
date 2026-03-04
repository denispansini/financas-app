import { useEffect, useMemo, useState } from "react"
import Modal from "./Modal"

const MESES = [
  { key: "01", label: "Jan" },
  { key: "02", label: "Fev" },
  { key: "03", label: "Mar" },
  { key: "04", label: "Abr" },
  { key: "05", label: "Mai" },
  { key: "06", label: "Jun" },
  { key: "07", label: "Jul" },
  { key: "08", label: "Ago" },
  { key: "09", label: "Set" },
  { key: "10", label: "Out" },
  { key: "11", label: "Nov" },
  { key: "12", label: "Dez" },
]

function pad2(n) {
  return String(n).padStart(2, "0")
}

function clampYear(y) {
  if (!Number.isFinite(y)) return 2000
  return Math.min(2100, Math.max(1900, y))
}

export default function MonthYearPicker({
  open,
  onClose,
  valueMonthKey,      // "YYYY-MM"
  onChangeMonthKey,   // (mk) => void
}) {
  const [yearStr, setYearStr] = useState("2026")

  const [valueYear, valueMonth] = useMemo(() => {
    const [y, m] = valueMonthKey.split("-")
    return [Number(y), String(m)]
  }, [valueMonthKey])

  useEffect(() => {
    setYearStr(String(valueYear))
  }, [valueYear])

  const yearNum = clampYear(Number(yearStr))

  function setMonth(monthKey) {
    onChangeMonthKey(`${yearNum}-${monthKey}`)
    onClose()
  }

  function setNow() {
    const d = new Date()
    const mk = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`
    onChangeMonthKey(mk)
    onClose()
  }

  function stepYear(delta) {
    const next = clampYear(valueYear + delta)
    setYearStr(String(next))
    // mantém o mês selecionado atual
    onChangeMonthKey(`${next}-${pad2(Number(valueMonth))}`)
  }

  function commitYear() {
    const next = clampYear(Number(yearStr))
    setYearStr(String(next))
    onChangeMonthKey(`${next}-${pad2(Number(valueMonth))}`)
  }

  return (
    <Modal open={open} onClose={onClose} title="Selecionar mês">
      <div className="space-y-5">
        {/* Cabeçalho ano */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => stepYear(-1)}
            className="h-9 w-9 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
            aria-label="Ano anterior"
          >
            ‹
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Ano</span>
            <input
              className="w-24 input text-center"
              inputMode="numeric"
              value={yearStr}
              onChange={(e) => setYearStr(e.target.value.replace(/[^\d]/g, "").slice(0, 4))}
              onBlur={commitYear}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  commitYear()
                }
              }}
              aria-label="Ano"
            />
          </div>

          <button
            type="button"
            onClick={() => stepYear(1)}
            className="h-9 w-9 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
            aria-label="Próximo ano"
          >
            ›
          </button>
        </div>

        {/* Grade de meses */}
        <div className="grid grid-cols-4 gap-2">
          {MESES.map((m) => {
            const isActive = valueMonth === m.key
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setMonth(m.key)}
                className={[
                  "px-3 py-3 rounded-xl text-sm border transition",
                  isActive
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50",
                ].join(" ")}
              >
                {m.label.toUpperCase()}
              </button>
            )
          })}
        </div>

        {/* Ações */}
        <div className="pt-2 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm border border-gray-200 text-gray-700 hover:bg-gray-50"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={setNow}
            className="px-4 py-2 rounded-lg text-sm bg-gray-900 text-white hover:bg-black"
          >
            Mês atual
          </button>
        </div>

        <p className="text-xs text-gray-400">
          Dica: você pode digitar o ano e pressionar Enter.
        </p>
      </div>
    </Modal>
  )
}