'use client'

import React from 'react'
import { FiClock, FiTv, FiFilm, FiTrendingUp, FiPlusCircle } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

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

interface DashboardProps {
  watchHistory: WatchEntry[]
  onNavigate: (section: 'log') => void
  sampleMode: boolean
}

const SAMPLE_ENTRIES: WatchEntry[] = [
  { id: '1', title: 'Breaking Bad', type: 'TV Show', season: 'S1', episodes: 'E1-E3', totalRuntimeMinutes: 185, totalRuntimeFormatted: '3h 5m', genre: 'Drama, Thriller', dateWatched: '2025-02-28', calendarSynced: true, createdAt: '2025-02-28T10:00:00Z', totalEpisodesInShow: 62, watchedEpisodesCount: 24 },
  { id: '2', title: 'The Matrix', type: 'Movie', totalRuntimeMinutes: 136, totalRuntimeFormatted: '2h 16m', genre: 'Sci-Fi, Action', dateWatched: '2025-02-27', calendarSynced: true, createdAt: '2025-02-27T20:00:00Z' },
  { id: '3', title: 'Stranger Things', type: 'TV Show', season: 'S4', episodes: 'E1-E2', totalRuntimeMinutes: 150, totalRuntimeFormatted: '2h 30m', genre: 'Sci-Fi, Horror', dateWatched: '2025-02-26', calendarSynced: false, createdAt: '2025-02-26T19:00:00Z', totalEpisodesInShow: 34, watchedEpisodesCount: 20 },
  { id: '4', title: 'Inception', type: 'Movie', totalRuntimeMinutes: 148, totalRuntimeFormatted: '2h 28m', genre: 'Sci-Fi, Thriller', dateWatched: '2025-02-25', calendarSynced: true, createdAt: '2025-02-25T21:00:00Z' },
  { id: '5', title: 'The Office', type: 'TV Show', season: 'S3', episodes: 'E10-E14', totalRuntimeMinutes: 110, totalRuntimeFormatted: '1h 50m', genre: 'Comedy', dateWatched: '2025-02-24', calendarSynced: true, createdAt: '2025-02-24T18:00:00Z', totalEpisodesInShow: 201, watchedEpisodesCount: 60 },
]

function formatMinutesToHours(mins: number): string {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  if (h === 0) return `${m}m`
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

export default function DashboardSection({ watchHistory, onNavigate, sampleMode }: DashboardProps) {
  const entries = sampleMode && watchHistory.length === 0 ? SAMPLE_ENTRIES : watchHistory

  // Compute stats
  const now = new Date()
  const weekAgo = new Date(now)
  weekAgo.setDate(weekAgo.getDate() - 7)
  const weekEntries = entries.filter(e => new Date(e.dateWatched) >= weekAgo)
  const totalHoursThisWeek = Math.round((weekEntries.reduce((sum, e) => sum + e.totalRuntimeMinutes, 0) / 60) * 10) / 10

  const showsInProgress = entries.filter(e => e.type === 'TV Show' && (e.watchedEpisodesCount ?? 0) > 0 && (e.watchedEpisodesCount ?? 0) < (e.totalEpisodesInShow ?? Infinity))
  const uniqueShows = new Map<string, WatchEntry>()
  for (const e of showsInProgress) {
    const existing = uniqueShows.get(e.title)
    if (!existing || (e.watchedEpisodesCount ?? 0) > (existing.watchedEpisodesCount ?? 0)) {
      uniqueShows.set(e.title, e)
    }
  }
  const showsInProgressCount = uniqueShows.size

  const moviesWatched = entries.filter(e => e.type === 'Movie').length

  // Streak: consecutive days with entries
  let streak = 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const dateSet = new Set(entries.map(e => e.dateWatched))
  for (let i = 0; i < 365; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const ds = d.toISOString().split('T')[0]
    if (dateSet.has(ds)) {
      streak++
    } else {
      break
    }
  }

  const recentEntries = [...entries].sort((a, b) => new Date(b.dateWatched).getTime() - new Date(a.dateWatched).getTime()).slice(0, 5)
  const completionEntries = Array.from(uniqueShows.values())

  const stats = [
    { icon: <FiClock className="w-5 h-5" />, value: `${totalHoursThisWeek}h`, label: 'This Week', color: 'text-[hsl(265,89%,72%)]' },
    { icon: <FiTv className="w-5 h-5" />, value: showsInProgressCount, label: 'In Progress', color: 'text-[hsl(135,94%,60%)]' },
    { icon: <FiFilm className="w-5 h-5" />, value: moviesWatched, label: 'Movies', color: 'text-[hsl(191,97%,70%)]' },
    { icon: <FiTrendingUp className="w-5 h-5" />, value: `${streak}d`, label: 'Streak', color: 'text-[hsl(326,100%,68%)]' },
  ]

  if (entries.length === 0 && !sampleMode) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem] max-w-md w-full">
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <FiFilm className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-bold">No sessions logged yet</h2>
            <p className="text-muted-foreground text-sm text-center">Start tracking your TV and movie sessions to see your dashboard come to life.</p>
            <Button onClick={() => onNavigate('log')} className="mt-2 rounded-[0.875rem] shadow-lg shadow-primary/20">
              <FiPlusCircle className="w-4 h-4 mr-2" />
              Log Your First Session
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem] hover:shadow-xl hover:shadow-black/40 transition-all duration-300 group">
            <CardContent className="flex items-center gap-4 py-5 px-5">
              <div className={`${stat.color} opacity-70 group-hover:opacity-100 transition-opacity`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Two columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Entries */}
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FiClock className="w-4 h-4 text-primary" />
              Recent Log Entries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[280px]">
              <div className="space-y-1">
                {recentEntries.map((entry, i) => (
                  <React.Fragment key={entry.id}>
                    <div className="flex items-center justify-between py-2.5 px-2 rounded-lg hover:bg-secondary/40 transition-colors">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold truncate">{entry.title}</span>
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 rounded-md flex-shrink-0">
                            {entry.type === 'TV Show' ? 'TV' : 'Film'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          {entry.episodes && <span className="text-xs text-muted-foreground">{entry.season} {entry.episodes}</span>}
                          <span className="text-xs text-muted-foreground">{entry.totalRuntimeFormatted}</span>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">{entry.dateWatched}</span>
                    </div>
                    {i < recentEntries.length - 1 && <Separator className="bg-border/30" />}
                  </React.Fragment>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Completion Tracker */}
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FiTv className="w-4 h-4 text-[hsl(135,94%,60%)]" />
              Completion Tracker
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[280px]">
              {completionEntries.length === 0 ? (
                <div className="flex items-center justify-center h-full text-sm text-muted-foreground py-12">
                  No shows in progress
                </div>
              ) : (
                <div className="space-y-4">
                  {completionEntries.map((entry) => {
                    const total = entry.totalEpisodesInShow ?? 1
                    const watched = entry.watchedEpisodesCount ?? 0
                    const pct = Math.round((watched / total) * 100)
                    return (
                      <div key={entry.id} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium truncate">{entry.title}</span>
                          <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">{watched}/{total} ep</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Progress value={pct} className="h-2 flex-1" />
                          <span className="text-xs font-semibold text-primary w-10 text-right">{pct}%</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* FAB */}
      <button
        onClick={() => onNavigate('log')}
        className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-xl shadow-primary/30 flex items-center justify-center hover:scale-110 hover:shadow-2xl hover:shadow-primary/40 transition-all duration-300 z-50"
        title="Log New Session"
      >
        <FiPlusCircle className="w-6 h-6" />
      </button>
    </div>
  )
}
