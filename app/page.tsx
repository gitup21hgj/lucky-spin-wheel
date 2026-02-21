"use client"

import { useState, useEffect } from "react"
import SpinWheel from "@/components/spin-wheel"
import LoginForm from "@/components/login-form"
import PrizeModal from "@/components/prize-modal"
import HistoryModal from "@/components/history-modal"
import Leaderboard from "@/components/leaderboard"
import CountdownTimer from "@/components/countdown-timer"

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

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [username, setUsername] = useState("")
  const [ticketCode, setTicketCode] = useState("")
  const [spinsRemaining, setSpinsRemaining] = useState(0)
  const [prizeWon, setPrizeWon] = useState<string | null>(null)
  const [showHistory, setShowHistory] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [spinHistory, setSpinHistory] = useState<Array<{ prize: string; date: string }>>([])
  const [ticketExpiry, setTicketExpiry] = useState<string | null>(null)

  useEffect(() => {
    // Load spin history from localStorage
    const savedHistory = localStorage.getItem('spin_history')
    if (savedHistory) {
      setSpinHistory(JSON.parse(savedHistory))
    }
  }, [])

  const handleLogin = (user: string, code: string, spins: number) => {
    setUsername(user)
    setTicketCode(code)
    setSpinsRemaining(spins)
    setIsLoggedIn(true)
    
    // Get ticket expiry date
    const tickets: TicketData[] = JSON.parse(localStorage.getItem('admin_tickets') || '[]')
    const ticket = tickets.find(t => t.code === code)
    if (ticket?.expiryDate) {
      setTicketExpiry(ticket.expiryDate)
    }
  }

  const handlePrizeWon = (prize: string) => {
    setPrizeWon(prize)
    const newEntry = {
      prize,
      date: new Date().toLocaleString("id-ID")
    }
    const updatedHistory = [newEntry, ...spinHistory]
    setSpinHistory(updatedHistory)
    localStorage.setItem('spin_history', JSON.stringify(updatedHistory))

    // Log spin activity
    const spinLog: SpinLog = {
      username,
      prize,
      timestamp: new Date().toISOString(),
      ticketCode
    }
    const spinLogs: SpinLog[] = JSON.parse(localStorage.getItem('spin_logs') || '[]')
    spinLogs.push(spinLog)
    localStorage.setItem('spin_logs', JSON.stringify(spinLogs))

    // Update ticket spins
    const tickets: TicketData[] = JSON.parse(localStorage.getItem('admin_tickets') || '[]')
    const ticketIndex = tickets.findIndex(t => t.code === ticketCode)
    if (ticketIndex !== -1) {
      tickets[ticketIndex].spinsRemaining -= 1
      tickets[ticketIndex].usedSpins += 1
      localStorage.setItem('admin_tickets', JSON.stringify(tickets))
      setSpinsRemaining(tickets[ticketIndex].spinsRemaining)
    }
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setUsername("")
    setTicketCode("")
    setSpinsRemaining(0)
  }

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-emerald-950 via-teal-900 to-green-950 animate-gradient-shift">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-green-500 rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500 rounded-full filter blur-3xl animate-pulse delay-1000"></div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-8 min-h-screen flex items-center justify-center">
        <div className="w-full max-w-7xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-5xl md:text-7xl font-bold font-[family-name:var(--font-orbitron)] text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-emerald-400 to-green-300 mb-4 tracking-wider drop-shadow-[0_0_30px_rgba(34,197,94,0.5)]">
              LUCKY SPIN
            </h1>
            <p className="text-green-200 text-lg md:text-xl font-semibold tracking-wide">
              Putar roda keberuntungan dan menangkan hadiah menarik!
            </p>
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Spin Wheel Section */}
            <div className="flex justify-center">
              <SpinWheel 
                isLoggedIn={isLoggedIn} 
                username={username}
                spinsRemaining={spinsRemaining}
                ticketCode={ticketCode}
                onPrizeWon={handlePrizeWon}
              />
            </div>

            {/* Login/Info Section */}
            <div>
              {!isLoggedIn ? (
                <LoginForm onLogin={handleLogin} />
              ) : (
                <div className="bg-gradient-to-br from-green-900/50 to-emerald-900/50 backdrop-blur-lg rounded-3xl p-8 border-2 border-green-500/50 shadow-2xl">
                  <div className="text-center mb-6">
                    <div className="inline-block bg-green-500/20 rounded-full px-6 py-3 mb-4">
                      <p className="text-green-300 text-sm font-semibold">Selamat Datang</p>
                      <p className="text-white text-2xl font-bold font-[family-name:var(--font-orbitron)]">{username}</p>
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="bg-black/30 rounded-xl p-4 border border-green-500/30">
                      <p className="text-green-400 text-sm mb-1">Kode Tiket</p>
                      <p className="text-white font-semibold text-lg font-mono">{ticketCode}</p>
                    </div>
                    <div className="bg-black/30 rounded-xl p-4 border border-green-500/30">
                      <p className="text-green-400 text-sm mb-1">Kesempatan Spin</p>
                      <p className={`font-semibold text-2xl ${spinsRemaining > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {spinsRemaining > 0 ? `${spinsRemaining} kali tersisa` : 'Habis'}
                      </p>
                    </div>
                    {ticketExpiry && (
                      <CountdownTimer expiryDate={ticketExpiry} />
                    )}
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={() => setShowHistory(true)}
                      className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white font-bold py-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-amber-500/50 text-lg"
                    >
                      📜 RIWAYAT HADIAH
                    </button>
                    
                    <button
                      onClick={() => setShowLeaderboard(true)}
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-purple-500/50 text-lg"
                    >
                      🏆 LEADERBOARD
                    </button>

                    <button
                      onClick={handleLogout}
                      className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-300 font-semibold py-3 rounded-xl transition-all duration-300 border border-red-500/50"
                    >
                      Keluar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Features */}
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 backdrop-blur-sm rounded-2xl p-6 border border-green-500/30 text-center">
              <div className="text-4xl mb-3">🎁</div>
              <h3 className="text-green-300 font-bold text-lg mb-2">Hadiah Menarik</h3>
              <p className="text-green-200/70 text-sm">Berbagai hadiah menarik menanti Anda</p>
            </div>
            <div className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 backdrop-blur-sm rounded-2xl p-6 border border-green-500/30 text-center">
              <div className="text-4xl mb-3">⚡</div>
              <h3 className="text-green-300 font-bold text-lg mb-2">Spin Unlimited</h3>
              <p className="text-green-200/70 text-sm">Putar roda sebanyak yang Anda mau</p>
            </div>
            <div className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 backdrop-blur-sm rounded-2xl p-6 border border-green-500/30 text-center">
              <div className="text-4xl mb-3">🏆</div>
              <h3 className="text-green-300 font-bold text-lg mb-2">Pasti Menang</h3>
              <p className="text-green-200/70 text-sm">Setiap putaran pasti mendapat hadiah</p>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {prizeWon && (
        <PrizeModal prize={prizeWon} onClose={() => setPrizeWon(null)} />
      )}
      {showHistory && (
        <HistoryModal history={spinHistory} onClose={() => setShowHistory(false)} />
      )}
      {showLeaderboard && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300" onClick={() => setShowLeaderboard(false)}>
          <div className="max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <Leaderboard />
            <button
              onClick={() => setShowLeaderboard(false)}
              className="w-full mt-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              TUTUP
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
