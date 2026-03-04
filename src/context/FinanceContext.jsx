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

  const [recorrencias, setRecorrencias] =
    useState(storage?.recorrencias || [])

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

  function newId(prefix) {
    return `${prefix}_${Math.random().toString(16).slice(2)}`
  }

  function addTransacao(payload) {
    setTransacoes((prev) => [
      { id: newId("t"), ...payload },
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

  useEffect(() => {

    const data = {
      transacoes,
      recorrencias,
      categorias
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(data)
    )

  }, [transacoes, recorrencias, categorias])

  const value = useMemo(
    () => ({
      mesSelecionado,
      setMesSelecionado,
      transacoes,
      addTransacao,
      recorrencias,
      categorias,
      addCategoria,
      removeCategoria,
      updateCategoria,
      toMonthKey
    }),
    [
      mesSelecionado,
      transacoes,
      recorrencias,
      categorias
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