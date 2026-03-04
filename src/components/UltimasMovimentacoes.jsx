import { useFinance } from "../context/FinanceContext"

export default function UltimasMovimentacoes() {
  const { transacoes, mesSelecionado, toMonthKey } = useFinance()

  const lista = transacoes
    .filter((t) => toMonthKey(t.data) === mesSelecionado)
    .slice(0, 6)

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">Últimas movimentações</h3>
        <span className="text-xs text-gray-500">mês selecionado</span>
      </div>

      <div className="divide-y divide-gray-100">
        {lista.length === 0 ? (
          <div className="px-6 py-6 text-sm text-gray-500">Sem lançamentos neste mês.</div>
        ) : (
          lista.map((m) => (
            <div key={m.id} className="px-6 py-4 flex items-center justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      m.tipo === "R"
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {m.tipo === "R" ? "Receita" : "Despesa"}
                  </span>
                  <p className="text-sm font-medium text-gray-900 truncate">{m.descricao}</p>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {m.categoria} • {m.data.split("-").reverse().slice(0,2).join("/")}
                </p>
              </div>

              <div className={`text-sm font-semibold ${m.tipo === "R" ? "text-green-600" : "text-red-600"}`}>
                {m.tipo === "R" ? "+" : "-"}{" "}
                {m.valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}