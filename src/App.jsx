import { Routes, Route, Navigate } from "react-router-dom"
import Dashboard from "./pages/Dashboard"
import Contas from "./pages/Contas"
import Receitas from "./pages/Receitas"
import Despesas from "./pages/Despesas"
import Categorias from "./pages/Categorias"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/contas" element={<Contas />} />
      <Route path="/receitas" element={<Receitas />} />
      <Route path="/despesas" element={<Despesas />} />
      <Route path="/categorias" element={<Categorias />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}