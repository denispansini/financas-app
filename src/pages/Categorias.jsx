import Layout from "../components/Layout"
import { useFinance } from "../context/FinanceContext"
import { useState } from "react"

export default function Categorias() {

  const {
    categorias,
    addCategoria,
    removeCategoria,
    updateCategoria
  } = useFinance()

  const [nova, setNova] = useState("")
  const [editando, setEditando] = useState(null)
  const [valorEditado, setValorEditado] = useState("")

  function salvarNova() {
    if (!nova.trim()) return
    addCategoria(nova)
    setNova("")
  }

  function iniciarEdicao(nome) {
    setEditando(nome)
    setValorEditado(nome)
  }

  function salvarEdicao() {
    if (!valorEditado.trim()) return
    updateCategoria(editando, valorEditado)
    setEditando(null)
  }

  return (
    <Layout title="Categorias">

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">

        <div className="p-6 border-b border-gray-100 flex gap-3">

          <input
            value={nova}
            onChange={(e) =>
              setNova(e.target.value)
            }
            placeholder="Nova categoria"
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

          {categorias.map((cat) => (

            <div
              key={cat}
              className="flex items-center justify-between p-4"
            >

              {editando === cat ? (

                <input
                  value={valorEditado}
                  onChange={(e) =>
                    setValorEditado(e.target.value)
                  }
                  className="border px-2 py-1 rounded"
                />

              ) : (
                <span>{cat}</span>
              )}

              <div className="flex gap-3 text-sm">

                {editando === cat ? (

                  <button
                    onClick={salvarEdicao}
                    className="text-green-600"
                  >
                    Salvar
                  </button>

                ) : (

                  <button
                    onClick={() =>
                      iniciarEdicao(cat)
                    }
                    className="text-blue-600"
                  >
                    Editar
                  </button>

                )}

                <button
                  onClick={() =>
                    removeCategoria(cat)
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