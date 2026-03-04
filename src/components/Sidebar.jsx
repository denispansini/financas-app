import { NavLink } from "react-router-dom"
import { LayoutDashboard, Wallet, TrendingUp, TrendingDown, Tags } from "lucide-react"

const items = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/contas", label: "Contas", icon: Wallet },
  { to: "/receitas", label: "Receitas", icon: TrendingUp },
  { to: "/despesas", label: "Despesas", icon: TrendingDown },
  { to: "/categorias", label: "Categorias", icon: Tags },
]

export default function Sidebar() {
  return (
    <aside className="w-64 hidden md:flex flex-col bg-white border-r border-gray-200">
      <div className="h-16 px-6 flex items-center border-b border-gray-100">
        <div className="text-sm font-semibold tracking-tight text-gray-900">
          Finanças
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition",
                isActive
                  ? "bg-gray-100 text-blue-600 font-medium"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
              ].join(" ")
            }
            end={to === "/"}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100 text-xs text-gray-500">
        v0.1
      </div>
    </aside>
  )
}