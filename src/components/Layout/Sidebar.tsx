import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Receipt,
  ArrowLeftRight,
  FileUp,
  Landmark,
  Moon,
  Sun,
  LogOut,
} from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'
import { useAuth } from '@/hooks/useAuth'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/bills', label: 'Bills', icon: Receipt },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/upload', label: 'Upload', icon: FileUp },
  { to: '/accounts', label: 'Accounts', icon: Landmark },
]

export default function Layout() {
  const { dark, toggle } = useTheme()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="grid grid-cols-[260px_1fr] min-h-screen bg-bg-base">
      {/* Sidebar - always #0F1724 in both modes */}
      <aside className="bg-[#0F1724] flex flex-col">
        {/* Header */}
        <div className="border-b border-[#1E2D45] py-5 px-4">
          <h1 className="text-lg font-semibold text-white">Household Budget</h1>
          {user?.email && (
            <p className="text-xs text-[#64748B] mt-1 truncate">{user.email}</p>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 text-[15px] transition-colors ${
                      isActive
                        ? 'bg-[#1A7A4A]/15 text-[#2BAD6A] border-l-[3px] border-l-[#1A7A4A]'
                        : 'text-[#64748B] hover:text-[#EBEBF5] hover:bg-[#172033]'
                    }`
                  }
                >
                  <item.icon size={20} strokeWidth={1.5} />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom section - pinned to bottom */}
        <div className="border-t border-[#1E2D45]">
          {/* Theme toggle */}
          <button
            onClick={toggle}
            className="flex items-center gap-3 px-4 py-2.5 text-[15px] text-[#64748B] hover:text-[#EBEBF5] hover:bg-[#172033] transition-colors w-full"
          >
            {dark ? (
              <>
                <Sun size={20} strokeWidth={1.5} />
                Light Mode
              </>
            ) : (
              <>
                <Moon size={20} strokeWidth={1.5} />
                Dark Mode
              </>
            )}
          </button>

          {/* Sign out */}
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-4 py-2.5 text-[15px] text-[#64748B] hover:text-[#FF453A] hover:bg-[#172033] transition-colors w-full"
          >
            <LogOut size={20} strokeWidth={1.5} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="p-8 max-w-[1200px]">
        <Outlet />
      </main>
    </div>
  )
}
