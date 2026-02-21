"use client"

import { useState } from "react"

interface TicketData {
  code: string
  username: string
  spinsRemaining: number
  createdAt: string
  usedSpins: number
  expiryDate?: string
}

interface LoginFormProps {
  onLogin: (username: string, ticketCode: string, spinsRemaining: number) => void
}

export default function LoginForm({ onLogin }: LoginFormProps) {
  const [username, setUsername] = useState("")
  const [ticketCode, setTicketCode] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!username.trim() || !ticketCode.trim()) {
      setError("Username dan kode tiket harus diisi!")
      return
    }

    // Validate ticket
    const tickets: TicketData[] = JSON.parse(localStorage.getItem('admin_tickets') || '[]')
    const ticket = tickets.find(t => t.code === ticketCode.trim())

    if (!ticket) {
      setError("Kode tiket tidak valid!")
      return
    }

    if (ticket.username !== username.trim()) {
      setError("Username tidak sesuai dengan kode tiket!")
      return
    }

    if (ticket.expiryDate && new Date(ticket.expiryDate) < new Date()) {
      setError("Tiket Anda sudah kadaluarsa!")
      return
    }

    if (ticket.spinsRemaining <= 0) {
      setError("Kesempatan spin Anda sudah habis!")
      return
    }

    onLogin(username.trim(), ticketCode.trim(), ticket.spinsRemaining)
  }

  return (
    <div className="bg-gradient-to-br from-green-900/50 to-emerald-900/50 backdrop-blur-lg rounded-3xl p-8 md:p-10 border-2 border-green-500/50 shadow-2xl">
      {/* Welcome Message */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-6 mb-8 text-center shadow-lg">
        <p className="text-white font-bold text-lg md:text-xl leading-relaxed">
          Selamat datang di Lucky Spin Wheel!
          <br />
          <span className="text-green-100 font-normal text-base">
            Silahkan masukkan Username & Kode Tiket yang telah Anda dapatkan.
          </span>
        </p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="bg-red-500/20 border-2 border-red-500 rounded-xl p-4 text-center">
            <p className="text-red-200 font-semibold">{error}</p>
          </div>
        )}
        
        <div>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value)
              setError("")
            }}
            className="w-full px-6 py-4 rounded-xl bg-white/95 border-2 border-green-500/30 focus:border-green-500 focus:outline-none focus:ring-4 focus:ring-green-500/20 text-gray-800 font-semibold placeholder-gray-400 transition-all duration-300 text-lg"
            required
          />
        </div>

        <div>
          <input
            type="text"
            placeholder="Kode Tiket (contoh: SPIN-ABC123)"
            value={ticketCode}
            onChange={(e) => {
              setTicketCode(e.target.value)
              setError("")
            }}
            className="w-full px-6 py-4 rounded-xl bg-white/95 border-2 border-green-500/30 focus:border-green-500 focus:outline-none focus:ring-4 focus:ring-green-500/20 text-gray-800 font-semibold placeholder-gray-400 transition-all duration-300 text-lg font-mono"
            required
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-green-500/50 text-lg"
          >
            MASUK
          </button>
        </div>
      </form>

      {/* Info Box */}
      <div className="mt-6 bg-black/30 rounded-xl p-4 border border-green-500/30">
        <p className="text-green-300 text-sm text-center">
          💡 <span className="font-semibold">Tips:</span> Hubungi admin untuk mendapatkan kode tiket yang valid!
        </p>
      </div>
    </div>
  )
}
