'use client'

import { FiHome, FiPlusCircle, FiClock, FiBarChart2, FiChevronLeft, FiChevronRight, FiFilm } from 'react-icons/fi'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

export type ActiveSection = 'dashboard' | 'log' | 'history' | 'insights'

interface SidebarProps {
  activeSection: ActiveSection
  onNavigate: (section: ActiveSection) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

const NAV_ITEMS: { id: ActiveSection; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <FiHome className="w-5 h-5" /> },
  { id: 'log', label: 'Log Session', icon: <FiPlusCircle className="w-5 h-5" /> },
  { id: 'history', label: 'Watch History', icon: <FiClock className="w-5 h-5" /> },
  { id: 'insights', label: 'Insights', icon: <FiBarChart2 className="w-5 h-5" /> },
]

export default function Sidebar({ activeSection, onNavigate, collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <aside
      className={cn(
        'h-screen flex flex-col border-r border-border bg-[hsl(231,18%,12%)] transition-all duration-300 relative',
        collapsed ? 'w-[68px]' : 'w-[240px]'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5">
        <div className="w-9 h-9 rounded-[0.875rem] bg-primary/20 flex items-center justify-center flex-shrink-0">
          <FiFilm className="w-5 h-5 text-primary" />
        </div>
        {!collapsed && (
          <span className="text-lg font-bold tracking-tight text-foreground">
            WatchLog
          </span>
        )}
      </div>

      <Separator className="bg-border/50" />

      {/* Navigation */}
      <nav className="flex-1 flex flex-col gap-1 p-3 mt-2">
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-[0.875rem] transition-all duration-200 text-sm font-medium',
                isActive
                  ? 'bg-primary/15 text-primary shadow-md shadow-primary/10'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60',
                collapsed && 'justify-center px-0'
              )}
              title={collapsed ? item.label : undefined}
            >
              <span className={cn(isActive && 'text-primary')}>{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>

      {/* Collapse Toggle */}
      <div className="p-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleCollapse}
          className={cn(
            'w-full flex items-center justify-center text-muted-foreground hover:text-foreground rounded-[0.875rem]',
            collapsed && 'px-0'
          )}
        >
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
          {!collapsed && <span className="ml-2 text-xs">Collapse</span>}
        </Button>
      </div>
    </aside>
  )
}
