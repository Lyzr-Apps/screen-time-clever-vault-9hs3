'use client'

import React, { useState } from 'react'
import { FiFilm, FiTv, FiPlus, FiMinus, FiLoader, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { callAIAgent } from '@/lib/aiAgent'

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

interface LogSessionProps {
  onLogEntry: (entry: WatchEntry) => void
  activeAgentId: string | null
  setActiveAgentId: (id: string | null) => void
}

const WATCH_LOGGER_AGENT = '69a30c419584b911c2613459'

const GENRES = ['Drama', 'Comedy', 'Action', 'Sci-Fi', 'Horror', 'Thriller', 'Romance', 'Documentary', 'Animation', 'Fantasy']

interface EpisodeRow {
  episode: number
  runtime: number
  watched: boolean
}

export default function LogSessionSection({ onLogEntry, activeAgentId, setActiveAgentId }: LogSessionProps) {
  const [contentType, setContentType] = useState<'TV Show' | 'Movie'>('TV Show')
  const [title, setTitle] = useState('')
  const [season, setSeason] = useState('')
  const [movieRuntime, setMovieRuntime] = useState('')
  const [selectedGenres, setSelectedGenres] = useState<string[]>([])
  const [dateWatched, setDateWatched] = useState(() => new Date().toISOString().split('T')[0])
  const [episodeRows, setEpisodeRows] = useState<EpisodeRow[]>([
    { episode: 1, runtime: 45, watched: true },
    { episode: 2, runtime: 45, watched: true },
    { episode: 3, runtime: 45, watched: true },
  ])
  const [totalEpisodesInShow, setTotalEpisodesInShow] = useState('')
  const [loading, setLoading] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev => prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre])
  }

  const addEpisode = () => {
    const nextEp = episodeRows.length > 0 ? Math.max(...episodeRows.map(r => r.episode)) + 1 : 1
    setEpisodeRows(prev => [...prev, { episode: nextEp, runtime: 45, watched: true }])
  }

  const removeEpisode = (idx: number) => {
    setEpisodeRows(prev => prev.filter((_, i) => i !== idx))
  }

  const updateEpisode = (idx: number, field: keyof EpisodeRow, value: number | boolean) => {
    setEpisodeRows(prev => prev.map((row, i) => i === idx ? { ...row, [field]: value } : row))
  }

  const totalRuntime = contentType === 'TV Show'
    ? episodeRows.filter(r => r.watched).reduce((sum, r) => sum + r.runtime, 0)
    : parseInt(movieRuntime) || 0

  const formatRuntime = (mins: number): string => {
    const h = Math.floor(mins / 60)
    const m = mins % 60
    if (h === 0) return `${m}m`
    return m > 0 ? `${h}h ${m}m` : `${h}h`
  }

  const watchedEps = episodeRows.filter(r => r.watched)
  const episodesStr = watchedEps.length > 0 ? `E${watchedEps[0].episode}-E${watchedEps[watchedEps.length - 1].episode}` : ''

  const canSubmit = title.trim() && selectedGenres.length > 0 && totalRuntime > 0

  const handleSubmit = async () => {
    if (!canSubmit) return
    setLoading(true)
    setStatusMessage(null)
    setActiveAgentId(WATCH_LOGGER_AGENT)

    const genreStr = selectedGenres.join(', ')
    const message = `Log this watch session:
Type: ${contentType}
Title: ${title}
Season: ${contentType === 'TV Show' ? season || 'N/A' : 'N/A'}
Episodes: ${contentType === 'TV Show' ? episodesStr : 'N/A'}
Total Runtime: ${totalRuntime} minutes
Genre: ${genreStr}
Date: ${dateWatched}
Please create a Google Calendar event for this session.`

    try {
      const result = await callAIAgent(message, WATCH_LOGGER_AGENT)
      if (result?.success) {
        const data = result?.response?.result
        const logEntry = data?.log_entry
        const entry: WatchEntry = {
          id: crypto.randomUUID(),
          title: logEntry?.title ?? title,
          type: logEntry?.type === 'Movie' ? 'Movie' : contentType,
          season: logEntry?.season ?? season,
          episodes: logEntry?.episodes ?? episodesStr,
          episodeDetails: contentType === 'TV Show' ? episodeRows.filter(r => r.watched) : undefined,
          totalRuntimeMinutes: logEntry?.total_runtime_minutes ?? totalRuntime,
          totalRuntimeFormatted: logEntry?.total_runtime_formatted ?? formatRuntime(totalRuntime),
          genre: logEntry?.genre ?? genreStr,
          dateWatched: logEntry?.date_watched ?? dateWatched,
          calendarSynced: logEntry?.calendar_event_created ?? false,
          createdAt: new Date().toISOString(),
          totalEpisodesInShow: parseInt(totalEpisodesInShow) || undefined,
          watchedEpisodesCount: contentType === 'TV Show' ? watchedEps.length : undefined,
        }
        onLogEntry(entry)
        const calendarMsg = logEntry?.calendar_event_created ? ` Calendar event "${logEntry?.calendar_event_title ?? ''}" created.` : ''
        setStatusMessage({ type: 'success', text: (data?.message ?? 'Session logged successfully.') + calendarMsg })
        // Reset form
        setTitle('')
        setSeason('')
        setMovieRuntime('')
        setSelectedGenres([])
        setEpisodeRows([{ episode: 1, runtime: 45, watched: true }, { episode: 2, runtime: 45, watched: true }, { episode: 3, runtime: 45, watched: true }])
        setTotalEpisodesInShow('')
      } else {
        setStatusMessage({ type: 'error', text: 'Failed to log session. Please try again.' })
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'An error occurred. Please try again.' })
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 flex justify-center">
      <Card className="bg-card shadow-xl shadow-black/40 rounded-[0.875rem] max-w-2xl w-full">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            {contentType === 'TV Show' ? <FiTv className="w-5 h-5 text-primary" /> : <FiFilm className="w-5 h-5 text-primary" />}
            Log Watch Session
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Status message */}
          {statusMessage && (
            <div className={`flex items-center gap-2 p-3 rounded-[0.875rem] text-sm ${statusMessage.type === 'success' ? 'bg-[hsl(135,94%,60%)]/10 text-[hsl(135,94%,60%)]' : 'bg-destructive/10 text-destructive'}`}>
              {statusMessage.type === 'success' ? <FiCheckCircle className="w-4 h-4 flex-shrink-0" /> : <FiAlertCircle className="w-4 h-4 flex-shrink-0" />}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Type Toggle */}
          <div className="flex items-center gap-2 p-1 bg-secondary rounded-[0.875rem]">
            <button
              onClick={() => setContentType('TV Show')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-[calc(0.875rem-4px)] text-sm font-semibold transition-all ${contentType === 'TV Show' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <FiTv className="w-4 h-4" /> TV Show
            </button>
            <button
              onClick={() => setContentType('Movie')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-[calc(0.875rem-4px)] text-sm font-semibold transition-all ${contentType === 'Movie' ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <FiFilm className="w-4 h-4" /> Movie
            </button>
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title" className="text-sm font-semibold">Title</Label>
            <Input id="title" placeholder={contentType === 'TV Show' ? 'e.g. Breaking Bad' : 'e.g. The Matrix'} value={title} onChange={e => setTitle(e.target.value)} className="bg-input rounded-[0.875rem]" />
          </div>

          {/* TV Show fields */}
          {contentType === 'TV Show' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="season" className="text-sm font-semibold">Season</Label>
                  <Input id="season" placeholder="e.g. S1 or Season 1" value={season} onChange={e => setSeason(e.target.value)} className="bg-input rounded-[0.875rem]" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="totalEps" className="text-sm font-semibold">Total Episodes in Show</Label>
                  <Input id="totalEps" type="number" placeholder="e.g. 62" value={totalEpisodesInShow} onChange={e => setTotalEpisodesInShow(e.target.value)} className="bg-input rounded-[0.875rem]" />
                </div>
              </div>

              {/* Episode checklist */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-semibold">Episodes</Label>
                  <Button variant="ghost" size="sm" onClick={addEpisode} className="text-xs text-primary">
                    <FiPlus className="w-3 h-3 mr-1" /> Add Episode
                  </Button>
                </div>
                <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                  {episodeRows.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/40">
                      <Checkbox checked={row.watched} onCheckedChange={(c) => updateEpisode(idx, 'watched', !!c)} />
                      <span className="text-sm font-medium w-8">E{row.episode}</span>
                      <Input type="number" value={row.runtime} onChange={e => updateEpisode(idx, 'runtime', parseInt(e.target.value) || 0)} className="bg-input rounded-lg w-20 h-8 text-sm" />
                      <span className="text-xs text-muted-foreground">min</span>
                      <button onClick={() => removeEpisode(idx)} className="ml-auto text-muted-foreground hover:text-destructive transition-colors">
                        <FiMinus className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Movie fields */}
          {contentType === 'Movie' && (
            <div className="space-y-1.5">
              <Label htmlFor="runtime" className="text-sm font-semibold">Runtime (minutes)</Label>
              <Input id="runtime" type="number" placeholder="e.g. 148" value={movieRuntime} onChange={e => setMovieRuntime(e.target.value)} className="bg-input rounded-[0.875rem]" />
            </div>
          )}

          {/* Genre */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Genre</Label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map(genre => (
                <Badge
                  key={genre}
                  variant={selectedGenres.includes(genre) ? 'default' : 'secondary'}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${selectedGenres.includes(genre) ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'hover:bg-secondary/80'}`}
                  onClick={() => toggleGenre(genre)}
                >
                  {genre}
                </Badge>
              ))}
            </div>
          </div>

          <Separator className="bg-border/30" />

          {/* Runtime Summary + Date */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="date" className="text-sm font-semibold">Date Watched</Label>
              <Input id="date" type="date" value={dateWatched} onChange={e => setDateWatched(e.target.value)} className="bg-input rounded-[0.875rem]" />
            </div>
            <div className="flex flex-col justify-end">
              <div className="bg-secondary/60 rounded-[0.875rem] p-3 text-center">
                <p className="text-xs text-muted-foreground font-medium">Total Runtime</p>
                <p className="text-2xl font-bold text-primary">{formatRuntime(totalRuntime)}</p>
              </div>
            </div>
          </div>

          {/* Submit */}
          <Button
            onClick={handleSubmit}
            disabled={loading || !canSubmit}
            className="w-full rounded-[0.875rem] shadow-lg shadow-primary/20 h-11 text-sm font-semibold"
          >
            {loading ? (
              <>
                <FiLoader className="w-4 h-4 mr-2 animate-spin" />
                Logging Session...
              </>
            ) : (
              <>
                <FiCheckCircle className="w-4 h-4 mr-2" />
                Log Watch Session
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
