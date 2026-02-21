"use client"

import { useEffect, useState } from "react"
import { Clock } from "lucide-react"

interface CountdownTimerProps {
  expiryDate: string
}

export default function CountdownTimer({ expiryDate }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState("")
  const [isExpired, setIsExpired] = useState(false)

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime()
      const expiry = new Date(expiryDate).getTime()
      const difference = expiry - now

      if (difference <= 0) {
        setIsExpired(true)
        setTimeLeft("Kadaluarsa")
        return
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24))
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)

      if (days > 0) {
        setTimeLeft(`${days}h ${hours}j ${minutes}m`)
      } else if (hours > 0) {
        setTimeLeft(`${hours}j ${minutes}m ${seconds}d`)
      } else {
        setTimeLeft(`${minutes}m ${seconds}d`)
      }
    }

    calculateTimeLeft()
    const interval = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(interval)
  }, [expiryDate])

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${isExpired ? 'bg-red-500/20 border border-red-500/50' : 'bg-blue-500/20 border border-blue-500/50'}`}>
      <Clock className={`h-4 w-4 ${isExpired ? 'text-red-400' : 'text-blue-400'}`} />
      <div>
        <p className="text-xs text-muted-foreground">Kadaluarsa</p>
        <p className={`text-sm font-bold font-mono ${isExpired ? 'text-red-400' : 'text-blue-400'}`}>
          {timeLeft}
        </p>
      </div>
    </div>
  )
}
