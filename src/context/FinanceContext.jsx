import { createContext, useContext, useEffect, useMemo, useState } from "react"

const FinanceContext = createContext(null)

const STORAGE_KEY = "financas_app_data"

function pad2(n) {
  return String(n).padStart(2, "0")
}

function loadStorage() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : null
  } catch {
    return null
  }
}

export function toMonthKey(dateStr) {
  const [y, m] = dateStr.split("-")
  return `${y}-${m}`
}

export function FinanceProvider({ children }) {

  const storage = loadStorage()

  const today = new Date()
  const initialMonthKey =
    `${today.getFullYear()}-${pad2(today.getMonth() + 1)}`

  const [mesSelecionado, setMesSelecionado] =
    useState(initialMonthKey)

  const [transacoes, setTransacoes] =
    useState(storage?.transacoes || [])

  const [categorias, setCategorias] =
    useState(
      storage?.categorias || [
        "Alimentação",
        "Moradia",
        "Serviços",
        "Transporte",
        "Lazer"
      ]
    )

  const [contas, setContas] =
    useState(
      storage?.contas || [
        "Nubank",
        "Itaú",
        "Dinheiro"
      ]
    )

  function newId(prefix) {
    return `${prefix}_${Math.random().toString(16).slice(2)}`
  }

  function addTransacao(payload) {

    setTransacoes((prev) => [
      { id: newId("t"), ...payload },
      ...prev
    ])

  }

  function addRecorrencia(payload) {

    const {
      descricao,
      valor,
      categoria,
      conta,
      dataBase,
      fixa,
      quantidadeMeses
    } = payload

    const dataInicial = new Date(dataBase)

    const meses = fixa ? 120 : quantidadeMeses

    const novasTransacoes = []

    for (let i = 0; i < meses; i++) {

      const d = new Date(dataInicial)

      d.setMonth(d.getMonth() + i)

      const dataFormatada =
        `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`

      novasTransacoes.push({
        id: newId("t"),
        tipo: "D",
        descricao,
        categoria,
        conta,
        valor,
        data: dataFormatada
      })

    }

    setTransacoes((prev) => [
      ...novasTransacoes,
      ...prev
    ])

  }

  function addCategoria(nome) {

    setCategorias((prev) => [...prev, nome])

  }

  function removeCategoria(nome) {

    setCategorias((prev) =>
      prev.filter((c) => c !== nome)
    )

  }

  function updateCategoria(oldNome, newNome) {

    setCategorias((prev) =>
      prev.map((c) =>
        c === oldNome ? newNome : c
      )
    )

  }

  function addConta(nome) {

    setContas((prev) => [...prev, nome])

  }

  function removeConta(nome) {

    setContas((prev) =>
      prev.filter((c) => c !== nome)
    )

  }

  function updateConta(oldNome, newNome) {

    setContas((prev) =>
      prev.map((c) =>
        c === oldNome ? newNome : c
      )
    )

  }

  useEffect(() => {

    const data = {
      transacoes,
      categorias,
      contas
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(data)
    )

  }, [transacoes, categorias, contas])

  const value = useMemo(
    () => ({
      mesSelecionado,
      setMesSelecionado,
      transacoes,
      addTransacao,
      addRecorrencia,
      categorias,
      contas,
      addCategoria,
      removeCategoria,
      updateCategoria,
      addConta,
      removeConta,
      updateConta,
      toMonthKey
    }),
    [
      mesSelecionado,
      transacoes,
      categorias,
      contas
    ]
  )

  return (
    <FinanceContext.Provider value={value}>
      {children}
    </FinanceContext.Provider>
  )
}

export function useFinance() {

  const ctx = useContext(FinanceContext)

  if (!ctx) {
    throw new Error(
      "useFinance deve ser usado dentro de FinanceProvider"
    )
  }

  return ctx
}