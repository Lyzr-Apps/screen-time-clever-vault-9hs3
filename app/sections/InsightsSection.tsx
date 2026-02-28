'use client'

import React, { useState } from 'react'
import { FiBarChart2, FiClock, FiTrendingUp, FiTrendingDown, FiLoader, FiAlertCircle, FiActivity, FiAward } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts'
import { callAIAgent } from '@/lib/aiAgent'

interface WatchEntry {
  id: string
  title: string
  type: 'TV Show' | 'Movie'
  season?: string
  episodes?: string
  totalRuntimeMinutes: number
  totalRuntimeFormatted: string
  genre: string
  dateWatched: string
  calendarSynced: boolean
  createdAt: string
  totalEpisodesInShow?: number
  watchedEpisodesCount?: number
}

interface InsightsData {
  total_hours_all_time?: number
  this_month_hours?: number
  last_month_hours?: number
  month_over_month_delta?: number
  most_watched_genre?: string
  longest_binge_session?: string
  daily_breakdown?: { date: string; hours: number }[]
  weekly_breakdown?: { week: string; hours: number }[]
  monthly_breakdown?: { month: string; hours: number }[]
  genre_distribution?: { genre: string; percentage: number; hours: number }[]
  binge_sessions?: { show: string; episodes_count: number; total_duration: string; date: string }[]
  completion_tracking?: { show: string; total_episodes: number; watched_episodes: number; completion_percentage: number; estimated_remaining_hours: number }[]
  yearly_comparison?: { year: string; total_hours: number; total_entries: number }[]
  current_streak_days?: number
  heatmap_data?: { date: string; intensity: number }[]
}

interface InsightsProps {
  watchHistory: WatchEntry[]
  activeAgentId: string | null
  setActiveAgentId: (id: string | null) => void
}

const INSIGHTS_AGENT = '69a30c419584b911c261345b'

const CHART_COLORS = [
  'hsl(265, 89%, 72%)',
  'hsl(135, 94%, 60%)',
  'hsl(191, 97%, 70%)',
  'hsl(326, 100%, 68%)',
  'hsl(31, 100%, 65%)',
  'hsl(265, 60%, 55%)',
  'hsl(135, 60%, 45%)',
  'hsl(191, 60%, 55%)',
]

const INTENSITY_COLORS = [
  'bg-secondary/30',
  'bg-[hsl(265,89%,72%)]/20',
  'bg-[hsl(265,89%,72%)]/40',
  'bg-[hsl(265,89%,72%)]/60',
  'bg-[hsl(265,89%,72%)]/90',
]

export default function InsightsSection({ watchHistory, activeAgentId, setActiveAgentId }: InsightsProps) {
  const [insights, setInsights] = useState<InsightsData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [insightsMessage, setInsightsMessage] = useState<string | null>(null)
  const [timeTab, setTimeTab] = useState('daily')

  const generateInsights = async () => {
    if (watchHistory.length === 0) {
      setError('No watch history available. Log some sessions first.')
      return
    }
    setLoading(true)
    setError(null)
    setActiveAgentId(INSIGHTS_AGENT)

    try {
      const message = `Analyze this watch history and generate insights:
${JSON.stringify(watchHistory, null, 2)}
Generate: time totals (daily/weekly/monthly), genre distribution, binge patterns, completion tracking, year-over-year comparison, streak data, and heatmap data.`

      const result = await callAIAgent(message, INSIGHTS_AGENT)
      if (result?.success) {
        const data = result?.response?.result
        if (data?.insights) {
          setInsights(data.insights)
          setInsightsMessage(data?.message ?? null)
        } else {
          setError('Unexpected response format. Please try again.')
        }
      } else {
        setError('Failed to generate insights. Please try again.')
      }
    } catch {
      setError('An error occurred while generating insights.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const dailyData = Array.isArray(insights?.daily_breakdown) ? insights.daily_breakdown : []
  const weeklyData = Array.isArray(insights?.weekly_breakdown) ? insights.weekly_breakdown : []
  const monthlyData = Array.isArray(insights?.monthly_breakdown) ? insights.monthly_breakdown : []
  const genreData = Array.isArray(insights?.genre_distribution) ? insights.genre_distribution : []
  const bingeSessions = Array.isArray(insights?.binge_sessions) ? insights.binge_sessions : []
  const completionData = Array.isArray(insights?.completion_tracking) ? insights.completion_tracking : []
  const yearlyData = Array.isArray(insights?.yearly_comparison) ? insights.yearly_comparison : []
  const heatmapData = Array.isArray(insights?.heatmap_data) ? insights.heatmap_data : []

  const timeChartData = timeTab === 'daily' ? dailyData.map(d => ({ name: d?.date ?? '', hours: d?.hours ?? 0 }))
    : timeTab === 'weekly' ? weeklyData.map(d => ({ name: d?.week ?? '', hours: d?.hours ?? 0 }))
    : monthlyData.map(d => ({ name: d?.month ?? '', hours: d?.hours ?? 0 }))

  if (!insights && !loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem] max-w-md w-full">
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <FiBarChart2 className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-bold">Generate Insights</h2>
            <p className="text-muted-foreground text-sm text-center">Analyze your watch history to discover viewing patterns, genre preferences, and binge-watching habits.</p>
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-[0.875rem] w-full">
                <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <Button onClick={generateInsights} className="mt-2 rounded-[0.875rem] shadow-lg shadow-primary/20">
              <FiBarChart2 className="w-4 h-4 mr-2" />
              Generate Insights
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <FiLoader className="w-5 h-5 text-primary animate-spin" />
          <span className="text-sm text-muted-foreground">Analyzing your watch history...</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
              <CardContent className="py-5 px-5">
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
            <CardContent className="py-6"><Skeleton className="h-[250px] w-full rounded-lg" /></CardContent>
          </Card>
          <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
            <CardContent className="py-6"><Skeleton className="h-[250px] w-full rounded-lg" /></CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const delta = insights?.month_over_month_delta ?? 0

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Viewing Insights</h2>
          {insightsMessage && <p className="text-xs text-muted-foreground mt-0.5">{insightsMessage}</p>}
        </div>
        <Button variant="outline" size="sm" onClick={generateInsights} disabled={loading} className="rounded-[0.875rem]">
          <FiBarChart2 className="w-4 h-4 mr-1" /> Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem] hover:shadow-xl transition-all group">
          <CardContent className="py-5 px-5">
            <p className="text-xs text-muted-foreground font-medium mb-1">Total Hours (All Time)</p>
            <p className="text-2xl font-bold text-[hsl(265,89%,72%)]">{insights?.total_hours_all_time ?? 0}h</p>
          </CardContent>
        </Card>
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem] hover:shadow-xl transition-all">
          <CardContent className="py-5 px-5">
            <p className="text-xs text-muted-foreground font-medium mb-1">This Month vs Last</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold">{insights?.this_month_hours ?? 0}h</p>
              <Badge variant="secondary" className={`text-[10px] px-1.5 rounded-md ${delta >= 0 ? 'text-[hsl(135,94%,60%)]' : 'text-destructive'}`}>
                {delta >= 0 ? <FiTrendingUp className="w-3 h-3 mr-0.5 inline" /> : <FiTrendingDown className="w-3 h-3 mr-0.5 inline" />}
                {delta >= 0 ? '+' : ''}{delta}%
              </Badge>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem] hover:shadow-xl transition-all">
          <CardContent className="py-5 px-5">
            <p className="text-xs text-muted-foreground font-medium mb-1">Top Genre</p>
            <p className="text-2xl font-bold text-[hsl(191,97%,70%)]">{insights?.most_watched_genre ?? 'N/A'}</p>
          </CardContent>
        </Card>
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem] hover:shadow-xl transition-all">
          <CardContent className="py-5 px-5">
            <p className="text-xs text-muted-foreground font-medium mb-1">Longest Binge</p>
            <p className="text-sm font-bold text-[hsl(326,100%,68%)] leading-tight">{insights?.longest_binge_session ?? 'N/A'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Time Chart */}
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FiClock className="w-4 h-4 text-primary" /> Time Spent
              </CardTitle>
              <Tabs value={timeTab} onValueChange={setTimeTab}>
                <TabsList className="h-7">
                  <TabsTrigger value="daily" className="text-[10px] px-2 h-5">Daily</TabsTrigger>
                  <TabsTrigger value="weekly" className="text-[10px] px-2 h-5">Weekly</TabsTrigger>
                  <TabsTrigger value="monthly" className="text-[10px] px-2 h-5">Monthly</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent>
            {timeChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={timeChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(232, 16%, 28%)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'hsl(228, 10%, 62%)' }} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(228, 10%, 62%)' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(232, 16%, 18%)', border: '1px solid hsl(232, 16%, 28%)', borderRadius: '0.5rem', color: 'hsl(60, 30%, 96%)', fontSize: 12 }} />
                  <Bar dataKey="hours" fill="hsl(265, 89%, 72%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex items-center justify-center text-sm text-muted-foreground">No time data available</div>
            )}
          </CardContent>
        </Card>

        {/* Genre Pie Chart */}
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FiActivity className="w-4 h-4 text-[hsl(135,94%,60%)]" /> Genre Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            {genreData.length > 0 ? (
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="50%" height={220}>
                  <PieChart>
                    <Pie data={genreData} dataKey="hours" nameKey="genre" cx="50%" cy="50%" outerRadius={80} innerRadius={45} strokeWidth={2} stroke="hsl(232, 16%, 18%)">
                      {genreData.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(232, 16%, 18%)', border: '1px solid hsl(232, 16%, 28%)', borderRadius: '0.5rem', color: 'hsl(60, 30%, 96%)', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {genreData.map((g, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                      <span className="flex-1 truncate">{g?.genre ?? 'Unknown'}</span>
                      <span className="text-muted-foreground">{g?.percentage ?? 0}%</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-[220px] flex items-center justify-center text-sm text-muted-foreground">No genre data available</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Binge + Completion Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Binge Sessions */}
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FiAward className="w-4 h-4 text-[hsl(326,100%,68%)]" /> Binge Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[200px]">
              {bingeSessions.length > 0 ? (
                <div className="space-y-2">
                  {bingeSessions.map((b, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-secondary/40">
                      <div>
                        <p className="text-sm font-semibold">{b?.show ?? 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground">{b?.episodes_count ?? 0} episodes / {b?.total_duration ?? 'N/A'}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{b?.date ?? ''}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-muted-foreground">No binge sessions detected</div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Completion Tracker */}
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FiTrendingUp className="w-4 h-4 text-[hsl(135,94%,60%)]" /> Show Completion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[200px]">
              {completionData.length > 0 ? (
                <div className="space-y-3">
                  {completionData.map((c, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium truncate">{c?.show ?? 'Unknown'}</span>
                        <span className="text-xs text-muted-foreground">{c?.watched_episodes ?? 0}/{c?.total_episodes ?? 0} ep</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={c?.completion_percentage ?? 0} className="h-2 flex-1" />
                        <span className="text-xs font-semibold text-primary w-10 text-right">{Math.round(c?.completion_percentage ?? 0)}%</span>
                      </div>
                      {(c?.estimated_remaining_hours ?? 0) > 0 && (
                        <p className="text-[10px] text-muted-foreground">{c.estimated_remaining_hours}h remaining</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-muted-foreground">No completion data available</div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Year-over-Year + Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Year-over-Year */}
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FiTrendingUp className="w-4 h-4 text-[hsl(31,100%,65%)]" /> Year-over-Year
            </CardTitle>
          </CardHeader>
          <CardContent>
            {yearlyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={yearlyData.map(y => ({ name: y?.year ?? '', hours: y?.total_hours ?? 0, entries: y?.total_entries ?? 0 }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(232, 16%, 28%)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'hsl(228, 10%, 62%)' }} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(228, 10%, 62%)' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(232, 16%, 18%)', border: '1px solid hsl(232, 16%, 28%)', borderRadius: '0.5rem', color: 'hsl(60, 30%, 96%)', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Line type="monotone" dataKey="hours" stroke="hsl(265, 89%, 72%)" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="entries" stroke="hsl(135, 94%, 60%)" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-sm text-muted-foreground">No yearly data available</div>
            )}
          </CardContent>
        </Card>

        {/* Heatmap */}
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FiActivity className="w-4 h-4 text-primary" /> Watch Activity Heatmap
            </CardTitle>
          </CardHeader>
          <CardContent>
            {heatmapData.length > 0 ? (
              <div>
                <div className="flex flex-wrap gap-1">
                  {heatmapData.map((d, i) => {
                    const intensity = Math.min(Math.max(d?.intensity ?? 0, 0), 4)
                    return (
                      <div
                        key={i}
                        className={`w-4 h-4 rounded-sm ${INTENSITY_COLORS[intensity]} transition-colors`}
                        title={`${d?.date ?? ''}: Level ${intensity}`}
                      />
                    )
                  })}
                </div>
                <div className="flex items-center gap-2 mt-3 text-[10px] text-muted-foreground">
                  <span>Less</span>
                  {INTENSITY_COLORS.map((c, i) => (
                    <div key={i} className={`w-3 h-3 rounded-sm ${c}`} />
                  ))}
                  <span>More</span>
                </div>
              </div>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-sm text-muted-foreground">No heatmap data available</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Streak */}
      {(insights?.current_streak_days ?? 0) > 0 && (
        <Card className="bg-card shadow-lg shadow-black/30 rounded-[0.875rem]">
          <CardContent className="py-4 px-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[hsl(326,100%,68%)]/10 flex items-center justify-center">
              <FiAward className="w-6 h-6 text-[hsl(326,100%,68%)]" />
            </div>
            <div>
              <p className="text-sm font-semibold">Current Watching Streak</p>
              <p className="text-2xl font-bold text-[hsl(326,100%,68%)]">{insights?.current_streak_days ?? 0} days</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
