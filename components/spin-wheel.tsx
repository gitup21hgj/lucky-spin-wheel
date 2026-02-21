"use client"

import { useState, useRef, useEffect } from "react"

interface Prize {
  id: string
  name: string
  color: string
  probability: number
}

interface SpinWheelProps {
  isLoggedIn: boolean
  username: string
  spinsRemaining: number
  ticketCode: string
  onPrizeWon: (prize: string) => void
}

const defaultPrizes = [
  { text: "🏍️ Motor Sport", color: "#EF4444", textColor: "#FFF" },
  { text: "💰 Saldo 5 Juta", color: "#3B82F6", textColor: "#FFF" },
  { text: "📱 Smartphone", color: "#8B5CF6", textColor: "#FFF" },
  { text: "💎 Emas 10gr", color: "#F59E0B", textColor: "#FFF" },
  { text: "🎮 Konsol Game", color: "#10B981", textColor: "#FFF" },
  { text: "💵 Saldo 2 Juta", color: "#EC4899", textColor: "#FFF" },
  { text: "⌚ Jam Tangan", color: "#6366F1", textColor: "#FFF" },
  { text: "🏆 Hadiah Spesial", color: "#F97316", textColor: "#FFF" },
]

export default function SpinWheel({ isLoggedIn, username, spinsRemaining, ticketCode, onPrizeWon }: SpinWheelProps) {
  const [isSpinning, setIsSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [prizes, setPrizes] = useState(defaultPrizes)
  const [adminPrizes, setAdminPrizes] = useState<Prize[]>([])
  const wheelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load prizes from admin settings
    const savedPrizes = localStorage.getItem('admin_prizes')
    if (savedPrizes) {
      const adminPrizesData: Prize[] = JSON.parse(savedPrizes)
      setAdminPrizes(adminPrizesData)
      
      // Convert admin prizes to wheel format
      const wheelPrizes = adminPrizesData.map(p => ({
        text: p.name,
        color: p.color,
        textColor: "#FFF",
        probability: p.probability
      }))
      
      if (wheelPrizes.length > 0) {
        setPrizes(wheelPrizes)
      }
    }
  }, [])

  const spinWheel = () => {
    if (isSpinning || !isLoggedIn || spinsRemaining <= 0) return

    setIsSpinning(true)

    // Check if ticket has predetermined prize
    const tickets = JSON.parse(localStorage.getItem('admin_tickets') || '[]')
    const ticket = tickets.find((t: any) => t.code === ticketCode)
    
    let prizeIndex: number
    
    if (ticket?.predeterminedPrize && ticket.usedSpins === 0) {
      // Use predetermined prize for first spin
      prizeIndex = prizes.findIndex(p => p.text === ticket.predeterminedPrize)
      if (prizeIndex === -1) prizeIndex = 0
    } else if (adminPrizes.length > 0) {
      // Weighted random prize selection based on probability
      const random = Math.random() * 100
      let cumulative = 0
      prizeIndex = 0
      
      for (let i = 0; i < adminPrizes.length; i++) {
        cumulative += adminPrizes[i].probability
        if (random <= cumulative) {
          prizeIndex = i
          break
        }
      }
    } else {
      prizeIndex = Math.floor(Math.random() * prizes.length)
    }
    
    const segmentAngle = 360 / prizes.length
    const targetRotation = 360 * 5 + (360 - (prizeIndex * segmentAngle + segmentAngle / 2))

    setRotation(targetRotation)

    setTimeout(() => {
      setIsSpinning(false)
      onPrizeWon(prizes[prizeIndex].text)
    }, 5000)
  }

  const segmentAngle = 360 / prizes.length

  return (
    <div className="relative flex items-center justify-center">
      {/* Glow Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full blur-3xl opacity-30 animate-pulse"></div>
      
      {/* Outer Ring */}
      <div className="relative w-[380px] h-[380px] md:w-[450px] md:h-[450px] rounded-full bg-gradient-to-br from-yellow-400 via-amber-500 to-yellow-600 p-3 shadow-2xl">
        {/* Middle Ring */}
        <div className="w-full h-full rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 p-2 relative">
          {/* Decorative Dots */}
          {[...Array(24)].map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 bg-yellow-300 rounded-full shadow-lg"
              style={{
                top: '50%',
                left: '50%',
                transform: `rotate(${i * 15}deg) translateY(-${190}px) translateX(-50%)`,
                transformOrigin: '0 0'
              }}
            />
          ))}

          {/* Wheel Container */}
          <div
            ref={wheelRef}
            className="w-full h-full rounded-full overflow-hidden relative transition-transform duration-[5000ms] ease-out shadow-inner"
            style={{
              transform: `rotate(${rotation}deg)`,
              transitionTimingFunction: 'cubic-bezier(0.17, 0.67, 0.12, 0.99)'
            }}
          >
            {/* Wheel Segments */}
            <svg className="w-full h-full" viewBox="0 0 200 200">
              {prizes.map((prize, index) => {
                const startAngle = (index * segmentAngle - 90) * (Math.PI / 180)
                const endAngle = ((index + 1) * segmentAngle - 90) * (Math.PI / 180)
                const x1 = 100 + 100 * Math.cos(startAngle)
                const y1 = 100 + 100 * Math.sin(startAngle)
                const x2 = 100 + 100 * Math.cos(endAngle)
                const y2 = 100 + 100 * Math.sin(endAngle)

                const textAngle = startAngle + (segmentAngle * Math.PI / 180) / 2
                const textX = 100 + 65 * Math.cos(textAngle)
                const textY = 100 + 65 * Math.sin(textAngle)

                return (
                  <g key={index}>
                    <path
                      d={`M 100 100 L ${x1} ${y1} A 100 100 0 0 1 ${x2} ${y2} Z`}
                      fill={prize.color}
                      stroke="#FFF"
                      strokeWidth="2"
                    />
                    <text
                      x={textX}
                      y={textY}
                      fill={prize.textColor}
                      fontSize="9"
                      fontWeight="bold"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${index * segmentAngle + segmentAngle / 2}, ${textX}, ${textY})`}
                    >
                      {prize.text}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          {/* Center Button */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
            <button
              onClick={spinWheel}
              disabled={isSpinning || !isLoggedIn || spinsRemaining <= 0}
              className={`w-24 h-24 md:w-28 md:h-28 rounded-full font-bold text-lg md:text-xl shadow-2xl transition-all duration-300 font-[family-name:var(--font-orbitron)] ${
                isLoggedIn && !isSpinning && spinsRemaining > 0
                  ? 'bg-gradient-to-br from-red-500 via-red-600 to-red-700 text-white hover:scale-110 hover:shadow-red-500/50 cursor-pointer animate-glow'
                  : 'bg-gray-500 text-gray-300 cursor-not-allowed opacity-50'
              } border-4 border-yellow-300`}
            >
              {isSpinning ? 'SPIN!' : spinsRemaining <= 0 ? 'HABIS' : 'PUTAR'}
            </button>
          </div>
        </div>
      </div>

      {/* Pointer */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-3 z-20">
        <div className="w-0 h-0 border-l-[20px] border-r-[20px] border-t-[40px] border-l-transparent border-r-transparent border-t-yellow-400 drop-shadow-2xl"></div>
      </div>

      {/* Lock Overlay */}
      {!isLoggedIn ? (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center z-30">
          <div className="text-center">
            <div className="text-6xl mb-3">🔒</div>
            <p className="text-white font-bold text-xl">Login untuk bermain</p>
          </div>
        </div>
      ) : spinsRemaining <= 0 ? (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center z-30">
          <div className="text-center">
            <div className="text-6xl mb-3">❌</div>
            <p className="text-white font-bold text-xl">Spin Habis</p>
            <p className="text-gray-300 text-sm mt-2">Hubungi admin untuk<br />mendapat tiket baru</p>
          </div>
        </div>
      ) : null}
    </div>
  )
}
