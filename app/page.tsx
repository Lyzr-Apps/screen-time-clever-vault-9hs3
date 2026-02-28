'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import Sidebar, { type ActiveSection } from './sections/Sidebar'
import DashboardSection from './sections/DashboardSection'
import LogSessionSection from './sections/LogSessionSection'
import WatchHistorySection from './sections/WatchHistorySection'
import InsightsSection from './sections/InsightsSection'

// --- Interfaces ---
interface WatchEntry {
  id: string
  title: string
  type: 'TV Show' | 'Movie'
  season?: string
  episodes?: string
  episodeDetails?: { episode: number; runtime: number; watched: boolean }[]
  totalRuntimeMinutes: number
  totalRuntimeFormatted: string
  genre: string
  dateWatched: string
  calendarSynced: boolean
  createdAt: string
  totalEpisodesInShow?: number
  watchedEpisodesCount?: number
}

// --- Constants ---
const STORAGE_KEY = 'watchlog_history'
const AGENTS = [
  { id: '69a30c419584b911c2613459', name: 'Watch Logger', purpose: 'Logs sessions and creates calendar events' },
  { id: '69a30c419584b911c261345b', name: 'Insights Analyst', purpose: 'Analyzes watch history for insights' },
]

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Page ---
export default function Page() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [watchHistory, setWatchHistory] = useState<WatchEntry[]>([])
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    setMounted(true)
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setWatchHistory(parsed)
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // Save to localStorage when history changes
  useEffect(() => {
    if (mounted) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(watchHistory))
      } catch {
        // ignore storage errors
      }
    }
  }, [watchHistory, mounted])

  const handleLogEntry = useCallback((entry: WatchEntry) => {
    setWatchHistory(prev => [entry, ...prev])
  }, [])

  const handleDeleteEntry = useCallback((id: string) => {
    setWatchHistory(prev => prev.filter(e => e.id !== id))
  }, [])

  const handleNavigate = useCallback((section: ActiveSection | 'log') => {
    setActiveSection(section as ActiveSection)
  }, [])

  if (!mounted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground text-sm">Loading...</div>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Sidebar */}
        <Sidebar
          activeSection={activeSection}
          onNavigate={handleNavigate}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(p => !p)}
        />

        {/* Main content */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top bar */}
          <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-card/50">
            <h1 className="text-base font-bold tracking-tight">
              {activeSection === 'dashboard' && 'Dashboard'}
              {activeSection === 'log' && 'Log Session'}
              {activeSection === 'history' && 'Watch History'}
              {activeSection === 'insights' && 'Insights'}
            </h1>
            <div className="flex items-center gap-4">
              {/* Sample Data Toggle */}
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
                  Sample Data
                </Label>
                <Switch
                  id="sample-toggle"
                  checked={sampleMode}
                  onCheckedChange={setSampleMode}
                />
              </div>
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 flex overflow-hidden">
            {activeSection === 'dashboard' && (
              <DashboardSection
                watchHistory={watchHistory}
                onNavigate={handleNavigate}
                sampleMode={sampleMode}
              />
            )}
            {activeSection === 'log' && (
              <LogSessionSection
                onLogEntry={handleLogEntry}
                activeAgentId={activeAgentId}
                setActiveAgentId={setActiveAgentId}
              />
            )}
            {activeSection === 'history' && (
              <WatchHistorySection
                watchHistory={watchHistory}
                onDeleteEntry={handleDeleteEntry}
                sampleMode={sampleMode}
              />
            )}
            {activeSection === 'insights' && (
              <InsightsSection
                watchHistory={watchHistory}
                activeAgentId={activeAgentId}
                setActiveAgentId={setActiveAgentId}
              />
            )}
          </main>

          {/* Agent Status Footer */}
          <footer className="px-6 py-2.5 border-t border-border bg-card/30">
            <div className="flex items-center gap-4">
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Agents</span>
              <Separator orientation="vertical" className="h-4 bg-border/50" />
              {AGENTS.map(agent => {
                const isActive = activeAgentId === agent.id
                return (
                  <div key={agent.id} className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-[hsl(135,94%,60%)] animate-pulse' : 'bg-muted-foreground/40'}`} />
                    <span className="text-xs text-muted-foreground">
                      {agent.name}
                    </span>
                    {isActive && (
                      <Badge variant="secondary" className="text-[9px] px-1 py-0 rounded-md text-[hsl(135,94%,60%)]">
                        Active
                      </Badge>
                    )}
                  </div>
                )
              })}
            </div>
          </footer>
        </div>
      </div>
    </ErrorBoundary>
  )
}
