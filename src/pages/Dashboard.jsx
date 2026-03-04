import Layout from "../components/Layout"
import CardResumo from "../components/CardResumo"
import UltimasMovimentacoes from "../components/UltimasMovimentacoes"
import { useFinance } from "../context/FinanceContext"

function currency(v) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

export default function Dashboard() {
  const { transacoes, mesSelecionado, toMonthKey } = useFinance()

  const transacoesMes = transacoes.filter((t) => toMonthKey(t.data) === mesSelecionado)

  const receitas = transacoesMes
    .filter((t) => t.tipo === "R")
    .reduce((acc, t) => acc + t.valor, 0)

  const despesas = transacoesMes
    .filter((t) => t.tipo === "D")
    .reduce((acc, t) => acc + t.valor, 0)

  const saldo = receitas - despesas

  return (
    <Layout title="Dashboard">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CardResumo titulo="Receitas do mês" valor={currency(receitas)} cor="text-green-600" />
          <CardResumo titulo="Despesas do mês" valor={currency(despesas)} cor="text-red-600" />
          <CardResumo titulo="Saldo" valor={currency(saldo)} cor="text-blue-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <UltimasMovimentacoes />
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm text-gray-500">
            (Próximo) Gráfico por categoria
          </div>
        </div>
      </div>
    </Layout>
  )
}