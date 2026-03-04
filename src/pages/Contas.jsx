import Layout from "../components/Layout"
import { useFinance } from "../context/FinanceContext"
import { useState } from "react"

export default function Contas() {

  const {
    contas,
    addConta,
    removeConta,
    updateConta
  } = useFinance()

  const [nova, setNova] = useState("")
  const [editando, setEditando] = useState(null)
  const [valorEditado, setValorEditado] = useState("")

  function salvarNova() {
    if (!nova.trim()) return
    addConta(nova)
    setNova("")
  }

  function iniciarEdicao(nome) {
    setEditando(nome)
    setValorEditado(nome)
  }

  function salvarEdicao() {
    if (!valorEditado.trim()) return
    updateConta(editando, valorEditado)
    setEditando(null)
  }

  return (
    <Layout title="Contas">

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">

        <div className="p-6 border-b border-gray-100 flex gap-3">

          <input
            value={nova}
            onChange={(e) =>
              setNova(e.target.value)
            }
            placeholder="Nova conta"
            className="border rounded-lg px-3 py-2 text-sm flex-1"
          />

          <button
            onClick={salvarNova}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            Adicionar
          </button>

        </div>

        <div className="divide-y">

          {contas.map((conta) => (

            <div
              key={conta}
              className="flex items-center justify-between p-4"
            >

              {editando === conta ? (

                <input
                  value={valorEditado}
                  onChange={(e) =>
                    setValorEditado(e.target.value)
                  }
                  className="border px-2 py-1 rounded"
                />

              ) : (
                <span>{conta}</span>
              )}

              <div className="flex gap-3 text-sm">

                {editando === conta ? (

                  <button
                    onClick={salvarEdicao}
                    className="text-green-600"
                  >
                    Salvar
                  </button>

                ) : (

                  <button
                    onClick={() =>
                      iniciarEdicao(conta)
                    }
                    className="text-blue-600"
                  >
                    Editar
                  </button>

                )}

                <button
                  onClick={() =>
                    removeConta(conta)
                  }
                  className="text-red-600"
                >
                  Excluir
                </button>

              </div>

            </div>

          ))}

        </div>

      </div>

    </Layout>
  )
}