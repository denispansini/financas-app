import { createContext, useContext, useEffect, useMemo, useState } from "react"

const FinanceContext = createContext(null)

function pad2(n) {
  return String(n).padStart(2, "0")
}

export function toMonthKey(dateStr) {
  const [y, m] = dateStr.split("-")
  return `${y}-${m}`
}

function dateFromMonthAndDay(monthKey, day) {
  const [y, m] = monthKey.split("-").map(Number)
  const lastDay = new Date(y, m, 0).getDate()
  const finalDay = Math.min(Number(day), lastDay)
  return `${y}-${pad2(m)}-${pad2(finalDay)}`
}

function monthsDiff(fromMonthKey, toMonthKey) {
  const [fy, fm] = fromMonthKey.split("-").map(Number)
  const [ty, tm] = toMonthKey.split("-").map(Number)
  return (ty * 12 + (tm - 1)) - (fy * 12 + (fm - 1))
}

export function FinanceProvider({ children }) {
  const today = new Date()
  const initialMonthKey = `${today.getFullYear()}-${pad2(today.getMonth() + 1)}`

  const [mesSelecionado, setMesSelecionado] = useState(initialMonthKey)

  const [transacoes, setTransacoes] = useState([
    { id: "t1", tipo: "R", descricao: "Salário", categoria: "Renda", conta: "Nubank", valor: 5000, data: `${initialMonthKey}-05` },
    { id: "t2", tipo: "D", descricao: "Aluguel", categoria: "Moradia", conta: "Itaú", valor: 1500, data: `${initialMonthKey}-01` },
    { id: "t3", tipo: "D", descricao: "Mercado", categoria: "Alimentação", conta: "Nubank", valor: 320, data: `${initialMonthKey}-08` },
  ])

  /**
   * Recorrências
   * - fixa: true  -> indeterminada (até cancelar)
   * - quantidadeMeses: number|null -> se number, gera por N meses a partir do mês base
   * - dataBase: YYYY-MM-DD -> define o dia do mês
   * - encerradoEmMonthKey: YYYY-MM|null -> se setado, não gera a partir desse mês (inclusive)
   * - excecoesMonthKeys: string[] -> meses que NÃO devem ser gerados (Somente esta)
   */
  const [recorrencias, setRecorrencias] = useState([])

  function newId(prefix) {
    return `${prefix}_${crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(16).slice(2)}`
  }

  function addTransacao(payload) {
    setTransacoes((prev) => [{ id: newId("t"), ...payload }, ...prev])
  }

  function addRecorrencia(payload) {
    const rec = {
      id: newId("rec"),
      ativo: true,
      descricao: payload.descricao,
      valor: payload.valor,
      categoria: payload.categoria,
      conta: payload.conta,
      dataBase: payload.dataBase, // define dia do mês
      fixa: !!payload.fixa,
      quantidadeMeses: payload.quantidadeMeses ?? null,
      encerradoEmMonthKey: null,
      excecoesMonthKeys: [],
    }
    setRecorrencias((prev) => [rec, ...prev])

    // gera imediatamente pro mês atual
    setTimeout(() => gerarRecorrenciasParaMes(mesSelecionado), 0)
  }

  function gerarRecorrenciasParaMes(monthKey) {
    setTransacoes((prev) => {
      const next = [...prev]

      for (const r of recorrencias) {
        if (!r.ativo) continue
        if (!r.dataBase) continue

        const baseMonthKey = toMonthKey(r.dataBase)

        // antes do mês base, não gera
        if (monthKey < baseMonthKey) continue

        // encerramento (Esta e futuras)
        if (r.encerradoEmMonthKey && monthKey >= r.encerradoEmMonthKey) continue

        // exceção (Somente esta)
        if (Array.isArray(r.excecoesMonthKeys) && r.excecoesMonthKeys.includes(monthKey)) continue

        const diff = monthsDiff(baseMonthKey, monthKey)

        // repetir por quantidade
        if (Number.isFinite(r.quantidadeMeses) && r.quantidadeMeses !== null) {
          if (diff < 0 || diff >= r.quantidadeMeses) continue
        }
        // fixa indeterminada não tem limite

        const day = Number(r.dataBase.split("-")[2])
        const dataGerada = dateFromMonthAndDay(monthKey, day)

        const jaExiste = next.some(
          (t) => t.idRecorrencia === r.id && toMonthKey(t.data) === monthKey
        )

        if (!jaExiste) {
          next.unshift({
            id: newId("t"),
            tipo: "D",
            descricao: r.descricao,
            categoria: r.categoria,
            conta: r.conta,
            valor: r.valor,
            data: dataGerada,
            idRecorrencia: r.id,
          })
        }
      }

      return next
    })
  }

  // ✅ gera ao trocar mês e ao alterar recorrências
  useEffect(() => {
    if (recorrencias.length === 0) return
    gerarRecorrenciasParaMes(mesSelecionado)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mesSelecionado, recorrencias])

  /**
   * Cancelamentos:
   * - "only_this": cancela só o lançamento desse mês (cria exceção no monthKey)
   * - "this_and_future": encerra recorrência a partir desse monthKey (inclusive)
   * - "all": desativa recorrência e remove todas transações geradas dela
   */
  function cancelarRecorrencia({ idRecorrencia, monthKey, mode }) {
    if (!idRecorrencia) return

    if (mode === "only_this") {
      setRecorrencias((prev) =>
        prev.map((r) => {
          if (r.id !== idRecorrencia) return r
          const set = new Set(r.excecoesMonthKeys || [])
          set.add(monthKey)
          return { ...r, excecoesMonthKeys: Array.from(set) }
        })
      )

      // remove a transação gerada desse mês (se existir)
      setTransacoes((prev) =>
        prev.filter((t) => !(t.idRecorrencia === idRecorrencia && toMonthKey(t.data) === monthKey))
      )
      return
    }

    if (mode === "this_and_future") {
      setRecorrencias((prev) =>
        prev.map((r) => {
          if (r.id !== idRecorrencia) return r
          return { ...r, encerradoEmMonthKey: monthKey }
        })
      )

      // remove transações geradas desse monthKey pra frente
      setTransacoes((prev) =>
        prev.filter((t) => {
          if (t.idRecorrencia !== idRecorrencia) return true
          const mk = toMonthKey(t.data)
          return mk < monthKey
        })
      )
      return
    }

    if (mode === "all") {
      setRecorrencias((prev) =>
        prev.map((r) => (r.id === idRecorrencia ? { ...r, ativo: false } : r))
      )

      // remove todas transações geradas por essa recorrência
      setTransacoes((prev) => prev.filter((t) => t.idRecorrencia !== idRecorrencia))
    }
  }

  const value = useMemo(
    () => ({
      mesSelecionado,
      setMesSelecionado,
      transacoes,
      addTransacao,
      recorrencias,
      addRecorrencia,
      cancelarRecorrencia,
      toMonthKey,
    }),
    [mesSelecionado, transacoes, recorrencias]
  )

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error("useFinance deve ser usado dentro de FinanceProvider")
  return ctx
}