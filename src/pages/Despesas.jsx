import { useMemo, useState } from "react"
import Layout from "../components/Layout"
import Modal from "../components/Modal"
import { useFinance } from "../context/FinanceContext"

function money(v) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

export default function Despesas() {
  const { transacoes, mesSelecionado, toMonthKey, cancelarRecorrencia } = useFinance()

  const despesasMes = useMemo(() => {
    return transacoes
      .filter((t) => t.tipo === "D" && toMonthKey(t.data) === mesSelecionado)
      .sort((a, b) => (a.data < b.data ? 1 : -1))
  }, [transacoes, mesSelecionado, toMonthKey])

  const [open, setOpen] = useState(false)
  const [alvo, setAlvo] = useState(null)

  function abrirCancelar(t) {
    setAlvo(t)
    setOpen(true)
  }

  function fechar() {
    setOpen(false)
    setAlvo(null)
  }

  function escolher(mode) {
    if (!alvo?.idRecorrencia) return
    cancelarRecorrencia({
      idRecorrencia: alvo.idRecorrencia,
      monthKey: mesSelecionado,
      mode,
    })
    fechar()
  }

  return (
    <Layout title="Despesas">
      <div className="space-y-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">Despesas do mês</h3>
            <span className="text-xs text-gray-500">{mesSelecionado}</span>
          </div>

          <div className="divide-y divide-gray-100">
            {despesasMes.length === 0 ? (
              <div className="px-6 py-6 text-sm text-gray-500">
                Nenhuma despesa neste mês.
              </div>
            ) : (
              despesasMes.map((d) => (
                <div key={d.id} className="px-6 py-4 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{d.descricao}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {d.categoria} • {d.conta} • {d.data.split("-").reverse().slice(0, 2).join("/")}
                      {d.idRecorrencia ? " • Recorrente" : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-sm font-semibold text-red-600">
                      - {money(d.valor)}
                    </div>

                    {d.idRecorrencia && (
                      <button
                        type="button"
                        onClick={() => abrirCancelar(d)}
                        className="px-3 py-2 rounded-lg text-xs border border-gray-200 text-gray-700 hover:bg-gray-50"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Modal open={open} onClose={fechar} title="Cancelar recorrência">
        <div className="space-y-4">
          <p className="text-sm text-gray-700">
            Como você quer cancelar?
          </p>

          <div className="grid gap-2">
            <button
              type="button"
              onClick={() => escolher("only_this")}
              className="px-4 py-2 rounded-lg text-sm border border-gray-200 text-gray-700 hover:bg-gray-50 text-left"
            >
              Somente esta
              <div className="text-xs text-gray-500">
                Remove apenas a despesa deste mês.
              </div>
            </button>

            <button
              type="button"
              onClick={() => escolher("this_and_future")}
              className="px-4 py-2 rounded-lg text-sm border border-gray-200 text-gray-700 hover:bg-gray-50 text-left"
            >
              Esta e futuras
              <div className="text-xs text-gray-500">
                Para de repetir a partir deste mês.
              </div>
            </button>

            <button
              type="button"
              onClick={() => escolher("all")}
              className="px-4 py-2 rounded-lg text-sm border border-red-200 text-red-700 hover:bg-red-50 text-left"
            >
              Todas
              <div className="text-xs text-gray-500">
                Cancela a recorrência inteira e remove todas as ocorrências.
              </div>
            </button>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={fechar}
              className="px-4 py-2 rounded-lg text-sm border border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              Fechar
            </button>
          </div>
        </div>
      </Modal>
    </Layout>
  )
}