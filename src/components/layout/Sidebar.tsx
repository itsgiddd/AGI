import { NavLink } from 'react-router-dom'
import { LayoutDashboard, TrendingUp, PieChart, BarChart2, Zap } from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/trading', icon: TrendingUp, label: 'Trading' },
  { to: '/portfolio', icon: PieChart, label: 'Portfolio' },
  { to: '/markets', icon: BarChart2, label: 'Markets' },
]

export default function Sidebar() {
  return (
    <div className="w-16 md:w-56 bg-[#0F1629] border-r border-[#1E2D4A] flex flex-col shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-[#1E2D4A]">
        <div className="w-8 h-8 rounded-lg bg-[#3B82F6] flex items-center justify-center shrink-0">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <span className="hidden md:block text-white font-bold text-lg tracking-tight">TradeX</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 mx-2 rounded-lg mb-1 transition-colors text-sm font-medium ${
                isActive
                  ? 'bg-[#3B82F6]/20 text-[#3B82F6] border border-[#3B82F6]/30'
                  : 'text-slate-400 hover:text-white hover:bg-[#1E2D4A]'
              }`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="hidden md:block">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User info */}
      <div className="p-4 border-t border-[#1E2D4A]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#10B981] flex items-center justify-center text-white text-xs font-bold shrink-0">
            TX
          </div>
          <div className="hidden md:block">
            <div className="text-white text-xs font-medium">TradeX User</div>
            <div className="text-slate-500 text-xs">Pro Account</div>
          </div>
        </div>
      </div>
    </div>
  )
}
