"use client"

import { useEffect, useState } from "react"
import { Trophy, Medal, Award } from "lucide-react"

interface SpinLog {
  username: string
  prize: string
  timestamp: string
  ticketCode: string
}

interface LeaderboardEntry {
  username: string
  totalSpins: number
  lastWin: string
  rank: number
}

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])

  useEffect(() => {
    loadLeaderboard()
  }, [])

  const loadLeaderboard = () => {
    const spinLogs: SpinLog[] = JSON.parse(localStorage.getItem('spin_logs') || '[]')
    
    const userStats = spinLogs.reduce((acc, log) => {
      if (!acc[log.username]) {
        acc[log.username] = {
          username: log.username,
          totalSpins: 0,
          lastWin: log.timestamp
        }
      }
      acc[log.username].totalSpins++
      if (new Date(log.timestamp) > new Date(acc[log.username].lastWin)) {
        acc[log.username].lastWin = log.timestamp
      }
      return acc
    }, {} as Record<string, { username: string; totalSpins: number; lastWin: string }>)

    const sortedLeaderboard = Object.values(userStats)
      .sort((a, b) => b.totalSpins - a.totalSpins)
      .slice(0, 10)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1
      }))

    setLeaderboard(sortedLeaderboard)
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-6 w-6 text-yellow-400" />
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-400" />
    if (rank === 3) return <Award className="h-6 w-6 text-amber-600" />
    return <span className="text-lg font-bold text-muted-foreground">{rank}</span>
  }

  const getRankBg = (rank: number) => {
    if (rank === 1) return "bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border-yellow-500/50"
    if (rank === 2) return "bg-gradient-to-r from-gray-400/20 to-slate-400/20 border-gray-400/50"
    if (rank === 3) return "bg-gradient-to-r from-amber-600/20 to-orange-600/20 border-amber-600/50"
    return "bg-card/50 border-border"
  }

  return (
    <div className="bg-gradient-to-br from-slate-900/80 to-purple-900/80 backdrop-blur-lg rounded-3xl p-6 border-2 border-purple-500/50 shadow-2xl">
      <div className="flex items-center justify-center gap-3 mb-6">
        <Trophy className="h-8 w-8 text-yellow-400" />
        <h2 className="text-3xl font-bold text-white font-[family-name:var(--font-orbitron)]">
          LEADERBOARD
        </h2>
        <Trophy className="h-8 w-8 text-yellow-400" />
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto">
        {leaderboard.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">Belum ada data leaderboard</p>
        ) : (
          leaderboard.map((entry) => (
            <div
              key={entry.username}
              className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all duration-300 hover:scale-105 ${getRankBg(entry.rank)}`}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-black/30">
                  {getRankIcon(entry.rank)}
                </div>
                <div>
                  <p className="font-bold text-white text-lg">{entry.username}</p>
                  <p className="text-sm text-muted-foreground">
                    Terakhir: {new Date(entry.lastWin).toLocaleDateString('id-ID')}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-green-400">{entry.totalSpins}</p>
                <p className="text-xs text-muted-foreground">spin</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
