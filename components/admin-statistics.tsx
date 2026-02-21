"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { TrendingUp, Users, Gift, Ticket } from 'lucide-react'

interface Prize {
  id: string
  name: string
  color: string
  probability: number
}

interface TicketData {
  code: string
  username: string
  spinsRemaining: number
  createdAt: string
  usedSpins: number
  predeterminedPrize?: string
  expiryDate?: string
}

interface SpinLog {
  username: string
  prize: string
  timestamp: string
  ticketCode: string
}

interface StatisticsProps {
  tickets: TicketData[]
  prizes: Prize[]
  spinLogs: SpinLog[]
}

export default function AdminStatistics({ tickets, prizes, spinLogs }: StatisticsProps) {
  // Calculate statistics
  const totalTickets = tickets.length
  const activeTickets = tickets.filter(t => t.spinsRemaining > 0).length
  const totalSpins = spinLogs.length
  const uniqueUsers = new Set(tickets.map(t => t.username)).size

  // Prize distribution
  const prizeDistribution = prizes.map(prize => {
    const count = spinLogs.filter(log => log.prize.includes(prize.name)).length
    return {
      name: prize.name,
      value: count,
      color: prize.color
    }
  })

  // Daily spins (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })
  })

  const dailySpins = last7Days.map(day => {
    const count = spinLogs.filter(log => {
      const logDate = new Date(log.timestamp).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })
      return logDate === day
    }).length
    return { day, spins: count }
  })

  // Top winners
  const winnerStats = spinLogs.reduce((acc, log) => {
    if (!acc[log.username]) {
      acc[log.username] = 0
    }
    acc[log.username]++
    return acc
  }, {} as Record<string, number>)

  const topWinners = Object.entries(winnerStats)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([username, wins]) => ({ username, wins }))

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tiket</CardTitle>
            <Ticket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTickets}</div>
            <p className="text-xs text-muted-foreground">
              {activeTickets} aktif
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spin</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSpins}</div>
            <p className="text-xs text-muted-foreground">
              Semua waktu
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pengguna Unik</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uniqueUsers}</div>
            <p className="text-xs text-muted-foreground">
              Total user
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hadiah Terbagi</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{prizeDistribution.reduce((sum, p) => sum + p.value, 0)}</div>
            <p className="text-xs text-muted-foreground">
              {prizes.length} jenis hadiah
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Spin Harian (7 Hari Terakhir)</CardTitle>
            <CardDescription>Aktivitas spin per hari</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailySpins}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="spins" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribusi Hadiah</CardTitle>
            <CardDescription>Hadiah yang telah keluar</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={prizeDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {prizeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Winners */}
      <Card>
        <CardHeader>
          <CardTitle>Top 5 Pemenang</CardTitle>
          <CardDescription>Pengguna dengan spin terbanyak</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {topWinners.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">Belum ada data</p>
            ) : (
              topWinners.map((winner, index) => (
                <div
                  key={winner.username}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-semibold">{winner.username}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-green-500">{winner.wins}</p>
                    <p className="text-xs text-muted-foreground">spin</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
