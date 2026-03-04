import Layout from "../components/Layout"
import CardResumo from "../components/CardResumo"
import UltimasMovimentacoes from "../components/UltimasMovimentacoes"
import { useFinance } from "../context/FinanceContext"
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from "recharts"

function money(v) {
  return v.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  })
}

export default function Dashboard() {
  const { transacoes, mesSelecionado, toMonthKey } = useFinance()

  const transacoesMes = transacoes.filter(
    (t) => toMonthKey(t.data) === mesSelecionado
  )

  const receitas = transacoesMes
    .filter((t) => t.tipo === "R")
    .reduce((sum, t) => sum + t.valor, 0)

  const despesas = transacoesMes
    .filter((t) => t.tipo === "D")
    .reduce((sum, t) => sum + t.valor, 0)

  const saldo = receitas - despesas

  // Agrupar despesas por categoria
  const categorias = {}

  transacoesMes
    .filter((t) => t.tipo === "D")
    .forEach((t) => {
      categorias[t.categoria] =
        (categorias[t.categoria] || 0) + t.valor
    })

  const dataCategorias = Object.entries(categorias).map(
    ([categoria, valor]) => ({
      name: categoria,
      value: valor
    })
  )

  const COLORS = [
    "#ef4444",
    "#f97316",
    "#eab308",
    "#22c55e",
    "#3b82f6",
    "#8b5cf6"
  ]

  return (
    <Layout title="Dashboard">

      <div className="space-y-6">

        {/* Cards resumo */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <CardResumo
            title="Receitas"
            value={money(receitas)}
            color="text-green-600"
          />

          <CardResumo
            title="Despesas"
            value={money(despesas)}
            color="text-red-600"
          />

          <CardResumo
            title="Saldo"
            value={money(saldo)}
            color={saldo >= 0 ? "text-green-600" : "text-red-600"}
          />

        </div>

        {/* Gráfico de categorias */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">

          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            Despesas por categoria
          </h3>

          {dataCategorias.length === 0 ? (
            <p className="text-sm text-gray-500">
              Nenhuma despesa registrada neste mês.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>

                <Pie
                  data={dataCategorias}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={110}
                >
                  {dataCategorias.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip formatter={(v) => money(v)} />

              </PieChart>
            </ResponsiveContainer>
          )}

        </div>

        {/* Últimas movimentações */}
        <UltimasMovimentacoes />

      </div>

    </Layout>
  )
}