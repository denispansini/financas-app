import { useMemo, useState } from "react"
import Modal from "./Modal"
import { useFinance } from "../context/FinanceContext"

export default function NovoLancamentoModal({ open, onClose }) {
  const { addTransacao, addRecorrencia } = useFinance()

  const [tipo, setTipo] = useState("D") // D = Despesa | R = Receita

  // campos principais
  const [descricao, setDescricao] = useState("")
  const [valor, setValor] = useState("")
  const [data, setData] = useState("") // YYYY-MM-DD
  const [categoria, setCategoria] = useState("")
  const [conta, setConta] = useState("")

  // extras (somente despesa)
  const [fixa, setFixa] = useState(false)          // indeterminada
  const [repetir, setRepetir] = useState(false)    // por quantidade
  const [quantidadeMeses, setQuantidadeMeses] = useState("") // N

  const categoriasMock = useMemo(
    () => ["Alimentação", "Moradia", "Transporte", "Serviços", "Lazer", "Renda"],
    []
  )
  const contasMock = useMemo(() => ["Nubank", "Itaú", "Dinheiro"], [])

  function resetForm() {
    setTipo("D")
    setDescricao("")
    setValor("")
    setData("")
    setCategoria("")
    setConta("")
    setFixa(false)
    setRepetir(false)
    setQuantidadeMeses("")
  }

  function parseValor(input) {
    const cleaned = input.replace(/\./g, "").replace(",", ".").trim()
    const n = Number(cleaned)
    return Number.isFinite(n) ? n : NaN
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        onClose()
        resetForm()
      }}
      title="Novo lançamento"
    >
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault()

          const valorNum = parseValor(valor)
          if (!descricao || !categoria || !conta || !Number.isFinite(valorNum)) return
          if (!data) return // agora SEMPRE precisamos de data (base do dia do mês)

          // ✅ Se for despesa e marcada fixa ou repetir -> vira recorrência
          if (tipo === "D" && (fixa || repetir)) {
            let qtd = null

            if (repetir) {
              const n = Number(quantidadeMeses)
              if (!Number.isFinite(n) || n <= 0) return
              qtd = n
            }

            addRecorrencia({
              descricao,
              valor: valorNum,
              categoria,
              conta,
              dataBase: data,          // define o dia do mês
              fixa: !!fixa,             // fixa = indeterminada
              quantidadeMeses: qtd,     // repetir = N meses | fixa = null
            })

            onClose()
            resetForm()
            return
          }

          // ✅ caso normal (receita ou despesa comum)
          addTransacao({
            tipo,
            descricao,
            categoria,
            conta,
            valor: valorNum,
            data,
          })

          onClose()
          resetForm()
        }}
      >
        {/* Tipo */}
        <div>
          <label className="text-xs text-gray-500">Tipo</label>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setTipo("D")}
              className={`px-3 py-2 rounded-lg text-sm border transition ${
                tipo === "D"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              Despesa
            </button>

            <button
              type="button"
              onClick={() => setTipo("R")}
              className={`px-3 py-2 rounded-lg text-sm border transition ${
                tipo === "R"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              Receita
            </button>
          </div>
        </div>

        {/* Campos principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Descrição">
            <input
              className="input"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex: Mercado"
            />
          </Field>

          <Field label="Valor (R$)">
            <input
              className="input"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
            />
          </Field>

          {/* Data é base para recorrência e também para lançamentos normais */}
          <Field label={tipo === "D" && (fixa || repetir) ? "Data (base do vencimento)" : "Data"}>
            <input
              className="input"
              type="date"
              value={data}
              onChange={(e) => setData(e.target.value)}
            />
          </Field>

          <Field label="Categoria">
            <select
              className="input"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            >
              <option value="">Selecione</option>
              {categoriasMock.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Conta">
            <select
              className="input"
              value={conta}
              onChange={(e) => setConta(e.target.value)}
            >
              <option value="">Selecione</option>
              {contasMock.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {/* Extras (somente Despesa) */}
        {tipo === "D" && (
          <div className="space-y-4 pt-2">
            <div className="flex gap-6">
              {/* ✅ FIXA: sem campos */}
              <div className="flex items-center gap-2">
                <input
                  id="fixa"
                  type="checkbox"
                  checked={fixa}
                  onChange={(e) => setFixa(e.target.checked)}
                />
                <label htmlFor="fixa" className="text-sm text-gray-700">
                  Despesa fixa
                </label>
              </div>

              {/* ✅ REPEAT substitui Parcelado */}
              <div className="flex items-center gap-2">
                <input
                  id="repetir"
                  type="checkbox"
                  checked={repetir}
                  onChange={(e) => setRepetir(e.target.checked)}
                />
                <label htmlFor="repetir" className="text-sm text-gray-700">
                  Repetir
                </label>
              </div>
            </div>

            {/* ✅ quando marcar repetir: aparece quantidade de meses */}
            {repetir && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Quantidade de meses">
                  <input
                    className="input"
                    type="number"
                    min="1"
                    max="240"
                    value={quantidadeMeses}
                    onChange={(e) => setQuantidadeMeses(e.target.value)}
                    placeholder="Ex: 12"
                  />
                </Field>

                <div className="text-xs text-gray-400 flex items-end">
                  A data acima define o dia do vencimento em cada mês.
                </div>
              </div>
            )}

            {/* dica sutil */}
            {fixa && !repetir && (
              <p className="text-xs text-gray-400">
                Despesa fixa repete todo mês até você cancelar.
              </p>
            )}
          </div>
        )}

        {/* Botões */}
        <div className="pt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onClose()
              resetForm()
            }}
            className="px-4 py-2 rounded-lg text-sm border border-gray-200 text-gray-700 hover:bg-gray-50"
          >
            Cancelar
          </button>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-sm bg-gray-900 text-white hover:bg-black"
          >
            Salvar
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="text-xs text-gray-500">{label}</label>
      <div className="mt-2">{children}</div>
    </div>
  )
}