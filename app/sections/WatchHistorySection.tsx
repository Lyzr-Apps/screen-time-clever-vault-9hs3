'use client'

import React, { useState, useMemo } from 'react'
import { FiSearch, FiTrash2, FiChevronDown, FiChevronUp, FiCalendar, FiFilm, FiTv, FiX } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'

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

interface WatchHistoryProps {
  watchHistory: WatchEntry[]
  onDeleteEntry: (id: string) => void
  sampleMode: boolean
}

const SAMPLE_HISTORY: WatchEntry[] = [
  { id: 's1', title: 'Breaking Bad', type: 'TV Show', season: 'S1', episodes: 'E1-E3', episodeDetails: [{ episode: 1, runtime: 58, watched: true }, { episode: 2, runtime: 48, watched: true }, { episode: 3, runtime: 48, watched: true }], totalRuntimeMinutes: 154, totalRuntimeFormatted: '2h 34m', genre: 'Drama, Thriller', dateWatched: '2025-02-28', calendarSynced: true, createdAt: '2025-02-28T10:00:00Z', totalEpisodesInShow: 62, watchedEpisodesCount: 3 },
  { id: 's2', title: 'The Matrix', type: 'Movie', totalRuntimeMinutes: 136, totalRuntimeFormatted: '2h 16m', genre: 'Sci-Fi, Action', dateWatched: '2025-02-27', calendarSynced: true, createdAt: '2025-02-27T20:00:00Z' },
  { id: 's3', title: 'Stranger Things', type: 'TV Show', season: 'S4', episodes: 'E1-E2', totalRuntimeMinutes: 150, totalRuntimeFormatted: '2h 30m', genre: 'Sci-Fi, Horror', dateWatched: '2025-02-26', calendarSynced: false, createdAt: '2025-02-26T19:00:00Z', totalEpisodesInShow: 34, watchedEpisodesCount: 20 },
  { id: 's4', title: 'Inception', type: 'Movie', totalRuntimeMinutes: 148, totalRuntimeFormatted: '2h 28m', genre: 'Sci-Fi, Thriller', dateWatched: '2025-02-25', calendarSynced: true, createdAt: '2025-02-25T21:00:00Z' },
  { id: 's5', title: 'The Office', type: 'TV Show', season: 'S3', episodes: 'E10-E14', totalRuntimeMinutes: 110, totalRuntimeFormatted: '1h 50m', genre: 'Comedy', dateWatched: '2025-02-24', calendarSynced: true, createdAt: '2025-02-24T18:00:00Z', totalEpisodesInShow: 201, watchedEpisodesCount: 60 },
  { id: 's6', title: 'Dune: Part Two', type: 'Movie', totalRuntimeMinutes: 166, totalRuntimeFormatted: '2h 46m', genre: 'Sci-Fi, Action', dateWatched: '2025-02-23', calendarSynced: true, createdAt: '2025-02-23T14:00:00Z' },
  { id: 's7', title: 'The Bear', type: 'TV Show', season: 'S2', episodes: 'E1-E4', totalRuntimeMinutes: 120, totalRuntimeFormatted: '2h 0m', genre: 'Drama, Comedy', dateWatched: '2025-02-22', calendarSynced: false, createdAt: '2025-02-22T20:00:00Z', totalEpisodesInShow: 28, watchedEpisodesCount: 14 },
]

const PAGE_SIZE = 10

export default function WatchHistorySection({ watchHistory, onDeleteEntry, sampleMode }: WatchHistoryProps) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | 'TV Show' | 'Movie'>('all')
  const [genreFilter, setGenreFilter] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [page, setPage] = useState(0)

  const entries = sampleMode && watchHistory.length === 0 ? SAMPLE_HISTORY : watchHistory

  // All unique genres from entries
  const allGenres = useMemo(() => {
    const set = new Set<string>()
    entries.forEach(e => {
      (e.genre ?? '').split(',').map(g => g.trim()).filter(Boolean).forEach(g => set.add(g))
    })
    return Array.from(set).sort()
  }, [entries])

  // Filter
  const filtered = useMemo(() => {
    return entries.filter(e => {
      const matchesSearch = !search || e.title.toLowerCase().includes(search.toLowerCase())
      const matchesType = typeFilter === 'all' || e.type === typeFilter
      const matchesGenre = !genreFilter || (e.genre ?? '').toLowerCase().includes(genreFilter.toLowerCase())
      return matchesSearch && matchesType && matchesGenre
    }).sort((a, b) => new Date(b.dateWatched).getTime() - new Date(a.dateWatched).getTime())
  }, [entries, search, typeFilter, genreFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  if (entries.length === 0 && !sampleMode) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem] max-w-md w-full">
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <FiFilm className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-bold">No watch history</h2>
            <p className="text-muted-foreground text-sm text-center">Log your first session to start building your watch history.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-4">
      {/* Search and Filters */}
      <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
        <CardContent className="py-4 space-y-3">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by title..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0) }}
              className="pl-10 bg-input rounded-[0.875rem]"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {/* Type filters */}
            {(['all', 'TV Show', 'Movie'] as const).map(t => (
              <Badge
                key={t}
                variant={typeFilter === t ? 'default' : 'secondary'}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${typeFilter === t ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary/80'}`}
                onClick={() => { setTypeFilter(t); setPage(0) }}
              >
                {t === 'all' ? 'All Types' : t}
              </Badge>
            ))}
            <Separator orientation="vertical" className="h-6 bg-border/50" />
            {/* Genre filters */}
            {allGenres.slice(0, 8).map(g => (
              <Badge
                key={g}
                variant={genreFilter === g ? 'default' : 'secondary'}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${genreFilter === g ? 'bg-[hsl(191,97%,70%)] text-[hsl(231,18%,10%)]' : 'hover:bg-secondary/80'}`}
                onClick={() => { setGenreFilter(genreFilter === g ? null : g); setPage(0) }}
              >
                {g}
                {genreFilter === g && <FiX className="w-3 h-3 ml-1" />}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Results count */}
      <p className="text-xs text-muted-foreground">{filtered.length} {filtered.length === 1 ? 'entry' : 'entries'} found</p>

      {/* Entries */}
      <div className="space-y-2">
        {paged.map(entry => (
          <Card key={entry.id} className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem] hover:shadow-xl hover:shadow-black/40 transition-all duration-200">
            <CardContent className="py-3 px-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                  {entry.type === 'TV Show' ? <FiTv className="w-4 h-4 text-[hsl(135,94%,60%)]" /> : <FiFilm className="w-4 h-4 text-[hsl(191,97%,70%)]" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold truncate">{entry.title}</span>
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 rounded-md">{entry.type}</Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><FiCalendar className="w-3 h-3" />{entry.dateWatched}</span>
                    {entry.season && <span>{entry.season} {entry.episodes}</span>}
                    <span>{entry.totalRuntimeFormatted}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {(entry.genre ?? '').split(',').map(g => g.trim()).filter(Boolean).map(g => (
                    <Badge key={g} variant="outline" className="text-[10px] px-1.5 py-0 rounded-md border-border/50">{g}</Badge>
                  ))}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                  {entry.type === 'TV Show' && Array.isArray(entry.episodeDetails) && entry.episodeDetails.length > 0 && (
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}>
                      {expandedId === entry.id ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive" onClick={() => onDeleteEntry(entry.id)}>
                    <FiTrash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              {/* Expanded episode details */}
              {expandedId === entry.id && Array.isArray(entry.episodeDetails) && (
                <div className="mt-3 pt-3 border-t border-border/30">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {entry.episodeDetails.map(ep => (
                      <div key={ep.episode} className="flex items-center gap-2 text-xs p-1.5 rounded-lg bg-secondary/40">
                        <span className="font-medium">E{ep.episode}</span>
                        <span className="text-muted-foreground">{ep.runtime}m</span>
                        {ep.watched && <span className="text-[hsl(135,94%,60%)] ml-auto text-[10px]">watched</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)} className="rounded-[0.875rem]">
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">Page {page + 1} of {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="rounded-[0.875rem]">
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
